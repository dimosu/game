// QA da mesa de upgrade solta (v29.86 e v29.93): uma por mapa, sozinha, em lugar sorteado que nem a geladeira do fiado.
// Uso: node tools/qa/mesa.js <saida> [index.html] [--celular]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const A = process.argv.slice(2).filter((a) => !a.startsWith('--')), CEL = process.argv.includes('--celular'), N = CEL ? 'celular-' : 'pc-';
const OUT = A[0] || '/tmp/mesa', HTML = path.resolve(A[1] || path.join(__dirname, '..', '..', 'index.html')), ROOT = path.dirname(HTML);
fs.mkdirSync(OUT, { recursive: true });
let bad = 0;
const ok = (c, t) => { console.log((c ? 'ok     ' : 'FALHOU ') + t); if (!c) bad++; };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext(CEL ? { viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } : { viewport: { width: 1366, height: 768 } });
  await ctx.addInitScript(() => { try { localStorage.setItem('qz_save', JSON.stringify({ created: 1, matches: 5, level: 10, tut: 1, tutDone: 1 })); navigator.serviceWorker.register = () => Promise.reject(); } catch (e) {} });
  await ctx.route('**/*', (r) => {
    const u = new URL(r.request().url()), f = path.join(ROOT, u.pathname === '/' ? path.basename(HTML) : decodeURIComponent(u.pathname));
    if (u.hostname !== 'localhost' || !fs.existsSync(f) || !fs.statSync(f).isFile()) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ body: fs.readFileSync(f), contentType: { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg' }[path.extname(f)] });
  });
  const p = await ctx.newPage(), foto = (n) => p.screenshot({ path: path.join(OUT, N + n + '.png') });
  p.on('pageerror', (e) => { bad++; console.log('ERRO de página', e.message, (e.stack || '').split('\n').slice(1, 5).join(' ')); });
  await p.goto('http://localhost/?mapas', { waitUntil: 'load' });
  await p.waitForFunction(() => window.MAPA && INK.ok && window.ARM && ARM.ok && ARTIMG.noite && ARTIMG.noite.width && MAPA.editor.E.on, null, { timeout: 40000 });
  await p.waitForTimeout(800);

  // 1. sorteio: 7 fases x 150 sementes, com a loja andando 10 vezes em cada partida
  const R = await p.evaluate(() => {
    const pl0 = S.player, out = [], bate = (a, b, c, d) => a < d && b > c;
    // v29.93: nada de usar nem saída de zumbi atrás da mesa, e o botão dela não cruza com o de mais ninguém (medido direto no mapa, sem usar a regra do jogo)
    window.perto = (m, z, E, s) => {
      const c = z.x + 28, y = z.y, no = (v) => Math.abs(v - y) < 10, t = (k, x, h, a) => { const d = Math.abs(c - x); if (d < 28 + h) E('na frente: ' + k, s); else if (d < 34 + a) E('botão cruza: ' + k, s); };
      for (const q of m.spawns) if (no(q.y)) t(q.open ? 'passagem de zumbi' : 'saída', q.x, 20, 34);
      for (const q of m.openings) if (q.kind !== 'escada' && no(q.y + q.h)) t('abertura', q.x + q.w / 2, q.w / 2, 34);
      for (const q of m.perks) if (no(q.y)) t('perk', q.x + 14, 16, 30);
      if (no(m.box.y)) t('geladeira', m.box.x + 19, 19, 30);
      for (const q of m.buys) if (no(q.y) || q.cy < y && q.cy > y - 150) t('arma', q.x, 20, 26);
      for (const q of m.doors) t('porta', q.x, 10, 44);
      for (const q of m.chaves || []) if (no(q.pe)) t('interruptor', q.x, 10, 24);
      if (m.criador) for (const q of m.stallSpots) if (no(q.y)) t('loja', q.x + 40, 40, 44);
      if (HIST.CAP[m.id]) for (const q of window.MIS && MIS.usar(m) || Object.values(HIST.lugares(m))) if (no(q.y)) t('rádio/gerador', q.x, 16, 40);
    };
    for (let mi = 0; mi < 7; mi++) {
      const m = MAPS[mi], q = { id: m.id, salas: {}, xs: new Set(), erro: {}, nSalas: m.rooms.length, junto: 0, semLoja: 0 }, E = (k, v) => { (q.erro[k] = q.erro[k] || []).push(v); };
      S.mi = mi; S.period = 'noite'; buildMap(mi);
      for (let s = 1; s <= 150; s++) {
        S.matchSeed = s * 7919; S.stall = null; S.opened = {}; S.player = null; m.mesa = m.mesaFixo ? m.mesa : null;
        rollMatch();
        const z = m.mesa, x0 = z.x, x1 = z.x + 56, r = m.rooms.find((r) => x0 >= r.x0 && x1 <= r.x1);
        q.xs.add(x0); q.salas[z.room] = (q.salas[z.room] || 0) + 1;
        if (!r || r.i !== z.room) E('fora do cômodo', s);
        if (z.room === S.boxRoom) q.junto++;
        perto(m, z, E, s);
        for (const k of m.frentes || []) if (k.h > 64 && k.o.pf > 3 && bate(x0, x1, k.x - k.w / 2, k.x + k.w / 2)) E('escondida por peça alta da frente', s);
        for (let n = 2; n < 22; n += 2) { const t = pickStall(n); if (!t) { q.semLoja++; break; } S.stall = t; if ((t.y || G0) === G0 && bate(x0, x1, t.x, t.x + 80)) E('loja em cima', s); if (m.mesa !== z || z.x !== x0) E('a mesa andou', s); }
      }
      // mesma semente, mesmo lugar
      S.matchSeed = 777; S.stall = null; rollMatch(); const a = m.mesa.x, g = m.box.x; S.matchSeed = 5; rollMatch(); S.matchSeed = 777; rollMatch(); if (m.mesa.x !== a || m.box.x !== g) E('semente igual deu outro lugar', 777);
      q.xs = q.xs.size; out.push(q);
    }
    S.stall = null; S.mi = 0; S.player = pl0;
    return out;
  });
  for (const q of R) ok(!Object.keys(q.erro).length && !q.semLoja && Object.keys(q.salas).length >= 2, q.id + ': 150 partidas, ' + q.xs + ' lugares em ' + Object.keys(q.salas).length + ' de ' + q.nSalas + ' cômodos, no cômodo da geladeira ' + q.junto + 'x ' + JSON.stringify(q.erro) + (q.semLoja ? ' SEM LOJA ' + q.semLoja : ''));

  // 2. partida de verdade em cada fase: a mesa está lá desde a 1ª onda, inspeciona e evolui
  await p.evaluate(() => { MAPA.editor.fecha && MAPA.editor.fecha(); try { TUT.on = 0; TUT.start = () => {}; } catch (e) {} try { COOP.setWant(0); } catch (e) {} SAVE.push = () => {}; for (const k of ['startRun', 'endRun']) NET[k] = () => Promise.resolve(null); });
  for (let mi = 0; mi < 7; mi++) {
    await p.evaluate((mi) => { toMenu(); S.mi = mi; S.period = ['dia', 'tarde', 'noite'][mi % 3]; S.matchSeed = 4242 + mi; startGame(); }, mi);
    await p.waitForFunction(() => S.mode === 'play' && S.player, null, { timeout: 20000 });
    await p.waitForTimeout(700);
    const a = await p.evaluate(() => { for (const s of document.querySelectorAll('.screen')) s.classList.add('hidden'); window.hurtPlayer = () => {}; hurtPlayer = () => {}; const m = M(), P = S.player; S.zs.length = 0; S.toSpawn = 0; S.spawnT = 1e9; S.inter = 1e9; P.cash = 30000; P.ws[0] = null; giveWeapon('rifle', 'blue', 0); P.cur = 0; P.x = papX() + 28; P.y = P.gy = m.mesa.y; P.vx = 0; S.cam.x = clamp(P.x - VW / 2, 0, Math.max(0, m.w - VW)); return { id: m.id, loja: !!S.stall, sala: m.mesa.room, n: m.rooms.length }; });
    await p.waitForTimeout(900);
    const k = await p.evaluate(() => S.near && S.near.k);
    // o personagem sai da frente e o carimbo da pausa some, para a mesa aparecer inteira no print
    await p.evaluate(() => { S.player.x += 64; $('banner').style.display = 'none'; }); await p.waitForTimeout(250); await foto('mesa-' + a.id); await p.evaluate(() => { S.player.x = papX() + 28; }); await p.waitForTimeout(250);
    await p.evaluate(() => { nearInteract(); if (S.near && INSP.precisa(S.near)) INSP.abre(S.near); });
    await p.waitForTimeout(400);
    if (mi < 2) await foto('popup-' + a.id);
    const e = await p.evaluate(() => { const c = S.player.cash; nearInteract(); S.input.actEdge = true; doInteract(S.near, 'edge', 0); return [curW().rk, c - S.player.cash]; });
    ok(!a.loja && k === 'pap' && e[0] === 'purple' && e[1] === 5000, a.id + ': mesa no cômodo ' + (a.sala + 1) + ' de ' + a.n + ' antes da loja chegar, evolui azul para roxa ' + JSON.stringify([a.loja, k, e]));
  }
  // 3. a loja abre e anda, sem mesa do lado
  const l = await p.evaluate(() => { const x = papX(), L = []; for (let n = 2; n < 10; n += 2) { S.stall = pickStall(n); L.push(S.stall.x); } S.stall.open = 1; S.stall.target = 1; S.buyPhase.active = true; S.buyPhase.t = 0; S.buyPhase.duration = 1e6; const P = S.player; P.x = S.stall.x + 40; P.y = P.gy = S.stall.y || G0; S.cam.x = clamp(P.x - VW / 2, 0, M().w - VW); return [papX() === x, new Set(L).size]; });
  await p.waitForTimeout(2500); await foto('loja-sozinha');
  await p.evaluate(() => { S.buyPhase.active = false; S.stall = null; });
  ok(l[0] && l[1] > 1, 'a loja muda de lugar e a mesa fica ' + l);

  // 4. criador: a peça existe, é única, fica no lugar marcado; sem ela o jogo sorteia
  const c = await p.evaluate(() => {
    const base = { qzmapa: 2, visual: 'adega', nome: 'TESTE', inicio: 0, salas: [{ nome: 'BAR', w: 900, itens: [{ k: 'saida', x: 60 }, { k: 'saida', x: 850 }, { k: 'mesa', x: 400 }] }, { nome: 'FUNDOS', w: 800, itens: [{ k: 'saida', x: 60 }, { k: 'mesa', x: 300 }] }] };
    const j = MAPA.limpa(base), m = MAPA.compila(j), aviso = MAPA.confere(j).some((e) => /primeira mesa/.test(e.msg));
    base.salas.forEach((s) => { s.itens = s.itens.filter((o) => o.k !== 'mesa'); });
    const m2 = MAPA.compila(MAPA.limpa(base)), n = MAPA.confere(MAPA.limpa(base)).filter((e) => e.nivel === 'erro' && /mesa/.test(e.msg)).length;
    return { x: m.mesa.x + 28 - m.rooms[0].x0, fixo: m.mesaFixo, aviso, solto: !m2.mesaFixo, n };
  });
  ok(c.x === 400 && c.fixo && c.aviso && c.solto && !c.n, 'criador: lugar marcado vale, segunda mesa avisa, sem mesa o jogo sorteia ' + JSON.stringify(c));
  // v29.93: mapa novo qualquer. Lugar marcado na frente de outra coisa avisa e o jogo muda; sorteio respeita interruptor e loja marcada
  const nv = await p.evaluate(() => {
    const it = [{ k: 'saida', x: 60 }, { k: 'saida', x: 700 }, { k: 'perk', x: 200 }, { k: 'arma', x: 330 }, { k: 'loja', x: 480 }, { k: 'chave', t: 'interruptor', x: 600, y: 270, alvo: 'sala' }, { k: 'teto', t: 'alley', x: 880 }];
    const faz = (mesa) => ({ qzmapa: 2, visual: 'adega', nome: 'NOVO', inicio: 0, salas: [{ nome: 'A', w: 1200, itens: it.concat(mesa ? [{ k: 'mesa', x: mesa }] : []) }, { nome: 'B', w: 1200, itens: it.slice() }] });
    const guarda = [S.mi, S.matchSeed, S.boxRoom, S.stallOrder], out = {}, velho = MAPS[0];
    for (const [nome, x] of [['saida', 75], ['perk', 215], ['arma', 320], ['loja', 500], ['interruptor', 610], ['beco', 870], ['livre', 1040], ['sorteio', 0]]) {
      const j = MAPA.limpa(faz(x)), av = MAPA.confere(j).filter((e) => /mesa de upgrade está na frente/.test(e.msg)).length, erros = {}, xs = new Set(); let fixo = 0;
      for (let s = 1; s <= 40; s++) { const m = MAPA.compila(j); MAPS[0] = m; S.mi = 0; S.matchSeed = s * 7919; rollMatch(); window.perto(m, m.mesa, (k) => { erros[k] = (erros[k] || 0) + 1; }, s); xs.add(m.mesa.x); if (m.mesaFixo) fixo++; out.nch = m.chaves.length; }
      out[nome] = { av, fixo, erros, xs: xs.size };
    }
    MAPS[0] = velho; [S.mi, S.matchSeed, S.boxRoom, S.stallOrder] = guarda;
    return out;
  });
  for (const k of ['saida', 'perk', 'arma', 'loja', 'interruptor', 'beco']) ok(nv[k].av === 1 && !nv[k].fixo && !Object.keys(nv[k].erros).length, 'mapa novo: mesa marcada em cima de ' + k + ' avisa no criador e o jogo muda de lugar ' + JSON.stringify(nv[k]));
  ok(!nv.livre.av && nv.livre.fixo === 40 && nv.nch === 2, 'mapa novo: lugar marcado livre continua valendo ' + JSON.stringify(nv.livre));
  ok(!Object.keys(nv.sorteio.erros).length && nv.sorteio.xs > 3, 'mapa novo: sorteio nunca cai na frente de nada ' + JSON.stringify(nv.sorteio));
  await p.evaluate(() => { toMenu(); MAPA.editor.abre(); MAPA.editor.importa(JSON.stringify({ qzmapa: 2, visual: 'adega', nome: 'TESTE', inicio: 0, salas: [{ nome: 'BAR', w: 900, itens: [{ k: 'saida', x: 60 }, { k: 'saida', x: 850 }, { k: 'luz', x: 400, y: 200 }, { k: 'mesa', x: 400 }] }, { nome: 'FUNDOS', w: 800, itens: [{ k: 'saida', x: 60 }] }] })); const E = MAPA.editor.E; E.sala = 0; E.sel = { k: 'item', s: 0, i: 3 }; document.getElementById('mzZa').click(); });
  await p.waitForTimeout(500);
  await p.evaluate(() => { [...document.querySelectorAll('#mzPAbas button')].find((b) => /PE.A/.test(b.textContent)).click(); });
  await p.waitForTimeout(500); await foto('criador');
  ok(await p.evaluate(() => /Mesa de upgrade/i.test(document.getElementById('mzProp').innerText)), 'criador mostra a peça Mesa de upgrade');
  await p.evaluate(() => [...document.querySelectorAll('#mzJoga')][0].click());
  await p.waitForFunction(() => S.mode === 'play' && S.player && M().criador && M().id === MAPA.ID, null, { timeout: 20000 });
  await p.waitForTimeout(1500);
  const t = await p.evaluate(() => { const m = M(); return [papX() + 28 - m.rooms[0].x0, m.mesa.y]; });
  await foto('criador-teste');
  ok(t[0] === 400 && t[1] === 322, 'no TESTAR a mesa está onde foi posta ' + t);
  await b.close();
  console.log(bad ? bad + ' FALHAS' : 'TUDO OK');
  process.exit(bad ? 1 : 0);
})();
