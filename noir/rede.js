// CHEFES NO ONLINE. O anfitrião luta por eles e manda o estado umas dez vezes por segundo; o convidado só desenha.
// O que voa (bala, serra, pneu, disco, onda, feixe) cada aparelho move sozinho e só confere se pegou o próprio jogador.
// O chefe caça quem está mais perto: durante o passo dele, S.player é trocado pelo alvo (com) e o golpe vai para a pessoa certa (desvia).
// Mensagem: ["qzv", "e", estado] do anfitrião; ["qzv", "x", quem, dx] puxão; ["qzv", "cego", quem]; do convidado ["qzv", "usa", o quê, i] e ["qzv", "cam", i, dano, lado].
"use strict";
window.CHEFEON = (() => {
  const ligado = () => typeof ONL !== "undefined" && ONL.live(), guest = () => ligado() && ONL.guest(), host = () => ligado() && ONL.host();
  /** as lutas andam na partida e também na pausa do online, que não para o mundo */
  const roda = () => S.mode === "play" || S.mode === "pause" && ligado();
  const manda = (...d) => ONL.mz(["qzv", ...d]);
  // ---------- quem o chefe caça ----------
  let eu0 = null; const puxa = {};
  const alvo = (z) => host() && z ? bossTgt(z) || S.player : S.player, eu = () => !eu0;
  /** roda f com S.player trocado por quem o chefe q está caçando */
  function com(q, f) {
    const a = alvo(q); if (!a || a === S.player || eu0) return f();
    const p = S.player, x = a.x; eu0 = p; S.player = a; try { return f(); } finally { S.player = p; eu0 = null; if (a.remote && Math.abs(a.x - x) > .01) { puxa[a.slot] = (puxa[a.slot] || 0) + a.x - x; a.x = x; } }
  }
  /** desfaz a troca durante f: o que é conferido no próprio jogador deste aparelho */
  function meu(f) { if (!eu0) return f(); const a = S.player, p = eu0; S.player = p; eu0 = null; try { return f(); } finally { S.player = a; eu0 = p; } }
  /** hurtPlayer chamado durante a troca: machuca o parceiro que era o alvo */
  function desvia(d, kb) { if (!eu0) return false; const a = S.player; meu(() => hurtActor(a, d, kb)); return true; }
  /** alguém chutando perto de x? devolve quem foi */
  const chuta = (x, r) => { for (const p of ligado() && S.players || [S.player]) if (p && !p.dead && !p.out && p.kickT > 0 && Math.abs(p.x - x) < r) return p; return null; };
  /** no convidado a explosão é só desenho no mundo e machuca só quem joga ali; o resto o anfitrião resolve */
  function explode(x, y, r, dz, dp) {
    if (!guest()) return window.explode ? window.explode(x, y, r, dz, dp) : 0; S.fxOnly = 1; try { window.explode(x, y, r, 0, 0); } finally { S.fxOnly = 0; }
    const p = S.player, m = r * CONFIG.explosives.playerFrac, d = Math.hypot(p.x - x, p.y - 30 - y); if (dp && !p.dead && d < m) hurtPlayer(Math.round(dp * (1 - d / m * .6)), (Math.sign(p.x - x) || 1) * (140 + 200 * (1 - d / m)));
  }
  // ---------- empacotar ----------
  const red = (v) => Math.round(v * 100) / 100;
  function copia(v, n) { const t = typeof v; if (v == null) return null; if (t === "number") return Number.isFinite(v) ? red(v) : 0; if (t === "string" || t === "boolean") return v; if (t !== "object" || n <= 0 || v.nid || v.nodeType) return undefined;
    if (Array.isArray(v)) { const r = v.map((x) => copia(x, n - 1)); return r.some((x) => x === undefined) ? undefined : r; } if (Object.getPrototypeOf(v) !== Object.prototype) return undefined; const r = {}; for (const k in v) { const x = copia(v[k], n - 1); if (x !== undefined) r[k] = x; } return r; }
  function pega(o, fora) { const r = {}; for (const k in o) { if (k[0] === "_" || fora.has(k)) continue; const v = copia(o[k], 2); if (v !== undefined) r[k] = v; } return r; }
  const N = (...l) => new Set(l), F_V = N("z", "d", "bat", "pn", "alvo"), F_AG = N("z", "at", "fila"), F_AT = N("pos", "dono", "perks", "ator", "alt"), F_ME = N("z", "solta", "fila", "ate", "quem", "ws"), F_G = N("dono", "feriu", "b", "f", "pp", "cd", "bz", "aoCair", "acerta", "guia", "de");
  const F_X = N(), CORPO = ["agach", "alto", "figT", "inc", "mira", "brilho", "lerdo", "afunda", "vil", "nome", "sc", "emerge", "bs", "phase"], corpo = (z) => { const r = { i: z.nid }; for (const k of CORPO) if (z[k] !== undefined) r[k] = copia(z[k], 2); if (z.ex) r.ex = pega(z.ex, F_X); return r; };
  // o que voa em linha reta ou em arco vai inteiro uma vez só; depois basta o número
  let ditos = new Map(); const voa = (l, solto) => l.map((o) => { const n = ditos.get(o.i) || 0; ditos.set(o.i, n + 1); return n > 1 && solto(o) ? o.i : pega(o, F_G); });
  function estado() {
    const V = VILOES.V, A = AGENTE.A, G = MECHA.A, e = {}, zs = []; for (const z of S.zs) if (z.nid && z.state !== "dead" && (z.vil || z === S.boss)) zs.push(corpo(z)); if (zs.length) e.z = zs;
    if (V && V.z && V.z.nid) { e.v = Object.assign(pega(V, F_V), { z: V.z.nid, bat: V.bat.map((b) => b.nid), pn: V.pn.map((o) => pega(o, F_X)) }); if (V.id === "adega") { e.v.al = V.alvo ? ADEMIR.P.indexOf(V.alvo) : -1; e.p = ADEMIR.P.map((o) => pega(o, F_X)); e.ds = ADEMIR.DS.map((o) => pega(o, F_X)); } }
    if (A) e.a = Object.assign(pega(A, F_AG), { z: A.z.nid, look: A.at.ator, at: pega(A.at, F_AT), fora: ATOR.lista.has(A.at) ? 0 : 1 }); const D = AGENTE.D; if (D && D.state !== "dead") e.d = { i: D.nid, inc: red(D.inc || 0), alvo: copia(D.alvo, 1) };
    if (AGENTE.pj.length) e.pj = voa(AGENTE.pj.filter((o) => o.i), (o) => o.k !== "gran"); if (AGENTE.sat.length) e.s = AGENTE.sat.map((o) => pega(o, F_X)); if (AGENTE.premio) e.pm = pega(AGENTE.premio, F_X);
    if (G) e.m = Object.assign(pega(G, F_ME), { z: G.z ? G.z.nid : 0, sol: G.solta ? G.solta.i : 0 });
    if (GOLPES.lista.length) e.g = voa(GOLPES.lista, (o) => !o.guia && !o.segue && o.tipo !== "jato").map((r, i) => { const o = GOLPES.lista[i]; if (typeof r === "object") { if (o.dono) r.dn = o.dono.nid || 0; if (o.tipo === "jato") r.b = copia(o.b, 1); } return r; });
    const l = LENTE.rede(); if (l) e.l = l; if (ESTILO.escT > 0) e.esc = red(ESTILO.escT); return Object.keys(e).length ? e : null;
  }
  // ---------- convidado: do pacote para os módulos ----------
  const acha = (i) => i ? S.zs.find((z) => z.nid === i) || null : null; let vistos = new Set(), run = "", fimCaixa = -9, boss = null, ultimo = "";
  /** junta a lista que veio com a que está voando aqui. Longe demais do lugar certo: corrige */
  function junta(velha, nova, faz) { const m = new Map(velha.map((o) => [o.i, o])), r = [], dela = new Set(); for (const n of nova) { const i = typeof n === "object" ? n.i : n; dela.add(i); let o = m.get(i); if (!o) { if (typeof n !== "object" || vistos.has(i)) continue; vistos.add(i); r.push(faz ? faz(n) : n); continue; } if (typeof n === "object") { const x = o.x, y = o.y, b = o.bateu, f = o.foi, perto = n.x != null && Math.abs(n.x - x) < 26 && Math.abs((n.y || 0) - (y || 0)) < 26; Object.assign(o, n); if (perto) { o.x = x; o.y = y; } o.bateu = b; o.foi = f; } r.push(o); } for (const o of velha) if (!dela.has(o.i) && o.t < .25) r.push(o); return r; }
  const SUAVE = ["g1", "g2", "s1", "s2", "inc", "baixa", "lanc", "joelho", "cab", "fase", "anda", "pisa"];
  function poe(e) {
    if (run !== S.runId) { run = S.runId; vistos = new Set(); boss = null; }
    for (const c of e.z || []) { const z = acha(c.i); if (!z || z.state === "dead") continue; for (const k of CORPO) if (k === "alto" || k === "agach" || k === "inc") z["_r" + k] = c[k] || 0; else z[k] = c[k]; if (c.ex) z.ex = Object.assign(z.ex || {}, c.ex); }
    const v = e.v, V0 = VILOES.V, vz = v && acha(v.z); if (vz) { const V = V0 && V0.z === vz ? V0 : { z: vz, pn: [], bat: [] }; const { pn, bat, z, al, ...resto } = v; Object.assign(V, resto); V.d = ROTEIRO[V.id] && ROTEIRO[V.id].vilao || {}; V.pn = junta(V.pn, pn); V.bat = bat.map((i) => acha(i) || V0 && V0.bat.find((b) => b.nid === i)).filter(Boolean); VILOES.V = V; if (V.id === "adega") { const P = e.p || []; V.alvo = P[al] || null; ADEMIR.poe(V, P, junta(ADEMIR.DS, e.ds || [])); } } else if (V0 && !v) { VILOES.V = null; ADEMIR.poe(null, [], []); }
    const a = e.a, A0 = AGENTE.A; let A = null; if (a) { const at = A0 && A0.at.ator === a.look ? A0.at : ATOR.entra(ATOR.novo(a.look, a.at.x || 0, { umaMao: 1 })), { at: t, look, z, fora, ...resto } = a; A = Object.assign(A0 || {}, resto, { at, fila: [] }); A.z = acha(z) || A.z || { x: t.x, y: t.y, state: "dead" }; const x = at.x; Object.assign(at, t); if (Math.abs(at.x - x) < 40) at._x = at.x, at.x = x; else at._x = at.x; at.dono = A.z; if (fora) ATOR.sai(at); } else if (A0) ATOR.sai(A0.at);
    const D = e.d ? acha(e.d.i) : null; if (D) { D.inc = e.d.inc; D.alvo = e.d.alvo; }
    let pm = e.pm || null; const p0 = AGENTE.premio; if (p0 && p0.st === "conta" && p0.t > 2.4) { /* daqui a pouco ela explode aqui também */ if (!pm) pm = p0; } if (pm && !p0 && S.t - fimCaixa < 2) pm = null; if (p0 || pm) fimCaixa = S.t; if (pm && p0) pm = Math.abs((pm.t || 0) - p0.t) < .3 && pm.st === p0.st ? p0 : Object.assign(p0, pm);
    AGENTE.poe({ A, D, premio: pm, pj: junta(AGENTE.pj, e.pj || []), sat: (e.s || []).map((o, i) => { const w = AGENTE.sat[i]; return w && Math.abs(w.t - o.t) < .3 && Math.abs(w.x - o.x) < 20 ? Object.assign(w, { x: o.x }) : o; }) });
    GOLPES.lista = junta(GOLPES.lista, e.g || [], (o) => { const r = Object.assign({}, o, { zd: 0, dono: acha(o.dn) }); if (o.tipo === "jato") r.de = () => r.b; return r; });
    const g = e.m, G0 = MECHA.A; if (g) { const { z, sol, ...resto } = g, G = G0 || MECHA.novo(g.x, g.face, g.modo), x = G.x, guarda = {}; for (const k of SUAVE) guarda[k] = G[k]; Object.assign(G, resto); G._x = G.x; if (Math.abs(G.x - x) < 60) G.x = x; G._t = {}; for (const k of SUAVE) if (G0 && typeof guarda[k] === "number" && typeof G[k] === "number") { G._t[k] = G[k]; G[k] = guarda[k]; } G.z = acha(z); G.solta = sol ? GOLPES.lista.find((o) => o.i === sol) || null : null; MECHA.poe(G); }
    else if (G0) { if (G0.st === "conta" && G0.t > 1.8) { explode(G0.x, 282, 92, 0, 34); MECHA.solta(G0.x, 9); try { cashBurst(G0.x, 282, 4000, 20); } catch (x) {} } MECHA.poe(null); }
    if (e.l) LENTE.rede(e.l); ESTILO.escT = e.esc || 0;
    // barra de vida e chegada
    const b = (e.z || []).map((c) => acha(c.i)).find((z) => z && z.state !== "dead" && z.vil && !/^(antena|drone)$/.test(z.vil)); if (b && b !== boss && (!S.boss || S.boss.state === "dead" || !S.boss.boss)) { boss = b; S.boss = b; S.bossSpawned = 1; b.seen = 1; try { UI.bossShow(b); UI.toast(b.nome || "CHEFE", "#ff4a5a"); SFX.roar(0); } catch (x) {} }
    ultimo = JSON.stringify([!!v, !!a, !!g]);
  }
  // ---------- a cada passo ----------
  let env = 0, vazio = 0, anunc = null;
  function passo(dt) {
    if (!ligado() || !S.player || !window.PONTE || !PONTE.on) return;
    if (host()) {
      const b = S.boss; if (b && b.vil && b !== anunc) { anunc = b; try { UI.toast(b.nome || "CHEFE", "#ff4a5a"); SFX.roar(0); } catch (e) {} }
      if ((env -= dt) > 0) return; env = ONL.fxDireto() ? .1 : .2; for (const s in puxa) { if (Math.abs(puxa[s]) > .1) manda("x", +s, red(puxa[s])); delete puxa[s]; }
      const e = estado(); if (e) { vazio = 4; manda("e", e); } else { ditos.clear(); if (vazio > 0) { vazio--; manda("e", {}); } } return; }
    const k = 1 - Math.exp(-dt * 16); for (const z of S.zs) { if (z._ralto != null) z.alto = Math.abs(z._ralto - (z.alto || 0)) > 260 ? z._ralto : (z.alto || 0) + (z._ralto - (z.alto || 0)) * k; if (z._ragach != null) z.agach = (z.agach || 0) + (z._ragach - (z.agach || 0)) * k; }
    const A = AGENTE.A; if (A && A.at._x != null) { const x = A.z && A.z.state !== "dead" && A.z.nid && S.zs.includes(A.z) ? A.z.x : A.at._x; A.at.x += (x - A.at.x) * k; }
    const G = MECHA.A; if (G) { const x = G.z ? G.z.x : G._x; if (x != null) G.x += (x - G.x) * k; if (G._t) for (const q in G._t) G[q] += (G._t[q] - G[q]) * k; }
    if (puxado) { const d = Math.abs(puxado) < .3 ? puxado : puxado * k; puxado -= d; S.player.x = clamp(S.player.x + d, M().inner[0] + 10, M().inner[1] - 10); }
    // caiu ou foi embora
    if (boss) { const b = boss; if (b.state === "dead") { boss = null; if (S.boss === b) try { bossDefeated(b); } catch (e) { console.warn("chefe", e); } } else if (!S.zs.includes(b)) { boss = null; if (S.boss === b) { S.boss = null; try { UI.bossHide(); cashBurst(b.x, 292, b.vil === "agente" ? 1500 : 0, 10); } catch (e) {} } } }
  }
  let puxado = 0;
  function rede(m, quem) {
    const k = m[1]; if (!S.player || !window.PONTE || !PONTE.on) return;
    if (k === "e") { if (guest()) poe(m[2]); return; }
    if (k === "x") { if (guest() && m[2] === ONL.st.me) puxado += m[3]; return; } if (k === "cego") { if (m[2] === ONL.st.me) ESTILO.cega(1.9); return; } if (k === "adr") { ADRENA.liga(clamp(+m[2] || 0, 0, 9)); return; }
    if (!host()) return; const p = (S.bots || []).find((b) => b.slot === quem);
    if (k === "cam") LENTE.tomou(m[2] | 0, clamp(+m[3] || 0, 0, 3), Math.sign(m[4]) || 1); else if (k === "usa") { if (m[2] === "maleta") AGENTE.pegou(m[3] | 0); else if (m[2] === "mecha" && p) MECHA.usa({ i: m[3] | 0 }, "edge", p); }
  }
  return { ligado, guest, host, roda, manda, alvo, eu, com, meu, desvia, chuta, explode, passo, rede, estado };
})();
