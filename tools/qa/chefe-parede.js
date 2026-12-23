// QA v29.90: chefe e Ralph contra parede e porta fechada, nos 7 mapas.
// Roda a física passo a passo (sem esperar o relógio): o jogador aparece em pontos sorteados dos cômodos e andares, com as
// portas fechadas ou abertas, e confere que o chefe some e aparece do lado dele, nunca passa por dentro da parede e nunca trava.
// Uso: node tools/qa/chefe-parede.js <saida> [index.html] [--celular] [--mapas=0,1,2] [--sem-cena]   (dá para rodar os mapas em paralelo)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const A = process.argv.slice(2).filter((a) => !a.startsWith('--')), CEL = process.argv.includes('--celular'), N = CEL ? 'celular-' : 'pc-';
const OUT = A[0] || '/tmp/chefe', HTML = path.resolve(A[1] || path.join(__dirname, '..', '..', 'index.html')), ROOT = path.resolve(__dirname, '..', '..');
fs.mkdirSync(OUT, { recursive: true });
let bad = 0;
const ok = (c, t) => { console.log((c ? 'ok     ' : 'FALHOU ') + t); if (!c) bad++; };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext(CEL ? { viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } : { viewport: { width: 1366, height: 768 } });
  await ctx.addInitScript(() => { try { localStorage.setItem('qz_save', JSON.stringify({ created: 1, matches: 5, level: 10, tut: 1, tutDone: 1 })); navigator.serviceWorker.register = () => Promise.reject(); } catch (e) {} });
  await ctx.route('**/*', (r) => {
    const u = new URL(r.request().url()), f = u.pathname === '/' ? HTML : path.join(ROOT, decodeURIComponent(u.pathname));
    if (u.hostname !== 'localhost' || !fs.existsSync(f) || !fs.statSync(f).isFile()) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ body: fs.readFileSync(f), contentType: { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg' }[path.extname(f)] });
  });
  const p = await ctx.newPage(), foto = (n) => p.screenshot({ path: path.join(OUT, N + n + '.png') });
  p.on('pageerror', (e) => { bad++; console.log('ERRO de página', e.message, (e.stack || '').split('\n').slice(1, 5).join(' ')); });
  await p.goto('http://localhost/', { waitUntil: 'load' });
  await p.waitForFunction(() => INK.ok && window.ARM && ARM.ok, null, { timeout: 40000 });
  await p.evaluate(() => { try { TUT.on = 0; TUT.start = () => {}; } catch (e) {} try { COOP.setWant(0); } catch (e) {} SAVE.push = () => {}; for (const k of ['startRun', 'endRun']) NET[k] = () => Promise.resolve(null); });
  const comeca = async (mi) => {
    await p.evaluate((mi) => { toMenu(); S.mi = mi; S.period = 'dia'; S.matchSeed = 4242 + mi; startGame(); }, mi);
    await p.waitForFunction(() => S.mode === 'play' && S.player, null, { timeout: 20000 });
    await p.evaluate(() => { for (const s of document.querySelectorAll('.screen')) s.classList.add('hidden'); hurtPlayer = () => {}; hurtActor = () => {}; cutStart = () => {}; bossAdds = () => {}; capAdds = () => {}; S.zs.length = 0; S.toSpawn = 0; S.spawnT = 1e9; S.inter = 1e9; });
  };
  const so = (process.argv.find((a) => a.startsWith('--mapas=')) || '--mapas=0,1,2,3,4,5,6').slice(8).split(',').filter(Boolean).map(Number);
  for (const mi of so) {
    await comeca(mi);
    const R = await p.evaluate(() => {
      // sorteio próprio: a mesma corrida sempre
      let sd = 99 + S.mi; const rn = Math.random; Math.random = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
      const m = M(), P = S.player, dt = 1 / 60, out = { id: m.id, muros: m.walls.length };
      const pontos = [];
      for (const pl of m.plats) if (!pl.st && !pl.s) for (let x = Math.max(pl.x1, m.inner[0]) + 14; x < Math.min(pl.x2, m.inner[1]) - 14; x += 34) if (!m.walls.some((w) => Math.abs(w.x - x) < 18 && pl.y > w.y1 + 2 && pl.y - 58 < w.y2)) pontos.push([x, pl.y, pl]);
      const por = (q) => { P.x = q[0]; P.y = P.gy = q[1]; P.plat = q[2]; P.onGround = true; P.vx = P.vy = 0; P.face = Math.random() < 0.5 ? 1 : -1; };
      // andar de cima de cômodo fechado não existe para o jogador ainda: só vale o que as portas abertas liberam
      const sorteia = () => { const L = platsAt(), V = pontos.filter((q) => L.includes(q[2])), alto = V.filter((q) => q[1] < G0); const Q = alto.length && Math.random() < 0.5 ? alto : V; return Q[Math.random() * Q.length | 0]; };
      const muda = (n) => { S.opened = {}; if (n) for (const d of m.doors) if (n === 2 || Math.random() < 0.5) S.opened[d.id] = 1; };
      for (const [tipo, onda] of [['observador', 14], ['capitao', 7]]) {
        const r = { casos: 0, separado: 0, pior: 0, atravessou: 0, travado: 0, voando: 0, teleportes: 0 };
        for (let c = 0; c < 60; c++) {
          muda(c % 3); S.round = onda; S.bossLvl = 2; S.zs.length = 0; S.boss = null; S.bwaves = []; S.dyn = [];
          por(sorteia());
          const z = spawnBoss(); r.casos++;
          if (wallBetween(z.x, P.x, P.y)) r.separado++;
          let sep = 0;
          for (let i = 0; i < 60 * 14; i++) {
            // o jogador muda de lugar a cada 7 s, quase sempre para trás de uma parede
            if (i === 420) por(sorteia());
            const x0 = z.x, y0 = z.y, e0 = z.step, s0 = z.bs; S.t += dt; updateZ(z, dt);
            const tele = (z.bs === 'vanish' || z.bs === 'smoke') && z.step && !e0; if (tele) r.teleportes++;
            if (!tele && wallBetween(x0, z.x, y0)) r.atravessou++;
            sep = wallBetween(z.x, P.x, z.y) || wallBetween(z.x, P.x, P.y) ? sep + dt : 0; if (sep > r.pior) r.pior = Math.round(sep * 100) / 100;
            if (sep > 5) { r.travado++; break; }
          }
          if (!isFinite(z.x) || z.x < m.inner[0] || z.x > m.inner[1]) r.voando++;
        }
        out[tipo] = r;
      }
      // Ralph: mesmo jogo, com um zumbi e uma nota do outro lado
      const r = out.ralph = { casos: 0, atravessou: 0, pior: 0, longe: 0 };
      S.zs.length = 0; S.boss = null; S.petTier = null; por(pontos[0]); PET.buy('robo');
      for (let c = 0; c < 80; c++) {
        muda(c % 3); por(sorteia()); r.casos++;
        const alvo = P.x + (c & 1 ? 90 : -90); S.zs.length = 0; const z = spawnZombie({ x: alvo, y: P.y }, 'in', 'ze'); z.x = alvo; z.y = z.gy = P.y; z.hp = z.maxHp = 1e9; z.emerge = 0;
        let sep = 0;
        for (let i = 0; i < 240; i++) {
          const g = PET.get(), x0 = g.x, y0 = g.y, hop = g.hop; S.t += dt; PET.update(dt);
          if (Math.abs(g.x - x0) < 12 && wallBetween(x0, g.x, y0)) r.atravessou++; // andou por dentro da parede (teleporte pula mais que isso)
          sep = wallBetween(g.x, P.x, g.y) ? sep + dt : 0; if (sep > r.pior) r.pior = Math.round(sep * 100) / 100;
        }
        if (Math.abs(PET.get().y - P.y) > 40) r.longe++;
      }
      Math.random = rn; S.zs.length = 0; S.opened = {};
      return out;
    });
    for (const k of ['observador', 'capitao']) { const r = R[k]; ok(!r.separado && !r.atravessou && !r.travado && !r.voando && r.teleportes > 10 && r.pior < 5, R.id + ' ' + k + ': ' + JSON.stringify(r)); }
    ok(!R.ralph.atravessou && R.ralph.pior < 1 && !R.ralph.longe, R.id + ' ralph: ' + JSON.stringify(R.ralph));
  }
  if (process.argv.includes('--sem-cena')) { await b.close(); process.exit(bad ? 1 : 0); }
  // o caso do print do dono: Adega, onda 14, você no 2º andar do bar e o Observador do outro lado da parede, na laje do quintal
  await comeca(0);
  await p.evaluate(() => {
    const m = M(), P = S.player;
    S.opened = {}; for (const q of m.doors) S.opened[q.id] = 1;
    const alto = (x) => platsAt().filter((q) => !q.s && q.y < 250 && x > q.x1 && x < q.x2)[0];
    // a parede com 2º andar dos dois lados (a mais perto de cada ponta que tiver piso a até 160 px)
    let c = null;
    for (const w of m.walls) if (!w.door) for (let a = 30; a < 160 && !c; a += 10) for (let b = 30; b < 160 && !c; b += 10) if (alto(w.x - a) && alto(w.x + b)) c = [w.x, w.x - a, w.x + b];
    const [w, e, d] = c;
    S.round = 14; S.bossLvl = 2; P.x = e; P.y = P.gy = alto(e).y; P.plat = alto(e); P.face = 1; P.vx = P.vy = 0;
    const z = spawnBoss(); z.x = d; z.y = z.gy = alto(d).y; z.plat = alto(d); z.emerge = 0; bossGo(z, 'stalk', 1);
    window.__z = z; window.__w = w; $('banner').style.display = 'none'; S.bossT = 1e9;
  });
  await p.waitForTimeout(250); await foto('1-parede-no-meio');
  await p.waitForFunction(() => __z.bs === 'vanish' && __z.bt < 1.35, null, { timeout: 6000 }).catch(() => {}); await foto('2-sumindo');
  const t = await p.waitForFunction(() => __z.x < __w && __z.bs === 'stalk', null, { timeout: 8000 }).then(() => 1, () => 0); await foto('3-do-seu-lado');
  ok(t, 'Adega, onda 14: chefe na laje e jogador no 2º andar do bar, ele aparece do lado do jogador');
  await p.waitForTimeout(6000);
  ok(await p.evaluate(() => __z.hp > 0 && !wallBetween(__z.x, S.player.x, S.player.y)), 'segue lutando do mesmo lado');
  await b.close(); console.log(bad ? bad + ' FALHAS' : 'TUDO OK'); process.exit(bad ? 1 : 0);
})();
