// QA da v29.72 (modo história): menu CAMPANHA/INFINITO, capítulo 1 da Adega do começo ao fim (antena, chave, gerador,
// técnico, placa, rádio, cena do Instituto Butantan), gerador destruído e modo infinito sem limite de onda.
// Uso: node tools/qa/historia.js <pasta-saida> [--celular] [--index caminho]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const V = process.argv.slice(2), CEL = V.includes('--celular'), iI = V.indexOf('--index'), HTML = path.resolve(iI >= 0 ? V[iI + 1] : path.join(__dirname, '../../index.html')), ROOT = path.dirname(HTML), OUT = V[0] || 'out', N = CEL ? 'celular-' : 'pc-';
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext(CEL ? { viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : { viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 });
  let bad = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FALHOU ') + m); if (!c) bad++; };
  await ctx.addInitScript(() => { try { localStorage.setItem('qz_save', JSON.stringify({ created: 1, matches: 5, level: 10, tut: 1, tutDone: 1, best: {} })); navigator.serviceWorker.register = () => Promise.reject(); } catch (e) {} });
  await ctx.route('**/*', (r) => {
    const u = new URL(r.request().url()), f = path.join(ROOT, u.pathname === '/' ? path.basename(HTML) : decodeURIComponent(u.pathname));
    if (u.hostname !== 'localhost' || !fs.existsSync(f) || !fs.statSync(f).isFile()) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ body: fs.readFileSync(f), contentType: { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg' }[path.extname(f)] });
  });
  const p = await ctx.newPage(), foto = (n) => p.screenshot({ path: path.join(OUT, N + n + '.png') });
  p.on('pageerror', (e) => { bad++; console.log('ERRO de página', e.message, (e.stack || '').split('\n')[1]); });
  await p.goto('http://localhost/', { waitUntil: 'load' });
  await p.waitForFunction(() => window.MAPA && window.HIST && INK.ok && window.ARM && ARM.ok && (window.PONTE && PONTE.pronto), null, { timeout: 30000 });
  await p.waitForTimeout(1200);
  await p.evaluate(() => { try { acctHome(); } catch (e) {} SAVE.push = () => {}; window.__run = []; for (const k of ['startRun', 'endRun']) { const f = NET[k]; NET[k] = function () { __run.push(k + ':' + JSON.stringify(arguments[0])); return f.apply(this, arguments); }; } });

  // 1. menu: a Adega abre na campanha, o infinito está trancado
  await p.evaluate(() => { curCamp = 0; buildSelect(); UI.show('select'); });
  await p.waitForTimeout(600); await foto('1-quebradas');
  await p.evaluate(() => COOP.openMap(0));
  await p.waitForTimeout(900); await foto('2-painel-campanha');
  const pn = await p.evaluate(() => ({ cap: document.querySelector('#hiModo [data-m=camp]').getAttribute('aria-checked'), inf: document.querySelector('#hiModo [data-m=inf]').disabled, sub: $('mzSub').textContent }));
  ok(pn.cap === 'true' && pn.inf && /CAPÍTULO 1/.test(pn.sub), 'painel: campanha escolhida, infinito trancado ' + JSON.stringify(pn));
  // 2. quadrinho do capítulo 1
  await p.evaluate(() => { window.__seguiu = 0; HIST.antes(() => { window.__seguiu = 1; }); });
  await p.waitForTimeout(500); await foto('3-quadrinho-1');
  await p.click('#hiHq .hqGo'); await p.waitForTimeout(300); await p.click('#hiHq .hqGo'); await p.waitForTimeout(300); await foto('3-quadrinho-3');
  await p.click('#hiHq .hqGo'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => __seguiu === 1 && $('hiHq').classList.contains('hidden')), 'quadrinho de 3 quadros e depois segue para a partida');
  await p.evaluate(() => COOP.closeMap(true));

  // 3. partida da campanha
  const comeca = async () => {
    await p.evaluate(() => { S.mi = 0; S.period = 'noite'; S.matchSeed = 4242; startGame(); });
    await p.waitForFunction(() => S.mode === 'play', null, { timeout: 20000 });
    await p.evaluate(() => { const h0 = hurtPlayer; hurtPlayer = function () {}; S.player.cash = 20000; for (const d of M().doors) S.opened[d.id] = 1; });
  };
  await comeca();
  ok(await p.evaluate(() => HIST.modo() === 'camp' && !!HIST.h && CONFIG.boss.final === 20), 'partida em modo campanha');
  await p.waitForTimeout(2600); await foto('4-comeco-fala');
  const poe = (x, y) => p.evaluate(([x, y]) => { const q = S.player; q.x = x; q.y = q.gy = y; q.vy = 0; q.vx = 0; q.plat = null; }, [x, y]);
  const limpa = () => p.evaluate(() => { for (const z of S.zs) if (z.state !== 'dead') { z.hp = 0; killZ(z, false, 'nuke'); } S.zs.length = 0; });

  // fase 1: pausa depois do 1º chefe sem relógio, seta até a antena
  await p.evaluate(() => { S.buyPhase.active = false; S.round = 7; S.zs.length = 0; S.toSpawn = S.spawned = 0; beginPause(); });
  await p.waitForTimeout(400);
  const a1 = await p.evaluate(() => { const t0 = S.buyPhase.t; skipPause(1); /* 1 = fim do relógio; desde a v30.44 o botão adianta mesmo com a missão aberta (tools/qa/adiantar.js) */ return { fase: HIST.h.fase, segura: HIST.segura(), ativa: S.buyPhase.active, itens: HIST.h.itens.map((o) => [o.k, o.x | 0, o.y]) }; });
  await p.waitForTimeout(1500);
  const t1 = await p.evaluate(() => S.buyPhase.t);
  ok(a1.fase === 'antena' && a1.segura && a1.ativa && t1 === 0, 'depois da onda 7 a pausa fica parada e o relógio não começa a onda ' + JSON.stringify(a1) + ' t=' + t1);
  await foto('5-antena-seta');
  const an = a1.itens[0];
  await poe(an[1] - 90, 322); await p.waitForTimeout(1500); await foto('5b-antena-perto');
  await poe(an[1], an[2]); await p.waitForTimeout(1600);
  const a2 = await p.evaluate(() => ({ fase: HIST.h.fase, got: !!HIST.h.got.antena, pausa: S.buyPhase.active, obj: $('hiObj').textContent }));
  ok(a2.fase === 'entregaA' && !a2.got && a2.pausa && /RÁDIO/.test(a2.obj), 'pegou a antena: a pausa espera levar até o rádio ' + JSON.stringify(a2));
  await foto('5c-leva-antena');
  await p.evaluate(() => { const R = HIST.h.L.radio, q = S.player; q.x = R.x; q.y = q.gy = R.y; q.plat = null; });
  await p.waitForTimeout(1800);
  ok(await p.evaluate(() => HIST.h.got.antena && S.round === 8 && !S.buyPhase.active), 'entregar a antena no rádio começa a onda 8');
  await p.waitForTimeout(800); await foto('6-onda-8');

  // fase 2: 2º chefe solta a chave, gerador, rodada de defesa
  await limpa();
  await p.evaluate(() => { S.round = 14; HIST.chefe({ x: S.player.x + 80, y: 322 }); });
  await p.waitForTimeout(400); await foto('7-chave');
  await p.evaluate(() => { const o = HIST.h.itens[0]; const q = S.player; q.x = o.x; q.y = q.gy = o.y; });
  await p.waitForTimeout(400);
  await p.evaluate(() => { S.zs.length = 0; S.toSpawn = S.spawned; S.buyPhase.active = false; beginPause(); });
  await p.waitForTimeout(500);
  const g0 = await p.evaluate(() => ({ fase: HIST.h.fase, segura: HIST.segura(), L: HIST.h.L }));
  ok(g0.fase === 'gerador' && g0.segura, 'com a chave na mão a pausa espera ligar o gerador ' + JSON.stringify(g0.fase));
  await poe(g0.L.gerador.x - 30, 322); await p.waitForTimeout(500); await foto('8-gerador');
  await p.evaluate(() => { nearInteract(); const n = S.near; if (n) { S.input.actEdge = true; doInteract(n, 'edge', 0.016); } });
  await p.waitForTimeout(300);
  const g1 = await p.evaluate(() => ({ fase: HIST.h.fase, gen: HIST.h.gen && HIST.h.gen.hp, pausa: S.buyPhase.active, falta: S.toSpawn }));
  ok(g1.fase === 'defesa' && g1.gen > 0 && !g1.pausa && g1.falta > 0, 'ligar o gerador abre a rodada extra ' + JSON.stringify(g1));
  await poe(g0.L.gerador.x - 400, 322);
  await p.waitForFunction(() => S.zs.some((z) => z.state === 'in'), null, { timeout: 30000 }).catch(() => {});
  await p.waitForTimeout(4000);
  const g2 = await p.evaluate(() => { const z = S.zs.find((q) => q.state === 'in'); return z ? { alvoGerador: !!zTarget(z).gen, hp: HIST.h.gen.hp } : null; });
  ok(g2 && g2.alvoGerador, 'na rodada extra o zumbi vai no gerador, não no jogador ' + JSON.stringify(g2));
  await poe(g0.L.gerador.x - 120, 322); await p.waitForTimeout(2500); await foto('9-defesa');
  await p.evaluate(() => { S.toSpawn = S.spawned; }); await limpa();
  await p.waitForFunction(() => S.buyPhase.active, null, { timeout: 15000 }).catch(() => {});
  const b1 = await p.evaluate(() => ({ fase: HIST.h.fase, segura: HIST.segura(), it: HIST.h.itens.map((o) => [o.k, o.x | 0, o.y]) }));
  ok(b1.fase === 'bateria' && b1.segura && b1.it[0] && b1.it[0][0] === 'bateria', 'gerador aguentou: bateria aparece no gerador e a pausa espera ' + JSON.stringify(b1));
  await p.waitForTimeout(600); await foto('10-bateria');
  await poe(b1.it[0][1], b1.it[0][2]); await p.waitForTimeout(500);
  ok(await p.evaluate(() => HIST.h.fase === 'entregaB' && S.buyPhase.active), 'pegou a bateria: falta levar ao rádio');
  await p.evaluate(() => { const R = HIST.h.L.radio, q = S.player; q.x = R.x; q.y = q.gy = R.y; q.plat = null; });
  await p.waitForTimeout(500);
  ok(await p.evaluate(() => HIST.h.got.bateria && HIST.h.fase === 'ondas'), 'bateria entregue no rádio');
  await foto('10b-bateria-radio');

  // fase 3: onda 15, técnico foge com a placa
  await p.waitForTimeout(1500);
  await p.evaluate(() => { if (S.buyPhase.active) skipPause(); });
  await p.waitForTimeout(300);
  ok(await p.evaluate(() => S.round === 15 && HIST.h.fase === 'tecnico'), 'onda 15 abre a caça ao técnico');
  await p.waitForFunction(() => HIST.h.tec, null, { timeout: 30000 }).catch(() => {});
  const tc = await p.evaluate(() => { const z = HIST.h.tec; if (!z) return null; const q = S.player; q.x = z.x - 120; q.y = q.gy = z.y; return { x0: z.x }; });
  await p.waitForTimeout(1200);
  const tc2 = await p.evaluate(() => { const z = HIST.h.tec; return z ? { x1: z.x, p: S.player.x } : null; });
  ok(tc && tc2 && tc2.x1 > tc.x0 - 2, 'o técnico foge do jogador ' + JSON.stringify([tc, tc2]));
  await p.evaluate(() => { const z = HIST.h.tec; const q = S.player; q.x = z.x - 160; q.y = q.gy = z.y; });
  await p.waitForTimeout(700); await foto('11-tecnico');
  await p.evaluate(() => { const z = HIST.h.tec; z.hp = 0; killZ(z, false); });
  await p.waitForTimeout(300);
  const pl = await p.evaluate(() => ({ fase: HIST.h.fase, it: HIST.h.itens.map((o) => [o.k, o.x | 0, o.y]) }));
  ok(pl.fase === 'placa' && pl.it[0] && pl.it[0][0] === 'placa', 'técnico caído deixa a placa ' + JSON.stringify(pl));
  await poe(pl.it[0][1] - 70, pl.it[0][2]); await p.waitForTimeout(600); await foto('11b-placa-chao');
  await poe(pl.it[0][1], pl.it[0][2]); await p.waitForTimeout(500);
  ok(await p.evaluate(() => HIST.h.fase === 'instalar'), 'placa na mão: vai pro rádio');
  await limpa(); await p.evaluate(() => { S.toSpawn = S.spawned; });
  await poe(g0.L.radio.x - 90, 322); await p.waitForTimeout(1500); await foto('12-radio-seta');
  await poe(g0.L.radio.x - 10, 322);
  await p.evaluate(() => { S.input.act = true; });
  await p.waitForFunction(() => HIST.cena, null, { timeout: 8000 }).catch(() => {});
  await p.evaluate(() => { S.input.act = false; });
  ok(await p.evaluate(() => HIST.cena), 'segurar AÇÃO no rádio instala a placa e abre a cena');
  { let t0 = 0; for (const [t, n] of [[2.5, 'a'], [9, 'b'], [20.3, 'c'], [23, 'd'], [26, 'e'], [30, 'f']]) { await p.waitForTimeout((t - t0) * 1000); t0 = t; await foto('13-cena-' + n); } }
  await p.waitForFunction(() => S.mode === 'over', null, { timeout: 20000 }).catch(() => {});
  await p.waitForTimeout(1500); await foto('14-fim');
  const fim = await p.evaluate(() => ({ cap: SAVE.d.hist && SAVE.d.hist.cap, won: SAVE.d.won, unlocked: unlocked(1), end: __run.filter((q) => /endRun/.test(q)).pop() }));
  ok(fim.cap && fim.cap.adega && fim.won.adega && fim.unlocked, 'capítulo 1 vencido libera o capítulo 2 e o infinito da Adega ' + JSON.stringify(fim.cap));
  ok(/"won":false/.test(fim.end || ''), 'servidor recebe a partida sem "vitória" (ele só aceita vitória na onda 20) ' + fim.end);

  // 4. gerador destruído encerra o capítulo
  await p.evaluate(() => { try { LOOT.done(); } catch (e) {} toMenu(); HIST.painel(MAPS[0]); document.querySelector('#hiModo [data-m=camp]').click(); });
  await comeca();
  await p.evaluate(() => { S.round = 14; HIST.chefe({ x: S.player.x + 30, y: 322 }); const o = HIST.h.itens[0]; S.player.x = o.x; });
  await p.waitForTimeout(300);
  await p.evaluate(() => { S.zs.length = 0; S.toSpawn = S.spawned; S.buyPhase.active = false; beginPause(); const L = HIST.h.L.gerador; S.player.x = L.x - 20; });
  await p.waitForTimeout(300);
  await p.waitForFunction(() => HIST.h && HIST.h.fase === 'gerador', null, { timeout: 4000 }).catch(() => {});
  const gq = await p.evaluate(() => { nearInteract(); const it = S.near; if (it) doInteract(it, 'edge', 0.016); return { fase: HIST.h.fase, it: it && it.k, px: S.player.x | 0, gx: HIST.h.L.gerador.x | 0 }; });
  ok(gq.fase === 'defesa', 'um aperto no gerador começa a rodada extra ' + JSON.stringify(gq));
  await p.waitForFunction(() => HIST.h && HIST.h.fase === 'defesa', null, { timeout: 4000 }).catch(() => {});
  await p.evaluate(() => { if (HIST.h.gen) HIST.genHit(HIST.h.gen.max); });
  await p.waitForTimeout(800); await foto('15-gerador-caiu');
  await p.waitForFunction(() => S.mode === 'over', null, { timeout: 8000 }).catch(() => {});
  ok(await p.evaluate(() => S.mode === 'over'), 'gerador destruído encerra o capítulo');

  // 5. infinito
  await p.evaluate(() => { try { LOOT.done(); } catch (e) {} toMenu(); curCamp = 0; buildSelect(); UI.show('select'); COOP.openMap(0); });
  await p.waitForTimeout(900);
  await p.evaluate(() => { document.querySelector('#hiModo [data-m=inf]').click(); document.querySelector('#hiModo [data-d=pesadelo]').click(); });
  await p.waitForTimeout(300); await foto('16-painel-infinito');
  await p.evaluate(() => COOP.closeMap(true));
  const z0 = await p.evaluate(() => zCount(5));
  await comeca();
  const inf = await p.evaluate(() => ({ modo: HIST.modo(), final: CONFIG.boss.final, cont: zCount(5), h: HIST.h }));
  ok(inf.modo === 'inf' && inf.final === 9999 && !inf.h, 'infinito: sem limite de onda e sem as fases da história ' + JSON.stringify(inf));
  ok(inf.cont > z0, 'pesadelo: horda maior (' + z0 + ' -> ' + inf.cont + ')');
  await p.evaluate(() => { S.buyPhase.active = false; startRound(21); });
  await p.waitForTimeout(800);
  const r21 = await p.evaluate(() => ({ r: S.round, won: S.won, boss: bossLevel(21), hp: HIST.dif('hp') }));
  ok(r21.r === 21 && !r21.won && r21.boss === 3 && r21.hp > 1.7, 'onda 21 segue (chefe na 21, vida sobe depois da 20) ' + JSON.stringify(r21));
  await foto('17-infinito-onda-21');
  await p.evaluate(() => toMenu());
  ok(await p.evaluate(() => CONFIG.boss.final === 20), 'voltar ao menu devolve o limite da onda 20 (online e outros modos)');

  console.log(bad ? bad + ' FALHA(S)' : 'TUDO OK');
  await b.close();
  process.exit(bad ? 1 : 0);
})();
