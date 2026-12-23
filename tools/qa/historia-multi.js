// QA v29.78: modo história e infinito no online, com dois jogadores (Supabase falso e WebRTC de verdade; base: tools/qa/multi-efeitos.js
// até os dois estarem na sala). Campanha inteira com o CONVIDADO fazendo as fases (antena, chave, gerador, técnico, placa, rádio)
// e o anfitrião mandando; quadrinho e cena nos dois; depois uma partida no INFINITO (pesadelo) que passa da onda 20.
// Uso: node tools/qa/historia-multi.js <pasta-saida> [index.html] [--relay]
const fs = require('fs'), path = require('path');
const base = fs.readFileSync(path.join(__dirname, 'multi-efeitos.js'), 'utf8'), corte = base.indexOf("  await B.click('#lbGo');");
if (corte < 0) throw new Error('multi-efeitos.js mudou');
const testes = async ({ A, B, all, ok, wait, OUT }) => {
  fs.mkdirSync(OUT, { recursive: true });
  const foto = async (p, n) => { await p.screenshot({ path: `${OUT}/${p === A ? 'anfitriao' : 'convidado'}-${n}.png` }); };
  const ambos = (f, a) => Promise.all(all.map((p) => p.evaluate(f, a)));
  const vai = async (p, x, y) => p.evaluate(([x, y]) => { const q = S.player; q.x = x; q.y = q.gy = y; q.vx = q.vy = 0; q.onGround = true; }, [x, y]);
  const limpa = () => A.evaluate(() => { for (const z of S.zs) if (z.state !== 'dead') { z.hp = 0; killZ(z, false, 'nuke'); } S.toSpawn = S.spawned; });
  await ambos(() => { SAVE.d.won = {}; SAVE.d.hist = { cap: {}, modo: {}, dif: 'normal' }; SAVE.d.legacy = {}; });
  await A.evaluate(() => ONL.paint());
  await wait(1500);
  // ---------- sala ----------
  const sa = await A.evaluate(() => ({ vis: !$('hiSala').classList.contains('hidden'), sel: $('hiSala').querySelector('.sel') && $('hiSala').querySelector('.sel').textContent, inf: $('hiSala').querySelector('[data-m=inf]').disabled }));
  ok(sa.vis && /CAMPANHA/.test(sa.sel) && sa.inf, 'sala do anfitrião: MODO com CAMPANHA escolhida e INFINITO trancado ' + JSON.stringify(sa));
  await B.waitForFunction(() => /CAMPANHA/.test($('hiSala').textContent), null, { timeout: 6000 }).catch(() => {});
  ok(await B.evaluate(() => /CAMPANHA \xB7 CAP\. 1/.test($('hiSala').textContent)), 'sala do convidado mostra o modo que o anfitrião escolheu');
  // corrida: o convidado soube da partida pela atualização da sala antes do "go" (sem hm/hd)
  const rc = await B.evaluate(() => { HIST.sala({ map: 'adega', seed: 1, camp: 0, gen: 1 }); const r = HIST.netRun && HIST.netRun.modo; HIST.sala(null); return r; });
  ok(rc === 'camp', 'convidado que entra pela sala antes do "go" também fica na campanha (' + rc + ')');
  await foto(A, '1-sala'); await foto(B, '1-sala');
  // ---------- começa: quadrinho nos dois, o anfitrião passa ----------
  await B.click('#lbGo');
  await A.waitForFunction(() => !$('lbGo').disabled, null, { timeout: 10000 });
  await A.click('#lbGo');
  await B.waitForFunction(() => !$('hiHq').classList.contains('hidden'), null, { timeout: 8000 }).catch(() => {});
  const hq = await ambos(() => ({ on: !$('hiHq').classList.contains('hidden'), esp: !!document.querySelector('#hiHq .hqEsp'), bot: !!document.querySelector('#hiHq .hqGo') }));
  ok(hq[0].on && hq[0].bot && hq[1].on && hq[1].esp && !hq[1].bot, 'quadrinho do capítulo 1 abre nos dois; só o anfitrião passa ' + JSON.stringify(hq));
  await A.click('#hiHq .hqGo'); await wait(600);
  ok(await B.evaluate(() => /2\/3/.test($('hiHq').textContent)), 'anfitrião passou a página: o convidado foi junto');
  await foto(B, '2-quadrinho');
  // grava tudo o que cada um vê no rádio (nome + fala inteira) e nas legendas da cena
  await ambos(() => {
    window.__falas = []; window.__cena = [];
    const r = $('hiRadio');
    new MutationObserver(() => { if (r.classList.contains('fim')) { const t = (r.querySelector('b') || {}).textContent + ': ' + (r.querySelector('.hrTx') || {}).textContent; if (__falas[__falas.length - 1] !== t) __falas.push(t); } }).observe(r, { attributes: true, attributeFilter: ['class'] });
    const c = $('hiCena');
    new MutationObserver(() => { const q = c.querySelector('.ceSub'); const t = q && q.textContent.trim(); if (t && __cena[__cena.length - 1] !== t) __cena.push(t); }).observe(c, { subtree: true, childList: true, characterData: true });
  });
  await A.click('#hiHq .hqGo'); await wait(300); await A.click('#hiHq .hqGo');
  for (const p of all) await p.waitForFunction(() => S.mode === 'play', null, { timeout: 30000 });
  ok(await B.evaluate(() => $('hiHq').classList.contains('hidden')), 'quadrinho fecha no convidado quando o anfitrião fecha');
  await wait(1500);
  for (const p of all) await p.evaluate(() => { hurtPlayer = ((h) => function (d, kb) { if (window.__god) return; return h(d, kb); })(hurtPlayer); window.__god = 1; QUAL.tier = 1; });
  const md = await ambos(() => [HIST.modo(), !!HIST.h, HIST.h && HIST.h.fase]);
  ok(md[0][0] === 'camp' && md[1][0] === 'camp' && md[1][1], 'os dois estão no capítulo (campanha) ' + JSON.stringify(md));
  const nr = await ambos(() => HIST.netRun && HIST.netRun.modo + ' ' + HIST.netRun.dif);
  ok(nr[0] === 'camp normal' && nr[1] === nr[0], 'modo e dificuldade do anfitrião continuam valendo nos dois durante a partida ' + JSON.stringify(nr));
  await A.evaluate(() => skipPause()); await B.evaluate(() => skipPause());
  await A.waitForFunction(() => S.round >= 1 && !S.buyPhase.active, null, { timeout: 8000 });
  // ---------- antena: depois do chefe da onda 7 ----------
  await limpa();
  await A.evaluate(() => { S.round = 7; S.buyPhase.active = false; beginPause(); });
  await B.waitForFunction(() => HIST.h.fase === 'antena' && HIST.h.itens.length === 1, null, { timeout: 5000 }).catch(() => {});
  const an = await B.evaluate(() => ({ f: HIST.h.fase, it: HIST.h.itens.map((o) => [o.k, o.x, o.y]), obj: $('hiObj').textContent, pausa: S.buyPhase.active }));
  ok(an.f === 'antena' && an.it[0] && an.it[0][0] === 'antena' && /ANTENA/.test(an.obj), 'convidado vê a antena e o objetivo ' + JSON.stringify(an));
  await A.evaluate(() => { S.buyPhase.t = 0; }); await wait(1500);
  ok(await A.evaluate(() => S.buyPhase.active && S.buyPhase.t < 0.5), 'pausa do anfitrião parada esperando a antena');
  await vai(B, an.it[0][1] - 90, an.it[0][2]); await wait(1500); await foto(B, '3-antena');
  await vai(B, an.it[0][1], an.it[0][2]);
  await B.waitForFunction(() => HIST.h.fase === 'entregaA', null, { timeout: 5000 }).catch(() => {});
  const ea = await ambos(() => [HIST.h.fase, !!HIST.h.got.antena, S.buyPhase.active, $('hiObj').textContent]);
  ok(ea[0][0] === 'entregaA' && ea[1][0] === 'entregaA' && !ea[0][1] && ea[0][2] && /RÁDIO/.test(ea[1][3]), 'convidado pegou a antena: os dois esperam levar ao rádio ' + JSON.stringify(ea));
  await foto(B, '3b-leva-antena');
  await B.evaluate(() => { const R = HIST.h.L.radio, q = S.player; q.x = R.x; q.y = q.gy = R.y; q.vx = q.vy = 0; q.onGround = true; });
  await A.waitForFunction(() => HIST.h.got.antena, null, { timeout: 5000 }).catch(() => {});
  await wait(1500);
  const r8 = await ambos(() => [S.round, !!HIST.h.got.antena, S.buyPhase.active]);
  ok(r8[0][1] && r8[1][1] && r8[0][0] === 8 && r8[1][0] === 8, 'convidado entregou a antena no rádio: os dois na onda 8 ' + JSON.stringify(r8));
  // ---------- chave e gerador ----------
  await limpa();
  await A.waitForFunction(() => S.buyPhase.active, null, { timeout: 10000 }).catch(() => {});
  const gx = await A.evaluate(() => { S.round = 14; const L = HIST.h.L; HIST.chefe({ x: L.gerador.x - 120, y: 322 }); return [L.gerador.x, L.gerador.y]; });
  await B.waitForFunction(() => HIST.h.itens.some((o) => o.k === 'chave'), null, { timeout: 5000 }).catch(() => {});
  const ch = await B.evaluate(() => HIST.h.itens.map((o) => [o.k, o.x, o.y]));
  ok(ch[0] && ch[0][0] === 'chave', 'chave do chefe aparece no convidado ' + JSON.stringify(ch));
  await vai(B, ch[0][1], ch[0][2]);
  await B.waitForFunction(() => HIST.h.fase === 'gerador', null, { timeout: 5000 }).catch(() => {});
  ok(await B.evaluate(() => HIST.h.fase === 'gerador' && HIST.h.got.chave), 'convidado pegou a chave: falta ligar o gerador');
  await vai(B, gx[0] - 20, gx[1]); await wait(800);
  const gu = await B.evaluate(() => { nearInteract(); const it = S.near; if (it) doInteract(it, 'edge', 0.016); return it && it.k; });
  await A.waitForFunction(() => HIST.h.fase === 'defesa', null, { timeout: 5000 }).catch(() => {});
  await wait(1200);
  const df = await ambos(() => ({ f: HIST.h.fase, gen: HIST.h.gen && [HIST.h.gen.hp, HIST.h.gen.on], pausa: S.buyPhase.active, falta: S.toSpawn - S.spawned, obj: $('hiObj').textContent }));
  ok(gu === 'hist' && df[0].f === 'defesa' && df[1].f === 'defesa' && df[1].gen && df[1].gen[1] === 1 && !df[1].pausa && /GERADOR/.test(df[1].obj), 'convidado liga o gerador: rodada extra nos dois ' + JSON.stringify(df));
  await A.waitForFunction(() => S.zs.some((z) => z.state === 'in'), null, { timeout: 15000 }).catch(() => {});
  ok(await A.evaluate(() => { const z = S.zs.find((q) => q.state === 'in' && !q.boss); return !!z && zTarget(z) && !!zTarget(z).gen; }), 'zumbi vai no gerador (no anfitrião, que manda)');
  await A.evaluate(() => HIST.genHit(300)); await wait(800);
  const hpB = await B.evaluate(() => HIST.h.gen && HIST.h.gen.hp);
  ok(hpB === 1300, 'vida do gerador chega no convidado (1600 - 300 = ' + hpB + ')');
  await vai(B, gx[0] - 140, gx[1]); await wait(1000); await foto(B, '4-gerador');
  await A.evaluate(() => { HIST.h.gen.hp = 1600; }); await limpa();
  await A.waitForFunction(() => S.buyPhase.active && HIST.h.fase === 'bateria', null, { timeout: 10000 }).catch(() => {});
  await B.waitForFunction(() => HIST.h.itens.some((o) => o.k === 'bateria'), null, { timeout: 5000 }).catch(() => {});
  const bt = await B.evaluate(() => { const o = HIST.h.itens.find((q) => q.k === 'bateria'); return o ? [o.x, o.y, HIST.h.fase] : null; });
  ok(bt && bt[2] === 'bateria', 'bateria aparece no gerador para o convidado ' + JSON.stringify(bt));
  if (bt) await vai(B, bt[0], bt[1]);
  await B.waitForFunction(() => HIST.h.fase === 'entregaB', null, { timeout: 5000 }).catch(() => {});
  await foto(B, '4b-leva-bateria');
  await B.evaluate(() => { const R = HIST.h.L.radio, q = S.player; q.x = R.x; q.y = q.gy = R.y; q.vx = q.vy = 0; q.onGround = true; });
  await A.waitForFunction(() => HIST.h.got.bateria, null, { timeout: 5000 }).catch(() => {});
  await B.waitForFunction(() => HIST.h.got.bateria, null, { timeout: 5000 }).catch(() => {});
  ok(await B.evaluate(() => !!HIST.h.got.bateria && HIST.h.fase === 'ondas'), 'gerador aguentou: bateria nos dois');
  // ---------- técnico, placa, rádio ----------
  await wait(1500);
  await A.evaluate(() => { if (S.buyPhase.active) skipPause(); }); await B.evaluate(() => { if (S.buyPhase.active) skipPause(); });
  await A.waitForFunction(() => S.round === 15, null, { timeout: 8000 }).catch(() => {});
  await A.waitForFunction(() => HIST.h.tec, null, { timeout: 20000 }).catch(() => {});
  await B.waitForFunction(() => HIST.h.tec && HIST.h.tec.state !== 'dead', null, { timeout: 5000 }).catch(() => {});
  const tc = await B.evaluate(() => { const z = HIST.h.tec; return z ? [z.nid, Math.round(z.x), Math.round(z.y)] : null; });
  ok(!!tc, 'convidado vê o técnico ' + JSON.stringify(tc));
  if (tc) {
    await vai(B, tc[1] - 160, tc[2]); await wait(900); await foto(B, '5-tecnico');
    const fx = await A.evaluate(() => Math.round(HIST.h.tec.x));
    ok(Math.abs(fx - tc[1]) > 20, 'técnico foge do convidado ' + tc[1] + ' -> ' + fx);
    await B.evaluate(() => { const z = HIST.h.tec; z.hp = 0; killZ(z, false); });
  }
  await A.waitForFunction(() => HIST.h.fase === 'placa', null, { timeout: 5000 }).catch(() => {});
  await B.waitForFunction(() => HIST.h.itens.some((o) => o.k === 'placa'), null, { timeout: 5000 }).catch(() => {});
  const pl = await B.evaluate(() => HIST.h.itens.map((o) => [o.k, o.x, o.y]));
  ok(pl[0] && pl[0][0] === 'placa', 'convidado derruba o técnico e a placa cai ' + JSON.stringify(pl));
  if (pl[0]) await vai(B, pl[0][1], pl[0][2]);
  await B.waitForFunction(() => HIST.h.fase === 'instalar', null, { timeout: 5000 }).catch(() => {});
  ok(await B.evaluate(() => HIST.h.fase === 'instalar'), 'placa com o convidado: vai pro rádio');
  // antes da cena, deixa o rádio terminar o que tem na fila nos dois (no jogo de verdade as ondas dão esse tempo)
  for (let i = 0, quieto = 0; i < 120 && quieto < 2; i++) { await wait(1000); const h = await ambos(() => $('hiRadio').classList.contains('hidden')); quieto = h.every(Boolean) ? quieto + 1 : 0; }
  await A.evaluate(() => { for (const z of S.zs) if (z.state !== 'dead') { z.hp = 0; killZ(z, false, 'nuke'); } S.toSpawn = S.spawned = 9999; });
  const rx = await B.evaluate(() => [HIST.h.L.radio.x, HIST.h.L.radio.y]);
  await vai(B, rx[0] - 10, rx[1]); await wait(500);
  await B.evaluate(() => { S.input.act = true; });
  await wait(1300);
  const meio = await B.evaluate(() => HIST.h.inst); await foto(B, '6-radio');
  ok(meio > 0.3, 'convidado segurando no rádio: barra sobe nos dois (' + meio + ')');
  await A.waitForFunction(() => HIST.cena, null, { timeout: 8000 }).catch(() => {});
  await B.waitForFunction(() => HIST.cena, null, { timeout: 5000 }).catch(() => {});
  await B.evaluate(() => { S.input.act = false; });
  ok((await ambos(() => !!HIST.cena)).every(Boolean), 'placa instalada: cena do Instituto Butantan nos dois');
  await wait(9000); await foto(A, '7-cena'); await foto(B, '7-cena');
  await A.click('#hiCena .ceSkip');
  for (const p of all) await p.waitForFunction(() => S.mode === 'over', null, { timeout: 12000 }).catch(() => {});
  await wait(1500);
  const fim = await ambos(() => ({ m: S.mode, cena: !!HIST.cena, cap: SAVE.d.hist.cap.adega, won: !!SAVE.d.won.adega }));
  ok(fim.every((q) => q.m === 'over' && !q.cena && q.cap === 1 && q.won), 'capítulo vencido nos dois: cena fecha, capítulo e infinito liberados ' + JSON.stringify(fim));
  await foto(B, '8-fim');
  const vis = await ambos(() => ({ f: __falas.slice(), c: __cena.slice() }));
  console.log('falas anfitrião', vis[0].f.length, 'convidado', vis[1].f.length, '| legendas da cena', vis[0].c.length, vis[1].c.length);
  const faltaF = vis[0].f.filter((t) => !vis[1].f.includes(t)), faltaC = vis[0].c.filter((t) => !vis[1].c.includes(t));
  ok(vis[0].f.length >= 8 && vis[1].f.length === vis[0].f.length && !faltaF.length, 'toda fala do rádio que o anfitrião viu o convidado também viu ' + JSON.stringify(faltaF));
  ok(vis[0].c.length >= 3 && !faltaC.length, 'toda legenda da cena do Butantan que o anfitrião viu o convidado também viu ' + JSON.stringify(faltaC));
  // ---------- gerador caiu no online: acaba para os dois ----------
  for (const p of all) await p.evaluate(() => { try { LOOT.done(); } catch (e) {} ONL.backToLobby(); });
  await wait(2500);
  await A.evaluate(() => { ONL.paint(); document.querySelector('#hiSala [data-m=camp]').click(); });
  await B.waitForFunction(() => /CAMPANHA/.test($('hiSala').textContent), null, { timeout: 6000 }).catch(() => {});
  await B.evaluate(() => $('lbGo').click());
  await A.waitForFunction(() => !$('lbGo').disabled, null, { timeout: 10000 });
  await A.evaluate(() => $('lbGo').click());
  await A.waitForFunction(() => !$('hiHq').classList.contains('hidden'), null, { timeout: 8000 }).catch(() => {});
  await A.evaluate(() => { const b = document.querySelector('#hiHq .hqSkip'); if (b) b.click(); });
  for (const p of all) await p.waitForFunction(() => S.mode === 'play', null, { timeout: 30000 });
  await wait(1200);
  await A.evaluate(() => { window.__god = 1; const h = HIST.h; h.got.chave = 1; h.fase = 'gerador'; HIST.usa({ k: 'hist', o: 'gerador' }, 'edge', 0); });
  await B.waitForFunction(() => HIST.h && HIST.h.fase === 'defesa', null, { timeout: 5000 }).catch(() => {});
  await A.evaluate(() => HIST.genHit(99999));
  for (const p of all) await p.waitForFunction(() => S.mode === 'over', null, { timeout: 10000 }).catch(() => {});
  const gc = await ambos(() => [S.mode, HIST.modo()]);
  ok(gc.every((q) => q[0] === 'over'), 'gerador caiu no online: o capítulo acaba para os dois ' + JSON.stringify(gc));
  await foto(B, '11-gerador-caiu');
  // ---------- infinito, pesadelo ----------
  for (const p of all) await p.evaluate(() => { try { LOOT.done(); } catch (e) {} ONL.backToLobby(); });
  await wait(2500);
  await A.evaluate(() => { ONL.paint(); document.querySelector('#hiSala [data-m=inf]').click(); });
  await wait(300);
  await A.evaluate(() => document.querySelector('#hiSala [data-d=pesadelo]').click());
  await B.waitForFunction(() => /INFINITO/.test($('hiSala').textContent), null, { timeout: 6000 }).catch(() => {});
  ok(await B.evaluate(() => /INFINITO \xB7 PESADELO/.test($('hiSala').textContent)), 'convidado vê INFINITO · PESADELO na sala');
  await foto(A, '9-sala-infinito'); await foto(B, '9-sala-infinito');
  await B.evaluate(() => $('lbGo').click());
  await A.waitForFunction(() => !$('lbGo').disabled, null, { timeout: 10000 });
  await A.evaluate(() => $('lbGo').click());
  for (const p of all) await p.waitForFunction(() => S.mode === 'play', null, { timeout: 30000 });
  await wait(1200);
  const inf = await ambos(() => [HIST.modo(), HIST.netRun && HIST.netRun.dif, CONFIG.boss.final, !!HIST.h, !$('hiHq').classList.contains('hidden')]);
  ok(inf.every((q) => q[0] === 'inf' && q[1] === 'pesadelo' && q[2] === 9999 && !q[3] && !q[4]), 'infinito nos dois: sem fases, sem quadrinho, sem limite ' + JSON.stringify(inf));
  ok(await A.evaluate(() => { const b = HIST.dif('count'); return Math.abs(b - 1.4) < 1e-6; }), 'pesadelo no anfitrião (horda x1,4)');
  await A.evaluate(() => { window.__god = 1; S.round = 20; skipPause(); });
  await A.waitForFunction(() => S.round >= 1, null, { timeout: 8000 }).catch(() => {});
  await A.evaluate(() => { for (const z of S.zs) if (z.state !== 'dead') { z.hp = 0; killZ(z, false, 'nuke'); } S.toSpawn = S.spawned; S.buyPhase.active = false; S.round = 20; beginPause(); });
  await wait(500);
  await A.evaluate(() => skipPause()); await B.evaluate(() => skipPause());
  await B.waitForFunction(() => S.round === 21, null, { timeout: 8000 }).catch(() => {});
  const r21 = await ambos(() => [S.round, S.mode, S.won | 0]);
  ok(r21.every((q) => q[0] === 21 && q[1] === 'play' && !q[2]), 'onda 21 no online, partida segue nos dois ' + JSON.stringify(r21));
  await foto(B, '10-infinito-onda-21');
  // ---------- lixo pela rede não quebra ----------
  ok(await B.evaluate(() => { for (const d of [null, 1, [], ['s'], ['s', 'x'], ['s', ['<b>', 9, 'x', [1e9], 'a', 'b', 'c']], ['f', {}], ['t', '<img src=x>', 'red'], ['q', 'x'], ['u', 'g']]) HIST.rede(d, 0); return true; }), 'mensagem inválida é ignorada');
  for (const p of all) ok(p.errs === 0, 'sem erro de página');
};
const src = base.slice(0, corte) + `
  await __testes({ A, B, all, ok, wait, OUT });
  await b.close();
  console.log(bad ? bad + ' FALHAS' : 'TUDO OK');
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });`;
new Function('require', 'process', '__dirname', '__testes', src)(require, process, __dirname, testes);
