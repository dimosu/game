// Compara a arma na mão: arte velha x nova, mesma cena. Uso: git show origin/main:index.html > qa-velho.html && node tools/qa/armas-na-mao.js <saida> qa-velho.html index.html pistol rifle ... (apague qa-velho.html depois)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [OUT, ...rest] = process.argv.slice(2);
const htmls = rest.filter((x) => x.endsWith('.html')), armas = rest.filter((x) => !x.endsWith('.html'));
fs.mkdirSync(OUT, { recursive: true });
const T = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch();
  for (const H of htmls) {
    const html = fs.readFileSync(H), tag = path.basename(H, '.html');
    const ctx = await b.newContext({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 });
    await ctx.addInitScript(() => { try { const d = JSON.parse(localStorage.getItem('qz_save') || '{}'); d.created = 1; d.matches = 3; d.level = 8; d.tut = 1; d.coins = 5000; localStorage.setItem('qz_save', JSON.stringify(d)); } catch (e) {} });
    await ctx.route('http://localhost/**', (r) => { const u = new URL(r.request().url()); if (u.pathname === '/' || u.pathname === '/index.html') return r.fulfill({ body: html, contentType: 'text/html' }); const f = path.join(path.dirname(H), decodeURIComponent(u.pathname)); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404 }); });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => console.log(tag, 'ERR', e.message));
    await p.goto('http://localhost/', { waitUntil: 'load' });
    await T(3000);
    await p.evaluate(() => { try { TUT.on = 0; TUT.start = () => {}; } catch (e) {} UI.show('title'); try { COOP.setWant(0); } catch (e) {} $('hud').classList.add('hidden'); roulette(); });
    await p.waitForFunction(() => S.mode === 'play', null, { timeout: 20000 });
    await T(1500);
    for (const a of armas) {
      await p.evaluate((a) => { for (const s of document.querySelectorAll('.screen')) s.classList.add('hidden'); giveWeapon(a, 'white', 1); S.player.cur = 1; S.player.aim = 0; S.player.face = 1; }, a);
      await T(300);
      const r = await p.evaluate(() => { const cv = document.querySelector('canvas#c') || document.querySelector('canvas'); const b = cv.getBoundingClientRect(); const k = b.width / VW; return { x: b.left + (S.player.x - S.camX) * k, y: b.top + S.player.y * k, k }; });
      await p.mouse.move(r.x + 300, r.y - 40 * r.k);
      await T(700);
      const w = 110 * r.k, h = 80 * r.k;
      await p.screenshot({ path: `${OUT}/${tag}-${a}.png`, clip: { x: Math.max(0, r.x - w * 0.35), y: Math.max(0, r.y - h * 0.75), width: w, height: h } });
    }
    await ctx.close();
  }
  await b.close();
})();
