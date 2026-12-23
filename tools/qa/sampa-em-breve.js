// Tela de campanhas com o cartão da campanha 2 (v29.83): prints e checagens em PC e celular.
// Uso: node tools/qa/sampa-em-breve.js <pasta-saida> [index.html]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || 'out', HTML = process.argv[3] || 'index.html', ROOT = path.dirname(path.resolve(HTML));
fs.mkdirSync(OUT, { recursive: true });
const html = fs.readFileSync(HTML);
const VPS = { pc: [1366, 768], celular: [844, 390], 'celular-pequeno': [667, 375] };
let bad = 0;
const ok = (c, t) => { if (!c) bad++; console.log(c ? 'ok  ' : 'FALHA', t); };
(async () => {
  const b = await chromium.launch();
  await Promise.all(Object.entries(VPS).map(async ([vp, [width, height]]) => {
    const mob = vp !== 'pc';
    const ctx = await b.newContext({ viewport: { width, height }, deviceScaleFactor: 2, hasTouch: mob, isMobile: mob, serviceWorkers: 'block' });
    await ctx.addInitScript(() => { try { localStorage.setItem('qz_save', JSON.stringify({ created: 1, matches: 3, level: 8, tut: 1 })); } catch (e) {} });
    await ctx.route('**/*', (r) => { const u = new URL(r.request().url()); if (u.hostname !== 'localhost') return r.abort(); if (u.pathname === '/') return r.fulfill({ body: html, contentType: 'text/html' }); const f = path.join(ROOT, decodeURIComponent(u.pathname)); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' }); });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => ok(false, `${vp}: erro de página ${e.message}`));
    await p.goto('http://localhost/', { waitUntil: 'load' });
    await p.waitForFunction(() => !document.getElementById('qzLoad'), null, { timeout: 40000 });
    await p.evaluate(() => { for (const id of ['qmEntry', 'qmIntro']) { const e = document.getElementById(id); e && e.remove(); } buildCampaign(); UI.show('campaign'); });
    await p.waitForTimeout(900);
    const r = await p.evaluate(async () => {
      const c = document.querySelector('.cpCard.soon'), cr = c.getBoundingClientRect(), im = new Image();
      im.src = NEXT_CAMPAIGN.art; await im.decode().catch(() => {});
      const fora = [...c.querySelectorAll('.cpK,.cpN,.cpP,.cpQ,.cpSoon')].filter((e) => { const q = e.getBoundingClientRect(); return q.width && (q.left < cr.left || q.right > cr.right + 1 || q.top < cr.top || q.bottom > cr.bottom + 1); }).map((e) => e.className);
      const s = c.querySelector('.cpSoon').getBoundingClientRect(), k = c.querySelector('.cpK').getBoundingClientRect();
      return { t: c.getAttribute('aria-label') + c.innerText, art: im.naturalWidth, fora, cobre: s.bottom > k.top && s.left < k.right, aberta: !document.getElementById('campaign').classList.contains('hidden'), n: document.querySelectorAll('.cpCard').length };
    });
    ok(r.aberta && r.n === 2, `${vp}: tela de campanhas com 2 cartões`);
    ok(/SAMPA APAGÃO/.test(r.t) && /EM BREVE/.test(r.t), `${vp}: nome e EM BREVE no cartão`);
    ok(r.art === 180, `${vp}: cartaz carregou`);
    ok(!r.fora.length && !r.cobre, `${vp}: texto dentro do cartão ${r.fora}`);
    await p.screenshot({ path: `${OUT}/${vp}.png` });
    await p.evaluate(() => document.querySelector('.cpCard.soon').click());
    ok(await p.evaluate(() => !document.getElementById('campaign').classList.contains('hidden')), `${vp}: tocar no cartão não abre nada`);
    await p.evaluate(() => document.querySelector('.cpCard:not(.soon)').click());
    ok(await p.evaluate(() => !document.getElementById('select').classList.contains('hidden')), `${vp}: HELL DE JANEIRO continua abrindo`);
    await ctx.close();
  }));
  await b.close();
  console.log(bad ? 'FALHAS: ' + bad : 'tudo ok');
  process.exit(bad ? 1 : 0);
})();
