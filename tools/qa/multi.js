// QA do multijogador v29.25: chefe no convidado, botão LEVANTAR, rede mais leve (bytes por segundo) e quadro.
// - RPCs da sala/convite/perfil imitam supabase/migrations/v29_11_coop_online.sql (as regras de verdade são testadas
//   em tests/integration/coop/run.sh);
// - Realtime falso (WebSocket do Phoenix) repassa o broadcast entre as páginas;
// - a conexão direta (WebRTC) é de verdade, entre as páginas do Chromium. Com --relay o WebRTC é desligado e tudo
//   passa pelo Realtime falso.
// --so-armas: para depois da parte das armas novas do estúdio de armas (v29.68).
// --so-sala: para depois do PERSONAGEM na sala, do ARMÁRIO na pausa e de uma segunda partida com a roupa trocada (v29.94).
// --so-mapa: para depois do rádio e da marca no mapa (v30.18).
// --so-adiantar: para depois do ADIANTAR e das missões que soltam a horda (v30.47).
// --criador: a sala usa um mapa do criador de mapas (v29.54) escolhido pelo anfitrião em MEUS MAPAS, e o convidado recebe o mapa pela rede.
// --longe: só a parte da horda dividida (v29.92): jogadores em pontas opostas do mapa. Com --three entra um terceiro jogador, junto do convidado.
// --so-chefes ou --chefes=adega,lava: só os chefes da história no online (noir/rede.js). --rapido: não desenha o WebGL (sem placa de vídeo a partida fica a 2 quadros por segundo).
// Uso: node tools/qa/multi.js <pasta-saida> [index.html] [--relay] [--old]  (--old: só mede rede/quadro, pra comparar com a versão antiga)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2).filter((a) => !a.startsWith('--')), flags = process.argv.slice(2).filter((a) => a.startsWith('--'));
const OUT = args[0] || 'out', HTML = args[1] || 'index.html', RELAY = flags.includes('--relay'), THREE = flags.includes('--three'), OLD = flags.includes('--old');
fs.mkdirSync(OUT, { recursive: true });
const html = fs.readFileSync(HTML), ROOT = path.resolve(process.env.QZ_ROOT || path.dirname(HTML)); // endereço de teste: QZ_ROOT=. node tools/qa/multi.js saida teste/index.html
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
const ROUPAS = []; // peças do estúdio de roupa (v30.03), publicadas depois de todos entrarem
const ARMAS = [], SKINS = []; // catálogo do estúdio de armas (v29.68): começa vazio, a arma é publicada no meio da partida
const RPC = {
  arm_weapon_catalog: () => ARMAS,
  studio_catalog: () => ROUPAS,
  arm_catalog: () => SKINS,
  studio_is_admin: () => false,
  map_can_create: (uid) => uid === 'alfa' && process.argv.includes('--criador'), // só o anfitrião pode criar mapas, e sem ser admin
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
  const ctx = await b.newContext({ viewport: size, deviceScaleFactor: 1, hasTouch: !!mobile, isMobile: !!mobile, ...(mobile ? { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1' } : {}) }); // sem isso o jogo trata o convidado como computador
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
  // v30.02: --rapido não desenha a cena 3D. Sem placa de vídeo o motor noir faz 2 quadros por segundo e os prazos deste teste estouram
  if (flags.includes('--rapido')) await ctx.addInitScript(() => { const q = WebGL2RenderingContext.prototype; for (const k of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'clear', 'blitFramebuffer']) q[k] = () => {}; });
  await ctx.route('http://localhost/**', (r) => { const u = new URL(r.request().url()); if (u.pathname === '/' || u.pathname === '/index.html') return r.fulfill({ body: html, contentType: 'text/html' }); const f = path.join(ROOT, decodeURIComponent(u.pathname)); return fs.existsSync(f) && fs.statSync(f).isFile() ? r.fulfill({ path: f }) : r.fulfill({ status: 404 }); });
  await ctx.route(SUPA + '/**', (r) => supa(r, uid));
  await ctx.routeWebSocket(/realtime\/v1\/websocket/, rtMock);
  const p = await ctx.newPage();
  p.errs = 0; p.novos = 0; // novos: fora o erro "reading 'items'" da loja do dia com o servidor falso, que já existe na main
  p.on('pageerror', (e) => { p.errs++; if (!/reading 'items'/.test(e.message)) p.novos++; console.log(uid, 'ERR', e.message, (e.stack || '').split('\n')[1]); });
  p.setDefaultTimeout(8000);
  p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) console.log(uid, 'console:', m.text().slice(0, 200)); });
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
  const B = await player(b, 'bravo', flags.includes('--small') ? { width: 667, height: 375 } : { width: 844, height: 390 }, true);
  const C = THREE ? await player(b, 'charlie', { width: 844, height: 390 }, true) : null;
  const all = [A, B].concat(C ? [C] : []);
  // --cpu4: celular simulado (processador 4x mais lento no convidado)
  if (flags.includes('--cpu4')) { const cdp = await B.context().newCDPSession(B); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); }
  // sala: A cria, B entra pelo código, os dois prontos, começa
  await A.evaluate(() => ONL.create());
  await A.waitForFunction(() => ONL.st.L && /^[A-Z0-9]{5}$/.test(ONL.st.L.code), null, { timeout: 10000 });
  const code = await A.evaluate(() => ONL.st.L.code);
  // v30.33: na parte da sala, o convidado chega pelo link do convite
  if (flags.includes('--so-sala')) {
    await B.context().addInitScript(() => { try { const d = JSON.parse(localStorage.getItem('qz_save')); d.owner = 'id-bravo'; d.created = true; localStorage.setItem('qz_save', JSON.stringify(d)); } catch (e) {} });
    await B.goto('http://localhost/?sala=' + code, { waitUntil: 'load' });
    const la = await B.waitForFunction(() => ONL.st.L && ONL.st.L.members.length === 2, null, { timeout: 30000 }).then(() => true, () => false);
    if (!la) console.log(await B.evaluate(() => JSON.stringify({ sala: localStorage.qz_sala, logado: NET.logged, nome: NET.st.name, criado: SAVE.d.created, tela: [...document.querySelectorAll('.screen')].filter((e) => !e.classList.contains('hidden')).map((e) => e.id), msg: $('lbMsg').textContent, aviso: $('onToast').textContent, modo: S.mode })));
    ok(la && await B.evaluate(() => !$('lobbyScr').classList.contains('hidden') && !location.search), 'convidado cai na sala pelo link, sem digitar o código');
    await B.evaluate(() => { try { TUT.on = 0; TUT.start = () => {}; } catch (e) {} });
  } else await B.evaluate((c) => { UI.show('lobbyScr'); ONL.join(c); }, code);
  await B.waitForFunction(() => ONL.st.L && ONL.st.L.members.length === 2, null, { timeout: 10000 });
  if (C) { await C.evaluate((c) => { UI.show('lobbyScr'); ONL.join(c); }, code); await C.waitForFunction(() => ONL.st.L && ONL.st.L.members.length === 3, null, { timeout: 10000 }); }
  await wait(RELAY ? 3000 : 6000);
  const CRIA = flags.includes('--criador');
  if (CRIA) {
    await A.waitForFunction(() => MAPA.ACESSO.pode(), null, { timeout: 10000 });
    ok(!(await B.evaluate(() => { MAPA.GUARDA.grava(MAPA.comeco()); const d = document.createElement('div'); MAPA.chips(d, null, () => {}); return MAPA.ACESSO.pode() || d.children.length; })), 'quem não tem acesso não vê MEUS MAPAS');
    await A.evaluate(() => { const j = MAPA.comeco(); j.nome = 'BECO DO TESTE';
      // v29.54: sobrado de três pisos e uma sala cheia, para o mapa ir em vários pedaços pela rede
      const it = [{ k: 'piso', x: 150, y: 200, w: 300, grade: 'ferro' }, { k: 'escada', x: 376, y: 200, w: 152, lado: 'esq' }, { k: 'piso', t: 'madeira', x: 90, y: 112, w: 180 }, { k: 'escada', t: 'madeira', x: 235, y: 112, w: 110, lado: 'esq' }, { k: 'saida', t: 'hole', x: 900 }, { k: 'perk', t: 'jug', x: 40, y: 112 }, { k: 'luz', x: 600, y: 180 }, { k: 'obj', t: 'sofa', x: 200, y: 140 }, { k: 'obj', t: 'bancada', x: 700, y: 260 }, { k: 'obj', t: 'tv', x: 700, y: 200 }, { k: 'loja', x: 330, y: 170 }, { k: 'expl', t: 'gas', x: 420, y: 150 }];
      // v29.55: peças da biblioteca de cenários, cada uma num estado
      ['a', 'b', 'c', 'd'].forEach((e, i) => it.push({ k: 'obj', t: 'casa-bloco', x: 560 + i * 170, y: 314, w: 150, s: 40 + i, est: e }));
      for (let i = 0; i < 260; i++) it.push({ k: 'obj', t: 'cartaz', x: 480 + (i * 37) % 700, y: 80 + (i * 13) % 90, txt: 'QUEBRADA ' + i });
      // v29.57: fundo próprio, céu, saída que combina com a grade, peça que se mexe e placa comprida
      Object.assign(j.salas[0], { parede: { tipo: 'grade' }, fd: { longe: 'cristo', meio: 'predios', perto: 'baile', nevoa: 30 } }); j.ceu = FUNDO.CEUS[2][0];
      j.salas[0].itens.push({ k: 'saida', t: 'hole', x: 200 }, { k: 'obj', t: 'v-fogueira', x: 640, y: 314 }, { k: 'obj', t: 'v-laser', x: 500, y: 100 }, { k: 'obj', t: 'lousa', x: 420, y: 200, txt: 'CHURRASCO E CERVEJA GELADA' });
      // v29.56: sala com luz viva, interruptor, alavanca que abre a porta trancada, peças que empurram e quebram, clima, neblina e zumbis do mapa
      j.salas.push({ nome: 'VIDA', w: 1200, som: 'chuva', nev: 2, esc: 70, tom: '#3a1a4a', itens: [{ k: 'obj', t: 'led', x: 400, y: 150, w: 300, anim: 'cores', vel: 3 }, { k: 'chave', t: 'interruptor', x: 200, y: 278, alvo: 'luz' }, { k: 'chave', t: 'alavanca', x: 330, y: 278, alvo: 'porta', porta: 'pvida' }, { k: 'obj', t: 'sofa', x: 600, y: 314, mec: 'empurra' }, { k: 'obj', t: 'vaso', x: 860, y: 314, mec: 'quebra' }, { k: 'obj', t: 'neon', x: 1000, y: 150, mec: 'quebra' }, { k: 'obj', t: 'quadro-negro', x: 250, y: 150, c1: '#7a3df0', c2: '#ffd84a' }, { k: 'obj', t: 'casa-bloco', x: 760, y: 314, cor: '#2ab0a0', c2: '#ff3d8b' }, { k: 'obj', t: 'gr-bolha', x: 620, y: 150, txt: 'DUPLA', cor: '#ffd84a' }, { k: 'obj', t: 'viatura', x: 1040, y: 314 }, { k: 'obj', t: 'blindado-pm', x: 900, y: 314, cor: '#2f5a9a', txt: 'DUPLA' }, { k: 'obj', t: 'barraca-militar', x: 300, y: 314, w: 200 }, { k: 'obj', t: 'arquivo', x: 460, y: 314, pf: 22 }, { k: 'obj', t: 'garrafao', x: 460, y: 200 },
        // v29.63: luz nova, peça esticada, camadas, ordem, peça parada na frente de uma animada e fogo posto no ar
        { k: 'luz', t: 'refletor', x: 700, y: 70, cor: '#ff3d8b', ang: -20 }, { k: 'luz', t: 'giro', x: 1100, y: 90 }, { k: 'obj', t: 'poste', x: 1140, y: 314, eh: 1500, z: 3 }, { k: 'obj', t: 'quadro', x: 1040, y: 230, cam: 1, vira: 1 }, { k: 'obj', t: 'v-ventilador', x: 90, y: 180, vira: 1, fio: 'cano', nf: 1 }, { k: 'obj', t: 'quadro', x: 90, y: 180, z: 1 }, { k: 'obj', t: 'v-fogo', x: 1000, y: 120 }] }); j.portas.push({ tipo: 'shutter' });
      Object.assign(j, { clima: 'tempestade', neblina: 2, ondas: { tipos: { corredor: 2 }, qtd: 80, vida: 100, vel: 100, chefe1: 4, cada: 3, final: 30 } });
      j.salas.push({ nome: 'SOBRADO', w: 1300, est: 'c', chao: { tipo: 'taco' }, itens: it }); j.portas.push({ tipo: 'shutter', id: 'pvida', trava: 1 });
      // v30.01: cômodo pronto com tudo solto, mais largo, sem o carro e com a placa em outro lugar
      { const q = MAPA.comLargura(MAPA.soltaSala(MAPA.limpaSala({ base: 'box', itens: [] })), 1000); q.nome = 'DUCHA'; q.itens = q.itens.filter((o) => o.t !== 'box-16'); q.itens.find((o) => o.t === 'box-9').x = 700; j.salas.splice(j.salas.length - 2, 0, q); j.portas.splice(j.portas.length - 1, 0, { tipo: 'shutter' }); } MAPA.GUARDA.grava(MAPA.limpa(j)); ONL.paint(); });
    await A.click('#lbMaps .mzChip');
    await B.waitForFunction(() => $('lbMap').textContent === 'BECO DO TESTE', null, { timeout: 15000 }).catch(() => {});
    await wait(800);
    for (const [p, n] of [[A, 'anfitriao'], [B, 'convidado']]) await p.screenshot({ path: path.join(OUT, 'criador-sala-' + n + '.png') });
    const t = await Promise.all(all.map((p) => p.evaluate(() => $('lbMap').textContent + '|' + ONL.st.cmId + '|' + ONL.st.L.map)));
    ok(t[0] === t[1] && /^BECO DO TESTE\|cm_/.test(t[0]), 'convidado recebeu o mapa do anfitrião na sala (' + t.join(' / ') + ')');
    // convidado que perdeu o mapa (reabriu a página, por exemplo) pede de novo na hora de começar
    await B.evaluate(() => { ONL.st.cm = null; ONL.st.cmId = ''; ONL.st.cmT = performance.now() + 1500; });
  }
  // v29.94: cada um abre o PERSONAGEM dentro da sala, troca e volta; o outro vê a troca, com a tinta, sem ninguém sair da sala
  const naSala = (p) => p.evaluate(() => ({ sala: !$('lobbyScr').classList.contains('hidden'), n: ONL.st.L.members.length, vest: VST.ui.on, id: ONL.st.id, pronto: ONL.st.L.members.map((m) => !!m.ready) }));
  const visto = (p, slot) => p.evaluate((slot) => { const m = ONL.st.L.members.find((q) => q.slot === slot); return JSON.stringify([m.look.hairColor, m.eq.chest, m.tint]); }, slot);
  const veste = async (p, cor, peca, tinta) => {
    await p.evaluate(([cor, peca, tinta]) => { if (!SAVE.d.inv.includes(peca)) SAVE.d.inv.push(peca); VST.ui.look.hairColor = cor; VST.ui.eq.chest = peca; const ac = peca === 'jaqueta_jeans' ? 'mochila_tatica' : 'pp_violao_roda'; if (!SAVE.d.inv.includes(ac)) SAVE.d.inv.push(ac); VST.ui.eq.acc1 = ac; if (LOOK.ITEMS.nv_calca_kilt) for (const [k, v] of peca === 'jaqueta_jeans' ? [['head', 'nv_chapeu_bobo'], ['legs', 'nv_calca_kilt'], ['feet', 'nv_pe_asas']] : [['head', 'nv_chapeu_mosqueteiro'], ['legs', 'nv_calca_correntes'], ['feet', 'nv_pe_fogo']]) { if (!SAVE.d.inv.includes(v)) SAVE.d.inv.push(v); VST.ui.eq[k] = v; } VST.ui.tint = tinta ? { [peca]: LOOK.SPRAY[tinta][0] } : {}; }, [cor, peca, tinta]);
    await wait(300);
  };
  const pronto = (p) => p.evaluate(() => [...document.querySelectorAll('#vstScr .vsEnd .btn')].pop().click());
  if (!OLD) {
    const nome = [[A, 'anfitriao', 0, B], [B, 'convidado', 1, A]];
    await B.click('#lbGo');
    await A.waitForFunction(() => ONL.st.L.members[1].ready, null, { timeout: 5000 });
    const id0 = (await naSala(A)).id;
    for (const [p, n, slot, outro] of nome) {
      await p.screenshot({ path: path.join(OUT, 'sala-' + n + '-antes.png') });
      await p.click('#lbPers');
      await wait(1500);
      let e = await naSala(p);
      ok(e.vest && !e.sala && e.id === id0, n + ' abre o PERSONAGEM sem sair da sala');
      if (slot) ok(!(await naSala(A)).pronto[1], 'convidado que estava pronto deixa de estar enquanto se troca');
      await veste(p, 4 + slot, slot ? 'camisa_time' : 'jaqueta_jeans', slot ? 0 : 3);
      await p.screenshot({ path: path.join(OUT, 'sala-' + n + '-vestiario.png') });
      await pronto(p);
      await wait(600);
      e = await naSala(p);
      const v = [await visto(p, slot), await visto(outro, slot)];
      ok(e.sala && !e.vest && e.n === 2 && e.id === id0, n + ' volta para a mesma sala');
      ok(v[0] === v[1] && JSON.parse(v[1])[0] === 4 + slot && (slot || /#/.test(v[1])), 'o outro vê a troca do ' + n + ' em menos de 1 s ' + v.join(' / '));
      await wait(1500);
      ok(await visto(outro, slot) === v[0], 'e a troca não volta atrás quando a sala atualiza pelo servidor');
      // v30.14: o corpo é de MEU PERSONAGEM (aberto pelo vestiário) e a roupa é da conta; o outro vê os dois juntos
      const ap = (q, i) => q.evaluate((i) => { const m = ONL.st.L.members.find((x) => x.slot === i), o = m && m.no; return o ? [o.corpo, o.cabelo, o.camiseta, o.blusa, o.calca, o.chapeu].join() : ''; }, i), ap0 = await ap(outro, slot);
      await p.click('#lbPers'); await wait(600);
      await p.evaluate(() => { document.querySelector('#vstScr [data-t="corpo"]').click(); PROVADOR.aba('corpo'); [...document.querySelectorAll('#qzPr .gr .it')].find((q) => /gordo/.test(q.textContent)).click(); PROVADOR.aba('cabelo'); [...document.querySelectorAll('#qzPr .gr .it')].find((q) => /Moicano$/.test(q.textContent)).click(); });
      await wait(300); await p.evaluate(() => PROVADOR.fecha()); await pronto(p); await wait(900);
      const ap1 = await ap(outro, slot), roupa = (t) => t.split(',').slice(2).join();
      ok(/^gordo,c-moicano,/.test(ap1) && roupa(ap1) === roupa(ap0) && ap1 === await ap(p, slot), 'o outro vê o corpo novo do ' + n + ' com a mesma roupa ' + ap0 + ' / ' + ap1);
      await outro.screenshot({ path: path.join(OUT, 'sala-corpo-novo-do-' + n + '.png') });
      // v30.15: peça que era só do MEU PERSONAGEM (luva, fone, cotoveleira, joelheira, meia, fantasia) agora é da conta, e o outro vê
      if (await p.evaluate(() => !!LOOK.wear)) {
        const poe = slot ? ['at_fantasia_dino'] : ['at_luva_obra', 'at_ouvido_headset', 'at_cotovelo_skate', 'at_joelho_skate', 'at_meia_listrada'], quer = slot ? 'dino,1,sem,,sem,sem,sem' : ',1,obra,f-headset,skate,skate,listrada', eq0 = await p.evaluate(() => JSON.stringify(SAVE.d.eq));
        const ve = (q) => q.evaluate((i) => { const o = ONL.st.L.members.find((x) => x.slot === i).no || {}; return [o.fantasia, o.cabFan, o.luva, o.ouvido, o.cotovelo, o.joelho, o.meia].join(); }, slot);
        await p.click('#lbPers'); await wait(600); await p.evaluate((ks) => { ECO.items = [...new Set((ECO.items || []).concat(ks))]; for (const k of ks) if (!SAVE.d.inv.includes(k)) SAVE.d.inv.push(k); for (const s of ['head', ...LOOK.SLOTS.filter((s) => /^acc/.test(s))]) VST.ui.eq[s] = null; for (const k of ks) LOOK.wear(VST.ui.eq, k); }, poe); await pronto(p); await wait(900);
        const v2 = await ve(outro); ok(v2 === quer && v2 === await ve(p), 'o outro vê ' + (slot ? 'a fantasia' : 'luva, fone, cotoveleira, joelheira e meia') + ' do ' + n + ' ' + v2);
        await outro.screenshot({ path: path.join(OUT, 'sala-pecas-do-' + n + '.png') });
        await p.click('#lbPers'); await wait(600); await p.evaluate((e) => { Object.assign(VST.ui.eq, Object.fromEntries(LOOK.SLOTS.map((s) => [s, null])), JSON.parse(e)); }, eq0); await pronto(p); await wait(600);
      }
    }
    for (const [p, n] of nome) await p.screenshot({ path: path.join(OUT, 'sala-' + n + '-depois.png') });
    // tocar no próprio boneco também abre; HABILIDADES e ESC voltam para a sala
    await A.click('.lbSlot.me .lbChar', { force: true });
    await wait(400);
    await A.evaluate(() => { const t = [...document.querySelectorAll('#vstScr .vsTab')].find((b) => b.dataset.t === 'skill'); t.click(); });
    await wait(400);
    const hab = await A.evaluate(() => !$('creator').classList.contains('hidden'));
    await A.click('#lkOk');
    ok(hab && (await naSala(A)).sala, 'tocar no próprio boneco abre o personagem, e PRONTO em HABILIDADES volta para a sala');
  }
  const CAPQ = (flags.find((q) => q.startsWith('--cap=')) || '').slice(6); if (CAPQ) { await A.evaluate((id) => ONL.setMap(MAPS.findIndex((m) => m.id === id), 0), CAPQ); await wait(1500); } // --cap=copa: com --so-adiantar, joga outro capítulo
  await B.click('#lbGo');
  if (C) await C.click('#lbGo');
  await A.waitForFunction(() => !$('lbGo').disabled, null, { timeout: 10000 });
  // v30.03: o anfitrião veste peças do estúdio de roupa que o convidado ainda não conhece; o aparelho dele busca o catálogo e veste no parceiro
  if (!OLD) {
    const pecas = JSON.parse(fs.readFileSync(path.join(__dirname, '../../tests/integration/estudios-noir/envios.json'), 'utf8')).roupas; ROUPAS.push(...pecas);
    const soR = flags.includes('--so-roupa');
    await A.evaluate(async (soR) => { await STUDIO.fetchCatalog(); const I = LOOK.ITEMS, e = SAVE.d.eq; for (const id of ['st_teste_chapeu', 'st_teste_pe'].concat(soR ? ['st_mochila_teste'] : [])) { SAVE.d.inv.push(id); const s = LOOK.SLOTS.find((k) => k === (I[id].spot || I[id].slot)) || I[id].spot || I[id].slot; e[s] = id; } ROUPEIRO.usa(); ONL.trocou(); }, soR);
  }
  // v29.78: no capítulo 1 da campanha o quadrinho abre antes da partida; o anfitrião pula
  await A.evaluate(() => { const iv = setInterval(() => { const q = document.querySelector('#hiHq .hqSkip'); if (q) { q.click(); clearInterval(iv); } }, 100); setTimeout(() => clearInterval(iv), 15000); });
  await A.click('#lbGo');
  for (const p of all) await p.waitForFunction(() => S.mode === 'play', null, { timeout: 30000 });
  // v29.95: letreiro de spray da rodada aparece nos dois (cada um pinta o seu, a rodada vem do anfitrião)
  for (const p of all) await p.evaluate(() => { window.__ondas = []; if (!window.LETRA) return; const o = LETRA.onda; LETRA.onda = (n, t) => { o(n, t); __ondas.push(n + (t || '') + ' ' + document.querySelector('#banner .ltArte').getAttribute('aria-label')); }; });
  await wait(1500);
  for (const p of all) await p.evaluate(() => { hurtPlayer = ((h) => function (d, kb) { window.__hits = (window.__hits || 0) + 1; if (window.__god) return; return h(d, kb); })(hurtPlayer); window.__god = 1; });
  if (!OLD) {
    await B.waitForFunction(() => S.bots[0].noVisual && S.bots[0].noVisual.chapeu === 'st-teste-chapeu', null, { timeout: 20000 }).catch(() => {});
    const r = await B.evaluate(() => { const v = S.bots[0].noVisual, d = (o) => ATELIE.quadro(o, 'para', 0).data, a = d(v), b = d({ ...v, chapeu: '', pe: 'descalco' }); let n = 0; for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i]) n++; return { chapeu: v.chapeu, pe: v.pe, n, ac: v.ac, meu: ATELIE.AP.chapeu }; });
    ok(r.chapeu === 'st-teste-chapeu' && r.pe === 'st-teste-pe' && r.n > 60 && r.meu !== r.chapeu, 'convidado vê no anfitrião a roupa feita no estúdio, que não conhecia ' + JSON.stringify(r));
    if (flags.includes('--so-roupa')) {
      ok(r.ac.includes('st_mochila_teste') && await B.evaluate(() => ROUPEIRO.pedacos(S.bots[0].noVisual).some((q) => q.p && q.fis === 'bolsa')), 'e a mochila do estúdio, com o balanço');
      await B.evaluate(() => { S.player.x = S.bots[0].x - 50; }); await wait(1500);
      for (const [p, n] of [[A, 'anfitriao'], [B, 'convidado']]) await p.screenshot({ path: path.join(OUT, 'roupa-estudio-' + n + '.png') });
      console.log(bad ? bad + ' FALHAS' : 'TUDO OK'); await b.close(); process.exit(bad ? 1 : 0);
    }
  }
  // v29.97: ninguém vem com o cinto marrom no corpo, nem na própria tela nem na do parceiro
  for (const p of all) ok(await p.evaluate(() => !LOOK.eqItems(SAVE.d.eq || {}, SAVE.d.look).belt && ONL.st.L.members.every((m) => !LOOK.eqItems(m.eq || {}, SAVE.d.look).belt)), 'sem cinto no corpo do jogador e do parceiro');
  // v30.07: a agenda do clima sai da semente da sala: todos com o mesmo clima em cada onda, e o desenho novo usa o que a agenda diz
  if (all[0] && await A.evaluate(() => !!window.CLIMA)) { const c = await Promise.all(all.map((p) => p.evaluate(() => JSON.stringify([FXV.st.plan.slice(1, 30), FXV.st.wx, CLIMA.agora()[0]])))); ok(c.every((v) => v === c[0]) && JSON.parse(c[0])[1] === JSON.parse(c[0])[2], 'mesmo clima para todos, onda a onda: ' + c[0].slice(0, 110)); }
  // v30.47: ADIANTAR precisa de todos prontos e some para os dois com missão aberta. O convidado começa a missão e a onda vem para os dois
  if (flags.includes('--so-adiantar')) {
    const est = (p) => p.evaluate(() => ({ r: S.round, pausa: S.buyPhase.active, fase: HIST.h && HIST.h.fase, segura: HIST.segura() }));
    for (const p of all) await p.evaluate(() => { setInterval(() => { try { if (window.CINE && CINE.on) { CINE.toque(); CINE.pula && CINE.pula(); } } catch (e) {} }, 200); });
    const pausa = (n) => A.evaluate((n) => { S.zs.length = 0; S.bossLvl = 0; S.boss = null; S.toSpawn = S.spawned = 0; S.endT = S.inter = 0; S.wait = 0; S.round = n; beginPause(); }, n);
    const toca = async (p) => { const s = await p.evaluate(() => S.input.touch ? '#tqPula' : '#nhPula'); await p.waitForSelector(s, { state: 'visible', timeout: 15000 }); await p.evaluate((s) => document.querySelector(s).click(), s); return s; };
    ok(await A.evaluate(() => HIST.camp()) && await B.evaluate(() => HIST.camp()), 'os dois estão na campanha');
    await toca(A); await toca(B); await B.waitForFunction(() => S.round === 1 && !S.buyPhase.active, null, { timeout: 15000 });
    const abre = async (n) => { await B.evaluate((n) => { S.round = n; }, n); await pausa(n); await B.waitForFunction(() => S.buyPhase.active, null, { timeout: 15000 }); await wait(1000); };
    const veio = async (n, m) => { await B.waitForFunction((n) => S.round === n && !S.buyPhase.active, n, { timeout: 15000 }).catch(() => {}); await wait(500); const a = await est(A), c = await est(B); ok(a.r === n && !a.pausa && c.r === n && !c.pausa, m + ' ' + JSON.stringify([a, c])); };
    const ir = (p, q) => p.evaluate((q) => { const P = S.player; P.x = q.x; P.y = P.gy = q.y; P.vx = P.vy = 0; P.plat = null; P.onGround = true; }, q);
    const juntos = async (n) => { await toca(B); await wait(700); ok((await est(A)).pausa, 'pausa ' + n + ': só o convidado pronto ainda não começa'); await toca(A); await veio(n + 1, 'pausa ' + n + ': os dois prontos, a onda começa para os dois'); };
    const travado = async (m) => { for (const [p, q] of [[A, 'anfitriao'], [B, 'convidado']]) { const v = await p.evaluate(() => ['#tqPula', '#nhPula'].some((s) => { const e = document.querySelector(s); return e && e.offsetParent && getComputedStyle(e).visibility !== 'hidden'; })); await p.evaluate(() => skipPause()); await wait(300); ok(!v && (await est(A)).pausa && (await est(p)).segura, m + ': ' + q + ' não adianta'); } };
    await abre(5); await juntos(5);
    if (CAPQ) {
      await abre(7); await travado(CAPQ + ', onda 7');
      const s7 = await B.evaluate(() => { const s = MIS.passo(), x = HIST.h.mx; return s.t === 'leva' ? { t: s.t, x: x.its[0].x, y: x.its[0].y } : { t: s.t, x: M().rooms[s.pts[0][0]].x0 + s.pts[0][1], y: s.pts[0][2] == null ? G0 : s.pts[0][2] }; });
      await ir(B, s7); if (s7.t !== 'leva') await B.evaluate(() => { let n = 0; const f = setInterval(() => { HIST.X.manda(['u', 'p0'], 1); if (++n > 80) clearInterval(f); }, 100); });
      await veio(8, CAPQ + ': o convidado começou a missão, a onda 8 vem para os dois'); await abre(8); await juntos(8);
      if (CAPQ === 'copa') { await A.evaluate(() => { const x = HIST.h.mx; x.k = 799; x.at = 0; HIST.h.adiou = 0; }); await abre(14); await travado('copa, onda 14'); await ir(B, await B.evaluate(() => { const o = HIST.h.mx.its[0]; return { x: o.x, y: o.y }; })); await veio(14, 'copa: o convidado pegou a caixa, a rodada extra vem para os dois');
        await abre(14); await wait(1200); ok((await est(A)).pausa && (await est(B)).pausa, 'copa: com a caixa na mão a pausa seguinte não vira outra rodada extra'); }
      console.log(bad ? bad + ' FALHAS' : 'TUDO OK'); await b.close(); process.exit(bad ? 1 : 0);
    }
    await abre(7); await travado('onda 7, antena'); for (const [p, q] of [[A, 'anfitriao'], [B, 'convidado']]) await p.screenshot({ path: path.join(OUT, 'adiantar-' + q + '.png') });
    await ir(B, await B.evaluate(() => HIST.h.itens[0])); await veio(8, 'o convidado pegou a antena, a onda 8 vem para os dois'); ok((await est(B)).fase === 'entregaA', 'a missão segue aberta no convidado');
    await abre(8); ok(!(await est(A)).segura && !(await est(B)).segura, 'onda 8: a missão começada não segura mais ninguém'); await juntos(8);
    await abre(14); await A.evaluate(() => { HIST.h.fase = 'chave'; HIST.h.itens = [{ k: 'chave', x: S.player.x + 250, y: G0, t: 0 }]; }); await wait(700); await travado('onda 14, chave');
    await ir(A, await A.evaluate(() => HIST.h.itens[0])); await wait(700); await ir(B, await B.evaluate(() => HIST.h.L.gerador)); await wait(900); await B.evaluate(() => HIST.usa({ o: 'gerador' }, 'edge', 0)); await veio(14, 'o convidado ligou o gerador, a rodada extra vem para os dois');
    console.log(bad ? bad + ' FALHAS' : 'TUDO OK'); await b.close(); process.exit(bad ? 1 : 0);
  }
  for (const p of all) await p.evaluate(() => skipPause());
  await A.waitForFunction(() => S.round >= 1 && !S.buyPhase.active, null, { timeout: 8000 });
  // v30.18: o convidado no celular tem a câmera mais longe. O anfitrião precisa saber o tamanho dela, senão zumbi nasce ou some na tela dele
  { const larg = await all[1].evaluate(() => VW), cel = await all[1].evaluate(() => typeof camCel === 'function' && !!camCel()); await wait(400); const v = await A.evaluate(() => { const o = S.bots.find((b) => b.vista); return o && o.vista[1]; }); ok(cel && v === larg, 'anfitrião sabe o tamanho da câmera do celular (' + v + ' = ' + larg + ')'); }
  // v29.92: anfitrião numa ponta do mapa e o resto na outra. Ninguém pode ver zumbi sumir da tela, e a horda se divide por pessoa
  if (flags.includes('--longe')) {
    for (const p of all) await p.evaluate(() => { for (const d of M().doors) S.opened[d.id] = 1; });
    const fica = (p, ponta, dx) => p.evaluate(([ponta, dx]) => { clearInterval(window.__fica); window.__fica = setInterval(() => { const m = M(), q = S.player; q.x = (ponta ? m.inner[1] - 260 : m.inner[0] + 260) + dx; q.y = q.gy = G0; q.vy = 0; q.plat = null; }, 30); }, [ponta, dx]);
    // na tela de cada um: conta zumbi vivo que estava bem dentro da tela e, de um quadro para o outro, sumiu ou foi parar longe
    const vigia = (p) => p.evaluate(() => { let antes = new Map(), cam = S.cam.x; window.__sumiu = []; const f = () => { const ag = new Map(); for (const z of S.zs) ag.set(z.nid, [z.x, z.state]);
      for (const [n, a] of antes) { const b = ag.get(n), dentro = a[0] > cam + 40 && a[0] < cam + VW - 40; if (a[1] !== 'dead' && dentro && (!b || Math.abs(b[0] - a[0]) > 200)) window.__sumiu.push([n, Math.round(a[0]), b ? Math.round(b[0]) : null]); }
      antes = ag; cam = S.cam.x; requestAnimationFrame(f); }; f(); });
    const rodada = async (nome, pontas, segs) => {
      for (let i = 0; i < all.length; i++) await fica(all[i], pontas[i], i * 40);
      await A.evaluate(() => { S.zs.length = 0; startRound(9); S.toSpawn = 9999; S.spawnT = 0; S.respawned = 0;
        clearInterval(window.__luta); window.__luta = setInterval(() => { // quem encosta num jogador fica 10 s vivo na frente dele (a reciclagem age entre 4 e 6 s) e morre, como numa luta
          for (const z of S.zs) { if (z.state !== 'in' || z.boss) continue; if (S.players.some((a) => Math.abs(a.x - z.x) < 70)) { z.__t = (z.__t || 0) + 0.25; if (z.__t > 10) { z.hp = 0; z.state = 'dead'; z.deadT = 0; z.anim = 'Dead'; } } } }, 250); });
      await wait(4000);
      for (const p of all) await vigia(p);
      const soma = all.map(() => 0); let n = 0;
      for (let i = 0; i < segs; i++) {
        await wait(1000);
        const c = await A.evaluate(() => S.players.map((a) => S.zs.filter((z) => z.state !== 'dead' && Math.abs(z.x - a.x) < VW * 1.1).length));
        if (i >= 12) { n++; c.forEach((v, k) => { soma[k] += v; }); }
        if (i === segs - 5) for (let k = 0; k < all.length; k++) await all[k].screenshot({ path: path.join(OUT, 'longe-' + nome + '-' + ['anfitriao', 'convidado', 'terceiro'][k] + '.png') });
      }
      const med = soma.map((v) => Math.round(v / n * 10) / 10), sum = await Promise.all(all.map((p) => p.evaluate(() => window.__sumiu)));
      const rec = await A.evaluate(() => S.respawned || 0);
      console.log(nome, 'média de zumbis perto de cada um', med.join(' / '), '| sumiram da tela', sum.map((q) => q.length).join(' / '), JSON.stringify(sum.map((q) => q.slice(0, 3))), '| reciclados', rec);
      return { med, sum: sum.map((q) => q.length) };
    };
    const r1 = await rodada('separados', [0, 1, 1], 50);
    ok(r1.sum.every((v) => !v), 'separados: nenhum zumbi some da tela de ninguém (' + r1.sum.join(' / ') + ')');
    const cota = r1.med[0] / (r1.med[0] + r1.med[1]), quer = 1 / all.length;
    ok(Math.abs(cota - quer) < 0.17, 'separados: horda dividida por pessoa (anfitrião com ' + Math.round(cota * 100) + '% dos zumbis, o certo é perto de ' + Math.round(quer * 100) + '%)');
    // zumbis lutando com o convidado, com o anfitrião parado onde a saída mais perto dele está fora da tela (é quando a reciclagem age)
    const px = await A.evaluate(() => { clearInterval(window.__fica); clearInterval(window.__luta); S.toSpawn = S.spawned; S.zs.length = 0; const m = M(), q = S.player, c0 = S.cam.x, x0 = q.x; let r = null;
      for (let x = m.inner[0] + 60; x < m.inner[1] - VW * 2 && r === null; x += 20) { q.x = x; S.cam.x = clamp(x - VW / 2, 0, Math.max(0, m.w - VW)); const b = nearestSpawn(), p = b && spawnPos(b); if (p && !onScreen(p.x, p.y, 24)) r = x; }
      q.x = x0; S.cam.x = c0; return r; });
    ok(px !== null, 'achou lugar do anfitrião para a reciclagem agir (x = ' + px + ')');
    await A.evaluate((x) => { window.__fica = setInterval(() => { const q = S.player; q.x = x; q.y = q.gy = G0; q.vy = 0; q.plat = null; }, 30); }, px);
    await wait(2500);
    await A.evaluate(() => { const b = S.bots[0]; for (let i = 0; i < 6; i++) { const z = spawnZombie({ x: b.x - 60 - i * 12, y: G0 }, 'in', 'ze'); z.hp = z.maxHp = 1e6; } S.respawned = 0; });
    await wait(1000);
    await B.evaluate(() => { window.__sumiu = []; });
    await wait(6500); await B.screenshot({ path: path.join(OUT, 'longe-luta-convidado.png') }); await wait(5500);
    const lt = await A.evaluate(() => [S.respawned || 0, S.zs.filter((z) => z.state !== 'dead' && Math.abs(z.x - S.bots[0].x) < VW / 2).length]), sb = await B.evaluate(() => window.__sumiu);
    if (lt[1] !== 6) console.log('onde ficaram', await A.evaluate(() => JSON.stringify({ gente: S.players.map((q) => [q.name, Math.round(q.x)]), alvo: S.zs.map((z) => [Math.round(z.x), Math.round(z.y), z.state, z.type, z.hp > 9e5, z.hp, (zTarget(z) || {}).name]), S0: S.zs.length, onda: S.round, VW })));
    ok(!lt[0] && lt[1] === 6 && !sb.length, 'luta longe do anfitrião: os 6 zumbis ficam com o convidado (ficaram ' + lt[1] + ', reciclados ' + lt[0] + ', sumiram da tela dele ' + sb.length + ' ' + JSON.stringify(sb.slice(0, 3)) + ')');
    const r2 = await rodada('juntos', [1, 1, 1], 25);
    ok(r2.sum.every((v) => !v) && r2.med.every((v) => v >= 3), 'juntos: a horda vem inteira para a tropa e nada some (' + r2.med.join(' / ') + ')');
    for (const p of all) ok(p.novos === 0, 'sem erro de página novo');
    console.log(bad ? bad + ' FALHAS' : 'TUDO OK'); await b.close(); process.exit(bad ? 1 : 0);
  }
  if (CRIA) {
    const m = await Promise.all(all.map((p) => p.evaluate(() => { const m = M(); return JSON.stringify([m.criador && m.criador.nome, m.perks, m.buys.map((b) => [b.w, b.x, b.price]), m.box, S.boxRoom, m.mesa, m.doors.map((d) => d.price), S.period]); })));
    ok(m[0] === m[1] && /BECO DO TESTE/.test(m[0]), 'os dois jogam o mesmo mapa do criador, com perks, armas, geladeira e portas iguais');
    ok(await A.evaluate(() => MAPA_ON) && await B.evaluate(() => MAPA_ON) && !calls.start_run, 'partida do criador não conta para a conta de ninguém');
    const an = await Promise.all(all.map((p) => p.evaluate(() => { const m = M(); return JSON.stringify([JSON.stringify(m.criador).length, m.plats.map((q) => [q.x1, q.x2, q.y, q.s]), m.rooms.map((r) => r.escs.length), m.spawns, m.soltos.map((o) => [o.x, o.y]), m.stallSpots, m.dynp.map((o) => [o.x, o.y])]); })));
    ok(an[0] === an[1] && +an[0].slice(1).split(',')[0] > 20000, 'mapa grande chega inteiro em pedaços, com andares, escadas e peças que caem iguais (' + an[0].slice(1).split(',')[0] + ' caracteres)');
    const du = await Promise.all(all.map((p) => p.evaluate(() => { const m = M(), i = m.criador.salas.findIndex((q) => q.nome === 'DUCHA'), s = m.criador.salas[i], r = m.rooms[i], [c, x] = mkCanvas(r.w, VH); P.desloca = 1; x.translate(-r.x0, 0); r.T.draw(x, RNG(3), r, m); P.desloca = 0; return JSON.stringify([r.w, s.itens.length, s.itens.some((o) => o.t === 'box-16'), s.itens.find((o) => o.t === 'box-9').x, c.toDataURL()]); })));
    ok(du[0] === du[1] && /^\[1000,\d+,false,700/.test(du[0]), 'cômodo pronto aumentado e com peça tirada chega igual ao convidado: ' + du[0].slice(0, 24));
    const es = await Promise.all(all.map((p) => p.evaluate(() => { const s = M().criador.salas.find((q) => q.nome === 'SOBRADO'); return s.est + ' ' + s.itens.filter((o) => o.t === 'casa-bloco').map((o) => (o.est || 'a') + MAPA.figObj(o).c.toDataURL().length).join(' '); })));
    ok(es[0] === es[1] && /^c a\d+ b\d+ c\d+ d\d+$/.test(es[0]), 'cenário e estado de cada peça chegam iguais no convidado (' + es[0] + ')');
    const fu = await Promise.all(all.map((p) => p.evaluate(() => { const m = M(), s = m.criador.salas[0], l = s.itens.find((o) => o.t === 'lousa'); return JSON.stringify([m.criador.ceu, s.fd, m.vivos.map((v) => [v.it.t, v.x, v.y, v.w]), m.acima.map((e) => [e.o.t, e.x, e.y]), m.rooms[0].T.sai, S.bars.map((b) => [b.x, b.look, b.vz, b.livre]), MAPA.figObj(l).w]); })));
    ok(fu[0] === fu[1] && /cristo/.test(fu[0]) && /v-fogueira/.test(fu[0]), 'fundo, céu, saídas de zumbi, peças que se mexem e placas iguais nos dois (' + fu[0].length + ')');
    // o zumbi que vem do fundo: os dois veem o mesmo zumbi chegando pela mesma saída
    // no visual novo o zumbi só sai do vão se a saída está na tela e a mais de 40 pontos de quem joga (senão ele entra pela beira): os dois ficam do lado de uma
    for (const g of all) await g.evaluate(() => { const m = M(), p = S.player, b = S.bars.find((q) => !q.dir && (!m.rooms[q.room].req || S.opened[m.rooms[q.room].req])); if (!b) return; const r = m.rooms[b.room], d = b.x + 85 < r.x1 - 20 ? 85 : -85; window.__saida = setInterval(() => { p.x = b.x + d; p.y = p.gy = G0; }, 100); });
    const vem = await Promise.all(all.map((p) => p.evaluate(() => new Promise((f) => { const t = performance.now(), v = new Set(), g = () => { for (const z of S.zs) if (z.emerge > 0) v.add(z.id != null ? z.id : z.nid); v.size > 1 || performance.now() - t > 25000 ? f(v.size) : requestAnimationFrame(g); }; g(); }))));
    for (const g of all) await g.evaluate(() => clearInterval(window.__saida));
    ok(vem[0] > 0 && vem[1] > 0, 'zumbi chega andando do fundo na tela dos dois (' + vem.join(' e ') + ')');
    // convidado no terceiro piso: o anfitrião vê ele lá em cima
    await B.evaluate(() => { for (const d of M().doors) S.opened[d.id] = 1; const r = M().rooms[M().rooms.length - 1], p = S.player; window.__volta = [p.x, p.y]; p.x = r.x0 + 120; p.y = p.gy = 112; p.vy = 0; p.plat = null; });
    await A.evaluate(() => { for (const d of M().doors) S.opened[d.id] = 1; const r = M().rooms[M().rooms.length - 1], p = S.player; window.__volta = [p.x, p.y]; p.x = r.x0 + 250; p.y = p.gy = 200; p.vy = 0; p.plat = null; });
    await wait(1500);
    const pos = await A.evaluate(() => { const q = (S.bots || []).concat(S.mates || []).find((b) => b && b.x != null); return { par: q && [Math.round(q.x - M().rooms[M().rooms.length - 1].x0), Math.round(q.y)], eu: Math.round(S.player.y) }; });
    for (const [p, n] of [[A, 'anfitriao'], [B, 'convidado']]) await p.screenshot({ path: path.join(OUT, 'criador-andares-' + n + '.png') });
    ok(pos.par && Math.abs(pos.par[1] - 112) < 3 && pos.eu === 200, 'cada um num andar e um vê o outro no lugar certo ' + JSON.stringify(pos));
    // ---- v29.56
    const V = (fn, a) => Promise.all(all.map((p) => p.evaluate(fn, a)));
    const v0 = await V(() => { const m = M(); return JSON.stringify([m.chaves, (m.luzes || []).length, m.moveis.map((d) => [d.o.t, Math.round(d.x), d.y, d.emp, d.que]), m.criador.clima, m.criador.neblina, m.criador.ondas, S.fx && S.fx.kind, CONFIG.boss.final]); });
    ok(v0[0] === v0[1] && /pvida/.test(v0[0]) && /tempestade/.test(v0[0]), 'luzes, chaves, peças que se mexem, clima e zumbis do mapa iguais nos dois ' + v0[0].slice(0, 700));
    const fr = await V(() => JSON.stringify(M().frentes.map((e) => [e.o.t, Math.round(e.x), e.o.y, e.o.pf]))); ok(fr[0] === fr[1] && /arquivo.*garrafao|garrafao.*arquivo/.test(fr[0]), 'peças na frente do personagem iguais nos dois ' + fr[0]);
    const n63 = await V(() => { const m = M(), r = m.rooms[m.criador.salas.findIndex((q) => q.nome === 'VIDA')], F = (L) => L.map((e) => [e.o.t, Math.round(e.x), e.o.y, e.h, e.w, e.o.z || 0, e.o.vira || 0]); return JSON.stringify([m.lights.filter((l) => l.lz).map((l) => [l.lz, l.x, l.y, l.r, l.c, l.i, l.cheio]), m.criador.salas[r.i].esc, m.criador.salas[r.i].tom, F(m.meios), F(m.acima), m.vivos.filter((v) => /vent|v-fogo/.test(v.it.t)).map((v) => [v.it.t, v.it.y + MAPA.pe(v.it), v.it.vira || 0, v.it.nf || 0]), MAPA.figObj(m.criador.salas[r.i].itens.find((o) => o.t === 'poste')).h]); });
    ok(n63[0] === n63[1] && /refletor|"ang"/.test(n63[0]) && /"v-fogo",322/.test(n63[0]) && JSON.parse(n63[0])[3].length === 1 && JSON.parse(n63[0])[4].some((e) => e[0] === "quadro"), 'luzes novas, camadas, tamanho e fogo no chão iguais nos dois ' + n63[0].slice(0, 900));
    const tin = await V(async () => { while (!GRA.ok) await new Promise((r) => setTimeout(r, 50)); return JSON.stringify(M().criador.salas.find((q) => q.nome === 'VIDA').itens.filter((o) => /quadro-negro|casa-bloco|gr-bolha|viatura|blindado-pm|barraca-militar/.test(o.t)).map((o) => { const u = MAPA.figObj(o).c.toDataURL(); let h = 0; for (let i = 0; i < u.length; i++) h = (h * 31 + u.charCodeAt(i)) | 0; return [o.t, o.cor, o.c1, o.c2, h]; })); });
    ok(tin[0] === tin[1] && JSON.parse(tin[0]).length === 6 && /"#7a3df0","#ffd84a"/.test(tin[0]), 'cor trocada, grafite e peça nova iguais nos dois ' + tin[0]);
    const cor = await V(() => MAPA.VIDA.corDaVez('#ff0000', '#00ff00', 100)); ok(JSON.stringify(cor[0]) === JSON.stringify(cor[1]), 'mesma regra de cor nos dois');
    const la = await V(() => { delete S.opened[M().doors[M().doors.length - 1].id]; const m = M(), r = m.rooms.find((q) => q.name === 'VIDA') || m.rooms[m.rooms.length - 2]; window.__v = r.x0; const p = S.player; p.y = p.gy = 322; p.vy = 0; p.plat = null; p.x = r.x0 + 200; S.zs.length = 0; S.spawnLeft = 0; return r.x0; });
    await wait(500);
    const est = () => V(() => { const E = S.mz || {}; return JSON.stringify({ off: Object.keys(E.off || {}).filter((k) => E.off[k]), porta: S.opened[M().doors[M().doors.length - 1].id] || 0, P: (E.P || []).map((e) => [e.d.o.t, e.vivo ? 1 : 0, Math.round(e.x - window.__v), Math.round(e.y)]) }); });
    const aperta = async (p) => { await p.evaluate(() => { nearInteract(); const n = S.near; if (n && window.INSP && INSP.precisa(n)) INSP.abre(n); /* v29.59: 1º aperto só inspeciona */ S.input.actEdge = true; if (n) doInteract(n); }); await wait(700); };
    await aperta(B); let e1 = await est(); ok(e1[0] === e1[1] && JSON.parse(e1[0]).off.length === 1, 'convidado apaga a luz e o anfitrião vê apagada ' + e1[0]);
    for (const [p, n] of [[A, 'anfitriao'], [B, 'convidado']]) await p.screenshot({ path: path.join(OUT, 'criador-vida-apagada-' + n + '.png') });
    await aperta(A); e1 = await est(); ok(e1[0] === e1[1] && !JSON.parse(e1[0]).off.length, 'anfitrião acende de novo nos dois');
    await B.evaluate(() => { S.player.x = window.__v + 330; }); await wait(300); await aperta(B); e1 = await est(); ok(e1[0] === e1[1] && JSON.parse(e1[0]).porta, 'alavanca do convidado abre a porta trancada nos dois');
    for (const [p, quem, lado] of [[B, 'convidado', 1], [A, 'anfitrião', -1]]) {
      const antes = JSON.parse((await est())[0]).P[0][2];
      await p.evaluate(([l, x]) => { const p = S.player; p.x = window.__v + x - l * 90; p.y = p.gy = 322; p.face = l; window.__mv = setInterval(() => { S.input.move = l; }, 10); }, [lado, antes]);
      await wait(1500); await p.evaluate(() => { clearInterval(window.__mv); S.input.move = 0; }); await wait(900);
      const q = (await est()).map((t) => JSON.parse(t).P[0]); ok(Math.abs(q[0][2] - q[1][2]) <= 2 && q[0][3] === q[1][3] && (q[0][2] - antes) * lado > 15, quem + ' empurra o sofá e ele anda igual nos dois (' + antes + ' -> ' + q.map((o) => o[2]) + ')');
    }
    await B.evaluate(() => { const p = S.player; p.x = window.__v + 830; p.face = 1; MAPA.VIDA.chute(p); }); await wait(2500);
    e1 = (await est()).map((t) => JSON.parse(t).P[1]); await A.evaluate(() => { const e = S.mz.P[1]; S.player.x = e.x - 25; S.player.face = 1; MAPA.VIDA.chute(S.player); }); await wait(1500);
    const e2 = (await est()).map((t) => JSON.parse(t).P[1]); ok(!e2[0][1] && !e2[1][1], 'vaso apanha do convidado e do anfitrião e quebra nos dois ' + JSON.stringify([e1, e2]));
    await A.evaluate(() => { const e = S.mz.P[2]; explode(e.x, e.y - 10, 90, 300); }); await wait(900);
    const e3 = (await est()).map((t) => JSON.parse(t).P[2]); ok(!e3[0][1] && !e3[1][1], 'neon quebrado por explosão some nos dois');
    for (const [p, n] of [[A, 'anfitriao'], [B, 'convidado']]) await p.screenshot({ path: path.join(OUT, 'criador-vida-' + n + '.png') });
    for (const p of all) await p.evaluate(() => { const p = S.player; [p.x, p.y] = window.__volta; p.gy = p.y; p.plat = null; for (const d of M().doors) delete S.opened[d.id]; });
  }
  // ------------------------------------------------ chefes da história: o convidado vê, apanha e vence todos (noir/rede.js)
  const testaChefes = async () => {
  const dano = {}, CHEFES = flags.filter((f) => f.startsWith('--chefes=')).flatMap((f) => f.slice(9).split(','));
  if (await A.evaluate(() => !!(window.PONTE && PONTE.on && window.CHEFEON))) {
    for (const k of CHEFES.length ? CHEFES : ['adega', 'lava', 'quadra', 'copa', 'lapa', 'agente1', 'agente2', 'mecha']) {
      const nid = await A.evaluate((k) => {
        for (const z of S.zs) if (z.state !== 'dead') killZ(z, false, 'nuke');
        window.__tam = window.__tam || setInterval(() => { S.toSpawn = S.spawned + 5; S.bossLvl = 0; for (const p of S.players) { p.down = 0; } S.player.hp = S.player.maxHp; }, 100);
        window.__god = 0; S.round = 10; S.buyPhase.active = false; const m = M().inner; S.player.x = m[0] + 40; const z = VILOES.chama(k); if (!z) return 0; z.x = m[1] - 160; z.alto = 0; if (AGENTE.A) AGENTE.A.at.x = z.x; if (MECHA.A) MECHA.A.x = z.x; return z.nid || 0;
      }, k);
      ok(nid > 0, k + ': chefe entrou no anfitrião (nid ' + nid + ')'); if (!nid) continue;
      await B.evaluate(() => { const m = M().inner, p = S.player; p.x = m[1] - 230; p.y = p.gy = G0; p.vx = 0; window.__dano = 0; window.__god = 0; window.__vistos = {}; clearInterval(window.__ob); window.__ob = setInterval(() => { if (p.hp < p.maxHp) { window.__dano += p.maxHp - p.hp; p.hp = p.maxHp; } const A = AGENTE.A, G = MECHA.A, V = VILOES.V; if (V && V.st) __vistos['v:' + V.st] = 1; if (V && V.z.ex && V.z.ex.st) __vistos['e:' + V.z.ex.st] = 1; if (A) __vistos['a:' + A.st] = 1; if (G) __vistos['m:' + G.st] = 1; for (const o of GOLPES.lista) __vistos['g:' + (o.k || o.tipo)] = 1; for (const o of AGENTE.pj) __vistos['p:' + o.k] = 1; if (AGENTE.sat.length) __vistos['sat'] = 1; if (AGENTE.D) __vistos['drone'] = 1; }, 60); });
      await wait(9000);
      const v = await B.evaluate((nid) => { const z = S.zs.find((q) => q.nid === nid); return { boss: !!(S.boss && S.boss.nid === nid), bar: !$('bossBar').classList.contains('hidden'), nome: S.boss && S.boss.nome, x: z && Math.round(z.x), dano: Math.round(__dano), vistos: Object.keys(__vistos).join(' ') }; }, nid);
      const h = await A.evaluate(() => { const z = S.boss, b = S.bots[0]; return { x: z && Math.round(z.x), alvo: z && bossTgt(z) === b, bx: Math.round(b.x), rede: JSON.stringify(CHEFEON.estado() || 0).length }; });
      console.log('  ', k, JSON.stringify(v), JSON.stringify(h));
      ok(v.boss && v.bar, k + ': convidado vê o chefe e a barra');
      ok(Math.abs(v.x - h.x) < 90, k + ': chefe no mesmo lugar nos dois (' + v.x + ' e ' + h.x + ')');
      ok(h.alvo && Math.abs(h.x - h.bx) < 420, k + ': chefe foi atrás do convidado');
      ok(v.vistos.length > 3, k + ': golpes chegam no convidado'); dano[k] = v.dano;
      await B.screenshot({ path: `${OUT}/chefe-${k}-convidado.png` });
      if (k === 'lapa') await A.evaluate(() => { for (const b of VILOES.V.bat) hurtZ(b, 1e9, false, 'boom', 1); });
      // o convidado tira a vida: o golpe passa pela rede e o chefe cai nos dois
      const cai = async () => { for (let i = 0; i < 60; i++) { const r = await B.evaluate((nid) => { const z = S.zs.find((q) => q.nid === nid); if (!z || z.state === 'dead') return 1; hurtZ(z, z.maxHp * 0.12, false, 'gun', 1); return 0; }, nid); if (r) return true; await wait(300); } return false; };
      ok(await cai(), k + ': chefe cai com o dano do convidado'); await wait(2600);
      if (k === 'agente2') { await A.waitForFunction(() => !!AGENTE.premio && AGENTE.premio.st === 'aberta', null, { timeout: 9000 }).catch(() => 0); await wait(500); const r = await B.evaluate(() => { const c = AGENTE.premio; if (!c) return 'sem maleta'; S.player.x = c.x; const it = AGENTE.perto(S.player); if (!it) return 'longe'; AGENTE.usa(it, 'edge'); return S.player.ws.map((w) => w && w.id).join(); }); await wait(900); const st = await A.evaluate(() => AGENTE.premio && AGENTE.premio.st); ok(/ray/.test(r) && st === 'conta', 'maleta: o convidado pega a arma e ela apita nos dois (' + r + ', ' + st + ')'); await B.screenshot({ path: `${OUT}/chefe-maleta-convidado.png` }); await wait(3500); ok(await B.evaluate(() => !AGENTE.premio), 'maleta explode e some no convidado'); }
      if (k === 'mecha') { await B.waitForFunction(() => MECHA.A && MECHA.A.st === 'escolha', null, { timeout: 9000 }).catch(() => 0); await B.evaluate(() => { const G = MECHA.A; if (G) S.player.x = G.x + G.face * 36; }); await wait(700); const r = await B.evaluate(() => { const G = MECHA.A; if (!G) return 'sem robô'; const it = MECHA.perto(S.player); if (!it) return G.st; MECHA.usa(it, 'edge'); return 'usou'; }); await wait(1200); const st = await A.evaluate(() => MECHA.A && MECHA.A.st); ok(r === 'usou' && st === 'prog', 'robô: o convidado reprograma (' + r + ', ' + st + ')'); await B.screenshot({ path: `${OUT}/chefe-robo-convidado.png` }); await A.waitForFunction(() => MECHA.A && MECHA.A.olho === 1, null, { timeout: 12000 }).catch(() => 0); ok(await A.evaluate(() => !!MECHA.A && MECHA.A.olho === 1), 'robô vira aliado'); await A.evaluate(() => { MECHA.limpa(); }); }
      const f = await B.evaluate(() => ({ boss: !!(S.boss && S.boss.state !== 'dead'), bar: !$('bossBar').classList.contains('hidden') }));
      ok(!f.boss && !f.bar, k + ': a barra some no convidado quando ele cai');
      await A.evaluate(() => { VILOES.V = null; if (AGENTE.A) AGENTE.poe({ A: null, D: null, pj: [], sat: [], premio: null }); GOLPES.limpa(); S.boss = null; });
    }
    ok(Object.values(dano).filter((d) => d > 0).length >= Math.ceil(Object.keys(dano).length / 2), 'os chefes machucam o convidado ' + JSON.stringify(dano));
    await A.evaluate(() => { window.__god = 1; clearInterval(window.__tam); window.__tam = 0; VILOES.tipo = () => 'obs'; }); await B.evaluate(() => { clearInterval(window.__ob); window.__god = 1; });
    if (CHEFES.length || flags.includes('--so-chefes')) { console.log(bad ? bad + ' FALHAS' : 'TUDO OK'); await b.close(); process.exit(bad ? 1 : 0); }
  }
  };
  if (flags.includes('--so-chefes') || flags.some((f) => f.startsWith('--chefes='))) await testaChefes();
  // v29.65: a Adega da campanha é um mapa do criador: igual nos dois, mas valendo (moeda, XP e recorde)
  if (!CRIA && !OLD) {
    const m = await Promise.all(all.map((p) => p.evaluate(() => { const m = M(); return { q: JSON.stringify([m.id, m.name, m.w, m.criador && m.criador.salas.length, m.perks, m.buys.map((b) => [b.w, b.x, b.price]), m.box, S.boxRoom, m.mesa, m.doors.map((d) => d.price), m.stallSpots, S.stall && [S.stall.x, S.stall.room], m.plats.map((q) => [q.x1, q.x2, q.y]), m.spawns.map((q) => [q.x, q.y]), m.dynp.map((o) => [o.x, o.y]), S.period]), vale: !MAPA_ON }; })));
    ok(m[0].q === m[1].q && /^\["adega","ADEGA DO MARC.O",3\d\d\d,4,/.test(m[0].q), 'Adega nova igual nos dois: perks, armas, loja, geladeira, portas, andares e saídas');
    // v29.86: mesa de upgrade sorteada. Se um aparelho sortear outro lugar, vale o do anfitrião; quem evolui acende a mesa nos dois
    const mesa = () => Promise.all(all.map((p) => p.evaluate(() => JSON.stringify([M().mesa.x, M().mesa.room, M().box.x, S.boxRoom]))));
    const m0 = await mesa(), fixo = await A.evaluate(() => !!M().mesaFixo); // v30.02: nos mapas noir a mesa tem lugar marcado, não há sorteio para corrigir
    await B.evaluate(() => { M().mesa.x += 40; M().mesa.room = 0; M().box.x += 30; });
    await wait(1500);
    const m1 = await mesa(); ok(m0[0] === m0[1] && (fixo || m1[1] === m0[0]), 'mesa de upgrade e geladeira no mesmo lugar nos dois, e o anfitrião corrige quem sair do lugar ' + m0 + ' / ' + m1);
    await B.evaluate(() => { window.__m = [S.player.x, S.player.cash, S.player.ws.map((w) => w && Object.assign({}, w)), S.player.cur]; const p = S.player; p.cash = 20000; p.ws[0] = null; giveWeapon('rifle', 'blue', 0); p.cur = 0; p.x = papX() + 28; p.y = p.gy = M().mesa.y; p.plat = null; });
    await wait(700);
    await B.evaluate(() => { nearInteract(); if (S.near && INSP.precisa(S.near)) INSP.abre(S.near); doInteract(S.near, 'edge', 0); });
    await wait(500);
    const ev = await Promise.all(all.map((p) => p.evaluate(() => !!(S.pap && S.pap.until > S.t)))), rk = await A.evaluate(() => { const w = S.bots[0].ws[1]; return w.id + ' ' + w.rk; });
    await A.evaluate(() => { S.player.x = papX() + 110; }); await wait(400);
    for (const [p, n] of [[A, 'anfitriao'], [B, 'convidado']]) await p.screenshot({ path: path.join(OUT, 'mesa-' + n + '.png') });
    ok(ev[0] && ev[1] && rk === 'rifle purple', 'convidado evolui a arma na mesa, ela acende nos dois e o anfitrião vê a arma roxa ' + ev + ' ' + rk);
    await B.evaluate(() => { const p = S.player; [p.x, p.cash, p.ws, p.cur] = window.__m; });
    ok(m[0].vale && m[1].vale && calls.start_run === 2, 'partida na Adega nova conta para os dois (' + calls.start_run + ' partidas abertas no servidor)');
    // meio do andar mais largo do mapa
    for (const p of all) await p.evaluate(() => { window.__andar = () => { const q = M().plats.filter((q) => q.y < G0 - 30).sort((a, b) => b.x2 - b.x1 - a.x2 + a.x1)[0]; return [(q.x1 + q.x2) / 2, q.y]; }; });
    // convidado abre a porta do bar e o anfitrião vê aberta; cada um num andar
    await B.evaluate(() => { const d = M().doors.find((d) => !(window.PONTE && PONTE.semPorta(d))), p = S.player; p.cash = 5000; p.x = d.x - 26; });
    await wait(500);
    for (let i = 0; i < 2; i++) { await B.evaluate(() => { nearInteract(); const n = S.near; if (n && window.INSP && INSP.precisa(n)) INSP.abre(n); S.input.actEdge = true; if (n) doInteract(n); }); await wait(900); }
    const dr = await Promise.all(all.map((p) => p.evaluate(() => !!S.opened[M().doors.find((d) => !(window.PONTE && PONTE.semPorta(d))).id])));
    ok(dr[0] && dr[1], 'convidado compra a porta do bar e ela abre nos dois ' + dr);
    await B.evaluate(() => { const q = __andar(), p = S.player; p.x = q[0]; p.y = p.gy = q[1]; p.vy = 0; p.plat = null; });
    await A.evaluate(() => { const p = S.player; p.x = __andar()[0] - 140; });
    await wait(1500);
    const an = await A.evaluate(() => { const b = S.bots[0], q = __andar(); return [Math.round(b.x - q[0]), Math.round(b.y - q[1])]; });
    for (const [p, n] of [[A, 'anfitriao'], [B, 'convidado']]) await p.screenshot({ path: path.join(OUT, 'adega-' + n + '.png') });
    ok(Math.abs(an[0]) < 6 && Math.abs(an[1]) < 3, 'anfitrião vê o convidado no andar de cima do bar ' + an);
    for (const p of all) await p.evaluate(() => { const p = S.player; p.x = M().start[0]; p.y = p.gy = G0; p.plat = null; });
    // v30.18: rádio e mapa. Cada um marca um lugar no mapa e o outro recebe; a partida segue com o rádio aberto; quem cai sai do rádio
    for (const p of all) await p.evaluate(() => { window.__vida = setInterval(() => { if (S.player && !window.__cai) S.player.hp = S.player.maxHp; }, 50); });
    for (const [p, outro, n, tipo] of [[B, A, 'convidado', 'box'], [A, B, 'anfitriao', 'mesa']]) {
      const t0 = await outro.evaluate(() => S.t);
      const m = await p.evaluate((k) => { UI.phoneOpen('mapa'); const L = RADINHO.lista(); document.querySelector('#rdTipos [data-t="' + k + '"]').click(); document.getElementById('rdMarca').click(); return { b: document.getElementById('rdMarca').textContent, x: Math.round(RADINHO.minha.x), n: RADINHO.minha.n, amigo: L.some((o) => o.k === 'amigo'), v: document.getElementById('rdVida').textContent }; }, tipo);
      await wait(1200); await outro.evaluate(() => { UI.phoneOpen('mapa'); document.querySelector('#rdTipos [data-t="dele"]').click(); }); await wait(900);
      const o = await outro.evaluate(() => Object.values(RADINHO.deles).map((d) => ({ x: d.x, n: d.n, quem: d.quem }))), t1 = await outro.evaluate(() => S.t);
      for (const [q, l] of [[p, 'marca'], [outro, 've']]) await q.screenshot({ path: path.join(OUT, 'mapa-' + n + '-' + l + '.png') });
      ok(o.length === 1 && o[0].x === m.x && o[0].n === m.n && m.amigo && /TIRAR/.test(m.b), 'mapa: o ' + n + ' marca ' + m.n + ' e o outro vê no mapa dele ' + JSON.stringify(o));
      ok(t1 > t0 && /CONTINUA/.test(m.v), 'com o rádio aberto a partida continua'); await outro.evaluate(() => UI.phoneClose()); await p.evaluate(() => UI.phoneClose()); await wait(300);
      if (n === 'anfitriao') await outro.screenshot({ path: path.join(OUT, 'mapa-seta-na-partida.png') });
      await p.evaluate(() => { const g = RADINHO.minha; S.player.x = g.x; S.player.y = S.player.gy = g.y; }); await wait(900); ok(await outro.evaluate(() => !Object.keys(RADINHO.deles).length), 'chegou no lugar: a marca some para os dois');
    }
    await B.evaluate(() => { RADINHO.rede([1e9, 5, 'x'], 0); RADINHO.rede(['a', 5, 'x'], 0); RADINHO.rede('lixo', 0); }); ok(await B.evaluate(() => !Object.keys(RADINHO.deles).length), 'marca com número errado vinda da rede é ignorada');
    await B.evaluate(() => { UI.phoneOpen('mis'); window.__cai = 1; window.__god = 0; S.player.iT = 0; S.player.revive = 0; S.secondUsed = true; S.player.armor = 0; hurtPlayer(9999); window.__god = 1; }); await wait(900); const cai = await B.evaluate(() => [S.player.down > 0, RADINHO.aberto(), S.mode, S.player.hp, !!S.player.dead]); ok(cai[0] && !cai[1], 'caiu com o rádio aberto: ele fecha sozinho ' + cai);
    await A.evaluate(() => { S.bots[0].down = 0; }); await B.evaluate(() => { S.player.down = 0; S.player.hp = S.player.maxHp; }); for (const p of all) await p.evaluate(() => { clearInterval(window.__vida); const p = S.player; p.x = M().start[0]; p.y = p.gy = G0; p.plat = null; });
    if (flags.includes('--so-mapa')) { console.log(bad ? bad + ' FALHAS' : 'TUDO OK'); await b.close(); process.exit(bad ? 1 : 0); }
  }
  // v29.45: skin de arma de cada um chega no outro (mensagem "wsk") e o parceiro é desenhado com a dele
  await A.evaluate(() => { SAVE.d.wsk = (SAVE.d.wsk || []).concat('wsk_rifle_pente-duplo'); SAVE.d.weq.rifle = 'pente-duplo'; ARM.aplicar(); });
  await wait(2500);
  const wk = await B.evaluate(() => ({ net: JSON.stringify(ARM.net[0] || null), minha: GUNS.rifle.skin }));
  ok(/pente-duplo/.test(wk.net) && wk.minha !== 'pente-duplo', 'skin de arma do anfitrião chegou no convidado (' + wk.net + ', a do convidado segue ' + wk.minha + ')');

  // v30.03: as skins que servem em todas as armas chegam no outro nas 40 armas de uma vez, e ele pinta a arma do parceiro com a dele
  if (!OLD && await A.evaluate(() => !!ARM.pele)) {
    await A.evaluate(() => { window.__weq = JSON.stringify(SAVE.d.weq); ARM.pele.armas().forEach((a, i) => { const s = ARM.pele.lista[i * 7 % ARM.pele.lista.length].id; SAVE.d.wsk.push(ARM.item(a, s)); SAVE.d.weq[a] = s; }); ARM.aplicar(); });
    await wait(2500);
    const g = await B.evaluate(() => { const n = ARM.net[0] || {}, L = ARM.pele.armas(); return { n: L.length, ok: L.filter((a, i) => { const s = ARM.pele.lista[i * 7 % ARM.pele.lista.length].id, o = window.PINTURA && window.PONTE && PONTE.pronto ? PINTURA.pintada(a, PINTURA.skinDe({ remote: 1, slot: 0 }, a)) !== PONTE.G.ARMA[a] : 1; return n[a] === s && o && ARM.gunFor(a, s).skin === s; }).length, eu: L.filter((a) => ARM.eq(a) !== 'padrao').length }; });
    ok(g.n === 40 && g.ok === 40 && !g.eu, 'convidado vê a skin do anfitrião nas 40 armas e as dele não mudam ' + JSON.stringify(g));
    // v30.09: a animada se mexe na mão do parceiro, na tela do outro (B só tem armas no padrão, então toda troca de quadro é da arma de A)
    await A.evaluate(() => { for (const a of ARM.pele.armas()) { SAVE.d.wsk.push(ARM.item(a, 'dragao')); SAVE.d.weq[a] = 'dragao'; } ARM.aplicar(); }); await wait(2500);
    const v = await B.evaluate(async () => { if (!window.PONTE || !PONTE.pronto || !PONTE.G.B.sobeDado) return null; const G = PONTE.G.B, o = G.sobeDado; let k = 0; G.sobeDado = (...x) => { k++; return o(...x); }; S.player.x = S.bots[0].x + 60; await new Promise((r) => setTimeout(r, 4000)); G.sobeDado = o; return k; });
    ok(v === null || v > 2, 'skin animada do anfitrião se mexe na tela do convidado (' + v + ' trocas em 4 s)');
    // v30.23: PAPEL DE PRESENTE com a marca única da conta vale nas 40 armas, e o ROJÃO comprado na loja aparece embrulhado na mão do outro
    if (await A.evaluate(() => !!window.NATAL)) {
      const c = await A.evaluate(() => { window.__arm = [S.player.ws.slice(), S.player.cur, S.player.cash]; SAVE.d.wsk = ['wsk_todas_presente']; for (const a of ARM.pele.armas()) SAVE.d.weq[a] = 'presente'; ARM.aplicar(); S.player.cash = 6000; const it = shopItems('special').find((x) => x.id === 'rojao'); return [it && shopBuy(it), S.player.cash, WEAP[S.player.ws[S.player.cur].id].name]; }); await wait(2500);
      const n = await B.evaluate(() => { const n = ARM.net[0] || {}, b = S.bots[0]; return [ARM.pele.armas().filter((a) => n[a] === 'presente' && PINTURA.pintada(a, 'presente') !== PONTE.G.ARMA[a]).length, (b.ws[b.cur] || {}).id]; });
      ok(c[0] && c[1] === 0 && n[0] === 40 && n[1] === 'rojao', 'presente de Natal e ROJÃO da loja: o convidado vê nas mãos do anfitrião ' + c + ' / ' + n);
      await B.evaluate(() => { S.player.x = S.bots[0].x + 70; }); await wait(500); await B.screenshot({ path: path.join(OUT, 'natal-convidado.png') }); await A.evaluate(() => { [S.player.ws, S.player.cur, S.player.cash] = window.__arm; });
    }
    await A.evaluate(() => { SAVE.d.weq = JSON.parse(window.__weq); ARM.aplicar(); }); await wait(1500);
  }

  // v29.94: ARMÁRIO na pausa, no meio da partida: o jogo segue, a skin troca nos dois e ESC volta para a pausa
  if (!OLD) {
    const bon = await Promise.all(all.map((p) => p.evaluate(() => JSON.stringify([S.bots[0].lk.sig.length > 10, S.bots[0].lk.E.chest || S.bots[0].lk.E.torso]))));
    // acessório da conta no corpo novo: cada um vê o do outro (só no visual noir)
    for (const [n, p, id] of [['anfitrião vê o violão do convidado', A, 'pp_violao_roda'], ['convidado vê a mochila do anfitrião', B, 'mochila_tatica']]) { const r = await p.evaluate(() => { if (!window.ROUPEIRO || !window.ATELIE || !ATELIE.lig()) return null; const b = [...(S.bots || []), ...(S.mates || [])].find((q) => q.noVisual); return b ? { ac: b.noVisual.ac, n: ROUPEIRO.pedacos(b.noVisual).filter((q) => q.p).length } : { ac: [], n: 0 }; }); if (r) ok(r.ac.includes(id) && r.n > 0, n + ' ' + JSON.stringify(r)); }
    // v30.04: roupa nova e física. Cada um vê a roupa do outro, e o que balança tem estado próprio e se mexe quando o outro anda
    for (const [n, p, outro, quer] of [['anfitrião', A, B, ['nv-mosqueteiro', 'nv-correntes', 'nv-fogo']], ['convidado', B, A, ['nv-bobo', 'nv-kilt', 'nv-asas']]]) {
      await outro.evaluate(() => { S.input.move = 1; window.__anda = setInterval(() => { S.input.move = Math.sin(performance.now() / 500) > 0 ? 1 : -1; }, 30); });
      const r = await p.evaluate(async () => { if (!window.BALANCO || !ATELIE.lig()) return null; const b = [...(S.bots || []), ...(S.mates || [])].find((q) => q.noVisual); if (!b) return { ap: [] }; const v = b.noVisual; let max = 0, n = 0; for (let i = 0; i < 40; i++) { const st = BALANCO.pessoa(b); n = st.L.size; for (const o of st.L.values()) max = Math.max(max, Math.abs(o.a || 0), ...(o.n || []).map((e) => Math.abs(e.a))); await new Promise((r) => setTimeout(r, 40)); } return { ap: [v.chapeu, v.calca, v.pe], n, max: +max.toFixed(3) }; });
      await outro.evaluate(() => { clearInterval(window.__anda); S.input.move = 0; });
      if (r) ok(quer.every((q, i) => r.ap[i] === q || /^st-teste/.test(r.ap[i])) && r.n >= 3 && r.max > .02 && r.max < 1.6, n + ' vê a roupa nova do outro, com o que é solto balançando ' + JSON.stringify(r));
    }
    console.log('bonecos', bon.join(' | '));
    for (const [p, n, slot, outro] of [[A, 'anfitriao', 0, B], [B, 'convidado', 1, A]]) {
      await p.evaluate(() => { SAVE.d.wsk = (SAVE.d.wsk || []).concat('wsk_pistol_' + ARM.skins('pistol')[1].id, 'wsk_pistol_' + ARM.skins('pistol')[2].id); S.player.hp = S.player.maxHp; });
      await p.evaluate(() => $('pauseBtn').onclick());
      await wait(200);
      await p.screenshot({ path: path.join(OUT, 'pausa-' + n + '.png') });
      await p.click('#bArmP');
      await wait(400);
      const t0 = await p.evaluate(() => S.t);
      const sk = await p.evaluate((i) => { ARM.ui.cls = 'pistolas'; ARM.ui.arma = 'pistol'; ARM.ui.skin = ARM.skins('pistol')[i].id; ARM.repinta(); document.querySelector('#armScr .arGo').click(); return ARM.eq('pistol'); }, slot + 1);
      await wait(1500);
      await p.screenshot({ path: path.join(OUT, 'armario-' + n + '.png') });
      const e = await p.evaluate(() => ({ on: ARM.ui.on, t: S.t, sub: document.querySelector('#armScr .arSub').textContent, acc: getComputedStyle(document.querySelector('#armScr .arSeg[data-k="2"]')).display, minha: GUNS.pistol.skin }));
      const la = await outro.evaluate((s) => (ARM.net[s] || {}).pistol, slot);
      ok(e.on && e.minha === sk && la === sk, n + ' troca a skin no meio da partida e o outro recebe (' + sk + ' / ' + la + ')');
      ok(e.t > t0 + 1 && /VIDA \d+/.test(e.sub) && e.acc === 'none', 'a partida não para, a vida aparece no armário e ACESSÓRIOS não aparece (' + e.sub + ')');
      await p.keyboard.press('KeyM');
      await p.keyboard.press('Escape');
      const v = await p.evaluate(() => [ARM.ui.on, S.mode, !$('pause').classList.contains('hidden'), $('phone').classList.contains('hidden')].join());
      await p.keyboard.press('Escape');
      ok(v === '0,pause,true,true' && await p.evaluate(() => S.mode === 'play' && $('pause').classList.contains('hidden')), 'ESC volta do armário para a pausa e da pausa para o jogo (' + v + ')');
    }
    await A.evaluate(() => { S.player.cur = 1; S.player.x = S.bots[0].x + 60; });
    await wait(700);
    for (const [p, n] of [[A, 'anfitriao'], [B, 'convidado']]) await p.screenshot({ path: path.join(OUT, 'skin-partida-' + n + '.png') });
  }
  if (flags.includes('--so-sala')) {
    // segunda partida na mesma sala, com o convidado ainda no PERSONAGEM quando ela começa
    await A.evaluate(() => UI.over(false));
    await wait(2500);
    for (const p of all) await p.evaluate(() => { if (S.mode !== 'menu') ONL.backToLobby(); });
    await wait(300);
    for (const [p, n] of [[A, 'anfitrião'], [B, 'convidado']]) ok(await p.evaluate(() => S.mode === 'menu' && !$('lobbyScr').classList.contains('hidden') && getComputedStyle(document.getElementById('nh')).display === 'none'), n + ' volta para a sala sem o HUD da partida por cima');
    await A.waitForFunction(() => ONL.st.L.state === 'open' && ONL.st.L.members.length === 2, null, { timeout: 10000 });
    await B.waitForFunction(() => ONL.st.L.state === 'open', null, { timeout: 10000 });
    // ITENS RECEBIDOS do fim de partida: passa com Enter, como o jogador
    for (const p of all) for (let i = 0; i < 12 && await p.evaluate(() => { const e = document.getElementById('lootFx'); return !!e && e.getClientRects().length > 0; }); i++) { await p.keyboard.press('Enter'); await wait(250); }
    await B.click('#lbPers');
    await wait(500);
    await veste(B, 7, 'jaqueta_jeans', 2);
    // v30.52: o convidado põe um traje em TRAJES, o anfitrião vê na sala; tirou, volta a roupa
    {
      const abre = (t) => B.evaluate((t) => [...document.querySelectorAll('#vstScr .vsSlot')].find((q) => q.querySelector('.lb').textContent === t).click(), t), peca = (n) => B.evaluate((n) => [...document.querySelectorAll('#vstScr .vsItem')].find((q) => q.querySelector('.nm').textContent === n).click(), n);
      await B.evaluate(() => { if (!SAVE.d.inv.includes('at_fantasia_dino')) SAVE.d.inv.push('at_fantasia_dino'); });
      await abre('TRAJES'); await peca(await B.evaluate(() => LOOK.ITEMS.at_fantasia_dino.name)); await pronto(B); await wait(900);
      const v1 = JSON.parse(await visto(A, 1))[1]; await A.screenshot({ path: path.join(OUT, 'traje-sala-anfitriao.png') });
      await B.click('#lbPers'); await wait(900); await abre('TRAJES'); await peca('Nada'); await pronto(B); await wait(900);
      const v2 = JSON.parse(await visto(A, 1))[1]; ok(v1 === 'at_fantasia_dino' && v2 === 'jaqueta_jeans', 'anfitrião vê o traje do convidado, e a roupa de volta quando ele tira (' + v1 + ', ' + v2 + ')');
      await B.click('#lbPers'); await wait(500);
    }
    await B.evaluate(() => { if (LOOK.ITEMS.nv_chapeu_natal) { if (!SAVE.d.inv.includes('nv_chapeu_natal')) SAVE.d.inv.push('nv_chapeu_natal'); VST.ui.eq.head = 'nv_chapeu_natal'; } });
    lobbies[await A.evaluate(() => ONL.st.id)].members.forEach((m) => m.ready = true); // força o caso raro: começou com ele no vestiário
    await A.waitForFunction(() => !$('lbGo').disabled, null, { timeout: 5000 });
    await A.evaluate(() => { const iv = setInterval(() => { const q = document.querySelector('#hiHq .hqSkip'); if (q) { q.click(); clearInterval(iv); } }, 100); setTimeout(() => clearInterval(iv), 15000); });
    await A.click('#lbGo');
    for (const p of all) await p.waitForFunction(() => S.mode === 'play', null, { timeout: 30000 });
    await wait(2500);
    const q = await A.evaluate(() => { const b = S.bots[0]; return [b.lk.sig]; });
    const meu = await B.evaluate(() => { const e = LOOK.eqItems(SAVE.d.eq, SAVE.d.look, SAVE.d.tint); return JSON.stringify([LOOK.rigLook(SAVE.d.look), e]); });
    ok(await B.evaluate(() => !VST.ui.on && SAVE.d.eq.chest === 'jaqueta_jeans') && /jaqueta_jeans/.test(q[0]) && q[0] === meu, 'partida começou com o convidado no PERSONAGEM: guarda, entra, e o anfitrião vê a roupa nova na 2ª partida');
    const go = await A.evaluate(() => LOOK.ITEMS.nv_chapeu_natal && window.ROUPEIRO ? (S.bots[0].noVisual || {}).chapeu : 'nv-natal'); ok(go === 'nv-natal', 'v30.23: anfitrião vê o Gorro de Natal do convidado (' + go + ')');
    await A.evaluate(() => { S.player.x = S.bots[0].x + 50; });
    await wait(1200);
    for (const [p, n] of [[A, 'anfitriao'], [B, 'convidado']]) await p.screenshot({ path: path.join(OUT, 'segunda-partida-' + n + '.png') });
    for (const p of all) ok(p.novos === 0, 'sem erro de página novo');
    console.log(bad ? bad + ' FALHAS' : 'TUDO OK'); await b.close(); process.exit(bad ? 1 : 0);
  }
  // v29.68: arma nova e skin do estúdio publicadas no meio da partida. O anfitrião usa; o convidado, que não conhece, busca e vê
  {
    const pub = await A.evaluate(() => {
      // v29.74: a espingarda anima ao atirar e a skin da AK anima sempre (quadros = o desenho com uma linha apagada que desce)
      const viva = (a, modo) => Object.assign({}, a, { anim: { ms: 90, modo, t: [1, 1, 1, 1], q: [1, 2, 3].map((k) => a.px.map((r, y) => y % 4 === k ? '.'.repeat(a.w) : '=')) } });
      const X = (n) => AEST.EXTRAS.find((e) => e.nome === n), F = (id, n, x) => ({ id, nome: n, status: 'publicado', def: Object.assign({ loja: 1, geladeira: 1, arte: viva(X(x).arte, 'tiro') }, ARM.NOVA.fichaDe(X(x).modelo)) });
      return { a: [F('nqaespinga', 'ESPINGARDA QA', 'ESPINGARDA DE CANO'), F('nqataco', 'TACO QA', 'TACO COM PREGOS')], s: { id: 'wsk_rifle_e-qa-livre', arma: 'rifle', skin: 'e-qa-livre', n: 'QA LIVRE', r: 1, preco: 600, status: 'publicado', receita: { arte: viva(X('RIFLE DE CAÇA').arte, 'sempre') } } };
    });
    ARMAS.push(...pub.a); SKINS.push(pub.s);
    await wait(10500); // o aparelho só busca o catálogo de novo a cada 10 s
    ok(await B.evaluate(() => !WEAP.nqaespinga), 'convidado ainda não conhece a arma nova');
    await A.evaluate(async () => { await ARM.NOVA.baixa(); S.player.ws[0] = null; giveWeapon('nqaespinga', 'purple', 0); S.player.cur = 0; const p = S.player; p.face = 1; p.aim = 0; SAVE.d.wsk.push('wsk_rifle_e-qa-livre'); SAVE.d.weq.rifle = 'e-qa-livre'; ARM.aplicar(); });
    await wait(3000);
    const v = await B.evaluate(() => { const b = S.bots[0], w = b.ws[b.cur]; return { id: w && w.id, img: !!(GUNS.nqaespinga && GUNS.nqaespinga.img.width), loja: Object.keys(WEAP).filter((k) => WEAP[k].estudio).join() }; });
    ok(v.id === 'nqaespinga' && v.img, 'convidado vê a arma nova na mão do anfitrião ' + JSON.stringify(v));
    // zumbi colado vira coronhada e tapa o print: vão para longe
    const longe = () => A.evaluate(() => { for (const z of S.zs) z.x = S.player.x + 700; });
    await B.evaluate(() => { S.player.x = S.bots[0].x - 60; });
    await longe(); await wait(500);
    for (const [p, n] of [[A, 'anfitriao'], [B, 'convidado']]) await p.screenshot({ path: path.join(OUT, 'arma-nova-' + n + '.png') });
    // tiro do anfitrião com ela: o convidado vê o clarão da arma certa
    await B.evaluate(() => { window.__mf = []; const m0 = muzzleFlash; muzzleFlash = function (id) { __mf.push(id); return m0.apply(this, arguments); };
      const im = ARM.gunFor('nqaespinga', 'padrao').img, d0 = CanvasRenderingContext2D.prototype.drawImage; window.__qd = [];
      CanvasRenderingContext2D.prototype.drawImage = function (a) { if (a === im) __qd.push(im.__an.i); return d0.apply(this, arguments); }; });
    await wait(300);
    const antes = await B.evaluate(() => [...new Set(__qd.splice(0))]);
    await A.evaluate(() => { const p = S.player; p.ws[0].mag = 6; p.relT = 0; p.swapT = 0; p.fireT = 0; fire(p); });
    await wait(120); await B.screenshot({ path: path.join(OUT, 'arma-nova-tiro-convidado.png') });
    await wait(600);
    ok(await B.evaluate(() => __mf.includes('nqaespinga')), 'tiro da arma nova aparece no convidado');
    const dep = await B.evaluate(() => [...new Set(__qd)]);
    ok(await B.evaluate(() => !!(window.PONTE && PONTE.on)) || antes.join() === '0' && dep.length === 4, 'arma que anima ao atirar: na tela do convidado fica parada (' + antes + ') e anda quando o anfitrião atira (' + dep + ')');
    // skin de desenho livre do parceiro (o parceiro repete as skins a cada 8 s)
    await wait(9000);
    const sk = await B.evaluate(() => ({ net: ARM.net[0] && ARM.net[0].rifle, w: ARM.gunFor('rifle', 'e-qa-livre').img.width, eu: GUNS.rifle.skin }));
    ok(sk.net === 'e-qa-livre' && sk.w === 43 && sk.eu !== 'e-qa-livre', 'skin feita no estúdio aparece no parceiro ' + JSON.stringify(sk));
    const nq = await B.evaluate(async () => { const im = ARM.gunFor('rifle', 'e-qa-livre').img, v = new Set(); for (let i = 0; i < 12; i++) { v.add(im.__an.i); await new Promise((r) => setTimeout(r, 70)); } return v.size; });
    ok(nq === 4, 'skin animada do parceiro anda na tela do convidado (' + nq + ' quadros)');
    // largar no chão e o convidado pegar
    await A.evaluate(() => { const p = S.player; spawnItem('nqaespinga', 'purple', p.x + 20, p.y - 20, { mag: 5, res: 30 }); });
    await wait(1500);
    const ch = await B.evaluate(() => (S.items || []).filter((i) => i.id === 'nqaespinga').length);
    ok(ch === 1, 'arma nova largada no chão aparece no convidado (' + ch + ')');
    await B.evaluate(() => { const i = S.items.find((q) => q.id === 'nqaespinga'); S.player.x = i.x; takeItem(i); });
    await wait(1500);
    ok(await B.evaluate(() => S.player.ws.some((w) => w && w.id === 'nqaespinga')) && await A.evaluate(() => S.bots[0].ws.some((w) => w && w.id === 'nqaespinga')), 'convidado pega a arma nova do chão e o anfitrião vê');
    // arma branca nova
    await B.evaluate(() => { const p = S.player; p.melee = 'nqataco'; p.cur = 2; });
    await wait(900);
    ok(await A.evaluate(() => S.bots[0].melee === 'nqataco'), 'arma branca nova do convidado aparece no anfitrião');
    await longe(); await wait(400);
    await B.evaluate(() => { melee(); });
    await wait(170);
    for (const [p, n] of [[A, 'anfitriao'], [B, 'convidado']]) await p.screenshot({ path: path.join(OUT, 'branca-nova-' + n + '.png') });
    await wait(600);
    for (const p of all) await p.evaluate(() => { const p = S.player; p.melee = 'soco'; giveWeapon('rifle', 'blue', 0); p.cur = 0; });
    await wait(400);
    // mira do mouse (v29.88): é de cada tela, mas tem que acender no zumbi também no convidado, onde ele vem pela rede
    await A.evaluate(() => { const p = S.player; spawnZombie({ x: p.x + 150, y: p.y, b: null }, 'in', 'ze'); });
    await wait(900);
    for (const [p, n] of [[A, 'anfitrião'], [B, 'convidado']]) {
      const mi = await p.evaluate(async () => {
        const z = S.zs.find((q) => q.state !== 'dead' && !(q.emerge > 0)), o = S.input.touch, r = []; if (!z) return 'sem zumbi';
        S.input.touch = false;
        for (const dy of [14, 400]) { for (let i = 0; i < 6; i++) { S.input.mx = z.x - S.cam.x; S.input.my = z.y - dy; await new Promise((k) => requestAnimationFrame(k)); } r.push(MIRA.estado()); }
        S.input.touch = o; return r.join(' ');
      });
      ok(/^alvo\w* normal\w*$/.test(mi), n + ': mira acende em cima do zumbi e apaga fora dele (' + mi + ')');
    }
    for (const p of all) await p.evaluate(() => { for (const z of S.zs) if (!z.boss) z.hp = Math.min(z.hp, 1); });
    if (flags.includes('--so-armas')) { console.log(bad ? bad + ' FALHAS' : 'TUDO OK'); await b.close(); process.exit(bad ? 1 : 0); }
  }
  // v29.69: VAI FALAR COM DEUS com o desenho novo na mão do anfitrião aparece igual na tela do convidado
  await A.evaluate(() => { const p = S.player; window.__ws0 = p.ws[0]; window.__cur0 = p.cur; p.ws[0] = { id: 'deus', rk: 'blue', mag: 750, res: 0 }; p.cur = 0; });
  await B.evaluate(() => { const b = S.bots[0]; S.player.x = b.x + 90; S.player.face = -1; });
  await wait(1500);
  const dz = await Promise.all(all.map((p, i) => p.evaluate((i) => { const q = i ? S.bots[0] : S.player, w = curW(q), g = GUNS[w.id]; return [w.id, g.w, g.h, g.img.toDataURL().length].join(' '); }, i)));
  ok(dz[0] === dz[1] && /^deus 66 20 /.test(dz[0]), 'VAI FALAR COM DEUS do anfitrião aparece com o desenho novo no convidado (' + dz.join(' / ') + ')');
  for (const [p, n] of [[A, 'anfitriao'], [B, 'convidado']]) await p.screenshot({ path: path.join(OUT, 'deus-' + n + '.png') });
  // v29.73: armas novas, GLOCK redesenhada e fuzil com a cor da AK na mão do anfitrião aparecem iguais na tela do convidado, atirando
  for (const id of ['fal', 'g3', 'ia2', 'galil', 'akcurta', 'caca', 'mosquetao', 'papo', 'dragunov', 'glock', 'm4']) {
    await A.evaluate((id) => { const p = S.player; p.ws[0] = { id, rk: 'blue', mag: WEAP[id].mag, res: 50 }; p.cur = 0; S.input.fire = true; }, id);
    await wait(900);
    const v = await Promise.all(all.map((p, i) => p.evaluate((i) => { const q = i ? S.bots[0] : S.player, w = curW(q), g = GUNS[w.id]; return [w.id, g.w, g.h, ARM.corta(w.id + '.padrao').toDataURL().length].join(' '); }, i)));
    ok(v[0] === v[1] && v[0].startsWith(id + ' '), id + ' do anfitrião aparece igual no convidado (' + v.join(' / ') + ')');
    if (id === 'fal' || id === 'dragunov') await B.screenshot({ path: path.join(OUT, 'nova-' + id + '-convidado.png') });
    await A.evaluate(() => { S.input.fire = false; });
  }
  // o convidado atira com arma nova e o dano chega no anfitrião
  await A.waitForFunction(() => S.zs.some((z) => z.nid && z.state === 'in' && !z.boss && !(z.emerge > 0)), null, { timeout: 40000 });
  const zi = await A.evaluate(() => { const b = S.bots[0], z = S.zs.find((z) => z.nid && z.state === 'in' && !z.boss && !(z.emerge > 0)); window.__z = z; window.__zh = z.hp; z.hp = 9e4; z.x = b.x + 80; z.y = z.gy = b.y; z.plat = null; return [z.nid, z.hp]; });
  await B.evaluate(() => { const p = S.player; window.__wb = p.ws[0]; window.__cb = p.cur; p.ws[0] = { id: 'dragunov', rk: 'blue', mag: 10, res: 50 }; p.cur = 0; });
  await wait(500);
  await B.evaluate((n) => { const p = S.player; window.__ti = setInterval(() => { const z = S.zs.find((q) => q.nid === n); if (z) { p.face = z.x > p.x ? 1 : -1; p.aim = Math.atan2(z.y - 26 - (p.y - 30), Math.abs(z.x - p.x)); } S.input.fire = true; }, 16); }, zi[0]);
  await wait(2500);
  const zd = await A.evaluate(() => { const z = window.__z, r = [curW(S.bots[0]).id, z.hp]; z.hp = Math.min(z.hp, window.__zh); return r; });
  await B.evaluate(() => { clearInterval(window.__ti); S.input.fire = false; S.player.ws[0] = window.__wb; S.player.cur = window.__cb; });
  ok(zd[0] === 'dragunov' && zd[1] < zi[1], 'tiro da DRAGUNOV do convidado tira vida do zumbi no anfitrião (' + zi[1] + ' -> ' + zd.join(' ') + ')');
  await A.evaluate(() => { const p = S.player; p.ws[0] = window.__ws0; p.cur = window.__cur0; });
  await wait(600);

  // ------------------------------------------------ --stress: os dois jogam sozinhos (andam, atiram, chutam, esquivam) e conta quadros desenhados por segundo
  if (flags.includes('--stress')) {
    const secs = +(process.env.SECS || 90);
    for (const p of all) await p.evaluate(() => {
      window.__fr = 0; window.__errs = [];
      const r0 = render; render = function () { window.__fr++; return r0.apply(this, arguments); };
      const ce = console.error; console.error = function () { window.__errs.push([...arguments].map(String).join(' ').slice(0, 300) + ' ' + (arguments[1] && arguments[1].stack ? arguments[1].stack.split('\n').slice(0, 3).join(' | ') : '')); return ce.apply(this, arguments); };
      window.__god = 0; S.player.maxHp = S.player.hp = 99999;
      window.__bot = setInterval(() => {
        const p = S.player, I = S.input; if (!p || p.dead) return;
        const z = S.zs.filter((q) => q.state !== 'dead' && q.state !== 'out').sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
        I.fire = false; I.move = 0;
        if (!z) { I.move = Math.sin(performance.now() / 2000); return; }
        const d = z.x - p.x; p.face = Math.sign(d) || 1;
        p.aim = I.aimAng = Math.atan2(z.y - z.h * 0.6 - (p.y - 40), d);
        if (Math.abs(d) < 40 && Math.random() < 0.2) I.kick = true;
        else if (Math.abs(d) < 60 && Math.random() < 0.05) I.dodge = true;
        else if (Math.abs(d) > 300) I.move = Math.sign(d) * 0.8;
        else I.fire = true;
        const w = curW(); if (w && w.mag <= 1) { w.mag = 30; w.res = 300; }
        if (S.buyPhase.active) skipPause();
      }, 60);
    });
    await A.evaluate(() => { startRound(11); S.spawnT = 0; });
    const hist = [[], []];
    for (let i = 0; i < secs; i++) {
      await wait(1000);
      const f = await Promise.all(all.map((p) => p.evaluate(() => { const n = window.__fr; window.__fr = 0; return [n, S.round, S.zs.filter((z) => z.state !== 'dead').length, S.mode]; })));
      hist[0].push(f[0]); hist[1].push(f[1]);
      if (f[0][0] < 5 || f[1][0] < 5) console.log('QUADRO PARADO', i, JSON.stringify(f));
    }
    const errs = await Promise.all(all.map((p) => p.evaluate(() => window.__errs.slice(0, 8))));
    console.log('quadros/s anfitrião', hist[0].map((x) => x[0]).join(' '));
    console.log('quadros/s convidado', hist[1].map((x) => x[0]).join(' '));
    console.log('ondas', hist[0].map((x) => x[1]).join(' '));
    console.log('erros', JSON.stringify(errs, null, 1));
    await b.close();
    process.exit(0);
  }
  // ------------------------------------------------ rede e quadro com horda (mesma cena nas duas versões)
  await A.evaluate(() => { startRound(9); S.spawnT = 0; CONFIG.round && 0; });
  if (await A.evaluate(() => !!window.LETRA)) {
    await wait(1000);
    const lt = await Promise.all(all.map((p) => p.evaluate(() => __ondas.filter((t) => /ONDA 9$/.test(t)).join())));
    ok(lt[0] && lt.every((t) => t === lt[0]), 'letreiro da ONDA 9 igual nos dois ' + JSON.stringify(lt));
    await B.screenshot({ path: `${OUT}/letreiro-convidado.png` });
  }
  await wait(9000);
  let prof = null;
  if (flags.includes('--prof')) { prof = await B.context().newCDPSession(B); await prof.send('Profiler.enable'); await prof.send('Profiler.start'); }
  const m0 = await Promise.all(all.map((p) => p.evaluate(() => ({ tx: window.__tx || 0, t: performance.now(), z: S.zs.filter((z) => z.state !== 'dead').length }))));
  const rt0 = rtBytes;
  const work = [[], []];
  for (let i = 0; i < 10; i++) {
    await wait(600);
    const w = await Promise.all(all.map((p) => p.evaluate(() => FPSW.work)));
    work[0].push(w[0]); work[1].push(w[1]);
  }
  if (prof) { const { profile } = await prof.send('Profiler.stop'); fs.writeFileSync(`${OUT}/convidado.cpuprofile`, JSON.stringify(profile)); }
  const m1 = await Promise.all(all.map((p) => p.evaluate(() => ({ tx: window.__tx || 0, t: performance.now(), z: S.zs.filter((z) => z.state !== 'dead').length }))));
  const secs = (m1[0].t - m0[0].t) / 1000, avg = (L) => Math.round(L.reduce((a, b) => a + b, 0) / L.length * 10) / 10;
  const rate = { hostKBs: Math.round((m1[0].tx - m0[0].tx) / secs / 102.4) / 10, guestKBs: Math.round((m1[1].tx - m0[1].tx) / secs / 102.4) / 10, relayKBs: Math.round((rtBytes - rt0) / secs / 102.4) / 10, zumbis: [m0[0].z, m1[0].z], workHost: avg(work[0]), workGuest: avg(work[1]) };
  console.log('REDE', JSON.stringify(rate));
  fs.writeFileSync(`${OUT}/rede.json`, JSON.stringify(rate));
  if (OLD) { await b.close(); process.exit(0); }
  const zs = await Promise.all(all.map((p) => p.evaluate(() => S.zs.filter((z) => z.state !== 'dead').length)));
  ok(Math.abs(zs[0] - zs[1]) <= 3, 'mesmos zumbis vivos com a rede nova (' + zs.join(' x ') + ')');
  const pos = await A.evaluate(() => S.zs.filter((z) => z.nid && z.state !== 'dead').slice(0, 6).map((z) => [z.nid, Math.round(z.x)]));
  const posB = await B.evaluate((L) => L.map(([n]) => { const z = S.zs.find((q) => q.nid === n); return z ? Math.round(z.x) : null; }), pos);
  console.log('posições anfitrião x convidado', JSON.stringify(pos.map((p, i) => [p[1], posB[i]])));
  ok(pos.every((p, i) => posB[i] != null && Math.abs(p[1] - posB[i]) < 60), 'zumbis no mesmo lugar nos dois aparelhos');
  // ------------------------------------------------ v29.28: zumbi sem afundar, reflexo, esquiva/chute do parceiro, chute na rede, ping
  const yy = await Promise.all(all.map((p) => p.evaluate(async () => {
    const out = {}; for (let i = 0; i < 40; i++) { for (const z of S.zs) if (z.nid && z.state === 'in' && !z.boss) (out[z.nid] = out[z.nid] || []).push(z.y); await new Promise((r) => setTimeout(r, 50)); }
    return out;
  })));
  let dips = 0, nz = 0;
  for (const n in yy[1]) { if (!yy[0][n]) continue; nz++; const base = Math.max(...yy[0][n]); if (yy[1][n].some((y) => y > base + 4)) dips++; }
  console.log('zumbis olhados', nz, 'afundaram', dips);
  ok(nz > 3 && dips === 0, 'zumbis não afundam no chão no convidado (' + dips + ' de ' + nz + ')');
  await A.evaluate(() => { window.__seen = { d: 0, k: 0 }; window.__sw = setInterval(() => { const b = S.bots[0]; if (b && b.dodgeT > 0) __seen.d++; if (b && b.kickT > 0) __seen.k++; }, 16); });
  await B.evaluate(() => { const b = S.bots[0]; S.player.x = b.x + 70; S.player.face = -1; });
  await A.evaluate(() => { QUAL.tier = 1; });
  await wait(400);
  await B.evaluate(() => { S.input.dodge = true; });
  await wait(140);
  await A.screenshot({ path: `${OUT}/novo-pc-parceiro-rolando.png` });
  await wait(760);
  await B.evaluate(() => { S.input.kick = true; });
  await wait(150);
  await A.screenshot({ path: `${OUT}/novo-pc-parceiro-chutando.png` });
  await B.screenshot({ path: `${OUT}/novo-celular-ping-e-sem-reflexo.png` });
  await wait(750);
  const seen = await A.evaluate(() => { clearInterval(__sw); return __seen; });
  console.log('anfitrião viu no parceiro', JSON.stringify(seen));
  ok(seen.d > 2, 'anfitrião vê o convidado rolar/esquivar');
  ok(seen.k > 2, 'anfitrião vê o convidado chutar');
  const kn = await A.evaluate(() => {
    const b = S.bots[0], z = S.zs.find((q) => q.nid && q.state === 'in' && !q.boss && q.ab !== 'brute' && q.v !== 'bruta');
    if (!z) return null; z.x = b.x + 22; z.y = b.y; z.hp = z.maxHp = 9999; window.__kk = 0;
    kickKnock = ((k) => function (q, f) { const r = k.apply(this, arguments); (window.__kkAll = window.__kkAll || []).push([q.nid, q.kbv, z.nid]); if (q === z) window.__kk = q.kbv; return r; })(kickKnock);
    return z.nid;
  });
  await wait(400);
  await B.evaluate((n) => { const z = S.zs.find((q) => q.nid === n); const p = S.player; z.x = p.x + 22; z.y = p.y; p.face = 1; const st0 = [z.state, z.hp, Math.round(z.x - p.x), Math.round(z.y - p.y)]; let ko = 0; const k0 = ONL.kickOut; ONL.kickOut = function () { ko++; return k0.apply(this, arguments); }; kickHit(p); ONL.kickOut = k0; return [st0, z.state, ko]; }, kn).then((r) => console.log("convidado chutou", JSON.stringify(r)));
  await wait(1300);
  const kk = await A.evaluate(() => window.__kk); console.log("kk todos", JSON.stringify(await A.evaluate(() => window.__kkAll)));
  console.log('chute do convidado no anfitrião', kn, kk);
  ok(kn && Math.abs(kk) > 0, 'chute do convidado empurra o zumbi no anfitrião');
  { // v30.42: explosão, tiro, corpo que cai com a Jolt e bichos nos dois aparelhos
    for (const p of [A, B]) await p.evaluate(() => { window.__v = { ex: 0, ti: 0, corpo: 0, bicho: 0, outro: 0 }; const f = (n, k) => { const o = EFEITOS[n]; EFEITOS[n] = function (q) { __v[k]++; if (k === 'ti' && q !== S.player) __v.outro++; return o.apply(this, arguments); }; }; f('explode', 'ex'); f('tiro', 'ti'); __v.ondas = 0; __v.roupa = 0; window.__vi = setInterval(() => { __v.ondas = Math.max(__v.ondas, FISICA.ondas.length); for (const q of [S.player, S.bots[0]]) if (q) __v.roupa = Math.max(__v.roupa, Math.abs(BALANCO.sopro(q, 1))); __v.corpo = Math.max(__v.corpo, TOMBO.n || 0); __v.bicho = Math.max(__v.bicho, NATUREZA.lista().length); }, 60); });
    await A.evaluate(() => { const p = S.player; let k = 0; for (const z of S.zs) if (z.nid && !z.boss && z.state !== 'dead' && k < 5) { k++; z.state = 'chase'; z.x = p.x + 60 + k * 12; z.y = z.gy = p.y; z.hp = 20; } NATUREZA.agora('rato'); }); await B.evaluate(() => NATUREZA.agora('rato')); for (let i = 0; i < 6; i++) { await A.evaluate(() => { const p = S.player; p.ws[0] = { id: 'rifle', rk: 'blue', mag: 20, res: 50 }; p.cur = 0; p.relT = 0; p.swapT = 0; p.fireT = 0; fire(p); }); await wait(180); } await A.evaluate(() => { const p = S.player; p.nades = Object.assign({}, p.nades, { frag: 3 }); p.nadeSel = 'frag'; p.melT = 0; p.aim = 0.75; GRAN.joga(); }); await wait(4200);
    const [va, vb] = await Promise.all([A, B].map((p) => p.evaluate(() => { clearInterval(__vi); return Object.assign(__v, { jolt: TOMBO.pronto, erro: PONTE.erro, nivel: LEVE.nivel }); }))); console.log('vida nos dois', JSON.stringify([va, vb]));
    ok(va.ti > 0 && vb.outro > 0, 'o tiro novo aparece nos dois'); ok(va.roupa > 20 && vb.roupa > 20, 'a explosão sopra a roupa nos dois ' + [va.roupa | 0, vb.roupa | 0]); ok(va.ex > 0 && vb.ex > 0, 'a explosão nova aparece nos dois'); ok([va, vb].every((v) => v.corpo > 0 || (!v.jolt && v.nivel > 3)) && va.corpo + vb.corpo > 0, 'o corpo cai com a física nova (aparelho nos dois níveis mais leves usa a queda de antes)'); ok(va.bicho > 0 && vb.bicho > 0, 'os dois têm bichos no cenário'); ok(!va.erro && !vb.erro, 'nenhum quadro com erro nos dois');
  }
  await wait(4500);
  const pg = await Promise.all([A.evaluate(() => ONL.rttOf(S.bots[0].slot)), B.evaluate(() => [ONL.rttOf(ONL.st.me), ONL.rttOf(S.bots[0].slot)])]);
  console.log('ping', JSON.stringify(pg));
  ok(pg[0] > 0 && pg[1][0] > 0, 'ping aparece em cima de cada jogador');
  // janela do anfitrião escondida/coberta: o navegador para de desenhar, mas o mundo e a rede seguem
  const hid = await A.evaluate(async () => {
    const raf = window.requestAnimationFrame; window.__raf = raf;
    window.requestAnimationFrame = () => 0;
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    await new Promise((r) => setTimeout(r, 100));
    document.dispatchEvent(new Event('visibilitychange'));
    let nu = 0; const u0 = update; update = function () { nu++; return u0.apply(this, arguments); }; const z = S.zs.find((q) => q.nid && q.state === 'in' && !q.boss); const x0 = z && z.x, t0 = S.time || 0;
    await new Promise((r) => setTimeout(r, 2000));
    update = u0; const r = [z ? Math.round(Math.abs(z.x - x0)) : -1, nu, S.mode, z && z.state];
    delete document.hidden; window.requestAnimationFrame = raf; document.dispatchEvent(new Event('visibilitychange')); raf(loop);
    return r;
  });
  console.log('anfitrião escondido 2s: zumbi andou', JSON.stringify(hid));
  ok(hid[1] > 30, 'janela do anfitrião escondida segue rodando o jogo (' + hid[1] + ' passos em 2 s)');

  if (!flags.includes('--sem-chefes')) await testaChefes(); // --sem-chefes: tudo menos eles, para rodar em duas partes
  // ------------------------------------------------ chefe: O Observador
  await A.evaluate(() => { for (const z of S.zs) if (z.state !== 'dead') killZ(z, false, 'nuke'); });
  await wait(1500);
  await A.evaluate(() => { S.player.x = 800; S.round = 14; const z = spawnBoss(); window.__boss = z.nid; z.emerge = 0; z.x = S.player.x + 160; });
  await wait(800);
  await B.evaluate(() => { if (S.boss) S.player.x = S.boss.x + 120; }); // a barra só acende quando o chefe aparece na tela do convidado
  await A.evaluate(() => { S.player.x = S.boss.x - 140; });
  await wait(2500);
  const bb = await B.evaluate(() => ({ boss: !!S.boss, nid: S.boss && S.boss.nid, seen: S.boss && S.boss.seen, bar: !$('bossBar').classList.contains('hidden'), ph: S.boss && S.boss.phase }));
  console.log('chefe no convidado', JSON.stringify(bb));
  ok(bb.boss && bb.bar && bb.seen, 'convidado vê a barra de vida do chefe');
  await B.screenshot({ path: `${OUT}/celular-1-barra-do-chefe.png` });
  await A.screenshot({ path: `${OUT}/pc-1-barra-do-chefe.png` });
  // fase 2: o anfitrião tira vida; o convidado vê a troca (rugido + barra com fase 2)
  await A.evaluate(() => { S.boss.hp = S.boss.maxHp * 0.6; });
  await wait(1200);
  const ph2 = await B.evaluate(() => ({ ph: S.boss.phase, _ph: S.boss._ph, hp: Math.round(S.boss.hp / S.boss.maxHp * 100) }));
  console.log('fase 2 no convidado', JSON.stringify(ph2));
  ok(ph2.ph === 2 && ph2._ph === 2, 'troca de fase do Observador chega no convidado');
  // ataque: espinhos e raio aparecem no convidado
  await B.evaluate(() => { S.player.x = 760; S.player.y = S.player.gy = G0; S.player.plat = null; }); await wait(300); // no meio da rua: encostado no fim do mapa os espinhos cairiam fora dele
  const spA = await A.evaluate(() => { const z = S.boss; z.immune = 0; z.x = 820; z.y = z.gy = G0; z.plat = null; S.player.x = 640; bossGo(z, 'spikes', 2.4); z.tell = 0; z.step = 0; return new Promise((r) => setTimeout(() => r([S.bspikes.length, z.bs, Math.round(z.x), M().inner, Math.round(bossTgt(z).x)]), 150)); });
  console.log('espinhos no anfitrião', JSON.stringify(spA.slice(0, 2)));
  let sp = 0; for (let i = 0; i < 25 && !sp; i++) { await wait(120); sp = await B.evaluate(() => S.bspikes.length); } // até 3 s: sem placa de vídeo os quadros demoram
  ok(sp > 0, 'espinhos do chefe aparecem no convidado (' + sp + ')');
  await B.screenshot({ path: `${OUT}/celular-2-espinhos.png` });
  // o chefe caça o convidado quando ele está mais perto
  // câmeras do Observador (noir/lente.js): iguais nos dois, e a que o convidado quebra some para o anfitrião
  if (await A.evaluate(() => !!(window.CHEFEON && PONTE.on && LENTE.z))) {
    const cam = () => Promise.all(all.map((p) => p.evaluate(() => JSON.stringify(LENTE.L.filter((o) => o.tipo !== 'drone').map((o) => [Math.round(o.gx), o.by, o.q]))))); await wait(400); const c0 = await cam(); ok(c0[0] === c0[1] && c0[0].length > 20, 'câmeras do Observador iguais nos dois ' + c0[0].slice(0, 80));
    await B.evaluate(() => { const o = LENTE.L.find((q) => !q.q && q.tipo !== 'drone'); for (let i = 0; i < 3; i++) LENTE.tiro(o.gx - 60, o.gy, 1, 0, 400); }); await wait(700); const c1 = await cam(); ok(c1[0] === c1[1] && c1[0] !== c0[0], 'câmera que o convidado quebra some nos dois');
  }
  await B.evaluate(() => { const z = S.boss; S.player.x = z.x + 60; }); await wait(400);
  await A.evaluate(() => { const b = S.bots[0], z = S.boss; S.player.x = z.x - 600; z.btgT = -99; });
  await wait(900);
  const tg = await A.evaluate(() => { const z = S.boss; return bossTgt(z) === S.bots[0] ? 'convidado' : 'anfitrião'; });
  if (tg !== 'convidado') console.log('chefe', await A.evaluate(() => { const z = S.boss, f = (a) => [a.x, a.y, a.hp, a.down, a.dead, a.out, a.gone].map((v) => typeof v === 'number' ? Math.round(v) : v); return JSON.stringify({ z: [Math.round(z.x), Math.round(z.y), z.bs], t: S.t - z.btgT, A: f(S.player), B: f(S.bots[0]) }); }), await B.evaluate(() => JSON.stringify([S.player.x, S.player.y, S.player.hp, S.player.down, S.boss && S.boss.x])));
  ok(tg === 'convidado', 'chefe caça quem está mais perto (' + tg + ')');
  // v29.90: parede entre o chefe e quem ele caça: ele some e aparece do lado certo, no mesmo lugar para os dois. O Ralph do convidado também não atravessa
  if (!CRIA) {
    const tp = await A.evaluate(() => { const m = M(), z = S.boss, w = m.walls.find((w) => w.door), P = S.player; window.__op = S.opened; window.__zw = w.x; S.opened = {}; P.x = w.x - 170; P.y = P.gy = G0; P.vx = 0; P.plat = null; z.hp = z.maxHp * 0.9; z.phase = 1; z.x = w.x + 60; z.y = z.gy = G0; z.plat = null; z.vx = 0; z.stun = 0; z.immune = 0; bossGo(z, 'stalk', 1); return w.x; });
    await B.evaluate((x) => { window.__op = S.opened; S.opened = {}; S.player.x = x - 110; S.player.y = S.player.gy = G0; S.player.plat = null; PET.buy('robo'); PET.get().x = x + 60; PET.get().y = G0; }, tp);
    await wait(700);
    for (const [p, n] of [[A, 'pc'], [B, 'celular']]) await p.screenshot({ path: `${OUT}/${n}-chefe-atras-da-parede.png` });
    // o Observador pode estar no meio de um golpe ou sem enxergar: espera até 12 s de relógio (tools/qa/chefe-parede.js mede em tempo de jogo)
    for (let i = 0; i < 40; i++) { await wait(300); if (await A.evaluate((x) => S.boss.x < x && !(S.boss.alto > 0), tp)) break; } await wait(900);
    const v = await Promise.all(all.map((p) => p.evaluate(() => Math.round(S.boss.x)))), pr = await A.evaluate(() => Object.values(PET.remote).map((r) => Math.round(r.x))), pe = await B.evaluate(() => Math.round(PET.get().x));
    for (const [p, n] of [[A, 'pc'], [B, 'celular']]) await p.screenshot({ path: `${OUT}/${n}-chefe-teleportou.png` });
    ok(v[0] < tp && v[1] < tp && Math.abs(v[0] - v[1]) < 90, 'chefe preso na parede aparece do lado dos jogadores, nos dois aparelhos (parede ' + tp + ', chefe ' + v + ')');
    ok(pe < tp && pr[0] < tp && Math.abs(pe - pr[0]) < 40, 'Ralph do convidado fica do lado dele nos dois (' + pe + ' / ' + pr + ')');
    for (const p of all) await p.evaluate(() => { S.opened = window.__op; });
  }
  // morre: barra some no convidado
  await A.evaluate(() => { const z = S.boss; z.immune = 0; z.hp = 1; killZ(z, false, 'gun'); });
  await wait(2500);
  const dead = await B.evaluate(() => ({ boss: !!(S.boss && S.boss.state !== 'dead'), bar: !$('bossBar').classList.contains('hidden') }));
  ok(!dead.boss && !dead.bar, 'chefe morre e a barra some no convidado');

  // ------------------------------------------------ chefe: Capitão Caveira (colete e fúria)
  await A.evaluate(() => { S.round = CONFIG.cap.wave; const z = spawnCapitao(); z.x = S.player.x + 200; z.bs = 'stalk'; z.bt = 1; });
  await wait(700);
  await B.evaluate(() => { S.player.x = S.boss ? S.boss.x - 120 : S.player.x; });
  await A.evaluate(() => { S.player.x = S.boss.x - 160; });
  await wait(2500);
  const cb = await B.evaluate(() => ({ cap: S.boss && S.boss.cap, vest: S.boss && S.boss.vest, bar: !$('bossBar').classList.contains('hidden') }));
  ok(cb.cap && cb.vest > 0 && cb.bar, 'Capitão com colete e barra no convidado');
  await A.evaluate(() => { const z = S.boss; z.immune = 0; bossGo(z, 'mortar', 3); capStart(z, 'mortar'); });
  await wait(600);
  const mo = await B.evaluate(() => S.cmort.length + S.cgren.length + S.eproj.length);
  ok(mo > 0, 'morteiro/granada/tiro do Capitão aparece no convidado (' + mo + ')');
  await A.evaluate(() => { S.boss.hp = S.boss.maxHp * 0.2; });
  await wait(1500);
  const fu = await B.evaluate(() => ({ ph: S.boss.phase, type: S.boss.type, vest: S.boss.vest, toast: $('banner') ? $('banner').textContent : '' }));
  const fuA = await A.evaluate(() => ({ ph: S.boss.phase, type: S.boss.type }));
  console.log('fúria', JSON.stringify(fu), JSON.stringify(fuA));
  ok(fu.ph === 3 && fu.type === fuA.type, 'Capitão em fúria no convidado com a mesma roupa do anfitrião');
  await B.screenshot({ path: `${OUT}/celular-3-capitao-furia.png` });
  await A.screenshot({ path: `${OUT}/pc-2-capitao-furia.png` });
  await A.evaluate(() => { const z = S.boss; z.immune = 0; z.hp = 1; killZ(z, false, 'gun'); for (const q of S.zs) if (q.state !== 'dead') killZ(q, false, 'nuke'); S.cmort = []; S.cgren = []; S.cstrike = []; S.cmine = []; S.eproj = []; });
  await wait(2000);

  // ------------------------------------------------ LEVANTAR: anfitrião cai, convidado (celular) chega perto e segura o botão
  await A.evaluate(() => { window.__god = 0; S.player.iT = 0; S.player.revive = 0; S.secondUsed = true; S.reviveUsed = true; S.player.armor = 0; hurtPlayer(9999); window.__god = 1; S.spawnT = 99; });
  await wait(900);
  const dA = await A.evaluate(() => ({ down: S.player.down, dead: S.player.dead }));
  ok(dA.down > 0 && !dA.dead, 'anfitrião caiu (não morreu)');
  const hid0 = await B.evaluate(() => { const a = S.bots[0]; S.player.x = a.x < 300 ? a.x + 200 : a.x - 200; return 0; });
  await wait(500);
  ok(await B.evaluate(() => $('bRev').classList.contains('hidden')), 'botão LEVANTAR escondido longe do parceiro');
  await B.evaluate(() => { const a = S.bots[0]; S.player.x = a.x - 36; S.player.y = a.y; });
  await wait(500);
  const vis = await B.evaluate(() => ({ on: !$('bRev').classList.contains('hidden'), act: !$('bAct').classList.contains('hidden') && /LEVANTAR/.test($('bAct').textContent), txt: $('bRev').textContent }));
  ok(vis.on && !vis.act, 'botão LEVANTAR aparece perto do parceiro caído (e não na faixa de cima): ' + vis.txt);
  await B.screenshot({ path: `${OUT}/celular-4-botao-levantar.png` });
  // segura com o dedo
  const r = await B.evaluate(() => { const e = $('bRev').getBoundingClientRect(); return [e.left + e.width / 2, e.top + e.height / 2]; });
  await B.evaluate(([x, y]) => { const el = document.elementFromPoint(x, y); el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch', clientX: x, clientY: y })); }, r);
  await wait(1500);
  const mid = await Promise.all([B.evaluate(() => ({ ring: getComputedStyle($('bRev')).getPropertyValue('--rv'), rev: S.bots[0].rev })), A.evaluate(() => S.player.rev)]);
  console.log('no meio', JSON.stringify(mid));
  ok(+mid[0].ring > 0.2 && mid[1] > 0.6, 'anel enche e o progresso chega no anfitrião');
  await B.screenshot({ path: `${OUT}/celular-5-levantando.png` });
  await A.screenshot({ path: `${OUT}/pc-3-sendo-levantado.png` });
  await wait(2600);
  await B.evaluate(([x, y]) => { $('bRev').dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerType: 'touch', clientX: x, clientY: y })); }, r);
  const upA = await A.evaluate(() => ({ down: S.player.down, hp: S.player.hp, dead: S.player.dead }));
  ok(!(upA.down > 0) && upA.hp > 0 && !upA.dead, 'convidado levantou o anfitrião segurando o botão');
  await wait(600);
  ok(await B.evaluate(() => $('bRev').classList.contains('hidden')), 'botão some depois que levantou');
  await A.screenshot({ path: `${OUT}/pc-4-levantou.png` });
  // PC: anfitrião levanta o convidado com a AÇÃO (E) como antes
  await B.evaluate(() => { window.__god = 0; S.player.iT = 0; S.player.revive = 0; S.secondUsed = true; S.reviveUsed = true; S.player.armor = 0; hurtPlayer(9999); window.__god = 1; });
  await wait(900);
  console.log('convidado caído', JSON.stringify(await B.evaluate(() => ({ down: S.player.down, dead: S.player.dead, hp: S.player.hp }))));
  await A.evaluate(() => { const b = S.bots[0]; S.player.x = b.x + 30; S.player.y = b.y; S.player.iT = 9; });
  await wait(300);
  const nearPC = await A.evaluate(() => { const it = nearInteract(); return it && it.k; });
  ok(nearPC === 'revive', 'no PC a faixa de AÇÃO continua levantando (alcance maior)');
  await A.evaluate(() => { window.__rev = setInterval(() => { const it = nearInteract(); if (it && it.k === 'revive') doInteract(it, true, 0.05); }, 50); });
  await wait(4200);
  await A.evaluate(() => clearInterval(window.__rev));
  await wait(500);
  const upB = await B.evaluate(() => ({ down: S.player.down, hp: S.player.hp }));
  console.log('convidado depois', JSON.stringify(upB), JSON.stringify(await A.evaluate(() => { const b = S.bots[0]; return [Math.round(S.player.x - b.x), Math.round(S.player.y - b.y), b.down, b.rev]; })));
  ok(!(upB.down > 0) && upB.hp > 0, 'anfitrião levantou o convidado pelo PC');
  // ------------------------------------------------ v30.04: a imagem cai num aparelho e a partida dos dois continua; depois ela volta sozinha
  if (await A.evaluate(() => typeof MOTOR !== 'undefined' && !!MOTOR && 'voltas' in MOTOR)) for (const [p, o, n] of [[A, B, 'anfitrião'], [B, A, 'convidado']]) {
    const v0 = await p.evaluate(() => { const v = MOTOR.voltas; MOTOR.gl.getExtension('WEBGL_lose_context').loseContext(); return v; }); await wait(400);
    const t0 = await p.evaluate(() => [S.t, MOTOR.fora]), o0 = await o.evaluate(() => S.t); await wait(900); const t1 = await p.evaluate(() => S.t), o1 = await o.evaluate(() => S.t);
    ok(t0[1] && t1 > t0[0] && o1 > o0, `imagem caiu no ${n}: o mundo não para para ninguém`);
    ok(await p.waitForFunction((v) => MOTOR.voltas > v && !MOTOR.fora, v0, { timeout: 30000 }).then(() => 1, () => 0) && await p.evaluate(() => ONL.live() && PONTE.on && !PONTE.erro), `imagem voltou no ${n} e ele segue na sala`);
  }
  console.log('chamadas', JSON.stringify(calls), 'realtime msgs', rtCount);
  for (const p of all) ok(p.errs === 0, 'sem erro de página');
  await b.close();
  console.log(bad ? bad + ' FALHAS' : 'TUDO OK');
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
