// Mecanicas do jogo base portadas para o noir: folego, esquiva, parry, bloqueio e desvio dos zumbis, dinheiro e arma no chao, missoes da arena e texto na cena.
// Distancias do original x 1,45 (la o Marcos tem 62 px, aqui 90). Quem usa: jogo.js (movimento), combate.js (golpes) e itens.js (arena).
"use strict";
function MECANICAS(G) {
  const { P, som, R, D, cl, plano, tex } = G, W = D.WEAP, rnd = (a, b) => a + R() * (b - a), pick = (a) => a[R() * a.length | 0], $ = (s) => document.querySelector(s);
  Object.assign(P, { folego: 100, folT: 0, exausto: 0, esqT: 0, esqD: 1, esqCd: 0, inv: 0, apara: 0, apCd: 0, coT: 0, coCd: 0, coBateu: 0, puloT: 0, semFol: 0 });
  // ================= texto na cena =================
  const TX = []; function texto(x, y, t, cor = "#ecd9ac", g = 1) { let e = TX.find((q) => q.t <= 0); if (!e) { if (TX.length > 23) e = TX.reduce((a, b) => a.t < b.t ? a : b); else { e = { el: document.createElement("span") }; $("#textos").append(e.el); TX.push(e); } } Object.assign(e, { x, y, t: g > 1 ? 1 : .8, t0: g > 1 ? 1 : .8 }); e.el.textContent = t; e.el.style.color = cor; e.el.style.fontSize = 2.1 * g + "vh"; }
  function pinta() { for (const e of TX) { if (e.t <= 0) { if (e.on) { e.el.style.opacity = 0; e.on = 0; } continue; } const u = 1 - e.t / e.t0, s = MOTOR.naTela(G.cam, e.x, e.y + 20 * (1 - (1 - u) * (1 - u)), 10); e.on = 1; e.el.style.opacity = Math.min(1, e.t / e.t0 * 2.4); e.el.style.left = s[0] * 100 + "%"; e.el.style.top = s[1] * 100 + "%"; } }
  // ================= folego =================
  const FOL = { max: 100, corre: 11, volta: 28, espera: .45, min: 12, chute: 8, esquiva: 12 };
  function gasta(n) { if (P.livre && P.infinita) return true; if (P.folego < n * .5 || P.exausto) { P.semFol = .4; som("nega", .4); return false; } P.folego = Math.max(0, P.folego - n); P.folT = FOL.espera; if (P.folego <= 0) cansa(); return true; }
  function cansa() { if (P.exausto) return; P.exausto = 1; som("cansado", .8); }
  // chamado pelo movimento: diz se da para correr neste quadro
  function correr(quer, dt) { if (!quer) return false; if (P.exausto) return false; if (Math.abs(P.v) > 90) { P.folego -= FOL.corre * dt; P.folT = FOL.espera; if (P.folego <= 0) { P.folego = 0; cansa(); return false; } } return true; }
  // ================= esquiva =================
  const ESQ = { t: .26, v: 440, inv: .32, cd: 1.1 };
  function esquiva(q) { if (P.esqT > 0 || P.esqCd > 0 || P.y > 0 || P.q || P.coT > 0) return false; if (!gasta(FOL.esquiva)) return false; P.esqD = q || P.d; P.esqT = ESQ.t; P.esqCd = ESQ.cd; P.inv = Math.max(P.inv, ESQ.inv); P.pente = 0; P.golpe = 0; P.chuteT = 0; som("k_pulo", .5); som("roupa", .8);
    for (let i = 0; i < 12; i++) G.part.push({ x: P.x + rnd(-8, 8), y: 2, z: P.z + rnd(0, 8), s: rnd(1, 2.4), c: [.5, .52, .56], a: .35, vx: -P.esqD * rnd(20, 90), vy: rnd(8, 40), g: 120, vida: rnd(.25, .5), luz: 1, cres: 5 }); return true; }
  const velEsq = () => P.esqD * ESQ.v * (.55 + .45 * Math.sin(Math.min(1, (1 - P.esqT / ESQ.t) * 1.1) * Math.PI));
  // ================= parry =================
  // Apertar golpe, chute ou coronhada bem na hora em que o ataque chega. Segurar o botao nao vale; apertar sem parar tambem nao.
  const JAN = .24; function arma() { P.apara = P.apCd > 0 ? 0 : JAN; P.apCd = .5; }
  const frente = (x) => (x - P.x) * P.d > -10;
  function faisca(x, y, n = 16) { for (let i = 0; i < n; i++) G.part.push({ x, y, z: 16, s: rnd(.7, 1.5), c: [9, 6.4, 2.6], a: 1, vx: rnd(-190, 190), vy: rnd(-40, 190), g: 330, vida: rnd(.18, .5), ch: 1, dx: 1.6 }); G.CB.luz(x, y, 150, [1, .8, .45], 6, .16, 26); }
  // devolve true quando o ataque de z foi aparado (sem dano)
  function apara(z, forte) { if (!(P.apara > 0) || P.q || P.morto || !frente(z.x)) return false; P.apara = 0; P.apCd = 0; P.inv = Math.max(P.inv, .3); P.folego = Math.min(FOL.max, P.folego + 15); P.exausto = 0; const x = P.x + P.d * 24, y = P.y + (z.rasteja || z.baixo ? 24 : 62); faisca(x, y, 22); som("ferro", 1, x); som("taco", .8, x); G.congela(.11); G.cam.treme = Math.max(G.cam.treme, 5); texto(x, y + 34, "APAROU", "#ffe08a", 1.35); solta(z); z.sob = z.tonto = z.chefe ? .8 : z.ab === "brute" ? 1.1 : 1.5; z.dx = P.d * (z.chefe ? 30 : z.ab === "brute" ? 70 : 170); if (z.e3.id.peito != null) { z.vel[z.e3.id.peito] += 6; if (z.e3.id.cabeca != null) z.vel[z.e3.id.cabeca] += 5; } if (forte && !z.chefe && z.ab !== "brute") G.CB.derruba(z, P.d * 90, 60, z.e3.raiz, 1, .5); prog("apara"); return true; }
  // cancela o ataque em andamento
  function solta(z) { z.a = "anda"; z.at = 0; z.tel = 0; z.carga = 0; z.salto = 0; z.cd = Math.max(z.cd, .6); }
  // golpe do Marcos que pega o zumbi armando o ataque
  function interrompe(z, chute) { const arm = z.tel > 0 || z.a === "ataca" && !z.bateu; if (!arm || z.hp <= 0) return; if (z.chefe) { if (!chute) return; solta(z); z.sob = z.tonto = .8; G.cam.treme = Math.max(G.cam.treme, 5); texto(z.x, z.alt + 14, "INTERROMPEU", "#ffb35c", 1.2); faisca(z.x - P.d * 12, 60); som("ferro", .8, z.x); return; } if (z.ab === "brute" && !chute) return; solta(z); }
  // lata e chinelo voltam para quem jogou
  function rebate(q) { if (!(P.apara > 0) || q.mau === "acido" || !frente(q.x)) return false; P.apara = 0; P.apCd = 0; P.inv = Math.max(P.inv, .2); q.vx = P.d * 420; q.vy = 40; q.g0 = 160; q.t = 1.6; q.volta = 1; faisca(q.x, q.y, 14); som("taco", 1, q.x); G.congela(.06); texto(q.x, q.y + 22, "REBATEU", "#ffe08a", 1.2); prog("apara"); return true; }
  // ================= defesa dos zumbis =================
  // ao armar um golpe branco: o zumbi da frente pode levantar a guarda
  function guarda(m) { const n = G.onda; let z = null, b = m.reach + 24; for (const o of G.Z) { const d = (o.x - P.x) * P.d; if (o.cena === G.cena && o.hp > 0 && d > -8 && d < b) { b = d; z = o; } } if (!z || !z.e3.bip || z.q || z.rasteja || z.chefe || z.levanta > 0 || z.sob > 0 || z.tel > 0 || z.a === "ataca" || (z.bloqCd || 0) > G.tempo || z.falta.has(z.e3.id.anteP) || z.falta.has(z.e3.id.anteL)) return; const p = cl(.05 + (n - 1) * .035, 0, .32) + (z.v0 === "pedreiro" ? .15 : 0) + (z.ab === "brute" ? .2 : 0); if (R() < p) { z.bloq = m.time * .9 + .1; z.bloqCd = G.tempo + rnd(3, 5); } }
  function bloqueou(z, x, y) { som("ferro", .9, x); som("tabua", .5, x); faisca(x, y, 10); texto(x, z.alt + 12, "BLOQUEOU", "#b9c4d6"); P.v = -P.d * 210; G.cam.treme = Math.max(G.cam.treme, 3); }
  // tiro: da onda 3 em diante alguns abaixam. Devolve true se a bala passou
  function desvia(z) { if (z.desv > .28) return true; const n = G.onda; if (z.desv > 0 || n < 3 || z.hp <= 0 || !z.e3.bip || z.q || z.rasteja || z.chefe || z.ab === "brute" || z.levanta > 0 || z.sob > 0 || z.tel > 0 || z.a === "ataca" || z.manca.L || z.manca.P || (z.desvCd || 0) > G.tempo) return false; z.desvCd = G.tempo + rnd(2.5, 4.5); const p = cl((n - 2) * .035, 0, .28) * (z.ab === "leap" ? 1.3 : 1); if (R() > p) return false; z.desv = .6; texto(z.x, z.alt + 10, "DESVIOU", "#b9c4d6"); som("roupa", .8, z.x); return true; }
  // ================= dinheiro no chao =================
  const DR = { vida: 20, pega: 24, ima: 46, vel: 380, junta: 26, max: 28 }, notas = [];
  function larga(x, y, v) { if (v <= 0) return; const j = notas.find((n) => n.cena === G.cena && n.y <= 2 && Math.abs(n.x - x) < DR.junta); if (j) { j.v += v; j.t = DR.vida; return; } if (notas.length >= DR.max) { const a = notas.shift(); G.ganha(a.v); } notas.push({ cena: G.cena, x: cl(x, G.esq + 12, G.larg - 12), y: Math.max(4, y), z: rnd(2, 14), v, vx: rnd(-60, 60), vy: rnd(120, 200), t: DR.vida, f: R() * 6 }); }
  function pegaNota(n) { n.t = -1; G.ganha(n.v); som("k_moedas", .5, n.x); texto(n.x, 58, "+ R$ " + Math.round(n.v), "#d9bd7c"); }
  // ================= arma no chao =================
  const armas = [], CAB = 8; function largaArma(w, dx = 60) { if (!w) return; if (armas.length >= CAB) armas.shift(); armas.push({ cena: G.cena, w, x: P.x + P.d * 16, y: P.y + 46, vx: P.d * dx, vy: 120, a: 0, va: P.d * rnd(3, 6), d: P.d, t: 45, np: .8 }); som("ferro", .5); }
  function soltaMao() { const w = P.ws[P.slot]; if (!w || P.coT > 0 || P.golpe > 0) return; const cheias = P.ws.filter(Boolean).length; if (cheias < 2) { G.aviso("É A ÚNICA ARMA"); return; } P.ws[P.slot] = null; P.pente = 0; largaArma(w, 110); P.slot = P.ws.findIndex(Boolean); P.pronto = 1.2; P.rec = .25; G.aviso("LARGOU " + W[w.id].name); }
  function noChao() { return armas.find((a) => a.cena === G.cena && a.np <= 0 && a.fim && Math.abs(a.x - P.x) < 34); }
  function levanta(a) { const i = armas.indexOf(a); if (i < 0) return null; armas.splice(i, 1); return a.w; }
  // ================= missoes da arena =================
  const POOL = [{ k: "melee", t: "MATE {n} DE PERTO", n: [8, 15, 25], r: [1000, 1600, 2400] }, { k: "head", t: "{n} ABATES NA CABEÇA", n: [10, 20, 35], r: [900, 1500, 2200] }, { k: "plank", t: "PREGUE {n} TÁBUAS", n: [12, 25, 40], r: [800, 1300, 1900] }, { k: "apara", t: "APARE {n} ATAQUES", n: [3, 6, 10], r: [1200, 2000, 3000] }, { k: "boom", t: "{n} ABATES EXPLOSIVOS", n: [5, 10, 18], r: [1000, 1600, 2400] }, { k: "special", t: "MATE {n} ESPECIAIS", n: [4, 8, 14], r: [1200, 1800, 2600] }, { k: "clean", t: "{n} ONDA SEM CAIR DE 50%", n: [1, 2, 3], r: [1500, 2200, 3000] }, { k: "streak", t: "{n} ABATES NUMA ONDA", n: [15, 25, 35], r: [1000, 1500, 2200] }, { k: "box", t: "USE A GELADEIRA {n}X", n: [1, 2, 3], r: [900, 1400, 2000] }];
  const MI = { on: 0, l: [], nivel: 0, feitas: 0, onda: 0, baixo: 0 }; let vis = "";
  function nova() { const ja = MI.l.map((m) => m && m.k), m = pick(POOL.filter((q) => !ja.includes(q.k))), t = Math.min(2, MI.nivel | 0); return { k: m.k, t: m.t.replace("{n}", m.n[t]), n: m.n[t], r: m.r[t], p: 0 }; }
  function comeca() { MI.on = 1; MI.l = []; MI.nivel = 0; MI.l.push(nova()); MI.l.push(nova()); MI.onda = 0; MI.baixo = 0; }
  function prog(k, n = 1, fixo) { if (!MI.on) return; for (const m of MI.l) { if (!m || m.k !== k || m.ok) continue; m.p = Math.min(m.n, fixo ? Math.max(m.p, n) : m.p + n); if (m.p >= m.n) { m.ok = 2.6; MI.feitas++; MI.nivel = Math.min(2, MI.nivel + .5); G.ganha(m.r); som("k_missao", .8); G.aviso("MISSÃO CUMPRIDA · R$ " + m.r); } } }
  function abate(z, o, cab) { if (o.semGrana) return; if (o.branca || o.chute || o.coronha) prog("melee"); if (cab) prog("head"); if (o.bum) prog("boom"); if (z.ab && z.ab !== "runner" || z.elite) prog("special"); MI.onda++; prog("streak", MI.onda, 1); }
  function fimOnda(ini) { if (ini) { MI.onda = 0; MI.baixo = P.hp < P.max * .5 ? 1 : 0; } else if (!MI.baixo) prog("clean"); }
  // ================= passo do tempo =================
  function anda(dt) {
    for (const k of ["esqT", "esqCd", "inv", "apara", "apCd", "coT", "coCd", "puloT", "semFol"]) P[k] = Math.max(0, P[k] - dt); if ((P.folT -= dt) < 0) P.folego = Math.min(FOL.max, P.folego + FOL.volta * dt); if (P.exausto && P.folego >= FOL.min) P.exausto = 0;
    if (P.esqT > 0) for (const y of [26, 48, 66]) G.part.push({ x: P.x - P.esqD * 14, y: P.y + y + rnd(-5, 5), z: P.z - 2, s: 1, c: [.62, .68, .8], a: .16, vx: 0, vy: 0, vida: .12, luz: 1, dx: P.esqD * 20, dy: 0 });
    if (P.hp < P.max * .5) MI.baixo = 1; for (const e of TX) if (e.t > 0) e.t -= dt; pinta();
    for (const n of notas) { n.t -= dt; if (n.y > 1 || n.vy > 0) { n.vy -= 505 * dt; n.x += n.vx * dt; n.y += n.vy * dt; if (n.y <= 1) { n.y = 1; n.vy = 0; n.vx = 0; } } if (n.cena !== G.cena || P.morto) continue; const d = P.x - n.x, a = Math.abs(d); if (a < DR.pega && P.y < 40) pegaNota(n); else if (a < DR.ima && n.y <= 1) n.x += Math.sign(d) * Math.min(a, DR.vel * dt); } for (let i = notas.length; i--;) if (notas[i].t <= 0) notas.splice(i, 1);
    for (const a of armas) { a.t -= dt; a.np -= dt; if (!a.fim) { a.vy -= 505 * dt; a.x = cl(a.x + a.vx * dt, G.esq + 20, G.larg - 20); a.y += a.vy * dt; a.a += a.va * dt; if (a.y < 3) { a.y = 3; if (a.vy < -60) { som("k_osso", .4, a.x); a.vy *= -.25; a.vx *= .4; a.va *= -.4; } else { a.fim = 1; a.a = Math.round(a.a / Math.PI) * Math.PI; } } } } for (let i = armas.length; i--;) if (armas[i].t <= 0) armas.splice(i, 1);
    if (MI.on) for (let i = 0; i < 2; i++) if (MI.l[i].ok && (MI.l[i].ok -= dt) <= 0) MI.l[i] = nova(); }
  function visor() { const f = $("#folego"); f.style.width = P.folego + "%"; f.parentNode.className = P.semFol > 0 ? "sem" : P.exausto ? "exa" : P.folego > 99 ? "cheio" : ""; const t = MI.on ? MI.l.map((m) => m.t + "  " + m.p + "/" + m.n + "|" + (m.ok ? 1 : 0)).join("#") : ""; if (t === vis) return; vis = t; const e = $("#missoes"); e.innerHTML = ""; if (t) for (const q of t.split("#")) { const [a, b] = q.split("|"), d = document.createElement("div"); d.textContent = a; if (+b) d.className = "ok"; e.append(d); } }
  function desenha(L) { for (const n of notas) if (n.cena === G.cena && (n.t > 5 || n.t * 6 % 2 > 1)) { const t = n.v < 100 ? tex.g_moeda : tex.g_nota; L.push(plano(t, n.x - t.w / 2, n.y, n.z, { p: { cor: [.72, .72, .7, .03] } })); }
    for (const w of armas) if (w.cena === G.cena && (w.t > 8 || w.t * 6 % 2 > 1)) { const o = G.texArma(w.w.id), g = G.ARMA[w.w.id].grip, c = Math.cos(w.a), s = Math.sin(w.a), k = w.d, x0 = -g[0] * k, y0 = -(o.h - g[1]); L.push({ tex: o, o: [w.x + x0 * c - y0 * s, w.y + x0 * s + y0 * c, 12], u: [o.w * k * c, o.w * k * s, 0], w: [-o.h * s, o.h * c, 0], vira: k < 0, rug: .5, cor: G.claro }); } }
  function limpa() { notas.length = armas.length = 0; for (const e of TX) e.t = 0; Object.assign(P, { esqT: 0, esqCd: 0, inv: 0, apara: 0, apCd: 0, coT: 0, coCd: 0, puloT: 0, folego: 100, exausto: 0 }); }
  return { texto, gasta, correr, esquiva, velEsq, arma, apara, interrompe, solta, rebate, guarda, bloqueou, desvia, faisca, larga, notas, pegaNota, armas, largaArma, soltaMao, noChao, levanta, MI, comeca, prog, abate, fimOnda, anda, visor, desenha, limpa, FOL, ESQ };
}
