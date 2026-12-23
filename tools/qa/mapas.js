// QA do criador de mapas (v29.54): abre o editor de verdade, monta um mapa com o mouse, confere, exporta, importa, testa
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
  ok(await p.evaluate(() => MAPA.editor.E.erros.every((e) => e.nivel === 'falta')), 'mapa inicial abre sem erro nem aviso, só com o que falta para o mínimo');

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
  await aba('ANDARES'); await p.waitForTimeout(300); await peca('Caixotes'); await toque(s1 + 380, 270);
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
  const bt = async (t) => { const l = p.locator('#mzProp button', { hasText: t }).first(); await l.scrollIntoViewIfNeeded(); await (CEL ? l.tap() : l.click()); await p.waitForTimeout(250); };
  await bt('+ ANDAR');
  await foto('05-andar-novo');
  const st = await p.evaluate(() => { const E = MAPA.editor.E, s = E.j.salas[E.sala]; return { n: E.j.salas.length, portas: E.j.portas.length, piso: s.itens.filter((o) => o.k === 'piso').length, esc: MAPA.escadas(s).filter((e) => e.chega).length, ini: E.j.salas[E.j.inicio].nome, er: E.erros.map((e) => e.nivel + ': ' + e.msg) }; });
  ok(st.n === 5 && st.portas === 4 && st.piso === 1 && st.esc === 1 && st.ini === 'BAR', 'cômodo pronto, cômodo do zero e andar com escada ligada: ' + JSON.stringify(st));

  // andares livres: subir levando o que está em cima, esticar pela ponta, segundo piso em cima do primeiro
  await p.evaluate(() => { const E = MAPA.editor.E, s = E.j.salas[E.sala], a = s.itens.find((o) => o.k === 'piso'); s.itens.push(MAPA.limpaItem({ k: 'perk', t: 'jug', x: a.x, y: a.y }, s.w)); MAPA.editor.refaz(); document.getElementById('mzScr').classList.remove('comProp'); MAPA.editor.ver(E.sala, 1); });
  await p.waitForTimeout(300);
  const peg = () => p.evaluate(() => { const E = MAPA.editor.E, s = E.j.salas[E.sala], x0 = E.mm.rooms[E.sala].x0, f = (k) => JSON.parse(JSON.stringify(s.itens.find((o) => o.k === k) || null)); return { x0, piso: f('piso'), esc: f('escada'), perk: f('perk'), w: s.w, ok: MAPA.escadas(s).every((e) => e.chega) }; });
  const arrasta = async (a, z) => { // no celular é um dedo só: os eventos de toque vão direto para a tela do mapa
    const [x0, y0] = await tela(...a), [x1, y1] = await tela(...z);
    if (!CEL) { await p.mouse.move(x0, y0); await p.mouse.down(); await p.mouse.move((x0 + x1) / 2, (y0 + y1) / 2, { steps: 4 }); await p.mouse.move(x1, y1, { steps: 4 }); await p.waitForTimeout(60); await p.mouse.up(); }
    else { const c = await ctx.newCDPSession(p), t = (type, x, y) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }); await t('touchStart', x0, y0); for (let i = 1; i <= 6; i++) await t('touchMove', x0 + (x1 - x0) * i / 6, y0 + (y1 - y0) * i / 6); await t('touchEnd'); }
    await p.waitForTimeout(200);
  };
  let q0 = await peg();
  await arrasta([q0.x0 + q0.piso.x + 80, q0.piso.y + 5], [q0.x0 + q0.piso.x + 80, q0.piso.y + 45]);
  let q1 = await peg();
  ok(Math.abs(q1.piso.y - q0.piso.y - 40) <= 4 && q1.perk.y === q1.piso.y && q1.esc.y === q1.piso.y && q1.ok, 'arrastar o andar muda a altura e leva máquina e escada junto (' + q0.piso.y + ' -> ' + q1.piso.y + ')');
  await arrasta([q1.x0 + q1.piso.x + q1.piso.w / 2, q1.piso.y + 5], [q1.x0 + q1.piso.x + q1.piso.w / 2 - 60, q1.piso.y + 5]);
  let q2 = await peg();
  ok(Math.abs(q2.piso.w - q1.piso.w + 60) <= 4 && Math.abs(q2.piso.x - q2.piso.w / 2 - (q1.piso.x - q1.piso.w / 2)) <= 1, 'puxar a ponta estica só daquele lado (' + q1.piso.w + ' -> ' + q2.piso.w + ')');
  await foto('05b-andar-ajustado');
  await p.keyboard.press('Control+z'); await p.keyboard.press('Control+z'); await p.waitForTimeout(100);
  const q3 = await peg();
  ok(q3.piso.y === q0.piso.y && q3.piso.w === q0.piso.w, 'desfazer volta altura e largura');

  // LED: pontas em alturas diferentes, fio até o teto, encaixe desligado
  const led = await p.evaluate(() => { const E = MAPA.editor.E, s = E.j.salas[E.sala]; s.itens.push(MAPA.limpaItem({ k: 'obj', t: 'led', x: s.w - 150, y: 130, w: 160, fio: 'fio' }, s.w)); E.sel = { k: 'item', s: E.sala, i: s.itens.length - 1 }; E.painel = 'peca'; MAPA.editor.refaz(); MAPA.editor.pinta(1); return { x: E.mm.rooms[E.sala].x0 + s.w - 150, luz: E.mm.lights.length }; });
  await p.waitForTimeout(150);
  await arrasta([led.x + 80, 130], [led.x + 110, 170]);
  const l1 = await p.evaluate(() => { const E = MAPA.editor.E; return E.j.salas[E.sala].itens.slice(-1)[0]; });
  ok(Math.abs(l1.dy - 40) <= 4 && Math.abs(l1.w - 190) <= 4 && l1.fio === 'fio', 'ponta do LED solta: ' + JSON.stringify([l1.w, l1.dy, l1.fio]));
  await arrasta([led.x - 80 + l1.w / 2, 130 + l1.dy / 2], [led.x - 80 + l1.w / 2, 130 + l1.dy / 2 + 30]);
  ok(await p.evaluate(() => { const E = MAPA.editor.E; return Math.abs(E.j.salas[E.sala].itens.slice(-1)[0].bar - 30) <= 4; }), 'puxar o meio dá barriga no LED');
  await foto('05c-led');
  // copiar aqui, colar no vizinho; cômodo guardado aparece na lista; mapa comprido
  const cop = await p.evaluate(() => { const Ed = MAPA.editor, E = Ed.E, n = E.j.salas[1].itens.length; Ed.copia(); E.passa = { dentro: true, x: E.mm.rooms[1].x0 + 200, y: 120 }; Ed.cola(); const r = E.j.salas[1].itens.length === n + 1 && E.j.salas[1].itens[n].t === 'led'; document.getElementById('mzDes').click(); return r; });
  ok(cop, 'copiar de um cômodo e colar em outro');
  const meu = await p.evaluate(async () => { const E = MAPA.editor.E; E.painel = 'comodo'; MAPA.editor.pinta(); [...document.querySelectorAll('#mzProp button')].find((b) => b.textContent === 'GUARDAR CÔMODO').click(); await new Promise((r) => setTimeout(r, 50)); return MAPA.MEUS.le().length === 1 && /MEUS CÔMODOS/.test(document.getElementById('mzLista').textContent); });
  ok(meu, 'guardar cômodo para usar em outro mapa');
  // mapa da versão antiga abre igual: 2º andar vira piso e escada, e quem estava em cima continua em cima
  // peça em qualquer andar ou no ar, e a física que derruba quando a partida começa
  const fis = await p.evaluate(() => {
    const O = (t, x, y, e) => Object.assign({ k: 'obj', t, x, y }, e), j = MAPA.limpa({ qzmapa: 2, visual: 'adega', salas: [{ nome: 'A', w: 900, itens: [{ k: 'saida', x: 850 }, { k: 'piso', x: 320, y: 196, w: 560 }, { k: 'escada', x: 670, y: 196, w: 140, lado: 'esq' }, { k: 'perk', t: 'jug', x: 90, y: 150 }, { k: 'geladeira', x: 170, y: 170 }, { k: 'loja', x: 300, y: 180 }, { k: 'expl', t: 'gas', x: 520, y: 120 }, O('bancada', 400, 250), O('tv', 400, 215), O('sofa', 480, 150), O('sofa', 200, 230, { fis: 0 }), O('quadro', 440, 120, { fis: 1 })] }, { nome: 'B', w: 500, itens: [{ k: 'saida', x: 90 }] }] });
    const m = MAPA.compila(j), t = MAPA.compila(j, 1), s = JSON.stringify(j), v = JSON.stringify(MAPA.limpa(JSON.parse(s))) === s;
    return { perk: m.perks[0].y, box: m.box.y, loja: m.stallSpots[0].y, gas: m.dynp[0].y, sol: m.soltos.map((o) => o.k + ' ' + o.pe), presa: MAPA.pousos(j.salas[0]).size, tela: t.perks[0].y, v };
  });
  ok(fis.perk === 196 && fis.box === 196 && fis.loja === 196 && fis.gas === 196 && fis.tela === 150 && fis.v, 'perk, geladeira, loja e galão caem no andar de cima ' + JSON.stringify(fis));
  ok(fis.sol.join() === 'perk 196,obj 322,obj 292,obj 196,obj 196' && fis.presa === 8, 'móvel solto cai e empilha, móvel preso fica no lugar');
  const v1 = await p.evaluate(() => { const j = MAPA.limpa({ qzmapa: 1, visual: 'adega', salas: [{ nome: 'A', w: 520, chao: { tipo: 'checker', cor: '#c9c4b8', cor2: '#3a3a40' }, parede: { tipo: 'reboco', rodape: 1 }, andar: { lado: 'dir', larg: 220 }, itens: [{ k: 'perk', t: 'jug', x: 420, up: 1 }, { k: 'saida', t: 'hole', x: 60 }] }, { fora: 1, chao: { tipo: 'dirt', cor: '#8a857c' }, itens: [] }] }), m = MAPA.compila(j); return j.qzmapa === 2 && m.perks[0].y === 196 && m.rooms[0].escs.length === 1 && j.salas[1].chao.cor === MAPA.chaoDe('dirt')[2] && j.salas[0].parede.rodape === 32; });
  ok(v1, 'mapa feito na v29.53 abre igual');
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
    ok(j.qzmapa === 2 && j.salas.length === 5, 'arquivo exportado (' + fs.statSync(arq).size + ' bytes)');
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
    t.push(!/[<>"]/.test(x.nome + x.salas[0].nome), x.salas[0].w <= MAPA.LIM.wMax, x.salas[0].base === '', x.salas[0].itens.length === 2, x.salas[0].itens[1].t === '', x.inicio === 1);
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
  // no endereço oficial: ?mapas abre para admin e para quem só tem o criador de mapas; jogador comum não. Estúdios só para admin
  for (const quem of ['jogador', 'criador', 'admin']) {
    const adm = quem === 'admin', cria = quem !== 'jogador';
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
    await q.evaluate(([adm, cria]) => { Object.defineProperty(NET, 'logged', { get: () => true, configurable: true }); const o = NET.rpc; NET.rpc = (f, a) => f === 'studio_is_admin' ? Promise.resolve(adm) : f === 'map_can_create' ? Promise.resolve(cria) : o(f, a); UI.show('title'); }, [adm, cria]);
    await q.waitForTimeout(4000);
    const v = await q.evaluate(async () => {
      const on = MAPA.editor.E.on; if (on) MAPA.editor.fecha(); else UI.show('title');
      await new Promise((r) => setTimeout(r, 1500));
      return { on, b: !!document.getElementById('mzOpen'), pode: MAPA.ACESSO.pode(), estudio: !!document.getElementById('stuOpen'), armas: await ARM.admin() };
    });
    ok(!!v.on === cria && v.b === cria && v.pode === cria, quem + (cria ? ' abre' : ' não abre') + ' o criador pelo endereço oficial ' + JSON.stringify(v));
    ok(v.estudio === adm && v.armas === adm, quem + (adm ? ' vê' : ' não vê') + ' os estúdios');
    await q.screenshot({ path: path.join(OUT, '13-menu-' + quem + '.png') });
    await c2.close();
  }
  ok(!errs.length, 'sem erro de JavaScript (' + errs.length + ')');
  await b.close();
  console.log(bad ? bad + ' FALHA(S)' : 'TUDO OK');
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
