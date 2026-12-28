// OS FILMES. Cada plano diz a duração, as falas (voz do jogo), os sons e o que a lente vê. Regra: a luz sempre tem fonte, o fundo sempre bate com o lado para onde a pessoa olha.
"use strict";
const ROSTOS = {
  rafa_close: { abre: 7, palpebra: "#a35a30", palpebra2: "#8f4a28", boca: { x: 240, y: 216, w: 74, q: 282, larg: 118, tomba: -.1 }, olhos: [{ x: 186, y: 136, w: 30, h: 13 }, { x: 251, y: 126, w: 36, h: 12 }] },
  marcos_close_dir: { abre: 7, palpebra: "#a4552f", palpebra2: "#8e4526", boca: { x: 369, y: 218, w: 46, q: 306, larg: 120, curva: 4 }, olhos: [{ x: 302, y: 136, w: 36, h: 15 }, { x: 372, y: 130, w: 27, h: 14 }] },
  rafa_porta: { abre: 5, palpebra: "#9c5530", palpebra2: "#86442a", boca: { x: 262, y: 180, w: 58, q: 221, larg: 104, tomba: -.05 }, olhos: [{ x: 260, y: 121, w: 32, h: 11 }] },
  duda_close: { abre: 6, palpebra: "#8d4a28", palpebra2: "#7a3d22", boca: { x: 279, y: 219, w: 44, q: 272, larg: 104 }, olhos: [{ x: 223, y: 148, w: 38, h: 15 }, { x: 286, y: 145, w: 32, h: 15 }] },
  marcos_arma: { abre: 5, palpebra: "#a4552f", palpebra2: "#8e4526", boca: { x: 318, y: 149, w: 36, q: 210, larg: 96, curva: 3 }, olhos: [{ x: 265, y: 94, w: 32, h: 11 }, { x: 313, y: 91, w: 22, h: 12 }] },
  otavio: { abre: 5, palpebra: "#b8775a", palpebra2: "#a06248", boca: { x: 228, y: 196, w: 56, q: 246, larg: 104 }, olhos: [{ x: 185, y: 117, w: 28, h: 13 }, { x: 246, y: 119, w: 28, h: 13 }] }
};
VIDRO.festa_fundo = (X, Y, r, g, b) => (r + g + b < 110 && ((X > 65 && X < 135 && Y > 160 && Y < 250) || (X > 545 && X < 600 && Y > 100 && Y < 135)) ? 255 : 0);
VIDRO.porta_fora = (X, Y, r, g, b) => (Y % 37 < 6 ? 128 : 0); VIDRO.porta_dentro = (X, Y) => (X > 165 && X < 580 && Y > 60 && Y < 420 ? 90 : 0); VIDRO.moto_pe = () => 0;
const BECO = { vx: 380, vy: 190, e: 218, d: 556, ch: 330, dist: 1500, ceu: (X, Y) => { if (Y >= 100 || X < 246 || X > 520) return false; const D = A.beco_dia.d.data, i = (Math.max(0, Y | 0) * A.beco_dia.w + (X | 0)) * 4; return D[i + 2] > 170 && D[i + 2] > D[i] + 8; }, dceu: 3600, corCeu: [.6, .66, .74, .1] }, LADEIRA = { vx: 380, vy: 330, e: 300, d: 470, ch: 372, dist: 2600, ceu: (X, Y) => Y < 330 && X > 150 && X < 640 && A.ladeira.d.data[(Y * 760 + X) * 4 + 2] > 118 && Math.abs(A.ladeira.d.data[(Y * 760 + X) * 4] - A.ladeira.d.data[(Y * 760 + X) * 4 + 2]) < 34, dceu: 5200, perto: 420 };
const ceuTarde = (c, k = 1, o = {}) => fundo(c, "ceu_tarde", 0, -1120, -2700, 3500, { cor: [1.02 * k, .92 * k, .95 * k, .16], cheio: 1, ...o });
const contraluz = (c, x, y, z, i = 5, cor = [1, .6, .28], r = 3200) => c.luzes.push({ x, y, z, r, c: cor, i, flash: 1, som: 1, limpo: 1 });
const parab = (t, a, b, h) => { const u = seg(a, b, t); return 4 * h * u * (1 - u); };

// ================= PRÓLOGO: ABERTURA =================
/** a laje no fim da tarde; a bola vai e volta entre os dois */
function laje(c) { ceuTarde(c); fundo(c, "laje_fundo", 0, -200, -140, 900); hora(c, "tarde"); contraluz(c, 620, 420, -1500, 4); luz(c, -420, 260, 520, 1200, [1, .76, .56], 1.5); graos(c, "poeira", -100, 500, 70); return c; }
const VOLTA = 2.6, bolaVai = (t) => { const u = (t % VOLTA) / VOLTA; return u < .46 ? [mix(-10, 112, u / .46), 34 * 4 * (u / .46) * (1 - u / .46)] : u < .54 ? [112, 0] : [mix(112, -10, (u - .54) / .46), Math.abs(Math.sin((u - .54) / .46 * 9.4)) * 16 * (1 - (u - .54) / .46)]; };
function a1(t) {
  const u = suave(0, 7.2, t), c = laje(novo(t, lente(mix(-70, 8, u), mix(66, -4, suave(0, 5, t)), mix(960, 700, u)))), y = -78, T = segura(t, 24), [bx, by] = bolaVai(T + .1), ph = ((T + .1) % VOLTA) / VOLTA;
  const pr = ph < .1 ? 1 - ph / .1 : ph > .92 ? (ph - .92) / .08 : 0, pm = Math.max(0, 1 - Math.abs(ph - .5) / .09);
  fig(c, "menino_r", -62, y - 6 + Math.round(3 * pr), -92, 165, { pende: .03 * pr }); fig(c, "menino_m", 150, y - 6 - Math.round(3 * pm), -92, 108, { pende: -.05 * pm, f: .7 }); fig(c, "bola", bx, y - 6 + by, -84, 15, { resp: 0 });
  c.planos.push(chapa(tx("laje_fundo"), 250, -260, 330, 330, 180, { uv: [.72, .25, 1, .55], cor: [.35, .25, .25, 0] })); c.foco = foco(-92, 200, 500, 900); return c;
}
/** a mãe na laje de cima: contraluz, dois dedos na boca */
function a2(t) {
  const c = novo(t, lente(mix(26, -6, suave(0, 4, t)), mix(-70, 22, sai(0, 3, t)), mix(900, 850, t / 4))); ceuTarde(c, 1.05, { uv: [.1, 0, .75, .65] }); hora(c, "tarde"); contraluz(c, 420, 360, -900, 7); luz(c, -360, -60, 640, 900, [1, .7, .48], 1.05); const p = parab(t, .8, 1.15, 1) + parab(t, 1.2, 1.5, .8) + parab(t, 1.55, 2.3, 1);
  fig(c, "mae_laje", 46, -262 + Math.round(2 * p), 190, 420, { pende: .006 * p }); for (const [x, w, z, f] of [[-300, 150, 420, 0], [300, 120, 380, 2]]) { const T = segura(t, 10); for (let i = 0; i < 12; i++) { const s = Math.round(Math.sin(T * 1.7 + i * .5 + f) * 3); c.planos.push({ tex: tx("laje_fundo"), uv: [.575 + i * .0075, .335, .5825 + i * .0075, .54], o: [x - w / 2 + i * w / 12 + s, 6, z], u: [w / 12 + 1, 0, 0], w: [-s, 190, 0], cor: [.7, .62, .6, 0] }); } }
  graos(c, "poeira", 0, 460, 60); c.foco = foco(190, 70, 120, 420); return c;
}
/** rente ao chão: a bola largada rola até a lente; os dois, lá atrás, já olham para cima e saem */
function a3(t) {
  const c = novo(t, lente(mix(-10, 14, t / 4.4), -96, 860)); ceuTarde(c); fundo(c, "laje_fundo", 0, -266, -424, 1250); c.planos.push({ tex: ASF(), uv: [0, 0, 2, .7], o: [-1100, -150, 720], u: [2200, 0, 0], w: [0, 0, -1145], n: [0, 1, 0], rug: .85, cor: [1.9, 1.5, 1.25, 0] }); hora(c, "tarde"); contraluz(c, 560, 330, -1300, 7); luz(c, -300, 60, 700, 700, [1, .72, .5], .8);
  const T = segura(t, 24), x = mix(-190, 54, sai(0, 2.7, T)), h = [[0, .42, 46], [.42, .75, 22], [.75, .98, 9]].reduce((a, [p, q, k]) => a + (T >= p && T < q ? parab(T, p, q, k) : 0), 0), gira = -(x + 190) / 34; bolaGira(c, x, -150 + h, 330, 68, gira);
  const s = seg(2.0, 3.7, T), an = s > 0 && s < 1 ? Math.abs(Math.sin(T * 11)) * 7 : 0; pe(c, -40 + s * s * 620, -148, -210, 130, 18); fig(c, "meninos_ouvem", -40 + s * s * 620, -146 + an, -210, 250, { pende: s ? .05 : 0 }); graos(c, "poeira", 0, 500, 60); c.foco = entre(foco(330, 60, 60, 330), foco(-210, 60, 60, 700), suave(.9, 1.5, t) - suave(2.7, 3.3, t)); return c;
}
let BOLAS = null; function bolaGira(c, x, y, z, d, a) { if (!BOLAS) { BOLAS = []; const m = A.bola, S = 96; for (let q = 0; q < 24; q++) { const o = new ImageData(S, S), k = q / 24 * 6.2832, s = Math.sin(k), e = Math.cos(k); for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const u = i - 47.5, v = j - 47.5; if (u * u + v * v > 47 * 47) continue; const X = Math.round(e * u + s * v + m.w / 2 - .5), Y = Math.round(-s * u + e * v + m.h / 2 - .5); if (X < 0 || Y < 0 || X >= m.w || Y >= m.h) continue; const p = (Y * m.w + X) * 4, b = (j * S + i) * 4; for (let n = 0; n < 4; n++) o.data[b + n] = m.d.data[p + n]; } BOLAS.push(MOTOR.textura(deDados(o, S, S))); } } const q = ((Math.round(-a / 6.2832 * 24) % 24) + 24) % 24; fig(c, "bola", x, y, z, d, { tex: BOLAS[q], resp: 0 }); }
/** beco: por cima dos ombros dos três */
function becoCena(t, cam) { const c = novo(t, cam); corredor(c, "beco_dia", BECO); hora(c, "dia"); luz(c, 120, 640, -560, 1500, [1, .84, .58], 2.4, { dir: un([-.22, -1, .06]), cone: .87, som: 1 }); luz(c, 0, 200, 640, 900, [.7, .78, .95], .55); graos(c, "poeira", -600, 300, 60); vapor(c, [[0, -60, -500, 90, 420, 60, 4]], .16, [1, .85, .62]); return c; }
const PB = pisoCorr(BECO);
function a4(t) {
  const u = suave(0, 5.2, t), c = becoCena(t, lente(mix(-14, 4, u), mix(34, -14, u), mix(960, 860, u))), a = mix(0, 20, u); pe(c, 96, PB, -470, 70, 14); fig(c, "menino_medo", 96, PB + 2, -470, 200, { f: .4 });
  noQuadro(c, "costas_1", -262 + a, -416, 470, 500, { f: 0 }); noQuadro(c, "costas_2", -66 + a * .4, -384, 520, 440, { f: 1.3 }); noQuadro(c, "costas_3", 258 - a, -426, 450, 500, { f: 2.1 }); luz(c, -260, 160, 260, 560, [1, .82, .58], 1.4, { flash: 1 }); luz(c, 260, 160, 260, 560, [1, .82, .58], 1.4, { flash: 1 });
  c.foco = entre(foco(430, 90, 90, 420), foco(-470, 260, 400, 1100), suave(.7, 1.7, t)); return c;
}
/** o mais velho chega correndo por trás do primeiro, freia com a mão aberta e o corte cai já na barreira: ele na frente, o caçula atrás, os três recuando */
const CHEGA = 1.02; let RCORRE = null;
function quadroCorre(q) { if (!RCORRE) { const m = A.r_corre; RCORRE = [0, 1, 2, 3].map((i) => { const k = tela(300, m.h); k.getContext("2d").drawImage(m.c, -i * 300, 0); return MOTOR.textura(k); }); } return RCORRE[q]; }
function a5(t) {
  if (t < CHEGA) {
    const c = becoCena(t, lente(mix(4, 26, t / CHEGA), mix(-40, -46, t / CHEGA), 860)), T = segura(t, 24), k = Math.min(1, T / .62), freia = T >= .62, x = freia ? mix(-14, -4, sai(.62, .8, T)) : mix(-330, -14, k), q = freia ? 3 : [0, 1, 2, 1][Math.floor(T * 11) % 4], h = 330, w = h * 300 / A.r_corre.h; pe(c, 96, PB, -470, 70, 14); fig(c, "menino_medo", 96, PB + 2, -470, 200, { f: .4 });
    pe(c, x, PB, -330, 110, 18); c.planos.push(chapa(quadroCorre(q), x - w / 2, PB + 2, -330, w, h, { rug: .8 }));
    const r = sai(.66, 1.02, T); noQuadro(c, "costas_1", -352 - 14 * r, -420, 470, 500, { f: 0 }); noQuadro(c, "costas_2", -196 - 26 * r, -400, 520, 440, { f: 1.3, pende: -.03 * r }); noQuadro(c, "costas_3", 236 + 46 * r, -430, 450, 500, { f: 2.1, pende: .03 * r }); luz(c, -260, 160, 260, 560, [1, .82, .58], 1.4, { flash: 1 }); luz(c, 260, 160, 260, 560, [1, .82, .58], 1.4, { flash: 1 }); c.foco = foco(-330, 200, 260, 1000); return c;
  }
  t -= CHEGA; const r = suave(.9, 3.4, t), c = becoCena(t, lente(mix(-10, 4, suave(0, 4.2, t)), mix(-66, -36, suave(0, 4.2, t)), mix(790, 690, sai(0, 4.2, t)))); c.luzes[0].z = -420; pe(c, 0, PB, -400, 170, 22); fig(c, "rafa_defende", 0, PB + 2, -400, 300, { resp: 2.4 });
  noQuadro(c, "costas_2", -236 - 80 * r, -392 - 10 * r, 400, 430, { f: .6, cor: [.8, .8, .85, 0] }); noQuadro(c, "costas_1", -352 - 60 * r, -404 - 14 * r, 330, 460, { cor: [.8, .8, .85, 0] }); noQuadro(c, "costas_3", 284 + 70 * r, -404 - 14 * r, 330, 460, { f: 1, cor: [.8, .8, .85, 0] }); c.foco = foco(-400, 160, 260, 1000); return c;
}
/** o corte na sobrancelha e o meio sorriso */
function a6(t) {
  const c = becoCena(t, lente(mix(-22, 10, suave(0, 7.4, t)), mix(-10, 4, t / 7.4), mix(880, 800, suave(0, 7.4, t)))); noQuadro(c, "rafa_menino_close", -30 + c.cam.x * .3, -188, 560, 356, { pende: .012 * suave(4.6, 5.6, t) }); luz(c, 300, 230, 120, 700, [1, .8, .5], 3.2, { flash: 1 }); luz(c, -240, 40, 620, 620, [.86, .86, .95], .75); luz(c, 180, 80, 560, 520, [1, .8, .55], .9); c.foco = foco(c.cam.d - 560, 90, 130, 480); return c;
}
// ---------- a festa ----------
const LAMP = []; for (let i = 0; i < 26; i++) LAMP.push([-560 + i * 45, i]);
function festa(c, k = 1, cor = "crepusculo") { cor === "noite" ? ceuTarde(c, .1, { cor: [.06, .085, .17, .05] }) : ceuTarde(c, .8); fundo(c, "festa_fundo", 0, -214, -430, 1180, cor === "noite" ? { cor: [.42, .46, .68, 0] } : {}); c.planos.push({ tex: ASF(), uv: [0, 0, 2, .8], o: [-900, -214, 520], u: [1800, 0, 0], w: [0, 0, -950], n: [0, 1, 0], piso: [.2, 3, .7, 1] }); hora(c, cor);
  luz(c, 10, -20, -380, 520, [1, .66, .34], 2.6 * k); for (const [x, i] of LAMP) { const alt = (j) => 186 - 60 * Math.sin((j % 9) / 9 * Math.PI), y = alt(i), b = (i * 7) % 5 ? 1 : .8; c.planos.push(chapa(LAMPT(), x, y, -170, 7, 7, { cor: k < .5 ? [.1 + .95 * b * k, .09 + .7 * b * k, .08 + .4 * b * k, .4 * k] : [1.05 * b, .8 * b, .5 * b, .2], cheio: 1 })); c.planos.push({ tex: FIO(), o: [x + 3, y + 6, -171], u: [45, alt(i + 1) - y, 0], w: [0, 1.6, 0], cheio: 1 }); if (i % 5 === 2) luz(c, x, y - 4, -160, 430, [1, .68, .36], 1.35 * k); }
  luz(c, -260, 210, 420, 800, [1, .7, .42], 1.5 * k); luz(c, 300, 230, 380, 800, [1, .66, .36], 1.3 * k); return c; }
let LT = null, FT = null; const LAMPT = () => { if (LT) return LT; const k = tela(7, 7), g = k.getContext("2d"); g.fillStyle = "#ffdf9a"; g.fillRect(2, 1, 3, 5); g.fillRect(1, 2, 5, 3); g.fillStyle = "#fff6d8"; g.fillRect(3, 2, 1, 3); return LT = MOTOR.textura(k); }, FIO = () => { if (FT) return FT; const k = tela(4, 2), g = k.getContext("2d"); g.fillStyle = "#17120f"; g.fillRect(0, 0, 4, 2); return FT = MOTOR.textura(k); };
/** gente da festa: cada pessoa é recortada da fileira e tem o próprio compasso */
const POVO = [[0, .115], [.115, .235], [.235, .34], [.34, .455], [.455, .61], [.61, .725], [.725, .845], [.845, 1]];
function povo(c, L, y, z, h) { const m = A.festa_povo; L.forEach(([q, x, f, e = 1, vira = 0]) => { const [a, b] = POVO[q], T = segura(c.t + f, 8), s = Math.sin(T * 3.4), hh = h * e, w = hh * (b - a) * m.w / m.h; c.planos.push({ tex: tx("festa_povo"), nor: nor("festa_povo"), uv: vira ? [b, 0, a, 1] : [a, 0, b, 1], o: [x - w / 2, y + Math.round(Math.abs(s) * 2), z], u: [w, 0, 0], w: [s * 3, hh, 0], rug: .8, vira }); }); }
function b1(t) {
  const u = suave(0, 5.2, t), c = festa(novo(t, lente(mix(-60, 34, u), mix(34, -8, u), mix(980, 860, u)))); povo(c, [[1, -340, 0], [4, -215, .6, 1.02], [2, -120, 1.1], [3, 170, .3], [0, 270, 1.7, 1.04, 1], [6, 370, .8]], -206, -250, 236); povo(c, [[7, -420, .2, 1.05, 1], [5, 330, .5, .92], [6, -300, 1.5, 1.05]], -212, -60, 262);
  const r = Math.max(0, Math.sin(segura(t, 8) * 4.2)) * suave(.4, 1, t) * (1 - suave(3.6, 4.6, t)); fig(c, "mesa", 0, -232 + Math.round(r * 2), 210, 330, { resp: 1.6 }); graos(c, "poeira", 0, 460, 50); c.foco = foco(210, 110, 130, 620); return c;
}
/** o sorriso do Rafael acaba antes da frase */
function b2(t) {
  const c = festa(novo(t, lente(mix(20, -12, t / 4.6), 6, mix(900, 810, suave(0, 4.6, t)))), .9); povo(c, [[1, 160, 0], [4, 300, .6], [2, -300, 1.1], [6, -190, .8]], -214, -200, 270); rosto("rafa_close", ROSTOS.rafa_close, { pisca: piscadas(t, [.7, 2.9]) }); const b = suave(3.3, 4, t); noQuadro(c, "rafa_close", 26 + c.cam.x * .3, -200 - 4 * b, 560, 372, { tex: RO.rafa_close.tex, pende: -.01 * b });
  luz(c, 330, 160, 160, 620, [1, .62, .3], 3, { flash: 1 }); luz(c, -260, 80, 640, 700, [1, .76, .52], 1.15); c.foco = foco(c.cam.d - 560, 90, 130, 480); return c;
}
function b3(t) { const c = festa(novo(t, lente(mix(0, 10, t / 2.6), mix(6, 0, t / 2.6), mix(900, 850, t / 2.6))), .9); povo(c, [[1, 160, 0], [4, -200, .6]], -214, -200, 270); noQuadro(c, "relogio", 44, -196 + mix(-14, 0, sai(0, .5, t)), 520, 380, { resp: .5 }); luz(c, -260, 200, 560, 640, [1, .74, .46], 1.7); luz(c, 260, 60, 220, 560, [1, .6, .3], 2, { flash: 1 }); c.foco = foco(c.cam.d - 520, 90, 90, 420); return c; }
const V = (t, v, q, tx, m) => [t, v, q, tx, m];
/*FIM_ABRE*/
filme("prologo.abre", {
  arte: ["ceu_tarde", "laje_fundo", "beco_dia", "festa_fundo", "festa_povo", "menino_r", "menino_m", "bola", "mae_laje", "meninos_ouvem", "costas_1", "costas_2", "costas_3", "menino_medo", "rafa_defende", "r_corre", "rafa_menino_close", "mesa", "rafa_close", "relogio"],
  sombra: ["menino_r", "menino_m", "bola", "mae_laje", "meninos_ouvem", "costas_1", "costas_2", "costas_3", "menino_medo", "rafa_defende", "rafa_menino_close", "mesa", "rafa_close", "relogio"],
  planos: [
    { d: 7.2, entra: 1.4, faz: a1, falas: [V(1.7, "v070c6f633", "MARCOS", "Meu irmão é cinco anos mais velho que eu. Quando a gente é pequeno, isso é um século.")], sons: [[.02, "bola_chute", .5, -.2], [1.22, "bola_chute", .35, .2], [2.52, "bola_chute", .5, -.2], [3.82, "bola_chute", .32, .2], [5.12, "bola_chute", .5, -.2], [6.42, "bola_chute", .32, .2]] },
    { d: 4, faz: a2, falas: [V(2.75, "v1c1a97c3e", "MARCOS", "Minha mãe assobiava e os dois largavam a bola.")], sons: [[.8, "assobio", .75, .1]] },
    { d: 4.4, faz: a3, sons: [[.02, "bola_quica", .8, -.2], [2, "pes_correm", .7, .3]] },
    { d: 4.9, faz: a4, falas: [V(.6, "vcfa595324", "MARCOS", "Eu era o menor da rua. Um dia três me cercaram no beco.")] },
    { d: 4.9, faz: a5, falas: [V(1.45, "v9943e9818", "RAFAEL", "Fica atrás de mim.", "rua")], sons: [[.02, "pes_correm", .75, -.2], [.66, "tecido", .5, 0]] },
    { d: 7.4, faz: a6, falas: [V(.5, "vb420db893", "MARCOS", "Ele abriu a sobrancelha nesse dia. E me botou o apelido: Marcão."), V(5.2, "v207533466", "MARCOS", "Pra ver se eu crescia.")] },
    { d: 5.2, faz: b1, falas: [V(1.3, "v734a7fef5", "MARCOS", "Domingo. Festa de despedida da minha mãe.")], sons: [[.7, "brinde", .6, .1]] },
    { d: 4.6, faz: b2, falas: [V(1.3, "v44df2e691", "MARCOS", "Eu achei que era só dela.")] },
    { d: 2.6, sai: .5, faz: b3, sons: [[.05, "tecido", .5, .1], [.4, "relogio", 1, 0]] }
  ],
  sons: [{ t: 0, som: "laje_tarde", vol: .8, ate: 15.8, laco: 1, sobe: 1.2 }, { t: 15.4, som: "beco", vol: .7, ate: 33, laco: 1, sobe: .5 }, { t: 32.6, som: "lugar_festa", vol: .55, ate: 42.4, laco: 1, sobe: .8 }, { t: 42.4, som: "lugar_festa", vol: .16, ate: 45.2, laco: 1, sobe: .3 }, { t: .3, som: "m_infancia", vol: .62, ate: 41.6, sobe: 1.5, desce: 3 }]
});

// ================= PRÓLOGO: A DESPEDIDA =================
/** a foto: três abraçados; o clarão da máquina vem da frente */
function c1(t) {
  const u = suave(0, 5.4, t), c = festa(novo(t, lente(mix(12, 0, u), mix(10, 2, u), mix(930, 850, u)))); povo(c, [[1, -330, 0], [2, 300, 1.1], [0, -230, .4, 1.04, 1], [5, 380, .5]], -206, -220, 240); const k = t > 4.25 ? Math.exp(-(t - 4.25) * 5) : 0, j = suave(2.9, 3.5, t);
  fig(c, "trio_foto", 0, -236 + 3 * j, 200, 396, { resp: 1.2 }); luz(c, 40, 60, 760, 1500, [.9, .95, 1], 7 * k); c.exp = 1.25 + 1.2 * k; graos(c, "poeira", 0, 460, 40); c.foco = foco(200, 90, 130, 620); return c;
}
/** a imagem nasce do branco, em degraus, dentro da moldura */
let FOTO = null; function fotoTex(k) {
  if (!FOTO) { const cv = tela(180, 180), g = cv.getContext("2d"), b = A.festa_fundo.c, q = A.trio_foto; g.fillStyle = "#4a3550"; g.fillRect(0, 0, 180, 180); g.drawImage(b, 210, 90, 330, 330, 0, 0, 180, 180); g.fillStyle = "rgba(30,16,30,.35)"; g.fillRect(0, 0, 180, 180); g.drawImage(q.c, 40, 0, 616, 458, -8, 34, 196, 146); FOTO = { d: g.getImageData(0, 0, 180, 180), c: tela(180, 180), k: -1 }; FOTO.tex = MOTOR.textura(FOTO.c); }
  const n = Math.round(k * 12) / 12; if (FOTO.k !== n) { FOTO.k = n; const o = new ImageData(180, 180); for (let i = 0; i < 180 * 180; i++) { const s = ((i % 180) * 7 + (i / 180 | 0) * 13) % 11 / 11, m = Math.max(0, Math.min(1, n * 1.7 - s * .5)), l = (FOTO.d.data[i * 4] + FOTO.d.data[i * 4 + 1] + FOTO.d.data[i * 4 + 2]) / 3; for (let q = 0; q < 3; q++) o.data[i * 4 + q] = mix([226, 220, 204][q], mix(l * .7 + 50, FOTO.d.data[i * 4 + q] * .92 + 14, Math.max(0, n * 1.5 - .5)), m); o.data[i * 4 + 3] = 255; } FOTO.c.getContext("2d").putImageData(o, 0, 0); MOTOR.atualiza(FOTO.tex, FOTO.c); } return FOTO.tex;
}
function comFoto(c, n, x, y, z, h, quina, k, o = {}) { fig(c, n, x, y, z, h, o); const m = A[n], e = h / m.h, t = segura(c.t, 8), P = ([ax, ay]) => [x + (ax - m.w / 2) * e + (o.pende || 0) * h * (1 - ay / m.h), y + (m.h - ay) * e * (1 + Math.sin(t * 1.9) * .0028 * (o.resp == null ? 1 : o.resp))], [a, b, d] = quina.map(P); c.planos.push({ tex: fotoTex(k), o: [d[0], d[1], z + .8], u: [b[0] - a[0], b[1] - a[1], 0], w: [a[0] - d[0], a[1] - d[1], 0], rug: .35 }); }
function c2(t) { const c = festa(novo(t, lente(mix(-10, 8, t / 5.8), 0, mix(900, 840, suave(0, 5.8, t)))), .85), s = suave(4.7, 5.7, t); povo(c, [[4, 200, .6], [2, -240, 1.1]], -214, -210, 270); const T = segura(t, 12), ab = t < 1.2 ? Math.sin(T * 16) * 5 * (1 - t / 1.2) : 0;
  comFoto(c, "mao_foto", 34 + ab + 90 * s, -210 - 330 * s * s, 330, 262, [[11, 27], [191, 11], [29, 206]], mix(.55, 1, suave(0, 2.2, t)), { resp: .6 }); luz(c, -260, 200, 640, 800, [1, .8, .56], 1.5); luz(c, 260, 120, 160, 620, [1, .62, .3], 2, { flash: 1 }); c.foco = foco(330, 90, 90, 420); return c; }
/** a promessa: os dois de perfil, frente a frente */
function c3(t) { const u = suave(0, 5.4, t), c = festa(novo(t, lente(mix(-26, 20, u), 4, mix(940, 860, u)))); povo(c, [[6, -20, 0, .94], [1, 60, .8, .94]], -206, -240, 240); const l = suave(4, 4.6, t); fig(c, "dupla_perfil", 0, -262 + Math.round(Math.max(0, Math.sin(segura(t, 8) * 9)) * 2 * l), 190, 420, { resp: 1.2 }); luz(c, 0, 180, 60, 560, [1, .7, .4], 2.6, { flash: 1 }); luz(c, -20, 90, 620, 900, [1, .8, .58], .95); graos(c, "poeira", 0, 460, 40); c.foco = foco(190, 90, 130, 600); return c; }
/** o risco sai da ponta do lápis: a mão é uma camada, o braço é outra, e a ponta segue o traço */
let RISCO = null; function risco(k) {
  if (!RISCO) { const L = [], m = A.assina, mao = (X, Y) => X > 276 && Y < (X < 300 ? 236 + (X - 262) * .32 : 243), a = parte(m, 0, 0, m.w, m.h, (X, Y) => !mao(X, Y)), b = parte(m, 0, 0, m.w, m.h, mao); for (let i = 0; i < 70; i++) { const u = i / 69; L.push([6 + u * 62 + Math.sin(u * 25) * 5, 17 + Math.cos(u * 25) * 9 * (1 - u * .5) + u * 5]); } RISCO = { L, c: tela(80, 40), n: -1, a: MOTOR.textura(a), b: MOTOR.textura(b) }; RISCO.tex = MOTOR.textura(RISCO.c); }
  const n = Math.floor(k * 69); if (n !== RISCO.n) { RISCO.n = n; const g = RISCO.c.getContext("2d"); g.clearRect(0, 0, 80, 40); g.fillStyle = "#2e1d1a"; for (let i = 1; i <= n; i++) { const [x, y] = RISCO.L[i - 1], [X, Y] = RISCO.L[i], q = 1 + Math.ceil(Math.max(Math.abs(X - x), Math.abs(Y - y)) * 2); for (let j = 0; j <= q; j++) { const a = Math.round(x + (X - x) * j / (q || 1)), b = Math.round(y + (Y - y) * j / (q || 1)), U = RISCO.u; if (i > 1 || j) { if (U && a !== U[0] && b !== U[1]) g.fillRect(a, U[1], 1, 1); } g.fillRect(a, b, 1, 1); RISCO.u = [a, b]; } } MOTOR.atualiza(RISCO.tex, RISCO.c); } return RISCO; }
function c4(t) {
  const c = festa(novo(t, lente(mix(-2, 6, t / 3.2), mix(-6, 2, t / 3.2), mix(880, 830, t / 3.2))), .85), T = segura(t, 24), k = seg(.5, 2.3, T), R = risco(k), h = 432, z = 340, x = 30, y = -206, m = A.assina, e = h / m.h, w = m.w * e, N = [232, 252], [px, py] = R.L[Math.floor(k * 69)], q = suave(0, .45, T), f = suave(2.35, 2.9, T), dx = (N[0] + px - 280) - 0, dy = N[1] + py - 249;
  fig(c, "assina", x, y, z, h, { tex: R.a, resp: 0 }); const [ox, oy] = naArte("assina", x, y, h, ...N); c.planos.push(chapa(R.tex, ox, oy - 40 * e, z + .6, 80 * e, 40 * e, { rug: 1 })); c.planos.push(chapa(R.b, x - w / 2 + Math.round((dx + 22 * (1 - q) + 16 * f) * e), y - Math.round((dy - 14 * (1 - q) - 14 * f) * e), z + 5, w, h, { nor: nor("assina"), rug: .75 }));
  luz(c, -240, 220, 620, 800, [1, .8, .56], 1.6); luz(c, 280, 100, 200, 600, [1, .62, .3], 2, { flash: 1 }); c.foco = foco(340, 90, 90, 420); return c;
}
/** a moto desce a ladeira; ele fica */
const PL = pisoCorr(LADEIRA);
function ladeira(c, o = {}) { corredor(c, "ladeira", { ...LADEIRA, ...o }); return c; }
/** a mesma rua antes do Apagão: inteira e varrida */
const ladeiraAntes = (c, o = {}) => { const m = A.ladeira_limpa, a = A.ladeira; corredor(c, "ladeira_limpa", { ...LADEIRA, ceu: (X, Y) => { A.ladeira = m; const v = LADEIRA.ceu(X, Y); A.ladeira = a; return v; }, ...o }); return c; };
function c5(t) {
  const c = ladeiraAntes(novo(t, lente(mix(-16, 14, suave(0, 7.6, t)), mix(-6, 26, suave(0, 7.6, t)), mix(900, 940, t / 7.6))), { corCeu: [.95, .72, .72, .1] }); hora(c, "crepusculo", { ar: { ceu: [.24, .18, .22], cor: [.2, .12, .12] } }); luz(c, 300, 700, -2300, 4200, [1, .56, .3], 5, { limpo: 1 });
  const a = suave(.4, 7.2, t), w = mix(700, 2450, a), z = F - w, y = Math.max(PL, -(LADEIRA.ch - LADEIRA.vy) * LADEIRA.dist / F), h = 250, x = 26 * a + Math.sin(segura(t, 12) * 2.1) * 5 * (1 - a); pe(c, x, y, z, 120, 30); fig(c, "moto_ida", x, y + Math.round(Math.abs(Math.sin(segura(t, 12) * 9)) * 2), z, h, { resp: 0, pende: Math.sin(t * 1.3) * .015 }); const [lx, ly] = naArte("moto_ida", x, y, h, 110, 268); disco(c, lx, ly, z + 2, 13, [1.1, .16, .08], .3); luz(c, lx, ly, z + 26, 170, [1, .16, .08], 1.6);
  vapor(c, [[x + 14, y + 20, z + 60, 26, 40, 20, 5, 30]], .5, [.7, .6, .6]); noQuadro(c, "marcos_costas", -196, -238, 480, 396, { f: .5 }); luz(c, -330, 210, 260, 620, [1, .62, .36], 2.2, { flash: 1 }); graos(c, "poeira", -400, 460, 50); c.foco = entre(foco(z, 500, 700, 1600), foco(F - 480, 90, 120, 460), suave(5, 6.6, t)); return c;
}
const TITULO = (a, b = "") => ({ titulo: [a, b], faz: (t) => { const c = novo(t, lente(0, 0, 900)); chao(c, -200, 200, -200); c.ar = HORAS.noite.ar; c.preto = 1; return c; } });
filme("prologo.leva", {
  arte: ["ceu_tarde", "festa_fundo", "festa_povo", "trio_foto", "mao_foto", "dupla_perfil", "assina", "ladeira_limpa", "moto_ida", "marcos_costas"], sombra: ["trio_foto", "mao_foto", "dupla_perfil", "assina", "moto_ida", "marcos_costas"],
  planos: [
    { d: 5.3, entra: .6, faz: c1, falas: [V(.9, "v70431a8ca", "DONA LÚCIA", "Junta aqui, os dois. Sorri, Rafael.", "rua")], sons: [[4.12, "foto", 1, 0]] },
    { d: 5.8, faz: c2, falas: [V(1.4, "vf72c65d82", "RAFAEL", "Fica comigo. Tu perde tudo.", "rua")], sons: [[4.7, "papel_bolso", .8, .2]] },
    { d: 5.4, faz: c3, falas: [V(.6, "v27219c32d", "RAFAEL", "Eu entrego ela na rodoviária e volto.", "rua"), V(3.4, "v0469fedd4", "MARCOS", "Assina.", "rua")] },
    { d: 3.2, faz: c4, sons: [[.45, "lapis_pele", 1, .1]] },
    { d: 7.6, sai: 1.2, faz: c5, sons: [[.1, "moto_vai", .7, .1], [3.4, "assobio", .34, .15, { longe: 1 }]] },
    { d: 3, ...TITULO("TRÊS HORAS DEPOIS") }
  ],
  sons: [{ t: 0, som: "lugar_festa", vol: .5, ate: 19.8, laco: 1, sobe: .5 }, { t: 19.6, som: "laje_tarde", vol: .7, ate: 28, laco: 1, sobe: .4, desce: 1.5 }, { t: .2, som: "m_despedida", vol: .62, ate: 29.6, sobe: 1.2, desce: 3 }]
});
// ================= PRÓLOGO: A PORTA =================
const BATE = [.12, .62, 1.05, 1.5, 2.3, 2.7, 3.1], tremor = (t, L, f = 5) => { let k = 0; for (const a of L) if (t >= a) k = Math.max(k, Math.exp(-(t - a) * 9)); return [Math.round(Math.sin(t * 90) * f * k), Math.round(Math.cos(t * 77) * f * k)]; };
/** dentro: ele no meio do portão, de frente para a chapa e de costas para nós. Mão esquerda espalmada, punho direito bate no tempo do som. Só o fogo da rua entra, pelas frestas */
function d1(t) {
  const T = segura(t, 24), [sx, sy] = tremor(T, BATE, 3), u = suave(0, 4.2, t), c = novo(t, lente(mix(-14, 10, u) + sx, mix(20, 28, u) + sy, mix(760, 690, u))), W = 1080, k = W / 720, X = (a) => (a - 360) * k, Y = (a) => -262 + (480 - a) * k; fundo(c, "porta_dentro", 0, -262, -60, W); hora(c, "dentro");
  for (const [a, b, w, f] of [[500, 131, 34, 0], [182, 215, 40, 1], [462, 245, 40, 2], [236, 303, 60, 3], [430, 345, 70, 4], [190, 372, 50, 5]]) { const q = arde(t, f); tarja(c, X(a), Y(b), -59, w * k, 2.4, [1 * q, .5 * q, .16 * q], .32); luz(c, X(a + w / 2), Y(b), -30, 230, [1, .46, .15], 1.7 * q); }
  luz(c, 40, -200, 40, 520, [1, .46, .2], 1.1 * arde(t, 3)); luz(c, 250, 130, 30, 460, [1, .46, .18], 2.6 * arde(t, 1), { flash: 1 }); luz(c, -250, 110, 20, 420, [1, .5, .24], 1.15 * arde(t, 2)); luz(c, -160, 190, 620, 760, [.42, .56, .85], 1.25);
  const arma = BATE.some((a) => T >= a - .19 && T < a - .03), g = Math.max(...BATE.map((a) => (t >= a ? Math.exp(-(t - a) * 8) : 0))); fig(c, arma ? "marcos_bate0" : "marcos_bate1", (arma ? 3 : 0) - 2, -152 + Math.round(3 * g), arma ? 6 : -8, 292, { resp: 2 }); graos(c, "poeira", 90, 260, 60 + 60 * g | 0); c.foco = foco(-10, 120, 160, 700); return c;
}
/** a rua do lado de fora: casas, fogo e a horda chegando ao longe */
function ruaFogo(c, k = 1) { fundo(c, "morro2", 0, -260, -1700, 2700, { cor: [.75, .62, .62, 0] }); fundo(c, "fa", -330, -214, -330, 620); fundo(c, "fb", 290, -214, -330, 620); chao(c, -214, 560, -330); hora(c, "fogo"); for (const [x, z, w, h, f] of [[-300, -300, 90, 120, 0], [120, -310, 120, 150, 2], [420, -290, 80, 100, 4]]) fogo(c, x, -214, z, w, h, f, 2.3 * k); graos(c, "brasa", -300, 480, 110); vapor(c, [[-260, 60, -260, 120, 300, 120, 7, 80], [200, 80, -260, 120, 400, 140, 8, 80]], .8, [.5, .3, .22]); return c; }
/** a porta de enrolar da adega vista de lado: a chapa verde corre para o fundo com o ferrolho, depois vem o pilar amarelo */
let CHP = null; const CHAPA_LISA = () => { if (CHP) return CHP; const k = tela(760, 466), g = k.getContext("2d"); g.drawImage(A.trava.c, 0, 35, 760, 233, 0, 0, 760, 233); g.save(); g.translate(760, 0); g.scale(-1, 1); g.drawImage(A.trava.c, 0, 35, 760, 233, 0, 233, 760, 233); g.restore(); return CHP = MOTOR.textura(k); };
function portaLado(c, X, z, e = .6) { const P = (tex, uv, z0, z1, y0, y1) => c.planos.push({ tex, uv, o: [X, y0, z0], u: [0, 0, z1 - z0], w: [0, y1 - y0, 0], n: [1, 0, 0], rug: .5 }), L = 760 * e, b = c.cam.y - 170; P(CHAPA_LISA(), [0, 0, 1, 1], z + 330, z + 330 - L, b, b + 466 * e + 120); P(tx("trava"), [1, 0, 0, 1], z + 330 - L, z + 330 - 2 * L, b - 20, b - 20 + 507 * e + 96); P(tx("festa_fundo"), [.655, .58, .7, .9], z + 330 - 2 * L, z + 330 - 2 * L - 120, b - 60, b + 420); }
function naPorta(t, u, fala, q) { const c = ruaFogo(novo(t, lente(mix(-6, 6, u), 2, q))); for (const [i, x, z, f] of [[0, 90, -250, 0], [2, 170, -270, .4], [4, 250, -240, .7], [5, 330, -280, .2]]) morto(c, "horda3", i, x, -214, z, 200, f, .34); const D = 540, X = c.cam.x - 236 * D / F, z = c.cam.d - D; portaLado(c, X, z); rosto("rafa_porta", ROSTOS.rafa_porta, fala); noQuadro(c, "rafa_porta", -38, -206, D, 392, { tex: RO.rafa_porta.tex, resp: 1.6 }); luz(c, X + 60, 40, z - 60, 420, [1, .5, .18], 1.6 * arde(t, 1)); luz(c, 300, 90, 170, 660, [1, .48, .16], 3.6 * arde(t), { flash: 1 }); luz(c, -60, 210, 620, 760, [.6, .62, .8], .8); luz(c, 150, -80, 600, 560, [1, .5, .2], .9 * arde(t, 2)); c.foco = foco(c.cam.d - 540, 90, 140, 460); return c; }
const d2 = (t) => naPorta(t, t / 2.6, { boca: abreBoca("v0704f5482", t - .6), pisca: piscadas(t, [.2, 2.1]) }, 890);
function d3(t) { const [sx, sy] = tremor(t, [.3], 2), c = novo(t, lente(mix(10, -4, t / 2.2) + sx, sy, mix(880, 850, t / 2.2))); fundo(c, "porta_dentro", -120, -300, -120, 1100, { uv: [0, 0, 1, 1] }); hora(c, "dentro"); rosto("marcos_close_dir", ROSTOS.marcos_close_dir, { boca: abreBoca("v08fa8347a", t - .4), pisca: piscadas(t, [1.5]) }); noQuadro(c, "marcos_close_dir", -14, -204, 560, 380, { tex: RO.marcos_close_dir.tex, resp: 1.8 });
  luz(c, 300, 60, 200, 640, [1, .46, .16], 3.4 * arde(t), { flash: 1 }); luz(c, 220, -40, 600, 640, [1, .5, .2], 1.25 * arde(t, 1)); luz(c, -280, 170, 620, 700, [.45, .6, .9], .6); graos(c, "poeira", 100, 460, 40); c.foco = foco(c.cam.d - 560, 90, 130, 480); return c; }
const d4 = (t) => naPorta(t, t / 3.6, { boca: abreBoca("v80fe1791d", t - .7), pisca: piscadas(t, [.25, 2.9]) }, mix(840, 800, suave(0, 3.6, t)));
/** a mão aberta na porta. um segundo. depois só a marca dela */
let MARCA = null; const marca = () => { if (MARCA) return MARCA; const m = A.mao_porta, d = new ImageData(m.w, m.h); for (let j = 0; j < 300; j++) for (let i = 0; i < 300; i++) { const a = (j * m.w + i) * 4; if (!m.d.data[a + 3] || (i * 3 + j * 5) % 7 > 2 || rnd() < .25) continue; d.data[a] = 26; d.data[a + 1] = 18; d.data[a + 2] = 16; d.data[a + 3] = 255; } return MARCA = MOTOR.textura(deDados(d, m.w, m.h)); };
/** a chapa por fora; k = quanto o ferrolho já correu */
function trancada(c, x, y0, W, k) { const H = W * 507 / 760, x0 = x - W / 2, Pd = (a, b, e, f, z, dx = 0, uv) => { const q = uv || [a, b, e, f]; c.planos.push(chapa(tx("trava"), x0 + a * W + dx, y0 + (1 - f) * H, z, (e - a) * W, (f - b) * H, { uv: q, nor: nor("trava"), rug: .5 })); }; fundo(c, "trava", x, y0, 0, W, { rug: .6 }); const dx = -.093 * W * k; if (k > 0) { Pd(.42, .6, .505, .87, .5, 0, [.02, .6, .105, .87]); Pd(.86, .6, .965, .87, .5, 0, [.12, .6, .225, .87]); Pd(.505, .605, .86, .86, 1); } Pd(.425, .69, .955, .765, 2, dx); if (k > 0) { Pd(.605, .645, .645, .8, 3); Pd(.77, .645, .805, .8, 3); } }
function d5(t) {
  const u = suave(0, 7.6, t), c = novo(t, lente(mix(-44, -20, u), mix(26, 4, u), mix(900, 800, u))), s = suave(3.9, 5.2, segura(t, 24)), L = suave(4.4, 6, t); trancada(c, 0, -330, 980, 1); hora(c, "fogo", { ar: { cor: [.06, .03, .025], k: .4 } }); const h = 457, x = 53, y = -273; if (s > 0) c.planos.push(chapa(marca(), x - h * A.mao_porta.w / A.mao_porta.h / 2, y, 1.2, h * A.mao_porta.w / A.mao_porta.h, h));
  if (s < 1) fig(c, "mao_porta", x + 260 * s * s, y - 250 * s * s - 14 * suave(3.9, 4.3, t), 14 + 160 * s, h, { resp: .3 }); luz(c, mix(300, 520, L), 200, 330, 1000, [1, .5, .18], mix(3.6, 2.2, L) * arde(t), { som: 1 }); luz(c, -300, 120, 420, 760, [.5, .55, .8], .55); graos(c, "brasa", 30, 420, 30); c.foco = foco(10, 120, 60, 500); return c;
}
/** a moto, o assobio, e a rua inteira que vira */
const FAROL = [116, 255];
function motoRua(t, cam) { const c = ladeira(novo(t, cam), { cor: [.9, .8, .85, 0], corCeu: [.12, .1, .14, .03] }); hora(c, "fogo", { ar: { k: .7 } }); for (const [x, z, w, h, f] of [[-228, -300, 76, 104, 0], [222, -560, 84, 112, 2], [-214, -1100, 90, 120, 4], [206, -1500, 90, 124, 1]]) fogo(c, x, PL, z, w, h, f, 2.6); graos(c, "brasa", -700, 460, 130); vapor(c, [[-250, -40, -500, 130, 260, 160, 7, 80], [260, -20, -800, 150, 260, 200, 8, 80]], .8, [.5, .28, .2]); return c; }
const BANDO = Array.from({ length: 22 }, (_, i) => [i, (i * 97 % 330) - 165, -620 - (i * 61 % 700), rnd()]).sort((a, b) => a[2] - b[2]);
function d6(t) {
  const ac = suave(4.1, 5.5, t), c = motoRua(t, lente(mix(30, 6, suave(0, 4, t)), mix(-34, -26, t / 5.6), mix(970, 900, suave(0, 4.1, t)))), vem = Math.max(0, t - 2.9); for (const [q, x, z, f] of BANDO) morto(c, "horda3", q, x + Math.sin(f * 9 + segura(t, 12) * .5) * 14, PL, Math.min(-190, z + vem * vem * 24 + vem * 40), 235, f, t < 2.9 ? .22 : .8, { vira: f > .5 ? 1 : 0 });
  const z = mix(20, 1000, ac * ac), x = mix(10, -250, ac * ac), h = 262, tr = Math.round(Math.sin(segura(t, 24) * 40) * (t < .9 || t > 3.7 ? 1 : .5)); if (z < c.cam.d - 60) { pe(c, x + 8, PL, z, 130, 24); fig(c, "rafa_moto", x, PL + tr, z, h, { resp: 0, pende: -.05 * ac }); const [fx, fy] = naArte("rafa_moto", x, PL + tr, h, ...FAROL); disco(c, fx, fy, z + 1.5, 26, [1, .93, .74], .8); luz(c, fx, fy, z + 40, 900, [1, .88, .62], 1.9, { limpo: 0, meio: 1 }); luz(c, fx, fy + 10, z + 90, 260, [1, .86, .6], 1.6); }
  luz(c, 260, 120, -80, 620, [1, .45, .15], 3 * arde(t), { flash: 1 }); vapor(c, [[x + 40, PL + 16, z - 60, 34, 60, 20, 5, 40]], .8, [.6, .5, .5]); c.borra = ac > .05 && ac < .98 ? 1 : 0; c.foco = entre(foco(20, 130, 200, 700), foco(-600, 500, 600, 1500), suave(2.5, 3.2, t) - suave(3.8, 4.1, t)); return c;
}
/** a rua passa atrás dele, por cima da lente */
function d7(t) { const c = motoRua(t, lente(mix(-6, 6, t / 3.4), mix(-50, 14, t / 3.4), 960)); for (const [q, x, z, f] of BANDO) { const Z = z + 480 + t * (118 + 44 * f); if (Z < 760) morto(c, "horda3", q, x * 1.05, PL, Z, 235, f, 1); } luz(c, 0, 200, -900, 1500, [1, .42, .14], 5 * arde(t), { flash: 1, som: 1 }); luz(c, -260, 160, 640, 1100, [1, .5, .2], .8 * arde(t, 2)); luz(c, 280, 200, 560, 1000, [.6, .6, .85], .4); c.foco = foco(120, 260, 420, 800); return c; }
// ---------- a manhã seguinte ----------
function manha(c) { ladeira(c, { corCeu: [.62, .67, .74, .1] }); hora(c, "manha"); vapor(c, [[0, PL + 20, -400, 110, 500, 40, 6, 20], [60, PL + 40, -1200, 160, 500, 60, 6, 20]], .45, [.75, .8, .88]); graos(c, "cinza", -700, 460, 60); return c; }
/** quadros da moto: 48 nítidos (7,5° cada) + 48 com rastro; a corrente anda junto, em 4 + 4 */
const MQ = {}; function motoQ(n, w, h, cols, i) { const k = n + i; if (!MQ[k]) { const q = tela(w, h); q.getContext("2d").drawImage(A[n].c, -(i % cols) * w, -Math.floor(i / cols) * h); MQ[k] = MOTOR.textura(q); } return MQ[k]; }
/** a moto só aparece vista de cima: deitada, a lateral dela é o que o céu vê, sem perspectiva para errar. i: quadro, r: com rastro */
const MTOP = { farol: [170, 196], escape: [666, 251] }, MG = { top: [[209, 206, 465, 202], [107, 113, 358, 277]], ins: [[334, 336, 349, 340], [165, 127, 184, 430]] }, MS = {};
/** sombra no chão: a silhueta, pontilhada na borda como as outras sombras */
function motoSombra(p) { if (MS[p]) return MS[p]; const b = A["moto_" + p], [a, q] = MG[p], k = tela(b.w, b.h), g = k.getContext("2d"); g.drawImage(b.c, 0, 0); g.drawImage(A[`moto_${p}_roda`].c, 0, 0, a[0], a[1], a[2], a[3], a[0], a[1]); g.drawImage(A[`moto_${p}_corr`].c, 0, 0, q[0], q[1], q[2], q[3], q[0], q[1]); const d = g.getImageData(0, 0, b.w, b.h), D = d.data, B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const n = (y * b.w + x) * 4; if (D[n + 3]) { D[n] = 9; D[n + 1] = 10; D[n + 2] = 15; D[n + 3] = B[(y % 4) * 4 + x % 4] < 12 ? 255 : 0; } } g.putImageData(d, 0, 0); return MS[p] = MOTOR.textura(k); }
function motoPlano(c, p, x, y, z, e, i, r, o = {}) { const b = A["moto_" + p], [a, q] = MG[p], bota = (tex, X, Y, w, h) => c.planos.push(chapa(tex, x + X * e, y + (b.h - Y - h) * e, z, w * e, h * e, { rug: .6, ...o })); if (o.sombra) for (const [s, k] of [[1, 6], [2, 14]]) c.planos.push(chapa(motoSombra(p), x + k * .8, y - k, s, b.w * e, b.h * e, { rug: 1 })); bota(tx("moto_" + p), 0, 0, b.w, b.h); i = ((i % 48) + 48) % 48; bota(motoQ(`moto_${p}_roda`, a[0], a[1], 12, i + (r ? 48 : 0)), a[2], a[3], a[0], a[1]); bota(motoQ(`moto_${p}_corr`, q[0], q[1], 8, i % 4 + (r ? 4 : 0)), q[2], q[3], q[0], q[1]); }
const pedra = () => tx("calcada");
/** fumacinha do escape: um sopro por explosão do motor; ate = hora em que ele morre */
function escape(c, x, y, z, s = 1, ate = 99) { const T = c.t; for (let n = Math.floor(T * 7); n > T * 7 - 9; n--) { const t0 = n / 7, u = (T - t0) / 1.25; if (u < 0 || u > 1 || t0 > ate) continue; const [a, b] = GR[((n % 200) + 200) % 200]; c.part.push({ nuv: 1, x: x + s * (6 + 62 * u + 14 * (a - .5) * u), y: y + s * (26 * u * u + 10 * (b - .5) * u), z: z + 4, s: s * (9 + 34 * u), c: [.72, .74, .78], a: .34 * (1 - u) * Math.min(1, u * 8), luz: 1 }); } }
/** de longe: só o farol rente ao chão, cortando a névoa. O que é, a cena de cima mostra */
const farolNoChao = (c, x, z, k) => { const y = PL + 16; disco(c, x, y, z, 13, [1, .92, .72], .85 * k); luz(c, x - 10, y + 6, z + 30, 520, [1, .88, .62], 2.4 * k, { dir: un([-1, .06, .5]), cone: .8, limpo: 0, meio: 1 }); luz(c, x, y + 10, z + 20, 240, [1, .88, .62], 1.6 * k); escape(c, x + 70, y - 4, z, 1); };
function e1(t) { const c = manha(novo(t, lente(mix(-24, 10, suave(0, 5.2, t)), mix(20, -20, suave(0, 5.2, t)), mix(960, 880, suave(0, 5.2, t))))); farolNoChao(c, 96, -560, .85 + .1 * Math.sin(segura(t, 12) * 9)); noQuadro(c, "marcos_costas", -150, -232, 500, 390, { f: .3 }); luz(c, 200, 260, 300, 900, [.75, .85, 1], 1.1, { flash: 1 }); c.foco = entre(foco(F - 480, 90, 130, 460), foco(-560, 400, 700, 1500), suave(1.2, 2.6, t)); return c; }
const PULSO = (t) => (t < 4.4 ? .9 + .08 * Math.sin(segura(t, 12) * 11) : t < 4.5 ? .3 : t < 4.75 ? .8 : t < 4.85 ? .15 : t < 5.2 ? .55 : t < 5.3 ? .1 : t < 5.45 ? .35 : 0);
/** zenital: a moto inteira, sem um arranhão, largada no chão com o motor ligado. A câmera desce devagar */
function e2(t) { const u = suave(0, 6.4, t), k = PULSO(t), T = segura(t, 24), n = Math.floor(T * 24), c = novo(t, lente(mix(-26, 34, u), mix(16, -16, u), mix(1150, 960, u))); hora(c, "manha", { ar: { k: .5 } }); c.planos.push(chapa(pedra(), -640, -406, 0, 1280, 812, { rug: .5 })); const e = .84, x = -380 * e, y = -264 * e, tr = k > .03 ? (n % 2 ? .6 : -.6) : 0; motoPlano(c, "top", x + tr * .4, y + tr, 24, e, n * 3, 1, { sombra: 1 }); const P = ([a, b]) => [x + a * e, y + (529 - b) * e], [fx, fy] = P(MTOP.farol), [sx, sy] = P(MTOP.escape); disco(c, fx - 4, fy, 27, 15, [1, .92, .72], .7 * k); luz(c, fx - 30, fy - 4, 56, 620, [1, .86, .58], 3.4 * k, { dir: un([-1, .16, -.16]), cone: .74, limpo: 0, meio: 1 }); escape(c, sx + 2, sy, 30, 1.2); luz(c, -320, 380, 420, 1300, [.75, .85, 1], 2.1, { som: 1 }); vapor(c, [[-120, -40, 120, 90, 700, 300, 5, 16]], .3, [.75, .8, .88]); c.foco = foco(24, 200, 300, 900); return c; }
function e3(t) { const c = novo(t, lente(mix(-12, 14, suave(0, 6.8, t)), mix(4, -2, t / 6.8), mix(830, 960, suave(1, 6.8, t)))); fundo(c, "morro2", 0, -240, -1700, 2700, { cor: [1.5, 1.6, 1.75, .03] }); fundo(c, "festa_fundo", 40, -260, -420, 1180); chao(c, -260, 520, -420); hora(c, "manha"); rosto("marcos_close_dir", ROSTOS.marcos_close_dir, { pisca: piscadas(t, [1.1, 3.7, 5.5]) }); noQuadro(c, "marcos_close_dir", -20, -206, 570 + (c.cam.d - 830), 384 * (570 + c.cam.d - 830) / 570 * .86, { tex: RO.marcos_close_dir.tex }); luz(c, 300, 160, 280, 760, [.78, .88, 1], 2.3, { flash: 1 }); luz(c, 200, 120, 720, 760, [.8, .88, 1], .85); graos(c, "cinza", -200, 460, 60); c.foco = foco(c.planos.at(-1).o[2], 110, 150, 520); return c; }
filme("prologo.fim", {
  arte: ["porta_dentro", "porta_fora", "ladeira", "morro2", "fa", "fb", ...HORDAS, "marcos_bate0", "marcos_bate1", "marcos_close_dir", "rafa_porta", "trava", "mao_porta", "rafa_moto", "calcada", "moto_top", "moto_top_roda", "moto_top_corr", "marcos_costas", "festa_fundo"], sombra: ["marcos_bate0", "marcos_bate1", "marcos_close_dir", "rafa_porta", "mao_porta", "rafa_moto", "marcos_costas"], pronto: () => { comHorda(); },
  planos: [
    { d: 4.2, faz: d1, falas: [V(.7, "vf733b09e9", "MARCOS", "Rafa! Abre! RAFA!", "adega")], sons: [[0, "porta_soco", 1, .1], [2.1, "porta_soco", .9, .1]] },
    { d: 2.6, faz: d2, falas: [V(.6, "v0704f5482", "RAFAEL", "Quantos tem aí dentro?", "rua")] },
    { d: 2.2, faz: d3, falas: [V(.4, "v08fa8347a", "MARCOS", "Vinte e seis!", "adega")] },
    { d: 3.6, faz: d4, falas: [V(.7, "v80fe1791d", "RAFAEL", "Então são vinte e seis que eu entrego.", "rua")] },
    { d: 7.6, faz: d5, falas: [V(1.3, "v65bcf21fc", "RAFAEL", "Fica atrás da porta. Eu volto.", "rua"), V(5.5, "v94e2a2773", "MARCOS", "Assina!", "abafado")], sons: [[.1, "mao_metal", .7, 0], [3.8, "mao_metal", .6, .2]] },
    { d: 5.6, faz: d6, sons: [[.1, "moto_lenta", .5, 0, { ate: 4.2 }], [1.9, "assobio", .9, 0], [2.8, "horda_vira", .9, 0], [3.7, "moto_acelera", .9, -.2]] },
    { d: 3.4, sai: 1, faz: d7, sons: [[0, "horda_vira", .8, 0]] },
    { d: 5.2, entra: 1.6, faz: e1, falas: [V(1.5, "v1b4745196", "MARCOS", "De manhã a gente arrombou a porta.")] },
    { d: 6.4, faz: e2, falas: [V(.4, "v8202072c7", "MARCOS", "A moto tava no pé da ladeira. Ligada. Sem sangue. Sem ele.")], sons: [[4.2, "moto_morre", .7, 0]] },
    { d: 6.8, sai: 1.4, faz: e3, falas: [V(.9, "vc006c04e4", "MARCOS", "Ninguém viu. Ninguém ouviu. Meu irmão sumiu como quem vira a esquina.")] },
    { d: 3.4, ...TITULO("DOIS ANOS DEPOIS") }
  ],
  sons: [{ t: 0, som: "lugar_c_porta_horda", vol: .6, ate: 4.2, laco: 1, sobe: .05 }, { t: 4.2, som: "lugar_c_fogo", vol: .55, ate: 6.8, laco: 1, sobe: .05 }, { t: 6.8, som: "lugar_c_porta_horda", vol: .6, ate: 9, laco: 1, sobe: .05 }, { t: 9, som: "lugar_c_fogo", vol: .55, ate: 29.4, laco: 1, sobe: .05, desce: 1 }, { t: 30, som: "lugar_c_manha", vol: .5, ate: 49.6, laco: 1, sobe: 1.6, desce: 2 }, { t: 30.4, som: "moto_lenta", vol: .3, ate: 39, laco: 1, sobe: 1.4, desce: .3 }, { t: 9.2, som: "m_porta", vol: .75, ate: 29.6, sobe: 2, desce: 2 }, { t: 35, som: "m_manha", vol: .7, ate: 51, sobe: 2, desce: 3 }]
});

// ================= utilidades de cena =================
/** um rosto grande no quadro, falando ou calado. voz = [[arquivo, começo]...] */
function close(c, t, n, o = {}) { const { voz = [], pisca = [1.2, 3.9, 6.3, 9.1, 12], cenho = 0, dist = 560, hs = 380, sx = 0, sy = -204, z = 1 } = o; let boca = 0; for (const [v, a] of voz) boca = Math.max(boca, abreBoca(v, t - a)); const tex = ROSTOS[n] ? rosto(n, ROSTOS[n], { boca, pisca: piscadas(t, pisca), cenho }) : null; noQuadro(c, n, sx, sy, dist, hs, { ...(tex ? { tex } : {}), resp: 1.4, ...(o.fig || {}) }); if (z) c.foco = foco(c.cam.d - dist, 90, 140, o.borrao || 460); return c; }
/** luz de retrato: chave, contorno e enchimento, sempre do lado de onde vem a fonte da cena */
function retrato(c, lado, chave, fria, k = 1) { luz(c, 300 * lado, 130, 200, 680, chave, 3.2 * k, { flash: 1 }); luz(c, 230 * lado, 70, 640, 700, chave, 1.15 * k); luz(c, -280 * lado, 150, 600, 700, fria, .7 * k); return c; }
const LAMPADA = [1, .72, .4], LUAR = [.42, .56, .9], VELA = [1, .56, .22], TELA_AZUL = [.5, .72, 1];
/** clarão de relâmpago: dois golpes secos */
const raio = (t, L) => { let k = 0; for (const a of L) { if (t >= a) k = Math.max(k, Math.exp(-(t - a) * 14)); if (t >= a + .13) k = Math.max(k, .75 * Math.exp(-(t - a - .13) * 6)); } return k; };
// ================= A ADEGA: ABERTURA =================
const AX = (a) => (a - 380) * 1.2, AY = (b) => -272 + (507 - b) * 1.2;
VIDRO.adega_dentro = (X, Y, r, g, b) => (Y > 445 ? 128 : (X > 545 && X < 612 && Y > 255 && Y < 300 && r + g + b < 200) ? 255 : 0); VIDRO.porta_rua = (X, Y) => (Y > 430 ? 128 : 0);
function adega(c, o = {}) { const { lamp = 1, tv = 0, z = -60 } = o, t = c.t; fundo(c, "adega_dentro", 0, -272, z, 912); hora(c, "noite", { ar: { k: .5 } }); const bal = Math.sin(t * .8) * 3; if (lamp) { disco(c, AX(381) + bal * .3, AY(98), z + 3, 16, [1, .86, .6], .7 * lamp); luz(c, AX(381) + bal, AY(100), z + 70, 620, LAMPADA, 3.4 * lamp, { dir: un([.02 * bal, -1, .15]), cone: .45, som: 1 }); luz(c, AX(381), AY(120), z + 120, 420, LAMPADA, .9 * lamp); } luz(c, AX(700), AY(260), z + 40, 420, LUAR, 1.5); luz(c, AX(700), AY(420), z + 160, 380, LUAR, 1); if (tv) luz(c, AX(580), AY(270), z + 60, 360, TELA_AZUL, tv); graos(c, "poeira", -20, 420, 46); return c; }
/** a cidade apagada, debaixo de chuva */
function f1(t) { const u = suave(0, 5.4, t), c = novo(t, lente(mix(-50, 30, u), mix(40, 0, u), mix(980, 880, u))), k = raio(t, [2.9]); fundo(c, "ceu_tarde", 0, -900, -2700, 3500, { cor: [.05 + .5 * k, .08 + .6 * k, .16 + .8 * k, .05 + .1 * k], cheio: 1 }); fundo(c, "morro2", 0, -330, -1700, 2900, { cor: [.42, .55, .8, 0] }); fundo(c, "laje_fundo", 60, -250, 40, 1000, { cor: [.55, .66, .86, 0] }); hora(c, "noite", { ar: { k: 1.5 } }); luz(c, -500, 700, -900, 2600, LUAR, 1.6); luz(c, 200, 800, -400, 3200, [.7, .82, 1], 9 * k, { som: 1, limpo: 1 }); c.exp = 1.5; chuva(c, -900, 560, 330); vapor(c, [[-300, -100, -700, 220, 600, 70, 5], [300, -120, -900, 240, 700, 60, 5]], .7, [.2, .27, .4]); c.foco = foco(40, 300, 900, 1600); return c; }
const POCA = Array.from({ length: 13 }, (_, i) => [i, ((i * 83) % 300) - 150, -900 + i * 74, rnd()]);
function becoNoite(c, o = {}) { corredor(c, "beco_dia", { ...BECO, cor: [.62, .72, .92, 0], corCeu: [.06, .08, .14, .04] }); hora(c, "noite", { ar: { k: 1.5 } }); luz(c, -100, 380, -300, 1100, LUAR, 1.5); chuva(c, -700, 560, o.chuva ?? 260); return c; }
/** eles andam sem ninguém dentro: contra o fogo de um latão no fundo do beco */
function f2(t) { const c = becoNoite(novo(t, lente(mix(-16, 14, suave(0, 10, t)), mix(-40, -10, suave(0, 10, t)), mix(930, 850, suave(0, 10, t))))); fogo(c, 74, PB, -780, 70, 100, 1, 3.4); luz(c, 60, PB + 160, -740, 1100, [1, .45, .14], 4.4 * arde(t), { flash: 1, som: 1 }); for (const [q, x, z, f] of POCA) { const Z = z + t * 26; if (Z < 520) morto(c, "horda3", q, x + Math.sin(f * 7 + t * .3) * 10, PB, Z, 205, f, .32 + .1 * f, { vira: f > .5 ? 1 : 0 }); } vapor(c, [[0, PB + 20, -500, 130, 400, 50, 6, 14]], .7, [.24, .26, .34]); c.foco = entre(foco(-500, 400, 400, 1200), foco(120, 200, 200, 800), suave(4.5, 8, t)); return c; }
/** o caderno: a mão fecha mais um feixe de cinco */
let CONTA = null; function conta(a, b) { if (!CONTA) { CONTA = { c: tela(90, 40), k: "" }; CONTA.tex = MOTOR.textura(CONTA.c); } const k = Math.round(a * 30) + "|" + Math.round(b * 30); if (k !== CONTA.k) { CONTA.k = k; const g = CONTA.c.getContext("2d"); g.clearRect(0, 0, 90, 40); g.fillStyle = "#3a332c"; const l = (x, y, X, Y, q) => { const n = 40; for (let i = 0; i <= n * q; i++) g.fillRect(Math.round(x + (X - x) * i / n), Math.round(y + (Y - y) * i / n), 1, 1); }; if (a > 0) l(4, 33, 40, 8, a); if (b > 0) l(62, 8, 58, 32, b); MOTOR.atualiza(CONTA.tex, CONTA.c); } return CONTA.tex; }
function f3(t) {
  const u = suave(0, 9.2, t), c = novo(t, lente(mix(-60, 60, u), mix(40, -30, u), mix(900, 740, u))), W = 860, e = W / 720, X = (a) => (a - 360) * e, Y = (b) => -286 + (480 - b) * e, T = segura(t, 24), a = seg(4.2, 4.9, T), b = seg(6.4, 6.9, T); fundo(c, "caderno", 0, -286, 0, W); hora(c, "dentro"); c.planos.push(chapa(conta(a, b), X(440), Y(322), .7, 90 * e, 40 * e, { rug: 1 }));
  let px = 444 + 36 * a, py = 315 - 25 * a; if (T > 4.9) { const q = suave(4.95, 6.3, T); px = mix(480, 502, q); py = mix(290, 290 - 12 * Math.sin(q * 3.14), q); } if (b > 0) { px = 502 - 4 * b; py = 290 + 24 * b; } const f = suave(7.1, 8.6, T), ch = 1 - suave(2.6, 4.1, T); px += 190 * ch + 60 * f; py += 130 * ch + 60 * f; const h = 300, w = h * A.mao_lapis.w / A.mao_lapis.h, m = h / A.mao_lapis.h; if (ch < 1) { const o = [X(px) - 1 * m, Y(py) + 42 * m - h]; c.planos.push(chapa(tx("mao_lapis"), o[0], o[1], 12 + 14 * (T > 4.9 && b === 0 ? 1 : 0), w, h, { nor: nor("mao_lapis"), rug: .75 })); c.corpos.push({ r: [o[0], o[1], w, h], uv: AT.uv.mao_lapis, z: 22 }); }
  const [vx, vy] = [X(92), Y(92)]; fogo(c, vx, vy, 14, 9, 26, 0, 0); luz(c, vx, vy + 30, 90, 900, VELA, 3.6 * arde(t), { som: 1 }); luz(c, vx, vy + 26, 40, 200, VELA, 1.6 * arde(t, 1)); luz(c, 420, 260, 420, 900, LUAR, .5); graos(c, "poeira", 20, 420, 24); c.foco = foco(4, 60, 50, 520); return c;
}
function f4(t) { const c = adega(novo(t, lente(mix(46, -10, suave(0, 5.6, t)), mix(10, -14, suave(0, 5.6, t)), mix(980, 880, suave(0, 5.6, t)))), { tv: .5 + .2 * Math.sin(segura(t, 12) * 9) }); pe(c, AX(330), -268, 60, 170, 26); fig(c, "marcos_banco", AX(330), -270, 60, 300); tarja(c, AX(549), AY(296), -58, 62 * 1.2 * .8, 34, [.1, .2, .27], .4); c.foco = foco(20, 200, 200, 700); return c; }
/** a solda: a faísca nasce na ponta do ferro */
const FAISCA = [1.1, 2.7, 4.6, 6.6];
function f5(t) { const c = adega(novo(t, lente(mix(-20, 22, suave(0, 8.8, t)), 2, mix(900, 820, suave(0, 8.8, t))))), T = segura(t, 24); let k = 0; for (const a of FAISCA) if (T > a && T < a + .75) k = .55 + .45 * Math.sin(T * 61); noQuadro(c, "marcos_solda", 14, -196, 560, 452, {}); const F0 = c.planos.at(-1), m = 560 / F * 452 / A.marcos_solda.h, sx = F0.o[0] + 209 * m, sy = F0.o[1] + (A.marcos_solda.h - 420) * m, z = F0.o[2] + 6; noQuadro(c, "pecas_radio", -150 - c.cam.x * .5, -262, 430, 128, { cor: [.9, .9, .95, 0] });
  if (k > 0) { disco(c, sx, sy, z + 90, 7, [1, .97, .9], 1); luz(c, sx, sy + 12, z + 40, 420, [.8, .9, 1], 4.6 * k, { flash: 1 }); for (let i = 0; i < 9; i++) { const u = (T * 2.3 + i * .37) % 1, a = i * 2.4; c.part.push({ x: sx + Math.cos(a) * 46 * u, y: sy + Math.abs(Math.sin(a)) * 44 * u - 70 * u * u, z: z + 92, s: 2.4, c: [1.6, 1.1, .5], a: 1 - u, luz: 1 }); } } vapor(c, [[sx, sy, z + 60, 10, 90, 12, 4, 16]], .8, [.7, .7, .75]);
  luz(c, 260, 220, 220, 640, LAMPADA, 2.4, { flash: 1 }); luz(c, 120, 200, 640, 700, LAMPADA, .95); luz(c, -300, 120, 560, 700, LUAR, .7); c.foco = foco(c.cam.d - 560, 90, 150, 460); return c; }
const QF = [[482, 186], [583, 192], [473, 299]];
let DL = null; const DIAL = () => { if (DL) return DL; const k = tela(168, 46), g = k.getContext("2d"); g.fillStyle = "#5a2c0c"; g.fillRect(0, 0, 168, 46); g.fillStyle = "#a85c18"; g.fillRect(4, 5, 160, 36); g.fillStyle = "#d98a2c"; g.fillRect(16, 9, 136, 28); g.fillStyle = "#f0b04c"; g.fillRect(40, 13, 88, 20); g.fillStyle = "#3a1a08"; for (let i = 0; i < 38; i++) g.fillRect(10 + i * 4, 22 - (i % 5 ? 3 : 7), 1, i % 5 ? 6 : 14); g.fillRect(8, 22, 152, 1); return DL = MOTOR.textura(k); };
function radioFoto(c, x, y, z, h, k = 1, dial = 0) { comFoto(c, "radio_foto", x, y, z, h, QF, k, { resp: 0 }); const m = A.radio_foto, e = h / m.h; if (dial) { const X = x + (224 - m.w / 2) * e, Y = y + (m.h - 262) * e; c.planos.push(chapa(DIAL(), X, Y, z + .8, 168 * e, 46 * e, { cor: [.9, .8, .66, .1 * dial], cheio: 1 })); const p = 224 + 84 + Math.sin(c.t * .7) * 22; tarja(c, x + (p - m.w / 2) * e, Y, z + 1.2, 2, 46 * e, [1, .2, .1], .6); luz(c, X + 84 * e, Y + 20, z + 80, 420, [1, .6, .22], 2 * dial); } }
function f6(t) { const c = adega(novo(t, lente(mix(-50, 112, suave(.3, 5.6, t)), mix(-20, -62, suave(.3, 5.6, t)), mix(930, 640, suave(.3, 6.2, t))))); radioFoto(c, 0, -170, 300, 250); luz(c, -160, 190, 460, 640, VELA, 2.3 * arde(t)); luz(c, 280, 100, 160, 560, LUAR, 1.6, { flash: 1 }); c.foco = foco(300, 80, 110, 460); return c; }
const f7 = (t) => { const c = adega(novo(t, lente(mix(14, -10, suave(0, 5.4, t)), mix(2, -4, t / 5.4), mix(880, 820, suave(0, 5.4, t))))); close(c, t, "marcos_apoia", { sx: 24, sy: -206, hs: 396 }); return retrato(c, -1, VELA.map((v) => v * arde(t)), LUAR); };
/** a porta da rua: o relâmpago mostra a Duda antes da voz */
VIDRO.duda_close = () => 0;
function portaRua(c, t, L) { const k = raio(t, L); fundo(c, "porta_rua", 0, -262, -60, 860); hora(c, "noite", { ar: { k: .7 } }); luz(c, 0, 120, -20, 420, LUAR, 1.8 + 9 * k, { flash: 1 }); luz(c, -230, 200, 60, 460, LAMPADA, 1.6); if (k > .02) luz(c, 60, 260, -40, 1300, [.75, .86, 1], 8 * k, { som: 1, limpo: 1, flash: 1 }); chuva(c, -58, -20, 40); return c; }
function f8(t) { const c = portaRua(novo(t, lente(mix(10, -6, t / 3.8), mix(0, 4, t / 3.8), mix(900, 830, sai(0, 3.8, t)))), t, [.12]); c.molhado = 1; close(c, t, "duda_close", { voz: [["d1", 1]], pisca: [.6, 2.4], hs: 384 }); luz(c, 260, 160, 180, 620, LUAR, 2.6, { flash: 1 }); luz(c, -240, 120, 600, 700, LAMPADA, 1.6); return c; }
function f9(t) { const c = adega(novo(t, lente(mix(-14, 12, suave(0, 7.6, t)), mix(-8, 4, t / 7.6), mix(900, 790, suave(0, 7.6, t))))); close(c, t, "marcos_arma", { voz: [["m1", .5]], sx: 0, sy: -210, hs: 392 }); return retrato(c, 1, LAMPADA, LUAR); }
filme("adega.abre", {
  arte: ["ceu_tarde", "morro2", "laje_fundo", "beco_dia", ...HORDAS, "caderno", "mao_lapis", "adega_dentro", "marcos_banco", "marcos_solda", "pecas_radio", "radio_foto", "festa_fundo", "trio_foto", "marcos_apoia", "porta_rua", "duda_close", "marcos_arma"], sombra: ["mao_lapis", "marcos_banco", "marcos_solda", "radio_foto", "marcos_apoia", "duda_close", "marcos_arma"], pronto: () => { comHorda(); },
  planos: [
    { d: 5.4, entra: 1.8, faz: f1, falas: [V(1.7, "n1", "MARCOS", "Faz dois anos que a luz caiu no Rio inteiro.")], sons: [[2.95, "trovao", .8, .2]] },
    { d: 10, faz: f2, falas: [V(.7, "n2", "MARCOS", "Na mesma noite, as pessoas começaram a apagar. O corpo continuava andando... mas quem morava ali dentro já tinha ido embora.")], sons: [[.2, "horda_vira", .35, 0]] },
    { d: 9.2, faz: f3, falas: [V(.4, "n3", "MARCOS", "Na Laje, sobraram trinta e sete. A gente conta toda noite. Comida, remédio e bala. Tudo dividido no caderno.")], sons: [[4.15, "lapis_pele", .5, .1, { dur: .9 }], [6.35, "lapis_pele", .4, .1, { dur: .7 }]] },
    { d: 5.4, faz: f4, falas: [V(.5, "n4", "MARCOS", "Quem guarda o estoque sou eu. Marcos. O povo me chama de Marcão.")] },
    { d: 8.6, faz: f5, falas: [V(.5, "n5", "MARCOS", "O que ninguém sabe é que eu quebrei a minha própria regra. Faz meses que eu tiro peça do estoque, escondido, pra montar esse rádio.")], sons: FAISCA.map((a) => [a, "solda", .45, -.2, { dur: .8 }]) },
    { d: 6.4, faz: f6, falas: [V(.5, "n6", "MARCOS", "Minha mãe foi trabalhar em São Paulo antes de tudo acabar. Eu nunca soube... se ela tá viva.")] },
    { d: 5.6, faz: f7, falas: [V(.6, "vc536d251d", "MARCOS", "E do meu irmão sobrou uma moto ligada no pé da ladeira.")] },
    { d: 3.8, faz: f8, falas: [V(1, "d1", "DUDA", "Marcos! O vigia sumiu.", "adega")], sons: [[0, "porta_abre", .8, .1], [.1, "trovao", .9, 0]] },
    { d: 7.4, sai: .5, faz: f9, falas: [V(.5, "m1", "MARCOS", "Tranca a porta, Duda! Eles vão vir por tudo quanto é buraco. Esse rádio não pode cair.", "adega")], sons: [[.05, "arma_bomba", .7, .1]] }
  ],
  sons: [{ t: 0, som: "lugar_c_chuva_rua", vol: .8, ate: 15.5, laco: 1, sobe: 1.5 }, { t: 15.3, som: "lugar_c_chuva_dentro", vol: .55, ate: 50.6, laco: 1, sobe: .5 }, { t: 50.6, som: "lugar_c_chuva_rua", vol: .8, ate: 54.4, laco: 1, sobe: .05 }, { t: 54.4, som: "lugar_c_chuva_dentro", vol: .7, ate: 61.8, laco: 1, sobe: .1 }, { t: .4, som: "m_dois_anos", vol: .66, ate: 38.8, sobe: 2, desce: 3 }, { t: 37.6, som: "m_radio", vol: .62, ate: 50.8, sobe: 2, desce: .5 }, { t: 50.6, som: "m_ameaca", vol: .66, ate: 61.8, sobe: .3, desce: 1 }]
});
// ================= A ADEGA: O RÁDIO RESPONDE =================
/** a tela da TV: o laboratório, o doutor e o chiado, tudo em px grosso com linhas de varredura */
let TV = null; const TVW = 208, TVH = 154;
function telaTV(t, { boca = 0, pisca = 0, chiado = .06, sumiu = 0, apaga = 0 } = {}) {
  if (!TV) { TV = { c: tela(TVW, TVH) }; TV.g = TV.c.getContext("2d", { willReadFrequently: true }); TV.tex = MOTOR.textura(TV.c); } const g = TV.g, T = segura(t, 12), r = lcg(Math.floor(T * 12) + 5);
  g.fillStyle = "#06090d"; g.fillRect(0, 0, TVW, TVH); if (sumiu < 1) { g.drawImage(A.lab.c, 60, 30, 520, 385, 0, 0, TVW, TVH); g.fillStyle = `rgba(4,8,14,${.42 + .4 * apaga})`; g.fillRect(0, 0, TVW, TVH); for (let i = 0; i < 5; i++) if (apaga * 6 > i) { g.fillStyle = "rgba(0,0,0,.55)"; const k = 34 - i * 6; g.fillRect(TVW / 2 - k, 46 + (5 - i) * 2, k * 2, 62 - i * 9); } rosto("otavio", ROSTOS.otavio, { boca, pisca }); const y = Math.sin(t * 1.6) * .8; g.drawImage(RO.otavio.c, 24, 14 + y, 176, 150); }
  const d = g.getImageData(0, 0, TVW, TVH), rol = Math.floor(t * 46) % (TVH + 60); for (let j = 0; j < TVH; j++) { const b = Math.abs(j - rol) < 9 ? .14 : 0, s = chiado > .3 && r() < chiado * .3 ? Math.floor((r() - .5) * 26 * chiado) : 0, lin = j % 2 ? .74 : 1; for (let i = 0; i < TVW; i++) { const a = (j * TVW + i) * 4, q = s ? (j * TVW + Math.max(0, Math.min(TVW - 1, i + s))) * 4 : a, l = (d.data[q] * .35 + d.data[q + 1] * .5 + d.data[q + 2] * .15) * 1.25, n = r(), v = Math.min(255, (n < Math.max(chiado, sumiu * .96) ? r() * 235 : l) * lin + b * 90); d.data[a] = v * .74; d.data[a + 1] = v * .93; d.data[a + 2] = Math.min(255, v * 1.08 + 8); } } g.putImageData(d, 0, 0); MOTOR.atualiza(TV.tex, TV.c); return TV.tex;
}
const TVR = [43, 116, 214, 166];
function aTV(c, x, y, z, h, o) { const m = A.tv, e = h / m.h, [a, b, w, q] = TVR; c.planos.push(chapa(telaTV(c.t, o), x + (a - m.w / 2) * e, y + (m.h - b - q) * e, z - 1, w * e, q * e, { cor: [.8, .84, .9, .09] })); fig(c, "tv", x, y, z, h, { tex: TVF(), resp: 0 }); luz(c, x - 20, y + h * .42, z + 130, 560, TELA_AZUL, (o.sumiu ? 2.3 : 1.7) * (.85 + .15 * Math.sin(segura(c.t, 12) * 23))); }
let TF = null; const TVF = () => { if (TF) return TF; const m = A.tv, d = new ImageData(new Uint8ClampedArray(m.d.data), m.w, m.h); for (let i = 0; i < d.data.length; i += 4) if (Math.abs(d.data[i] - 128) < 12 && Math.abs(d.data[i + 1] - 128) < 12 && Math.abs(d.data[i + 2] - 128) < 12 && ((i / 4 / m.w) | 0) > 112) d.data[i + 3] = 0; return TF = MOTOR.textura(deDados(d, m.w, m.h)); };
function g1(t) { const c = adega(novo(t, lente(mix(40, -30, suave(0, 4.8, t)), -50, mix(900, 720, suave(0, 4.8, t)))), { lamp: .6 }), k = .55 + .45 * Math.abs(Math.sin(segura(t, 12) * 7.7)); radioFoto(c, 0, -180, 300, 260, 1, k); luz(c, -220, 160, 500, 620, LAMPADA, .8); luz(c, 280, 100, 160, 560, LUAR, 1.4, { flash: 1 }); c.foco = foco(300, 80, 110, 460); return c; }
const comTV = (t, d, n, o, tv = 1) => { const u = suave(0, d, t), c = adega(novo(t, lente(mix(12, -10, u), mix(-4, 4, u), mix(890, 820, u))), { lamp: .8 }); close(c, t, n, o); luz(c, -260, 40, 300, 700, TELA_AZUL, 2.5 * tv * (.88 + .12 * Math.sin(segura(t, 12) * 19)), { flash: 1 }); luz(c, -180, 20, 660, 700, TELA_AZUL, .75 * tv); luz(c, 260, 200, 420, 640, LAMPADA, 1.35); return c; };
const g2 = (t) => comTV(t, 6.8, "marcos_mic", { voz: [["v7e7d06fce", .5]], sx: 10, sy: -206, hs: 396 }, .5);
const g3 = (t) => { const u = suave(0, 3.4, t), c = adega(novo(t, lente(mix(-40, 20, u), mix(0, -10, u), mix(930, 820, u))), { lamp: .7 }); aTV(c, 10, -226, 280, 370, { boca: abreBoca("v63f1f8bea", t - .6), chiado: .5 * Math.exp(-t * 3) + .05 }); c.foco = foco(280, 80, 110, 460); return c; };
/** a tela inteira: só o doutor e o que ele sabe */
const naTela = (o) => (t) => { const D = o.d, u = suave(0, D, t), c = novo(t, lente(mix(0, 5, u), mix(6, 10, u), mix(o.de || 640, o.para || 590, u))); let b = 0; for (const [v, a] of o.voz || []) b = Math.max(b, abreBoca(v, t - a)); hora(c, "dentro"); c.t = t + (o.t0 || 0); aTV(c, 10, -300, 0, 640, { boca: b, pisca: piscadas(t, [1.7, 3.6, 5.2]), ...(o.tela ? o.tela(t) : {}) }); c.foco = foco(0, 300, 300, 900); c.t = t; return c; };
const g4 = naTela({ d: 10, voz: [["vcbb66105b", .3], ["v1d262caae", 5.6]] }), g5 = (t) => comTV(t, 4.4, "marcos_apoia", { sx: 20, sy: -206, hs: 396, pisca: [1.9] }), g6 = naTela({ d: 4.4, voz: [], de: 590, para: 560, tela: (t) => ({ apaga: suave(.3, 3.4, segura(t, 4)), chiado: .06 + .1 * (Math.sin(t * 40) > .9) }) });
/** ele para de respirar: a figura não se mexe, só a luz */
const g7 = (t) => { const c = adega(novo(t, lente(-6, 0, mix(860, 780, suave(0, 2.8, t)))), { lamp: .5 }); close(c, 0, "marcos_mic", { sx: 6, sy: -214, hs: 410, pisca: [], fig: { resp: 0 } }); luz(c, -260, 40, 300, 700, TELA_AZUL, 2.6, { flash: 1 }); luz(c, -180, 20, 660, 700, TELA_AZUL, .7); return c; };
const g8 = naTela({ d: 6.4, voz: [["v0252cc2de", .3]], de: 610, para: 660, tela: (t) => { const k = t > 3.95; return { sumiu: k ? 1 : 0, chiado: k ? 1 : .06 + .5 * suave(2.2, 3.9, t), apaga: 1 }; } });
const g9 = (t) => { const c = portaRua(novo(t, lente(mix(6, -4, t / 2.4), 2, mix(880, 850, t / 2.4))), t, []); close(c, t, "duda_close", { voz: [["v7d9aa50df", .6]], pisca: [.3], hs: 384 }); luz(c, 260, 160, 180, 620, LUAR, 2, { flash: 1 }); luz(c, -240, 120, 600, 700, LAMPADA, 1.5); return c; };
const g10 = (t) => comTV(t, 4.8, "marcos_apoia", { voz: [["v059e74f1a", 1]], sx: 24, sy: -206, hs: 396, pisca: [.8, 3.2] }, .9);
const g11 = (t) => { const c = portaRua(novo(t, lente(mix(-8, 8, t / 5), 2, mix(880, 820, t / 5))), t, [3.9]); close(c, t, "duda_close", { voz: [["v295764572", .4]], hs: 384 }); luz(c, 260, 160, 180, 620, LUAR, 2, { flash: 1 }); luz(c, -240, 120, 600, 700, LAMPADA, 1.5); return c; };
const g12 = (t) => { const c = adega(novo(t, lente(mix(10, 112, suave(0, 4.6, t)), mix(-30, -62, suave(0, 4.6, t)), mix(860, 610, suave(0, 4.6, t)))), { lamp: .7 }); radioFoto(c, 0, -170, 300, 250, 1, .25); luz(c, 200, 120, 480, 620, LAMPADA, 1.5); luz(c, 280, 100, 160, 560, LUAR, 1.4, { flash: 1 }); c.foco = foco(300, 80, 110, 460); return c; };
filme("adega.fim", {
  arte: ["adega_dentro", "radio_foto", "festa_fundo", "trio_foto", "marcos_mic", "marcos_apoia", "tv", "lab", "otavio", "porta_rua", "duda_close"], sombra: ["radio_foto", "marcos_mic", "marcos_apoia", "tv", "duda_close"],
  planos: [
    { d: 4.8, entra: .6, faz: g1, falas: [V(1.1, "v263666755", "RÁDIO", "...kssh... aqui é o Instituto Butantan, em São Paulo... alguém na escuta?", "radio")], sons: [[.05, "sintonia", .5, 0]] },
    { d: 6.6, faz: g2, falas: [V(.5, "v7e7d06fce", "MARCOS", "Aqui! Aqui é o Marcos, favela da Laje, no Rio! Tem gente viva aqui!", "adega")] },
    { d: 3.6, faz: g3, falas: [V(.6, "v63f1f8bea", "DR. OTÁVIO", "Faz dois anos que eu faço essa pergunta.", "radio")] },
    { d: 10.1, faz: g4, falas: [V(.3, "vcbb66105b", "DR. OTÁVIO", "Escuta. A cura existe. A gente mandou pro Rio de helicóptero, faz três noites. Ele caiu.", "radio"), V(5.6, "v1d262caae", "DR. OTÁVIO", "Tá em algum lugar dessa cidade, numa maleta. E a cidade tá no escuro.", "radio")] },
    { d: 4.4, faz: g5, falas: [V(.5, "va892bef99", "DR. OTÁVIO", "Ela saiu do sangue de um menino. Do Rio. Faz mais de vinte anos.", "radio")] },
    { d: 4.4, faz: g6, sons: [[1, "assobio_grave", .42, .1, { longe: 1 }]] },
    { d: 2.8, faz: g7 },
    { d: 6.4, faz: g8, falas: [V(.3, "v0252cc2de", "DR. OTÁVIO", "Se vocês acharem, tragam. É a única que... Fecha a porta! FECHA A PORTA!", "radio"), V(4.9, "vcedb1c556", "RÁDIO", "...kssshhhhhh... SINAL PERDIDO", "radio")], sons: [[3.85, "explode_longe", .8, 0], [4.1, "estatica", .5, 0]] },
    { d: 2.4, faz: g9, falas: [V(.6, "v7d9aa50df", "DUDA", "Marcos? Que foi?", "adega")] },
    { d: 4.8, faz: g10, falas: [V(1, "v059e74f1a", "MARCOS", "Nada. Interferência.", "adega")] },
    { d: 5, faz: g11, falas: [V(.4, "v295764572", "DUDA", "O Rio é grande demais pra procurar a pé. A gente precisa de um carro.", "adega")] },
    { d: 4.8, sai: 1.4, faz: g12, falas: [V(.2, "v4cfb88628", "MARCOS", "E de juízo.", "adega"), V(1.6, "v9d8cfae2d", "DUDA", "Carro é mais fácil.", "adega")] }
  ],
  sons: [{ t: 0, som: "lugar_c_chuva_dentro", vol: .5, ate: 60, laco: 1, sobe: .5 }, { t: 0, som: "lugar_c_estatica", vol: .22, ate: 40.6, laco: 1, sobe: .3 }, { t: 6, som: "m_radio", vol: .6, ate: 30.4, sobe: 2.5, desce: 2, q: 1 }, { t: 30, som: "m_ameaca", vol: .62, ate: 40.4, sobe: 1.5, desce: .1, q: 1 }, { t: 45.5, som: "m_dois_anos", vol: .5, ate: 60, sobe: 2.5, desce: 2, q: 1 }]
});
