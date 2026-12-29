// BRIGA DE VILÃO, os golpes na tela. gr-: objeto de verdade em 1 a 48 ângulos (tijolo, âncora, pneu); gm- e fx-: matéria em 12 quadros (água, fogo, poeira), 0 a 2 nasce, 3 a 7 vive em ciclo, 8 a 11 some.
// Tudo no mesmo tamanho de pixel dos lutadores: um pixel do desenho = um ponto do mundo. Nada de contorno, traço de pincel ou cor chapada.
// Aqui não há regra nenhuma: só se escolhe o desenho pela idade do golpe. As cordas e correntes são simuladas na tela de cada um.
"use strict";
window.RINHAP = (() => {
  const DIR = "noir/pecas/luta/", R = Math.random, cl = (v, a, b) => v < a ? a : v > b ? b : v, TIRA = {}, CAUDA = [], VIVO = new Map(), GOLPE = [], PRESO = [null, null];
  let MED = null, pronto = null;
  const medidas = () => pronto || (pronto = fetch(DIR + "poderes.json").then((r) => r.json()).then((j) => { MED = j; return j; }).catch((e) => { console.warn("poderes.json", e); pronto = null; return MED = {}; }));
  const imagem = (u) => new Promise((ok) => { const i = new Image(); i.onload = () => { const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; c.getContext("2d").drawImage(i, 0, 0); ok(c); }; i.onerror = () => { console.warn("poder: faltou", u); ok(null); }; i.src = u; });
  /** pede uma tira. Devolve o objeto na hora; o desenho chega depois */
  const tira = (n) => TIRA[n] || (TIRA[n] = ((o) => { o.p = medidas().then((m) => m[n] ? imagem(DIR + n + ".webp").then((c) => { if (c) { o.c = c; o.f = m[n].f; o.e = m[n].e; } }) : void 0).then(() => o); return o; })({ c: null, t: null, f: null, e: 1 }));
  const AGUA = /afogado|espirro/, NOITE = /gm-dono-[27]/, FXS = ["hit", "forte", "defesa", "chao", "carga", "quebra", "nocaute", "raio"], tem = (n) => !!(TIRA[n] && TIRA[n].c);
  /** o carro de cada um e quem desce dele. e = tamanho, roda = [frente para trás, em pontos], m = quanto a mola cede */
  const CARRO = { agente: { v: "van", p: "agente", som: "van" }, capitao: { v: "caveirao", p: "soldado", som: "capitao_7" }, maquinista: { v: "trem", p: "fantasma", som: "maquinista_7" } };
  /** tudo de que um lutador precisa; larga a arte de quem não está na luta */
  const EXTRA = { ademir: ["gm-caco", "gm-nuvem", "gr-elo", "gr-elo2"], moacir: ["gm-moacir-5", "gm-moacir-8", "gm-fogo", "gm-bomba", "gr-elo", "gr-elo2"], toninho: ["gm-papel", "gm-ademir-2"], afogado: ["gm-espirro", "gr-ancora", "gr-elo", "gr-elo2"], momo: ["gr-surdo", "gm-momo-3", "gr-canhao"], dono: ["gr-cabo", "gr-ponta"], maquinista: ["gr-poste", "gm-fogo"], observador: ["fx-feixev", "gr-cabo", "gr-ponta", "gr-drone", "gm-bomba"], capitao: ["gm-gas", "gm-bomba", "gr-cabo"], agente: ["fx-feixeo", "gm-bomba"] };
  /** nome do desenho: objeto quando existe um gr- com esse nome, senão matéria */
  const OBJ = new Set("tijolo marreta carrinho viga bola saco pneu chave motor porta oleo recibo carimbo gaveta pilha caneta livro ancora aguaviva surdo estandarte foguete canhao carvao roda cancela trilho camera drone escudo lata arame mina cassetete cartao maleta guarda caneta2 relogio coroa leao".split(" ")), nome = (g) => OBJ.has(g) ? "gr-" + g : g === "chao" ? "" : "gm-" + g;
  const pecas = (n, eu) => { const L = new Set(FXS.map((k) => "fx-" + k)); if (eu) L.add("gm-bomba"); else { const K = RINHAG.KIT[n]; for (const o of [...K.pod, ...Object.values(K.seg || {})]) if (o.g && !/^(trem|caveirao)$/.test(o.g) && nome(o.g)) L.add(nome(o.g)); (EXTRA[n] || []).forEach((k) => L.add(k)); if (CARRO[n]) { L.add("ve-" + CARRO[n].v); L.add("pe-" + CARRO[n].p); } } return [...L]; };
  const carrega = (n, eu) => { return Promise.all(pecas(n, eu).map((k) => tira(k).p)); };
  const larga = (L) => { const fica = new Set(L.flatMap(([n, eu]) => pecas(n, eu))); for (const k in TIRA) if (/^(g[mr]|ve|pe)-/.test(k) && !fica.has(k)) delete TIRA[k]; };
  const zera = () => { CAUDA.length = GOLPE.length = 0; VIVO.clear(); for (const k in CORDA) delete CORDA[k]; PRESO[0] = PRESO[1] = null; };
  /** um quadro da tira, preso na âncora dele (o meio, ou o meio do pé). x, y em pontos do motor */
  function poe(PL, n, i, x, y, o = {}) {
    const q = tira(n); if (!q.c) return false; const f = q.f[cl(i | 0, 0, q.f.length - 1)]; if (f[2] < 3) return true; const t = q.t || (q.t = MOTOR.textura(q.c)), W = q.c.width, H = q.c.height;
    const p = ATOR.quad({ w: f[2] / 2, h: f[3] / 2 }, x, y, o.z || 12, o.a || 0, { d: o.d || 1, ax: -f[4] / f[2], ay: (f[3] + f[5]) / f[3], e: q.e * (o.e || 1), ex: o.ex || 1, ey: o.ey || 1, cor: o.cor || (NOITE.test(n) ? [.52, .5, .56, .02] : AGUA.test(n) ? [.84, 1.06, 1.2, .05] : [1.14, 1.14, 1.14, .05]), rug: .6, uv: [f[0] / W, f[1] / H, (f[0] + f[2]) / W, (f[1] + f[3]) / H] });
    p.tex = t; PL.push(p); return true;
  }
  /** pancada, risco de golpe, poeira: roda uma vez e acaba. seg = lutador que ele acompanha */
  const fx = (n, x, y, o = {}) => { if (GOLPE.length > 26) GOLPE.shift(); GOLPE.push({ n: /^g[mr]-/.test(n) ? n : "fx-" + n, x, y, t: 0, fps: 24, d: 1, e: 1, c: [1, .8, .5], z: 18, i1: 12, ...o }); };
  // ---------- qual desenho, pela idade ----------
  const NASCE = [3, 2, 3, 3, 3, 4, 3, 4], GIRA = [4, 2, 4, 3, 4, 5, 4, 5], ciclo = (t, k) => { const a = NASCE[k] * 3; return t < a ? t / NASCE[k] | 0 : 3 + ((t - a) / GIRA[k] | 0) % 5; };
  // o que cai do céu foi desenhado voando para a direita: gira até apontar para o chão
  const QUEDA = { moacir: -.75 };
  const chao = (k, tipo) => k === 2 || k === 3 || k === 6 || tipo === "atravessa";
  const cauda = (n, x, y, o) => { if (CAUDA.length > 14) CAUDA.shift(); CAUDA.push({ n, x, y, t: 0, i0: 8, i1: 12, fps: 15, d: 1, e: 1, z: 13, ...o }); };
  /** desenha um poder vivo. Devolve falso se a arte dele não existe */
  function vivo(PL, p, mx, ctx) {
    const o = p.o, k = o.art || p.k, n = p.g && !OBJ.has(p.g) ? "gm-" + p.g : "gm-" + p.n + "-" + k; if (p.t < 0) return true; if (!tem(n)) return tira(n).f != null;
    const t = p.t, rem = p.vida - t, tipo = o.tipo || ""; let x = p.x, y = p.y, e = p.e, a = 0, i = ciclo(t, p.k), z = 13; const v = { n, x, y, e, d: p.d, k: p.k, tipo, t };
    if (tipo === "cai") { e = 1; a = (QUEDA[p.n] || 0) * p.d; if (rem <= 16) { i = 8 + cl((16 - rem) / 4, 0, 3.9); y = 62; a = 0; v.fim = 1; } else y = Math.max(62, y); z = 16; }
    else if (tipo === "atravessa") { y = 0; e = 1; i = 3 + (t / 4 | 0) % 5; z = 16; }
    else if (tipo === "feixe" || tipo === "orbita") return false;
    else if (o.jato) { i = t < 6 ? t / 2 | 0 : rem < 9 ? 8 + (9 - rem) / 2.4 : 3 + (t / 3 | 0) % 5; x -= p.d * 6; e = p.e; z = 15; v.fim = rem < 10 ? 1 : 0; }
    else if (o.muro) { // o chão vai se abrindo em tijolo até chegar em alguém
      const w = "gm-" + p.n + "-5"; for (const [r, j] of [[0, t / 3 & 1], [30, 0], [58, 11]]) if (t > r / 3) poe(PL, w, j, mx + x - p.d * r, 0, { d: p.d, z: 13 - r * .02, e: 1 }); v.fim = 1; VIVO.set(p.id, v); return true; }
    else if (p.k === 5) { e = .5; i = 4 + (t / 4 | 0) % 4; }
    else if (p.k === 1) { x += p.d * 4; z = 15; }
    else if (p.k === 0) a = Math.abs(p.vy || 0) > 1 ? Math.atan2(p.vy, Math.abs(p.vx) || 1) * p.d : p.a && !o.gira ? p.a : 0;
    if (chao(p.k, tipo)) y = p.k === 6 ? Math.max(0, p.y - 66) : 0;
    v.x = x; v.y = y; v.e = e; v.a = a;
    poe(PL, n, i, mx + x, y, { d: p.d, z, e, a, ex: 1 });
    VIVO.set(p.id, v); return true;
  }
  // ---------- objetos e cordas ----------
  /** objeto no ângulo a (radianos, contra o relógio). Cada ângulo já foi desenhado: o pixel nunca entorta */
  const obj = (PL, n, x, y, a = 0, o = {}) => { const q = tira("gr-" + n), N = q.f ? q.f.length : 1; return poe(PL, "gr-" + n, ((Math.round(a / 6.2832 * N) % N) + N) % N, x, y, o); };
  /** desenho que sai do chão: só a parte de cima, até a altura h */
  function cresce(PL, n, x, h, o = {}) { const q = tira("gr-" + n); if (!q.c) return; const f = q.f[0], k = q.e / 2, H = Math.min(f[3], Math.max(1, Math.round(h / k))), W_ = q.c.width, H_ = q.c.height, T = q.t || (q.t = MOTOR.textura(q.c)), l = f[2] * k, d = o.d || 1, x0 = x + (d > 0 ? f[4] : -f[4] - f[2]) * k, a = f[0] / W_, b = (f[0] + f[2]) / W_; PL.push({ tex: T, o: [x0, 0, o.z || 12], u: [l, 0, 0], w: [0, H * k, 0], n: [0, 0, 1], uv: [d > 0 ? a : b, f[1] / H_, d > 0 ? b : a, (f[1] + H) / H_], cor: [1.14, 1.14, 1.14, .05], rug: .6 }); }
  /** elos ou pedaços de cabo ao longo de uma linha de pontos */
  function linha(PL, P, mx, passo, z, n1 = "elo", n2 = "elo2") { let r = 0, k = 0; for (let i = 1; i < P.length; i++) { const [x0, y0] = P[i - 1], [x1, y1] = P[i], L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0); while (r < L && k < 90) { const u = r / Math.max(.01, L); obj(PL, k & 1 ? n2 : n1, mx + x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, a, { z: typeof z === "function" ? z(k) : z }); r += passo; k++; } r -= L; } }
  /** corrente que pesa: pontos soltos, presos nas duas pontas, com gravidade e chão */
  const CORDA = {}; function corda(ch, x0, y0, x1, y1, L, w, N = 15) {
    let c = CORDA[ch]; if (!c || Math.abs(c.P[0][0] - x0) > 220) c = CORDA[ch] = { q: w.q, P: Array.from({ length: N }, (_, i) => { const u = i / (N - 1), X = x0 + (x1 - x0) * u, Y = Math.max(3, y0 + (y1 - y0) * u - Math.sin(u * 3.14) * 20); return [X, Y, X, Y]; }) };
    const P = c.P, seg = L / (N - 1); for (let n = cl(w.q - c.q, 0, 5); n > 0; n--) { for (let i = 1; i < N - 1; i++) { const p = P[i], vx = (p[0] - p[2]) * .94, vy = (p[1] - p[3]) * .96; p[2] = p[0]; p[3] = p[1]; p[0] += p[1] <= 3.1 ? vx * .6 : vx; p[1] = Math.max(3, p[1] + vy - .62); } }
    c.q = w.q; for (let k = 0; k < 14; k++) { P[0][0] = x0; P[0][1] = y0; P[N - 1][0] = x1; P[N - 1][1] = y1; for (let i = 1; i < N; i++) { const a = P[i - 1], b = P[i], dx = b[0] - a[0], dy = b[1] - a[1], D = Math.hypot(dx, dy) || .01; if (D < seg) continue; const k_ = (D - seg) / D * .5; if (i > 1) { a[0] += dx * k_; a[1] += dy * k_; } if (i < N - 1) { b[0] -= dx * k_; b[1] -= dy * k_; } } for (let i = 1; i < N - 1; i++) if (P[i][1] < 3) P[i][1] = 3; }
    P[0][0] = x0; P[0][1] = y0; P[N - 1][0] = x1; P[N - 1][1] = y1; return P;
  }
  /** a âncora do Afogado, com a corrente que sai da mão dele */
  function ancora(PL, f, mx, w) {
    const A = f.anc; if (!A) return; const h = RINHAG.mao(f), al = A.a + 1.5708, rx = A.x + Math.cos(al) * 38, ry = Math.max(4, A.y + Math.sin(al) * 38), D = Math.hypot(rx - h[0], ry - h[1]), tras = A.z < -.15, z = tras ? 2.4 : A.m || A.z > .15 ? 13 : 3.1, P = corda("anc" + f.i, h[0], h[1], rx, ry, Math.max(D * (A.m ? 1.012 : 1.05), A.m ? 60 : 118), w);
    linha(PL, P, mx, 8.4, (k) => tras ? k < 3 ? 12 : 2.3 : A.m || A.z > .15 ? 12.6 : 9); obj(PL, "ancora", mx + A.x, A.y, A.a, { z });
  }
  /** faixa de luz em qualquer ângulo, feita do mesmo raio em pixel */
  function raioA(PL, n, x, y, a, d, tam, esp, t, z) { const q = tira(n); if (!q.c) return; const T = q.t || (q.t = MOTOR.textura(q.c)), f = q.f[(t / 3 | 0) % q.f.length], L = f[2] * esp / f[3], c = Math.cos(a) * d, s_ = Math.sin(a), H = q.c.height; for (let r = 0; r < tam; r += L) { const l = Math.min(L, tam - r); PL.push({ tex: T, o: [x + c * r + s_ * esp / 2 * d, y + s_ * r - Math.cos(a) * esp / 2, z], u: [c * l, s_ * l, 0], w: [-s_ * esp * d, Math.cos(a) * esp, 0], n: [0, 0, 1], uv: [0, f[1] / H, l / L, (f[1] + f[3]) / H], cor: [1.3, 1.3, 1.3, .5], rug: 1 }); } }
  const vida12 = (t, vida, a = 9, b = 14) => t < a ? t / (a / 3) | 0 : t > vida - b ? 8 + Math.min(3, (t - vida + b) / (b / 4) | 0) : 3 + ((t - a) / 4 | 0) % 5;
  /** desenha um golpe próprio. c = { ponto, poeira, lz, w, ret } */
  function golpe(PL, p, mx, c) {
    const T = p.o.tipo, t = p.t, x = mx + p.x, y = p.y, d = p.d, g = p.g, F = DES[T]; if (!F) return false; F(PL, p, { T, t, x, y, d, g, mx, o: p.o, ...c }); return true;
  }
  const fogo_ = [1, .55, .2], agua_ = [.55, .62, .6], raio_ = [.6, .75, 1], DES = {
    lanca(PL, p, c) { if (c.t < 1) return; const bum = p.g === "caneta2" && p.s !== 9 && c.t > 1 && Math.abs(p.vx) < .1; if (c.g === "carrinho") { obj(PL, c.g, c.x, c.y + (c.t >> 2 & 1), 0, { d: c.d, z: 13 }); if (c.t % 5 === 0) c.poeira(p.x - c.d * 30, 2, 60); return; } obj(PL, c.g, c.x, c.y, p.a, { d: c.d, z: 13 }); if (c.g === "carvao") { c.lz(p.x, c.y, 20, 90, fogo_, 1.1); if (R() < .6) c.ponto(p.x, c.y, 1, fogo_, { v: 20, up: 20, g: -20, s: 1.4, t: .5 }); } else if (c.g === "arame" || c.g === "pneu") { if (c.y < 26 && c.t % 6 === 0) c.poeira(p.x, 2, 50); } else if (c.g === "lata" && R() < .5) c.ponto(p.x, c.y, 1, [.5, .52, .25], { v: 14, up: 12, g: -8, s: 2, t: .7, br: 1 }); else if (c.g === "saco" && R() < .5) c.ponto(p.x, c.y, 1, [.5, .49, .47], { v: 20, g: 60, s: 1.6, t: .6, br: 1 }); if (bum && c.t % 6 < 3) c.lz(p.x, c.y + 6, 14, 70, [1, .3, .1], 1.6); },
    corre(PL, p, c) { if (c.t < 1) return; if (c.g === "chao") { if (c.t % 7 === 1) fx("chao", p.x, 0, { z: 13, fps: 30 }); return; } const v = c.t > p.vida - 12 ? 8 + (c.t - p.vida + 12) / 3 : c.t < 7 && c.g !== "dono-0" ? 1 + c.t / 4 : 3 + (c.t / (c.g === "dono-0" ? 4 : 5) | 0) % 5; poe(PL, "gm-" + c.g, v, c.x, c.o.chao ? c.y : c.y - 4, { d: c.d, z: 13 }); if (/afogado/.test(c.g) && R() < .7) c.ponto(p.x - c.d * 30, c.o.chao ? 20 : c.y, 1, agua_, { v: 70, up: 40, g: 240, s: 1.5, t: .5, br: 1 }); },
    brota(PL, p, c) { if (c.t < 1) return; if (OBJ.has(c.g)) { const h = c.t < 9 ? 158 * (1 - (1 - c.t / 9) ** 3) : c.t > 36 ? 158 * (1 - (c.t - 36) / 10) : 158; cresce(PL, c.g, c.x + (c.t < 12 ? c.t & 1 : 0), h, { z: 13, d: c.d }); return; } poe(PL, "gm-" + c.g, vida12(c.t, p.vida), c.x, 0, { d: c.d, z: 13 }); if (/maquinista/.test(c.g)) c.lz(p.x, 60, 40, 150, [.8, .85, .9], .8); },
    zona(PL, p, c) { const u = Math.min(1, c.t / 9), sai = p.vida - c.t; if (c.g === "oleo") { obj(PL, "oleo", c.x, 2.5, 0, { z: 13.5, ex: sai < 14 ? Math.max(.1, sai / 14) : u }); if (c.o.ef === "fogo") for (const q of [-34, 0, 34]) poe(PL, "gm-fogo", sai < 14 ? 11 - sai / 4 : c.t < 9 ? c.t / 3 : 3 + (c.t / 4 + q / 17 + 2 | 0) % 5, c.x + q, 0, { z: 13.6, d: q ? 1 : -1 }); if (c.o.ef === "fogo") c.lz(p.x, 30, 40, 190, fogo_, 1.6 + R() * .5); return; }
      if (c.g === "trilho") { cresce(PL, "trilho", c.x, 52 * (sai < 14 ? sai / 14 : u) * .55, { z: 13 }); const cd = c.o.cada || 80, m = c.t % cd; if (c.t > 12 && m > cd - 40) { const forte = m > cd - 22; if (c.t % 3 === 0) c.ponto(p.x + (R() - .5) * 220, 26, forte ? 5 : 1, raio_, { v: forte ? 170 : 60, s: 1.4, t: .3 }); if (forte) { for (const q of [-78, 0, 78]) poe(PL, "fx-raio", (c.t / 2 + q | 0 + 40) % 8, c.x + q, 30, { z: 14 }); c.lz(p.x, 30, 40, 260, raio_, 2 + R()); } } return; }
      if (c.g === "arame") { for (const [q, a] of [[-26, 0], [0, 1.3], [26, 2.6]]) obj(PL, "arame", c.x + q * u, 23, a, { z: 13 + q * .01 }); return; }
      if (c.g === "fogo") { poe(PL, "gm-fogo", vida12(c.t, p.vida, 6, 12), c.x, 0, { z: 13.4 }); c.lz(p.x, 20, 24, 110, fogo_, 1.2 + R() * .4); return; }
      const v = sai < 28 ? 8 + (28 - sai) / 7 : c.t < 12 ? c.t / 4 : 3 + (c.t / 9 | 0) % 5; poe(PL, "gm-" + c.g, v, c.x + Math.sin(c.t * .03) * 4, 0, { z: 13.6 }); poe(PL, "gm-" + c.g, v > 7 ? v : c.t < 12 ? c.t / 4 : 3 + (c.t / 9 + 2 | 0) % 5, c.x - 26, 0, { z: 3, d: -1 }); },
    mao(PL, p, c) { const a = p.a, G_ = c.g; if (c.o.plano) { const ca = Math.cos(a), ps = Math.atan2(Math.sin(a) * .16, ca || .01); obj(PL, G_, c.x, c.y, ps, { d: c.d, z: Math.sin(a) > .12 ? 2.4 : 14, ex: Math.max(.24, Math.abs(ca)) }); return; } obj(PL, G_, c.x, c.y, G_ === "guarda" ? a - 1.5708 : a, { d: c.d, z: 13 }); },
    bume(PL, p, c) { obj(PL, "coroa", c.x, c.y, p.a, { d: c.d, z: 13 }); if (R() < .4) c.ponto(p.x, c.y, 1, [1, .8, .35], { v: 20, s: 1.3, t: .4 }); },
    rico(PL, p, c) { obj(PL, c.g, c.x, c.y, p.a, { d: c.d, z: 13 }); if (R() < .5) c.ponto(p.x, c.y, 1, [1, .8, .35], { v: 14, s: 1.2, t: .35 }); },
    pendulo(PL, p, c) { linha(PL, [[p.x - Math.sin(p.a) * 50, c.y + Math.cos(p.a) * 50], [p.px, p.py + 20]], c.mx, 9, 12.5); obj(PL, "bola", c.x, c.y, p.a, { z: 13 }); },
    "iça"(PL, p, c) { linha(PL, [[p.x, c.y + 40], [p.x + Math.sin(p.t * .2) * 3, 420]], c.mx, 9, 12.4); obj(PL, "motor", c.x, c.y, p.a, { d: c.d, z: 13 }); if (R() < .5) c.ponto(p.x, c.y - 30, 1, [.12, .1, .08], { v: 20, g: 300, s: 2, t: .6, br: 1 }); },
    desaba(PL, p, c) { if (c.t < 1 && p.mira || c.t < 0) return; obj(PL, c.g, c.x, c.y, p.a, { d: c.d, z: 13.4 }); },
    estica(PL, p, c) { obj(PL, "gaveta", c.x + c.d * p.mx, c.y + 8, 0, { d: c.d, z: 3.2 }); if (c.t % 4 === 0) c.poeira(p.x + c.d * p.mx, 1, 60); },
    boia(PL, p, c) { obj(PL, "aguaviva", c.x, c.y, p.a, { z: 13, ey: 1 }); c.lz(p.x, c.y, 24, 80, [.5, .6, .85], .7); if (c.t % 50 < 3) poe(PL, "fx-raio", 2 + c.t % 50, c.x, c.y - 10, { z: 14 }); },
    enfeite(PL, p, c) { obj(PL, "surdo", c.x, c.t < 5 ? (5 - c.t) * 3 : 0, 0, { z: 13, d: c.d }); },
    fogos(PL, p, c) { if (c.t < 1) return; obj(PL, "foguete", c.x, c.y, p.a, { d: c.d, z: 13 }); c.ponto(p.x - c.d * 10, c.y - 12, 2, [1, .7, .3], { a: -1.57, ab: .7, v: 90, s: 1.4, t: .4 }); c.lz(p.x, c.y, 24, 100, fogo_, 1.2); },
    cone(PL, p, c) { obj(PL, "canhao", c.x + c.d * (4 - Math.max(0, 10 - c.t)), c.y, 0, { d: c.d, z: 13.6 }); if (c.t < 34) poe(PL, "gm-momo-5", c.t / 2.9, c.x + c.d * 128, c.y, { d: c.d, z: 13.4 }); if (c.t < 5) c.lz(p.x + c.d * 60, c.y, 30, 200, fogo_, 2); },
    rasteja(PL, p, c) { for (const [q, z] of [[0, 13], [-18, 3], [16, 3.1]]) poe(PL, "gm-dono-2", (c.t / 5 + q | 0 + 40) & 1, c.x + q, 0, { d: q < 0 ? -1 : 1, z }); },
    fio(PL, p, c) { if (c.t < 0) { if (c.t % 4 === 0) c.ponto(p.x, 300, 2, raio_, { v: 90, s: 1.3, t: .6 }); return; } const P = [], yy = p.y, ba = Math.min(1, c.t / 9), sol = c.t > p.vida - 8 ? (c.t - p.vida + 8) * 40 : 0; for (let i = 0; i <= 14; i++) { const u = i / 14; P.push([p.x + Math.sin(u * 5 + c.t * .5) * 16 * u * ba + (1 - u) * 40, 360 + sol + (yy - 360) * u]); } linha(PL, P, c.mx, 12, 13, "cabo", "cabo"); const e = P[14], b = P[13]; obj(PL, "ponta", c.mx + e[0], e[1], Math.atan2(e[1] - b[1], e[0] - b[0]), { z: 13.2 }); if (c.t > 7 && !sol) { poe(PL, "fx-raio", (c.t / 2 | 0) % 8, c.mx + e[0], Math.max(22, e[1] + 6), { z: 14, d: c.t & 4 ? 1 : -1 }); c.lz(p.x, 30, 40, 240, raio_, 1.6 + R() * 1.6); c.ponto(p.x, 12, 1, [1, .85, .5], { v: 170, s: 1.4, t: .4 }); } },
    cancela(PL, p, c) { obj(PL, "cancela", c.x, 34, p.a, { d: c.d, z: 13 }); cresce(PL, "poste", c.x - c.d * 6, Math.min(56, c.t * 9), { d: c.d, z: 13.2 }); if (c.t % 16 < 8) c.lz(p.x + c.d * Math.cos(p.a) * 150, 34 + Math.sin(p.a) * 150, 24, 90, [1, .12, .08], 1.4); },
    laserv(PL, p, c) { const k = Math.min(1, (p.vida - c.t) / 4 + .2); raioA(PL, "fx-feixev", c.x, c.y, p.a, c.d, 640, 16 * k + 3, c.t, 13); for (let i = 1; i < 5; i++) c.lz(p.x + c.d * Math.cos(p.a) * i * 80, c.y + Math.sin(p.a) * i * 80, 30, 110, [1, .15, .1], 1); if (p.a < 0) { const L = c.y / -Math.tan(p.a); if (L < 500) c.ponto(p.x + c.d * L, 3, 2, fogo_, { v: 130, s: 1.4, t: .3 }); } },
    chicote(PL, p, c) { const P = [], L = p.mx; for (let i = 0; i <= 18; i++) { const u = i / 18; P.push([p.x + c.d * L * u, c.y + Math.sin(u * 7 - c.t * .75) * 20 * u * Math.min(1, L / 200) * (1 - u * .55) * (c.t < 9 ? 1.3 : .8) - (c.t > 12 ? (c.t - 12) * 3 * u : 0)]); } linha(PL, P, c.mx, 12, 13, "cabo", "cabo"); const e = P[18], b = P[17]; obj(PL, "ponta", c.mx + e[0], e[1], c.d > 0 ? Math.atan2(e[1] - b[1], e[0] - b[0]) : Math.atan2(e[1] - b[1], e[0] - b[0]), { z: 13.2 }); if (c.t > 4 && c.t < 16) { poe(PL, "fx-raio", (c.t / 2 | 0) % 8, c.mx + e[0], e[1], { z: 14, d: c.d }); c.lz(e[0], e[1], 30, 140, raio_, 1.8); } },
    suicida(PL, p, c) { obj(PL, "drone", c.x, c.y, p.a, { d: c.d, z: 13 }); if (c.t % 8 < 4) c.lz(p.x, c.y, 20, 100, [1, .1, .05], 2); },
    drone(PL, p, c) { obj(PL, "drone", c.x, c.y + Math.sin(c.t * .9) * 1.2, p.a, { d: c.d, z: 11 }); c.lz(p.x, c.y - 8, 26, 80, [1, .2, .12], .8); },
    pulso(PL, p, c) { const r = p.mx; for (let i = 0; i < 9; i++) { const a = i * .7 + c.t * .1, X = Math.cos(a) * r, Y = 60 + Math.sin(a) * r * .8; if (Y > 4) poe(PL, "fx-raio", 1 + (c.t / 3 + i | 0) % 7, c.x + X, Y, { z: 14, d: i & 1 ? 1 : -1 }); } c.lz(p.x, 60, 40, 260, raio_, 2 * (1 - c.t / 24)); },
    mina(PL, p, c) { const v = p.vida - c.t; obj(PL, c.g, c.x + (c.g === "maleta" && v < 24 ? c.t & 1 : 0), 0, 0, { d: c.d, z: 13 }); if (c.g === "maleta") { if (v < 30 && c.t % 6 < 3) c.lz(p.x, 20, 20, 110, [1, .3, .1], 2); } else if (c.t % 44 < 6) c.lz(p.x, 14, 16, 80, [1, .1, .05], 1.8); },
    mira(PL, p, c) { if (c.t < 1 || c.t > 53) return; const s_ = c.t > 40 ? 11 : 11 + (40 - c.t) * .5, z = 22, cor = [1.7, .16, .1, .9]; if (c.t > 40 && c.t % 4 < 2) return; for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { c.ret(c.x + a * s_ - (a > 0 ? 6 : 0), c.y + b * s_, 6, 1, z, cor); c.ret(c.x + a * s_, c.y + b * s_ - (b > 0 ? 6 : 0), 1, 6, z, cor); } c.ret(c.x - 1, c.y - 1, 2, 2, z, cor); },
    junto(PL, p, c) { if (c.o.corda) { linha(PL, [[p.x + c.d * 12, c.y + 100], [p.px, p.py]], c.mx, 12, 3.2, "cabo", "cabo"); return; } if (c.g === "porta") obj(PL, "porta", c.x + c.d * 6, c.y + 2, 1.5708, { d: c.d, z: 13 }); else if (c.g === "roda") obj(PL, "roda", c.x + c.d * 6, c.y + 22, p.a, { d: c.d, z: 13 }); else if (c.g === "escudo") obj(PL, "escudo", c.x + c.d * 40, c.y + 50 + (c.t >> 2 & 1), 0, { d: c.d, z: 13 }); else if (c.g) poe(PL, "gm-" + c.g, c.t < 6 ? 1 + c.t / 3 : 3 + (c.t / 5 | 0) % 5, c.x + c.d * 6, 0, { d: c.d, z: 13 }); },
    talho(PL, p, c) { if (c.t < 0) return; poe(PL, "gm-dono-1", c.t / 2, c.x + ((p.j || 0) % 3 - 1) * 10, c.y + ((p.j || 0) % 2) * 14 - 6, { d: (p.j || 0) & 1 ? -c.d : c.d, z: 14 }); if (c.t < 4) c.lz(p.x, c.y, 30, 150, [1, .6, .25], 1.4); },
    relogio(PL, p, c) { const v = p.vida - c.t; if (v < 24 && c.t % 6 < 3) return; obj(PL, "relogio", c.x, c.y + Math.sin(c.t * .08) * 2, 0, { z: 14 }); },
    copia() {}
  };
  /** o olho e o satélite abrem, carregam, atiram e fecham. u = começo do tiro */
  const arma = (PL, n, x, y, t, tiro, rem, o) => { const i = t < tiro * .6 ? t / (tiro * .2) | 0 : t < tiro ? 3 + (t / 4 & 1) : rem < 10 ? 10 + (10 - rem) / 5 : 5 + (t / 3 | 0) % 5; return poe(PL, n, i, x, y, o); };
  /** raio contínuo: o desenho corre ao longo dele, em 4 quadros. d = 1 direita, -1 esquerda, 0 cai do céu até (x, y) */
  function feixe(PL, n, x, y, d, tam, esp, t, z) {
    const q = tira(n); if (!q.c) return; const T = q.t || (q.t = MOTOR.textura(q.c)), f = q.f[(t / 3 | 0) % 4], k = esp / (f[3] / 2), L = f[2] / 2 * k, v0 = (f[1] + .5) / q.c.height, v1 = (f[1] + f[3] - .5) / q.c.height, s = (t * 11) % L; let r = 0, c = (L - s) % L;
    for (let i = 0; r < tam && i < 9; i++) { const l = Math.min(L - c, tam - r), a = c / L, b = (c + l) / L, o = { tex: T, n: [0, 0, 1], cor: [1, 1, 1, .06], rug: 1 }; if (d) PL.push({ ...o, o: [d > 0 ? x + r : x - r - l, y - esp / 2, z], u: [l, 0, 0], w: [0, esp, 0], uv: d > 0 ? [a, v0, b, v1] : [b, v0, a, v1] }); else PL.push({ ...o, o: [x + esp / 2, y + tam - r - l, z], u: [0, l, 0], w: [-esp, 0, 0], uv: [b, v0, a, v1] }); r += l; c = 0; }
  }
  /** quem sumiu do mundo deixa o estouro no lugar */
  function some(w, CORES) {
    const ha = new Set(w.pj.map((p) => p.id));
    for (const [id, v] of VIVO) if (!ha.has(id)) { VIVO.delete(id); if (v.fim || v.tipo === "atravessa") continue; if (v.k === 5) continue; const gira = v.k === 6; cauda(v.n, v.x, v.y, { d: v.d, e: v.e, a: v.a || 0, fps: gira ? 11 : 16, z: v.k === 1 ? 15 : 14 }); void CORES; }
  }
  // ---------- quem está preso ----------
  /** desenha a prisão ou o muro em volta de alguém. Devolve se o corpo ainda aparece */
  function prisao(PL, f, dono, mx, t) {
    const st = f.st === "preso" && !f.mord ? f.muro ? 1 + f.muro : 1 : 0; let s = PRESO[f.i];
    if (!st) { if (s) { if (s.st === 1) cauda(s.n, s.x, s.y, { fps: 14, z: 15 }); PRESO[f.i] = null; } return true; }
    if (!s) s = PRESO[f.i] = { t0: t, tb: -1, n: "gm-" + dono + "-5" }; if (s.st && st > s.st) s.tb = t; s.st = st; s.x = f.x; s.y = f.muro ? 0 : f.y + 50; const id = (t - s.t0) * 60;
    if (f.muro) { const u = s.tb < 0 ? 9 : (t - s.tb) * 60, tr = u < 14 ? Math.sin(u * 2.4) * (14 - u) * .42 : 0; poe(PL, s.n, id < 12 ? id / 3 : 3 + f.muro, mx + f.x + tr, 0, { z: id < 12 ? 14 : 2.2, e: 1, cor: u < 3 ? [1.6, 1.5, 1.4, .1] : [1.12, 1.12, 1.12, .05] }); return id < 11; }
    poe(PL, s.n, id < 16 ? id / 4 : 4 + (id / 5 | 0) % 4, mx + f.x, s.y, { z: 14, e: 1.04 }); return true;
  }
  const desaba = (n, x, b) => { PRESO.forEach((s, i) => { if (s && Math.abs(s.x - x) < 40) PRESO[i] = null; }); cauda("gm-" + n + "-5", x, 0, { i0: b ? 7 : 9, i1: 12, fps: b ? 15 : 9, z: 16, e: 1 }); };
  const estouro = (n, k, x, y, e = 1) => cauda("gm-" + n + "-" + k, x, y, { e, fps: 10, z: 21 });
  /** o carro: caixa na mola, rodas que giram pelo caminho andado, porta de correr. X = meio; est = { x0, v, y, vy, a, va } guarda a mola. Tira ve-: 0 fechado, 1 aberto, 2 folha da porta, 3 roda, 4 biela */
  function carro(PL, n, x, est, porta, z, e = 1, d = 1) {
    const q = tira("ve-" + CARRO[n].v), M = MED && MED["ve-" + CARRO[n].v]; if (!q.c || !M) return null; const y = est.y || 0, a = (est.a || 0), R0 = M.rodas, gi = -est.giro, o = { z, d, e, a };
    const ve = "ve-" + CARRO[n].v, cs = Math.cos(a), sn = Math.sin(a); poe(PL, ve, porta > 0 ? 1 : 0, x, y, o);
    if (porta > 0 && M.corre) { const px = -M.corre * porta * e * d; poe(PL, ve, 2, x + px * cs, y + px * sn, { ...o, z: z + .25 }); }
    else if (porta > 0) { const px = M.dob * e * d, ab = porta < .55; poe(PL, ve, ab ? 2 : 5, x + px * cs, y + px * sn, { ...o, z: z + .25, ex: ab ? Math.max(.1, 1 - porta / .55 * .9) : .12 + .88 * (porta - .55) / .45 }); }
    for (const [rx, ry, re] of R0) poe(PL, ve, 3, x + rx * e * d, ry * e, { z: z + .5, e: e * (re || 1), a: gi * d }); if (M.biela) { const rr = M.manivela * e, an = gi * d + (d > 0 ? M.pino : Math.PI - M.pino), bx = (R0[0][0] + R0[R0.length - 1][0]) / 2 * e * d; poe(PL, ve, 4, x + bx + Math.cos(an) * rr, R0[0][1] * e + Math.sin(an) * rr, { z: z + .7, e, d }); } return M;
  }
  /** a mola do carro: v = velocidade agora. Freou, o bico desce; parou, balança e assenta */
  function mola(est, x, dt, peso = 0) { const v = dt > 0 ? (x - est.x) / dt : 0; if (est.x == null) { est.x = x; est.v = 0; est.giro = 0; est.y = est.vy = est.a = est.va = 0; return est; } const ac = cl((v - est.v) * .6, -160, 160); est.giro += (x - est.x) / (est.raio || 20); est.v = v; est.x = x; est.va += (-est.a * 210 - est.va * 8 + ac * .055 * 1) * dt; est.a = cl(est.a + est.va * dt, -.07, .07); est.vy += (-est.y * 260 - est.vy * 9 + (Math.abs(v) > 60 ? (R() - .5) * 420 : 0) - peso) * dt; est.y = cl(est.y + est.vy * dt, -5, 5); return est; }
  /** o que roda sozinho: caudas e pancadas */
  function solto(PL, w, mx, dt, luz) {
    for (const L of [CAUDA, GOLPE]) for (let j = L.length - 1; j >= 0; j--) {
      const o = L[j], cd = L === CAUDA, i = (o.i0 || 0) + (o.t * o.fps | 0), fim = o.i1; if (i >= fim) { L.splice(j, 1); continue; } const f = o.seg == null ? null : w.f[o.seg], x = f ? f.x + o.x * o.d : o.x, y = f ? f.y + o.y : o.y;
      poe(PL, o.n, i, mx + x, y, cd ? { d: o.d, z: o.z, e: o.e, a: o.a } : { d: o.d, z: o.z, e: o.e, a: o.a, cor: o.cor }); if (!cd && o.l) luz(x, y + 20, 40, o.l, o.c, 1.6 * (1 - i / 12)); o.t += dt; }
  }
  return { golpe, obj, ancora, raioA, linha, corda, nome, OBJ, medidas, tira, carrega, larga, zera, poe, fx, vivo, arma, feixe, some, prisao, desaba, solto, tem, ciclo, chao, estouro, carro, mola, CARRO };
})();
