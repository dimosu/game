// QA v29.51: galão chutado, tiro e aura do parceiro no multijogador (base: tools/qa/multi.js).
// - RPCs da sala/convite/perfil imitam supabase/migrations/v29_11_coop_online.sql (as regras de verdade são testadas
//   em tests/integration/coop/run.sh);
// - Realtime falso (WebSocket do Phoenix) repassa o broadcast entre as páginas;
// - a conexão direta (WebRTC) é de verdade, entre as páginas do Chromium. Com --relay o WebRTC é desligado e tudo
//   passa pelo Realtime falso.
// Uso: node tools/qa/multi.js <pasta-saida> [index.html] [--relay] [--old]  (--old: só mede rede/quadro, pra comparar com a versão antiga)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2).filter((a) => !a.startsWith('--')), flags = process.argv.slice(2).filter((a) => a.startsWith('--'));
const OUT = args[0] || 'out', HTML = args[1] || 'index.html', RELAY = flags.includes('--relay'), THREE = flags.includes('--three'), OLD = flags.includes('--old');
fs.mkdirSync(OUT, { recursive: true });
const html = fs.readFileSync(HTML), ROOT = path.dirname(path.resolve(HTML));
const SUPA = 'https://wjjuuqvdttjuzsgqueuj.supabase.co';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// ------------------------------------------------------------ Supabase falso
const U = {
  alfa: { name: 'Alfa', look: { skin: 2, eyes: 1, hairStyle: 3, hairColor: 1, body: 0 }, eq: { chest: 'moletom_capuz', legs: 'calca_moletom', feet: 'tenis_preto' }, level: 12, stats: { matches: 40, wins: 2, kills: 2300, deaths: 38, shots: 9000, hits: 5200, bosses: 3, best_wave: 17, play_seconds: 50000 } },
  bravo: { name: 'Bravo', look: { skin: 6, eyes: 0, hairStyle: 1, hairColor: 0, body: 1 }, eq: { chest: 'jaqueta_jeans', legs: 'jeans_claro', feet: 'tenis_branco' }, level: 7, stats: { matches: 12, wins: 0, kills: 640, deaths: 12, shots: 3000, hits: 1500, bosses: 0, best_wave: 9, play_seconds: 12000 } },
  charlie: { name: 'Charlie', look: { skin: 4, eyes: 2, hairStyle: 5, hairColor: 3, body: 0 }, eq: { chest: 'camisa_time', legs: 'bermuda', feet: 'chinelo' }, level: 3, stats: { matches: 3, kills: 90, best_wave: 5 } }
};
const FRIENDS = [['alfa', 'bravo']];
const areFriends = (a, b) => FRIENDS.some((f) => f.includes(a) && f.includes(b));
const lobbies = {}, invites = [], online = {};
let invN = 0;
const byName = (n) => Object.keys(U).find((k) => U[k].name.toLowerCase() === String(n || '').trim().toLowerCase());
const memberOf = (uid) => Object.values(lobbies).find((l) => l.state !== 'closed' && l.members.some((m) => m.uid === uid));
function E(code) { const e = new Error(code); e.code = code; throw e; }
const RPC = {
  online_ping(uid, a) {
    online[uid] = { at: Date.now(), state: a.p_state };
    const inv = invites.filter((i) => i.to === uid && i.status === 'pending' && lobbies[i.lobby].state === 'open' && !lobbies[i.lobby].members.some((m) => m.uid === uid))
      .map((i) => ({ id: i.id, from: U[i.from].name, map: lobbies[i.lobby].map, camp: 0, n: lobbies[i.lobby].members.length, max: 3 }));
    const l = memberOf(uid);
    return { invites: inv, lobby: l ? { id: l.id, code: l.code, state: l.state, gen: l.gen } : null };
  },
  friends_online(uid) {
    return Object.keys(U).filter((k) => k !== uid && areFriends(uid, k)).map((k) => ({ name: U[k].name, online: !!online[k] && Date.now() - online[k].at < 50000, state: online[k] && online[k].state }));
  },
  get_friends(uid) {
    return Object.keys(U).filter((k) => k !== uid && areFriends(uid, k)).map((k) => ({ name: U[k].name, kind: 'amigo', best_wave: U[k].stats.best_wave, kills: U[k].stats.kills, matches: U[k].stats.matches, played_ago_days: 0 }));
  },
  player_profile(uid, a) {
    const o = byName(a.p_name);
    if (!o) E('JOGADOR_NAO_ENCONTRADO');
    const l = memberOf(uid);
    if (o !== uid && !areFriends(uid, o) && !(l && l.members.some((m) => m.uid === o))) E('PERFIL_FECHADO');
    const u = U[o];
    return { name: u.name, me: o === uid, friend: areFriends(uid, o), since: '2026-11-20T12:00:00Z', online: true, state: 'sala', level: u.level, look: u.look, eq: u.eq, stats: u.stats, players: 7,
      maps: [{ map: 'adega', best_wave: u.stats.best_wave, best_kills: 410, matches: 20, wins: 1 }, { map: 'lava', best_wave: 11, best_kills: 220, matches: 8, wins: 0 }],
      items: [{ id: 'moletom_capuz', r: null, k: null, own: 71.4, drop: null }, { id: 'jaqueta_jeans', r: null, k: null, own: 42.9, drop: null }, { id: 'tenis_preto', r: null, k: null, own: 85.7, drop: null }, { id: 'bone_vermelho', r: null, k: null, own: 28.6, drop: null }] };
  },
  lobby_create(uid, a) {
    leaveAll(uid);
    const id = 'L' + Math.random().toString(16).slice(2, 10), code = Math.random().toString(36).slice(2, 7).toUpperCase().replace(/[0O1IL]/g, 'X');
    lobbies[id] = { id, code, secret: 's' + id, host: uid, map: a.p_map, camp: a.p_camp | 0, state: 'open', gen: 0, seed: null, members: [{ uid, slot: 0, ready: true, seen: Date.now() }], signals: [] };
    return { id, code };
  },
  lobby_join(uid, a) {
    const l = Object.values(lobbies).find((x) => x.state !== 'closed' && x.code === String(a.p_code).toUpperCase());
    if (!l) E('SALA_NAO_ENCONTRADA');
    return { id: l.id, code: l.code, slot: add(l, uid) };
  },
  lobby_invite(uid, a) {
    const l = lobbies[a.p_lobby], o = byName(a.p_name);
    if (!l || !l.members.some((m) => m.uid === uid)) E('FORA_DA_SALA');
    if (!o) E('JOGADOR_NAO_ENCONTRADO');
    if (!areFriends(uid, o)) E('NAO_E_AMIGO');
    invites.push({ id: ++invN, lobby: l.id, from: uid, to: o, status: 'pending' });
    return 'CONVIDADO';
  },
  lobby_answer(uid, a) {
    const i = invites.find((x) => x.id === a.p_invite && x.to === uid);
    if (!i || i.status !== 'pending') E('CONVITE_VENCIDO');
    if (!a.p_accept) { i.status = 'declined'; return { ok: false }; }
    const l = lobbies[i.lobby], s = add(l, uid);
    i.status = 'accepted';
    return { id: l.id, code: l.code, slot: s };
  },
  lobby_state(uid, a) {
    const l = lobbies[a.p_lobby];
    if (!l || l.state === 'closed') return { state: 'closed' };
    const me = l.members.find((m) => m.uid === uid);
    if (!me) return { state: 'closed', kicked: true };
    me.seen = Date.now();
    const sig = l.signals.filter((s) => s.to === me.slot);
    l.signals = l.signals.filter((s) => s.to !== me.slot);
    return { id: l.id, code: l.code, secret: l.secret, state: l.state, map: l.map, camp: l.camp, seed: l.seed, gen: l.gen, max: 3, me: me.slot,
      members: l.members.map((m) => ({ slot: m.slot, name: U[m.uid].name, ready: m.ready, me: m.uid === uid, friend: areFriends(uid, m.uid), look: U[m.uid].look, eq: U[m.uid].eq, level: U[m.uid].level, best: U[m.uid].stats.best_wave, kills: U[m.uid].stats.kills, lag: 0 })),
      signals: sig.map((s) => ({ from: s.from, kind: s.kind, body: s.body })) };
  },
  lobby_update(uid, a) { const l = lobbies[a.p_lobby]; if (!l || l.host !== uid || l.state !== 'open') E('SO_ANFITRIAO'); l.map = a.p_map; l.camp = a.p_camp | 0; l.members.forEach((m) => m.ready = m.slot === 0); return 'OK'; },
  lobby_ready(uid, a) { const l = lobbies[a.p_lobby], m = l && l.members.find((x) => x.uid === uid); if (!m) E('FORA_DA_SALA'); m.ready = !!a.p_ready; return 'OK'; },
  lobby_start(uid, a) {
    const l = lobbies[a.p_lobby];
    if (!l || l.host !== uid || l.state !== 'open') E('SO_ANFITRIAO');
    if (l.members.length < 2) E('SALA_SOZINHO');
    if (l.members.some((m) => !m.ready)) E('FALTA_PRONTO');
    l.state = 'playing'; l.gen++; l.seed = a.p_seed;
    return l.gen;
  },
  lobby_end(uid, a) { const l = lobbies[a.p_lobby]; if (l && l.host === uid && l.state === 'playing') { l.state = 'open'; l.members.forEach((m) => m.ready = m.slot === 0); } return 'OK'; },
  lobby_leave(uid, a) { const l = lobbies[a.p_lobby]; if (!l) return 'OK'; if (l.host === uid) { l.state = 'closed'; l.members = []; } else l.members = l.members.filter((m) => m.uid !== uid); return 'OK'; },
  lobby_kick(uid, a) { const l = lobbies[a.p_lobby]; if (!l || l.host !== uid) E('SO_ANFITRIAO'); l.members = l.members.filter((m) => m.slot !== a.p_slot || m.slot === 0); return 'OK'; },
  lobby_signal(uid, a) {
    const l = lobbies[a.p_lobby], me = l && l.members.find((m) => m.uid === uid);
    if (!me) E('FORA_DA_SALA');
    if (a.p_to === me.slot || !l.members.some((m) => m.slot === a.p_to)) E('SEM_DESTINO');
    l.signals.push({ from: me.slot, to: a.p_to, kind: a.p_kind, body: a.p_body });
    return 'OK';
  }
};
function leaveAll(uid) {
  for (const l of Object.values(lobbies)) {
    if (l.state === 'closed' || !l.members.some((m) => m.uid === uid)) continue;
    if (l.host === uid) { l.state = 'closed'; l.members = []; } else l.members = l.members.filter((m) => m.uid !== uid);
  }
}
function add(l, uid) {
  const m = l.members.find((x) => x.uid === uid);
  if (m) return m.slot;
  if (l.state === 'playing') E('SALA_JOGANDO');
  if (l.members.length >= 3) E('SALA_CHEIA');
  leaveAll(uid);
  const s = [1, 2].find((g) => !l.members.some((x) => x.slot === g));
  l.members.push({ uid, slot: s, ready: false, seen: Date.now() });
  return s;
}
const calls = {};
async function supa(route, uid) {
  const req = route.request(), u = new URL(req.url());
  const J = (b, st = 200) => route.fulfill({ status: st, contentType: 'application/json', body: JSON.stringify(b) });
  if (u.pathname.startsWith('/rest/v1/rpc/')) {
    const fn = u.pathname.slice(13);
    calls[fn] = (calls[fn] || 0) + 1;
    let a = {};
    try { a = JSON.parse(req.postData() || '{}'); } catch (e) {}
    if (RPC[fn]) {
      try { return J(RPC[fn](uid, a)); } catch (e) { return J({ message: e.code || e.message }, 400); }
    }
    return J(null);
  }
  if (u.pathname.startsWith('/rest/v1/profiles')) return J([{ id: 'id-' + uid, name: U[uid].name, show_photo: false }]);
  if (u.pathname.startsWith('/rest/v1/progress')) return J(req.method() === 'GET' ? [] : null);
  if (u.pathname.startsWith('/rest/v1/')) return J([]);
  if (u.pathname.startsWith('/auth/v1/')) return J({});
  if (u.pathname.startsWith('/functions/v1/')) return J({});
  return route.fulfill({ status: 404, body: '' });
}

// ------------------------------------------------------------ Realtime falso
const rtSubs = {};
function rtMock(ws) {
  let topic = null;
  ws.onMessage((raw) => {
    let m;
    try { m = JSON.parse(raw); } catch (e) { return; }
    if (m.event === 'phx_join') {
      topic = m.topic;
      (rtSubs[topic] = rtSubs[topic] || new Set()).add(ws);
      ws.send(JSON.stringify({ topic, event: 'phx_reply', ref: m.ref, payload: { status: 'ok', response: {} } }));
    } else if (m.event === 'heartbeat') ws.send(JSON.stringify({ topic: 'phoenix', event: 'phx_reply', ref: m.ref, payload: { status: 'ok' } }));
    else if (m.event === 'broadcast' && topic) {
      rtCount++; rtBytes += String(raw).length;
      for (const o of rtSubs[topic] || []) if (o !== ws) o.send(JSON.stringify({ topic, event: 'broadcast', payload: m.payload }));
    }
  });
  ws.onClose && ws.onClose(() => { if (topic && rtSubs[topic]) rtSubs[topic].delete(ws); });
}
let rtCount = 0, rtBytes = 0;

// ------------------------------------------------------------ páginas
async function player(b, uid, size, mobile) {
  const ctx = await b.newContext({ viewport: size, deviceScaleFactor: 1, hasTouch: !!mobile, isMobile: !!mobile });
  await ctx.addInitScript(([uid, relay]) => {
    try {
      const d = JSON.parse(localStorage.getItem('qz_save') || '{}');
      Object.assign(d, { created: 1, matches: 5, level: 10, tut: 1, tutDone: 1, name: uid.toUpperCase(), won: { adega: 1, lava: 1, quadra: 1, laje: 1 } });
      localStorage.setItem('qz_save', JSON.stringify(d));
      localStorage.setItem('qz_auth', JSON.stringify({ at: 'tok-' + uid, rt: 'r', exp: Date.now() + 864e5 }));
    } catch (e) {}
    try { navigator.serviceWorker && (navigator.serviceWorker.register = () => Promise.reject()); } catch (e) {}
    if (relay) window.RTCPeerConnection = undefined;
    try { const o = RTCDataChannel.prototype.send; window.__tx = 0; RTCDataChannel.prototype.send = function (d) { window.__tx += (d.length || d.byteLength || 0); return o.call(this, d); }; } catch (e) {}
  }, [uid, RELAY]);
  await ctx.route('http://localhost/**', (r) => { const u = new URL(r.request().url()); if (u.pathname === '/' || u.pathname === '/index.html') return r.fulfill({ body: html, contentType: 'text/html' }); const f = path.join(ROOT, decodeURIComponent(u.pathname)); return fs.existsSync(f) && fs.statSync(f).isFile() ? r.fulfill({ path: f }) : r.fulfill({ status: 404 }); });
  await ctx.route(SUPA + '/**', (r) => supa(r, uid));
  await ctx.routeWebSocket(/realtime\/v1\/websocket/, rtMock);
  const p = await ctx.newPage();
  p.errs = 0;
  p.on('pageerror', (e) => { if (/reading 'items'/.test(e.message)) return; p.errs++; console.log(uid, 'ERR', e.message, (e.stack || '').split('\n')[1]); });
  p.on('console', (m) => { if ((m.type() === 'error' || (m.type() === 'warning' && !/Canvas2D/.test(m.text()))) && !/Failed to load resource|net::ERR/.test(m.text())) console.log(uid, 'console:', m.text().slice(0, 200)); });
  await p.goto('http://localhost/', { waitUntil: 'load' });
  await p.waitForTimeout(2500);
  await p.evaluate(() => { try { TUT.on = 0; TUT.start = () => {}; } catch (e) {} try { UI.show('title'); } catch (e) {} });
  return p;
}

(async () => {
  const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream'] });
  let bad = 0;
  const ok = (cond, msg) => { console.log((cond ? 'ok  ' : 'FALHOU ') + msg); if (!cond) bad++; };
  const A = await player(b, 'alfa', { width: 1366, height: 768 });
  // v29.51: item lendário no convidado (pra ver a aura dele no anfitrião)
  const leg = await A.evaluate(() => { for (const id in LOOK.ITEMS) { const it = LOOK.ITEMS[id]; if (it.rar >= 4 && (it.slot === 'chest' || it.slot === 'head' || it.slot === 'back')) return [id, it.slot]; } for (const id in LOOK.ITEMS) if (LOOK.ITEMS[id].rar >= 4) return [id, LOOK.ITEMS[id].slot]; return null; });
  console.log('lendário', JSON.stringify(leg));
  if (leg) U.bravo.eq[leg[1]] = leg[0];
  const B = await player(b, 'bravo', flags.includes('--small') ? { width: 667, height: 375 } : { width: 844, height: 390 }, true);
  const all = [A, B];
  // --cpu4: celular simulado (processador 4x mais lento no convidado)
  if (flags.includes('--cpu4')) { const cdp = await B.context().newCDPSession(B); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); }
  // sala: A cria, B entra pelo código, os dois prontos, começa
  await A.evaluate(() => ONL.create());
  await A.waitForFunction(() => ONL.st.L && /^[A-Z0-9]{5}$/.test(ONL.st.L.code), null, { timeout: 10000 });
  const code = await A.evaluate(() => ONL.st.L.code);
  await B.evaluate((c) => { UI.show('lobbyScr'); ONL.join(c); }, code);
  await B.waitForFunction(() => ONL.st.L && ONL.st.L.members.length === 2, null, { timeout: 10000 });
  await wait(RELAY ? 3000 : 6000);
  await B.click('#lbGo');
  await A.waitForFunction(() => !$('lbGo').disabled, null, { timeout: 10000 });
  // v29.78: no capítulo 1 da campanha o quadrinho abre antes da partida; o anfitrião pula
  await A.evaluate(() => { const iv = setInterval(() => { const q = document.querySelector('#hiHq .hqSkip'); if (q) { q.click(); clearInterval(iv); } }, 100); setTimeout(() => clearInterval(iv), 15000); });
  await A.click('#lbGo');
  for (const p of all) await p.waitForFunction(() => S.mode === 'play', null, { timeout: 30000 });
  await wait(1500);
  for (const p of all) await p.evaluate(() => { hurtPlayer = ((h) => function (d, kb) { window.__hits = (window.__hits || 0) + 1; if (window.__god) return; return h(d, kb); })(hurtPlayer); window.__god = 1; });
  await A.evaluate(() => skipPause());
  await B.evaluate(() => skipPause());
  await A.waitForFunction(() => S.round >= 1 && !S.buyPhase.active, null, { timeout: 8000 });
  for (const p of all) await p.evaluate(() => { window.__god = 1; QUAL.tier = 1; });
  console.log('mapa', await A.evaluate(() => [MAPS[S.mi].id, !!PROF.ON[MAPS[S.mi].id]]));

  // ------------------------------------------------ aura do parceiro
  await wait(3000);
  const au = await A.evaluate(() => { const b = S.bots[0]; return { aura: !!(b.lk && b.lk.aura && Object.keys(b.lk.aura).length), t: b.lk && b.lk.auraT, pend: b.lk && b.lk.pending.length }; });
  console.log('aura do convidado no anfitrião', JSON.stringify(au));
  ok(au.aura && au.t === 2, 'parceiro com item lendário tem aura no anfitrião');
  let auD = 0;
  await A.evaluate(() => { const d0 = AURA.drawPlayer; window.__auD = 0; AURA.drawPlayer = function (c, p, k, f, who) { if (p.remote && who && who.aura) window.__auD++; return d0.apply(this, arguments); }; });
  // parceiro do lado do anfitrião
  await B.evaluate(() => { const a = S.player; a.face = -1; });
  await A.evaluate(() => { S.player.face = 1; });
  await B.evaluate((x) => { S.player.x = x + 60; }, await A.evaluate(() => S.player.x));
  await wait(800);
  auD = await A.evaluate(() => window.__auD);
  ok(auD > 10, 'aura do parceiro é desenhada no anfitrião (' + auD + ' quadros)');
  await A.screenshot({ path: `${OUT}/pc-1-aura-do-parceiro.png` });

  // ------------------------------------------------ tiro do parceiro: clarão, rastro na cor da arma
  await B.evaluate(() => { const w = S.player.ws[S.player.cur]; w.id = 'rifle'; w.rk = 'gold'; w.mag = 999; S.player.aim = Math.PI; S.player.face = -1; });
  await A.evaluate(() => { window.__mf = 0; window.__tc = {}; const t0 = setInterval(() => { if (S.mfls && S.mfls.length) __mf++; for (const t of S.tracers) __tc[t.col] = 1; }, 8); window.__t0 = t0; });
  await B.evaluate(() => { S.input.fire = true; });
  await wait(250);
  await A.screenshot({ path: `${OUT}/pc-2-tiro-dourado-do-parceiro.png` });
  await wait(450);
  await B.evaluate(() => { S.input.fire = false; const w = S.player.ws[S.player.cur]; w.rk = 'diamond'; });
  await wait(300);
  await B.evaluate(() => { S.input.fire = true; });
  await wait(200);
  await A.screenshot({ path: `${OUT}/pc-3-tiro-diamante-do-parceiro.png` });
  await wait(300);
  await B.evaluate(() => { S.input.fire = false; });
  const tf = await A.evaluate(() => { clearInterval(__t0); return { mf: __mf, cols: Object.keys(__tc) }; });
  console.log('tiro do parceiro no anfitrião', JSON.stringify(tf));
  ok(tf.mf > 2, 'clarão do tiro do parceiro aparece');
  ok(tf.cols.includes('#ffcf3a') && tf.cols.includes('#7ff3ff'), 'rastro na cor da arma do parceiro (dourada e diamante)');
  // foguete do parceiro: aparece voando e explode só no visual
  const zhp0 = await A.evaluate(() => S.zs.filter((z) => z.state !== 'dead').reduce((a, z) => a + z.hp, 0));
  await B.evaluate(() => { const w = S.player.ws[S.player.cur]; w.id = 'rocket'; w.rk = 'white'; w.mag = 9; S.player.fireT = 0; S.input.fire = true; setTimeout(() => (S.input.fire = false), 120); });
  await A.waitForFunction(() => S.projs.some((q) => q.fx), null, { timeout: 4000 }).then(() => ok(true, 'foguete do parceiro aparece voando'), () => ok(false, 'foguete do parceiro aparece voando'));
  await wait(120);
  await A.screenshot({ path: `${OUT}/pc-4-foguete-do-parceiro.png` });
  await B.evaluate(() => { const w = S.player.ws[S.player.cur]; w.id = 'pistol'; });

  // ------------------------------------------------ v29.67: efeitos em sprite do parceiro (mensagem "fx"), nos dois sentidos
  for (const [de, para, quem] of [[B, A, 'convidado -> anfitrião'], [A, B, 'anfitrião -> convidado']]) {
    ok(await para.evaluate(() => FXP.on()), 'atlas de efeitos carregado, ' + quem);
    await de.waitForFunction(() => S.zs.some((q) => q.nid && q.state !== 'dead' && !q.boss), null, { timeout: 15000 });
    await de.evaluate((x) => { S.player.x = x + 40; }, await para.evaluate(() => S.player.x));
    await wait(400);
    await para.evaluate(() => { window.__fx = []; const t = setInterval(() => { for (const e of FXP.lista()) { if (!e.__v) { e.__v = 1; __fx.push(e.n); } } }, 8); window.__tf = t; for (const e of FXP.lista()) e.__v = 1; });
    await de.evaluate(async () => {
      const p = S.player, w = (ms) => new Promise((r) => setTimeout(r, ms)), z = S.zs.find((q) => q.nid && q.state !== 'dead' && !q.boss);
      if (z) FXP.acerto(z, p.x + 20, p.y - 40, 0, 'melee', false, false);
      FXP.chute(p.x + 20, p.y - 30, 1); FXP.corte(p, 1, 'facao'); FXP.bebida(p, 'jug'); FXP.pisa(p.x, p.y, 1);
      if (z) FXP.estado(z, 'fogo', 3);
      await w(250); FXP.evolui(p, 'gold'); FXP.levanta(p);
    });
    await wait(300);
    await para.screenshot({ path: `${OUT}/${para === A ? 'pc' : 'celular'}-4b-efeitos-do-parceiro.png` });
    await wait(500);
    const v = await para.evaluate(() => { clearInterval(__tf); return { n: [...new Set(__fx)], fogo: S.zs.some((z) => z.fxFogo > S.t) }; });
    console.log(quem, JSON.stringify(v));
    for (const n of ['chute', 'corte', 'luz', 'brilho', 'poeira', 'raioG', 'cura']) ok(v.n.includes(n), quem + ': ' + n);
    ok(v.n.includes('sangueB') && v.fogo, quem + ': sangue e zumbi em chamas');
  }
  // porta aberta por um: o outro vê o parceiro fazendo o gesto e a porta abrindo do mesmo jeito
  for (const [de, para, quem, m] of [[B, A, 'convidado -> anfitrião', 1], [A, B, 'anfitrião -> convidado', 0]]) {
    await para.evaluate(() => { window.__pt = { corpo: [] }; window.__tp = setInterval(() => { for (const b of S.bots) if (b.portaT > 0) { __pt.m = b.portaM; const c = bodyState(b)[0]; if (!__pt.corpo.includes(c)) __pt.corpo.push(c); } }, 8); });
    // os dois na frente da mesma porta, para a foto mostrar o mesmo gesto nas duas telas
    for (const [q, dx] of [[de, 34], [para, 95]]) await q.evaluate((dx) => { const p = S.player, d = M().doors.find((o) => !S.opened[o.id]); p.x = d.x - dx; p.y = p.gy = G0; p.vx = 0; }, dx);
    await wait(700);
    const id = await de.evaluate((m) => {
      const p = S.player, d = M().doors.find((q) => !S.opened[q.id]); p.x = d.x - 34; p.y = p.gy = G0; p.vx = 0; p.running = false; p.portaT = 0;
      const perto = S.zs; if (!m) S.zs = []; else if (!S.zs.some((z) => z.state === 'in')) return null; if (m) { const z = S.zs.find((q) => q.state === 'in'), x0 = z.x, y0 = z.y; z.x = p.x + 60; z.y = p.y; S.opened[d.id] = 1; FXP.porta(p, d); z.x = x0; z.y = y0; } else { S.opened[d.id] = 1; FXP.porta(p, d); S.zs = perto; }
      return d.id;
    }, m);
    await wait(180); await Promise.all([[A, 'pc'], [B, 'celular']].map(([q, n]) => q.screenshot({ path: `${OUT}/${n}-4c-porta-${m ? 'convidado' : 'anfitriao'}.png` }))); await wait(900);
    const v = await para.evaluate((id) => { clearInterval(__tp); const d = M().doors.find((q) => q.id === id) || {}; return Object.assign(__pt, { id, aberta: !!S.opened[id], folha: d.fx && (d.fx.a || d.fx.o), modo: d.fx && d.fx.modo }); }, id);
    console.log('porta', quem, JSON.stringify(v));
    ok(v.aberta && v.m === m && v.corpo.includes(m ? 'Kick2' : 'Empurra'), 'porta do parceiro com o gesto certo, ' + quem);
  }
  // pacote estragado não derruba a partida
  ok(await A.evaluate(() => { try { FXP.rede([['h', 'x', 1, 2, 9], ['s', 1, '__proto__'], ['p', 'constructor'], ['u', 'toString'], null, 5, ['e', 99999, 0, 3], ['o', 'd0', 9, 1], ['o', '__proto__', 0, 1]], S.bots[0]); FXP.rede({}, null); return true; } catch (e) { return false; } }), 'pacote estragado é ignorado');

  // ------------------------------------------------ galão chutado pelo convidado voa nos dois
  const gi = await A.evaluate(() => S.dynp.findIndex((o) => o.k === 'gas' && o.alive && !(o.fuse > 0) && !(o.fx && !o.fx.chao)));
  console.log('galão', gi);
  ok(gi >= 0, 'mapa tem galão');
  if (gi >= 0) {
    for (const p of all) await p.evaluate(() => { for (const z of S.zs) if (z.state === 'in') z.x = -9999; });
    const g0 = await B.evaluate((i) => { const o = S.dynp[i], p = S.player; p.x = o.x + o.w / 2 - 14; p.y = o.y; p.gy = o.y; p.face = 1; p.aim = 0; p.kickT = 0; p.kickCd = 0; p.sta = 999; p.relT = 0; return [Math.round(o.x), Math.round(o.y)]; }, gi);
    await wait(300);
    await B.evaluate(() => { S.input.kick = true; });
    await wait(380);
    const air = await Promise.all(all.map((p) => p.evaluate((i) => { const o = S.dynp[i]; return [Math.round(o.x), Math.round(o.y), o.fx ? o.fx.ar : null]; }, gi)));
    await A.screenshot({ path: `${OUT}/pc-5-galao-chutado-voando.png` });
    await B.screenshot({ path: `${OUT}/celular-5-galao-chutado-voando.png` });
    await wait(2600);
    const end = await Promise.all(all.map((p) => p.evaluate((i) => { const o = S.dynp[i]; return [Math.round(o.x), Math.round(o.y), o.alive, o.fx && o.fx.chao]; }, gi)));
    console.log('galão antes', g0, 'no ar', JSON.stringify(air), 'parado', JSON.stringify(end));
    ok(Math.abs(air[0][0] - g0[0]) > 20 || air[0][1] < g0[1] - 10, 'galão chutado pelo convidado voa no anfitrião');
    ok(Math.abs(end[0][0] - g0[0]) > 60 && Math.abs(end[0][0] - end[1][0]) < 40, 'galão para no mesmo lugar nos dois (' + end[0][0] + ' x ' + end[1][0] + ')');
    // anfitrião chuta de volta
    await A.evaluate((i) => { const o = S.dynp[i], p = S.player; p.x = o.x + o.w / 2 + 14; p.y = o.y; p.gy = o.y; p.face = -1; p.aim = Math.PI; p.kickT = 0; p.kickCd = 0; p.sta = 999; }, gi);
    await wait(300);
    await A.evaluate(() => { S.input.kick = true; });
    await wait(2800);
    const end2 = await Promise.all(all.map((p) => p.evaluate((i) => { const o = S.dynp[i]; return [Math.round(o.x), Math.round(o.y), o.alive]; }, gi)));
    console.log('depois do chute do anfitrião', JSON.stringify(end2));
    ok(end2[0][0] < end[0][0] - 60 && Math.abs(end2[0][0] - end2[1][0]) < 40, 'galão chutado pelo anfitrião volta e para igual nos dois');
    // tiro do convidado no galão: o anfitrião explode e o convidado vê a explosão uma vez só
    for (const p of all) await p.evaluate(() => { window.__hx = 0; const h0 = ONL.hitOut; });
    await B.evaluate(() => { window.__ev = 0; });
    const gx = await A.evaluate(() => S.dynp.findIndex((o) => (o.k === 'gas' || o.k === 'barrel') && o.alive && !(o.fuse > 0)));
    console.log('galão/tambor da explosão', gx);
    await A.evaluate((i) => { const o = S.dynp[i], z = S.zs.find((q) => q.nid && q.state === 'in' && !q.boss); if (z) { z.hp = z.maxHp = 99999; window.__pin = setInterval(() => { z.x = o.x + 24; z.y = o.y; }, 10); } window.__ex = []; const e0 = explode; explode = function (x, y, r) { window.__ex.push([Math.round(x), Math.round(y), r, S.zs.filter((q) => q.state === 'in').map((q) => [Math.round(q.x), Math.round(q.y), q.h]).slice(0, 3)]); return e0.apply(this, arguments); }; window.__boomA = 0; window.__zz = z ? [z.nid, Math.round(z.x), Math.round(o.x), z.state] : S.zs.map((q) => q.state).join(); const h = hurtZ; hurtZ = function (z, d, hd, src) { if (src === 'boom') window.__boomA++; return h.apply(this, arguments); }; }, gx);
    await wait(700);
    await B.evaluate(() => { window.__boomB = 0; const h = hurtZ; hurtZ = function (z, d, hd, src) { if (src === 'boom' && !S.netApply) window.__boomB++; return h.apply(this, arguments); }; });
    await B.evaluate((i) => { const o = S.dynp[i]; dynHit(o, 999, o.x); }, gx);
    await wait(2500);
    await A.evaluate(() => clearInterval(window.__pin)); console.log('zz', JSON.stringify(await A.evaluate(() => [window.__zz, window.__ex, S.zs.filter((q) => q.state === 'in').map((q) => Math.round(q.x))]))); const bc = [await A.evaluate(() => window.__boomA), await B.evaluate(() => window.__boomB)];
    console.log('dano de explosão: anfitrião', bc[0], 'convidado mandando dano', bc[1]);
    ok(bc[0] >= 1 && bc[1] === 0, 'explosão do galão dá dano uma vez só (no anfitrião), o convidado não manda em dobro');
    const ex = await Promise.all(all.map((p) => p.evaluate((i) => { const o = S.dynp[i]; return [o.alive, !!o.gone]; }, gx)));
    console.log('explosão', JSON.stringify(ex));
    ok(ex[0][0] === false && ex[1][0] === false, 'galão atingido pelo convidado explode nos dois aparelhos');
    await A.screenshot({ path: `${OUT}/pc-6-galao-explodiu.png` });
  }
  for (const p of all) ok(p.errs === 0, 'sem erro de página');
  await b.close();
  console.log(bad ? bad + ' FALHAS' : 'TUDO OK');
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
