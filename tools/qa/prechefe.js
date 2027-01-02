// QA: a parada antes do chefe (noir/prechefe.js). Ela abre, não tem relógio, o botão chama o chefe, e sair pela pausa no meio dela não trava a partida seguinte.
// Uso: node tools/qa/prechefe.js [pasta-saida]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), OUT = process.argv[2] || 'out', R = path.join(__dirname, '../..');
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.wasm': 'application/wasm' };
fs.mkdirSync(OUT, { recursive: true }); let bad = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FALHOU ') + m); if (!c) bad++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), c = await b.newContext({ viewport: { width: 960, height: 540 } }), erros = new Set();
  await c.addInitScript(() => { try { localStorage.setItem('qz_save', JSON.stringify({ created: 1, matches: 5, level: 10, eu: 1, tut: 1, tutDone: 1, best: {}, won: {} })); localStorage.setItem('qz_visita', '1'); navigator.serviceWorker.register = () => Promise.reject(); } catch (e) {}
    for (const k of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'clear', 'blitFramebuffer', 'generateMipmap']) WebGL2RenderingContext.prototype[k] = () => {}; });
  await c.route('**/*', (r) => { const u = new URL(r.request().url()); let q = decodeURIComponent(u.pathname); if (q === '/') q = '/index.html'; const f = path.join(R, q); if (u.hostname !== 'localhost' || !fs.existsSync(f) || !fs.statSync(f).isFile()) return r.fulfill({ status: 404, body: '' }); r.fulfill({ body: fs.readFileSync(f), contentType: T[path.extname(f)] || 'application/octet-stream' }); });
  const p = await c.newPage(); p.setDefaultTimeout(60000); p.on('pageerror', (e) => erros.add(e.message + ' ' + (e.stack || '').split('\n')[1]));
  await p.goto('http://localhost/'); await p.waitForFunction(() => window.CINE && window.PONTE && PONTE.pronto && window.ETAPA && window.PRECHEFE && window.HIST);
  const livre = async () => { for (let k = 0; k < 60 && await p.evaluate(() => CINE.on); k++) { await p.evaluate(() => { CINE.pula(); CINE.toque(); }); await p.waitForTimeout(200); } };
  const comeca = async (i, m) => { await p.evaluate(([i, m]) => { document.querySelectorAll('#qmEntry').forEach((e) => e.remove()); S.mi = i; HIST.escolhe(m); startGame(); setInterval(() => { if (S.player) S.player.hp = S.player.maxHp; }, 100); }, [i, m]); await p.waitForTimeout(1500); await livre(); };
  const ate = async (f, s = 15) => { for (let k = 0; k < s * 5; k++) { if (await p.evaluate(f)) return true; await livre(); await p.waitForTimeout(200); } return false; };
  const parada = async (onda = 14) => { await p.evaluate((onda) => { S.wait = 0; S.inter = 0; S.buyPhase.active = false; startRound(onda); S.toSpawn = S.spawned = 0; S.zs.length = 0; }, onda); return ate(() => PRECHEFE.on); };
  const est = () => p.evaluate(() => ({ on: PRECHEFE.on, fase: S.buyPhase.active, t: +S.buyPhase.t.toFixed(2), bossT: S.bossT, chefe: !!S.bossSpawned, round: S.round, shop: !!S.shopOpen, modo: S.mode, stall: S.stall && S.stall.target }));
  for (const [i, onda] of (process.argv[3] ? JSON.parse(process.argv[3]) : [[0, 14]])) {
    await comeca(i, 'camp'); const id = await p.evaluate(() => M().id); ok(await parada(onda), id + ' onda ' + onda + ': a parada abre'); const a = await est(); await p.waitForTimeout(6000); const d = await est(); ok(d.on && !d.chefe, id + ': sem relógio ' + JSON.stringify(d));
    if (i === 0) await p.screenshot({ path: path.join(OUT, 'prechefe.jpg'), type: 'jpeg', quality: 80 });
    { const h = await p.evaluate(() => document.getElementById('nhOnda').innerText.replace(/\s+/g, ' ')); ok(h.includes('ONDA ' + onda) && /ENFRENTAR O CHEFE/.test(h) && !/COMEÇA EM/.test(h), id + ': a HUD diz que é o chefe: ' + h); }
    await p.keyboard.press('KeyN'); ok(await ate(() => !PRECHEFE.on && (S.bossSpawned || window.VILOES && VILOES.V)), id + ': o botão chama o chefe ' + JSON.stringify(await est())); await livre();
    const luta = await ate(() => ARENA.A && ARENA.A.z.sala_ && !CINE.on); console.log('  arena', luta, await p.evaluate(() => { const A = ARENA.A; return A ? JSON.stringify({ sala: A.z.sala_, x: Math.round(S.player.x), z: Math.round(A.z.x) }) : ''; }));
    // mata o chefe e a sala reabre
    await p.evaluate(() => { const z = ARENA.A && ARENA.A.z; if (z) { z.hp = 0; killZ(z, false, 'nuke'); } }); await ate(() => !ARENA.A || ARENA.A.fim, 10); ok(await p.evaluate(() => !ARENA.A || !!ARENA.A.fim), id + ': chefe caiu, a arena abre');
    await livre(); await p.evaluate(() => { toMenu(); }); await p.waitForTimeout(600);
  }
  if (!process.argv[3]) for (const m of ['camp', 'inf']) {
    await comeca(0, 'camp'); ok(await parada(), 'parada de novo'); await p.keyboard.press('Escape'); await p.waitForTimeout(400); await p.evaluate(() => toMenu()); await p.waitForTimeout(600);
    await comeca(1, m); console.log('  depois', JSON.stringify(await est())); await p.evaluate(() => { S.buyPhase.t = Math.max(S.buyPhase.t, S.buyPhase.duration - 1.5); }); ok(!(await est()).on, m + ': a parada não sobra para a partida seguinte'); ok(await ate(() => S.round >= 1 && S.zs.length > 0, 40), m + ': a primeira onda vem ' + JSON.stringify(await est())); await p.evaluate(() => toMenu()); await p.waitForTimeout(500);
  }
  ok(!erros.size, 'sem erro de página ' + JSON.stringify([...erros])); console.log(bad ? bad + ' FALHAS' : 'TUDO OK'); await b.close(); process.exit(bad ? 1 : 0);
})();
