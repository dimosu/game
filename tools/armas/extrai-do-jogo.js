// extrai a arte original das armas (GUNS antes do remake) do index.html: tools/ink/velhas/<arma>.png (+ _hd) e pontos.json
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [H, OUT] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext();
  const html = fs.readFileSync(H);
  await ctx.route('http://localhost/**', (r) => { const u = new URL(r.request().url()); if (u.pathname === '/') return r.fulfill({ body: html, contentType: 'text/html' }); const f = path.join(path.dirname(H), decodeURIComponent(u.pathname)); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404 }); });
  const p = await ctx.newPage();
  await p.goto('http://localhost/', { waitUntil: 'load' });
  await p.waitForFunction(() => typeof GUNS !== 'undefined' && GUNS.rifle && GUNS.rifle.img && (GUNS.rifle.img.width || GUNS.rifle.img.naturalWidth), null, { timeout: 20000 });
  await new Promise((r) => setTimeout(r, 1500));
  const d = await p.evaluate(() => {
    const o = {};
    const png = (im) => { if (!im) return null; const w = im.width || im.naturalWidth, h = im.height || im.naturalHeight; const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, 0, 0); return c.toDataURL('image/png'); };
    for (const k in GUNS) { const G = GUNS[k]; o[k] = { img: png(G.img), hd: G.hd ? png(G.hd) : null, grip: G.grip, muz: G.muz, fore: G.fore || null, w: G.w, h: G.h }; }
    return o;
  });
  const pts = {};
  for (const k in d) {
    fs.writeFileSync(path.join(OUT, k + '.png'), Buffer.from(d[k].img.split(',')[1], 'base64'));
    if (d[k].hd) fs.writeFileSync(path.join(OUT, k + '_hd.png'), Buffer.from(d[k].hd.split(',')[1], 'base64'));
    pts[k] = { grip: d[k].grip, muz: d[k].muz, fore: d[k].fore, w: d[k].w, h: d[k].h };
  }
  fs.writeFileSync(path.join(OUT, 'pontos.json'), JSON.stringify(pts, null, 1));
  console.log(Object.keys(d).join(' '));
  await b.close();
})();
