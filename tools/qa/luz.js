// QA v29.98: luz nova (LUZ3). Quem liga, os 7 mapas sem erro, prévia do mapa, pausa, desligar no meio, erro e quadro lento.
// Uso: node tools/qa/luz.js <pasta-saida> [index.html] [--mapas=0,1] [--so=regras|mapas]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const A = process.argv.slice(2).filter((a) => !a.startsWith('--')), fl = (n) => (process.argv.find((a) => a.startsWith('--' + n + '=')) || '').split('=')[1];
const OUT = A[0] || 'out', HTML = path.resolve(A[1] || 'index.html'), SO = fl('so'), MAPAS = (fl('mapas') || '0,1,2,3,4,5,6').split(',').map(Number);
fs.mkdirSync(OUT, { recursive: true });
const html = fs.readFileSync(HTML), T = (ms) => new Promise((r) => setTimeout(r, ms));
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FALHA ') + m); if (!c) bad++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  // luz: valor salvo em qz_luz (null = nunca escolheu). placa: nome de placa de vídeo fingido
  const abre = async (luz, cel, placa) => {
    const ctx = await b.newContext({ viewport: cel ? { width: 844, height: 390 } : { width: 1100, height: 620 }, hasTouch: !!cel, isMobile: !!cel });
    await ctx.addInitScript(([l, g]) => {
      try { const d = JSON.parse(localStorage.getItem('qz_save') || '{}'); d.created = 1; d.matches = 3; d.level = 8; d.tut = 1; localStorage.setItem('qz_save', JSON.stringify(d)); if (l != null && !localStorage.getItem('__q')) { localStorage.setItem('qz_luz', l); localStorage.setItem('__q', 1); } } catch (e) {}
      if (g) { const o = WebGLRenderingContext.prototype.getParameter, gc = HTMLCanvasElement.prototype.getContext; if (/RTX/.test(g)) HTMLCanvasElement.prototype.getContext = function (t, ...a) { return t === 'webgl2' ? null : gc.call(this, t, ...a); }; WebGLRenderingContext.prototype.getParameter = function (k) { return k === 37446 ? g : o.call(this, k); }; }
    }, [luz, placa]);
    await ctx.route('**/*', (r) => { const u = new URL(r.request().url()); if (u.hostname !== 'localhost') return r.abort(); if (u.pathname === '/') return r.fulfill({ body: html, contentType: 'text/html' }); const f = path.join(path.dirname(HTML), decodeURIComponent(u.pathname)); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404 }); });
    const p = await ctx.newPage(); p.erros = []; p.on('pageerror', (e) => p.erros.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && /luz|frame|update|vidro/i.test(m.text())) p.erros.push(m.text()); });
    await p.goto('http://localhost/', { waitUntil: 'load' }); await p.waitForFunction(() => window.LUZ3 && typeof S !== 'undefined'); await T(1500);
    await p.evaluate(() => { try { TUT.on = 0; TUT.start = () => {}; COOP.setWant(0); } catch (e) {} SAVE.save = SAVE.push = () => {}; NET.startRun = () => {}; });
    return p;
  };
  const joga = (p, mi, hora, wx) => p.evaluate(([mi, h, w]) => { S.mi = mi; S.period = h; startGame(); FXV.set(w || 'clear'); for (const s of document.querySelectorAll('.screen')) s.classList.add('hidden'); }, [mi, hora, wx]);
  const acesa = (p) => p.waitForFunction(() => LUZ3.ativa && S.mode === 'play', null, { timeout: 60000 }).then(() => true, () => false);
  const regras = async () => {
    const NV = 'ANGLE (NVIDIA GeForce RTX 3060)', R = await Promise.all([[null, 0, NV], [null, 1, 'Adreno (TM) 740'], [null, 0, 'Intel(R) HD Graphics 4000'], ['0', 0, NV]].map(async ([l, c, g]) => { const p = await abre(l, c, g); await joga(p, 0, 'noite'); await T(2500); const r = await p.evaluate(() => ({ k: DEVP.kind, t: DEVP.tier, quis: VIDRO.on, seg: document.querySelector('#luzSeg .on').dataset.v, tela: LUZ3.ativa, modo: S.mode })); r.e = p.erros; await p.context().close(); return r; }));
    ok(R[0].quis === 1 && R[0].seg === 'on', 'computador: vem ligada ' + JSON.stringify(R[0]));
    ok(!R[0].tela && R[0].modo === 'play' && !R[0].e.length, 'computador sem WebGL2: fica o visual de sempre, sem erro');
    ok(!R[1].quis && R[1].seg === 'off', 'celular: vem desligada ' + JSON.stringify(R[1]));
    ok(!R[2].quis && R[2].seg === 'off', 'vídeo integrado antigo: vem desligada'); ok(!R[3].quis && R[3].seg === 'off', 'jogador desligou: continua desligada ao abrir de novo');
    const p = await abre('1'); await joga(p, 0, 'noite'); ok(await acesa(p), 'ligada na partida');
    // a prévia do mapa (tela de mapas, criador) usa o mesmo render e não pode sair preta
    const px = await p.evaluate(() => { const c = MAPA.quadro ? MAPA.quadro(0, 300) : scenePreview(0, 320, 180), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 40) n += d[i] + d[i + 1] + d[i + 2] > 40 ? 1 : 0; return n / (d.length / 40); });
    ok(px > 0.5, 'prévia do mapa continua desenhada (' + px.toFixed(2) + ')');
    ok(await p.evaluate(() => { const a = cv.getBoundingClientRect(), b = LUZ3.tela.getBoundingClientRect(); return Math.abs(a.left - b.left) + Math.abs(a.top - b.top) + Math.abs(a.width - b.width) + Math.abs(a.height - b.height) < 1; }), 'a tela da luz cobre exatamente a do jogo');
    await p.evaluate(() => LUZ3.liga(false)); await T(900); ok(await p.evaluate(() => !LUZ3.ativa && g === cx), 'desliga no meio da partida'); await p.screenshot({ path: `${OUT}/adega-desligada.png` });
    await p.evaluate(() => LUZ3.liga(true)); ok(await acesa(p), 'liga de novo no meio da partida');
    await p.evaluate(() => { window.__d = drawParts; window.__n = 0; drawParts = function () { if (window.__n++ < 1) throw Error('luz: erro de teste'); return __d.apply(this, arguments); }; }); await T(1500);
    ok(await p.evaluate(() => LUZ3.erros === 1 && LUZ3.ativa && S.mode === 'play'), 'erro num quadro: o jogo segue e a luz volta'); await p.evaluate(() => { drawParts = __d; }); p.erros = p.erros.filter((e) => !/erro de teste/.test(e));
    await p.evaluate(() => { S.mode = 'pause'; S.pauseDrawn = false; }); await T(900); ok(await p.evaluate(() => LUZ3.ativa), 'na pausa a cena continua na tela'); await p.evaluate(() => { S.mode = 'title'; }); await T(500); ok(await p.evaluate(() => !LUZ3.ativa), 'fora da partida a tela da luz some'); await p.evaluate(() => { S.mode = 'play'; }); await acesa(p);
    const q = await p.evaluate(() => { const t = QUAL.tier; QUAL.tier = 0; for (let i = 0; i < 50 && LUZ3.ativa; i++) { FPSW.ema = 20; fpsWatch(0.1); } const r = [LUZ3.ativa, localStorage.getItem('qz_luz'), QUAL.tier, document.getElementById('luzNote').textContent]; QUAL.tier = t; return r; });
    ok(!q[0] && q[1] === 'p' && q[2] === 0 && /pesou/.test(q[3]), 'quadro lento por 4 s: desliga sozinha e a qualidade não cai junto ' + JSON.stringify(q));
    await p.evaluate(() => { document.querySelectorAll('.screen').forEach((s) => s.classList.add('hidden')); const e = document.getElementById('settings'); e.classList.remove('hidden'); document.getElementById('luzSeg').scrollIntoView({ block: 'center' }); }); await T(300); await p.screenshot({ path: `${OUT}/ajustes.png` });
    ok(!p.erros.length, 'nenhum erro ' + p.erros.slice(0, 3)); await p.context().close();
  };
  const mapas = async () => {
    const p = await abre('1'), H = ['noite', 'tarde', 'dia'], W = ['clear', 'clear', 'rain', 'clear', 'storm', 'sand', 'rain'];
    for (const mi of MAPAS) {
      p.erros.length = 0; await joga(p, mi, H[mi % 3], W[mi]); const on = await acesa(p); await T(1200);
      await p.evaluate(() => { const P = S.player; S.spawnT = 999; for (let i = 0; i < 4; i++) spawnZombie({ x: P.x + 90 + i * 30, y: P.y, b: null }, 'in', 'ze'); for (const z of S.zs) { z.emerge = 0; z.state = 'in'; } P.hp = P.maxHp = 9999; P.aim = 0; giveWeapon('rifle', 'diamond', 0); P.cur = 0; explode(P.x + 260, P.y - 10, 60, 50); });
      await p.evaluate(() => { S.input.fire = true; }); await T(1500); const q = await p.evaluate(() => { const r = { erros: LUZ3.erros, ativa: LUZ3.ativa, id: M().id }; S.input.fire = false; return r; });
      await p.screenshot({ path: `${OUT}/mapa-${mi}.png` }); ok(on && q.ativa && !q.erros && !p.erros.length, `mapa ${q.id} (${H[mi % 3]}, ${W[mi]}) com tiro, zumbi e explosão ` + p.erros.slice(0, 2));
    }
    await p.context().close();
  };
  if (SO !== 'mapas') await regras(); if (SO !== 'regras') await mapas();
  await b.close(); console.log(bad ? bad + ' FALHAS' : 'TUDO OK'); process.exit(bad ? 1 : 0);
})();
