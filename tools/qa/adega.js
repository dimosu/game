// QA da v29.65: a ADEGA DO MARCÃO da campanha é o mapa que o dono fez no criador. Confere que ela entra pela campanha, joga
// como fase de verdade (dinheiro, porta, perk, arma, loja, recorde, moedas) e que o cenário é igual ao da tela do criador.
// Uso: node tools/qa/adega.js <pasta-saida> [--celular] [--index caminho]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const V = process.argv.slice(2), CEL = V.includes('--celular'), iI = V.indexOf('--index'), HTML = path.resolve(iI >= 0 ? V[iI + 1] : path.join(__dirname, '../../index.html')), ROOT = path.dirname(HTML), OUT = V[0] || 'out', N = CEL ? 'celular-' : 'pc-';
const JS = JSON.parse(fs.readFileSync(path.join(__dirname, '../patches/v29.65-adega/adega.json'), 'utf8'));
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext(CEL ? { viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true } : { viewport: { width: 1366, height: 768 } });
  let bad = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FALHOU ') + m); if (!c) bad++; };
  await ctx.addInitScript(() => { try { localStorage.setItem('qz_save', JSON.stringify({ created: 1, matches: 5, level: 10, tut: 1, tutDone: 1, best: { adega: 3 } })); navigator.serviceWorker.register = () => Promise.reject(); } catch (e) {} });
  await ctx.route('**/*', (r) => {
    const u = new URL(r.request().url()), f = path.join(ROOT, u.pathname === '/' ? path.basename(HTML) : decodeURIComponent(u.pathname));
    if (u.hostname !== 'localhost' || !fs.existsSync(f) || !fs.statSync(f).isFile()) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ body: fs.readFileSync(f), contentType: { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg' }[path.extname(f)] });
  });
  const p = await ctx.newPage(), foto = (n) => p.screenshot({ path: path.join(OUT, N + n + '.png') });
  p.on('pageerror', (e) => { bad++; console.log('ERRO de página', e.message, (e.stack || '').split('\n')[1]); });
  p.on('console', (m) => { if (/^mapa/.test(m.text())) { bad++; console.log('AVISO', m.text().slice(0, 300)); } });
  await p.goto('http://localhost/', { waitUntil: 'load' });
  await p.waitForFunction(() => window.MAPA && INK.ok && window.ARM && ARM.ok && ARTIMG.noite && ARTIMG.noite.width, null, { timeout: 30000 });
  await p.waitForTimeout(1200);
  await p.evaluate(() => { try { acctHome(); } catch (e) {} SAVE.push = () => {}; });

  // 1. o mapa é o do arquivo, sem perder peça
  const m = await p.evaluate((j) => {
    const m = MAPS[0], a = MAPA.limpa(j), n = (s) => s.map((q) => q.itens.length).join();
    return { id: m.id, nome: m.name, n: MAPS.length, igual: JSON.stringify(a.salas) === JSON.stringify(m.criador.salas), pecas: n(j.salas) + ' / ' + n(m.criador.salas), perks: m.perks.length, lojas: m.stallSpots.length, armas: m.buys.map((q) => q.w).join(), copia: MAPA.daCampanha('adega').salas.length, erros: MAPA.confere(a).filter((e) => e.nivel !== 'aviso').length };
  }, JS);
  ok(m.id === 'adega' && m.nome === 'ADEGA DO MARCÃO' && m.n === 7 && m.igual && !m.erros, 'primeira fase é o mapa do dono, com todas as peças ' + JSON.stringify(m));
  ok(m.perks === 9 && m.lojas === 3 && m.armas === 'shotgun,fiveseven,spas' && m.copia === 4, '9 perks, 3 lojas, a doze na RUA, as armas que ele escolheu e a cópia no criador');

  // 2. a campanha mostra e abre
  await p.evaluate(() => { curCamp = 0; buildSelect(); UI.show('select'); });
  await p.waitForTimeout(700); await foto('1-campanha');
  ok(await p.evaluate(() => /ADEGA DO MARC/.test(document.querySelector('#mapCards .card').textContent) && /onda 3/.test(document.querySelector('#mapCards .card').textContent)), 'cartão da fase com o recorde antigo');

  // 3. cenário: igual ao mapa aberto pelo criador, nos três horários
  for (const per of ['dia', 'tarde', 'noite']) {
    const r = await p.evaluate(([j, per]) => {
      const i = MAPA.instala(MAPA.limpa(j)), px = [0, i, i].map((mi) => { LAYERS[mi] = null; S.period = per; buildMap(mi); return [0, 700, 1400, 2100, 2800].map((x) => MAPA.quadro(mi, Math.min(x, MAPS[mi].w - VW), per)); });
      const m = MAPS[0], [c, g] = mkCanvas(m.w, VH);
      const cmp = (A, B) => { let dif = 0, tot = 0; A.forEach((q, k) => { const w = q.width, h = q.height, a = q.getContext('2d').getImageData(0, 0, w, h).data, b = B[k].getContext('2d').getImageData(0, 0, w, h).data; for (let z = 0; z < a.length; z += 4) { tot++; if (Math.abs(a[z] - b[z]) + Math.abs(a[z + 1] - b[z + 1]) + Math.abs(a[z + 2] - b[z + 2]) > 60) dif++; } }); return Math.round(dif / tot * 1e4) / 100; };
      const dif = cmp(px[0], px[1]), base = cmp(px[1], px[2]);
      for (let q = 0; q < m.w; q += VW) { const a = Math.min(q, m.w - VW); g.drawImage(MAPA.quadro(0, a, per), a, 0); }
      MAPS.length = 7; LAYERS.length = 7;
      return { dif, base, u: c.toDataURL() };
    }, [JS, per]);
    if (!CEL) fs.writeFileSync(path.join(OUT, 'mapa-' + per + '.png'), Buffer.from(r.u.split(',')[1], 'base64'));
    ok(r.dif < r.base + 1, per + ': igual ao que o criador mostra (' + r.dif + '% de pontos diferentes; o mesmo mapa desenhado duas vezes dá ' + r.base + '%, das peças que se mexem)');
  }

  // 4. partida de verdade
  await p.evaluate(() => { window.__run = []; for (const k of ['startRun', 'endRun']) { const f = NET[k]; NET[k] = function () { __run.push(k + ':' + JSON.stringify(arguments[0])); return f.apply(this, arguments); }; } S.mi = 0; S.period = 'noite'; S.matchSeed = 4242; startGame(); });
  await p.waitForFunction(() => S.mode === 'play', null, { timeout: 20000 });
  const h = await p.evaluate(() => { const h0 = hurtPlayer; window.__god = 1; hurtPlayer = function () { if (!window.__god) return h0.apply(this, arguments); }; const m = M(), s = S.stall, x = m.box.x; return { on: MAPA_ON, loja: s ? m.stallSpots.some((q) => q.x === s.x) : 'fechada', gelSala: S.boxRoom, gel: [m.box.x, m.box.y], papGel: s ? Math.abs(papX() - x) : null, painel: !!document.getElementById('mzTeste') }; });
  ok(!h.on && !h.painel && h.loja, 'partida valendo, sem o painel de teste, loja num lugar marcado ' + JSON.stringify(h));
  await p.waitForTimeout(2500); await foto('2-comeco');
  const usa = async () => { for (let i = 0; i < 2; i++) { await p.evaluate(() => { nearInteract(); const n = S.near; if (!n) return; if (window.INSP && INSP.precisa(n) && !S.__i) { S.__i = 1; INSP.abre(n); return; } S.__i = 0; S.input.actEdge = true; doInteract(n); }); await p.waitForTimeout(250); } await p.evaluate(() => { S.__i = 0; }); };
  // tirar os zumbis acaba a onda: quem chama e precisa deles pede mais 12
  const poe = (x, y) => p.evaluate(([x, y]) => { const q = S.player; q.x = x; q.y = q.gy = y; q.vy = 0; q.plat = null; q.cash = 9000; S.zs.length = 0; }, [x, y]);
  for (let i = 0; i < 3; i++) { await poe(await p.evaluate((i) => M().doors[i].x - 26, i), 322); await p.waitForTimeout(250); await usa(); }
  ok(await p.evaluate(() => M().doors.every((d) => S.opened[d.id])), 'as três portas abrem comprando');
  let nperk = 0;
  for (let i = 0; i < 9; i++) { await poe(...await p.evaluate((i) => { const q = M().perks[i]; S.player.perks = {}; return [q.x + 14, q.y]; }, i)); await p.waitForTimeout(250); await usa(); await p.waitForTimeout(150); const g = await p.evaluate((i) => !!S.player.perks[M().perks[i].id] || 'perto: ' + JSON.stringify(S.near && [S.near.t, S.near.pk && S.near.pk.id]), i); if (g === true) nperk++; else console.log('   perk', i, g); }
  ok(nperk === 9, 'as 9 máquinas de perk vendem, inclusive as do 2º andar (' + nperk + ')');
  let narma = 0;
  for (let i = 0; i < 3; i++) { await poe(await p.evaluate((i) => M().buys[i].x, i), 322); await p.waitForTimeout(250); await usa(); if (await p.evaluate((i) => [].concat(...Object.values(S.player).filter(Array.isArray)).some((w) => w && w.id === M().buys[i].w), i)) narma++; }
  ok(narma === 3, 'as 3 armas da parede vendem (' + narma + ')');
  // loja: passa só pelos três lugares que o dono marcou, sem ficar em cima da geladeira
  const lj = await p.evaluate(() => { const m = M(), v = {}; S.stall = null; for (let n = 1; n < 40; n++) { const q = pickStall(n); if (!q) return 'nenhum lugar'; S.stall = q; v[q.x] = m.stallSpots.some((k) => k.x === q.x) ? 1 : 0; } S.stall = null; return v; });
  ok(Object.keys(lj).length === 3 && Object.values(lj).every(Boolean), 'a loja usa os 3 lugares marcados ' + JSON.stringify(lj));
  await p.evaluate(() => { skipPause(); });
  for (let i = 0; i < 4; i++) {
    await poe(await p.evaluate((i) => { const r = M().rooms[i]; return (r.x0 + r.x1) / 2; }, i), 322);
    await p.evaluate(() => { if (S.buyPhase.active) skipPause(); S.toSpawn = S.spawned + 12; });
    const veio = await p.waitForFunction(() => S.zs.some((z) => z.state !== 'dead' && !(z.emerge > 0) && Math.abs(z.x - S.player.x) < 60 && Math.abs(z.y - S.player.y) < 40), null, { timeout: 30000 }).then(() => 1, () => 0);
    await foto('3-sala-' + (i + 1)); if (!veio) console.log('   ' + await p.evaluate(() => JSON.stringify({ pl: [S.player.x | 0, S.player.y | 0], modo: S.mode, onda: S.round, falta: S.toSpawn, pausa: S.buyPhase.active, zs: S.zs.map((z) => [z.x | 0, z.y | 0, z.state, +(z.emerge || 0).toFixed(1), z.req]) }))); ok(veio, 'zumbi chega no jogador: ' + await p.evaluate((i) => M().rooms[i].T.name, i));
  }
  for (const [n, sala, x, y] of [['bar', 1, 850, 188], ['quintal', 2, 60, 196]]) { // andar de cima: o zumbi sobe a escada
    await poe(await p.evaluate(([s, x]) => M().rooms[s].x0 + x, [sala, x]), y); await p.evaluate(() => { if (S.buyPhase.active) skipPause(); S.toSpawn = S.spawned + 12; });
    const veio = await p.waitForFunction((y) => S.zs.some((z) => z.state !== 'dead' && Math.abs(z.y - y) < 6 && Math.abs(z.x - S.player.x) < 70), y, { timeout: 30000 }).then(() => 1, () => 0);
    await foto('4-andar-' + n); ok(veio, 'zumbi sobe até o 2º andar: ' + n);
  }
  // peso: tempo de desenho com horda parada em volta do jogador
  const ms = await p.evaluate(async () => { const o = []; for (const r of M().rooms) { S.player.x = (r.x0 + r.x1) / 2; S.player.y = S.player.gy = G0; await new Promise((f) => setTimeout(f, 700)); let t = performance.now(); for (let i = 0; i < 20; i++) render(); o.push(Math.round((performance.now() - t) / 2) / 10); } return o; });
  console.log('desenho por quadro (ms), cômodo a cômodo:', ms.join(' '));
  // 5. fim da partida: recorde e moedas
  const f = await p.evaluate(() => { const c = SAVE.d.coins; S.round = 5; S.stats.kills = 40; UI.over(false); return { rec: SAVE.d.best.adega, moedas: SAVE.d.coins - c, run: window.__run }; });
  ok(f.rec === 5 && f.moedas > 0 && /startRun:"adega"/.test(f.run[0]) && f.run.some((r) => /^endRun/.test(r)), 'fim da partida grava recorde, paga moedas e avisa o servidor ' + JSON.stringify(f).slice(0, 260));
  await b.close();
  console.log(bad ? bad + ' FALHAS' : 'tudo certo'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
