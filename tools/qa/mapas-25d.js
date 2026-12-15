// Prints dos mapas para a revisão 2.5D: cada mapa, PC e celular, em várias posições da câmera.
// Serve o index.html em http://localhost/ (trava de domínio). Uso: node tools/qa/mapas-25d.js <pasta-saida> [index.html] [mapa,mapa] [periodo]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || 'out', HTML = process.argv[3] || 'index.html';
const ONLY = (process.argv[4] || '').split(',').filter(Boolean), PER = process.argv[5] || 'noite';
// 6º argumento opcional: posições x separadas por vírgula (no lugar do começo + portas)
const XS = (process.argv[6] || '').split(',').filter(Boolean).map(Number);
fs.mkdirSync(OUT, { recursive: true });
const html = fs.readFileSync(HTML), ROOT = path.dirname(path.resolve(HTML));
const DEV = { pc: { width: 1366, height: 768 }, celular: { width: 844, height: 390, isMobile: true, hasTouch: true, deviceScaleFactor: 1 } };
(async () => {
  const b = await chromium.launch();
  let bad = 0;
  for (const [dn, vp] of Object.entries(DEV)) {
    const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch });
    await ctx.addInitScript(() => {
      try {
        const d = JSON.parse(localStorage.getItem('qz_save') || '{}');
        Object.assign(d, { created: 1, matches: 5, level: 10, tut: 1, unlockAll: 1, won: { adega: 1, lava: 1, quadra: 1, laje: 1, cristo: 1, copa: 1, lapa: 1 } });
        localStorage.setItem('qz_save', JSON.stringify(d));
      } catch (e) {}
      try { navigator.serviceWorker && (navigator.serviceWorker.register = () => Promise.reject()); } catch (e) {}
    });
    await ctx.route('http://localhost/**', (r) => { const u = new URL(r.request().url()); if (u.pathname === '/' || u.pathname === '/index.html') return r.fulfill({ body: html, contentType: 'text/html' }); const f = path.join(ROOT, decodeURIComponent(u.pathname)); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404 }); });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => { bad++; console.log('ERR', e.message); });
    await p.goto('http://localhost/', { waitUntil: 'load' });
    await p.waitForTimeout(2500);
    await p.mouse.click(5, 5);
    await p.evaluate(() => { try { SAVE.unlink && SAVE.unlink(); } catch (e) {} try { acctHome(); } catch (e) {} try { TUT.on = 0; TUT.start = () => {}; } catch (e) {} });
    await p.waitForTimeout(1000);
    const ids = await p.evaluate(() => MAPS.map((m) => m.id));
    for (const id of ids) {
      if (ONLY.length && !ONLY.includes(id)) continue;
      await p.evaluate(([id, per]) => { S.mi = MAPS.findIndex((m) => m.id === id); S.period = per; try { FXV.st.force = 'clear'; } catch (e) {} try { QUAL.mode = 'alta'; QUAL.tier = 0; } catch (e) {} startGame(); }, [id, PER]);
      await p.waitForFunction(() => S.mode === 'play', null, { timeout: 20000 });
      await p.evaluate(() => { try { skipPause && skipPause(); } catch (e) {} try { QUAL.mode = 'alta'; QUAL.tier = 0; } catch (e) {} });
      await p.waitForTimeout(1500);
      // fotos: começo, meio e fim da área jogável (o jogador anda junto para a câmera seguir)
      // começo, uma porta à esquerda do centro e outra à direita (mostra a espessura das paredes dos dois lados)
      const xs = XS.length ? XS : await p.evaluate(() => { const m = MAPS[S.mi], d = m.doors, k = d.length >> 1; return [m.start[0], d[Math.max(0, k - 1)].x + 170, d[k].x - 170]; });
      await p.waitForTimeout(3500);
      for (let k = 0; k < xs.length; k++) {
        await p.evaluate((x) => { S.player.x = x; S.player.y = G0; S.zs.length = 0; S.cam.x = Math.max(0, x - VW / 2); }, xs[k]);
        // QA_JS: código opcional rodado antes de cada foto (o retorno sai no console), para conferir estado
        if (process.env.QA_JS) console.log(dn, id, xs[k], JSON.stringify(await p.evaluate(process.env.QA_JS)));
        await p.waitForTimeout(700);
        await p.screenshot({ path: `${OUT}/${dn}-${id}-${k + 1}.png` });
      }
      await p.evaluate(() => { try { endGame(false); } catch (e) {} S.mode = 'title'; });
      await p.waitForTimeout(1200);
    }
    await ctx.close();
  }
  await b.close();
  console.log(bad ? 'ERROS: ' + bad : 'ok');
})();
