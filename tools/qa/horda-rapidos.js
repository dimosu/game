// Teste v29.38: zumbi rápido/feral atravessa a fila de lentos (pedido do dono 15/12).
// Monta 4 lentos colados e 1 rápido atrás, todos indo até o jogador num trecho sem porta, e mede:
// em quanto tempo o rápido passa o primeiro lento, se os lentos empilham mais de 2, e se alguém subiu rápido demais.
// Uso: node tools/qa/horda-rapidos.js index.html [mapa,mapa]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const HTML = process.argv[2] || 'index.html', ONLY = (process.argv[3] || '').split(',').filter(Boolean);
const html = fs.readFileSync(HTML), ROOT = path.dirname(path.resolve(HTML));
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1366, height: 768 } });
  await ctx.addInitScript(() => {
    try { const d = JSON.parse(localStorage.getItem('qz_save') || '{}'); Object.assign(d, { created: 1, matches: 5, level: 10, tut: 1, unlockAll: 1, won: { adega: 1, lava: 1, quadra: 1, laje: 1, cristo: 1, copa: 1, lapa: 1 } }); localStorage.setItem('qz_save', JSON.stringify(d)); } catch (e) {}
    try { navigator.serviceWorker && (navigator.serviceWorker.register = () => Promise.reject()); } catch (e) {}
  });
  await ctx.route('http://localhost/**', (r) => { const u = new URL(r.request().url()); if (u.pathname === '/' || u.pathname === '/index.html') return r.fulfill({ body: html, contentType: 'text/html' }); const f = path.join(ROOT, decodeURIComponent(u.pathname)); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404 }); });
  const p = await ctx.newPage();
  let bad = 0;
  p.on('pageerror', (e) => { bad++; console.log('ERR', e.message); });
  await p.goto('http://localhost/', { waitUntil: 'load' });
  await p.waitForTimeout(2500);
  await p.mouse.click(5, 5);
  await p.evaluate(() => { try { SAVE.unlink && SAVE.unlink(); } catch (e) {} try { acctHome(); } catch (e) {} try { TUT.on = 0; TUT.start = () => {}; } catch (e) {} });
  await p.waitForTimeout(800);
  const ids = await p.evaluate(() => MAPS.map((m) => m.id));
  for (const id of ids) {
    if (ONLY.length && !ONLY.includes(id)) continue;
    await p.evaluate((id) => { S.mi = MAPS.findIndex((m) => m.id === id); S.period = 'dia'; try { FXV.st.force = 'clear'; } catch (e) {} startGame(); }, id);
    await p.waitForFunction(() => S.mode === 'play', null, { timeout: 20000 });
    await p.evaluate(() => { try { skipPause && skipPause(); } catch (e) {} });
    await p.waitForTimeout(1200);
    for (const ladoRapido of ['lento-na-frente', 'feral']) {
      const r = await p.evaluate(async (tipo) => {
        const m = M(), P = S.player;
        P.hp = P.maxHp = 1e9;
        // trecho reto sem porta: maior vão entre portas (ou bordas) no chão
        const xs = [m.inner[0], ...m.doors.map((d) => d.x).sort((a, b) => a - b), m.inner[1]];
        let a0 = xs[0], a1 = xs[1];
        for (let k = 1; k < xs.length; k++) if (xs[k] - xs[k - 1] > a1 - a0) { a0 = xs[k - 1]; a1 = xs[k]; }
        const px = a0 + 40, base = Math.min(a1 - 200, px + 360);
        P.x = px; P.y = G0; S.cam.x = Math.max(0, px - 200);
        S.zs.length = 0;
        const mk = (dx, fast, v) => {
          const z = spawnZombie({ x: base + dx, y: G0, b: null }, 'in', v);
          Object.assign(z, { x: base + dx, y: G0, gy: G0, state: 'in', onGround: true, elite: 0, buff: 0, run: fast, spd: fast ? 72 : 26, hp: 1e9, maxHp: 1e9 });
          if (v === 'selvagem') z.ab = null; // sem pulo: testa só a horda
          return z;
        };
        const slows = [0, 20, 40, 60].map((d) => mk(d, false, 'ze'));
        const fast = mk(130, true, tipo === 'feral' ? 'selvagem' : 'corredor');
        const t0 = S.t;
        let passT = -1, maxStack = 0, x0 = slows.map((z) => z.x);
        for (let k = 0; k < 80; k++) {
          await new Promise((r) => setTimeout(r, 100));
          if (passT < 0 && fast.x < Math.min(...slows.map((z) => z.x)) - 8) passT = S.t - t0;
          for (const a of slows) { let c = 0; for (const o of slows) if (Math.abs(a.x - o.x) < (a.w + o.w) * CONFIG.crowd.space * 0.5) c++; maxStack = Math.max(maxStack, c); }
        }
        const andou = slows.reduce((s, z, i) => s + (x0[i] - z.x), 0) / slows.length;
        const r = { tipo, vao: [a0 | 0, a1 | 0], passou: passT < 0 ? 'NUNCA' : +passT.toFixed(2), pilhaLentos: maxStack, lentosAndaram: Math.round(andou), rapidoX: Math.round(fast.x), primeiroLento: Math.round(Math.min(...slows.map((z) => z.x))) };
        S.zs.length = 0;
        return r;
      }, ladoRapido);
      console.log(id, JSON.stringify(r));
    }
    await p.evaluate(() => { try { endGame(false); } catch (e) {} S.mode = 'title'; });
    await p.waitForTimeout(1000);
  }
  await b.close();
  console.log(bad ? 'ERROS: ' + bad : 'ok');
})();
