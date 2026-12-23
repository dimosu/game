// QA da v30.00: joga os capítulos 2 a 7 do começo ao fim (quadrinho, cada passo da missão, mecânica do mapa, cena final),
// confere que a pausa espera a missão, que o capítulo vence e que perder o alvo da defesa encerra.
// Uso: node tools/qa/capitulos.js <pasta-saida> [--celular] [--so=lava,quadra] [--index caminho]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const V = process.argv.slice(2), CEL = V.includes('--celular'), iI = V.indexOf('--index'), HTML = path.resolve(iI >= 0 ? V[iI + 1] : path.join(__dirname, '../../index.html')), ROOT = path.join(__dirname, '../..'), OUT = V[0] || 'out', N = CEL ? 'celular-' : 'pc-';
const SO = ((V.find((q) => q.startsWith('--so=')) || '').slice(5) || 'lava,quadra,laje,cristo,copa,lapa').split(',');
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext(CEL ? { viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  let bad = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FALHOU ') + m); if (!c) bad++; };
  await ctx.addInitScript(() => { try { localStorage.setItem('qz_save', JSON.stringify({ created: 1, matches: 5, level: 10, tut: 1, tutDone: 1, best: {} })); navigator.serviceWorker.register = () => Promise.reject(); } catch (e) {} });
  await ctx.route('**/*', (r) => {
    const u = new URL(r.request().url()), f = u.pathname === '/' ? HTML : path.join(ROOT, decodeURIComponent(u.pathname));
    if (u.hostname !== 'localhost' || !fs.existsSync(f) || !fs.statSync(f).isFile()) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ body: fs.readFileSync(f), contentType: { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg' }[path.extname(f)] });
  });
  const p = await ctx.newPage(), foto = (n) => p.screenshot({ path: path.join(OUT, N + n + '.png') });
  p.on('pageerror', (e) => { bad++; console.log('ERRO de página', e.message, (e.stack || '').split('\n')[1]); });
  p.on('console', (m) => { if (/^(mapa|hist)/.test(m.text())) { bad++; console.log('AVISO', m.text()); } });
  await p.goto('http://localhost/', { waitUntil: 'load' });
  await p.waitForFunction(() => window.MAPA && window.MIS && INK.ok && ARTIMG.noite && ARTIMG.noite.width, null, { timeout: 30000 });
  await p.waitForTimeout(1200);
  await p.evaluate(() => { try { acctHome(); } catch (e) {} SAVE.push = () => {}; hurtPlayer = function () {}; });
  const est = () => p.evaluate(() => { const x = MIS.x, s = MIS.passo(); return x ? { k: x.k, at: x.at, t: s && s.t, obj: s && s.obj, pr: x.pr, pts: x.pts, its: x.its, pausa: S.buyPhase.active, round: S.round, fim: HIST.h && HIST.h.fim } : null; });
  const limpa = () => p.evaluate(() => { for (const z of S.zs) if (z.state !== 'dead' && !z.tec) { z.hp = 0; killZ(z, false, 'nuke'); } });
  const vai = (x, y) => p.evaluate(([x, y]) => { const q = S.player; q.x = x; q.y = q.gy = y; q.vx = q.vy = 0; q.plat = null; q.onGround = true; }, [x, y]);
  /** resolve o passo atual como um jogador faria (só anda sem demorar) */
  const passo = async (nome) => {
    const e = await est();
    const pos = (q) => p.evaluate((q) => ({ x: M().rooms[q[0]].x0 + q[1], y: q[2] == null ? G0 : q[2] }), q);
    const s = await p.evaluate(() => { const s = MIS.passo(); return { t: s.t, pts: s.pts, dest: s.dest, alvo: s.alvo, areas: s.areas, cava: s.cava, ate: s.ate }; });
    if (s.t === 'segs') for (let i = 0; i < s.pts.length; i++) {
      const q = await pos(s.pts[i]);
      if (s.cava) await p.evaluate(() => { MIS.x.mt = Math.ceil(MIS.x.mt / 44) * 44 + 4; });
      await limpa(); await vai(q.x - 8, q.y); await p.waitForTimeout(500);
      if (i === 0) { await p.evaluate(() => { S.input.act = true; }); await p.waitForTimeout(700); await foto(nome); }
      const alto = await p.evaluate(() => S.player.y);
      if (Math.abs(alto - q.y) > 6) ok(false, nome + ': ponto ' + i + ' não tem chão embaixo ' + JSON.stringify([q, alto]));
      await p.evaluate(() => { S.input.act = true; });
      await p.waitForFunction(([i, k]) => MIS.x.pts[i] >= 1 || MIS.x.k !== k || !MIS.x.at, [i, e.k], { timeout: 12000 }).catch(() => {});
      await p.evaluate(() => { S.input.act = false; });
    } else if (s.t === 'leva') {
      const D = await pos(s.dest);
      for (let i = 0; i < e.its.length; i++) {
        await vai(e.its[i].x - 60, e.its[i].y); await p.waitForTimeout(400); if (i === 0) await foto(nome + '-peca');
        await vai(e.its[i].x, e.its[i].y); await p.waitForTimeout(300);
        await vai(D.x - 90, D.y); await p.waitForTimeout(500); if (i === 0) await foto(nome + '-carrega');
        await vai(D.x, D.y); await p.waitForTimeout(350);
      }
    } else if (s.t === 'trilha') for (const o of e.its) { await vai(o.x - 70, o.y); await p.waitForTimeout(300); if (o === e.its[1]) await foto(nome); await vai(o.x, o.y); await p.waitForTimeout(300); }
    else if (s.t === 'defesa') {
      const a = await pos(s.alvo); await vai(a.x - 130, a.y); await p.waitForTimeout(7000); await foto(nome);
      const v = await p.evaluate(() => { const z = S.zs.find((q) => q.state === 'in' && !q.boss); return z ? !!zTarget(z).gen : null; });
      ok(v === true, nome + ': a horda ataca o alvo ' + v);
      await p.evaluate(() => { S.toSpawn = S.spawned; }); await limpa(); await p.waitForFunction((k) => MIS.x.k !== k, e.k, { timeout: 15000 }).catch(() => {});
    } else if (s.t === 'zona') {
      for (let i = 0; i < s.areas.length; i++) {
        const a = s.areas[i], q = await pos([a[0], (a[1] + a[2]) / 2]);
        await vai(q.x, q.y); await p.waitForTimeout(i ? 700 : 3500); await foto(nome + (i ? '-' + i : ''));
        await p.evaluate(([i, n]) => { MIS.x.pr = Math.max(MIS.x.pr, (i + 1) / n - 0.012); }, [i, s.areas.length]); await p.waitForTimeout(900);
      }
      for (let i = 0; i < 14 && (await est()).k === e.k && (await est()).at; i++) { await limpa(); await p.waitForTimeout(700); }
    } else if (s.t === 'foge') {
      await p.waitForFunction(() => HIST.h.tec, null, { timeout: 30000 }).catch(() => {});
      await p.evaluate(() => { const z = HIST.h.tec; if (z) { S.player.x = z.x - 130; S.player.y = S.player.gy = z.y; } }); await p.waitForTimeout(500); await foto(nome);
      await p.evaluate(() => { const z = HIST.h.tec; if (z) { z.hp = 0; killZ(z, false); } }); await p.waitForTimeout(400);
      const o = (await est()).its[0]; if (o) await vai(o.x, o.y); await p.waitForTimeout(400);
    } else if (s.t === 'empurra') {
      await p.evaluate(() => { S.toSpawn = S.spawned; });
      const t0 = Date.now(); let f = 0;
      while ((await est()).k === e.k && (await est()).at && Date.now() - t0 < 70000) { await limpa(); await p.evaluate(() => { S.input.act = true; const q = S.player; q.x = MIS.x.cx - 40; q.y = q.gy = G0; q.plat = null; }); await p.waitForTimeout(250); if (++f === 14) await foto(nome); }
      await p.evaluate(() => { S.input.act = false; });
    } else if (s.t === 'limpa') { await p.evaluate(() => { S.toSpawn = S.spawned; }); await limpa(); await p.waitForTimeout(800); }
    else if (s.t === 'chefe') {
      await p.waitForFunction(() => S.boss && S.zs.some((z) => z.boss), null, { timeout: 25000 }).catch(() => {});
      await p.waitForFunction(() => !CUT.on, null, { timeout: 12000 }).catch(() => {}); await p.waitForTimeout(1200); await foto(nome);
      ok(await p.evaluate(() => S.boss && !S.boss.cap), nome + ': o chefe é o Observador');
      await p.evaluate(() => { const z = S.boss; if (z) { z.hp = 1; hurtZ(z, 99999, false, 'nuke', 1); } }); await p.waitForFunction((k) => MIS.x.k !== k, e.k, { timeout: 15000 }).catch(() => {});
    }
    await p.waitForTimeout(300);
    const d = await est();
    ok(d.k !== e.k || !d.at || d.fim, nome + ' [' + s.t + '] ' + e.obj);
    return d;
  };
  for (const id of SO) {
    console.log('## ' + id);
    const cap = await p.evaluate((id) => HIST.CAP[id].n, id), P = 'cap' + cap + '-';
    await p.evaluate((id) => { try { LOOT.done(); } catch (e) {} try { toMenu(); } catch (e) {} S.mi = MAPS.findIndex((m) => m.id === id); window.__seg = 0; HIST.painel(MAPS[S.mi]); const c = document.querySelector('#hiModo [data-m=camp]'); if (c) c.click(); HIST.antes(() => { __seg = 1; }); }, id);
    for (let i = 1; i <= 3; i++) { await p.waitForTimeout(500); await foto(P + 'quadrinho-' + i); await p.click('#hiHq .hqGo'); }
    await p.waitForTimeout(200);
    ok(await p.evaluate(() => __seg === 1), 'quadrinho de 3 páginas');
    await p.evaluate(() => { S.period = 'noite'; S.matchSeed = 4242; startGame(); });
    await p.waitForFunction(() => S.mode === 'play', null, { timeout: 20000 });
    await p.evaluate(() => { S.player.cash = 0; });
    await p.waitForTimeout(3200); await foto(P + 'comeco');
    ok(await p.evaluate(() => HIST.modo() === 'camp' && !!MIS.x && !$('hiRadio').classList.contains('hidden')), 'começa na campanha com fala no rádio');
    const atos = await p.evaluate(() => Object.keys(MIS.x.d.atos).map(Number));
    for (const a of atos) {
      await limpa();
      if (a < 15) await p.evaluate((a) => { S.zs.length = 0; S.buyPhase.active = false; S.endT = 0; S.inter = 0; S.wait = 0; S.boss = null; S.bossLvl = 0; S.round = a; S.toSpawn = S.spawned = 0; beginPause(); }, a);
      else await p.evaluate(() => { S.zs.length = 0; S.buyPhase.active = false; S.endT = 0; S.inter = 0; S.wait = 0; S.round = 14; startRound(15); });
      await p.waitForTimeout(500);
      let e = await est();
      ok(e.at === 1 && e.k === a * 100, 'onda ' + a + ' abre a missão ' + JSON.stringify([e.k, e.obj]));
      if (a < 15 && e.t !== 'defesa' && e.t !== 'zona') ok(await p.evaluate(() => { const t = S.buyPhase.t; skipPause(); return S.buyPhase.active && t < 0.6; }), 'a pausa espera a missão');
      for (let i = 0; i < 6 && e.at && !e.fim; i++) e = await passo(P + a + '-' + i);
      if (a < 15) { await p.waitForFunction((a) => S.round === a + 1, a, { timeout: 15000 }).catch(() => {}); ok(await p.evaluate(() => S.round) === a + 1, 'missão feita: começa a onda ' + (a + 1)); }
    }
    ok(await p.evaluate(() => MIS.cenaOn), 'cena final abre');
    const n = await p.evaluate(() => MIS.x.d.cena.length);
    for (let i = 0, g = 0; i < 40 && await p.evaluate(() => MIS.cenaOn); i++) {
      const c = await p.evaluate(() => { const q = MIS.ci.R[MIS.ci.i]; const f = q.falas[Math.min(1, q.falas.length - 1)]; if (f && MIS.ci.t < f[0]) MIS.ci.t = f[0] + 0.3; return MIS.ci.i; });
      await p.waitForTimeout(700); await foto(P + 'cena-' + (++g));
      if (await p.evaluate(() => { const q = MIS.ci.R[MIS.ci.i]; return !!q && !!q.placar; })) { await p.evaluate(() => { MIS.ci.t = 8; }); await p.waitForTimeout(400); await foto(P + 'cena-' + g + 'b'); }
      await p.evaluate((c) => { if (MIS.ci.i === c && MIS.cenaOn) MIS.ci.t = MIS.ci.R[c].T; }, c); await p.waitForTimeout(400);
      if (await p.evaluate(() => !document.querySelector('.ceEsc.hidden') && !!document.querySelector('.ceEsc button'))) { await foto(P + 'escolha'); await p.click('.ceEsc button'); await p.waitForTimeout(300); ok(await p.evaluate(() => !!SAVE.d.hist.esc.lapa), 'a escolha fica guardada'); }
    }
    await p.waitForFunction(() => S.mode === 'over', null, { timeout: 20000 }).catch(() => {});
    ok(await p.evaluate((id) => S.mode === 'over' && !!SAVE.d.hist.cap[id], id), 'capítulo ' + cap + ' vencido (' + n + ' planos na cena)');
    await p.waitForTimeout(800); await foto(P + 'fim');
  }
  // mecânicas: alavanca de cada mapa e alvo destruído
  for (const id of SO) {
    const r = await p.evaluate(async (id) => {
      try { LOOT.done(); } catch (e) {} toMenu(); S.mi = MAPS.findIndex((m) => m.id === id); HIST.painel(MAPS[S.mi]); document.querySelector('#hiModo [data-m=camp]').click(); startGame();
      const w = (t) => new Promise((f) => setTimeout(f, t)); while (S.mode !== 'play') await w(100);
      const x = MIS.x, a = x.d.arma, R = {};
      for (const d of M().doors) S.opened[d.id] = 1;
      if (a) {
        x.k = 899; S.buyPhase.active = false; S.round = 8; S.toSpawn = S.spawned = 1;
        const l = M().rooms[a.p[0]].x0 + a.p[1], z = spawnZombie({ x: l + 120, y: G0 }, 'in', 'ze'); z.emerge = 0; z.hp = z.maxHp = 500; S.player.x = l; S.player.y = S.player.gy = a.p[2] || G0;
        await w(500); const x0 = z.x; nearInteract(); R.perto = !!S.near && S.near.o === 'arm'; if (S.near) doInteract(S.near, 'edge', 0.016);
        R.cd = x.cd > 0; await w(1500); R.dx = Math.round(z.x - x0); R.hp = z.hp; R.anim = z.anim; R.tipo = a.tipo;
      }
      return R;
    }, id);
    if (r.tipo) { await foto('mec-' + id); ok(r.perto && r.cd && (r.tipo === 'empurra' ? r.dx > 60 : r.tipo === 'bonde' ? true : Math.abs(r.dx) < 25), 'alavanca ' + id + ' ' + JSON.stringify(r)); }
    if (await p.evaluate(() => !!(MIS.x.d.atos[14] || []).find((s) => s.t === 'defesa'))) {
      const v = await p.evaluate(async () => { const w = (t) => new Promise((f) => setTimeout(f, t)); S.zs.length = 0; S.round = 14; S.toSpawn = S.spawned = 0; MIS.x.k = 1399; MIS.x.at = 0; beginPause(); await w(200); HIST.genHit(1e5); await w(4200); return { modo: S.mode, cap: HIST.h && HIST.h.fim }; });
      ok(v.modo !== 'play', 'alvo destruído encerra o capítulo ' + JSON.stringify(v));
    }
  }
  console.log(bad ? bad + ' problema(s)' : 'tudo certo'); await b.close(); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
