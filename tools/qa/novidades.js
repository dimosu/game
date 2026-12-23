// Novidades: botão e cartão da tela inicial, janela com vídeo, aviso de versão nova e painel. PC, celular e tela pequena.
// Uso: node tools/qa/novidades.js <pasta de prints>
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), OUT = process.argv[2] || 'out';
fs.mkdirSync(OUT, { recursive: true });
let bad = 0;
const ok = (c, t, x) => { if (!c) bad++; console.log((c ? 'ok    ' : 'FALHA ') + t + (c || x === undefined ? '' : ' ' + JSON.stringify(x))); };
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const TELAS = { pc: [1366, 768], celular: [844, 390], pequeno: [667, 375] };
(async () => {
  const b = await chromium.launch();
  await Promise.all(Object.entries(TELAS).map(async ([n, [width, height]]) => {
    const mob = n !== 'pc', ctx = await b.newContext({ viewport: { width, height }, deviceScaleFactor: 2, hasTouch: mob, isMobile: mob, serviceWorkers: 'block' });
    await ctx.addInitScript(() => { const d = JSON.parse(localStorage.getItem('qz_save') || '{}'); d.created = 1; d.matches = 3; d.level = 8; d.coins = 4200; localStorage.setItem('qz_save', JSON.stringify(d)); });
    let nova = 0; const videos = [];
    await ctx.route('**/*', (r) => {
      const u = new URL(r.request().url());
      if (u.hostname !== 'localhost') return r.abort();
      if (u.pathname.endsWith('.mp4') && u.pathname.includes('novidades')) videos.push(u.pathname);
      if (u.pathname === '/') return r.fulfill({ body: nova && u.search.includes('nocache') ? html.replace(/QZ_VERSION='[\d.]+'/, "QZ_VERSION='99.1'") : html, contentType: 'text/html' });
      if (nova && u.pathname.endsWith('atual.json')) return r.fulfill({ json: { ...JSON.parse(fs.readFileSync(path.join(ROOT, 'media/novidades/atual.json'))), v: '99.1' } });
      const f = path.join(ROOT, u.pathname.endsWith('/') ? u.pathname + 'index.html' : u.pathname);
      return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404 });
    });
    const p = await ctx.newPage(), erros = [];
    p.on('pageerror', (e) => erros.push(e.message));
    await p.goto('http://localhost/');
    await p.waitForFunction(() => !document.getElementById('qzLoad') && window.NOVI && NOVI.d, null, { timeout: 40000 });
    // vai direto para a tela inicial (a entrada pede toque, e o login não existe aqui)
    const menu = () => p.evaluate(() => { for (const s of document.querySelectorAll('.screen')) s.classList.toggle('hidden', s.id !== 'title'); for (const i of ['qmEntry', 'qmIntro']) { const e = document.getElementById(i); if (e) e.remove(); } });
    await menu(); await p.waitForTimeout(1200); await menu();
    ok(await p.evaluate(() => !!document.getElementById('novCard') && document.getElementById('bNov').classList.contains('novo')), n + ' cartão e botão aparecem');
    ok(!videos.length, n + ' vídeo não é baixado antes de abrir', videos);
    const bate = await p.evaluate(() => {
      const R = (e) => e.getBoundingClientRect(), c = document.getElementById('novCard'), r = R(c), out = [];
      if (r.left < 0 || r.top < 0 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) out.push('fora da tela');
      for (const e of document.querySelectorAll('#title button, #title .chip, #title .tNow, #title .tMarcus')) {
        if (c.contains(e) || !e.offsetWidth) continue;
        const q = R(e); if (q.left < r.right - 1 && q.right > r.left + 1 && q.top < r.bottom - 1 && q.bottom > r.top + 1) out.push(e.id || e.className);
      }
      const T = [...document.querySelectorAll('#title .qmTopR>*, #title .chip, #title .tMarcus')].filter((e) => e.offsetWidth);
      for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const a = R(T[i]), q = R(T[j]); if (a.left < q.right - 2 && a.right > q.left + 2 && a.top < q.bottom - 2 && a.bottom > q.top + 2) out.push((T[i].id || T[i].textContent) + ' x ' + (T[j].id || T[j].textContent)); }
      return out;
    });
    ok(!bate.length, n + ' cartão e topo não tapam nada', bate);
    await p.screenshot({ path: `${OUT}/${n}-1-tela-inicial.png` });
    await p.click('#novCard .nvVer');
    await p.waitForFunction(() => { const v = document.querySelector('#novOv video'); return v && (v.currentTime > 0.3 || v.error); }, null, { timeout: 15000 }).catch(() => {});
    const v = await p.evaluate(() => { const v = document.querySelector('#novOv video'), r = v.getBoundingClientRect(), b = document.querySelector('#novOv .btn').getBoundingClientRect(); return { t: v.currentTime, err: v.error && v.error.code, h264: v.canPlayType('video/mp4; codecs="avc1.4d401f"'), w: r.width, cabe: b.bottom <= innerHeight + 1 && r.bottom <= innerHeight + 1, itens: document.querySelectorAll('#novOv li').length }; });
    // o Chromium de teste não tem H.264: aí só se confere que o jogo avisa, sem travar
    ok(v.h264 ? v.t > 0.3 : await p.evaluate(() => !!document.querySelector('.nvErro')), n + (v.h264 ? ' vídeo toca' : ' sem H.264 neste navegador: aviso aparece'), v);
    ok(v.cabe && v.itens === 4 && v.w > width * 0.55, n + ' janela cabe na tela', v);
    await p.screenshot({ path: `${OUT}/${n}-2-janela.png` });
    await p.keyboard.press('Escape');
    ok(await p.evaluate(() => !document.getElementById('novOv') && !document.getElementById('novCard') && localStorage.getItem('qz_nov') === NOVI.d.v), n + ' ESC fecha e o cartão não volta');
    await p.click('#bNov'); ok(await p.evaluate(() => !!document.getElementById('novOv')), n + ' botão NOVIDADES abre de novo');
    await p.click('#novOv .btn');
    nova = 1; await p.evaluate(() => qzCheckUpdate());
    await p.waitForSelector('#qzUpdNov:not(.hidden)', { timeout: 5000 }).catch(() => {});
    await p.screenshot({ path: `${OUT}/${n}-3-aviso-versao.png` });
    ok(await p.evaluate(() => { const r = document.getElementById('qzUpd').getBoundingClientRect(); return !document.getElementById('qzUpdNov').classList.contains('hidden') && r.left >= 0 && r.right <= innerWidth; }), n + ' aviso de versão nova com VER NOVIDADES');
    await p.click('#qzUpdNov'); ok(await p.evaluate(() => document.querySelector('#novOv small').textContent.includes('99.1')), n + ' aviso mostra o vídeo da versão que chegou');
    nova = 0;
    await p.goto('http://localhost/painel/'); await p.waitForSelector('#nov:not([hidden])', { timeout: 5000 }).catch(() => {}); await p.waitForTimeout(400);
    ok(await p.evaluate(() => !document.getElementById('nov').hidden && document.querySelectorAll('#novL li').length === 4 && document.documentElement.scrollWidth <= innerWidth), n + ' painel com o vídeo');
    await p.screenshot({ path: `${OUT}/${n}-4-painel.png` });
    ok(!erros.length, n + ' sem erro de página', erros);
    await ctx.close();
  }));
  await b.close();
  console.log(bad ? bad + ' FALHAS' : 'TUDO OK'); process.exit(bad ? 1 : 0);
})();
