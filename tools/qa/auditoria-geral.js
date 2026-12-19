// Auditoria geral do Quebrada Z (v29.41): roda o jogo em 4 telas (PC Full HD, PC HD, celular Android, celular pequeno),
// passa pelas telas do menu e joga um pouco em cada mapa. Junta num relatório só:
//  - erros de página e de console (pageerror, console.error)
//  - textos do canvas com letra que a fonte de pixel não tem (viram buraco na tela)
//  - textos do menu cortados (texto maior que a caixa) ou saindo da tela
//  - quadros por segundo e tempo de trabalho por quadro em cada mapa
// Uso: node tools/qa/auditoria-geral.js <pasta-saida> [index.html] [telas,csv]
// Nada sai da máquina: o jogo é servido por page.route em http://localhost/ (a trava de domínio libera localhost).
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || 'out', FILE = path.resolve(process.argv[3] || 'index.html'), ROOT = path.dirname(FILE);
fs.mkdirSync(OUT, { recursive: true });
const AND = 'Mozilla/5.0 (Linux; Android 13; SM-A145M) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36';
const VPS = {
  'pc-fullhd': { viewport: { width: 1920, height: 1080 } },
  'pc-hd': { viewport: { width: 1366, height: 768 } },
  'celular': { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, userAgent: AND },
  'celular-pequeno': { viewport: { width: 640, height: 360 }, hasTouch: true, isMobile: true, userAgent: AND },
};
const only = process.argv[4] ? process.argv[4].split(',') : Object.keys(VPS);
const T = (ms) => new Promise((r) => setTimeout(r, ms));
const SCREENS = ['title', 'profile', 'settings', 'how', 'campaign', 'select', 'friendScr', 'rankScr', 'feedScr', 'mshop'];
const rep = {};
(async () => {
  const b = await chromium.launch();
  for (const vp of only) {
    const R = rep[vp] = { errors: [], glyphs: {}, cut: {}, maps: [] };
    const ctx = await b.newContext({ deviceScaleFactor: 1, ...VPS[vp] });
    await ctx.route('**/*', (r) => {
      const u = new URL(r.request().url());
      if (u.hostname !== 'localhost') return r.abort();
      const p = decodeURIComponent(u.pathname);
      if (p === '/' || p === '/index.html') return r.fulfill({ body: fs.readFileSync(FILE), contentType: 'text/html' });
      const f = path.join(ROOT, p);
      return f.startsWith(ROOT) && fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' });
    });
    await ctx.addInitScript(() => {
      try { const d = JSON.parse(localStorage.getItem('qz_save') || '{}'); d.created = 1; d.matches = 5; d.level = 12; d.tut = 1; localStorage.setItem('qz_save', JSON.stringify(d)); } catch (e) {}
      try { navigator.serviceWorker && (navigator.serviceWorker.register = () => Promise.reject()); } catch (e) {}
      window.__gl = {};
    });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => R.errors.push('pageerror: ' + e.message));
    p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|ERR_FAILED|supabase|net::/.test(m.text())) R.errors.push('console: ' + m.text().slice(0, 200)); });
    await p.goto('http://localhost/', { waitUntil: 'load' });
    await T(2500);
    // textos do canvas: guarda cada letra que a fonte de pixel não tem
    await p.evaluate(() => {
      const o = window.pxText;
      window.pxText = function (x, ctx, s, ...r) {
        const u = String(s).toUpperCase();
        for (const ch of u) if (!FONT[ch] && !(window.FONT_ACC && FONT_ACC(ch))) (__gl[ch] = __gl[ch] || new Set()).add(u.slice(0, 40));
        return o.call(this, x, ctx, s, ...r);
      };
      try { TUT.on = 0; TUT.start = () => {}; } catch (e) {}
    });
    // texto cortado: elemento com texto direto cuja largura de conteúdo passa da caixa, ou que sai da tela
    const cutScan = (name) => p.evaluate((name) => {
      const out = [];
      for (const el of document.querySelectorAll('body *')) {
        if (!el.offsetParent || el.closest('.hidden') || /^(CANVAS|SVG|IMG|VIDEO|INPUT|SELECT|TEXTAREA|OPTION|path)$/i.test(el.tagName)) continue;
        const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1);
        if (!own) continue;
        const cs = getComputedStyle(el);
        if (cs.visibility === 'hidden' || +cs.opacity === 0) continue;
        const r = el.getBoundingClientRect();
        if (r.width < 2 || r.height < 2) continue;
        const t = el.textContent.trim().replace(/\s+/g, ' ').slice(0, 50);
        const clip = (cs.overflow !== 'visible' || cs.textOverflow === 'ellipsis') && (el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 3) && cs.overflowY !== 'auto' && cs.overflowY !== 'scroll';
        const off = r.right > innerWidth + 1 || r.left < -1;
        if (clip || off) out.push((clip ? 'cortado' : 'fora da tela') + ' #' + (el.id || el.className || el.tagName).toString().slice(0, 30) + ': "' + t + '"');
      }
      return out.slice(0, 40);
    }, name);
    for (const s of SCREENS) {
      try {
        await p.evaluate((s) => { if (s === 'campaign' && typeof buildCampaign === 'function') buildCampaign(); if (s === 'how' && typeof showHelp === 'function') return showHelp('title'); UI.show(s); }, s);
        await T(500);
        const c = await cutScan(s);
        if (c.length) R.cut[s] = c;
        await p.screenshot({ path: `${OUT}/${vp}-menu-${s}.png` });
      } catch (e) { R.errors.push('tela ' + s + ': ' + e.message.slice(0, 120)); }
    }
    // uma partida curta em cada mapa (vida infinita), medindo o quadro
    const nMaps = await p.evaluate(() => MAPS.length);
    for (let mi = 0; mi < nMaps; mi++) {
      try {
        await p.evaluate((mi) => {
          hurtPlayer = () => {};
          S.mi = mi; S.period = ['dia', 'tarde', 'noite'][mi % 3];
          startGame(); skipPause();
          window.__f = { fr: [], last: 0, on: 0 };
          const tick = (ts) => { if (__f.on && __f.last) __f.fr.push(ts - __f.last); __f.last = ts; if (__f.on >= 0) requestAnimationFrame(tick); };
          requestAnimationFrame(tick);
        }, mi);
        await T(1500);
        await p.evaluate(() => { __f.on = 1; S.input.fire = true; });
        await T(3500);
        const st = await p.evaluate(() => {
          __f.on = -1; S.input.fire = false;
          const a = __f.fr.slice().sort((x, y) => x - y), m = a.reduce((x, y) => x + y, 0) / (a.length || 1);
          return { map: MAPS[S.mi].id, fps: +(1000 / m).toFixed(1), p95ms: +(a[Math.floor(a.length * 0.95)] || 0).toFixed(1), work: +FPSW.work.toFixed(1), tier: QUAL.tier, zs: S.zs.filter((z) => z.state !== 'dead').length };
        });
        R.maps.push(st);
        if (mi === 0 || mi === nMaps - 1) {
          const c = await cutScan('hud');
          if (c.length) R.cut['hud-' + st.map] = c;
          await p.screenshot({ path: `${OUT}/${vp}-partida-${st.map}.png` });
        }
        await p.evaluate(() => { S.mode = 'menu'; document.body.classList.remove('playing'); UI.show('title'); });
        await T(300);
      } catch (e) { R.errors.push('mapa ' + mi + ': ' + e.message.slice(0, 160)); }
    }
    R.aparelho = await p.evaluate(() => typeof DEVP !== 'undefined' ? { perfil: DEVP.kind, nome: DEVP.label, gpu: DEVP.gpu, qualidade: QUAL.tier, auto: QUAL.mode } : null);
    R.glyphs = await p.evaluate(() => Object.fromEntries(Object.entries(__gl).map(([k, v]) => [k, [...v].slice(0, 6)])));
    await ctx.close();
    console.log(vp, JSON.stringify(R.aparelho), 'erros', R.errors.length, 'letras sem desenho', Object.keys(R.glyphs).join(''), 'telas com texto cortado', Object.keys(R.cut).length);
  }
  fs.writeFileSync(`${OUT}/relatorio.json`, JSON.stringify(rep, null, 1));
  await b.close();
})();
