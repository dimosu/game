// QA da v30.00: capítulos 2 a 7 da campanha com DOIS jogadores (Supabase falso e WebRTC de verdade; base: tools/qa/multi-efeitos.js).
// Quem faz as missões é o CONVIDADO: segura os pontos, carrega as peças, fica na zona, empurra o carro, puxa a alavanca. Confere
// quadrinho, objetivo, andamento, mecânica do mapa, cena final e escolha iguais nos dois, e o capítulo vencido nos dois.
// Uso: node tools/qa/capitulos-multi.js <pasta-saida> [index.html] [--relay] --so=lava   (um capítulo por vez)
const fs = require('fs'), path = require('path');
const base = fs.readFileSync(path.join(__dirname, 'multi-efeitos.js'), 'utf8'), corte = base.indexOf("  await B.click('#lbGo');");
if (corte < 0) throw new Error('multi-efeitos.js mudou');
const ID = ((process.argv.find((q) => q.startsWith('--so=')) || '').slice(5) || 'lava');
const testes = async ({ A, B, all, ok, wait, OUT }) => {
  const foto = (p, n) => p.screenshot({ path: `${OUT}/${ID}-${p === A ? 'anfitriao' : 'convidado'}-${n}.png` });
  const ambos = (f, a) => Promise.all(all.map((p) => p.evaluate(f, a)));
  const vai = (x, y) => B.evaluate(([x, y]) => { const q = S.player; q.x = x; q.y = q.gy = y; q.vx = q.vy = 0; q.plat = null; q.onGround = true; }, [x, y]);
  const limpa = () => A.evaluate(() => { for (const z of S.zs) if (z.state !== 'dead' && !z.tec && !z.boss) { z.hp = 0; killZ(z, false, 'nuke'); } });
  const pos = (q) => A.evaluate((q) => ({ x: M().rooms[q[0]].x0 + q[1], y: q[2] == null ? G0 : q[2] }), q);
  const est = (p) => p.evaluate(() => { const x = MIS.x, s = MIS.passo(); return { k: x.k, at: x.at, t: s && s.t, obj: s && s.obj, its: x.its, round: S.round, tela: $('hiObj').textContent }; });
  const mudou = (p, k) => p.waitForFunction((k) => MIS.x.k !== k || !MIS.x.at, k, { timeout: 9000 }).then(() => true, () => false);
  await ambos(() => { SAVE.d.hist = { cap: { adega: 1, lava: 1, quadra: 1, laje: 1, cristo: 1, copa: 1 }, modo: {}, dif: 'normal', esc: {} }; for (const m of MAPS) SAVE.d.won[m.id] = 1; });
  await A.evaluate((id) => ONL.setMap(MAPS.findIndex((m) => m.id === id), 0), ID);
  await wait(1500);
  await A.evaluate(() => { ONL.paint(); const c = document.querySelector('#hiSala [data-m=camp]'); if (c) c.click(); });
  await B.waitForFunction(() => /CAMPANHA/.test($('hiSala').textContent), null, { timeout: 6000 }).catch(() => {});
  await B.click('#lbGo');
  await A.waitForFunction(() => !$('lbGo').disabled, null, { timeout: 10000 });
  await A.click('#lbGo');
  await B.waitForFunction(() => !$('hiHq').classList.contains('hidden'), null, { timeout: 9000 }).catch(() => {});
  ok((await ambos(() => !$('hiHq').classList.contains('hidden') && !!document.querySelector('.hqN'))).every(Boolean), 'quadrinho do capítulo abre nos dois');
  await wait(500); await foto(B, '1-quadrinho');
  for (let i = 0; i < 3; i++) { await A.click('#hiHq .hqGo'); await wait(350); }
  for (const p of all) await p.waitForFunction(() => S.mode === 'play', null, { timeout: 30000 });
  await wait(1200);
  await ambos(() => { hurtPlayer = function () {}; QUAL.tier = 1; window.__falas = []; const r = $('hiRadio'); new MutationObserver(() => { if (r.classList.contains('fim')) { const t = r.querySelector('.hrTx').textContent; if (__falas[__falas.length - 1] !== t) __falas.push(t); } }).observe(r, { attributes: true, attributeFilter: ['class'] }); });
  const ini = await ambos(() => [M().id, HIST.modo(), !!MIS.x]);
  ok(ini.every((q) => q[0] === ID && q[1] === 'camp' && q[2]), 'os dois no capítulo ' + JSON.stringify(ini));
  const atos = await A.evaluate(() => Object.keys(MIS.x.d.atos).map(Number));
  // ---------- mecânica do mapa puxada pelo convidado ----------
  const arma = await A.evaluate(() => { const a = MIS.x.d.arma; return a && { p: a.p, de: a.de || 0 }; });
  const alavanca = async () => {
    const l = await pos(arma.p); await vai(l.x, l.y); await wait(700);
    const u = await B.evaluate(() => { nearInteract(); const it = S.near; if (it) doInteract(it, 'edge', 0.016); return it && it.o; });
    const r = await Promise.all(all.map((p) => p.waitForFunction(() => MIS.x.tr > 0, null, { timeout: 3000 }).then(() => true, () => false)));
    await wait(500); await foto(A, '2-alavanca');
    ok(u === 'arm' && r.every(Boolean), 'convidado puxa a alavanca e a mecânica do mapa toca nos dois ' + JSON.stringify([u, r]));
  };
  const passo = async (nome) => {
    const e = await est(A), eb = await est(B);
    ok(eb.k === e.k && eb.at === e.at && eb.tela.includes(e.obj), nome + ': convidado vê o objetivo ' + e.obj);
    const s = await A.evaluate(() => { const s = MIS.passo(); return { t: s.t, pts: s.pts, dest: s.dest, alvo: s.alvo, areas: s.areas, cava: s.cava }; });
    if (s.t === 'defesa' || s.t === 'zona') { const r = await B.waitForFunction(() => !S.buyPhase.active, null, { timeout: 4000 }).then(() => true, () => false); ok(r, nome + ': o relógio da pausa sai da tela do convidado na rodada extra'); }
    if (s.t === 'segs') for (let i = 0; i < s.pts.length; i++) {
      const q = await pos(s.pts[i]);
      if (s.cava) { await A.evaluate(() => { MIS.x.mt = Math.ceil(MIS.x.mt / 44) * 44 + 4; }); await wait(500); }
      await limpa(); await vai(q.x - 6, q.y); await wait(700); await B.evaluate(() => { S.input.act = true; });
      const f = (p, t) => p.waitForFunction(([i, k]) => MIS.x.pts[i] >= 1 || MIS.x.k !== k || !MIS.x.at, [i, e.k], { timeout: t }).then(() => 1, () => 0);
      if (!i) { await wait(900); await foto(B, nome); }
      const r = [await f(A, 12000), await f(B, 3000)];
      await B.evaluate(() => { S.input.act = false; });
      if (!r[0] || !r[1]) ok(false, nome + ': ponto ' + i + ' ' + JSON.stringify(r));
    } else if (s.t === 'leva' || s.t === 'trilha') {
      const D = s.dest && await pos(s.dest);
      for (let i = 0; i < eb.its.length; i++) {
        await vai(eb.its[i].x, eb.its[i].y); await wait(700);
        if (!D) { if (!i) await foto(B, nome); continue; }
        const c = await ambos((i) => MIS.x.its[i] && MIS.x.its[i].c, i);
        if (!i) { await foto(A, nome); ok(c[0] > 0 && c[1] === c[0], nome + ': os dois veem a peça na mão do convidado ' + JSON.stringify(c)); }
        await vai(D.x, D.y); await wait(700);
      }
    } else if (s.t === 'defesa') {
      const a = await pos(s.alvo); await vai(a.x - 100, a.y); await wait(2500);
      await A.evaluate(() => HIST.genHit(50)); await wait(700); await foto(B, nome);
      const v = await ambos(() => Math.round(MIS.x.hp)); ok(v[0] > 0 && Math.abs(v[0] - v[1]) <= 30, nome + ': vida do alvo igual nos dois ' + JSON.stringify(v));
      if (arma && arma.de < e.k) await alavanca();
      await A.evaluate(() => { S.toSpawn = S.spawned; }); await limpa();
    } else if (s.t === 'zona') for (let i = 0; i < s.areas.length; i++) {
      const a = s.areas[i], q = await pos([a[0], (a[1] + a[2]) / 2]);
      const p0 = await A.evaluate(() => { const q = S.player; q.x = M().rooms[0].x0 + 60; q.y = q.gy = G0; return MIS.x.pr; });
      await vai(q.x, q.y); await wait(2200);
      if (!i) { const r = await ambos(() => MIS.x.pr); await foto(B, nome); ok(r[0] > p0 && Math.abs(r[0] - r[1]) < 0.06, nome + ': só o convidado na zona faz andar nos dois ' + JSON.stringify([p0, r])); }
      await A.evaluate(([i, n]) => { MIS.x.pr = Math.max(MIS.x.pr, (i + 1) / n - 0.012); }, [i, s.areas.length]); await wait(1300);
      if (i === s.areas.length - 1) for (let k = 0; k < 14 && (await est(A)).k === e.k && (await est(A)).at; k++) { await limpa(); await wait(600); }
    } else if (s.t === 'foge') {
      for (const p of all) await p.waitForFunction(() => HIST.h.tec && HIST.h.tec.state !== 'dead', null, { timeout: 30000 }).catch(() => {});
      const z = await B.evaluate(() => HIST.h.tec && [HIST.h.tec.x, HIST.h.tec.y]); ok(!!z, nome + ': convidado vê quem foge');
      if (z) { await vai(z[0] - 130, z[1]); await wait(500); await foto(B, nome); await B.evaluate(() => { const z = HIST.h.tec; z.hp = 0; killZ(z, false); }); }
      await B.waitForFunction(() => MIS.x.its.length, null, { timeout: 5000 }).catch(() => {});
      const o = (await est(B)).its[0]; if (o) await vai(o.x, o.y);
    } else if (s.t === 'empurra') {
      await A.evaluate(() => { S.toSpawn = S.spawned; }); await B.evaluate(() => { S.input.act = true; });
      for (let i = 0; i < 240 && (await est(A)).k === e.k && (await est(A)).at; i++) { if (i % 6 === 0) await limpa(); await B.evaluate(() => { const q = S.player; q.x = MIS.x.cx - 40; q.y = q.gy = G0; q.plat = null; }); await wait(200); if (i === 16) { await foto(A, nome); const c = await ambos(() => Math.round(MIS.x.cx)); ok(Math.abs(c[0] - c[1]) < 40, nome + ': carro no mesmo lugar nos dois ' + JSON.stringify(c)); } }
      await B.evaluate(() => { S.input.act = false; });
    } else if (s.t === 'limpa') { await A.evaluate(() => { S.toSpawn = S.spawned; }); await limpa(); }
    else if (s.t === 'chefe') {
      for (const p of all) { await p.waitForFunction(() => S.zs.some((z) => z.boss), null, { timeout: 25000 }).catch(() => {}); await p.waitForFunction(() => !CUT.on, null, { timeout: 12000 }).catch(() => {}); }
      await wait(1000); await foto(B, nome); ok(await B.evaluate(() => S.zs.some((z) => z.boss)), nome + ': chefe aparece no convidado');
      await A.evaluate(() => { const z = S.zs.find((q) => q.boss); z.hp = 1; hurtZ(z, 99999, false, 'nuke', 1); });
    }
    const r = [await mudou(A, e.k), await mudou(B, e.k)];
    ok(r[0] && r[1], nome + ' [' + s.t + '] feito nos dois ' + JSON.stringify(r));
    await wait(300);
    return r[0];
  };
  for (const a of atos) {
    await A.evaluate((a) => { for (const z of S.zs) if (z.state !== 'dead') { z.hp = 0; killZ(z, false, 'nuke'); } S.boss = null; S.bossLvl = 0; S.buyPhase.active = false; S.endT = 0; S.inter = 0; S.wait = 0; S.toSpawn = S.spawned = 0; if (a < 15) { S.round = a; beginPause(); } else { S.round = 14; startRound(15); } }, a);
    await wait(1200);
    let e = await est(A);
    ok(e.at === 1 && e.k === a * 100, 'onda ' + a + ' abre a missão');
    for (let i = 0; i < 6 && e.at && await A.evaluate(() => S.mode === 'play' && !MIS.cenaOn); i++) { if (!await passo('onda' + a + '-' + i)) break; e = await est(A); }
    if (a < 15) { const r = await Promise.all(all.map((p) => p.waitForFunction((a) => S.round === a + 1, a, { timeout: 15000 }).then(() => 1, () => 0))); ok(r[0] && r[1], 'onda ' + (a + 1) + ' começa nos dois ' + JSON.stringify(r)); }
  }
  for (const p of all) await p.waitForFunction(() => MIS.cenaOn, null, { timeout: 8000 }).catch(() => {});
  ok((await ambos(() => MIS.cenaOn)).every(Boolean), 'cena final nos dois');
  await wait(4500); await foto(B, '8-cena');
  const leg = await ambos(() => MIS.ci.i); ok(leg[0] === leg[1], 'mesmo plano da cena nos dois ' + JSON.stringify(leg));
  if (ID === 'lapa') {
    await A.evaluate(() => { const R = MIS.ci.R; if (!R[MIS.ci.i].escolha) MIS.ci.t = 99; else MIS.ci.t = R[MIS.ci.i].T; });
    await A.waitForFunction(() => !!document.querySelector('.ceEsc:not(.hidden) button'), null, { timeout: 30000 }).catch(() => {});
    await wait(600); await foto(A, '8-escolha'); await foto(B, '8-escolha');
    await A.evaluate(() => { const b = document.querySelector('.ceEsc:not(.hidden) button'); if (b) b.click(); }); await wait(900);
    const e = await ambos(() => SAVE.d.hist.esc && SAVE.d.hist.esc.lapa); ok(!!e[0] && e[1] === e[0], 'a escolha do final vale nos dois ' + JSON.stringify(e));
  }
  await A.evaluate(() => { const b = document.querySelector('#hiCena .ceSkip'); if (b) b.click(); });
  for (const p of all) await p.waitForFunction(() => S.mode === 'over', null, { timeout: 15000 }).catch(() => {});
  const fim = await ambos((id) => [S.mode, SAVE.d.hist.cap[id]], ID); ok(fim.every((q) => q[0] === 'over' && q[1]), 'capítulo vencido nos dois ' + JSON.stringify(fim));
  const f = await ambos(() => __falas); const falta = f[0].filter((t) => !f[1].includes(t)); console.log('falas', f[0].length, f[1].length);
  ok(f[0].length > 3 && falta.length <= 1, 'falas do rádio iguais nos dois ' + JSON.stringify(falta));
  ok(await B.evaluate(() => { for (const d of [['s', ['mx', null]], ['s', ['mx', [1]]], ['s', ['mx', ['x', {}, 3, 'a']]], ['e', {}], ['u', 'p9'], ['c', 7]]) HIST.rede(d, 0); return true; }), 'mensagem inválida é ignorada');
  for (const p of all) ok(p.errs === 0, 'sem erro de página');
};
const src = base.slice(0, corte) + `
  await __testes({ A, B, all, ok, wait, OUT });
  await b.close();
  console.log(bad ? bad + ' FALHAS' : 'TUDO OK');
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });`;
new Function('require', 'process', '__dirname', '__testes', src)(require, process, __dirname, testes);
