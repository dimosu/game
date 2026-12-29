// DUDA: corpo próprio em nove peças no mesmo esqueleto do Marcos, para as mãos dos dois se acharem de verdade.
// Cada situação tem pose sua: parada (respira, ajeita a alça, prende o cabelo, vigia), andar, correr, falar, sentar, abaixar,
// dar a mão, chamar da beirada, segurar o Marcos pendurado fazendo força, erguer ele, perder o fôlego e levar susto.
"use strict";
window.DUDA = ((JOGO) => {
  const K = 90 / 62, G0_ = 322, PI = Math.PI, S = Math.sin, C = Math.cos, g = PI / 180, cl = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, suave = (t) => { t = cl(t, 0, 1); return t * t * (3 - 2 * t); };
  const QUAL = () => "duda"; // peças do Codex: as do Pixelcore foram reprovadas pelo Diego em 28/12
  let bolsa = null; const cBolsa = () => { if (bolsa) return bolsa.c ? bolsa : null; bolsa = {}; const i = new Image(); i.onload = () => { const B = PONTE.G.B, c = document.createElement("canvas"); c.width = i.width; c.height = i.height; c.getContext("2d").drawImage(i, 0, 0); bolsa = B.poe3(c, i.width * .5, 1); B.sobe(...bolsa.c); }; i.src = "noir/pecas/etapas/duda-bolsa.png"; return null; };
  const ALT = .95, NUCA = [16, 7]; // onde o rabo de cavalo prende: subindo pelo osso da cabeça e para trás
  const pronta = () => { if (!window.CORPOS || !window.PONTE || !PONTE.G || !PONTE.G.B) return false; return !!CORPOS.carrega(QUAL()).ok; };
  /** troca o esqueleto antigo pelo do Marcos na primeira vez */
  function veste(q) { if (q._duda) return; const PO = PONTE.G.PO, z = PO.pessoa("marcos"); for (const k of ["esp", "e3", "A", "P", "off", "vel", "falta", "tocos", "furos", "h"]) q[k] = z[k]; q.fase = 0; q.alt = ALT; q._duda = { est: "", st: 9, sn: null, gesto: "", gt: 3 + Math.random() * 4, gi: 0, cab: CABELO.cria({ n: 9, c: 27, laco: 9, abre: 4 }) }; }
  /** palma do Marcos no mundo (l = "P" mão da frente, "L" mão de trás) */
  function palma(l) { const PO = PONTE.G.PO, J = PO.J, p = JOGO().player, i = PO.M.id["mao" + l], L = PO.M.os[i].L * .55; return [p.x * K + (p.face || 1) * (J.P[i][0] + C(J.A[i]) * L), (G0_ - p.y) * K + J.h + J.P[i][1] + S(J.A[i]) * L]; }
  function anima(q, dt, tempo, v) {
    const B = PONTE.G.B, e = q.e3, { id, os } = e, T = e.rest.slice(), P = q.P, D = q._duda, s0 = tempo + (q.sem || 0), corre = v > 150, anda = v > 5, W = (n, a, k = 1) => { T[id[n]] = mix(T[id[n]], a * g, k); };
    const est = q.senta ? "senta" : q.segura ? "segura" : q.agacha ? q.chama ? "chama" : "agacha" : corre ? "corre" : anda ? "anda" : q.susto > 0 ? "susto" : q.folego > 0 ? "folego" : q.fala ? "fala" : "para";
    if (q.susto > 0) q.susto -= dt; if (q.folego > 0) q.folego -= dt;
    if (est !== D.est) { D.sn = D.est ? q.A.slice() : null; D.sh = q.h; D.st = 0; D.est = est; D.gesto = ""; D.dur = est === "segura" ? .12 : est === "corre" || est === "anda" ? .16 : .26; } D.st += dt;
    const braco = (l, b, a, m = a) => { W("braco" + l, b); W("ante" + l, a); W("mao" + l, m); }, res = S(s0 * 2), peito0 = os[id.peito].a0 / g, cab0 = os[id.cabeca].a0 / g, tr = (inc, cab = inc * .35) => { W("peito", peito0 - inc); W("cabeca", cab0 - cab); };
    let cg = null, h, treme = 0; const vv = (q.senta || q.agacha || q.segura) ? 0 : v;
    if (vv > 5) { const m = corre ? "corre" : "anda", a = corre ? 1 : .86; q.fase += vv / (q.alt || 1) * dt / B.tamanhoPasso("marcos", m, a); cg = B.pernas(e, T, { m, a, fase: q.fase }); const f = q.fase * PI * 2;
      // quadril gira com a passada, o tronco responde ao contrário e a bolsa pesa num ombro
      if (corre) { tr(17 + S(f * 2) * 2.4, 5 - S(f * 2 + .6) * 2); W("bacia", os[id.bacia].a0 / g + S(f) * 5); for (const l of "LP") { const s = S(f + PI / 2) * (l === "P" ? -1 : 1), x = s * 46; braco(l, -92 + x - 8, -92 + x - 8 + 82 + s * 12); } }
      else { tr(4 + S(f * 2) * 1.1, 1 + S(f * 2 + .8) * 1.2); W("bacia", os[id.bacia].a0 / g + S(f) * 3.4); for (const l of "LP") { const s = S(f + PI / 2) * (l === "P" ? -1 : 1), x = s * 21; braco(l, -91 + x, -91 + x + 13 + Math.max(0, x) * .8); } } }
    else if (est === "senta") { for (const l of "LP") { const o = l === "L" ? 5 : 0; W("coxa" + l, -6 + o); W("canela" + l, -91 - o); T[id["pe" + l]] = os[id["pe" + l]].plano; braco(l, -64 + res, -14 + res, -16); } tr(3 + res * .6, 2 - S(s0 * .6) * 4); }
    else if (est === "agacha" || est === "chama") { // um joelho no chão
      W("coxaL", -14); W("canelaL", -96); W("coxaP", -100); W("canelaP", -172); T[id.peL] = os[id.peL].plano; W("peP", -120);
      if (est === "chama") { const b = S(s0 * 7.4), v_ = .5 + .5 * b; tr(30 + b * 3, 6 + S(s0 * 2.3) * 4); braco("P", -8 + b * 5, mix(4, 62, v_), mix(-8, 84, v_)); braco("L", -52, -16, -6); treme = .5; } else { tr(26 + res, 10 + S(s0 * .9) * 5); braco("P", -62, -30); braco("L", -70, -14); } }
    else if (est === "segura") { // pé calçado na beirada, corpo inteiro contra o peso dele. puxa: 0 pendurado, 1 em pé
      const u = q.segura.puxa || 0, a = cl((q.segura.aperto || 0) / .16, 0, 1), so = suave((u - .55) / .45), f = S(a * PI); D.forca = mix(D.forca || 0, .4 + f * .6, .3); treme = (1 - so) * (.7 + D.forca);
      W("coxaP", mix(16, -72, so)); W("canelaP", mix(-74, -88, so)); T[id.peP] = os[id.peP].plano + mix(8, 0, so) * g; W("coxaL", mix(-104, -108, so)); W("canelaL", mix(-174, -124, so)); T[id.peL] = os[id.peL].plano - mix(52, 10, so) * g;
      tr(mix(50, 27, cl(u * 1.6, 0, 1)) - f * 11 - so * 34, mix(26, 14, u) - f * 13); }
    else { cg = B.pernas(e, T, { m: "anda", a: 0, fase: 0, abre: est === "susto" ? 13 : est === "folego" ? 11 : 5 });
      if (est === "folego") { const r = S(s0 * 5.2); tr(40 + r * 4, 12 + r * 5); W("coxaP", -70); W("canelaP", -108); W("coxaL", -88); W("canelaL", -118); braco("P", -78 + r * 2, -58); braco("L", -84 + r * 2, -64); }
      else if (est === "susto") { const u = suave(D.st / .12); tr(-9 * u, -12 * u); braco("P", mix(-90, -28, u), mix(-80, 58, u)); braco("L", mix(-90, -44, u), mix(-80, 40, u)); treme = 1; }
      else if (est === "fala") { // fala com as mãos: aponta, abre a palma, conta nos dedos. Nunca as duas iguais
        const c = Math.floor(s0 / 2.1) % 4, u = suave((s0 % 2.1) / .4) * suave((2.1 - s0 % 2.1) / .4), b = S(s0 * 4.6) * 6; tr(3 + S(s0 * 1.9) * 2.2, -1 + S(s0 * 3.3) * 3.2 + S(s0 * 1.3) * 2); const A = [[-58, 28, 44, -88, -70], [-34, 12, 6, -92, -74], [-66, 46, 62, -70, 34], [-82, -40, -20, -86, -62]][c]; braco("P", mix(-86, A[0] + b * .5, u), mix(-66, A[1] + b, u), mix(-62, A[2] + b * 1.6, u)); braco("L", mix(-93, A[3], u), mix(-78, A[4] - b * .7, u)); }
      else { // parada: peso muda de perna, respira, vigia; de vez em quando ajeita a alça ou prende o cabelo
        const pe = S(s0 * .37); W("coxaP", -88 + pe * 4); W("canelaP", -92 - Math.max(0, pe) * 9); W("coxaL", -95 - pe * 3); W("canelaL", -99 - Math.max(0, -pe) * 9); tr(1.5 + res * 1.1 + pe * 1.6, S(s0 * .53) * 6 - res * .8); braco("P", -92 + res * 1.6 + pe * 2, -74 + res * 2); braco("L", -96 - pe * 2, -82 + res * 1.4); D.gt -= dt; if (D.gt < 0) { D.gesto = ["alca", "cabelo", "vigia"][D.gi++ % 3]; D.g0 = D.gesto === "vigia" ? 2.2 : 1.7; D.gt = D.g0 + 5 + Math.random() * 6; D.gT = 0; } } }
    for (const n of ["peito", "cabeca", "bracoP", "bracoL"]) if (treme) T[id[n]] += S(s0 * 41 + n.length * 2.1) * treme * 1.1 * g;
    if (D.gesto && est === "para") { D.gT += dt; const u = suave(D.gT / .35) * suave((D.g0 - D.gT) / .4); if (D.gT > D.g0) D.gesto = ""; else if (D.gesto === "vigia") { T[id.cabeca] += S(D.gT * 2.8) * 9 * u * g; T[id.peito] += 3 * u * g; } else { B.fk(e, T, 0, 0, P); const cb = D.gesto === "cabelo", b = P[id.cabeca], alvo = cb ? [b[0] - 3, b[1] + 13] : [P[id.peito][0] + 7, P[id.peito][1] + 19 + S(D.gT * 9) * 1.4], T2 = T.slice(); chega(B, e, T2, P, "P", alvo[0], alvo[1], cb ? 1 : -1); for (const n of ["bracoP", "anteP", "maoP"]) T[id[n]] = B.lerpA(T[id[n]], T2[id[n]], u); } }
    if (q.golpeT > 0) { const u = 1 - q.golpeT / .42, s = u < .35 ? u / .35 : 1 - (u - .35) / .65, l = q.lado ? "L" : "P"; T[id["braco" + l]] = mix(T[id["braco" + l]], 4 * g, s); T[id["ante" + l]] = mix(T[id["ante" + l]], 2 * g, s); T[id["mao" + l]] = T[id["ante" + l]]; T[id.peito] -= s * 11 * g; }
    if (D.sn && D.st < D.dur) { const u = suave(D.st / D.dur); for (let i = 0; i < T.length; i++) T[i] = B.lerpA(D.sn[i], T[i], u); } else D.sn = null;
    B.fk(e, T, 0, 0, P); h = cg && !D.sn ? B.assenta(e, T, cg, { P }) : -B.baixo(e, T, P); if (corre && cg) h += Math.max(0, S(q.fase * 4 * PI - .9)) * 3; B.fk(e, T, 0, 0, P); q.h = D.sh != null && D.st < D.dur ? mix(D.sh, h, suave(D.st / D.dur)) : h;
    // mãos que se encontram: do mundo para o corpo dela
    const loc = (w) => [(w[0] - q.x * K) * (q.face || 1) / q.alt, (w[1] - (q.sy || 0)) / q.alt - q.h];
    q.mk = cl((q.mk || 0) + (q.mao ? dt : -dt) / .4, 0, 1); if (q.mk > 0 && !q.segura) { const l = loc(palma("P")), T2 = T.slice(); chega(B, e, T2, P, "P", l[0], l[1], -1); const u = suave(q.mk); for (const n of ["bracoP", "anteP", "maoP"]) T[id[n]] = B.lerpA(T[id[n]], T2[id[n]], u); B.fk(e, T, 0, 0, P); }
    if (q.segura) { const s = q.segura, pg = suave(s.pega || 0), z = [s.x, s.y]; for (const l of "LP") { const w = palma(s.uma ? "L" : l), a = loc([mix(z[0], w[0], pg) + (s.uma && l === "P" ? 2 : 0), mix(z[1] + (l === "L" ? 5 : 0), w[1], pg) + (s.uma && l === "P" ? 3 : 0)]); chega(B, e, T, P, l, a[0], a[1], -1); } }
    q.A = T;
  }
  /** braço inteiro até o ponto (x, y do corpo). sinal -1 cotovelo para baixo, 1 para cima. Se faltar braço, o tronco vai junto */
  function chega(B, e, T, P, l, x, y, sinal) { const { id, os } = e, a = id["braco" + l], b = id["ante" + l], m = id["mao" + l], L3 = os[m].L * .55; for (let k = 0; k < 5; k++) { B.fk(e, T, 0, 0, P); const am = T[b], wx = x - C(am) * L3, wy = y - S(am) * L3, d = Math.hypot(wx - P[a][0], wy - P[a][1]) - os[a].L - os[b].L; if (d > 0 && sinal < 0) T[id.peito] -= Math.min(.12, d * .012); B.dobra(e, T, a, b, P, wx, wy, sinal); T[m] = T[b]; } B.fk(e, T, 0, 0, P); }
  function desenha(q, PL, CO, dt, tempo, v) {
    veste(q); const G = PONTE.G, B = G.B; q.sem = q.sem || Math.random() * 9; anima(q, dt, tempo, v * K); if (!B.celula()) return; const vb = CORPOS.carrega(QUAL()), D = q._duda, id = q.e3.id, f_ = q.face || 1;
    B.ossos(q.e3, q.A, q.P, { some: () => true, depois(i, o, p, a) { const c = vb.sub[i]; if (!c) return; const l = o.lado === "L" ? .7 : 1; B.peca(c, vb.o[i], B.esc3, p[0], p[1], a - vb.a[i], [l, l, l]);
      if (i === id.bracoP - 1) { const bo = cBolsa(); if (bo) { // a bolsa pende da alça: atrasa quando ela anda, bate no quadril e volta
        const D = q._duda, ax = q.x * K + q.h * 0, vx = dt > 0 ? cl((ax - (D.bx == null ? ax : D.bx)) / dt * f_, -260, 260) : D.bv || 0; D.bx = ax; const ac = cl((vx - (D.bv || 0)) / Math.max(dt, .008), -900, 900); D.bv = vx; D.bw = (D.bw || 0) + (-70 * (D.ba || 0) - 6 * (D.bw || 0) - ac * .03 - vx * .02 + S(q.fase * PI * 4) * (Math.abs(vx) > 5 ? 9 : 0)) * dt; D.ba = cl((D.ba || 0) + D.bw * dt, -.7, .7); const b = q.P[id.bacia]; B.peca(bo.c, bo.o, B.esc3, b[0] - 4, b[1] + 1, D.ba, [1, 1, 1]); } } } });
    const [pl, s] = B.plano(q.x * K, q.h * q.alt + (q.sy || 0), q.z, q.face, { cor: G.claro, rug: .75, e: q.alt }), c = q.P[id.cabeca], a = q.A[id.cabeca], f = q.face || 1, x = c[0] + C(a) * NUCA[0] - S(a) * NUCA[1], y = c[1] + S(a) * NUCA[0] + C(a) * NUCA[1];
    CABELO.passo(D.cab, dt, q.x * K + f * x * q.alt, (y + q.h) * q.alt + (q.sy || 0), q.vento || S(tempo * .7) * 7, f, q.vento ? .5 : 0); CABELO.poe(D.cab, PL, q.z - .5, G.claro); PL.push(pl); CO.push(s);
  }
  return { pronta, desenha, palma };
})(() => S);
