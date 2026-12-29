// QA de peso em vários telefones de uma vez (v30.36): do Android de 2 GB ao iPhone novo. Cada um abre o jogo com a tela, a memória e a placa que ele diz ter.
// Diz: nível escolhido, comandos de vídeo, JavaScript e placa por quadro, memória de imagem, programas montados e tempo até o jogo ficar pronto.
// O vídeo é por software: serve para comparar uma versão com a outra, não para dizer quantos quadros o aparelho faz.
// Uso: node tools/qa/aparelhos.js <saida> [--raiz=outra pasta do jogo] [--so=go,a05,a54,se,ip11,ip15,s24] [--mapa=0] [--zumbis=14] [--qual=auto]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const A = process.argv.slice(2), OUT = A.find((a) => !a.startsWith('--')) || 'out', arg = (n, d) => (A.find((a) => a.startsWith('--' + n + '=')) || '=' + d).split('=')[1];
const ROOT = path.resolve(arg('raiz', path.join(__dirname, '../..'))), MAPA = +arg('mapa', 0), NZ = +arg('zumbis', 14), QU = arg('qual', 'auto');
const AND = (m, v = 142) => `Mozilla/5.0 (Linux; Android 14; ${m}) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${v}.0.0.0 Mobile Safari/537.36`, IOS = (v) => `Mozilla/5.0 (iPhone; CPU iPhone OS ${v.replace('.', '_')} like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/${v} Mobile/15E148 Safari/604.1`;
const AP = {
  go: { nome: 'Android de 2 GB sem cor em ponto flutuante', w: 720, h: 320, d: 2, ua: AND('moto e6', 109), mem: 2, nu: 4, gpu: 'PowerVR Rogue GE8300', semFloat: 1 },
  a05: { nome: 'Galaxy A05', w: 853, h: 360, d: 1.875, ua: AND('SM-A055M'), mem: 4, nu: 8, gpu: 'Mali-G52 MC2' },
  a54: { nome: 'Galaxy A54', w: 892, h: 384, d: 2.625, ua: AND('SM-A546E'), mem: 8, nu: 8, gpu: 'Mali-G68' },
  se: { nome: 'iPhone SE', w: 667, h: 331, d: 2, ua: IOS('16.6'), nu: 4, gpu: 'Apple GPU' },
  ip11: { nome: 'iPhone 11', w: 808, h: 365, d: 2, ua: IOS('18.5'), nu: 4, gpu: 'Apple GPU' },
  ip15: { nome: 'iPhone 15 Pro', w: 734, h: 343, d: 3, ua: IOS('18.5'), nu: 4, gpu: 'Apple GPU' },
  s24: { nome: 'Galaxy S24', w: 780, h: 360, d: 3, ua: AND('SM-S921B'), mem: 8, nu: 8, gpu: 'Xclipse 940' } };
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.wasm': 'application/wasm', '.webp': 'image/webp', '.png': 'image/png', '.json': 'application/json', '.ttf': 'font/ttf', '.css': 'text/css', '.woff2': 'font/woff2' };
fs.mkdirSync(OUT, { recursive: true }); let mal = 0;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const id of arg('so', Object.keys(AP).join()).split(',')) {
    const a = AP[id], ctx = await b.newContext({ viewport: { width: a.w, height: a.h }, deviceScaleFactor: a.d, hasTouch: true, isMobile: true, userAgent: a.ua });
    await ctx.addInitScript(([a, qual]) => {
      localStorage.setItem('qz_save', JSON.stringify({ created: 1, matches: 5, level: 30, tut: 1, tutDone: 1, qual, best: {}, won: { adega: 1, lava: 1, quadra: 1, laje: 1, cristo: 1, copa: 1, lapa: 1 } }));
      Object.defineProperty(navigator, 'deviceMemory', { get: () => a.mem }); Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => a.nu }); if (/iPhone/.test(a.ua)) Object.defineProperty(navigator, 'platform', { get: () => 'iPhone' });
      for (const C of [WebGLRenderingContext, WebGL2RenderingContext]) { const g = C.prototype.getParameter; C.prototype.getParameter = function (k) { return k === 37446 ? a.gpu : g.call(this, k); }; if (a.semFloat) { const e = C.prototype.getExtension; C.prototype.getExtension = function (n) { return /color_buffer|float_linear/.test(n) ? null : e.call(this, n); }; } }
      const P = WebGL2RenderingContext.prototype, BY = { 32856: 4, 6408: 4, 34842: 8, 35898: 4, 33190: 4, 34836: 16 }; window.__c = {}; window.__m = { gpu: 0, prog: 0, msProg: 0 }; const tm = new Map(), at = new Map(); let ativo = 0;
      const poe = (t, n) => { __m.gpu += n - (tm.get(t) || 0); tm.set(t, n); };
      const antes = { activeTexture: (g, [u]) => { ativo = u; }, bindTexture: (g, [, t]) => { at.set(ativo, t); }, texStorage2D: (g, [, l, f, w, h]) => poe(at.get(ativo), w * h * (BY[f] || 4) * (l > 1 ? 4 / 3 : 1)), texImage2D: (g, q) => { const im = q[5], w = q.length > 6 ? q[3] : im.width, h = q.length > 6 ? q[4] : im.height; poe(at.get(ativo), w * h * 4); }, generateMipmap: () => { const t = at.get(ativo); if (!t.__mm) { t.__mm = 1; } }, deleteTexture: (g, [t]) => { if (t) { __m.gpu -= tm.get(t) || 0; tm.delete(t); } }, createProgram: () => { __m.prog++; } };
      for (const k of Object.getOwnPropertyNames(P)) { const d = Object.getOwnPropertyDescriptor(P, k); if (typeof d.value !== 'function' || k === 'isContextLost') continue; const f = d.value, an = antes[k], cr = /Shader|Program(?!s)/.test(k) && k !== 'useProgram'; P[k] = function (...q) { __c.todos = (__c.todos || 0) + 1; if (an) an(this, q); if (!cr) return f.apply(this, q); const t = performance.now(), r = f.apply(this, q); __m.msProg += performance.now() - t; return r; }; }
    }, [a, QU]);
    await ctx.route('**/*', (r) => { const u = new URL(r.request().url()); if (u.hostname !== 'localhost') return r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }); const f = path.join(ROOT, u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname)); if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ status: 200, contentType: T[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); });
    const p = await ctx.newPage(), erros = [], E = (f, x) => p.evaluate(f, x); p.setDefaultTimeout(60000); p.on('pageerror', (e) => erros.push(e.message)); p.on('console', (m) => m.type() === 'error' && !/404|Failed to load/.test(m.text()) && erros.push(m.text().slice(0, 300)));
    const t0 = Date.now(); await p.goto('http://localhost/'); await p.waitForFunction(() => window.PONTE && (PONTE.pronto || PONTE.erro > 3)); const pronto = Date.now() - t0, abre = await E(() => PONTE.pronto && ({ ...__m }));
    if (!abre) { mal++; console.log(`FALHOU ${id} (${a.nome}): o jogo não abre. ${erros.slice(0, 2).join(' | ')}`); await p.screenshot({ path: path.join(OUT, id + '.png') }); await ctx.close(); continue; }
    await E(() => { LEVE.vigia = () => { LEVE.escolha(); return true; }; });
    await E((i) => { SAVE.save = SAVE.push = () => {}; NET.startRun = () => {}; HIST.escolhe('inf'); S.mi = i; S.input.touch = true; startGame(); }, MAPA);
    for (let i = 0; i < 5; i++) { await p.waitForTimeout(250); await E(() => { if (CINE.on) CINE.pula(); }); }
    await E((nz) => { [...document.querySelectorAll('div')].filter((e) => /^TELA CHEIA NO/.test(e.textContent.trim())).forEach((e) => e.remove()); S.period = 'noite'; S.buyPhase.duration = 9999; const P_ = S.player; P_.maxHp = P_.hp = 1e9; P_.x = (M().rooms[0].x0 + M().rooms[0].x1) / 2; const v = ['ze', 'ze3', 'torcedor', 'grita2', 'ze2', 'ze']; let k = 0; for (let i = 0; i < 60 && S.zs.length < nz; i++) { try { spawnZombie({ x: P_.x, y: P_.y }, 'in', v[k++ % v.length]); } catch (e) { console.error(e.message); } } S.zs.forEach((z, i) => { z.x = P_.x + (i % 2 ? 1 : -1) * (40 + i * 16); z.y = P_.y; z.emerge = 0; z.hp = z.maxHp = 1e9; z.state = 'chase'; }); }, NZ);
    await p.waitForTimeout(1500);
    const R = await E(() => {
      cancelAnimationFrame(LOOPID); const un = () => { update(1 / 60); render(); UI.hud(); }, r = {}; un(); MOTOR.fim(); __c = {}; const N = 10; for (let i = 0; i < N; i++) un(); r.comandos = Math.round(__c.todos / N); MOTOR.fim();
      const t = []; for (let i = 0; i < 12; i++) { const a = performance.now(); un(); MOTOR.fim(); t.push(performance.now() - a); } t.sort((a, b) => a - b); r.quadro = +t[6].toFixed(1);
      const P = WebGL2RenderingContext.prototype, g = MOTOR.gl, nm = Object.getOwnPropertyNames(P).filter((k) => typeof Object.getOwnPropertyDescriptor(P, k).value === 'function' && !/^(isContextLost|get|check|create)/.test(k)); for (const k of nm) g[k] = () => {}; const a = performance.now(); for (let i = 0; i < 120; i++) un(); r.js = +((performance.now() - a) / 120).toFixed(2); for (const k of nm) delete g[k];
      r.nivel = LEVE.nivel; r.perfil = DEVP.kind; r.leve = !!MOTOR.Q.simples; r.tela = MOTOR.tam().join('x'); r.mem = Math.round(__m.gpu / 1048576); r.prog = __m.prog; r.heap = Math.round(performance.memory.usedJSHeapSize / 1048576); return r; });
    await E(() => { LOOPID = requestAnimationFrame(loop); }); await p.waitForTimeout(300); await p.screenshot({ path: path.join(OUT, id + '.png') });
    console.log(`${erros.length ? (mal++, 'FALHOU') : 'ok'} ${id.padEnd(5)} ${a.nome.padEnd(20).slice(0, 20)} ${R.perfil} nível ${R.nivel}${R.leve ? ' leve' : ''} ${R.tela} | ${R.comandos} comandos, quadro ${R.quadro} ms, js ${R.js} ms | imagem ${R.mem} MB, js ${R.heap} MB | ao abrir: ${(pronto / 1000).toFixed(1)} s, ${abre.prog} programas em ${Math.round(abre.msProg)} ms, ${Math.round(abre.gpu / 1048576)} MB${erros.length ? ' | ' + [...new Set(erros)].slice(0, 3).join(' | ') : ''}`); await ctx.close();
  }
  await b.close(); process.exit(mal ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
