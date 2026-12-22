// QA da biblioteca de cenários (v29.55 e v29.57): desenha as peças novas nos 4 estados, usa as abas e os campos no criador de verdade,
// abre o Setor 01 pelo botão, confere o arquivo e joga nele. O online fica em tools/qa/multi.js --criador.
// Uso: node tools/qa/cenarios.js <pasta-saida> [index.html] [--celular]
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
  const ctx = await b.newContext(CEL ? { viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } : { viewport: { width: 1366, height: 768 }, deviceScaleFactor: 2 });
  await ctx.addInitScript(() => { try { localStorage.setItem('qz_save', JSON.stringify({ created: 1, matches: 5, level: 10, tut: 1, tutDone: 1, name: 'TESTE' })); navigator.serviceWorker.register = () => Promise.reject(); } catch (e) {} });
  await ctx.route('**/*', (r) => {
    const u = new URL(r.request().url()), f = u.pathname === '/' ? HTML : path.join(ROOT, decodeURIComponent(u.pathname));
    return u.hostname === 'localhost' && fs.existsSync(f) && fs.statSync(f).isFile() ? r.fulfill({ body: fs.readFileSync(f), contentType: TIPO[path.extname(f)] }) : r.fulfill({ status: 404, body: '' });
  });
  const p = await ctx.newPage(), errs = [];
  p.on('pageerror', (e) => { errs.push(e.message); console.log('ERR', e.message); });
  p.on('console', (m) => { if (/^mapa/.test(m.text())) { errs.push(m.text()); console.log('console:', m.text().slice(0, 300)); } });
  const foto = (n) => p.screenshot({ path: path.join(OUT, pre + n + '.png') });
  await p.goto('http://localhost/?mapas', { waitUntil: 'load' });
  await p.waitForFunction(() => window.MAPA && MAPA.editor.E.on && INK.ok, null, { timeout: 30000 });
  await p.waitForTimeout(1000);

  // toda peça desenha nos 4 estados, e os estados são diferentes entre si mas do mesmo tamanho de peça
  const r = await p.evaluate(() => {
    const vazia = [], igual = [], ids = CEN.LISTA.map((q) => q.id);
    for (const q of CEN.LISTA) {
      const f = ['', 'b', 'c', 'd'].map((e) => MAPA.figObj(MAPA.limpaItem({ k: 'obj', t: q.id, x: 100, y: 200, s: 3, est: e }, 900)));
      if (f.some((g) => !g || g.w < 3 || g.h < 3)) vazia.push(q.id);
      if (q.mat !== 'fio' && new Set(f.map((g) => g.c.toDataURL())).size < 4) igual.push(q.id);
    }
    return { n: ids.length, dup: ids.length - new Set(ids).size, vazia, igual };
  });
  ok(r.n > 90 && !r.dup && !r.vazia.length, r.n + ' peças desenham nos 4 estados, sem id repetido ' + r.vazia);
  ok(!r.igual.length, 'os 4 estados de cada peça são diferentes ' + r.igual);
  ok(await p.evaluate(() => { const L = MAPA.limpaItem({ k: 'obj', t: 'boteco', x: 1, est: 'zzz' }, 900), s = MAPA.limpaSala({ w: 700, est: '<b>', itens: [] }); return !('est' in L) && !('est' in s); }), 'estado inválido vindo de arquivo ou da rede é jogado fora');
  ok(await p.evaluate(() => MAPA.VIS.every((v) => { const j = MAPA.daCampanha(v.id); return j.salas.every((s) => !s.est && s.itens.every((o) => !o.est)); })), 'cópia dos 7 mapas da campanha não ganha estado nenhum');

  // nenhuma escrita passa da peça: com texto comprido, a peça de texto livre cresce; a de tamanho fixo encolhe a letra
  ok(await p.evaluate(() => { const L = 'CHURRASCO E CERVEJA GELADA NO MORRO 2026', T0 = window.T, ruim = []; for (const id of Object.keys(MAPA.O)) { const D = MAPA.O[id]; if (D.txt == null) continue; const o = MAPA.limpaItem({ k: 'obj', t: id, x: 100, y: 200, s: 3, txt: L }, 900), f = MAPA.figObj(o), g = MAPA.figObj(Object.assign({}, o, { txt: 'A' })); if (!(f.w >= textW(o.txt)) && (f.h > g.h + 60 || f.w > Math.max(g.w, 160) + 6)) ruim.push(id); } return ruim; }).then((r) => !r.length), 'placas e letreiros aguentam 40 letras');
  // regra do dono: todo setor tem no mínimo 3 lugares de loja e as 9 máquinas de perk, nos 4 estados
  const min = await p.evaluate(() => CEN.MAPAS.flatMap((q) => ['a', 'b', 'c', 'd'].map((e) => { const j = q.mapa(e), n = (k) => j.salas.reduce((a, s) => a + s.itens.filter((i) => i.k === k).length, 0), av = MAPA.confere(j); return n('loja') >= 3 && n('perk') === 9 && !av.length ? '' : q.id + e + ' loja ' + n('loja') + ' perk ' + n('perk') + ' ' + av.map((z) => z.msg); })).filter(Boolean));
  ok(!min.length, 'Setores 01 a 04 com 3 lojas ou mais, 9 perks e nenhum aviso ' + min);
  ok(await p.evaluate(() => CEN.SETORES.every((q) => { const s = q.sala(); return s.w > 500 && s.itens.some((i) => i.k === 'saida' || i.k === 'teto'); })), 'todo cômodo pronto abre e tem saída de zumbi');

  // Setor 01 pelo botão da janela MAPAS
  await p.evaluate(() => document.getElementById('mzMaps').click());
  await p.waitForTimeout(400); await foto('01-comecar-de-um-setor');
  await p.locator('button', { hasText: /^HABITADO$/ }).first().evaluate((e) => e.click());
  await p.waitForTimeout(1200); await foto('02-setor-01-no-editor');
  ok(await p.evaluate(() => MAPA.editor.E.j.nome === 'RUA DA PAZ' && MAPA.editor.E.erros.length === 0), 'Setor 01 abre no editor sem erro nem aviso');
  // abas novas
  const abas = ['FACHADAS', 'ESTRUTURA', 'INFRA', 'COMÉRCIO', 'DIA A DIA', 'PLANTAS', 'GRAFISMO', 'SALA', 'COZINHA', 'QUARTO', 'BANHEIRO E ÁREA', 'ADEGA', 'FLUXO E SOM', 'CARROS E MOTOS', 'ESPORTE E LAZER', 'MOVIMENTO'];
  const tem = await p.locator('#mzAbas button').allTextContents();
  ok(abas.every((a) => tem.includes(a)), 'abas novas na paleta: ' + abas.filter((a) => tem.includes(a)).join(', '));
  for (const [i, a] of ['FACHADAS', 'COMÉRCIO'].entries()) { await p.locator('#mzAbas button', { hasText: new RegExp('^' + a + '$') }).evaluate((e) => e.click()); await p.waitForTimeout(700); await foto('03-aba-' + (i + 1)); }
  // campos de estado: cômodo inteiro e uma peça só
  const muda = (nome, v) => p.locator('label.mzCampo', { has: p.locator('span', { hasText: new RegExp('^' + nome + '$') }) }).locator('select').evaluate((s, v) => { s.value = v; s.onchange(); }, v);
  const temCampo = await p.locator('label.mzCampo span', { hasText: /^Estado de tudo$/ }).count();
  ok(temCampo === 1, 'campo "Estado de tudo" aparece no cômodo');
  if (temCampo) {
    await muda('Estado de tudo', 'c'); await p.waitForTimeout(900); await foto('04-estado-de-tudo-apocalipse');
    ok(await p.evaluate(() => { const s = MAPA.editor.E.j.salas[0]; return s.est === 'c' && s.itens.filter((o) => o.k === 'obj').every((o) => o.est === 'c'); }), 'o cômodo inteiro vira apocalipse de uma vez');
    await muda('Estado de tudo', 'a'); await p.waitForTimeout(300);
    ok(await p.evaluate(() => { const s = MAPA.editor.E.j.salas[0]; return s.est === 'a' && s.itens.every((o) => !o.est); }), 'e volta para habitado');
  }
  // joga nos 4 estados, com o editor fechado (página sem ?mapas), para o print e o tempo serem do jogo
  await p.goto('http://localhost/', { waitUntil: 'load' });
  await p.waitForFunction(() => window.CEN && INK.ok && ARTIMG.noite && ARTIMG.noite.width && S.mode === 'menu', null, { timeout: 30000 });
  for (const e of ['a', 'b', 'c', 'd']) {
    await p.evaluate((e) => { MAPA.ST.imortal = true; MAPA.testa(CEN.mapa(e), { sala: 0 }); S.player.x = M().rooms[0].x0 + 1010; skipPause(); }, e);
    await p.waitForFunction(() => S.mode === 'play' && S.zs.length > 0, null, { timeout: 20000 });
    await p.waitForTimeout(1500); await foto('05-jogo-' + e);
    const q = await p.evaluate(() => new Promise((f) => { let n = 0; const t = performance.now(), g = () => ++n < 60 ? requestAnimationFrame(g) : f(Math.round((performance.now() - t) / 60)); g(); }));
    ok(await p.evaluate(() => S.mode === 'play' && MAPA_ON && !MAPA.editor.E.on), 'joga no Setor 01, estado ' + e + ' (' + q + ' ms por quadro aqui)');
    await p.evaluate(() => toMenu()); await p.waitForTimeout(300);
  }
  // os setores novos, na partida, com as peças que se mexem
  for (const [n, sala, x] of [[1, 0, 420], [1, 1, 420], [2, 1, 700], [2, 2, 420], [3, 0, 420], [3, 6, 420]]) {
    await p.evaluate(([n, sala, x]) => { MAPA.ST.imortal = true; MAPA.testa(CEN.MAPAS[n].mapa('a'), { sala }); S.player.x = M().rooms[sala].x0 + x; skipPause(); }, [n, sala, x]);
    await p.waitForFunction(() => S.mode === 'play' && S.zs.length > 0, null, { timeout: 20000 });
    await p.waitForTimeout(1200); await foto('06-setor-0' + (n + 1) + '-' + sala);
    const v = await p.evaluate(() => new Promise((f) => { let n = 0; const t = performance.now(), g = () => ++n < 60 ? requestAnimationFrame(g) : f([Math.round((performance.now() - t) / 60), (M().vivos || []).length]); g(); }));
    ok(await p.evaluate(() => S.mode === 'play'), 'joga no Setor 0' + (n + 1) + ', cômodo ' + sala + ' (' + v[0] + ' ms por quadro, ' + v[1] + ' peças que se mexem no mapa)');
    await p.evaluate(() => toMenu()); await p.waitForTimeout(300);
  }
  ok(!errs.length, 'sem erro de JavaScript (' + errs.length + ')');
  await b.close();
  console.log(bad ? bad + ' FALHAS' : 'TUDO OK'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
