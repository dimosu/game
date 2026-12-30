// QA: sair de cada fase de São Paulo pelo SAIR da pausa e jogar outro mapa. O personagem tem que ficar no chão e andar como antes.
// Uso: node tools/qa/sai-sampa.js [--so=1,2,arena] [--etapas=arquivo] (o arquivo entra no lugar de noir/etapas.js, para comparar com uma versão antiga)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const V = process.argv.slice(2), op = (k) => (V.find((a) => a.startsWith('--' + k + '=')) || '').split('=')[1], R = path.join(__dirname, '../..'), TROCA = op('etapas');
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.wasm': 'application/wasm', '.m4a': 'audio/mp4', '.ttf': 'font/ttf' };
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FALHOU ') + m); if (!c) bad++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), c = await b.newContext({ viewport: { width: 960, height: 540 } }), erros = new Set();
  await c.addInitScript(() => {
    try { localStorage.setItem('qz_save', JSON.stringify({ created: 1, matches: 5, level: 10, eu: 1, tut: 1, tutDone: 1, best: {}, won: {} })); localStorage.setItem('qz_visita', '1'); navigator.serviceWorker.register = () => Promise.reject(); } catch (e) {}
    for (const k of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'clear', 'blitFramebuffer', 'generateMipmap']) WebGL2RenderingContext.prototype[k] = () => {};
  });
  await c.route('**/*', (r) => { const u = new URL(r.request().url()); let q = decodeURIComponent(u.pathname); if (q === '/') q = '/index.html'; const f = TROCA && q === '/noir/etapas.js' ? TROCA : path.join(R, q); if (u.hostname !== 'localhost' || !fs.existsSync(f) || !fs.statSync(f).isFile()) return r.fulfill({ status: 404, body: '' }); r.fulfill({ body: fs.readFileSync(f), contentType: T[path.extname(f)] || 'application/octet-stream' }); });
  const p = await c.newPage(); p.setDefaultTimeout(90000); p.on('pageerror', (e) => erros.add(e.message + ' ' + (e.stack || '').split('\n')[1]));
  await p.goto('http://localhost/'); await p.waitForFunction(() => window.CINE && window.PONTE && PONTE.pronto && window.ETAPA && ETAPA.povoPronto && window.BLOCOS);
  // sai como a pessoa: durante uma conversa a pausa não abre, então passa a conversa, aperta ESC e toca em SAIR
  const livre = async () => { for (let k = 0; k < 40 && await p.evaluate(() => CINE.on); k++) { await p.evaluate(() => CINE.pula()); await p.waitForTimeout(300); } };
  const sai = async () => { for (let k = 0; k < 10; k++) { await livre(); await p.keyboard.press('Escape'); await p.waitForTimeout(250); if (await p.evaluate(() => S.mode === 'pause' && !CINE.on)) break; } await p.click('#bQuit'); await p.waitForTimeout(700); };
  const joga = async (i) => {
    await p.evaluate((i) => { document.querySelectorAll('#qmEntry').forEach((e) => e.remove()); S.mi = i; try { HIST.escolhe('inf'); } catch (e) {} startGame(); }, i); await p.waitForTimeout(2500);
    await p.evaluate(() => { window.__y = []; window.__x = S.player.x; window.__t = S.t; window.__i = setInterval(() => __y.push(Math.round(S.player.y)), 60); }); await p.keyboard.down('KeyD'); await p.waitForTimeout(3500); await p.keyboard.up('KeyD');
    const r = await p.evaluate(() => { clearInterval(__i); return { mapa: M().id, vel: Math.round((S.player.x - __x) / (S.t - __t)), cena: CINE.on ? JSON.stringify([CINE.estado.T.e, CINE.estado.T.on, CINE.estado.V.on, CINE.espera, (document.querySelector('#cine .fala') || {}).textContent]) : 0, baixo: Math.max(...__y), alto: Math.min(...__y), G0, fis: PARKOUR.on, slabs: M().slabs.length, etapa: ETAPA.on, casas: !!ETAPA.casas, corpo: document.body.className }; }); await sai(); return r;
  };
  await joga(0); const base = []; for (let i = 0; i < 7; i++) base.push(await joga(i)); console.log('antes de São Paulo', base.map((r) => r.mapa + ' ' + r.vel).join(', '));
  const L = op('so') ? op('so').split(',') : (await p.evaluate(() => BLOCOS.FASES.map((q) => q.n))).concat('treino', 'arena', 'furtivo'); let n = 0;
  // ponto guardado da campanha: abrir São Paulo não pode apagar
  const CK = await p.evaluate(() => { const v = JSON.stringify({ v: 1, m: 'lava', sala: 1, nome: 'teste', salas: [0, 1], r: 2, k: 0, x: 900, y: 322 }), k = "qzCheck"; window.__ck = k; localStorage.setItem(k, v); return v; });
  for (const f of L) {
    const abriu = await p.evaluate((f) => { const i = BLOCOS.FASES.findIndex((q) => q.n === f); if (i >= 0) BLOCOS.vai(i); else ({ treino: PARKOUR, arena: ARMADURA, furtivo: FURTIVO })[f].abre(); return 1; }, f).catch((e) => e.message.slice(0, 120));
    if (abriu !== 1) { console.log('pulei', f, abriu); continue; }
    await p.waitForFunction(() => ETAPA.on && PARKOUR.on, null, { timeout: 30000 }).catch(() => {}); await p.waitForTimeout(2500); await p.keyboard.down('KeyD'); await p.waitForTimeout(1500); await p.keyboard.up('KeyD');
    const dentro = await p.evaluate(() => PARKOUR.on && ETAPA.on && { cena: CINE.on, modo: S.mode }); console.log('  dentro', JSON.stringify(dentro)); const ck = await p.evaluate(() => localStorage.getItem(__ck)) === CK; ok(ck, 'fase ' + f + ': CONTINUAR da campanha preservado'); await sai(); const i = n++ % 7, r = await joga(i), z = base[i];
    ok(dentro && !r.fis && !r.etapa && !r.casas && r.baixo <= z.baixo && r.alto >= z.alto && Math.abs(r.vel - z.vel) < 25 && r.slabs === z.slabs && r.corpo === z.corpo, 'fase ' + f + ' e depois ' + JSON.stringify(r));
  }
  ok(!erros.size, 'sem erro de página ' + JSON.stringify([...erros].slice(0, 4))); console.log(bad ? bad + ' FALHAS' : 'TUDO OK'); await b.close(); process.exit(bad ? 1 : 0);
})();
