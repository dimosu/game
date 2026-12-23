/* ==== FUNDO v29.57: o fundo de cada cômodo, separado do resto ====
   Um fundo tem três planos (longe, meio, perto), cada um com um desenho pronto, altura própria e passo de parallax próprio,
   mais névoa, cor, estado (a, b, c, d) e peças soltas que só existem no fundo. Cômodos vizinhos com o mesmo fundo viram uma
   paisagem só, sem emenda. Tudo procedural: a mesma semente dá o mesmo desenho nos dois aparelhos.
   Formato (fd no cômodo): { longe, meio, perto, dy:[3], nevoa, cor, forca, est, s, itens:[{t,x,y,k,n,vira}] }.
   x da peça = distância do centro do cômodo; y = pé; k = tamanho; n = plano (0 longe, 1 meio, 2 perto). */
const FUNDO = window.FUNDO = (() => {
  const { css, mix: M3, mul, disc, hcol, tree, house, sobrado, tower, brick, vine } = SCN.K;
  const REF = 800, CAP = 5000, FIM = 326, PX = [0.06, 0.15, 0.28], DEP = [0.52, 0.28, 0.08];
  const branco = [255, 255, 255], LIM = { itens: 60 };
  const r = (x, a, b, w, h, k) => { x.fillStyle = k; x.fillRect(Math.round(a), Math.round(b), Math.round(w), Math.round(h)); };
  /** Paleta do horário, puxada para o estado do fundo. */
  function paleta(per, est) {
    const P = Object.assign({ per }, SCN.PAL[per] || SCN.PAL.noite), n = per === "noite", puxa = (c, k) => { P.haze = M3(P.haze, c, k); P.sil = M3(P.sil, mul(c, 0.5), k * 0.7); };
    P.mar = (BD_PAL[per] || BD_PAL.noite).sea.map(hex);
    if (est === "b") { P.lit = 0; puxa(n ? [44, 44, 58] : [186, 184, 172], 0.5); }
    if (est === "c") { P.lit = 0.02; puxa(n ? [92, 30, 22] : [196, 112, 70], 0.6); P.tint = P.tint ? M3(P.tint, [150, 60, 30], 0.6) : [150, 80, 50]; P.tk = Math.max(P.tk, 0.26); P.dark *= 0.8; }
    if (est === "d") { P.lit *= 0.5; P.winL = [176, 240, 96]; puxa(n ? [34, 66, 44] : [150, 176, 112], 0.6); P.tint = P.tint ? M3(P.tint, [60, 100, 50], 0.6) : [100, 130, 80]; P.tk = Math.max(P.tk, 0.24); }
    return P;
  }
  const cor = (P, b, d) => css(hcol(P, b, d)), claro = (P, b, d, k = 0.25) => css(M3(hcol(P, b, d), branco, k)), escuro = (P, b, d, k = 0.7) => css(mul(hcol(P, b, d), k));
  const jan = (P, R, d, m = 1) => css(R() < P.lit * m ? P.winL : M3(P.win, P.haze, d));
  /** Perfil de morro: f(q) = y do topo. */
  function morro(x, W, f, c, borda) { for (let q = 0; q < W; q++) { const y = f(q) | 0; r(x, q, y, 1, VH - y, c); if (borda) r(x, q, y, 1, 1, borda); } }
  const onda = (R, base, a, b, la, lb) => { const u = R() * 6, v = R() * 6; return (q) => base - a * Math.sin(q / la + u) - b * Math.sin(q / lb + v); };
  const domo = (q, c, w, h) => { const d = (q - c) / w; return Math.abs(d) < 1 ? h * Math.pow(1 - d * d, 0.6) : 0; };
  /** Água até embaixo, com brilho. */
  function agua(x, R, W, P, y) {
    for (let j = y; j < FIM; j++) r(x, 0, j, W, 1, css(M3(P.mar[j < y + 10 ? 2 : j < y + 34 ? 1 : 0], P.haze, 0.3)));
    for (let i = 0; i < W * 0.5; i++) r(x, R() * W, y + 2 + R() * R() * 80, 2 + R() * 6, 1, css(M3(P.mar[2], branco, 0.3)));
  }
  const luzinha = (x, a, b, P, k) => { if (P.lit > 0.1 && P.per !== "dia") { r(x, a, b, 1, 1, k || css(P.winL)); } };

  // ---------------------------------------------------------------- os desenhos: f(x, R, W, P, d, V)  V = lista do que se mexe
  const T = {
    morros(x, R, W, P, d) { morro(x, W, onda(R, 122, 26, 12, 190, 71), css(M3(P.sil, P.haze, 0.62))); morro(x, W, onda(R, 148, 16, 8, 130, 47), css(M3(P.sil, P.haze, 0.4)), css(M3(M3(P.sil, P.haze, 0.4), branco, 0.14))); },
    cristo(x, R, W, P) { x.drawImage(SCN.K.far(P, R, W, P.per), 0, 0); },
    agulhas(x, R, W, P) {
      const f = onda(R, 134, 14, 7, 120, 41), pc = [];
      for (let q = 30 + R() * 80; q < W; q += 70 + R() * 120) pc.push([q, 20 + R() * 30, 24 + R() * 40]);
      const g = (q) => { let y = f(q); for (const p of pc) { const e = Math.abs(q - p[0]) / p[1]; if (e < 1) y = Math.min(y, f(p[0]) - p[2] * Math.pow(1 - e, 1.25) + Math.sin(q * 0.5) * 1.5); } return y; }, c = css(M3(P.sil, P.haze, 0.56));
      morro(x, W, g, c); for (let q = 0; q < W; q++) { const y = g(q); if ((q * 7) % 11 < 3) r(x, q, y + 4 + (q * 5 % 17), 1, 5, css(M3(P.sil, P.haze, 0.44))); }
      morro(x, W, onda(R, 160, 12, 5, 150, 53), css(M3(P.sil, P.haze, 0.36)));
    },
    pao(x, R, W, P) {
      const HZ = 176, f = onda(R, HZ - 14, 14, 7, 170, 63), cs = [];
      for (let q = W * 0.5 + R() * 60 - 30; q < W + 300; q += 620 + R() * 300) cs.push(q);
      for (let q = W * 0.5 - 640; q > -200; q -= 640) cs.push(q);
      morro(x, W, (q) => f(q), css(M3(P.sil, P.haze, 0.66)));
      const g = (q) => { let y = HZ + 3; for (const c of cs) y = Math.min(y, HZ - domo(q, c, 34, 78), HZ - domo(q, c - 56, 32, 36), HZ - domo(q, c + 62, 46, 16)); return y; }, c1 = M3(P.sil, P.haze, 0.42);
      for (let q = 0; q < W; q++) { const y = g(q) | 0; if (y > HZ) continue; r(x, q, y, 1, HZ - y + 2, css(c1)); r(x, q, y, 1, 1, css(M3(c1, branco, 0.18))); if ((q * 5) % 9 < 3) r(x, q, y + 8 + (q * 7 % 22), 1, 6, css(mul(c1, 0.88))); }
      for (const c of cs) { for (let q = c - 56; q < c; q++) r(x, q, HZ - 37 - (q - c + 56) * 0.7 - Math.sin((q - c + 56) / 56 * 3.14) * -4, 1, 1, css(mul(c1, 0.7))); r(x, c - 28, HZ - 53, 4, 3, "#d8a32a"); }
      agua(x, R, W, P, HZ);
      for (let i = 0; i < W / 110; i++) { const q = R() * W, y = HZ + 8 + R() * 34; r(x, q, y, 5, 1, "#f4f0e4"); r(x, q + 1, y - 5, 1, 5, "#e8e4d8"); r(x, q + 2, y - 4, 2, 3, "#f4f0e4"); }
      for (let i = 0; i < W * 0.2; i++) luzinha(x, R() * W, HZ - 1 - R() * 10, P);
    },
    mar(x, R, W, P) {
      const HZ = 170;
      agua(x, R, W, P, HZ);
      for (let q = R() * 200; q < W; q += 240 + R() * 260) { const w = 40 + R() * 60, h = 12 + R() * 26, c = M3(P.sil, P.haze, 0.5); for (let i = 0; i < w; i++) { const y = h * Math.pow(Math.sin(i / w * 3.14), 0.8); r(x, q + i, HZ - y, 1, y + 1, css(c)); r(x, q + i, HZ - y, 1, 1, css(M3(c, branco, 0.2))); } }
      for (let q = 60 + R() * 160; q < W; q += 260 + R() * 340) { const y = HZ + 6 + R() * 12, k = hcol(P, "#7a2a20", 0.35); r(x, q, y - 5, 46, 6, css(k)); r(x, q + 2, y + 1, 42, 1, css(mul(k, 0.7))); r(x, q + 34, y - 13, 9, 8, cor(P, "#e8e4d8", 0.35)); for (let i = 0; i < 4; i++) r(x, q + 3 + i * 7, y - 9 - (i % 2) * 3, 6, 4 + (i % 2) * 3, cor(P, ["#3f74b0", "#c0262a", "#d9a52e", "#3f7a4e"][i], 0.35)); luzinha(x, q + 36, y - 11, P); }
    },
    skyline(x, R, W, P) {
      for (const [d, b, a, h] of [[0.7, 190, 34, 60], [0.5, 200, 26, 44]]) for (let q = -10; q < W;) {
        const w = 12 + R() * 22 | 0, t = b - a - R() * h | 0, c = M3(P.sil, P.haze, d); r(x, q, t, w, VH - t, css(c)); r(x, q, t, w, 1, css(M3(c, branco, 0.16))); r(x, q, t, 2, VH - t, css(mul(c, 0.92)));
        if (R() < 0.3) r(x, q + (w >> 1), t - 9, 1, 9, css(c)); if (R() < 0.2) r(x, q + 3, t - 4, w - 6, 4, css(c));
        for (let y = t + 4; y < b + 20; y += 5) for (let i = 3; i < w - 2; i += 4) if (R() < 0.7) r(x, q + i, y, 2, 2, css(R() < P.lit * 0.9 ? M3(P.winL, P.haze, 0.25) : mul(c, 0.88)));
        q += w + (R() < 0.3 ? 5 : 1);
      }
    },
    ponte(x, R, W, P) {
      const HZ = 178, c = M3(P.sil, P.haze, 0.3), lt = M3(c, branco, 0.25);
      morro(x, W, onda(R, HZ - 16, 12, 6, 150, 57), css(M3(P.sil, P.haze, 0.62))); agua(x, R, W, P, HZ);
      const v = W * 0.5, y = (q) => HZ - 20 - 24 * Math.exp(-Math.pow((q - v) / 190, 2));
      for (let q = 0; q < W; q++) { r(x, q, y(q), 1, 5, css(c)); r(x, q, y(q), 1, 1, css(lt)); if (Math.abs(q - v) < 90) r(x, q, y(q) + 5, 1, 4 + Math.pow(Math.abs(q - v) / 90, 2) * 9, css(mul(c, 0.9))); }
      for (let q = v % 34; q < W; q += Math.abs(q - v) < 90 ? 60 : 34) { if (Math.abs(q - v) < 70) continue; r(x, q, y(q) + 5, 4, HZ + 8 - y(q) - 5, css(mul(c, 0.86))); r(x, q - 2, HZ + 7, 8, 2, css(mul(c, 0.7))); }
      for (let q = 8; q < W; q += 22) { r(x, q, y(q) - 6, 1, 6, css(c)); luzinha(x, q, y(q) - 7, P); }
      for (let q = 12; q < W; q += 26 + R() * 60) r(x, q, y(q) - 2, 4 + R() * 6, 2, cor(P, R.p(["#c0262a", "#e8e4d8", "#d9a52e", "#3f74b0"]), 0.3));
    },
    fabrica(x, R, W, P, d, V) {
      morro(x, W, onda(R, 160, 8, 5, 170, 53), css(M3(P.sil, P.haze, 0.6)));
      for (let q = -10; q < W;) {
        const t = R(), c = M3(P.sil, P.haze, 0.42), l = css(M3(c, branco, 0.18)), s = css(mul(c, 0.84)), k = css(c), B = 186;
        if (t < 0.34) { const h = 66 + R() * 40; for (let j = 0; j < h; j++) { const w = 5 + j / h * 5; r(x, q + 8 - w / 2, B - h + j, w, 1, j % 14 < 5 && j < 40 ? css(M3(hcol(P, "#b03a2e", 0.42), c, 0.3)) : k); r(x, q + 8 - w / 2, B - h + j, 1, 1, l); } V.push({ f: "fumaca", x: q + 8, y: B - h, k: 0.8, s: q | 0 }); q += 26; }
        else if (t < 0.62) { const w = 30 + R() * 26 | 0, h = 24 + R() * 16 | 0; r(x, q, B - h, w, h, k); for (let i = 0; i < w; i += 12) for (let j = 0; j < 7; j++) r(x, q + i, B - h - j, 12 - j * 1.6, 1, j ? k : s); r(x, q, B - h, w, 1, l); for (let i = 4; i < w - 5; i += 8) r(x, q + i, B - h + 8, 5, 4, jan(P, R, 0.4)); q += w + 4; }
        else if (t < 0.82) { const w = 20 + R() * 12 | 0, h = 22 + R() * 14 | 0; r(x, q, B - h, w, h, k); r(x, q + 2, B - h - 3, w - 4, 3, k); r(x, q + 2, B - h, 3, h, l); r(x, q + w - 4, B - h, 4, h, s); for (let j = 6; j < h; j += 7) r(x, q, B - h + j, w, 1, s); q += w + 5; }
        else { const h = 50 + R() * 26; for (let j = 0; j < h; j++) { r(x, q + 2 + j * 0.05, B - j, 1, 1, k); r(x, q + 16 - j * 0.05, B - j, 1, 1, k); if (j % 9 === 0) r(x, q + 2, B - j, 14, 1, k); } r(x, q + 7, B - h - 10, 3, 14, k); V.push({ f: "fogo", x: q + 8, y: B - h - 9, k: 0.6, s: q | 0 }); q += 24; }
      }
      r(x, 0, 186, W, VH, css(M3(P.sil, P.haze, 0.34)));
    },
    favelona(x, R, W, P) {
      const f = onda(R, 118, 34, 14, 230, 83); morro(x, W, f, css(M3(P.sil, P.haze, 0.5)));
      for (let y = 78; y < 230; y += 4) for (let q = R() * 5; q < W;) { const w = 3 + (R() * 5 | 0); if (y > f(q) + 3 && R() < 0.9) { const c = hcol(P, HOUSE_COLS[R() * HOUSE_COLS.length | 0], 0.5); r(x, q, y, w, 5, css(c)); r(x, q, y, w, 1, css(M3(c, branco, 0.2))); r(x, q, y + 1, 1, 4, css(mul(c, P.sh))); if (R() < 0.55) r(x, q + 1 + (w >> 2), y + 2, 1, 1, css(R() < P.lit * 1.4 ? P.winL : mul(c, 0.55))); } q += w; }
    },
    porto(x, R, W, P) {
      const HZ = 184, B = HZ; morro(x, W, onda(R, 164, 10, 5, 160, 57), css(M3(P.sil, P.haze, 0.62)));
      for (let q = 20 + R() * 60; q < W; q += 100 + R() * 110) { const c = M3(hcol(P, "#b0482e", 0.44), P.haze, 0.1), k = css(c), s = css(mul(c, 0.8)); for (const e of [0, 30]) { r(x, q + e, B - 58, 3, 58, k); r(x, q + e, B - 58, 1, 58, s); } for (let i = 0; i < 28; i++) r(x, q + 2 + i, B - 6 - i * 1.7, 1, 1, s); r(x, q - 34, B - 62, 78, 4, k); r(x, q - 34, B - 62, 78, 1, css(M3(c, branco, 0.25))); r(x, q + 12, B - 86, 3, 26, k); P2(x, q + 13, B - 86, q - 32, B - 62, s); P2(x, q + 13, B - 86, q + 42, B - 62, s); r(x, q - 20, B - 58, 1, 18, s); r(x, q - 24, B - 40, 9, 5, cor(P, "#3f74b0", 0.4)); luzinha(x, q + 13, B - 88, P, "#ff5a4a"); }
      for (let q = 0; q < W; q += 15) { const n = 1 + (R() * 4 | 0); for (let i = 0; i < n; i++) { const c = hcol(P, R.p(["#3f74b0", "#b03a2e", "#d08a2e", "#3f7a4e", "#8d8a84"]), 0.4); r(x, q, B - 6 - i * 6, 14, 6, css(c)); r(x, q, B - 6 - i * 6, 14, 1, css(M3(c, branco, 0.2))); for (let j = 2; j < 14; j += 3) r(x, q + j, B - 5 - i * 6, 1, 4, css(mul(c, 0.82))); } }
      agua(x, R, W, P, HZ);
    },
    // ----- meio
    morro(x, R, W, P) { x.drawImage(SCN.K.mid(P, R, W), 0, 0); },
    predios(x, R, W, P) { for (let q = -8 + R() * 20; q < W; q += 30 + R() * 34) tower(x, P, R, q | 0, 262, 28 + (R() * 24 | 0), 70 + (R() * 90 | 0)); r(x, 0, 258, W, VH, cor(P, "#6a6660", 0.3)); },
    conjunto(x, R, W, P, d) {
      morro(x, W, onda(R, 208, 8, 4, 200, 61), cor(P, "#5a6a4a", 0.34));
      for (let q = -20; q < W;) {
        const c = hcol(P, R.p(["#e0c890", "#d8b0a0", "#a8c0b8", "#d8d0b8"]), 0.28), faixa = hcol(P, R.p(["#a8442a", "#3f6a8a", "#4a7a4e"]), 0.28), w = 86, h = 92 + (R() * 2 | 0) * 14, t = 246 - h, n = R.i(1, 9);
        r(x, q, t, w, h + 20, css(c)); r(x, q, t, w, 2, css(M3(c, branco, 0.3))); r(x, q, t, 3, h + 20, css(mul(c, P.sh))); r(x, q + 38, t - 8, 12, h + 20, css(faixa)); r(x, q + 38, t - 8, 2, h + 20, css(mul(faixa, 0.75)));
        for (let j = t + 7; j < 244; j += 14) { for (const e of [6, 17, 28, 54, 65, 76]) { r(x, q + e - 1, j - 1, 8, 9, css(mul(c, 0.72))); r(x, q + e, j, 6, 7, jan(P, R, 0.28, 1.1)); if (R() < 0.14) r(x, q + e, j + 8, 6, 3, cor(P, R.p(["#e8e4d8", "#c0262a", "#3f74b0"]), 0.24)); } r(x, q, j + 11, w, 1, css(mul(c, 0.86))); r(x, q + 42, j + 1, 4, 5, css(mul(faixa, 0.55))); }
        T0(x, "BL " + n, q + 8, 236, css(mul(c, 0.6)));
        if (R() < 0.5) { r(x, q + 12, t - 10, 14, 10, cor(P, "#8d8a84", 0.28)); r(x, q + 12, t - 10, 14, 1, claro(P, "#8d8a84", 0.28)); }
        q += w + 10 + R() * 26 | 0; if (R() < 0.6) tree(x, P, q - 8, 252, 12 + (R() * 6 | 0), 0.26);
      }
      r(x, 0, 248, W, VH, cor(P, "#6a7a4e", 0.3));
    },
    mata(x, R, W, P) { x.drawImage(SCN.K.serra(P, R, W), 0, 0); },
    cachoeira(x, R, W, P, d, V) {
      x.drawImage(SCN.K.serra(P, R, W), 0, 0);
      for (let q = W * 0.5; q < W + 400; q += 760) for (const e of q > W * 0.5 ? [q, W - q] : [q]) { const top = 134; for (let j = 0; j < 150; j++) { const w = 26 + j * 0.24 + Math.sin(j * 0.3) * 2; r(x, e - w, top + j, w * 2, 1, css(M3(hcol(P, "#6a6a62", 0.26), [0, 0, 0], ((j * 7) % 5) * 0.03))); r(x, e - 7 - j * 0.04, top + j, 14 + j * 0.08, 1, css(M3(hcol(P, "#dcecf2", 0.2), P.haze, 0.1))); } V.push({ f: "agua", x: e, y: top, k: 1, s: 3 }); for (let i = 0; i < 9; i++) tree(x, P, e + (i % 2 ? 1 : -1) * (34 + R() * 22) | 0, top + 14 + i * 14, 9 + (R() * 6 | 0), 0.24); }
    },
    galpoes(x, R, W, P) {
      morro(x, W, onda(R, 210, 6, 3, 200, 61), cor(P, "#6a6660", 0.4));
      for (let q = -30; q < W;) {
        const w = 90 + R() * 70 | 0, h = 42 + R() * 26 | 0, t = 250 - h, c = hcol(P, R.p(["#8d8a84", "#a8563a", "#7a8a94", "#b8a88a"]), 0.26), arco = R() < 0.45;
        r(x, q, t, w, h + 20, css(c)); r(x, q, t, 3, h + 20, css(mul(c, P.sh)));
        const te = hcol(P, "#a09c94", 0.24);
        if (arco) for (let i = 0; i < w; i++) { const a = Math.sin(i / w * 3.14) * 18; r(x, q + i, t - a, 1, a + 1, css(i % 5 ? te : mul(te, 0.82))); r(x, q + i, t - a, 1, 1, css(M3(te, branco, 0.3))); }
        else for (let i = 0; i < w; i++) { const a = 14 - (i % 28) / 28 * 14; r(x, q + i, t - a, 1, a, css(i % 28 < 2 ? M3(P.win, P.haze, 0.2) : te)); r(x, q + i, t - a, 1, 1, css(M3(te, branco, 0.25))); }
        for (let i = 8; i < w - 14; i += 18) { r(x, q + i, t + 8, 12, 7, jan(P, R, 0.24)); r(x, q + i + 6, t + 8, 1, 7, css(mul(c, 0.6))); }
        r(x, q + (w >> 1) - 12, 226, 24, 30, css(mul(te, 0.8))); for (let j = 228; j < 250; j += 3) r(x, q + (w >> 1) - 12, j, 24, 1, css(mul(te, 0.65)));
        if (R() < 0.6) { x.globalAlpha = 0.9; const g = R.p(["OFICINA", "SUCATA", "GALPAO 7", "TRANSPORTES", "DEPOSITO"]); T0(x, g, q + 8, t + 20, css(mul(c, 0.55))); x.globalAlpha = 1; }
        q += w + 6 + R() * 20 | 0;
      }
      r(x, 0, 250, W, VH, cor(P, "#6a6058", 0.26));
    },
    centro(x, R, W, P) { const gl = []; for (let q = R() * 40; q < W; q += 50 + R() * 90) tower(x, P, R, q | 0, 262, 30 + (R() * 22 | 0), 100 + (R() * 80 | 0)); for (let q = -14; q < W;) { const w = 34 + (R() * 20 | 0); sobrado(x, P, R, q, 262, w, 58 + (R() * 26 | 0), 0.2, gl); q += w; } brilha(x, gl, P); r(x, 0, 262, W, VH, cor(P, "#5a5650", 0.2)); },
    arcos(x, R, W, P) {
      for (let q = R() * 40; q < W; q += 60 + R() * 110) tower(x, P, R, q | 0, 262, 30 + (R() * 22 | 0), 90 + (R() * 70 | 0));
      const c = hcol(P, "#f0ece0", 0.16), k = css(c), s = css(mul(c, 0.76)), t = 140, S0 = 44;
      r(x, 0, t, W, 14, k); r(x, 0, t, W, 2, css(M3(c, branco, 0.3))); r(x, 0, t + 14, W, 2, s);
      for (let q = (W * 0.5 % S0) - S0; q < W; q += S0) { r(x, q, t + 16, 12, 120, k); r(x, q, t + 16, 3, 120, s); r(x, q + 12, t + 56, S0 - 12, 5, k); r(x, q + 12, t + 56, S0 - 12, 1, s); for (const y of [t + 16, t + 61]) for (let j = 0; j < 16; j++) { const w = 16 - Math.round(Math.sqrt(256 - (16 - j) * (16 - j))); r(x, q + 12, y + j, w, 1, k); r(x, q + S0 - w, y + j, w, 1, k); } }
      const b = W * 0.5 - 30; r(x, b, t - 16, 48, 16, "#e2b22a"); r(x, b, t - 4, 48, 2, "#a87a14"); r(x, b, t - 16, 48, 2, "#a87a14"); for (let i = 0; i < 5; i++) r(x, b + 3 + i * 9, t - 12, 7, 6, css(P.lit > 0.3 ? P.winL : M3(P.win, [90, 110, 140], 0.5))); r(x, b + 23, t - 25, 1, 9, P.pole);
      r(x, 0, 262, W, VH, cor(P, "#6a6a5a", 0.2));
    },
    teleferico(x, R, W, P, d, V) {
      x.drawImage(SCN.K.mid(P, R, W), 0, 0);
      const n = Math.max(2, Math.round(W / 420)), pt = [];
      for (let i = 0; i <= n; i++) pt.push([i * W / n, 96 + (i % 2) * 22 + R() * 10]);
      for (let i = 0; i < n; i++) V.push({ f: "gondola", x: pt[i][0], y: pt[i][1], x1: pt[i + 1][0], y1: pt[i + 1][1], s: i, k: 1 });
      pt.forEach(([q, y], i) => { const c = hcol(P, i % 2 ? "#e8e4d8" : "#8d8a84", 0.24); if (i % 2) { r(x, q - 24, y + 4, 48, 26, css(c)); for (let e = 0; e < 48; e++) r(x, q - 24 + e, y + 4 - Math.sin(e / 48 * 3.14) * 10, 1, 11, cor(P, "#b03a2e", 0.24)); r(x, q - 20, y + 12, 40, 7, jan(P, R, 0.2, 1.6)); for (let e = -14; e < 20; e += 10) r(x, q + e, y + 12, 1, 7, css(c)); r(x, q - 24, y + 30, 48, 60, css(mul(c, 0.7))); } else { for (let j = 0; j < 120; j++) { const w = 3 + j * 0.05; r(x, q - w, y + j, w * 2, 1, css(j % 10 ? c : mul(c, 0.8))); } r(x, q - 12, y - 3, 24, 4, css(mul(c, 0.7))); } });
    },
    viaduto(x, R, W, P, d, V) {
      for (let q = R() * 40; q < W; q += 44 + R() * 70) tower(x, P, R, q | 0, 262, 26 + (R() * 22 | 0), 60 + (R() * 60 | 0));
      const c = hcol(P, "#a09c94", 0.2), t = 168; r(x, 0, t, W, 14, css(c)); r(x, 0, t, W, 2, css(M3(c, branco, 0.3))); r(x, 0, t + 10, W, 4, css(mul(c, 0.72)));
      for (let q = 20; q < W; q += 96) { r(x, q - 14, t + 14, 34, 6, css(mul(c, 0.8))); r(x, q - 3, t + 20, 12, 90, css(mul(c, 0.9))); r(x, q - 3, t + 20, 3, 90, css(mul(c, 0.68))); if (R() < 0.5) T0(x, R.p(["PZ", "ZN", "QZ", "PAZ"]), q - 1, t + 46, cor(P, R.p(["#c0262a", "#3f74b0", "#1a1a20"]), 0.16)); }
      for (let q = 60; q < W; q += 120) { r(x, q, t - 26, 1, 26, P.pole); r(x, q - 6, t - 26, 13, 1, P.pole); luzinha(x, q - 6, t - 25, P); luzinha(x, q + 6, t - 25, P); }
      for (let i = 0; i < W / 170; i++) V.push({ f: "carro", x: i * 170, y: t, k: 1, s: i, w: W });
      r(x, 0, 262, W, VH, cor(P, "#5a5650", 0.2));
    },
    estadio(x, R, W, P) {
      x.drawImage(SCN.K.mid(P, R, W), 0, 0);
      for (let e = W * 0.5; e < W + 300; e += 900) for (const q of e > W * 0.5 ? [e, W - e] : [e]) {
        const c = hcol(P, "#d8d4c8", 0.2), B = 236; for (let i = -130; i < 130; i++) { const a = Math.sqrt(1 - Math.pow(i / 131, 2)), h = 34 + a * 26; r(x, q + i, B - h, 1, h, css(i % 13 === 0 ? mul(c, 0.66) : c)); r(x, q + i, B - h, 1, 5, css(mul(c, 0.8))); r(x, q + i, B - h, 1, 1, css(M3(c, branco, 0.35))); if (i % 13 > 3 && a > 0.3) r(x, q + i, B - h * 0.55, 1, h * 0.22, css(R() < 0.7 ? mul(c, 0.42) : mul(c, 0.5))); }
        for (const i of [-112, -46, 46, 112]) { const y = B - 92; r(x, q + i, y, 2, 60, P.pole); r(x, q + i - 7, y - 9, 16, 10, P.pole); for (let a = 0; a < 4; a++) for (let b = 0; b < 2; b++) r(x, q + i - 5 + a * 4, y - 7 + b * 4, 2, 2, P.per === "dia" ? "#d8dce0" : "#fff4c8"); if (P.per !== "dia") halo(x, q + i, y - 4, 20, "#fff4c8", 0.07); }
      }
      r(x, 0, 234, W, VH, cor(P, "#5a6a4a", 0.22));
    },
    barranco(x, R, W, P) {
      const f = onda(R, 168, 18, 7, 150, 47), c = hcol(P, "#a8623a", 0.24); morro(x, W, f, css(c), cor(P, "#5a7a3e", 0.24));
      for (let i = 0; i < W * 0.9; i++) { const q = R() * W, y = f(q) + 4 + R() * 90; r(x, q, y, 1, 3 + R() * 10, css(mul(c, 0.8 + R() * 0.3))); }
      for (let q = 0; q < W; q += 3) if (R() < 0.8) r(x, q, f(q) - 2 - R() * 3, 2, 4, css(mul(hcol(P, "#5a7a3e", 0.22), 0.9 + R() * 0.3)));
      for (let q = R() * 30; q < W; q += 34 + R() * 40) { const w = 24 + R() * 16 | 0, h = 18 + R() * 9 | 0, y = f(q + w / 2) + 6 + R() * 22 | 0, m = hcol(P, R.p(["#8a6a48", "#7a5a3e", "#a08a6a", "#6a7a80"]), 0.18); for (let i = 0; i < w; i += 3) r(x, q + i, y - h, 3, h, css(mul(m, 0.84 + R() * 0.3))); r(x, q - 2, y - h - 3, w + 4, 4, cor(P, "#9a978f", 0.18)); r(x, q - 2, y - h - 3, w + 4, 1, claro(P, "#9a978f", 0.18)); r(x, q + 5, y - h + 6, 6, 6, jan(P, R, 0.18, 1.4)); r(x, q + w - 10, y - h + 5, 6, h - 5, css(mul(m, 0.5))); for (let i = 2; i < w; i += 9) r(x, q + i, y, 2, 14 + R() * 16, css(mul(m, 0.55))); }
      for (let q = 30 + R() * 90; q < W; q += 190 + R() * 160) for (let j = 0; j < 46; j++) { const w = 40; r(x, q + j * 0.3, 214 + j, w, 1, css(j % 9 === 0 ? mul(hcol(P, "#a5a196", 0.2), 0.7) : hcol(P, "#a5a196", 0.2))); }
    },
    orla(x, R, W, P) { for (let q = -8; q < W;) { const w = 30 + R() * 30 | 0, t = 128 + R() * 60 | 0, c = hcol(P, R.p(["#e8e0cc", "#d8c8a8", "#c8d0d8", "#e0c8b8", "#b8c8c0"]), 0.28); r(x, q, t, w, VH - t, css(c)); r(x, q, t, w, 2, css(M3(c, branco, 0.35))); r(x, q, t, 3, VH - t, css(mul(c, P.sh))); for (let y = t + 6; y < 254; y += 9) { r(x, q + 3, y + 5, w - 5, 1, css(mul(c, 0.72))); for (let i = 5; i < w - 6; i += 8) r(x, q + i, y, 6, 5, jan(P, R, 0.3, 1.1)); } if (R() < 0.4) r(x, q + 6, t - 7, 12, 7, css(mul(c, 0.9))); q += w + (R() < 0.4 ? 4 : 0); } r(x, 0, 256, W, VH, cor(P, "#c9b48a", 0.24)); },
    // ----- perto
    casas(x, R, W, P, d, V, o) { const gl = [], B = 270; let nt = 160 + R() * 260; for (let q = -14; q < W;) { if (q > nt) { tree(x, P, q + 18, B, 20 + (R() * 8 | 0), d); nt = q + 420 + R() * 400; q += 36; continue; } const w = 34 + (R() * 32 | 0); house(x, P, R, q, B, w, 50 + (R() * 52 | 0), d, gl); q += w + (R() < 0.25 ? 6 + (R() * 10 | 0) : 0); } brilha(x, gl, P); r(x, 0, B, W, VH, cor(P, "#6a6258", 0.1)); },
    lajes(x, R, W, P, d, V) {
      const B = 286, gl = [];
      for (let q = -20; q < W;) {
        const w = 74 + (R() * 50 | 0), h = 74 + (R() * 48 | 0), t = B - h, lj = hcol(P, "#a5a196", d), pr = hcol(P, "#8d8a84", d); house(x, P, R, q, B, w, h, d, gl);
        x.clearRect(q - 1, 0, w + 2, t - 2); // o telhado aqui é laje de uso
        for (let i = 2; i < w; i += 7) r(x, q + i, t - 13, 1, 12, css(mul(pr, 0.7))); r(x, q, t - 14, w, 2, css(pr)); r(x, q - 2, t - 2, w + 4, 4, css(lj)); r(x, q - 2, t - 2, w + 4, 1, css(M3(lj, branco, 0.3)));
        const c = hcol(P, "#2f76b8", d), a = q + 8 + R() * (w - 44); r(x, a, t - 24, 22, 20, css(c)); r(x, a, t - 24, 4, 20, css(M3(c, branco, 0.25))); r(x, a + 17, t - 24, 5, 20, css(mul(c, 0.75))); r(x, a - 2, t - 27, 26, 4, css(M3(c, branco, 0.15))); r(x, a + 2, t - 4, 18, 3, css(mul(pr, 0.7)));
        if (R() < 0.7) { const e = q + w - 18; r(x, e, t - 40, 1, 40, P.pole); for (let i = 0; i < 4; i++) r(x, e - 8 + i * 2, t - 39 + i * 4, 17 - i * 4, 1, P.pole); }
        if (R() < 0.75) { const e0 = q + 4, e1 = q + w - 6, y = t - 30; r(x, e0, y, 1, 30, P.pole); r(x, e1, y, 1, 30, P.pole); for (let i = e0; i < e1; i++) r(x, i, y + Math.sin((i - e0) / (e1 - e0) * 3.14) * 4, 1, 1, P.pole); for (let i = e0 + 4; i < e1 - 7; i += 8 + (R() * 5 | 0)) { const k = hcol(P, R.p(["#e8322e", "#f2c230", "#3aa84a", "#2f6fd8", "#f4f0e4", "#ff6fae"]), d), z = y + 2 + Math.sin((i - e0) / (e1 - e0) * 3.14) * 4; r(x, i, z, 6, 8 + R() * 4, css(k)); r(x, i, z, 1, 8, css(mul(k, 0.75))); } }
        q += w + (R() * 8 | 0);
      }
      brilha(x, gl, P);
    },
    sobrados(x, R, W, P, d) { const gl = [], B = 272; for (let q = -14; q < W;) { const w = 40 + (R() * 24 | 0); sobrado(x, P, R, q, B, w, 74 + (R() * 34 | 0), d, gl); q += w; } brilha(x, gl, P); for (let q = 0; q < W; q += 11) { const y = 186 + Math.sin(q * 0.03) * 7; r(x, q, y, 11, 1, P.pole); r(x, q + 4, y + 1, 2, 2, P.per === "dia" ? "#e8dcb0" : "#ffd27a"); } r(x, 0, B, W, VH, cor(P, "#5a5650", 0.1)); },
    arvores(x, R, W, P, d) { r(x, 0, 268, W, VH, cor(P, "#4a6a34", d)); for (let q = -8; q < W; q += 20 + R() * 34) tree(x, P, q | 0, 276, 18 + (R() * 16 | 0), d + 0.03); for (let q = 0; q < W; q += 2) if (R() < 0.6) r(x, q, 268 - R() * 8, 1, 9, css(M3(hex(P.tree[R() * 3 | 0]), P.haze, d))); },
    palmeiras(x, R, W, P, d) { for (let q = R() * 40; q < W; q += 52 + R() * 70) palma(x, R, P, q, 292, 100 + R() * 50, d); r(x, 0, 270, W, VH, cor(P, "#c9b48a", d)); for (let q = 0; q < W; q += 3) if (R() < 0.4) r(x, q, 268 + R() * 3, 3, 3, cor(P, "#5a7a3e", d)); },
    bananal(x, R, W, P, d) {
      r(x, 0, 268, W, VH, cor(P, "#4a5a2e", d));
      for (let q = -6; q < W; q += 22 + R() * 26) { const h = 34 + R() * 30, B = 276, t = P.tree.map((c) => M3(hex(c), P.haze, d)); r(x, q - 2, B - h, 5, h, cor(P, "#7a8a4a", d)); r(x, q - 2, B - h, 1, h, cor(P, "#4a5a2e", d)); for (let f = 0; f < 7; f++) { const a = -2.8 + f * 0.42 + R() * 0.2, L = 20 + R() * 14; for (let i = 0; i < L; i++) { const X = q + Math.cos(a) * i, Y = B - h + Math.sin(a) * i + i * i * 0.03, g = Math.sin(i / L * 3.14) * 4 + 1; r(x, X, Y - g / 2, 2, g, css(t[f % 2])); r(x, X, Y, 2, 1, css(t[2])); } } if (R() < 0.35) for (let j = 0; j < 9; j++) r(x, q + 4 + (j % 2), B - h + 8 + j, 4, 1, cor(P, j % 3 ? "#d9a52e" : "#7a8a2e", d)); }
    },
    muro(x, R, W, P, d) {
      const y = 214, c = M3(P.wall, P.haze, 0.06); r(x, 0, y, W, VH, css(c)); for (let i = 0; i < W / 3; i++) r(x, R() * W, y + 4 + R() * 90, 2 + R() * 11, 1 + R() * 3, css(mul(c, 0.86 + R() * 0.24)));
      for (let q = 30 + R() * 160; q < W; q += 190 + R() * 260) brick(x, q | 0, y + 10 + (R() * 30 | 0), 16 + (R() * 18 | 0), 14, hcol(P, "#a8563a", d));
      if (GRAF.im.complete && GRAF.im.width) for (let q = 6 + R() * 40; q < W;) { const g = grafPick(R); x.globalAlpha = 0.94; x.drawImage(GRAF.im, g[0], g[1], g[2], g[3], q | 0, y + 6 + (Math.max(0, 50 - g[3]) * R() | 0), g[2], g[3]); x.globalAlpha = 1; q += g[2] + 10 + R() * 50; }
      if (P.mul) { x.globalCompositeOperation = "source-atop"; x.fillStyle = css(P.per === "noite" ? [40, 24, 80] : [200, 110, 60]); x.globalAlpha = P.per === "noite" ? 0.66 : 0.16; x.fillRect(0, y, W, VH); x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; }
      r(x, 0, y - 2, W, 3, css(M3(c, branco, 0.25))); for (let q = 0; q < W; q += 4) r(x, q, y - 4 - R() * 2, 1, 3, css(M3(R.p([[120, 160, 140], [90, 120, 90], [150, 120, 70]]), P.haze, 0.2))); // caco de vidro
    },
    trem(x, R, W, P, d, V) {
      const y = 214, c = hcol(P, "#8d8a84", d); r(x, 0, y, W, VH, css(c)); r(x, 0, y, W, 2, css(M3(c, branco, 0.3))); for (let q = 0; q < W; q += 60) { r(x, q, y + 4, 1, 60, css(mul(c, 0.75))); } r(x, 0, y - 3, W, 1, cor(P, "#6a4a34", d)); for (let q = 0; q < W; q += 6) r(x, q, y - 2, 3, 2, cor(P, "#4a3a30", d));
      for (let q = 40; q < W; q += 130) { r(x, q, y - 74, 3, 74, P.pole); r(x, q, y - 70, 26, 2, P.pole); r(x, q + 22, y - 68, 1, 7, P.pole); r(x, q - 4, y - 74, 11, 2, P.pole); } r(x, 0, y - 61, W, 1, P.pole); r(x, 0, y - 67, W, 1, P.pole);
      V.push({ f: "trem", x: 0, y: y - 3, k: 1, s: 1, w: W });
    },
    baile(x, R, W, P, d, V) {
      const B = 276, L = ["#ff3a8a", "#3ac8ff", "#ffd83a", "#7aff5a", "#c05aff"]; r(x, 0, B - 8, W, VH, cor(P, "#4a4048", d));
      for (let q = 10 + R() * 50; q < W; q += 230 + R() * 90) {
        for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { const a = q + i * 20, b = B - 20 - j * 19; r(x, a, b, 19, 18, "#0e0b12"); r(x, a + 1, b + 1, 17, 16, cor(P, "#26222c", 0)); if (j === 4) { r(x, a + 3, b + 5, 13, 6, "#3a3642"); r(x, a + 5, b + 7, 9, 2, "#0a080c"); } else { disc(x, a + 9, b + 9, 6, "#3e3a48"); disc(x, a + 9, b + 9, 4, "#15121a"); disc(x, a + 9, b + 9, 1, "#5a5666"); } r(x, a, b, 1, 18, L[(i + j) % 5]); }
        r(x, q - 8, B - 122, 98, 4, P.pole); for (let i = 0; i < 5; i++) r(x, q - 4 + i * 21, B - 118, 5, 5, L[i]); V.push({ f: "canhao", x: q + 40, y: B - 118, k: 1, s: q | 0 });
        for (let i = 0; i < 26; i++) { const a = q + 96 + i * 5 + R() * 3, h = 16 + R() * 9; r(x, a, B - h, 5, h, cor(P, R.p(["#1a141c", "#241a26", "#15101a"]), 0)); disc(x, a + 2, B - h - 2 | 0, 2, "#1a121a"); if (R() < 0.25) r(x, a + 1, B - h - 10, 1, 9, "#1a121a"); }
      }
      for (let q = 0; q < W; q += 7) r(x, q, 146 + Math.sin(q * 0.03) * 5, 5, 4, cor(P, L[(q / 7 | 0) % 5], 0.1));
    },
    feira(x, R, W, P, d) {
      const B = 278; r(x, 0, B - 6, W, VH, cor(P, "#6a6258", d));
      for (let q = -10; q < W;) { const w = 58 + (R() * 16 | 0), c = hcol(P, R.p(["#c0262a", "#3f74b0", "#3f7a4e", "#d9a52e", "#e0762e"]), d), cl = hcol(P, "#ece4d0", d), t = B - 74; r(x, q + 3, t + 14, 2, 60, P.pole); r(x, q + w - 5, t + 14, 2, 60, P.pole); for (let j = 0; j < 16; j++) for (let i = -j * 0.3; i < w + j * 0.3; i += 9) r(x, q + i, t + j, Math.min(9, w + j * 0.3 - i), 1, css(mul(((i + j * 0.3) / 9 | 0) % 2 ? cl : c, j < 2 ? 1.12 : 1))); for (let i = -4; i < w + 4; i += 9) r(x, q + i, t + 16, 7, 3, css(mul(c, 0.8))); r(x, q + 1, B - 26, w - 2, 22, cor(P, "#8a6a48", d)); for (let i = 4; i < w - 8; i += 9) for (let k = 0; k < 6; k++) r(x, q + i + (k * 3) % 7, B - 30 + (k > 2 ? 2 : 0), 3, 3, cor(P, ["#e0342a", "#e8a82e", "#5aa84a", "#f0d85a", "#8a4a9a"][(i / 9 | 0) % 5], d)); if (P.per !== "dia") { r(x, q + w / 2, t + 18, 3, 3, "#ffe0a0"); halo(x, q + w / 2, t + 20, 18, "#ffd27a", 0.06); } q += w + 8 + (R() * 14 | 0); }
    },
    campo(x, R, W, P, d) {
      const B = 272; r(x, 0, 244, W, VH, cor(P, "#a8703e", d)); r(x, 0, 236, W, 8, cor(P, "#8d8a84", d)); for (let y = 218; y < 240; y += 6) { r(x, 0, y, W, 5, cor(P, "#9a968c", d + 0.04)); r(x, 0, y, W, 1, claro(P, "#9a968c", d)); }
      for (let q = 0; q < W; q += 4) if (R() < 0.35) { const k = R.p(["#c0262a", "#f2c230", "#f4f0e4", "#2f6fd8", "#1a1a20"]); r(x, q, 214 + (R() * 3 | 0) * 6, 3, 5, cor(P, k, d)); r(x, q, 212 + (R() * 3 | 0) * 6, 3, 2, cor(P, "#8a5a3e", d)); }
      const g = css(M3(hcol(P, "#a9adb2", d), P.haze, 0.1)); for (let q = 0; q < W; q += 40) r(x, q, 176, 2, 96, P.pole); x.globalAlpha = 0.55; for (let q = 0; q < W; q += 1) for (let y = 178 + q % 6; y < 244; y += 6) { r(x, q, y, 1, 1, g); r(x, q, 178 + ((y - 178 + 6 - 2 * (q % 6)) % 66 + 66) % 66, 1, 1, g); } x.globalAlpha = 1; r(x, 0, 176, W, 1, g);
      for (let q = 70; q < W; q += 300) { r(x, q, 116, 3, 160, P.pole); r(x, q - 11, 106, 26, 11, P.pole); for (let a = 0; a < 5; a++) for (let b = 0; b < 2; b++) r(x, q - 9 + a * 5, 108 + b * 4, 3, 3, P.per === "dia" ? "#d8dce0" : "#fff4c8"); if (P.per !== "dia") halo(x, q + 1, 112, 30, "#fff4c8", 0.06); const e = q + 150; r(x, e, 222, 2, 40, "#f4f0e4"); r(x, e + 60, 222, 2, 40, "#f4f0e4"); r(x, e, 221, 62, 2, "#f4f0e4"); }
    },
    fios(x, R, W, P) { postes(x, R, W, P, 262); },
    obra(x, R, W, P, d, V) {
      for (let q = R() * 40; q < W; q += 190 + R() * 60) {
        const c = hcol(P, "#a5a196", d + 0.06), n = 4 + (R() * 2 | 0), w = 128, B = 280; for (let i = 0; i < n; i++) { const y = B - i * 30; r(x, q, y - 30, w, 5, css(c)); r(x, q, y - 30, w, 1, css(M3(c, branco, 0.3))); for (let e = 2; e < w; e += 40) { r(x, q + e, y - 25, 5, 25, css(mul(c, 0.86))); r(x, q + e, y - 25, 1, 25, css(M3(c, branco, 0.15))); } if (i < 2 && R() < 0.8) brick(x, q + 8 + 40 * (R() * 3 | 0), y - 24, 32, 23, hcol(P, "#a8563a", d + 0.05)); r(x, q + 4, y - 25, w - 8, 3, css(mul(c, 0.5))); }
        const t = B - n * 30; for (let e = 3; e < w; e += 40) for (let k = 0; k < 3; k++) r(x, q + e + k * 2, t - 10 - R() * 7, 1, 17, cor(P, "#8a4c26", d)); for (let y = t; y < B; y += 15) r(x, q + w + 3, y, 14, 1, cor(P, "#b08a5a", d)); r(x, q + w + 3, t, 1, B - t, cor(P, "#b08a5a", d)); r(x, q + w + 16, t, 1, B - t, cor(P, "#b08a5a", d));
      }
      guindaste(x, R, W * 0.5 - 60, 280, 1.25, P, d); r(x, 0, 276, W, VH, cor(P, "#8a6a48", d)); for (let q = 0; q < W; q += 22) { r(x, q, 254, 21, 26, cor(P, (q / 22) % 2 ? "#b8902e" : "#a8802a", d)); r(x, q, 254, 21, 1, claro(P, "#b8902e", d)); }
    },
    ferrovelho(x, R, W, P, d) {
      const B = 282; for (let q = -20; q < W; q += 40 + (R() * 12 | 0)) { const n = 2 + (R() * 4 | 0); for (let i = 0; i < n; i++) { const a = q + R() * 8 - 4, y = B - i * 17, c = hcol(P, R.p(["#8a4a2a", "#5a6a7a", "#a8a49a", "#7a2a20", "#4a6a4e", "#b08a3a"]), d); r(x, a, y - 10, 44, 9, css(c)); for (let j = 0; j < 7; j++) r(x, a + 9 + (6 - j) * 0.8, y - 10 - j, 26 - (6 - j) * 1.6, 1, css(j < 6 ? mul(P.win, 1) : c)); r(x, a + 21, y - 16, 2, 7, css(c)); r(x, a, y - 10, 44, 1, css(M3(c, branco, 0.25))); r(x, a, y - 3, 44, 2, css(mul(c, 0.5))); for (const e of [9, 33]) disc(x, a + e | 0, y - 2, 3, "#1a1618"); for (let k = 0; k < 5; k++) r(x, a + R() * 40, y - 9 + R() * 6, 3, 1, cor(P, "#8a4a22", d)); } }
      r(x, 0, B - 4, W, VH, cor(P, "#5a4a3a", d)); guindaste(x, R, W * 0.3, B, 0.9, P, d);
    }
  };
  // ---------------------------------------------------------------- pincéis dos desenhos
  function P2(x, x0, y0, x1, y1, c) { P.line(x, x0, y0, x1, y1, c); }
  function T0(x, t, a, b, c) { pxText(0, x, t, Math.round(a), Math.round(b), c); }
  function halo(x, a, b, rr, c, f) { x.globalCompositeOperation = "lighter"; x.globalAlpha = f; for (let k = rr; k > 3; k -= 4) disc(x, Math.round(a), Math.round(b), Math.round(k), c); x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; }
  function brilha(x, gl, P) { x.globalCompositeOperation = "lighter"; const k = "rgba(" + P.winL.map((v) => v | 0).join(",") + "," + (P.dark < 0.5 ? 0.11 : 0.05) + ")"; for (let i = 0; i < gl.length; i += 2) { r(x, gl[i] - 8, gl[i + 1] - 8, 16, 17, k); r(x, gl[i] - 12, gl[i + 1] - 5, 24, 11, k); } x.globalCompositeOperation = "source-over"; }
  function palma(x, R, P, a, B, h, d) {
    const inc = (R() - 0.5) * 24, tr = hcol(P, "#8a6a48", d), t = P.tree.map((c) => M3(hex(c), P.haze, d)); for (let i = 0; i < h; i++) { const X = a + inc * Math.pow(i / h, 2); r(x, X, B - i, i < 12 ? 4 : 3, 1, css(i % 5 ? tr : mul(tr, 0.7))); r(x, X, B - i, 1, 1, css(mul(tr, 0.75))); }
    const X = a + inc + 1, Y = B - h; for (let f = 0; f < 9; f++) { const an = -3 + f * 0.36, L = 20 + R() * 8; for (let i = 0; i < L; i++) { const px = X + Math.cos(an) * i, py = Y + Math.sin(an) * i * 0.7 + i * i * 0.034; r(x, px, py, 2, 1, css(t[2])); r(x, px, py + 1, 1, 2 + (i % 3), css(t[f % 2])); } } disc(x, X + 1 | 0, Y + 3 | 0, 2, css(mul(tr, 0.8)));
  }
  function postes(x, R, W, P, B) {
    let a = -1, ya = 0; for (let q = 20 + R() * 60; q < W + 200; q += 140 + R() * 60) { const t = B - 108 + R() * 12, X = q | 0; r(x, X, t, 4, B - t + 60, P.pole); r(x, X - 11, t + 5, 26, 2, P.pole); r(x, X - 8, t + 14, 20, 2, P.pole); for (const e of [-10, -3, 6, 13]) r(x, X + e, t + 2, 1, 3, P.pole); if (R() < 0.5) { r(x, X + 5, t + 18, 8, 13, P.pole); } r(x, X - 16, t + 24, 16, 1, P.pole); if (P.per !== "dia" && P.lit > 0.05) { r(x, X - 17, t + 24, 4, 2, "#ffd890"); halo(x, X - 15, t + 27, 16, "#ffd27a", 0.06); }
      if (a >= 0) for (let k = 0; k < 6; k++) { const s = 7 + k * 3 + R() * 5; for (let u = a; u <= X; u++) { const e = (u - a) / (X - a); r(x, u, ya + 3 + (k >> 1) * 5 + (t - ya) * e + s * 4 * e * (1 - e) * 0.5, 1, 1, P.pole); } } a = X + 2; ya = t; }
  }
  function guindaste(x, R, a, B, k, P, d) { const c = hcol(P, "#d9a52e", d + 0.06), s = css(mul(c, 0.72)), l = css(c), h = 150 * k, t = B - h; for (let j = 0; j < h; j++) { r(x, a - 4, t + j, 2, 1, l); r(x, a + 4, t + j, 2, 1, s); r(x, a - 3 + (j % 14 < 7 ? j % 7 : 6 - j % 7) * 1.1, t + j, 1, 1, s); } for (const [e, z] of [[92 * k, 1], [36 * k, -1]]) for (let i = 0; i < e; i++) { r(x, a + i * z, t, 1, 2, l); r(x, a + i * z, t - 7 + i / e * 5, 1, 1, l); if (i % 6 === 0) r(x, a + i * z, t - 6 + i / e * 5, 1, 7, s); } r(x, a - 2, t - 18 * k, 4, 18 * k, l); P2(x, a, t - 18 * k, a + 80 * k, t - 2, s); P2(x, a, t - 18 * k, a - 32 * k, t - 2, s); r(x, a - 36 * k, t + 2, 11 * k, 9 * k, css(mul(hcol(P, "#8d8a84", d), 0.8))); r(x, a - 6, t + 3, 9, 9, s); r(x, a + 62 * k, t, 1, 44 * k, s); r(x, a + 62 * k - 3, t + 44 * k, 7, 4, s); luzinha(x, a, t - 18 * k - 1, P, "#ff5a4a"); }

  // ---------------------------------------------------------------- peças que só existem no fundo: f(x, R, a, b, k, P, d)  a = centro, b = pé
  const I = {};
  const peca = (id, nome, w, h, y, f, viva) => { I[id] = { id, nome, w, h, y, f, viva }; };
  peca("cristo", "Cristo no morro", 150, 150, 190, (x, R, a, b, k, P, d) => { const c = M3(P.sil, P.haze, d + 0.05), e = hcol(P, "#ece8e0", d * 0.7), W = 75 * k; for (let i = -W; i < W; i++) { const t = Math.abs(i) / W, h = 96 * k * Math.pow(1 - t, 1.5) + (1 - t) * (Math.sin(i * 0.21) * 3 + Math.sin(i * 0.07) * 5) * k; if (h > 0) { r(x, a + i, b - h, 1, h, css(c)); if ((i * 7 | 0) % 11 < 3) r(x, a + i, b - h + 5 + Math.abs(i * 5 | 0) % 23, 1, 9, css(mul(c, 0.86))); r(x, a + i, b - h, 1, 1, css(M3(c, branco, 0.15))); } } const t = b - 96 * k, s = css(e), z = css(mul(e, 0.78)); r(x, a - 4 * k, t - 6 * k, 9 * k, 8 * k, z); r(x, a - 3 * k, t - 34 * k, 6 * k, 29 * k, s); r(x, a - 3 * k, t - 34 * k, 2 * k, 29 * k, z); r(x, a - 19 * k, t - 31 * k, 38 * k, 4 * k, s); r(x, a - 19 * k, t - 28 * k, 38 * k, 1, z); r(x, a - 2 * k, t - 40 * k, 4 * k, 6 * k, s); });
  peca("pao", "Morro redondo", 120, 90, 190, (x, R, a, b, k, P, d) => { const c = M3(P.sil, P.haze, d); for (let i = -60 * k; i < 60 * k; i++) { const h = Math.max(domo(i, -8 * k, 34 * k, 84 * k), domo(i, 34 * k, 26 * k, 30 * k)); if (h > 0) { r(x, a + i, b - h, 1, h, css(c)); r(x, a + i, b - h, 1, 1, css(M3(c, branco, 0.2))); if ((i * 5 | 0) % 9 < 3) r(x, a + i, b - h + 9, 1, 7, css(mul(c, 0.88))); } } });
  peca("predio", "Prédio", 60, 130, 230, (x, R, a, b, k, P, d) => tower(x, P, R, a - 20 * k | 0, b, 40 * k | 0, 120 * k | 0));
  peca("espelhado", "Prédio espelhado", 60, 160, 230, (x, R, a, b, k, P, d) => { const w = 44 * k, h = 150 * k, c = hcol(P, "#5a8aa8", d); r(x, a - w / 2, b - h, w, h, css(c)); for (let j = 0; j < h; j += 6) for (let i = 0; i < w - 2; i += 6) r(x, a - w / 2 + i + 1, b - h + j + 1, 5, 5, css(R() < P.lit * 0.6 ? P.winL : mul(c, 0.8 + ((i + j) % 24) / 60))); r(x, a - w / 2, b - h, 2, h, css(M3(c, branco, 0.4))); r(x, a - w / 2, b - h, w, 2, css(M3(c, branco, 0.4))); r(x, a - 1, b - h - 16 * k, 1, 16 * k, P.pole); luzinha(x, a - 1, b - h - 17 * k, P, "#ff5a4a"); });
  peca("conjunto", "Bloco de conjunto", 100, 110, 230, (x, R, a, b, k, P, d) => { const c = hcol(P, "#e0c890", d), w = 84 * k, h = 96 * k; r(x, a - w / 2, b - h, w, h, css(c)); r(x, a - w / 2, b - h, w, 2, css(M3(c, branco, 0.3))); r(x, a - w / 2, b - h, 3, h, css(mul(c, P.sh))); for (let j = 7; j < h - 6; j += 14) for (let i = 7; i < w - 7; i += 12) { r(x, a - w / 2 + i - 1, b - h + j - 1, 8, 9, css(mul(c, 0.7))); r(x, a - w / 2 + i, b - h + j, 6, 7, jan(P, R, d)); } });
  peca("favela", "Punhado de casas", 150, 90, 230, (x, R, a, b, k, P, d) => { const gl = []; for (let l = 3; l >= 0; l--) { const w0 = (130 - l * 26) * k; for (let q = -w0 / 2; q < w0 / 2;) { const w = (20 + R() * 14) * Math.max(0.6, k) | 0; house(x, P, R, a + q | 0, b - l * 17 * k | 0, w, 26 + (R() * 8 | 0), d, gl); q += w; } } brilha(x, gl, P); });
  peca("igreja", "Igreja", 60, 90, 230, (x, R, a, b, k, P, d) => { const c = hcol(P, "#efe6d2", d), s = css(mul(c, 0.75)); r(x, a - 18 * k, b - 40 * k, 36 * k, 40 * k, css(c)); for (let i = 0; i < 10 * k; i++) r(x, a - 18 * k + i * 1.8, b - 40 * k - i, 36 * k - i * 3.6, 1, css(c)); r(x, a - 26 * k, b - 60 * k, 12 * k, 60 * k, css(c)); r(x, a - 26 * k, b - 60 * k, 3 * k, 60 * k, s); for (let i = 0; i < 9 * k; i++) r(x, a - 20 * k - i * 0.66, b - 69 * k + i, i * 1.33 + 1, 1, cor(P, "#8a4a3a", d)); r(x, a - 20 * k, b - 78 * k, 1, 10 * k, P.pole); r(x, a - 22 * k, b - 75 * k, 5 * k, 1, P.pole); r(x, a - 4 * k, b - 17 * k, 9 * k, 17 * k, s); disc(x, a | 0, b - 29 * k | 0, 4 * k | 0, jan(P, R, d, 1.6)); r(x, a - 22 * k, b - 52 * k, 4 * k, 8 * k, jan(P, R, d, 1.6)); });
  peca("torre", "Torre de celular", 40, 130, 230, (x, R, a, b, k, P, d) => { const c = hcol(P, "#b04a3a", d), e = hcol(P, "#e8e4d8", d), h = 120 * k; for (let j = 0; j < h; j++) { const w = 2 + j / h * 9 * k, q = css((j / 14 | 0) % 2 ? e : c); r(x, a - w, b - h + j, 1, 1, q); r(x, a + w, b - h + j, 1, 1, q); if (j % 8 === 0) r(x, a - w, b - h + j, w * 2, 1, q); r(x, a - w + (j % 16 < 8 ? j % 8 : 8 - j % 8) / 8 * w * 2, b - h + j, 1, 1, q); } for (const e2 of [-5, 0, 5]) r(x, a + e2 * k, b - h + 2, 2, 11 * k, css(e)); r(x, a, b - h - 9 * k, 1, 9 * k, css(c)); luzinha(x, a, b - h - 10 * k, P, "#ff4a3a"); });
  peca("caixa", "Caixa d'água alta", 40, 90, 230, (x, R, a, b, k, P, d) => { const c = hcol(P, "#a5a196", d); r(x, a - 5 * k, b - 60 * k, 10 * k, 60 * k, css(mul(c, 0.86))); r(x, a - 5 * k, b - 60 * k, 2 * k, 60 * k, css(mul(c, 0.68))); r(x, a - 17 * k, b - 86 * k, 34 * k, 28 * k, css(c)); r(x, a - 17 * k, b - 86 * k, 34 * k, 2, css(M3(c, branco, 0.3))); r(x, a - 17 * k, b - 86 * k, 5 * k, 28 * k, css(mul(c, 0.8))); for (let i = 0; i < 6 * k; i++) r(x, a - 17 * k + i * 2, b - 58 * k + i, 34 * k - i * 4, 1, css(mul(c, 0.7))); });
  peca("guindaste", "Guindaste", 140, 170, 230, (x, R, a, b, k, P, d) => guindaste(x, R, a, b, k, P, d));
  peca("chamine", "Chaminé", 24, 110, 230, (x, R, a, b, k, P, d) => { const c = hcol(P, "#a8563a", d), h = 104 * k; for (let j = 0; j < h; j++) { const w = 4 * k + j / h * 4 * k; r(x, a - w, b - h + j, w * 2, 1, css(j < 8 * k ? hcol(P, "#e8e4d8", d) : j % 4 ? c : mul(c, 0.8))); r(x, a - w, b - h + j, 2, 1, css(mul(c, 0.7))); } });
  peca("outdoor", "Outdoor", 80, 80, 240, (x, R, a, b, k, P, d) => { const c = hcol(P, R.p(["#c0262a", "#3f74b0", "#d9a52e", "#3f7a4e"]), d); for (const e of [-22, 22]) r(x, a + e * k, b - 38 * k, 3, 38 * k, P.pole); r(x, a - 36 * k, b - 74 * k, 72 * k, 38 * k, P.pole); r(x, a - 34 * k, b - 72 * k, 68 * k, 34 * k, css(c)); r(x, a - 34 * k, b - 72 * k, 68 * k, 1, css(M3(c, branco, 0.4))); const t = R.p(["GAS 24H", "ACAI", "MC ZÊ", "FRETES", "PIZZA"]); T0(x, t, a - textW(t) / 2, b - 58 * k, "#f6efdc"); r(x, a - 24 * k, b - 46 * k, 48 * k, 2, css(M3(c, branco, 0.5))); });
  peca("ponte", "Viaduto", 200, 60, 230, (x, R, a, b, k, P, d) => { const c = hcol(P, "#a09c94", d); r(x, a - 100 * k, b - 52 * k, 200 * k, 10 * k, css(c)); r(x, a - 100 * k, b - 52 * k, 200 * k, 2, css(M3(c, branco, 0.3))); r(x, a - 100 * k, b - 44 * k, 200 * k, 3 * k, css(mul(c, 0.7))); for (const e of [-70, 0, 70]) r(x, a + e * k - 5 * k, b - 42 * k, 10 * k, 42 * k, css(mul(c, 0.86))); });
  peca("arvore", "Árvore", 60, 70, 250, (x, R, a, b, k, P, d) => tree(x, P, a | 0, b | 0, 26 * k | 0, d));
  peca("palmeira", "Palmeira", 60, 110, 270, (x, R, a, b, k, P, d) => palma(x, R, P, a, b, 90 * k, d));
  peca("ruina", "Prédio em ruína", 70, 110, 230, (x, R, a, b, k, P, d) => { const c = hcol(P, "#8d8a84", d), w = 56 * k, h = 100 * k; let v = 0; for (let i = 0; i < w; i++) { v = clamp(v + R.i(-3, 3), -4, 26 * k); const t = b - h + v + (i / w) * 22 * k; r(x, a - w / 2 + i, t, 1, b - t, css(c)); r(x, a - w / 2 + i, t, 1, 2, css(M3(c, branco, 0.2))); } for (let j = 18; j < h - 6; j += 15 * k) for (let i = 5; i < w - 9; i += 13 * k) if (b - h + j > b - h + 26 * k) r(x, a - w / 2 + i, b - h + j, 8 * k, 9 * k, css(mul(c, 0.35))); for (let i = 0; i < 5; i++) r(x, a - w / 2 + 4 + i * 5, b - h - 8 * k + i * 3, 1, 16 * k, cor(P, "#8a4c26", d)); });
  // --- as que se mexem: desenhadas a cada quadro
  const vivo = (id, nome, w, h, y, f) => peca(id, nome, w, h, y, null, f);
  const faz = (t, n) => { const v = Math.sin(t * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); };
  vivo("fumaca", "Fumaça", 60, 120, 200, (g, a, b, k, t, P, d, s) => { const c = css(M3(P.per === "noite" ? [84, 74, 98] : [92, 88, 92], P.haze, d * 0.5)); g.fillStyle = c; for (let i = 0; i < 9; i++) { const u = ((t * 0.09 + i / 9 + s * 0.13) % 1), q = a + Math.sin(u * 5 + s) * 7 * k + u * u * 34 * k, y = b - u * 105 * k, z = (3 + u * 11) * k; g.globalAlpha = 0.6 * (1 - u) * Math.min(1, u * 8); disc(g, q | 0, y | 0, z | 0, c); } g.globalAlpha = 1; });
  vivo("fogo", "Fogo", 40, 50, 220, (g, a, b, k, t, P, d, s) => { const n = t * 9 | 0; for (let i = 0; i < 9; i++) { const h = (6 + faz(n + i * 3, s) * 18) * k * (1 - Math.abs(i - 4) / 6), q = a + (i - 4) * 3 * k; r(g, q, b - h, 3 * k, h, "#c8401a"); r(g, q, b - h * 0.65, 2 * k + 1, h * 0.65, "#f08a24"); r(g, q, b - h * 0.3, 2 * k, h * 0.3, "#ffd85a"); } g.globalCompositeOperation = "lighter"; g.globalAlpha = 0.1 + faz(n, s) * 0.05; disc(g, a | 0, b - 6 * k | 0, 26 * k | 0, "#ff7a2a"); disc(g, a | 0, b - 6 * k | 0, 15 * k | 0, "#ff9a3a"); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; });
  vivo("pipas", "Pipas no céu", 120, 60, 110, (g, a, b, k, t, P, d, s) => { const L = ["#e8322e", "#f2c230", "#2f6fd8"]; for (let i = 0; i < 3; i++) { const q = a + (i - 1) * 42 * k + Math.sin(t * 0.7 + i * 2 + s) * 12, y = b - 20 * k + Math.cos(t * 0.9 + i * 1.7) * 8 - i * 9, z = 5 * k; for (let j = -z; j <= z; j++) r(g, q - (z - Math.abs(j)) * 0.8, y + j, (z - Math.abs(j)) * 1.6 + 1, 1, cor(P, L[i], d * 0.5)); for (let j = 0; j < 14; j++) r(g, q + Math.sin(j * 0.7 + t * 4) * 2, y + z + j, 1, 1, cor(P, "#f4f0e4", d * 0.6)); } });
  vivo("passaros", "Urubus voando", 120, 50, 90, (g, a, b, k, t, P, d, s) => { for (let i = 0; i < 6; i++) { const u = t * 0.32 + i * 1.05 + s, q = a + Math.cos(u) * (30 + i * 5) * k, y = b - 14 + Math.sin(u) * (9 + i) * k, f = Math.sin(t * 5 + i * 2) > 0.3 ? 1 : 0; g.fillStyle = css(M3([24, 20, 26], P.haze, d * 0.7)); g.fillRect(q | 0, y | 0, 2, 1); for (const e of [-1, 1]) for (let j = 1; j < 4; j++) g.fillRect((q | 0) + e * j + (e > 0 ? 1 : 0), (y | 0) - (f ? j >> 1 : -(j >> 2)), 1, 1); } });
  vivo("heli", "Helicóptero", 60, 40, 90, (g, a, b, k, t, P, d, s) => { const q = a + Math.sin(t * 0.22 + s) * 150, y = b - 10 + Math.sin(t * 0.7) * 5, e = Math.cos(t * 0.22 + s) > 0 ? 1 : -1, c = css(M3(hex("#26303c"), P.haze, d * 0.6)); r(g, q - 8, y - 4, 16, 8, c); r(g, q + (e > 0 ? 4 : -8), y - 3, 5, 4, "#8fb8d8"); r(g, e > 0 ? q - 26 : q + 8, y - 3, 18, 2, c); r(g, e > 0 ? q - 27 : q + 25, y - 8, 2, 7, c); r(g, q - 7, y + 6, 14, 1, c); if ((t * 20 | 0) % 2) r(g, q - 20, y - 7, 40, 1, c); else r(g, q - 7, y - 7, 14, 1, c); if ((t * 2 | 0) % 2) r(g, q, y + 4, 2, 2, "#ff3a2a"); });
  vivo("holofote", "Canhões de luz", 120, 150, 240, (g, a, b, k, t, P, d, s) => { const L = ["#ff3a8a", "#3ac8ff", "#ffd83a", "#c05aff"]; g.globalCompositeOperation = "lighter"; for (let i = 0; i < 4; i++) { const an = -1.57 + Math.sin(t * 0.8 + i * 1.6 + s) * 0.6; g.globalAlpha = P.per === "dia" ? 0.05 : 0.13; g.fillStyle = L[i]; g.beginPath(); g.moveTo(a + (i - 1.5) * 14 * k, b); g.lineTo(a + Math.cos(an - 0.05) * 190 * k, b + Math.sin(an - 0.05) * 190 * k); g.lineTo(a + Math.cos(an + 0.05) * 190 * k, b + Math.sin(an + 0.05) * 190 * k); g.fill(); } g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; for (let i = 0; i < 4; i++) r(g, a + (i - 1.5) * 14 * k - 2, b - 1, 5, 4, "#1a161e"); });
  vivo("fogos", "Fogos de artifício", 120, 120, 140, (g, a, b, k, t, P, d, s) => { const L = ["#ff5a4a", "#ffd83a", "#7aff8a", "#5ac8ff", "#ff7ad0"]; for (let i = 0; i < 3; i++) { const u = (t * 0.42 + i * 0.37 + s * 0.11), n = Math.floor(u), f = u - n, q = a + (faz(n, i + s) - 0.5) * 110 * k, y = b - 30 - faz(n, i + 9) * 50 * k, c = L[Math.floor(faz(n, i + 4) * 5)]; if (f < 0.25) { r(g, q, y + (0.25 - f) * 320, 1, 5, "#ffe8b0"); continue; } const e = (f - 0.25) / 0.75; g.globalAlpha = 1 - e; for (let j = 0; j < 14; j++) { const an = j / 14 * 6.283, z = Math.sqrt(e) * 26 * k; r(g, q + Math.cos(an) * z, y + Math.sin(an) * z + e * e * 14, 2, 2, c); r(g, q + Math.cos(an) * z * 0.6, y + Math.sin(an) * z * 0.6 + e * e * 14, 1, 1, "#fff"); } g.globalAlpha = 1; } });
  vivo("roda", "Roda-gigante", 110, 120, 230, (g, a, b, k, t, P, d, s) => { const R0 = 46 * k, cy = b - 58 * k, c = css(M3(hex(P.per === "noite" ? "#a8a4b8" : "#5a5866"), P.haze, d * 0.6)); P2(g, a, cy, a - 24 * k, b, c); P2(g, a, cy, a + 24 * k, b, c); for (let i = 0; i < 40; i++) { const an = i / 40 * 6.283; r(g, a + Math.cos(an) * R0, cy + Math.sin(an) * R0, 2, 2, c); } const L = ["#e8322e", "#f2c230", "#3aa84a", "#2f6fd8"]; for (let i = 0; i < 8; i++) { const an = t * 0.18 + i / 8 * 6.283, q = a + Math.cos(an) * R0, y = cy + Math.sin(an) * R0; P2(g, a, cy, q, y, c); r(g, q - 4 * k, y, 9 * k, 6 * k, cor(P, L[i % 4], d * 0.7)); if (P.per !== "dia" && ((t * 3 | 0) + i) % 2) r(g, q, y - 2, 2, 2, "#ffe08a"); } });
  vivo("aviao", "Avião passando", 80, 30, 80, (g, a, b, k, t, P, d, s) => { const q = a - 700 + ((t * 22 + s * 70) % 1400), y = b - 8 - (q - a) * 0.03, c = css(M3([226, 228, 234], P.haze, 0.3)); r(g, q, y, 24, 3, c); r(g, q + 24, y + 1, 2, 1, c); r(g, q - 1, y - 5, 3, 5, "#c0262a"); r(g, q + 8, y + 3, 7, 1, css(M3([150, 152, 160], P.haze, 0.3))); if ((t * 1.6 | 0) % 2) r(g, q + 10, y + 4, 2, 1, "#ff3a2a"); });
  // só usadas pelos desenhos prontos
  const X = {
    agua(g, a, b, k, t) { for (let i = 0; i < 26; i++) { const u = (t * 0.9 + faz(i, 1)) % 1; r(g, a - 8 + faz(i, 2) * 17, b + u * 140, 1, 9, "rgba(255,255,255,.55)"); } },
    gondola(g, a, b, k, t, P, d, s, o) { const c = P.pole; const y = (e) => o.y + (o.y1 - o.y) * e + Math.sin(e * 3.14) * 12, dx = a - o.x; for (let q = 0; q <= 40; q++) { const e = q / 40, z = (q + 1) / 40; if (q < 40) P2(g, o.x + dx + (o.x1 - o.x) * e, y(e), o.x + dx + (o.x1 - o.x) * z, y(z), c); } for (let i = 0; i < 4; i++) { const e = (t * 0.02 + i / 4) % 1, q = o.x + dx + (o.x1 - o.x) * e, w = y(e); r(g, q, w, 1, 4, c); r(g, q - 5, w + 4, 11, 9, cor(P, i % 2 ? "#c0262a" : "#d9a52e", 0.15)); r(g, q - 3, w + 6, 7, 3, P.per === "dia" ? "#33465e" : css(P.winL)); } },
    carro(g, a, b, k, t, P, d, s, o) { const e = s % 2 ? 1 : -1, v = 26 + (s * 7) % 13, q = a - o.x + (((o.x + e * t * v) % o.w) + o.w) % o.w, c = cor(P, ["#c0262a", "#e8e4d8", "#3f74b0", "#d9a52e", "#4a4a52"][s % 5], 0.16); if (s % 6 === 0) { r(g, q, b - 13, 40, 12, cor(P, "#d9862e", 0.16)); r(g, q + 3, b - 10, 34, 4, P.per === "dia" ? "#33465e" : css(P.winL)); } else { r(g, q, b - 5, 18, 4, c); r(g, q + 4, b - 8, 10, 3, c); r(g, q + 5, b - 7, 8, 2, "#2a3648"); } if (P.per !== "dia") { r(g, e > 0 ? q + 18 : q - 2, b - 4, 2, 2, "#fff0b0"); r(g, e > 0 ? q - 1 : q + 18, b - 4, 1, 2, "#ff3a2a"); } },
    trem(g, a, b, k, t, P, d, s, o) { const cic = 26, u = (t % cic) / cic, L = 5 * 92, q = a - L + u * (o.w + L * 3) - 200; if (u > 0.9) return; for (let i = 0; i < 5; i++) { const x0 = q + i * 92, c = hcol(P, "#c8ccd0", 0.1); r(g, x0, b - 36, 89, 32, css(c)); r(g, x0, b - 36, 89, 2, css(M3(c, branco, 0.3))); r(g, x0, b - 14, 89, 4, cor(P, "#c0262a", 0.1)); r(g, x0 + 89, b - 30, 3, 22, "#1a1618"); for (let j = 0; j < 5; j++) r(g, x0 + 5 + j * 17, b - 30, 12, 11, P.per === "dia" ? "#33465e" : css(P.winL)); for (const j of [12, 24, 64, 76]) r(g, x0 + j, b - 4, 6, 4, "#1a1618"); if (i % 2) T0(g, "ZN", x0 + 40, b - 12, "#1a1a20"); } }
  };
  X.canhao = I.holofote.viva; X.fumaca = I.fumaca.viva; X.fogo = I.fogo.viva;

  // ---------------------------------------------------------------- estado: ruína no que foi construído
  function estraga(x, R, W, est, n, V, P, natural) {
    if (est === "a") return;
    const id = x.getImageData(0, 0, W, FIM), dt = id.data, topo = new Int16Array(W);
    for (let q = 0; q < W; q++) { let y = 20; while (y < FIM && dt[(y * W + q) * 4 + 3] < 200) y++; topo[q] = y; }
    if (est === "c" && !natural) {
      for (let q = R() * 60; q < W - 40; q += 46 + R() * 90) { const w = 16 + R() * 34 | 0, h = 10 + R() * 26 | 0; let v = 0; for (let i = 0; i < w; i++) { v = clamp(v + R.i(-3, 3), -5, 6); const a = (q | 0) + i, p = Math.max(0, h * Math.sin(i / w * 3.14) + v) | 0; if (a < W && topo[a] < 236) x.clearRect(a, 0, 1, topo[a] + p); } for (let i = 0; i < 4; i++) { const a = (q | 0) + (i * w / 4 | 0); if (topo[a] < 236) r(x, a, topo[a] + h * 0.5 - 4, 1, h * 0.6 + 6, css(M3([90, 46, 26], P.haze, DEP[n]))); } }
    }
    if (est === "c") for (let q = 60 + R() * 160; q < W; q += (n === 2 ? 330 : 230) + R() * 220) { const y = Math.min(250, (topo[q | 0] || 200) + 8 + R() * 14); V.push({ f: "fogo", x: q, y, k: [0.4, 0.6, 0.9][n], s: q | 0 }); V.push({ f: "fumaca", x: q, y: y - 6, k: [0.7, 1, 1.4][n], s: (q | 0) + 3 }); }
    if (est === "b" && n) for (let q = R() * 12; q < W; q += 7 + R() * 26) { const g = P.tree.map((c) => css(M3(hex(c), P.haze, DEP[n]))), y = topo[q | 0]; if (y > 250) continue; for (let i = 0; i < 6 + R() * 12; i++) r(x, q + i, (topo[(q + i) | 0] || y) - 1 - R() * 3, 1, 4, g[i % 3]); if (R() < 0.6) vine(x, R, q | 0, y, 10 + (R() * 40 | 0), g); }
    if (est === "d") {
      const c = ["#3a1626", "#6a2440", "#9a3f58", "#d07a80"].map((k) => css(M3(mul(hex(k), P.per === "noite" ? 0.75 : 1), P.haze, DEP[n] * 0.8)));
      for (let q = 30 + R() * 80; q < W; q += [150, 120, 170][n] + R() * 160) { const h = (30 + R() * 60) * (n === 0 ? 0.7 : 1), b = Math.min(262, (topo[q | 0] || 200) + 24), l = R() < 0.5 ? -1 : 1; for (let j = 0; j < h + 40; j++) { const u = j / (h + 40), w = (1 - u) * (5 + n * 2) + 1, a = q + Math.sin(u * 4 + q) * 9 * l + u * u * 18 * l; r(x, a - w, b + 20 - j, w * 2, 1, c[0]); r(x, a - w + 1, b + 20 - j, w, 1, c[1]); r(x, a - w + 1, b + 20 - j, 1, 1, c[2]); if (j % 13 === 5) { r(x, a - w - 1, b + 19 - j, 3, 3, c[3]); } } for (let e = 0; e < 7; e++) { const a = q + (e - 3) * (6 + n * 2) + R() * 4, z = (9 - Math.abs(e - 3) * 2 + R() * 3) * (0.7 + n * 0.25); disc(x, a | 0, b + 14 | 0, z + 1 | 0, c[0]); disc(x, a - 1 | 0, b + 12 | 0, Math.max(1, z - 1) | 0, c[1]); if (e % 2) disc(x, a - 2 | 0, b + 9 | 0, Math.max(1, z * 0.3) | 0, c[2]); } }
      for (let i = 0; i < W / 4; i++) r(x, R() * W, 110 + R() * 150, 1, 1, R() < 0.5 ? "#a8e05a" : "#e8ff9a");
    }
  }
  const NATURAL = { morros: 1, cristo: 1, agulhas: 1, pao: 1, mar: 1, mata: 1, cachoeira: 1, arvores: 1, palmeiras: 1, bananal: 1, nada: 1, fios: 1 };

  // ---------------------------------------------------------------- formato
  const LONGE = [["nada", "Só o céu"], ["morros", "Morros"], ["cristo", "Morros com o Cristo"], ["agulhas", "Serra pontuda"], ["pao", "Baía"], ["mar", "Mar aberto"], ["skyline", "Cidade grande"], ["ponte", "Ponte na baía"], ["fabrica", "Fábricas"], ["favelona", "Morro iluminado"], ["porto", "Porto"]];
  const MEIO = [["nada", "Nada"], ["morro", "Favela no morro"], ["predios", "Prédios"], ["conjunto", "Conjunto habitacional"], ["mata", "Mata"], ["cachoeira", "Cachoeira"], ["galpoes", "Galpões"], ["centro", "Centro antigo"], ["arcos", "Arcos"], ["teleferico", "Teleférico"], ["viaduto", "Viaduto"], ["estadio", "Estádio"], ["barranco", "Barracos no barranco"], ["orla", "Prédios da orla"]];
  const PERTO = [["nada", "Nada"], ["casas", "Casas"], ["lajes", "Lajes com varal"], ["sobrados", "Sobrados"], ["arvores", "Árvores"], ["palmeiras", "Palmeiras"], ["bananal", "Bananal"], ["muro", "Muro grafitado"], ["trem", "Linha do trem"], ["baile", "Paredão de baile"], ["feira", "Feira"], ["campo", "Campo de várzea"], ["fios", "Postes e fios"], ["obra", "Obra"], ["ferrovelho", "Ferro-velho"]];
  const PLANOS = [LONGE, MEIO, PERTO], NOMES = ["longe", "meio", "perto"], TAMS = [[0.6, "Pequeno"], [1, "Médio"], [1.5, "Grande"], [2.2, "Enorme"]];
  const F = (nome, longe, meio, perto, o) => Object.assign({ nome }, { fd: Object.assign({ longe, meio, perto }, o) });
  const PRONTOS = [
    F("Quebrada", "cristo", "morro", "casas"), F("Lajes do morro", "favelona", "morro", "lajes", { itens: [{ t: "pipas", x: 40, y: 104, n: 1 }] }), F("Teleférico", "morros", "teleferico", "casas"), F("Barranco", "morros", "barranco", "bananal"),
    F("Baía", "pao", "nada", "palmeiras"), F("Orla", "mar", "orla", "palmeiras"), F("Ponte", "ponte", "nada", "fios"), F("Porto", "porto", "galpoes", "muro"),
    F("Centro", "skyline", "centro", "fios"), F("Arcos", "skyline", "arcos", "sobrados"), F("Prédios", "skyline", "predios", "arvores"), F("Conjunto", "morros", "conjunto", "arvores"),
    F("Viaduto", "skyline", "viaduto", "muro"), F("Linha do trem", "favelona", "galpoes", "trem"), F("Fábricas", "fabrica", "galpoes", "ferrovelho", { nevoa: 55 }), F("Obra", "skyline", "predios", "obra"),
    F("Campo de várzea", "cristo", "morro", "campo"), F("Estádio", "morros", "estadio", "casas"), F("Feira", "morros", "centro", "feira"), F("Baile", "favelona", "morro", "baile", { itens: [{ t: "fogos", x: -60, y: 130, n: 0 }] }),
    F("Mata", "agulhas", "mata", "arvores", { nevoa: 50 }), F("Cachoeira", "agulhas", "cachoeira", "bananal"), F("Parque", "skyline", "mata", "arvores", { itens: [{ t: "roda", x: 90, y: 214, k: 1.5, n: 1 }] }),
    F("Cidade abandonada", "skyline", "conjunto", "casas", { est: "b", nevoa: 60 }), F("Cidade em chamas", "skyline", "predios", "casas", { est: "c", nevoa: 55 }), F("Morro em chamas", "favelona", "morro", "lajes", { est: "c", itens: [{ t: "heli", x: 0, y: 90, n: 1 }] }), F("Zona contaminada", "fabrica", "predios", "casas", { est: "d", nevoa: 60 }), F("Mata contaminada", "agulhas", "mata", "bananal", { est: "d", nevoa: 60 })
  ];
  const n0 = (v, a, b, p) => { v = +v; return Number.isFinite(v) ? clamp(Math.round(v), a, b) : p; }, um = (v, L, p) => L.some((q) => q[0] === v) ? v : p;
  /** Tudo que vem de arquivo ou da rede passa por aqui. Devolve nada quando o cômodo não tem fundo próprio. */
  function limpa(f) {
    if (!f || typeof f !== "object") return null;
    const o = { longe: um(f.longe, LONGE, "nada"), meio: um(f.meio, MEIO, "nada"), perto: um(f.perto, PERTO, "nada"), s: n0(f.s, 1, 99999, 7) }, dy = Array.isArray(f.dy) ? [0, 1, 2].map((i) => n0(f.dy[i], -60, 90, 0)) : [0, 0, 0];
    if (dy.some(Boolean)) o.dy = dy;
    const nv = n0(f.nevoa, 0, 100, 30); if (nv !== 30) o.nevoa = nv;
    if (/^#[0-9a-f]{6}$/i.test(f.cor)) { const q = n0(f.forca, 0, 80, 25); if (q) { o.cor = f.cor.toLowerCase(); o.forca = q; } }
    if (/^[bcd]$/.test(f.est)) o.est = f.est;
    const L = (Array.isArray(f.itens) ? f.itens : []).slice(0, LIM.itens).map((i) => {
      if (!i || typeof i !== "object" || !Object.prototype.hasOwnProperty.call(I, i.t)) return null;
      const q = { t: i.t, x: n0(i.x, -3000, 3000, 0), y: n0(i.y, 20, 320, I[i.t].y), n: n0(i.n, 0, 2, 1), s: n0(i.s, 1, 9999, 1) }, k = TAMS.find((z) => Math.abs(z[0] - i.k) < 0.05); if (k && k[0] !== 1) q.k = k[0]; if (i.vira) q.vira = 1; return q;
    }).filter(Boolean);
    if (L.length) o.itens = L;
    return o;
  }

  // ---------------------------------------------------------------- montagem: três folhas por fundo
  const FEITOS = new Map(), passo = (w, n) => Math.min(PX[n], (CAP - REF) / (w + REF)), larg = (w, n) => Math.ceil(REF + (w + REF) * passo(w, n)) + 8;
  function plano(fd, w, per, n) {
    const est = fd.est || "a", W = larg(w, n), P = paleta(per, est), [c, x] = mkCanvas(W, VH), tema = fd[NOMES[n]], V = [], sobe = fd.dy ? fd.dy[n] : 0;
    x.imageSmoothingEnabled = false;
    if (tema !== "nada") {
      try { T[tema](x, RNG(fd.s * 31 + n * 977 + 5), W, P, DEP[n], V); } catch (e) { console.warn("fundo", tema, e); }
      estraga(x, RNG(fd.s * 17 + n * 71), W, est, n, V, P, NATURAL[tema]);
      if (sobe) { const [c2, x2] = mkCanvas(W, VH); x2.drawImage(c, 0, -sobe); if (sobe > 0) x2.drawImage(c, 0, VH - 2, W, 1, 0, VH - sobe - 1, W, sobe + 1); x.clearRect(0, 0, W, VH); x.drawImage(c2, 0, 0); c2.width = 1; for (const v of V) { v.y -= sobe; if (v.y1 != null) v.y1 -= sobe; } }
    }
    for (const i of fd.itens || []) if (i.n === n) {
      const D = I[i.t], a = W / 2 + i.x, k = i.k || 1;
      if (D.viva) { V.push({ f: i.t, x: a, y: i.y, k, s: i.s }); continue; }
      x.save(); if (i.vira) { x.translate(a * 2, 0); x.scale(-1, 1); }
      try { D.f(x, RNG(i.s * 13 + 3), Math.round(a), i.y, k, P, DEP[n]); } catch (e) { console.warn("fundo", i.t, e); }
      x.restore();
    }
    // névoa: cada plano some um pouco na cor do ar, mais embaixo do que em cima
    const nv = (fd.nevoa == null ? 30 : fd.nevoa) / 100, h = P.haze.map((v) => v | 0).join(",");
    x.globalCompositeOperation = "source-atop";
    if (nv) { const g = x.createLinearGradient(0, 110, 0, 262); g.addColorStop(0, "rgba(" + h + "," + (nv * [0.35, 0.22, 0.08][n]).toFixed(3) + ")"); g.addColorStop(1, "rgba(" + h + "," + (nv * [1, 0.9, 0.5][n]).toFixed(3) + ")"); x.fillStyle = g; x.fillRect(0, 0, W, VH); }
    if (fd.cor) { x.globalAlpha = (fd.forca || 25) / 100; x.fillStyle = fd.cor; x.fillRect(0, 0, W, VH); x.globalAlpha = 1; }
    x.globalCompositeOperation = "source-over";
    return { c, W, V, P, n };
  }
  /** As três folhas de um fundo; guarda as últimas usadas. */
  function monta(fd, w, per) {
    const ch = per + "|" + w + "|" + JSON.stringify(fd); let f = FEITOS.get(ch);
    if (f) { FEITOS.delete(ch); FEITOS.set(ch, f); return f; }
    f = [0, 1, 2].map((n) => { const cp = per + "|" + larg(w, n) + "|" + n + "|" + JSON.stringify([fd[NOMES[n]], fd.dy ? fd.dy[n] : 0, fd.nevoa, fd.cor, fd.forca, fd.est, fd.s, (fd.itens || []).filter((i) => i.n === n)]); let q = PLN.get(cp); if (q) PLN.delete(cp); else q = plano(fd, w, per, n); PLN.set(cp, q); return q; });
    FEITOS.set(ch, f);
    let tot = 0; for (const q of PLN.values()) tot += q.W;
    const max = matchMedia("(pointer:coarse)").matches ? 26000 : 60000; // 26 mil px de folha dá uns 37 MB
    for (const [k, q] of PLN) { if (tot <= max || f.indexOf(q) >= 0) break; PLN.delete(k); tot -= q.W; for (const [k2, q2] of FEITOS) if (q2.indexOf(q) >= 0) FEITOS.delete(k2); }
    return f;
  }
  const PLN = new Map(); // folha de cada plano: mexer num plano não refaz os outros
  /** Junta cômodos vizinhos de fundo igual numa paisagem só. */
  function grupos(rooms, salas) {
    const o = []; let ant = "";
    rooms.forEach((q, i) => { const fd = salas[i].fd, k = fd ? JSON.stringify(fd) : ""; if (k && k === ant) { const g = o[o.length - 1]; g.x1 = q.x1; g.b = i; } else if (k) o.push({ x0: q.x0, x1: q.x1, a: i, b: i, fd }); ant = k; });
    return o.length ? o : null;
  }
  /** Desenha os três planos de g no trecho [s0, s1] da tela. cam = câmera (borda esquerda), vw = largura da vista. */
  function faixa(g, G, cam, vw, s0, s1, per, t, vivos, fixo) {
    s0 = Math.floor(s0); s1 = Math.ceil(s1); if (s1 <= s0) return;
    const w = G.x1 - G.x0, cx = (G.x0 + G.x1) / 2, F3 = monta(G.fd, w, per);
    for (const q of F3) {
      let a = Math.round(q.W / 2 - vw / 2 + (cam + vw / 2 - cx) * (fixo ? 1 : passo(w, q.n))) + s0, s = s0;
      a = ((a % q.W) + q.W) % q.W;
      while (s < s1) { const m = Math.min(s1 - s, q.W - a); g.drawImage(q.c, a, 0, m, VH, s, 0, m, VH); s += m; a = 0; }
      if (vivos && q.V.length) { const of = Math.round(q.W / 2 - vw / 2 + (cam + vw / 2 - cx) * (fixo ? 1 : passo(w, q.n))); for (const v of q.V) { const X0 = v.x - of, livre = v.f === "aviao" || v.f === "heli" || v.f === "carro" || v.f === "trem" || v.f === "gondola"; if (!livre && (X0 < s0 - 130 || X0 > s1 + 130)) continue; (I[v.f] && I[v.f].viva || X[v.f])(g, X0, v.y, v.k, t, q.P, DEP[q.n], v.s, v); } }
    }
  }
  /** No jogo: a cidade do mapa aparece onde o cômodo não tem fundo próprio. */
  function draw(g, L, m, camX) {
    const E = 28, per = L.period, u = m.rooms.length - 1, vis = m.fds.map((G) => ({ G, a: (G.a === 0 ? -1e6 : G.x0 - 6) - camX, b: (G.b === u ? 1e6 : G.x1 + 6) - camX })).filter((q) => q.b > -E && q.a < VW + E);
    let livre = [[0, VW]]; for (const q of vis) livre = livre.flatMap(([a, b]) => [[a, Math.min(b, q.a)], [Math.max(a, q.b), b]].filter(([c, d]) => d > c));
    if (livre.length) { g.save(); g.beginPath(); for (const [a, b] of livre) g.rect(Math.floor(a), 0, Math.ceil(b) - Math.floor(a), VH); g.clip(); SCN.draw(g, L, m, camX); g.restore(); }
    for (const q of vis) {
      const a = clamp(q.a, 0, VW), b = clamp(q.b, 0, VW), corta = a > 0 || b < VW;
      if (b > a) { if (corta) { g.save(); g.beginPath(); g.rect(Math.floor(a), 0, Math.ceil(b) - Math.floor(a), VH); g.clip(); } faixa(g, q.G, camX, VW, a, b, per, S.t, 1); if (corta) g.restore(); }
    }
    // emenda suave com o vizinho
    for (const q of vis) for (const [x0, z] of [[q.a, -1], [q.b, 1]]) {
      if (z < 0 && vis.some((o) => o !== q && Math.abs(o.b - q.a) < 30)) continue;
      for (let k = 0; k < 7; k++) { const s = z > 0 ? x0 + k * 4 : x0 - (k + 1) * 4, a = clamp(s, 0, VW), b = clamp(s + 4, 0, VW); if (b <= a) continue; g.globalAlpha = 1 - (k + 1) / 8; faixa(g, q.G, camX, VW, a, b, per, S.t, 0); g.globalAlpha = 1; }
    }
  }

  // ---------------------------------------------------------------- céu do mapa inteiro
  const CEUS = [["", "Do mapa"], ["limpo", "Azul limpo"], ["poente", "Pôr do sol"], ["amanhecer", "Amanhecer"], ["nublado", "Nublado"], ["estrelas", "Muitas estrelas"], ["neon", "Noite de baile"], ["queimada", "Fumaça e brasa"], ["contaminado", "Contaminado"], ["eclipse", "Eclipse"]];
  const CS = {
    limpo: { dia: ["#2f7ac8", "#5aa0dc", "#9acbe8", "#d8ecec"], tarde: ["#4a5a9a", "#8a78a8", "#e0a088", "#f8d0a0"], noite: ["#070a1e", "#10183a", "#22305a", "#3c4a78"] },
    poente: { dia: ["#3a5aa0", "#9a78a8", "#f0945a", "#ffd07a"], tarde: ["#3a2a5e", "#9a3a62", "#f0603a", "#ffc04a"], noite: ["#120a26", "#34163e", "#6a2440", "#a8482e"] },
    amanhecer: { dia: ["#6a9ad0", "#a8bce0", "#f0c8c0", "#ffe8b8"], tarde: ["#5a5a98", "#b080a8", "#f0a898", "#ffe0a8"], noite: ["#0c1230", "#26285a", "#644a7a", "#b0789a"] },
    nublado: { dia: ["#7c8894", "#98a2aa", "#b2b8bc", "#c8cac8"], tarde: ["#5a5260", "#7a6a70", "#9a8278", "#b89a80"], noite: ["#0e1018", "#1a1c28", "#262a36", "#343844"] },
    estrelas: { dia: ["#1a3a7a", "#3a68a8", "#78a8d0", "#c0dce4"], tarde: ["#1a1a4a", "#4a3070", "#9a5080", "#e08a70"], noite: ["#03040e", "#080c22", "#121a3c", "#22305c"] },
    neon: { dia: ["#5a3a9a", "#a058b0", "#e88ab0", "#ffd0b0"], tarde: ["#3a1a6a", "#8a2a8a", "#e04a8a", "#ff9a6a"], noite: ["#0c0420", "#2a0a4a", "#5a1470", "#a02a80"] },
    queimada: { dia: ["#5a3a30", "#94563a", "#c8783e", "#e8a85a"], tarde: ["#3a1a18", "#7a2a1c", "#c04a1e", "#f0883a"], noite: ["#120606", "#2e0e0c", "#5a1a10", "#a03a16"] },
    contaminado: { dia: ["#4a6a4a", "#7a9a5a", "#a8bc6a", "#d8dc90"], tarde: ["#2e3a2a", "#5a6a34", "#8a8a3a", "#c8b050"], noite: ["#050e0a", "#0e2418", "#1e4426", "#3a6a34"] },
    eclipse: { dia: ["#1a1a34", "#34305a", "#6a4a6e", "#b07a6a"], tarde: ["#140e26", "#34183e", "#702a44", "#b8503a"], noite: ["#040308", "#0c0814", "#1c1026", "#38182e"] }
  };
  /** Pinta o céu na folha do mapa (900 x 506; o jogo mostra a partir da linha 40). */
  function ceu(t, x, per, w, h, R) {
    const p = CS[t][per] || CS[t].noite; P.vgrad(x, 0, 0, w, 300, p); r(x, 0, 300, w, h - 300, p[3]);
    const nuvem = (y, n, k, a) => { x.globalAlpha = a; for (let i = 0; i < n; i++) { let q = R() * w; const y0 = y + R() * 26, m = 5 + (R() * 6 | 0); for (let j = 0; j < m; j++) { const rr = 5 + R() * 9; disc(x, q | 0, y0 | 0, rr | 0, k, 2); q += rr * 1.1; } } x.globalAlpha = 1; };
    if (/estrelas|eclipse|neon/.test(t) || per === "noite" && /limpo|amanhecer/.test(t)) for (let i = 0; i < (t === "estrelas" ? 520 : 160) * (per === "dia" ? 0.25 : 1); i++) { const y = 40 + R() * R() * 190, k = R(); r(x, R() * w, y, 1, 1, k < 0.7 ? "rgba(255,255,255,.5)" : k < 0.93 ? "#fff" : "#ffe0a8"); if (k > 0.985) { const q = R() * w | 0; r(x, q - 1, y, 3, 1, "#cfe0ff"); r(x, q, y - 1, 1, 3, "#cfe0ff"); } }
    if (t === "estrelas") for (let i = 0; i < 1500; i++) { const q = R() * w, y = 60 + q * 0.14 + (R() + R() + R() - 1.5) * 44; r(x, q, y, 1, 1, "rgba(190,200,255,.22)"); }
    if (t === "nublado") for (let l = 0; l < 6; l++) nuvem(44 + l * 26, 24, l % 2 ? p[1] : p[3], 0.5);
    if (t === "poente") for (let l = 0; l < 4; l++) { nuvem(80 + l * 30, 7, p[2], 0.5); nuvem(86 + l * 30, 6, p[3], 0.35); }
    if (t === "queimada") { for (let l = 0; l < 6; l++) nuvem(40 + l * 24, 15, l % 2 ? p[0] : p[1], 0.5); for (let i = 0; i < 240; i++) r(x, R() * w, 60 + R() * 240, 1, 1, R() < 0.5 ? "#ff9a3a" : "#ffd070"); }
    if (t === "contaminado") { for (let l = 0; l < 6; l++) nuvem(46 + l * 24, 12, l % 2 ? p[1] : p[2], 0.42); for (let i = 0; i < 140; i++) r(x, R() * w, 60 + R() * 220, 1, 1, "#d8ff8a"); }
    if (t === "neon") for (let l = 0; l < 3; l++) nuvem(110 + l * 34, 9, p[3], 0.3);
    if (t === "eclipse") { const q = 560, y = 130; x.globalAlpha = 0.12; for (let k = 58; k > 22; k -= 6) disc(x, q, y, k, "#ffb070"); x.globalAlpha = 1; disc(x, q, y, 23, "#ffe2b0"); disc(x, q, y, 21, "#07050c"); }
  }
  const CEUF = {};
  /** Céu do mapa pronto para a tela do criador; nada quando é o do jogo. */
  function folhaCeu(j) {
    if (!j.ceu) return null;
    const k = j.ceu + j.periodo; if (CEUF[k]) return CEUF[k];
    const [c, x] = mkCanvas(900, 506); ceu(j.ceu, x, j.periodo, 900, 506, RNG(900)); return CEUF[k] = c;
  }
  /** Onde a peça i do fundo aparece na tela, em px do jogo: [x, y, w, h]. */
  function caixa(G, i, cam, vw) { const w = G.x1 - G.x0, D = I[i.t], k = i.k || 1, a = i.x + vw / 2 - (cam + vw / 2 - (G.x0 + G.x1) / 2) * passo(w, i.n); return [a - D.w * k / 2, i.y - D.h * k, D.w * k, D.h * k]; }
  /** Miniatura de um fundo, sem mexer nas folhas guardadas. */
  function previa(fd, per, W = 200, H = 112) {
    fd = limpa(fd); const [c, x] = mkCanvas(W, H), sky = ARTIMG[per], [m, y] = mkCanvas(400, VH);
    if (sky && sky.width) y.drawImage(sky, 0, -30, 760, 428);
    for (const n of [0, 1, 2]) { const q = plano(fd, 160, per, n), o = q.W / 2 - 200; y.drawImage(q.c, -o, 0); for (const v of q.V) if (I[v.f]) I[v.f].viva(y, v.x - o, v.y, v.k, 3.4, q.P, DEP[n], v.s, v); q.c.width = 1; }
    x.imageSmoothingEnabled = true; x.drawImage(m, 0, 50, 400, 224, 0, 0, W, H); return c;
  }
  const semAstro = (t) => /nublado|queimada|contaminado|eclipse/.test(t || "");
  return { REF, LONGE, MEIO, PERTO, PLANOS, NOMES, PRONTOS, TAMS, I, CEUS, LIM, limpa, grupos, monta, faixa, draw, ceu, folhaCeu, caixa, previa, semAstro, passo, larg, zera() { PLN.clear(); FEITOS.clear(); } };
})();
