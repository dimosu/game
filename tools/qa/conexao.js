// QA da conexão do online (v30.38): dois jogadores de verdade no Chromium, com internet ruim imitada por cima do WebRTC e do Realtime.
// Mede quanto tempo depois um vê o outro, e confere que a partida segue, sem perder nem repetir evento, quando a rede cai, muda ou volta.
// A rede imitada fica por cima dos canais (atraso, variação, perda e corte): serve para comparar versões, não é a internet de verdade.
// Uso: node tools/qa/conexao.js <saida.json> [index.html] [--so=ping,ordem,corte,troca,volta,servidor,sinal,parado] [--antes] [--outro=pasta]
//   --antes: versão sem a v30.38, só mede. --outro: o convidado abre o jogo de outra pasta (versão antiga com anfitrião novo; troque as duas para o contrário).
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const pos = process.argv.slice(2).filter((a) => !a.startsWith('--')), OUT = pos[0] || 'conexao.json', HTML = pos[1] || 'index.html';
const ANTES = process.argv.includes('--antes'), SO = (process.argv.find((a) => a.startsWith('--so=')) || '').slice(5).split(',').filter(Boolean);
const tem = (n) => !SO.length || SO.includes(n);
const ROOT = path.resolve(process.env.QZ_ROOT || path.join(__dirname, '../..'));
const SUPA = 'https://wjjuuqvdttjuzsgqueuj.supabase.co', wait = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- servidor falso: uma sala, com as mesmas respostas do banco (as regras de verdade são testadas em tests/integration/coop)
const NOME = { alfa: 'Alfa', bravo: 'Bravo' }, look = { skin: 2, eyes: 1, hairStyle: 3, hairColor: 1, body: 0 };
let L = null, rtN = 0;
const RPC = {
  online_ping: () => ({ invites: [], lobby: null }), friends_online: () => [], studio_catalog: () => [], arm_catalog: () => [], arm_weapon_catalog: () => [], studio_is_admin: () => false, map_can_create: () => false,
  lobby_create(u, a) { L = { id: 'L' + Math.random().toString(16).slice(2), code: 'TESTE', map: a.p_map, state: 'open', gen: 0, seed: null, m: [{ u, slot: 0, ready: true }], sig: [] }; return { id: L.id, code: L.code }; },
  lobby_join(u) { if (!L.m.some((x) => x.u === u)) L.m.push({ u, slot: 1, ready: false }); return { id: L.id, code: L.code, slot: 1 }; },
  lobby_state(u) {
    const me = L.m.find((x) => x.u === u);
    if (!me || L.state === 'closed') return { state: 'closed' };
    const s = L.sig.filter((x) => x.to === me.slot); L.sig = L.sig.filter((x) => x.to !== me.slot);
    return { id: L.id, code: L.code, secret: 's' + L.id, state: L.state, map: L.map, camp: 0, seed: L.seed, gen: L.gen, max: 3, me: me.slot, signals: s,
      members: L.m.map((x) => ({ slot: x.slot, name: NOME[x.u], ready: x.ready, me: x.u === u, look, eq: {}, level: 5, best: 5, kills: 9, lag: 0 })) };
  },
  lobby_ready(u, a) { L.m.find((x) => x.u === u).ready = !!a.p_ready; return 'OK'; },
  lobby_update: () => 'OK', lobby_end: () => 'OK', lobby_leave: () => 'OK',
  lobby_start(u, a) { L.state = 'playing'; L.gen++; L.seed = a.p_seed; return L.gen; },
  lobby_signal(u, a) { L.sig.push({ from: L.m.find((x) => x.u === u).slot, to: a.p_to, kind: a.p_kind, body: a.p_body }); return 'OK'; }
};
const subs = {}, ws1 = { alfa: null, bravo: null }, fora = { alfa: 0, bravo: 0 }, joins = { alfa: 0, bravo: 0 };
const rtMock = (uid) => (ws) => {
  let topic = null; ws1[uid] = ws; ws.__uid = uid;
  ws.onMessage((raw) => {
    if (fora[uid]) return;
    const m = JSON.parse(raw), volta = (o) => setTimeout(() => { if (!fora[uid]) try { ws.send(JSON.stringify(o)); } catch (e) {} }, 25);
    if (m.event === 'phx_join') { joins[uid]++; topic = m.topic; (subs[topic] = subs[topic] || new Set()).add(ws); volta({ topic, event: 'phx_reply', ref: m.ref, payload: { status: 'ok', response: {} } }); }
    else if (m.event === 'heartbeat') volta({ topic: 'phoenix', event: 'phx_reply', ref: m.ref, payload: { status: 'ok' } });
    else if (m.event === 'broadcast' && topic) { rtN++; for (const o of subs[topic]) if (o !== ws) setTimeout(() => { if (!fora[o.__uid]) try { o.send(JSON.stringify({ topic, event: 'broadcast', payload: m.payload })); } catch (e) {} }, 50); }
  });
  ws.onClose(() => { if (topic) subs[topic].delete(ws); });
};
// internet imitada em cada RTCDataChannel: o canal "r" (garantido) atrasa em fila quando perde, como o de verdade
const REDE = () => {
  const N = window.__rede = { ida: 0, var: 0, perda: 0, corta: 0 }, o = RTCDataChannel.prototype.send;
  RTCDataChannel.prototype.send = function (d) {
    const c = this, t = performance.now();
    window.__tx = (window.__tx || 0) + d.length;
    if (c.label === 'u') { if (N.corta || Math.random() < N.perda) return; setTimeout(() => { try { o.call(c, d); } catch (e) {} }, N.ida + Math.random() * N.var); return; }
    let at = t + N.ida + Math.random() * N.var;
    while (Math.random() < N.perda) at += N.ida * 2 + 200;
    c.__f = Math.max(c.__f || 0, at);
    (c.__q = c.__q || []).push(d); // sai sempre na ordem de entrada
    const vai = () => { if (N.corta) return setTimeout(vai, 50); try { o.call(c, c.__q.shift()); } catch (e) {} };
    setTimeout(vai, c.__f - t);
  };
};
async function player(b, uid, raiz) {
  const html = fs.readFileSync(raiz ? path.join(raiz, 'index.html') : HTML), R = raiz || ROOT;
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 } });
  await ctx.addInitScript((uid) => {
    localStorage.setItem('qz_save', JSON.stringify({ created: 1, matches: 5, level: 10, tut: 1, tutDone: 1, name: uid.toUpperCase(), won: { adega: 1 } }));
    localStorage.setItem('qz_auth', JSON.stringify({ at: 'tok-' + uid, rt: 'r', exp: Date.now() + 864e5 }));
    try { navigator.serviceWorker.register = () => Promise.reject(); } catch (e) {}
    const q = WebGL2RenderingContext.prototype; for (const k of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'clear', 'blitFramebuffer']) q[k] = () => {};
  }, uid);
  await ctx.addInitScript(REDE);
  await ctx.route('http://localhost/**', (r) => { const u = new URL(r.request().url()); if (u.pathname === '/') return r.fulfill({ body: html, contentType: 'text/html' }); const f = path.join(R, decodeURIComponent(u.pathname)); return fs.existsSync(f) && fs.statSync(f).isFile() ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' }); });
  await ctx.route(SUPA + '/**', async (r) => {
    if (fora[uid]) return r.abort();
    const p = new URL(r.request().url()).pathname, J = (x) => r.fulfill({ contentType: 'application/json', body: JSON.stringify(x) });
    if (p.startsWith('/rest/v1/rpc/')) { const f = RPC[p.slice(13)]; return J(f ? f(uid, JSON.parse(r.request().postData() || '{}')) : null); }
    return J(p.startsWith('/rest/v1/profiles') ? [{ id: 'id-' + uid, name: NOME[uid] }] : p.startsWith('/auth') ? {} : []);
  });
  await ctx.routeWebSocket(/realtime\/v1\/websocket/, rtMock(uid));
  const p = await ctx.newPage();
  p.errs = [];
  p.on('pageerror', (e) => { if (!/reading 'items'/.test(e.message)) { p.errs.push(e.message); console.log(uid, 'ERRO', e.message, (e.stack || '').split('\n')[1]); } });
  await p.goto('http://localhost/', { waitUntil: 'load' });
  await wait(2500);
  await p.evaluate(() => { try { TUT.on = 0; TUT.start = () => {}; } catch (e) {} UI.show('title'); });
  return p;
}

(async () => {
  const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--disable-features=WebRtcHideLocalIpsWithMdns'] }), R = {}; let bad = 0;
  const ok = (c, m) => { console.log((c ? 'ok  ' : ANTES ? 'antes ' : 'FALHOU ') + m); if (!c && !ANTES) bad++; };
  const A = await player(b, 'alfa'), B = await player(b, 'bravo', (process.argv.find((a) => a.startsWith('--outro=')) || '').slice(8)), dois = [A, B];
  const rede = (o) => Promise.all(dois.map((p) => p.evaluate((o) => Object.assign(window.__rede, { ida: 0, var: 0, perda: 0, corta: 0 }, o), o)));
  await rede({ ida: 25 });
  await A.evaluate(() => ONL.create()); await A.waitForFunction(() => ONL.st.L);
  await B.evaluate(() => { UI.show('lobbyScr'); ONL.join('TESTE'); });
  const t0 = Date.now();
  await B.waitForFunction(() => ONL.st.links[0] && ONL.st.links[0].ok(), null, { timeout: 40000, polling: 50 });
  R.abre_ms = Date.now() - t0; console.log('entrar na sala até a conexão direta:', R.abre_ms, 'ms');
  await wait(1500); await B.evaluate(() => ONL.setReady(true));
  await A.waitForFunction(() => ONL.st.L.members.every((m) => m.ready) && ONL.st.L.members.length === 2);
  await A.evaluate(() => { setInterval(() => { const q = document.querySelector('#hiHq .hqSkip'); if (q) q.click(); }, 100); ONL.start(); });
  for (const p of dois) await p.waitForFunction(() => S.mode === 'play', null, { timeout: 60000 });
  await wait(2500);
  // os dois ficam vivos, sem horda, e cada um anda por uma função do relógio: a diferença entre o que o outro desenha e a função é o atraso
  for (const p of dois) await p.evaluate(() => {
    const m = M().inner, meio = (m[0] + m[1]) / 2; window.__X = (t) => { const v = (t % 4000) / 2000; return m[0] + 200 + (v < 1 ? v : 2 - v) * 240; };
    const anda = () => { S.player.x = __X(Date.now()); S.player.y = S.player.gy = G0; S.player.vx = 0; S.player.hp = S.player.maxHp; requestAnimationFrame(anda); }; anda();
    hurtPlayer = () => {};
    window.__am = []; const ve = () => { const q = S.bots && S.bots[0]; if (q) __am.push([Date.now(), q.x]); if (__am.length > 4000) __am.shift(); requestAnimationFrame(ve); }; ve();
  });
  await A.evaluate(() => { S.toSpawn = 0; S.spawnT = 1e9; S.buyPhase.active = true; S.buyPhase.duration = 1e9; });
  const atraso = async (p, seg) => { await p.evaluate(() => { __am = []; }); await wait(seg * 1000); return p.evaluate(() => {
    let best = [1e9, 0]; for (let d = 0; d <= 900; d += 5) { let e = 0; for (const [t, x] of __am) e += Math.abs(x - __X(t - d)); if (e < best[0]) best = [e, d]; }
    const pas = []; for (let i = 1; i < __am.length; i++) { const dt = __am[i][0] - __am[i - 1][0]; if (dt > 4) pas.push(Math.abs(Math.abs(__am[i][1] - __am[i - 1][1]) / dt - 0.12) / 0.12); }
    return { atraso: best[1], erro: Math.round(best[0] / __am.length * 10) / 10, tranco: Math.round(pas.filter((v) => v > 0.6).length / pas.length * 100) }; }); };
  if (tem('ping')) for (const [n, o] of [['boa (ida 15 ms)', { ida: 15, var: 5 }], ['4G (ida 40 ms, varia 30)', { ida: 40, var: 30, perda: 0.02 }], ['ruim (ida 80 ms, varia 80, perde 8%)', { ida: 80, var: 80, perda: 0.08 }]]) {
    await rede(o); await wait(4000);
    const tx = () => A.evaluate(() => window.__tx), x0 = await tx(), [h, g] = await Promise.all([atraso(A, 8), atraso(B, 8)]), ms = await B.evaluate(() => ONL.rttOf(1));
    R[n] = { anfitriao_ve: h, convidado_ve: g, ping: ms, kbps: Math.round((await tx() - x0) / 800) / 10 }; console.log(n, JSON.stringify(R[n]));
  }
  // eventos garantidos: contados com número próprio, têm que chegar todos, uma vez só e na ordem
  await rede({ ida: 40, var: 30, perda: 0.02 });
  await B.evaluate(() => { window.__ev = []; const f = window.RADINHO; window.RADINHO = Object.assign({}, f, { rede: (d) => { __ev.push(d[0]); } }); });
  let n = 0; const manda = (q) => A.evaluate(([a, b]) => { for (let i = a; i < b; i++) ONL.mkSend([i]); }, [n, n += q]);
  const chegou = async (nome, prazo) => { const alvo = n, foi = await B.waitForFunction((k) => new Set(__ev).size >= k, alvo, { timeout: prazo || 15000, polling: 100 }).then(() => 1, () => 0), e = await B.evaluate(() => __ev);
    ok(foi && e.length === alvo && e.every((v, i) => v === i), nome + ': ' + alvo + ' eventos, todos, uma vez e na ordem (chegaram ' + e.length + ')'); if (e.length !== alvo) { n = 0; await B.evaluate(() => { __ev = []; }); } };
  const vivo = async (nome) => { const v = await Promise.all(dois.map((p) => p.evaluate(() => [S.mode, ONL.live(), (S.bots || []).filter((q) => !q.gone).length]))); ok(v.every((q) => q[0] === 'play' && q[1] && q[2] === 1), nome + ': os dois seguem na partida ' + JSON.stringify(v)); };
  // quanto tempo sem ver o outro andar
  const semVer = (p) => p.evaluate(() => { let ini = __am[0][0], x = __am[0][1], m = 0; for (const [t, v] of __am) { if (Math.abs(v - x) > 0.5) { ini = t; x = v; } m = Math.max(m, t - ini); } return m; });
  if (tem('ordem')) { for (let i = 0; i < 20; i++) { await manda(5); await wait(100); } await chegou('internet comum'); }
  if (tem('corte')) { // só o caminho direto morre, sem o navegador perceber
    await B.evaluate(() => { __am = []; }); await rede({ ida: 40, corta: 1 }); for (let i = 0; i < 10; i++) { await manda(2); await wait(1000); }
    const s = await semVer(B); R.corte_parado_ms = s; ok(s < 4500, 'caminho direto cortado por 10 s: o parceiro ficou parado por ' + s + ' ms'); await vivo('corte');
    await chegou('corte', 8000); await rede({ ida: 40, var: 30 }); await wait(5000);
    ok(await B.evaluate(() => ONL.st.links[0].ok()), 'corte: volta sozinho para o caminho direto');
  }
  if (tem('troca')) { // a rede do convidado muda e a conexão direta morre de vez
    await B.evaluate(() => { __am = []; ONL.st.links[0].pc.close(); }); await manda(20);
    const t1 = Date.now(), v = await B.waitForFunction(() => ONL.st.links[0].ok(), null, { timeout: 30000, polling: 50 }).then(() => 1, () => 0); R.troca_ms = v ? Date.now() - t1 : null;
    ok(v, 'troca de rede: conexão direta refeita em ' + R.troca_ms + ' ms'); await wait(1000); await chegou('troca'); await vivo('troca');
    console.log('  parado por', await semVer(B), 'ms');
  }
  if (tem('volta')) { // o convidado fica 20 s sem internet nenhuma
    fora.bravo = 1; await rede({ ida: 40, corta: 1 }); for (let i = 0; i < 20; i++) { await manda(1); await wait(1000); }
    fora.bravo = 0; await rede({ ida: 40, var: 30 }); await wait(500); await B.evaluate(() => window.dispatchEvent(new Event('online')));
    await chegou('20 s sem internet', 20000); await vivo('20 s sem internet'); await wait(3000);
    ok(await B.evaluate(() => ONL.st.links[0].ok()), '20 s sem internet: conexão direta de volta');
  }
  if (tem('parado')) { // o aplicativo do convidado congela por 45 s (celular com a tela apagada) e volta
    const c = B.evaluate(() => { const t = performance.now(); while (performance.now() - t < 45000); }); await wait(38000);
    ok(await A.evaluate(() => S.bots[0].gone === 1), 'congelado 45 s: o anfitrião segue sem ele'); await manda(5); await c; await chegou('congelado 45 s', 15000); await wait(2500); await vivo('congelado 45 s');
  }
  if (tem('servidor')) { // conexão direta impossível: tudo pelo Realtime, dentro do teto de 100 por segundo do plano grátis
    await Promise.all(dois.map((p) => p.evaluate(() => { window.RTCPeerConnection = undefined; for (const k in ONL.st.links) { const l = ONL.st.links[k]; if (l.pc) l.pc.close(); } })));
    await wait(4000); const r0 = rtN; for (let i = 0; i < 40; i++) { await manda(1); await wait(250); }
    const ps = (rtN - r0) / 10 * 2; R.servidor_msgs_s = Math.round(ps); ok(ps > 5 && ps < 100, 'pelo servidor: ' + Math.round(ps) + ' mensagens por segundo contando envio e recebimento (teto 100)');
    await chegou('pelo servidor'); await vivo('pelo servidor'); const g = await atraso(B, 8); R.servidor = Object.assign({ ping: await B.evaluate(() => ONL.rttOf(1)) }, g); console.log('pelo servidor', JSON.stringify(R.servidor));
    if (tem('sinal')) { // o canal do servidor morre calado e tem que voltar
      const j = joins.bravo; fora.bravo = 1; await wait(3000); fora.bravo = 0; ws1.bravo.close(); await manda(10); await chegou('canal do servidor caiu e voltou', 15000); ok(joins.bravo > j, 'canal do servidor refeito');
      await vivo('canal do servidor');
    }
  }
  for (const p of dois) ok(!p.errs.length, 'sem erro de página ' + p.errs.slice(0, 2).join(' | '));
  await fs.promises.writeFile(OUT, JSON.stringify(R, null, 1)); await b.close();
  console.log(bad ? bad + ' FALHAS' : 'TUDO OK'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
