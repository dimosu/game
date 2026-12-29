// QA dos controles no celular (v30.15): direcional que volta sozinho, segundo dedo nos botões, tela que não estica e quadro leve.
// Uso: node tools/qa/celular.js <saida>
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const OUT = process.argv[2] || 'out', ROOT = path.join(__dirname, '../..');
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.wasm': 'application/wasm', '.mp3': 'audio/mpeg', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.ttf': 'font/ttf', '.css': 'text/css', '.woff2': 'font/woff2' };
fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log((c ? 'ok ' : 'FALHOU ') + m); };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 808, height: 365 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1' });
  await ctx.addInitScript(() => {
    localStorage.setItem('qz_save', JSON.stringify({ created: 1, matches: 5, level: 30, tut: 1, tutDone: 1, best: {}, won: { adega: 1, lava: 1 } }));
    window.__n = {}; const P = WebGL2RenderingContext.prototype;
    for (const k of ['getUniformLocation', 'getAttribLocation', 'getParameter', 'getError', 'uniform1f', 'uniform2fv', 'uniform3fv', 'uniform4fv', 'uniform1i']) { const f = P[k]; P[k] = function (...a) { __n[k] = (__n[k] || 0) + 1; return f.apply(this, a); }; }
  });
  await ctx.route('**/*', (r) => { const u = new URL(r.request().url()); if (u.hostname !== 'localhost') return r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }); const f = path.join(ROOT, u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname)); if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ status: 200, contentType: T[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); });
  const p = await ctx.newPage(), erros = []; p.setDefaultTimeout(60000); p.on('pageerror', (e) => erros.push(e.message));
  await p.goto('http://localhost/'); await p.waitForFunction(() => window.PONTE && PONTE.pronto);
  const E = (f, a) => p.evaluate(f, a), dorme = (t) => p.waitForTimeout(t);
  await E(() => { SAVE.save = SAVE.push = () => {}; NET.startRun = () => {}; HIST.escolhe('inf'); S.mi = 0; startGame(); });
  for (let i = 0; i < 8; i++) { await dorme(300); await E(() => { if (CINE.on) CINE.pula(); }); }
  await E(() => { S.buyPhase.duration = 9999; });
  const c = await ctx.newCDPSession(p), pt = {}, manda = (type, l) => c.send('Input.dispatchTouchEvent', { type, touchPoints: l });
  const down = (id, x, y) => (pt[id] = { x, y, id }, manda('touchStart', Object.values(pt))), mv = (id, x, y) => (pt[id] = { x, y, id }, manda('touchMove', Object.values(pt))), up = (id) => { const q = pt[id]; delete pt[id]; return manda('touchEnd', [q]); };
  const [x, y, w] = await E(() => { const r = sticks.L.el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width]; });
  const meio = (id) => E((i) => { const r = document.getElementById(i).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, id), anda = () => E(() => S.input.move);
  await down(1, x, y); await mv(1, x + w * .4, y); await dorme(150); ok(await anda() > .5, 'direcional anda');
  await E(() => sticksReset()); await dorme(50); await mv(1, x + w * .41, y); await dorme(150); ok(await anda() > .5, 'o dedo que já estava na tela volta a mandar depois de cena, loja ou pausa');
  { const q = await E(() => { for (const fx of [.42, .35, .28]) for (const fy of [.5, .4, .3]) { const e = document.elementFromPoint(innerWidth * fx, innerHeight * fy); if (!e.closest('button,.tbtn,.stZone')) return [innerWidth * fx, innerHeight * fy]; } }); await down(4, ...q); await dorme(60); await up(4); await dorme(120); ok(await anda() > .5, 'outro dedo na metade esquerda não rouba o direcional'); }
  // PAUSA com o polegar no direcional, sem o click do navegador (é o que o iPhone faz com o segundo dedo)
  const semClick = () => E(() => { window.__sc = (e) => { if (e.isTrusted) { e.stopImmediatePropagation(); e.preventDefault(); } }; window.addEventListener('click', __sc, true); });
  const toca = async (id) => { const [a, d] = await meio(id); await down(2, a, d); await dorme(40); await up(2); await dorme(350); };
  await toca('tqPausa'); ok(await E(() => S.mode) === 'pause', 'PAUSA com outro dedo na tela'); await E(() => $('bResume').onclick()); await dorme(200);
  await mv(1, x + w * .4, y); await dorme(150); ok(await anda() > .5, 'direcional segue valendo ao voltar da pausa');
  await semClick(); await toca('tqMapa'); ok(await E(() => !$('phone').classList.contains('hidden')), 'MAPA com outro dedo na tela'); await E(() => { UI.phoneClose(); window.removeEventListener('click', __sc, true); }); await dorme(200);
  await toca('tqMapa'); ok(await E(() => !$('phone').classList.contains('hidden')), 'um toque vale uma vez só (abre e não fecha)'); await E(() => UI.phoneClose());
  // dedo que começou num botão e escorregou não vira direcional
  await up(1); await dorme(80); ok(await anda() === 0, 'soltou, parou'); const [jx, jy] = await meio('bReload'); await down(3, jx, jy); await mv(3, x + w * .4, y); await dorme(120); ok(await E(() => sticks.L.id) === null, 'dedo que saiu de um botão não vira direcional'); await up(3);
  ok(await E(() => { const e = new Event('gesturestart', { cancelable: true }); window.dispatchEvent(e); return e.defaultPrevented; }), 'pinça não estica a tela');
  // a caixa da arma não é refeita a cada tiro
  ok(await E(async () => { const e = document.querySelector('#nhArma .sl button') || document.querySelector('#nhArma').firstElementChild, w = S.player.ws[S.player.cur]; w.mag--; await new Promise((r) => setTimeout(r, 300)); return e && e.isConnected && document.getElementById('nhArma').textContent.includes(w.mag); }), 'número da munição muda sem refazer os botões');
  const N = await E(async () => { const q = () => new Promise(requestAnimationFrame); for (let i = 0; i < 5; i++) await q(); __n = {}; const f0 = S.t; for (let i = 0; i < 20; i++) await q(); return { ...__n, t: S.t - f0 }; });
  ok(!['getUniformLocation', 'getAttribLocation', 'getParameter', 'getError'].some((k) => N[k]), 'nenhuma pergunta à placa de vídeo por quadro ' + JSON.stringify(N));
  ok(await E(() => LEVE.nivel >= 2 && !MOTOR.Q.pasR), 'celular no nível leve, sem reflexo');
  ok(!erros.length, 'sem erro de página ' + erros.slice(0, 3)); await p.screenshot({ path: OUT + '/celular.png' }); await b.close(); console.log(bad ? bad + ' falha(s)' : 'tudo certo'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
