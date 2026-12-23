// QA da rolagem dos menus (v29.98): setas, segurar, limites, roda do mouse dentro e fora do painel.
// Uso: node tools/qa/rolagem.js [index.html]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const F = path.resolve(process.argv[2] || 'index.html'), ROOT = path.dirname(F);
let ruim = 0;
const ok = (c, t) => { console.log((c ? 'ok   ' : 'FALHOU ') + t); if (!c) ruim++; };
(async () => {
  const b = await chromium.launch();
  for (const [w, h, cel] of [[2560, 1080], [1707, 585], [844, 390, 1]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: !!cel, isMobile: !!cel }), p = await ctx.newPage(), erros = [];
    p.on('pageerror', (e) => { if (!/reading 'items'/.test(e.message)) erros.push(e.message); });
    await p.addInitScript(() => localStorage.setItem('qz_save', JSON.stringify({ created: 1, tut: 1, level: 12, matches: 3 })));
    await p.route('**/*', (r) => { const u = new URL(r.request().url()); if (u.hostname !== 'localhost') return r.abort(); const f = u.pathname === '/' ? F : path.join(ROOT, decodeURIComponent(u.pathname)); return fs.existsSync(f) && fs.statSync(f).isFile() ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' }); });
    await p.goto('http://localhost/'); await p.waitForTimeout(3000);
    await p.evaluate(() => UI.show('settings')); await p.waitForTimeout(700);
    const est = () => p.evaluate(() => { const e = document.querySelector('#settings .panel'), v = (q) => { const x = document.querySelector(q); return !!x && x.getClientRects().length > 0; }; return { y: e.scrollTop, max: e.scrollHeight - e.clientHeight, sobe: v('.rolaB.cima:not(.hidden)'), desce: v('.rolaB:not(.cima):not(.hidden)'), rx: e.scrollWidth - e.clientWidth, ox: getComputedStyle(e).overflowX }; });
    const T = `${w}x${h} `;
    let s = await est();
    ok(s.max > 50 && s.desce && !s.sobe, T + 'no começo só a seta de descer aparece');
    const c = await p.evaluate(() => { const r = document.querySelector('.rolaB:not(.cima):not(.hidden)').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    if (cel) await p.touchscreen.tap(...c); else await p.mouse.click(...c);
    await p.waitForTimeout(800); s = await est();
    ok(s.y > 40 && s.sobe, T + 'clicar na seta desce e a de subir aparece');
    await p.mouse.move(...c); await p.mouse.down(); await p.waitForTimeout(4500); await p.mouse.up(); await p.waitForTimeout(500); s = await est();
    ok(Math.abs(s.y - s.max) < 8 && !s.desce && s.sobe, T + 'segurar vai até o fim e para: ' + Math.round(s.y) + ' de ' + s.max);
    ok(await p.evaluate(() => { const r = document.getElementById('bSetOk').getBoundingClientRect(); return r.top > 0 && r.bottom <= innerHeight; }), T + 'o OK continua na tela');
    if (!cel) {
      await p.mouse.move(20, h / 2); for (let i = 0; i < 40; i++) await p.mouse.wheel(0, -200);
      await p.waitForTimeout(700); s = await est();
      ok(s.y < 7 && !s.sobe, T + 'roda do mouse fora do painel sobe até o começo');
      await p.mouse.move(w / 2, h / 2); await p.mouse.wheel(0, 300); await p.waitForTimeout(500);
      ok((await est()).y > 100, T + 'roda do mouse dentro do painel desce');
    }
    await p.evaluate(() => UI.show('title')); await p.waitForTimeout(800); s = await est();
    ok(!s.desce && !s.sobe, T + 'fora do menu as setas somem');
    ok(!erros.length, T + 'sem erro de página ' + erros.slice(0, 2).join(' | '));
    await ctx.close();
  }
  await b.close(); console.log(ruim ? ruim + ' falha(s)' : 'TUDO OK'); process.exit(ruim ? 1 : 0);
})();
