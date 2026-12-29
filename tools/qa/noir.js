// QA do jogo noir (v30.02): menus, campanha, missões e online ligados na conta. Uso: node tools/qa/noir.js <saida> [--celular] [--so=menu,jogo]
// O servidor é falso (login e respostas vazias): nada sai para o Supabase de verdade.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const args = process.argv.slice(2), OUT = args.find((a) => !a.startsWith('--')) || 'out', CEL = args.includes('--celular'), so = (args.find((a) => a.startsWith('--so=')) || '').slice(5).split(',').filter(Boolean);
const ROOT = path.join(__dirname, '../..'), faz = (k) => !so.length || so.includes(k), T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.wasm': 'application/wasm', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.ttf': 'font/ttf', '.css': 'text/css', '.woff2': 'font/woff2' };
fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok     ' : 'FALHOU ') + m); if (!c) bad++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: CEL ? { width: 844, height: 390 } : { width: 1280, height: 720 }, hasTouch: CEL, isMobile: CEL });
  await ctx.addInitScript(() => { try { localStorage.setItem('qz_auth', JSON.stringify({ at: 'tok', rt: 'r', exp: Date.now() + 864e5 })); if (!localStorage.getItem('qz_save')) localStorage.setItem('qz_save', JSON.stringify({ created: 1, matches: 5, level: 10, tut: 1, tutDone: 1, name: 'TESTE', coins: 900, look: { skin: 2, eyes: 1, hairStyle: 3, hairColor: 1, body: 0 }, eq: {} })); navigator.serviceWorker.register = () => Promise.reject(); } catch (e) {} });
  const falta = new Set(), erros = new Set(), bytes = { n: 0, t: 0 };
  await ctx.route('**/*', (r) => {
    const u = new URL(r.request().url());
    if (u.hostname === 'localhost') { let p = decodeURIComponent(u.pathname); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p); if (!fs.existsSync(f)) { falta.add(p); return r.fulfill({ status: 404, body: '' }); } const d = fs.readFileSync(f); bytes.n++; bytes.t += d.length; return r.fulfill({ body: d, contentType: T[path.extname(f)] || 'application/octet-stream' }); }
    const J = (x) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(x) });
    if (u.pathname.includes('/profiles')) return J([{ id: 'u1', name: 'TESTE', show_photo: false }]);
    if (u.pathname.includes('/rpc/')) return J(null);
    if (u.pathname.includes('/auth/')) return J({});
    return J([]);
  });
  const p = await ctx.newPage(); p.setDefaultTimeout(60000);
  p.on('pageerror', (e) => erros.add(e.message + ' ' + (e.stack || '').split('\n')[1])); p.on('console', (m) => { if (/error|warning/.test(m.type()) && !/GL Driver|Failed to load|WebGL|AudioContext/.test(m.text())) erros.add(m.type() + ': ' + m.text().slice(0, 240)); });
  const foto = (n) => p.screenshot({ path: path.join(OUT, n + (CEL ? '-cel' : '') + '.jpg'), type: 'jpeg', quality: 80 }), esp = (ms) => p.waitForTimeout(ms);
  await p.goto('http://localhost/', { waitUntil: 'load' }); await p.waitForFunction(() => window.PONTE && (PONTE.pronto || PONTE.erro)); await esp(2500);
  const st = await p.evaluate(() => ({ pronto: PONTE.pronto, erro: PONTE.erro, logado: NET.logged, abertos: MAPS.map((m, i) => unlocked(i)), v: QZ_VERSION }));
  ok(st.pronto && !st.erro, 'motor noir abriu ' + JSON.stringify(st)); ok(st.logado, 'entrou com a conta'); ok(st.abertos[0] && !st.abertos[1], 'capítulos presos até vencer o anterior'); console.log('abriu com', bytes.n, 'arquivos,', (bytes.t / 1e6).toFixed(1), 'MB');
  await foto('00-entrada');
  if (faz('menu')) {
    await p.evaluate(() => { const e = document.getElementById('qmEntry'); if (e) e.click(); }); await p.evaluate(() => { try { acctHome(); } catch (e) {} UI.show('title'); }); await esp(2500); await foto('01-titulo');
    ok(await p.evaluate(() => /Jost/.test(getComputedStyle(document.querySelector('#title .btn, #title button')).fontFamily) && document.fonts.check('16px Jost')), 'menus na letra nova');
    for (const [n, f] of [['02-campanha', () => { $('bPlay').click(); }], ['03-loja', () => { UI.show('title'); [...document.querySelectorAll('#title button')].find((b) => /^\s*LOJA/.test(b.textContent)).click(); }], ['04-missoes', () => { UI.show('title'); QZMENU.abre(); }], ['05-personagem', () => { QZMENU.fecha(); PROVADOR.abre(); }]]) { try { await p.evaluate(f); await esp(1800); await foto(n); } catch (e) { ok(0, n + ' ' + e.message.split('\n')[0]); } }
    await p.evaluate(() => { try { PROVADOR.fecha && PROVADOR.fecha(); } catch (e) {} });
    for (const t of ['title', 'settings', 'pause', 'over', 'how', 'shopScr', 'profile', 'lobbyScr', 'creator', 'passScr', 'friends']) { if (await p.evaluate((t) => { const e = document.getElementById(t); if (!e) return false; UI.show(t); return true; }, t)) { await esp(500); await foto('06-' + t); } }
  }
  if (faz('jogo')) {
    await p.evaluate(() => { window.__tt = 1; }); await p.addScriptTag({ path: path.join(ROOT, 'noir/testes/teste.js') });
    await p.evaluate(() => TT.ini(0)); await esp(1500); await p.evaluate(() => { for (let i = 0; i < 6; i++) CINE.pula && CINE.pula(); }); await esp(2500); await foto('10-adega');
    ok(await p.evaluate(() => PONTE.on && document.body.classList.contains('noir')), 'partida desenhada pelo motor noir');
  }
  console.log('404:', [...falta]); console.log('erros:', [...erros]); console.log('total', bytes.n, (bytes.t / 1e6).toFixed(1), 'MB'); console.log(bad ? bad + ' falhas' : 'tudo ok'); await b.close(); process.exit(bad ? 1 : 0);
})();
