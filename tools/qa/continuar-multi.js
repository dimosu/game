// QA da v30.23 com dois jogadores (sala, WebRTC e servidor de mentira de tools/qa/multi-efeitos.js): capítulo vencido no online,
// tela de CONTINUAR A HISTÓRIA nos dois, bônus da história para os dois, e a sala indo junta para o próximo capítulo.
// Uso: node tools/qa/continuar-multi.js <saida> [index.html] [--rapido] [--relay]
const fs = require('fs'), path = require('path');
const base = fs.readFileSync(path.join(__dirname, 'multi-efeitos.js'), 'utf8'), corte = base.indexOf("  await B.click('#lbGo');");
if (corte < 0) throw new Error('multi-efeitos.js mudou');
const testes = async ({ A, B, all, ok, wait, OUT }) => {
  const ambos = (f, a) => Promise.all(all.map((p) => p.evaluate(f, a))), foto = (n) => Promise.all(all.map((p) => p.screenshot({ path: `${OUT}/${p === A ? 'anfitriao' : 'convidado'}-${n}.png` })));
  await ambos(() => { SAVE.push = () => {}; SAVE.d.won = {}; SAVE.d.legacy = {}; SAVE.d.hist = { cap: {}, modo: {}, dif: 'normal' }; ECO.srvOn = () => true; window.__fim = []; NET.endRun = (o) => { __fim.push(o); return Promise.resolve({ ok: true, coins: 200, char_xp: 1844, pass_xp: 575, pass_base: 575, story_xp: 569, story_pass: 195, level: 11, xp: 120, need: 1700, wallet_coins: 900 }); }; });
  await A.evaluate(() => ONL.paint());
  /** todos prontos, anfitrião começa, cenas de abertura passadas nos dois */
  const comeca = async (id) => {
    await A.waitForFunction(() => !$('lbGo').disabled, null, { timeout: 15000 }); await A.evaluate(() => $('lbGo').click());
    for (let i = 0; i < 90; i++) { const r = await ambos((id) => { if (window.CINE && CINE.on) CINE.pula(); const g = document.querySelector('#hiHq:not(.hidden) .hqGo'); if (g) g.click(); return S.mode === 'play' && M().id === id && HIST.modo() === 'camp'; }, id); if (r[0] && r[1]) return true; await wait(400); } return false; };
  await B.evaluate(() => $('lbGo').click()); ok(await comeca('adega'), 'os dois entram no capítulo 1');
  await wait(2500); await A.evaluate(() => { S.round = 15; S.stats.kills = 300; UI.over(true); });
  await B.evaluate(() => { if (S.mode === 'play') { S.round = 15; S.stats.kills = 200; UI.over(true); } }); // no jogo, quem avisa o convidado é a fase da história
  await wait(600); const r1 = await ambos(() => ({ on: CONTINUA.on, loot: LOOT.on, st: __fim.map((o) => [o.story, o.won]), id: ONL.st.id }));
  ok(r1.every((x) => x.on && x.st.length === 1 && x.st[0][0] === 2 && !x.st[0][1]), 'a tela e o bônus de capítulo completo valem para os dois ' + JSON.stringify(r1));
  await ambos(() => { LOOT.done(); $('ltGo').click(); }); await wait(700); await foto('1-continuar');
  const t = await ambos(() => [$('hsGo').textContent, document.querySelector('#hiSegue .hsMenu').textContent, document.querySelector('#hiSegue .hsB').textContent]);
  ok(t[0][0] === 'CONTINUAR A HISTÓRIA' && t[1][0] === 'CONTINUAR COM A TROPA' && t.every((x) => x[1] === 'SAIR DA SALA' && /\+569 XP e \+195/.test(x[2])), 'botões do anfitrião e do convidado ' + JSON.stringify(t));
  // o convidado toca antes: espera na sala e fica pronto quando o capítulo muda
  await B.tap('#hsGo'); await wait(1500); ok(await B.evaluate(() => S.mode === 'menu' && !!ONL.st.id && !CONTINUA.on), 'convidado volta para a sala'); await A.click('#hsGo');
  await A.waitForFunction(() => ONL.st.L && ONL.st.L.state === 'open' && ONL.st.L.map === 'lava', null, { timeout: 25000 }).catch(() => {}); await A.waitForFunction(() => !$('lbGo').disabled, null, { timeout: 25000 }).catch(() => {});
  const s = await ambos(() => ({ map: ONL.st.L && ONL.st.L.map, prontos: ONL.st.L && ONL.st.L.members.map((m) => !!m.ready), modo: $('hiSala').textContent.slice(0, 80) })); await foto('2-sala');
  ok(s.every((x) => x.map === 'lava' && x.prontos.length === 2 && x.prontos.every(Boolean) && /CAMPANHA/.test(x.modo)), 'sala no capítulo 2, na campanha, com os dois prontos ' + JSON.stringify(s));
  ok(await comeca('lava'), 'os dois entram no capítulo 2 na história');
  // derrota: não oferece o próximo
  await wait(2000); await A.evaluate(() => { S.round = 4; UI.over(false); }); await wait(800); ok(await A.evaluate(() => !CONTINUA.on && __fim[1] && __fim[1].story === 1), 'derrota: sem a tela, com o bônus menor');
  for (const p of all) ok(p.errs === 0, 'sem erro de página');
};
const src = base.slice(0, corte) + `
  await __testes({ A, B, all, ok, wait, OUT });
  await b.close();
  console.log(bad ? bad + ' FALHAS' : 'TUDO OK');
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });`;
new Function('require', 'process', '__dirname', '__testes', src)(require, process, __dirname, testes);
