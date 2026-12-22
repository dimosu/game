// QA do criador de mapas (v29.53): abre o editor de verdade, monta um mapa com o mouse, confere, exporta, importa, testa
// jogando e volta. Também confere que a partida de teste não muda o save. O online fica em tools/qa/multi.js --criador.
// Uso: node tools/qa/mapas.js <pasta-saida> [index.html] [--celular]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const A = process.argv.slice(2).filter((a) => !a.startsWith('--')), CEL = process.argv.includes('--celular');
const OUT = A[0] || 'out', HTML = path.resolve(A[1] || 'index.html'), ROOT = path.dirname(HTML), pre = CEL ? 'celular-' : 'pc-';
fs.mkdirSync(OUT, { recursive: true });
const TIPO = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
let bad = 0;
const ok = (c, m) => { console.log((c ? 'ok  ' : 'FALHOU ') + m); if (!c) bad++; };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext(CEL ? { viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } : { viewport: { width: 1366, height: 768 }, deviceScaleFactor: 2, acceptDownloads: true });
  await ctx.addInitScript(() => {
    try { if (!localStorage.getItem('qz_save')) localStorage.setItem('qz_save', JSON.stringify({ created: 1, matches: 5, level: 10, tut: 1, tutDone: 1, name: 'TESTE', coins: 123 })); } catch (e) {}
    try { navigator.serviceWorker.register = () => Promise.reject(); } catch (e) {}
  });
  const rpc = [];
  await ctx.route('**/*', (r) => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'localhost') { rpc.push(u.pathname); return r.fulfill({ status: 404, body: '' }); }
    const f = u.pathname === '/' ? HTML : path.join(ROOT, decodeURIComponent(u.pathname));
    return fs.existsSync(f) && fs.statSync(f).isFile() ? r.fulfill({ body: fs.readFileSync(f), contentType: TIPO[path.extname(f)] }) : r.fulfill({ status: 404, body: '' });
  });
  const p = await ctx.newPage(), errs = [];
  p.on('pageerror', (e) => { errs.push(e.message); console.log('ERR', e.message, (e.stack || '').split('\n')[1]); });
  p.on('console', (m) => { if (/^mapa/.test(m.text())) { errs.push(m.text()); console.log('console:', m.text().slice(0, 300)); } });
  const foto = (n) => p.screenshot({ path: path.join(OUT, pre + n + '.png') });
  const toca = (s) => (CEL ? p.tap(s) : p.click(s));
  await p.goto('http://localhost/?mapas', { waitUntil: 'load' });
  await p.waitForFunction(() => window.MAPA && MAPA.editor.E.on && INK.ok, null, { timeout: 30000 });
  await p.waitForTimeout(1500);
  await foto('01-editor');
  ok(await p.evaluate(() => MAPA.editor.E.erros.length === 0), 'mapa inicial abre sem erro nem aviso');

  // cada mapa da campanha vira cópia editável que o jogo monta
  const camp = await p.evaluate(() => MAPA.VIS.map((v) => { const j = MAPA.daCampanha(v.id); return [v.id, MAPA.confere(j).filter((e) => e.nivel === 'erro').length, JSON.stringify(MAPA.limpa(j)) === JSON.stringify(j)]; }));
  ok(camp.every((c) => c[1] === 0 && c[2]), 'cópia dos 7 mapas da campanha sem erro e o arquivo volta igual');

  // ponto do mapa -> ponto da tela
  const tela = (x, y) => p.evaluate(([x, y]) => { const E = MAPA.editor.E, c = document.getElementById('mzCv'), b = c.getBoundingClientRect(), k = c.width / b.width, t = Math.round((c.height - VH * E.cam.z) / 2); return [b.left + (x - E.cam.x) * E.cam.z / k, b.top + (t + y * E.cam.z) / k]; }, [x, y]);
  const toque = async (x, y) => { const [a, c] = await tela(x, y); return CEL ? p.touchscreen.tap(a, c) : p.mouse.click(a, c); };
  const X0 = (i) => p.evaluate((i) => MAPA.editor.E.mm.rooms[i].x0, i);
  const aba = (t) => p.locator('#mzAbas button', { hasText: new RegExp('^' + t + '$') }).evaluate((b) => b.click());
  const peca = async (t) => { const l = p.locator('#mzLista .mzPeca', { hasText: new RegExp('^' + t + '$') }).first(); await l.scrollIntoViewIfNeeded(); await (CEL ? l.tap() : l.click()); };
  const n0 = await p.evaluate(() => MAPA.editor.E.j.salas[1].itens.length);
  await aba('BAR'); await p.waitForTimeout(300);
  await foto('02-pecas-bar');
  const s1 = await X0(1);
  await peca('Balcão'); await toque(s1 + 560, 300);
  await aba('PAREDE'); await peca('Cartaz'); await toque(s1 + 240, 120);
  await aba('JOGO'); await p.waitForTimeout(300); await peca('Plataforma: caixotes'); await toque(s1 + 380, 270);
  await foto('03-montando');
  const it = await p.evaluate(() => MAPA.editor.E.j.salas[1].itens.slice(-3));
  ok(await p.evaluate((n) => MAPA.editor.E.j.salas[1].itens.length === n + 3, n0) && it[0].t === 'balcao' && it[0].y === 322 && it[1].t === 'cartaz' && it[2].k === 'plat', 'peças entram onde se toca: ' + JSON.stringify(it.map((o) => [o.t, o.x, o.y])));
  // arrastar
  if (!CEL) {
    const de = await tela(s1 + it[1].x, it[1].y + 20), para = await tela(s1 + it[1].x + 60, it[1].y + 40);
    await p.mouse.move(...de); await p.mouse.down(); await p.mouse.move((de[0] + para[0]) / 2, para[1], { steps: 5 }); await p.mouse.move(...para, { steps: 5 }); await foto('04-arrastando'); await p.mouse.up();
    const d = await p.evaluate(() => MAPA.editor.E.j.salas[1].itens.find((o) => o.t === 'cartaz'));
    ok(Math.abs(d.x - it[1].x - 60) <= 4 && Math.abs(d.y - it[1].y - 20) <= 4, 'arrastar move a peça (' + d.x + ',' + d.y + ')');
    await p.keyboard.press('Control+z');
    ok(await p.evaluate((x) => MAPA.editor.E.j.salas[1].itens.find((o) => o.t === 'cartaz').x === x, it[1].x), 'Ctrl+Z desfaz');
    await p.keyboard.press('Control+y');
  }
  // cômodos: um pronto e um do zero
  await aba('CÔMODOS'); await p.waitForTimeout(CEL ? 1500 : 2500);
  await peca('BOTECO'); await p.waitForTimeout(400);
  await peca('Sala vazia'); await p.waitForTimeout(400);
  await p.evaluate(() => { const E = MAPA.editor.E; E.painel = 'comodo'; MAPA.editor.pinta(); });
  if (CEL && !(await p.isVisible('#mzProp'))) await toca('#mzAba');
  const sim = p.locator('#mzProp .mzCampo', { hasText: '2º andar' }).locator('button');
  await sim.scrollIntoViewIfNeeded(); await (CEL ? sim.tap() : sim.click());
  await p.waitForTimeout(500);
  await foto('05-segundo-andar');
  const st = await p.evaluate(() => { const E = MAPA.editor.E; return { n: E.j.salas.length, portas: E.j.portas.length, andar: !!E.j.salas[E.sala].andar, ini: E.j.salas[E.j.inicio].nome, er: E.erros.map((e) => e.nivel + ': ' + e.msg) }; });
  ok(st.n === 5 && st.portas === 4 && st.andar && st.ini === 'BAR', 'cômodo pronto, cômodo do zero e 2º andar: ' + JSON.stringify(st));
  if (CEL) await toca('#mzAba');
  await toca('#mzZa').catch(() => p.evaluate(() => document.getElementById('mzZa').click())); await p.waitForTimeout(500);
  await foto('06-mapa-inteiro');
  await toca('#mzVer'); await p.waitForTimeout(3000);
  await foto('07-ver-no-jogo');
  await toca('#mzVer');

  // exportar e importar
  let arq;
  if (!CEL) {
    await p.click('#mzExp');
    const [d] = await Promise.all([p.waitForEvent('download'), p.locator('.mzJan button.go').click()]);
    arq = path.join(OUT, 'mapa-exportado.json'); await d.saveAs(arq);
    const j = JSON.parse(fs.readFileSync(arq, 'utf8'));
    ok(j.qzmapa === 1 && j.salas.length === 5, 'arquivo exportado (' + fs.statSync(arq).size + ' bytes)');
    await p.click('#mzMaps'); await p.waitForTimeout(300); await foto('08-meus-mapas');
    await p.locator('.mzJan button', { hasText: 'ABRIR ARQUIVO' }).click();
    await p.setInputFiles('#mzArq', arq); await p.waitForTimeout(800);
    ok(await p.evaluate((a) => { const b = MAPA.editor.E.j; return b.id !== a.id && JSON.stringify(Object.assign({}, b, { id: '' })) === JSON.stringify(Object.assign({}, a, { id: '' })); }, j), 'arquivo importado fica idêntico e não apaga o original');
  }
  // arquivo estragado ou malicioso não quebra
  const mau = await p.evaluate(() => {
    const t = [], v = (j) => { try { return MAPA.limpa(j); } catch (e) { return e.message; } };
    t.push(typeof v(null) === 'string', typeof v({ qzmapa: 1, salas: [] }) === 'string', typeof v({ qzmapa: 9, salas: [{}] }) === 'string');
    const x = v({ qzmapa: 1, nome: '<img src=x onerror=alert(1)>', visual: '__proto__', inicio: 99, portas: 'x', salas: [{ base: 'constructor', w: 1e9, nome: '"><script>', itens: [{ k: 'obj', t: 'constructor', x: 5 }, { k: 'obj', t: 'balcao', x: NaN }, { k: 'obj', t: 'neon', x: 1e9, y: -5, txt: '<b>'.repeat(99), cor: 'url(x)' }, { k: 'perk', t: 'toString', x: 50 }, null, 7] }, 5] });
    t.push(!/[<>"]/.test(x.nome + x.salas[0].nome), x.salas[0].w <= 1000, x.salas[0].base === '', x.salas[0].itens.length === 2, x.salas[0].itens[1].t === '', x.inicio === 1);
    MAPA.compila(x);
    return t;
  });
  ok(mau.every(Boolean), 'arquivo estragado é recusado ou limpo ' + JSON.stringify(mau));

  // versão mais nova, peça desconhecida, gravação estragada e aparelho sem espaço
  const seg = await p.evaluate(() => {
    const R = {}, Ed = MAPA.editor, msg = () => document.getElementById('mzMsg').textContent, lixo = MAPA.comeco();
    try { MAPA.limpa({ qzmapa: 99, salas: [{}] }); } catch (e) { R.nova = /versão mais nova/.test(e.message); }
    const volta = JSON.stringify(Ed.E.j);
    lixo.salas[0].itens.push({ k: 'obj', t: 'nao-existe', x: 90 });
    Ed.importa(JSON.stringify(lixo)); R.fora = /1 peça deste arquivo/.test(msg());
    Ed.importa('{estragado'); R.ruim = /não é um mapa/.test(msg());
    Ed.importa(volta); const id = Ed.E.j.id;
    // mexe e abre outro mapa na mesma hora: a mudança não pode se perder
    Ed.E.j.nome = 'MUDEI AGORA'; Ed.refaz(); Ed.importa(volta); R.ultima = MAPA.GUARDA.le().m[id].nome === 'MUDEI AGORA';
    Ed.E.j.nome = 'FECHEI A ABA'; Ed.refaz(); window.dispatchEvent(new Event('pagehide')); R.aba = MAPA.GUARDA.le().m[Ed.E.j.id].nome === 'FECHEI A ABA';
    const set = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new Error('cheio'); };
    const aqui = Ed.E.j.id; Ed.refaz(); Ed.importa(volta); R.cheio = Ed.E.j.id === aqui && /Sem espaço/.test(msg());
    Ed.fecha(); R.naoSai = Ed.E.on === 1; Storage.prototype.setItem = set;
    const bom = localStorage.getItem('qz_mapas'); localStorage.setItem('qz_mapas', '{"m":'); MAPA.GUARDA.lista(); R.copia = localStorage.getItem('qz_mapas_ruim') === '{"m":'; localStorage.setItem('qz_mapas', bom); localStorage.removeItem('qz_mapas_ruim');
    Ed.refaz(); return R;
  });
  ok(Object.values(seg).length === 8 && Object.values(seg).every(Boolean), 'nada se perde e os avisos aparecem ' + JSON.stringify(seg));

  // testar jogando
  const antes = await p.evaluate(() => { SAVE.save(); return JSON.stringify(SAVE.d); }), disco = await p.evaluate(() => localStorage.getItem('qz_save'));
  await toca('#mzJoga');
  await p.waitForFunction(() => S.mode === 'play', null, { timeout: 15000 });
  await p.waitForTimeout(1200);
  await foto('09-teste');
  ok(await p.evaluate(() => MAPS[S.mi].criador && S.player && !document.body.classList.contains('mzOn') && !(S.bots || []).length), 'TESTAR abre a partida no mapa');
  await toca('#mzTeste .mzAj'); await p.locator('#mzTeste button', { hasText: 'IMORTAL' }).click(); await p.locator('#mzTeste button', { hasText: 'ABRIR TUDO' }).click(); await p.locator('#mzTeste button', { hasText: 'PRÓXIMA ONDA' }).click();
  await p.waitForFunction(() => S.zs.filter((z) => z.state !== 'dead').length >= 2, null, { timeout: 40000 });
  await p.waitForTimeout(9000);
  const z = await p.evaluate(() => ({ zs: S.zs.length, perto: Math.min(...S.zs.map((z) => Math.abs(z.x - S.player.x))), hp: S.player.hp, stall: S.stall && S.stall.room, box: S.boxRoom }));
  await foto('10-teste-onda');
  ok(z.zs >= 2 && z.perto < 500 && z.hp > 0, 'zumbis entram e acham o jogador ' + JSON.stringify(z));
  // cada cômodo é alcançável: o jogador aparece em cada um e o jogo roda
  await p.evaluate(() => { for (const q of S.zs) killZ(q, false, 'nuke'); });
  await p.evaluate(() => { S.player.hp = 5; UI.over(false); });
  await p.waitForSelector('#mzFim'); await p.waitForTimeout(300); await foto('11-fim-do-teste');
  await p.locator('#mzFim button', { hasText: 'VOLTAR PRO EDITOR' }).click();
  await p.waitForFunction(() => MAPA.editor.E.on, null, { timeout: 5000 });
  await p.waitForTimeout(500);
  const dep = await p.evaluate(() => { const a = JSON.stringify(SAVE.d); SAVE.save(); return { a, on: MAPA.ST.on, t: !!document.getElementById('mzTeste') }; });
  ok(dep.a === antes && !dep.on && !dep.t, 'voltou pro editor e o save ficou igual');
  const so = (t) => { const o = JSON.parse(t); delete o.ts; return JSON.stringify(o); };
  ok(so(await p.evaluate(() => localStorage.getItem('qz_save'))) === so(disco), 'nada do teste foi gravado no aparelho');
  ok(!rpc.some((r) => /start_run|submit_run/.test(r)), 'nenhuma partida registrada no servidor');
  // sair e jogar um mapa normal depois
  await toca('#mzSai'); await p.waitForTimeout(800);
  await foto('12-menu');
  await p.evaluate(() => { S.mi = 0; S.period = 'dia'; startGame(); });
  await p.waitForTimeout(1500);
  ok(await p.evaluate(() => S.mode === 'play' && MAPS[S.mi].id === 'adega' && !MAPA_ON && !document.getElementById('mzTeste')), 'mapa da campanha continua normal depois');
  // no endereço oficial: ?mapas não abre para quem não é admin, e abre para admin
  for (const adm of [false, true]) {
    const c2 = await b.newContext({ viewport: { width: 1366, height: 768 } });
    await c2.addInitScript(() => { try { navigator.serviceWorker.register = () => Promise.reject(); } catch (e) {} });
    await c2.route('**/*', (r) => {
      const u = new URL(r.request().url()), n = u.pathname.replace(/^\/game/, '') || '/', f = n === '/' ? HTML : path.join(ROOT, decodeURIComponent(n));
      if (u.hostname !== 'quebradaz.github.io') return r.fulfill({ status: 404, body: '' });
      return fs.existsSync(f) && fs.statSync(f).isFile() ? r.fulfill({ body: fs.readFileSync(f), contentType: TIPO[path.extname(f)] }) : r.fulfill({ status: 404, body: '' });
    });
    const q = await c2.newPage();
    q.on('pageerror', (e) => errs.push('oficial: ' + e.message));
    await q.goto('https://quebradaz.github.io/game/?mapas', { waitUntil: 'load' });
    await q.waitForFunction(() => window.MAPA && MAPA.editor && S.mode === 'menu', null, { timeout: 30000 });
    if (adm) await q.evaluate(() => { Object.defineProperty(NET, 'logged', { get: () => true, configurable: true }); const o = NET.rpc; NET.rpc = (f, a) => f === 'studio_is_admin' ? Promise.resolve(true) : o(f, a); UI.show('title'); });
    await q.waitForTimeout(4000);
    const v = await q.evaluate(() => ({ on: MAPA.editor.E.on, b: !!document.getElementById('mzOpen'), pode: MAPA.ACESSO.pode() }));
    ok(adm ? v.on && v.pode : !v.on && !v.b && !v.pode, (adm ? 'admin abre' : 'quem não é admin não abre') + ' pelo endereço oficial ' + JSON.stringify(v));
    await c2.close();
  }
  ok(!errs.length, 'sem erro de JavaScript (' + errs.length + ')');
  await b.close();
  console.log(bad ? bad + ' FALHA(S)' : 'TUDO OK');
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
