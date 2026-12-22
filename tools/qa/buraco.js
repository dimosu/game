// QA v29.64: a parede chega até a beira do buraco dos zumbis. Confere, em toda saída recortada, que nada é pintado fora do
// contorno (cantos do retângulo) e tira prints de todos os modelos na partida.
// Troca o modelo pelo campo Tipo do criador em cada tipo de parede e confere que ele aparece, na tela do criador e na partida.
// Uso: node tools/qa/buraco.js <pasta-saida> [index.html] [--so=rua-grade,dentro-reboco]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || 'out', HTML = path.resolve((process.argv[3] || '').startsWith('--') ? 'index.html' : process.argv[3] || 'index.html'), ROOT = path.join(__dirname, '../..');
fs.mkdirSync(OUT, { recursive: true });
let bad = 0;
const ok = (c, m) => { console.log((c ? 'ok  ' : 'FALHOU ') + m); if (!c) bad++; };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1366, height: 768 } }), errs = [];
  await ctx.addInitScript(() => { try { localStorage.setItem('qz_save', JSON.stringify({ created: 1, matches: 5, level: 10, tut: 1, tutDone: 1, name: 'TESTE' })); navigator.serviceWorker.register = () => Promise.reject(); } catch (e) {} });
  await ctx.route('**/*', (r) => { const u = new URL(r.request().url()), f = u.pathname === '/' ? HTML : path.join(ROOT, decodeURIComponent(u.pathname)); return u.hostname === 'localhost' && fs.existsSync(f) && fs.statSync(f).isFile() ? r.fulfill({ body: fs.readFileSync(f), contentType: f.endsWith('.html') ? 'text/html' : undefined }) : r.fulfill({ status: 404, body: '' }); });
  const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost/?mapas'); await p.waitForFunction(() => window.MAPA && MAPA.editor.E.on && INK.ok, null, { timeout: 30000 });
  // fora do contorno a tela tem que continuar igual
  const r = await p.evaluate(() => { const o = [], T = []; for (const l of ['gap', 'shutter', 'rasgo']) for (const per of ['dia', 'tarde', 'noite']) { const v = DRAW_PERIOD; DRAW_PERIOD = per; const [f, c] = mkCanvas(200, 120); c.fillStyle = '#ff00ff'; c.fillRect(0, 0, 200, 120); SAI.dentro(c, RNG(7), { x: 100, y: 110, h: 66, look: l }); DRAW_PERIOD = v; const L = SAI.linhas(l, 66, 100), d = c.getImageData(0, 0, 200, 120).data; let fora = 0, vazio = 0; for (let y = 0; y < 120; y++) for (let x = 0; x < 200; x++) { const q = L[y - 44], dentro = q && x >= 100 + q[0] && x < 100 + q[1], k = (y * 200 + x) * 4, rosa = d[k] === 255 && d[k + 1] === 0 && d[k + 2] === 255; if (!dentro && !rosa) fora++; if (dentro && rosa) vazio++; } o.push([l, per, fora, vazio]); } return o; });
  ok(r.every((q) => !q[2] && !q[3]), 'nada é pintado fora do contorno, e dentro não sobra vão ' + JSON.stringify(r.filter((q) => q[2] || q[3])));
  // os 12 modelos em cada parede: troca pelo campo "Tipo" de verdade e olha a tela do criador; depois joga com os 12 lado a lado
  const SALAS = { 'rua-nada': { fora: 1, parede: { tipo: 'nada' } }, 'rua-muro': { fora: 1, parede: { tipo: 'muro' } }, 'rua-tijolo': { fora: 1, parede: { tipo: 'tijolo' } }, 'rua-grade': { fora: 1, parede: { tipo: 'grade' } }, 'rua-casas': { fora: 1, parede: { tipo: 'casas' } }, 'dentro-reboco': { parede: { tipo: 'reboco' } }, 'dentro-tijolo': { parede: { tipo: 'tijolo' } }, 'dentro-azulejo': { parede: { tipo: 'azulejo' } }, 'campanha': null };
  const base = await p.evaluate(() => MAPA.daCampanha('adega').salas.find((s) => s.base && !MAPA.ehFora(s)).base);
  const TIPOS = await p.evaluate(() => SAI.TIPOS.map((q) => q[0])), so = (process.argv.find((a) => a.startsWith('--so=')) || '').slice(5);
  for (const [nome, sala] of Object.entries(SALAS)) {
    if (so && !so.split(',').includes(nome)) continue;
    const S0 = sala || { base }, abre = async (itens, w) => { await p.evaluate((j) => { if (MAPA.ST.modo) MAPA.sai && MAPA.sai(); MAPA.editor.abre(); MAPA.editor.importa(JSON.stringify(j)); }, { qzmapa: 2, visual: 'adega', periodo: 'dia', semente: 5, salas: [Object.assign({ nome: 'A', w, itens }, S0), { nome: 'B', w: 700, itens: [{ k: 'saida', x: 90 }] }] }); await p.waitForTimeout(350); };
    for (const y of nome === 'campanha' || nome.startsWith('dentro-a') || nome.endsWith('casas') ? [322] : [322, 196]) {
      await abre([{ k: 'saida', t: 'hole', x: 300, y }].concat(y < 322 ? [{ k: 'piso', x: 300, y: 196, w: 400 }] : []), 700);
      const n = await p.evaluate(() => MAPA.editor.E.j.salas[0].itens.findIndex((o) => o.k === 'saida'));
      await p.evaluate((n) => { const E = MAPA.editor.E; E.sel = { k: 'item', s: 0, i: n }; E.sala = 0; document.getElementById('mzZa').click(); const B = () => [...document.querySelectorAll('#mzPAbas button')]; B().pop().click(); B().find((b) => b.textContent === 'PEÇA').click(); }, n);
      const vistos = {}, looks = {};
      for (const t of TIPOS) {
        const r = await p.evaluate(async (t) => { const sel = [...document.querySelectorAll('#mzProp select')].find((q) => [...q.options].some((o) => o.value === 'tapume')); if (!sel) return null; sel.value = t; sel.onchange(); await new Promise((r) => setTimeout(r, 120)); const E = MAPA.editor.E, c = document.getElementById('mzCv'), w = E.mm.rooms[0].T.wins[0], z = E.cam.z, X = (E.mm.rooms[0].x0 + 300 - E.cam.x) * z, y0 = Math.round((c.height - VH * z) / 2); const d = c.getContext('2d').getImageData(Math.max(0, X - 45 * z | 0), Math.max(0, y0 + (w.yb - 100) * z | 0), 90 * z | 0, 100 * z | 0).data; let h = 0; for (let i = 0; i < d.length; i += 4) h = (h * 31 + d[i] * 7 + d[i + 1] * 3 + d[i + 2]) | 0; return { h, look: w.look, item: E.j.salas[0].itens.find((o) => o.k === 'saida').t }; }, t);
        if (!r) { ok(0, nome + ': campo Tipo não apareceu'); break; }
        looks[t] = r.look; (vistos[r.h] = vistos[r.h] || []).push(t);
      }
      const troca = TIPOS.filter((t) => t !== 'hole' && looks[t] !== (t === 'door' ? 'porta' : t)), rep = Object.values(vistos).filter((v) => v.filter((t) => t !== 'hole').length > 1);
      ok(!troca.length && !rep.length, nome + (y < 322 ? ' (2º andar)' : '') + ': os ' + TIPOS.length + ' modelos aparecem como escolhidos e são diferentes na tela ' + JSON.stringify({ troca, iguais: rep, automatica: looks.hole }));
    }
    // na partida
    if (nome === 'campanha') { await abre(TIPOS.slice(1, 4).map((t, i) => ({ k: 'saida', t, x: 120 + i * 130 })), 700); } else await abre(TIPOS.map((t, i) => ({ k: 'saida', t, x: 90 + i * 130 })), 1640);
    await p.evaluate(() => document.querySelector('#mzJoga').click());
    await p.waitForFunction(() => S.mode === 'play' && S.player && M().criador, null, { timeout: 20000 });
    const L = await p.evaluate(() => { S.bars.forEach((b) => { b.planks = 0; }); return S.bars.filter((b) => b.x < M().rooms[0].x0 + M().rooms[0].w).map((b) => b.look); });
    const quer = (nome === 'campanha' ? TIPOS.slice(1, 4) : TIPOS.slice(1)).map((t) => (t === 'door' ? 'porta' : t));
    ok(quer.every((t) => L.includes(t)), nome + ': na partida saem os modelos escolhidos ' + L);
    for (const x of nome === 'campanha' ? [320] : [380, 1080]) { await p.evaluate((x) => { S.zs.length = 0; S.player.x = M().rooms[0].x0 + x; S.cam.x = Math.max(0, S.player.x - VW / 2); }, x); await p.waitForTimeout(600); await p.screenshot({ path: path.join(OUT, nome + '-' + x + '.png') }); }
  }
  await b.close();
  ok(!errs.length, 'sem erro de página ' + errs.join(' | '));
  process.exit(bad ? 1 : 0);
})();
