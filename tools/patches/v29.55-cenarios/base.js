/* ==== CEN v29.55: biblioteca de cenários da quebrada (base) ====
   Pincéis de arquitetura brasileira (bloco baiano, reboco, laje, porta de aço...) e os quatro estados do cenário:
   a = habitado, b = abandono, c = apocalipse, d = contaminado. As peças ficam em pecas-*.js e entram na paleta do criador
   de mapas por CEN.peca. Escala do jogo: 1 m = 38 px (personagem 62 a 68 px, porta 74 px, andar 98 px).
   Regra: o sorteio R desenha a arquitetura e é igual nos quatro estados; o estrago usa um sorteio próprio (CEN.Q). */
const CEN = window.CEN = (() => {
  const ESTADOS = [["a", "Habitado"], ["b", "Abandono"], ["c", "Apocalipse"], ["d", "Contaminado"]];
  const COR = { concreto: "#8d8a84", grafite: "#3d3f45", tijolo: "#ac5a34", queimado: "#7a2a20", bege: "#c9b48a", preto: "#0e0b0c", vermelho: "#c0262a", amarelo: "#d9a52e", azul: "#3f74b0", verde: "#3f7a4e", ferrugem: "#8a4a22", mato: "#4a7a3e", terra: "#6b4a2e", luz: "#ffb056", osso: "#efe6d2" };
  const NOITE = () => DRAW_PERIOD !== "dia";
  let EST = "a", Q = RNG(1);
  const r = P.r;
  /** Contorno tinta: o tom mais escuro da própria cor. */
  const tinta = (cor) => mix(shade(cor, -0.78), "#0c0a10", 0.35);

  // ---------------------------------------------------------------- superfícies
  /** Bloco baiano (tijolo de oito furos) assentado com massa aparente. */
  function bloco(c, R, x, y, w, h, base = COR.tijolo) {
    const massa = "#968a7c", BW = 15, BH = 8;
    r(c, x, y, w, h, massa);
    for (let j = 0, f = 0; j < h; j += BH, f++) for (let i = f % 2 ? -7 : 0; i < w; i += BW) {
      const a = Math.max(0, i), b = Math.min(w, i + BW - 1), t = R(), u = R(), hh = Math.min(BH - 1, h - j);
      if (b <= a || hh < 1) continue;
      const k = shade(base, t * 0.26 - 0.16);
      r(c, x + a, y + j, b - a, hh, k);
      r(c, x + a, y + j, b - a, 1, shade(k, 0.14));
      if (hh > 3) r(c, x + a + 1, y + j + 3, b - a - 2, 1, shade(k, -0.13));
      if (hh > 5) r(c, x + a + 1, y + j + 5, b - a - 2, 1, shade(k, -0.13));
      if (hh > 6) r(c, x + a, y + j + 6, b - a, 1, shade(k, -0.22));
      if (u < 0.2 && b - a > 8) r(c, x + a + 3, y + j + hh - 1, 4, 2, shade(massa, 0.12));
      if (u > 0.96 && b - a > 10 && hh > 6) { r(c, x + a + 2, y + j + 1, 9, 5, shade(k, -0.35)); for (let q = 0; q < 3; q++) r(c, x + a + 3 + q * 3, y + j + 2, 2, 3, "#2a1410"); }
    }
  }
  /** Mancha irregular: devolve as faixas [x, y, larg] de um borrão w x h. */
  function borrao(R, x, y, w, h) {
    const o = [];
    let a = 0, b = 0;
    for (let j = 0; j < h; j++) {
      const t = Math.sin(Math.PI * (j + 0.7) / (h + 0.4)), m = w * (1 - Math.sqrt(t)) / 2;
      a = clamp(a + R.i(-1, 1), -2, 3); b = clamp(b + R.i(-1, 1), -2, 3);
      const x0 = Math.round(x + m + a), x1 = Math.round(x + w - m - b);
      if (x1 > x0) o.push([x0, y + j, x1 - x0]);
    }
    return o;
  }
  /** Reboco caído mostrando o bloco por baixo. */
  function falha(c, R, x, y, w, h, base) {
    const F = borrao(R, x, y, w, h);
    c.save(); c.beginPath();
    for (const f of F) c.rect(f[0], f[1], f[2], 1);
    c.clip(); bloco(c, R, x - 4, y, w + 8, h); c.restore();
    F.forEach((f, i) => {
      const ant = F[i - 1], dep = F[i + 1];
      r(c, f[0], f[1], 1, 1, shade(base, -0.5)); r(c, f[0] + f[2] - 1, f[1], 1, 1, shade(base, 0.16));
      if (!ant || i < 2) r(c, f[0], f[1], f[2], 1, shade(base, -0.5));
      if (!dep) r(c, f[0], f[1], f[2], 1, shade(base, 0.2));
    });
  }
  /** Parede rebocada: tom irregular, limo escorrendo do topo, poeira de terra no pé. o.falhas = reboco caído. */
  function reboco(c, R, x, y, w, h, cor, o = {}) {
    r(c, x, y, w, h, cor);
    for (let i = 0; i < w * h / 900; i++) { const q = borrao(R, x + R.i(0, w - 6), y + R.i(0, h - 5), R.i(10, 26), R.i(4, 9)), k = shade(cor, R() < 0.5 ? 0.045 : -0.05); for (const f of q) { const a = Math.max(x, f[0]), b = Math.min(x + w, f[0] + f[2]); if (b > a && f[1] < y + h) r(c, a, f[1], b - a, 1, k); } }
    P.speck(c, R, x, y, w, h, [shade(cor, 0.1), shade(cor, -0.12)], w * h / 60);
    if (o.limo !== 0) for (let i = 0; i < w; i += R.i(3, 9)) { const n = R.i(3, R() < 0.25 ? 30 : 12); for (let j = 0; j < n; j++) if (j < n * 0.5 || (j + i) % 2) r(c, x + i, y + j, 1, 1, shade(cor, -0.24 + j / n * 0.12)); }
    P.grime(c, x, y + h - Math.min(h, 18), w, Math.min(h, 18), mix(cor, "#5a3a26", 0.6), 0.55);
    for (let i = 0; i < (o.falhas || 0); i++) { const fw = R.i(16, 36), fh = R.i(9, 20); falha(c, R, x + R.i(3, Math.max(4, w - fw - 4)), y + R.i(8, Math.max(9, h - fh - 6)), fw, fh, cor); }
  }
  /** Concreto aparente (pilar, viga, laje) com marca da forma de madeira. */
  function concreto(c, R, x, y, w, h, cor = COR.concreto) {
    r(c, x, y, w, h, cor);
    P.speck(c, R, x, y, w, h, [shade(cor, 0.14), shade(cor, -0.18), shade(cor, -0.1)], w * h / 12);
    if (w > h) { r(c, x, y, w, 1, shade(cor, 0.26)); r(c, x, y + h - 1, w, 1, shade(cor, -0.36)); for (let i = R.i(20, 40); i < w; i += R.i(34, 52)) r(c, x + i, y + 1, 1, h - 2, shade(cor, -0.2)); }
    else { r(c, x, y, 1, h, shade(cor, 0.22)); r(c, x + w - 1, y, 1, h, shade(cor, -0.34)); for (let j = R.i(14, 26); j < h; j += R.i(22, 34)) r(c, x + 1, y + j, w - 2, 1, shade(cor, -0.2)); }
  }
  /** Sombra que uma beirada joga na parede de baixo. */
  const sombra = (c, x, y, w, h = 5, f = 0.42) => { c.fillStyle = "rgba(10,8,20," + f + ")"; c.fillRect(x, y, w, h - 2); for (let i = 0; i < w; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) c.fillRect(x + i, y + h - 2 + j, 1, 1); };
  /** Vergalhão esperando o próximo andar. */
  function arranque(c, R, x, y, alt = 16) {
    for (let k = 0; k < 3; k++) { const a = alt - R.i(0, 5); r(c, x + k * 4 - 1, y - a, 1, a, "#8a4c26"); r(c, x + k * 4 - 1, y - a, 1, 3, "#c07a44"); }
    r(c, x - 1, y - 5, 9, 1, "#6a3a1e");
  }
  /** Laje: placa de concreto que passa da parede, com arranques. */
  function laje(c, R, x, y, w, o = {}) {
    const a = o.aba == null ? 5 : o.aba;
    if (o.ferro !== 0) { arranque(c, R, x + 2, y, 17); arranque(c, R, x + w - 9, y, 17); if (w > 150) arranque(c, R, x + (w >> 1), y, 13); }
    r(c, x - a - 1, y - 1, w + a * 2 + 2, 10, tinta(COR.concreto));
    concreto(c, R, x - a, y, w + a * 2, 8);
    sombra(c, x, y + 9, w, 6);
  }
  // ---------------------------------------------------------------- telhados
  /** Telha ondulada (eternit). */
  function eternit(c, R, x, y, w, h = 13, cor = "#9a978f") {
    for (let i = 0; i < w; i++) {
      const k = i % 6, s = [0.2, 0.3, 0.06, -0.12, -0.3, -0.1][k], d = k < 3 ? 1 : 0;
      r(c, x + i, y, 1, h + d, shade(cor, s)); r(c, x + i, y + h - 1 + d, 1, 1, shade(cor, s - 0.4));
      if (R() < 0.14) r(c, x + i, y + R.i(2, h - 3), 1, R.i(2, 5), shade(cor, -0.34));
    }
    r(c, x, y, w, 1, tinta(cor)); r(c, x - 1, y, 1, h, tinta(cor)); r(c, x + w, y, 1, h, tinta(cor));
    for (let i = 9; i < w; i += 24) r(c, x + i, y + 3, 2, 2, "#4a3a30");
    sombra(c, x + 8, y + h + 1, w - 16, 5);
  }
  /** Telha de barro. */
  function telhaBarro(c, R, x, y, w, h = 20, cor = "#a8492c") {
    r(c, x - 1, y - 1, w + 2, h + 1, tinta(cor));
    for (let j = 0, f = 0; j < h - 2; j += 6, f++) for (let i = f % 2 ? -4 : 0; i < w; i += 8) {
      const k = shade(cor, R() * 0.3 - 0.16), a = Math.max(0, i), b = Math.min(w, i + 7);
      if (b <= a) continue;
      r(c, x + a, y + j, b - a, 5, k); r(c, x + a, y + j, Math.min(2, b - a), 5, shade(k, 0.2)); r(c, x + b - 1, y + j, 1, 5, shade(k, -0.25)); r(c, x + a, y + j + 5, b - a, 1, shade(k, -0.45));
    }
    sombra(c, x + 9, y + h, w - 18, 5);
  }
  // ---------------------------------------------------------------- vãos
  const vidro = (c, x, y, w, h, luz) => {
    if (luz) { r(c, x, y, w, h, luz); r(c, x, y, w, Math.max(1, h >> 2), shade(luz, 0.28)); r(c, x, y + h - (h >> 2), w, h >> 2, shade(luz, -0.26)); return; }
    r(c, x, y, w, h, "#1c2536"); r(c, x, y, w, h >> 1, "#2a384e");
    for (let i = 0; i < Math.min(w - 3, h); i++) { r(c, x + w - 4 - i, y + i, 2, 1, "#54708c"); if (i + 4 < h && w - 8 - i > 0) r(c, x + w - 8 - i, y + i, 1, 1, "#3e546e"); }
  };
  const buraco = (c, x, y, w, h) => { r(c, x, y, w, h, "#0b0910"); r(c, x + w - 3, y + 2, 2, h - 2, "#17131c"); r(c, x, y + h - 2, w, 2, "#1c1720"); };
  const tabua = (c, x, y, w, inc, cor = "#7a5432") => { for (let i = 0; i < w; i++) { const d = Math.round(i * inc); r(c, x + i, y + d, 1, 6, i % 11 === 5 ? shade(cor, -0.12) : cor); r(c, x + i, y + d, 1, 1, shade(cor, 0.22)); r(c, x + i, y + d + 5, 1, 1, shade(cor, -0.45)); } r(c, x + 2, y + 2, 1, 1, "#d8d0c0"); r(c, x + w - 3, y + 2 + Math.round((w - 3) * inc), 1, 1, "#d8d0c0"); };
  /** Janela. o.tipo: correr (alumínio), basculante, veneziana, vao (sem caixilho). o.grade = cor da grade. */
  function janela(c, R, x, y, w, h, o = {}) {
    const tp = o.tipo || "correr", s1 = R(), s2 = R(), s3 = R(), caix = o.caix || (tp === "veneziana" ? "#6e4527" : "#a9adb2");
    const luz = EST === "a" && NOITE() && s1 < 0.7 ? (s2 < 0.7 ? "#e8a04c" : "#8fb8d8") : EST === "d" && NOITE() ? "#5a7a3a" : null, ruim = EST !== "a";
    r(c, x - 2, y - 2, w + 4, h + 3, "#1a1418");
    if (tp === "vao") { buraco(c, x, y, w, h); if (EST === "a") { r(c, x + 2, y + 1, w - 4, h - 3, ["#8a5a6a", "#5a6a8a", "#7a7a5a"][s3 * 3 | 0]); for (let i = 4; i < w - 3; i += 4) r(c, x + i, y + 1, 1, h - 3, "rgba(0,0,0,.25)"); } }
    else if (tp === "veneziana") {
      const m = w >> 1, folha = (fx, fw) => { r(c, fx, y, fw, h, caix); r(c, fx, y, fw, 1, shade(caix, 0.25)); for (let j = 3; j < h - 3; j += 3) { r(c, fx + 2, y + j, fw - 4, 1, shade(caix, 0.2)); r(c, fx + 2, y + j + 1, fw - 4, 1, shade(caix, -0.35)); } r(c, fx + fw - 1, y, 1, h, shade(caix, -0.4)); };
      if (s3 < 0.5 || ruim) { vidro(c, x, y, w, h, luz); if (ruim) buraco(c, x, y, w, h); folha(x - (m >> 1) - 2, m >> 1); if (EST !== "c") folha(x + w + 2, m >> 1); } else { folha(x, m); folha(x + m, w - m); }
    } else {
      vidro(c, x, y, w, h, luz);
      if (luz && EST === "a" && s3 < 0.6) { r(c, x, y, w * 0.28 | 0, h, shade("#b0504a", -0.1)); r(c, x + w - (w * 0.22 | 0), y, w * 0.22 | 0, h, "#b0504a"); }
      if (ruim) { buraco(c, x + 1, y + 1, (w >> 1) - 2, h - 2); for (let i = 0; i < 5; i++) { const q = Q.i(2, 6); for (let j = 0; j < q; j++) r(c, x + 1 + i * ((w >> 1) - 2) / 5, i % 2 ? y + 1 + j : y + h - 2 - j, Math.max(1, 3 - j), 1, "#4a6078"); } }
      if (tp === "basculante") for (let j = Math.round(h / 3); j < h - 2; j += Math.round(h / 3)) { r(c, x, y + j, w, 1, caix); r(c, x, y + j + 1, w, 1, shade(caix, -0.5)); }
      r(c, x + (w >> 1), y, 2, h, caix); r(c, x + (w >> 1) + 1, y, 1, h, shade(caix, -0.4));
      P.outline(c, x, y, w, h, caix); r(c, x, y + h - 1, w, 1, shade(caix, -0.35));
    }
    if (o.grade && !(EST === "c" && Q() < 0.5)) {
      const g = o.grade, gs = shade(g, -0.45);
      for (let i = 3; i < w; i += 5) { r(c, x + i, y - 1, 1, h + 2, g); r(c, x + i + 1, y - 1, 1, h + 2, gs); }
      for (const j of [2, h - 4]) { r(c, x - 1, y + j, w + 2, 1, g); r(c, x - 1, y + j + 1, w + 2, 1, gs); }
      const mx = x + (w >> 1), my = y + (h >> 1);
      if (w > 22) for (let k = 0; k < 5; k++) { r(c, mx - k, my - 4 + k, 1, 1, g); r(c, mx + k, my - 4 + k, 1, 1, g); r(c, mx - k, my + 4 - k, 1, 1, g); r(c, mx + k, my + 4 - k, 1, 1, g); }
    }
    r(c, x - 4, y + h + 1, w + 8, 3, "#8d8a84"); r(c, x - 4, y + h + 1, w + 8, 1, "#bcb8ae"); r(c, x - 4, y + h + 3, w + 8, 1, "#4a4744");
    if (EST === "c" && w > 16) { if (Q() < 0.65) { tabua(c, x - 5, y + (h * 0.2 | 0), w + 10, 0.12); tabua(c, x - 4, y + (h * 0.62 | 0), w + 8, -0.1, "#6a4a2e"); } }
  }
  /** Ar-condicionado de janela, vaso na janela e outros detalhes pequenos da fachada. */
  const vasoJanela = (c, R, x, y, w) => { const seco = EST !== "a"; r(c, x, y - 5, w, 5, "#7a3a22"); r(c, x, y - 5, w, 1, "#a85a38"); for (let i = 0; i < w; i += 2) { const a = R.i(3, 8), f = R(); r(c, x + i, y - 5 - a, 2, a, seco ? "#6a5a34" : R.p(["#3f7a3e", "#5a9a4a", "#2f5f34"])); if (f < 0.35 && !seco) r(c, x + i, y - 6 - a, 2, 2, ["#e0486a", "#f0c040", "#f2efe6"][f * 8 | 0] || "#e0486a"); } };
  /** Porta de casa. o.tipo: ferro (vidro com grade em cima) ou madeira. y = pé. */
  function porta(c, R, x, y, w, h, cor, o = {}) {
    const t = y - h, tp = o.tipo || "ferro", s = R();
    r(c, x - 4, t - 4, w + 8, h + 4, shade(COR.concreto, 0.1)); r(c, x - 4, t - 4, w + 8, 1, "#c8c4ba"); r(c, x + w + 3, t - 3, 1, h + 3, "#4a4744");
    r(c, x - 1, t - 1, w + 2, h + 1, "#120e12");
    const ab = EST === "a" ? 0 : EST === "b" ? 0.45 : 0.62, fw = Math.round(w * (1 - ab));
    if (ab) buraco(c, x, t, w, h);
    r(c, x, t, fw, h, cor); r(c, x, t, 1, h, shade(cor, 0.28)); r(c, x + fw - 1, t, 1, h, shade(cor, -0.45));
    if (tp === "ferro") {
      const vh = Math.round(h * 0.42);
      r(c, x + 3, t + 5, fw - 6, vh, "#182030"); if (EST === "a" && NOITE() && s < 0.6) r(c, x + 3, t + 5, fw - 6, vh, "#d8964a");
      for (let i = 5; i < fw - 4; i += 4) r(c, x + i, t + 5, 1, vh, shade(cor, -0.15));
      for (let j = 9; j < vh; j += 9) r(c, x + 3, t + 5 + j, fw - 6, 1, shade(cor, -0.15));
      P.outline(c, x + 2, t + 4, fw - 4, vh + 2, shade(cor, -0.35));
      for (let j = vh + 11; j < h - 6; j += 5) { r(c, x + 3, t + j, fw - 6, 1, shade(cor, -0.28)); r(c, x + 3, t + j + 1, fw - 6, 1, shade(cor, 0.14)); }
    } else for (const j of [6, Math.round(h * 0.52)]) { const ph = Math.round(h * 0.38); r(c, x + 4, t + j, fw - 8, ph, shade(cor, -0.14)); r(c, x + 4, t + j, fw - 8, 1, shade(cor, -0.42)); r(c, x + 4, t + j + ph - 1, fw - 8, 1, shade(cor, 0.2)); }
    r(c, x + fw - 6, t + Math.round(h * 0.52), 3, 4, "#d8b84a"); r(c, x + fw - 6, t + Math.round(h * 0.52) + 4, 3, 1, "#6a5420");
    P.grime(c, x, y - 12, w, 12, "#2a1c14", 0.5);
    r(c, x - 5, y - 2, w + 10, 2, "#a5a196");
  }
  /** Porta de aço de comércio. o.ab = quanto está aberta (0 a 1), o.dentro(c, x, y, w, h) = o que se vê dentro. y = topo. */
  function portaAco(c, R, x, y, w, h, o = {}) {
    let ab = o.ab == null ? 0 : o.ab;
    if (EST === "b" && ab) ab = 0.45; else if (EST === "c" && ab) ab = 0.6;
    const cor = o.cor || "#80858c", vis = Math.round(h * ab), fh = h - vis;
    r(c, x - 3, y - 3, w + 6, h + 3, "#1a1618");
    if (vis) { if (o.dentro && EST === "a") o.dentro(c, R, x, y + fh, w, vis); else { if (o.dentro) o.dentro(c, R, x, y + fh, w, vis); c.fillStyle = EST === "a" ? "rgba(0,0,0,0)" : "rgba(8,6,12,.72)"; c.fillRect(x, y + fh, w, vis); } sombra(c, x, y + fh, w, 7, 0.55); }
    for (let j = 0; j < fh; j++) { const k = j % 5, s = [0.24, 0.08, 0, -0.12, -0.42][k]; r(c, x, y + j, w, 1, shade(cor, s)); }
    if (fh > 6) { r(c, x, y + fh - 4, w, 4, shade(cor, -0.3)); r(c, x, y + fh - 4, w, 1, shade(cor, 0.3)); r(c, x + (w >> 1) - 5, y + fh - 3, 10, 2, "#1a1618"); }
    for (const q of [x - 3, x + w]) { r(c, q, y - 3, 3, h + 3, "#5a5e64"); r(c, q, y - 3, 1, h + 3, "#8e939a"); }
    if (fh > 30) P.grime(c, x, y + fh - 14, w, 12, "#5a3420", 0.5);
    if (o.txt && fh > 40) { const tw = textW(o.txt); if (tw < w - 4) T(c, o.txt, x + (w - tw >> 1), y + (fh >> 1) - 4, o.ctxt || "#c0262a"); }
    if (EST === "c" && Q() < 0.8) { const a = x + Q.i(6, Math.max(7, w - 26)), m = Math.min(44, Math.max(6, fh - 6)); let e = 0; for (let j = 0; j < m; j++) { e = clamp(e + Q.i(-2, 2), -4, 4); const l = Math.round(4 + j / m * 15 + e), f = [a + 8 - (l >> 1) + (e >> 1), y + fh - 1 - m + j, l]; r(c, f[0], f[1], f[2], 1, "#0b0910"); r(c, f[0], f[1], 1, 1, shade(cor, 0.4)); r(c, f[0] + f[2] - 1, f[1], 2, 1, shade(cor, -0.5)); } }
  }
  // ---------------------------------------------------------------- comunicação visual
  /** Letra pintada, em tamanho 1 ou 2 conforme couber, com sombra. Devolve a largura. */
  function letra(c, s, cx, y, w, cor, som, grande) {
    const k = grande && textW(s, 2) <= w ? 2 : 1, tw = textW(s, k), x = Math.round(cx - tw / 2);
    if (som) T(c, s, x + 1, y + 1, som, k);
    T(c, s, x, y, cor, k);
    return k;
  }
  /** Placa de comércio pintada na chapa. */
  function placa(c, R, x, y, w, h, txt, cor, o = {}) {
    r(c, x - 1, y - 1, w + 2, h + 2, tinta(cor)); r(c, x, y, w, h, cor); r(c, x, y, w, 1, shade(cor, 0.35)); r(c, x, y + h - 2, w, 2, shade(cor, -0.35));
    P.outline(c, x + 2, y + 2, w - 4, h - 4, o.fio || "#f0d890");
    const g = textW(txt, 2) <= w - 10 && h >= 22, k = g ? 2 : 1;
    letra(c, txt, x + w / 2, y + (h - 7 * k >> 1), w - 8, o.letra || "#f6efdc", shade(cor, -0.6), g);
    if (NOITE() && EST === "a" && o.luz !== 0) for (let i = 12; i < w - 6; i += Math.max(20, w / 4 | 0)) { r(c, x + i, y - 6, 1, 5, "#26222a"); r(c, x + i - 2, y - 4, 5, 2, "#26222a"); r(c, x + i - 1, y - 2, 3, 1, "#ffe0a0"); }
    if (EST !== "a") { P.grime(c, x, y, w, h, shade(cor, -0.6), 0.6, false); for (const f of borrao(Q, x + Q.i(0, w * 0.6 | 0), y + Q.i(0, h >> 1), Q.i(12, 24), Q.i(4, 8))) r(c, f[0], f[1], Math.min(f[2], x + w - f[0]), 1, "#6a3a1e"); }
  }
  /** Toldo de lona listrado. */
  function toldo(c, R, x, y, w, cor, h = 16) {
    for (let j = 0; j < h; j++) { const d = Math.round(j * 0.35); for (let i = -d; i < w + d; i += 1) { const k = ((i + d) / (w + 2 * d) * w / 9 | 0) % 2 ? "#ece4d0" : cor; r(c, x + i, y + j, 1, 1, shade(k, j < 2 ? 0.18 : j > h - 4 ? -0.2 : 0)); } }
    const d = Math.round(h * 0.35);
    for (let i = -d; i < w + d; i++) { const k = ((i + d) / (w + 2 * d) * w / 9 | 0) % 2 ? "#ece4d0" : cor, m = (i + d) % 9; r(c, x + i, y + h, 1, m < 1 || m > 7 ? 2 : 4, shade(k, -0.12)); }
    r(c, x - d, y + h - 1, w + d * 2, 1, shade(cor, -0.5)); sombra(c, x, y + h + 4, w, 6);
    if (EST === "b" || EST === "c") for (let q = 0; q < 2; q++) { const a = Q.i(4, Math.max(5, w - 18)); for (const f of borrao(Q, x + a, y + 4, EST === "c" ? 18 : 10, h)) c.clearRect(f[0], f[1], f[2], 1); }
  }
  // ---------------------------------------------------------------- cobertura
  /** Caixa d'água azul com tampa. y = pé. */
  function caixaAgua(c, R, x, y, w = 40, h = 28, cor = "#2f76b8") {
    for (let j = 0; j < h; j++) { const m = Math.round((j / h) * 3); r(c, x + m, y - h + j, w - m * 2, 1, cor); r(c, x + m + 2, y - h + j, 4, 1, shade(cor, 0.24)); r(c, x + w - m - 7, y - h + j, 7, 1, shade(cor, -0.24)); r(c, x + m, y - h + j, 1, 1, tinta(cor)); r(c, x + w - m - 1, y - h + j, 1, 1, tinta(cor)); }
    for (const j of [8, 17]) if (j < h - 3) { r(c, x + 2, y - h + j, w - 4, 1, shade(cor, 0.18)); r(c, x + 2, y - h + j + 1, w - 4, 1, shade(cor, -0.3)); }
    r(c, x + 3, y - 1, w - 6, 1, tinta(cor));
    r(c, x - 3, y - h - 4, w + 6, 6, tinta(cor)); r(c, x - 2, y - h - 3, w + 4, 4, shade(cor, 0.1)); r(c, x - 2, y - h - 3, w + 4, 1, shade(cor, 0.4)); r(c, x + 4, y - h - 6, w - 8, 3, shade(cor, 0.02)); r(c, x + 4, y - h - 6, w - 8, 1, shade(cor, 0.3));
  }
  function parabolica(c, x, y, rr = 13) {
    r(c, x, y - rr, 2, rr, "#5a5e64"); r(c, x - 5, y - 2, 12, 2, "#4a4e54");
    const cy = y - rr - 6;
    for (let j = -rr; j <= rr; j++) { const m = Math.round(Math.sqrt(rr * rr - j * j) * 0.72), d = Math.round(j * 0.35); r(c, x - m - d, cy + j, m * 2, 1, "#8b9096"); r(c, x - m - d, cy + j, 1, 1, "#c9cdd2"); r(c, x + m - d - 1, cy + j, 1, 1, "#44484e"); if (j % 4 === 0) r(c, x - m - d + 1, cy + j, m * 2 - 2, 1, "#6d7278"); }
    P.line(c, x - 1, cy, x + rr - 1, cy - 7, "#3a3d42"); r(c, x + rr - 2, cy - 9, 4, 3, "#d8d4c8");
  }
  function espinha(c, x, y, h = 30) { r(c, x, y - h, 1, h, "#9a9ea4"); for (let i = 0; i < 4; i++) { const m = 9 - i * 2; r(c, x - m, y - h + 1 + i * 4, m * 2 + 1, 1, i % 2 ? "#7a7e84" : "#a8acb2"); } }
  /** Moldura pronta: contorno tinta em volta de tudo que já foi desenhado na folha. */
  function contorno(c, cor = "#100c12") {
    const W = c.canvas.width, H = c.canvas.height, id = c.getImageData(0, 0, W, H), d = id.data, s = new Uint8Array(W * H), k = hex(cor);
    // sombra que caiu fora da peça some aqui: cada peça sai com transparência de verdade, sem sombra externa
    for (let i = 0; i < W * H; i++) if (d[i * 4 + 3] > 200) s[i] = 1; else d[i * 4 + 3] = 0;
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (!s[i] && d[i * 4 + 3] < 40 && (s[i - 1] || s[i + 1] || s[i - W] || s[i + W])) { d[i * 4] = k[0]; d[i * 4 + 1] = k[1]; d[i * 4 + 2] = k[2]; d[i * 4 + 3] = 255; } }
    c.putImageData(id, 0, 0);
  }

  // ---------------------------------------------------------------- estados: o mesmo desenho, gasto pelo tempo
  /** Aplica o estado numa folha que só tem a peça. mat: parede, metal, madeira, pano, planta, decal, fio (não gasta). A silhueta e a composição ficam. */
  function gasta(c, est, semente, mat = "metal", chao = 1) {
    if (est === "a" || !est || mat === "fio") return;
    const W = c.canvas.width, H = c.canvas.height, R = RNG(semente * 53 + 11), id = c.getImageData(0, 0, W, H), d = id.data;
    let x0 = W, x1 = -1, y0 = H, y1 = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return;
    const w = x1 - x0 + 1, h = y1 - y0 + 1, on = (x, y) => x >= 0 && y >= 0 && x < W && y < H && d[(y * W + x) * 4 + 3] > 200;
    const poe = (x, y, k) => { const i = (y * W + x) * 4; d[i] = k[0]; d[i + 1] = k[1]; d[i + 2] = k[2]; };
    const tom = { b: [0.62, [104, 98, 82], 0.14, 0.93], c: [0.55, [84, 66, 58], 0.18, 0.88], d: [0.55, [70, 92, 62], 0.24, 0.8] }[est], forca = mat === "decal" ? 0.6 : 1;
    // cor: menos saturada, puxada para o tom do estado, com poeira pontilhada subindo do pé
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = (y * W + x) * 4;
      if (d[i + 3] < 8) continue;
      const g = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11, pe = (y - y0) / h, s = pe * 0.55 > BAYER[(y & 3) * 4 + (x & 3)] ? 0.14 : 0;
      for (let q = 0; q < 3; q++) d[i + q] = lerp(lerp(g, d[i + q], tom[0] + (1 - tom[0]) * (1 - forca)), tom[1][q], (tom[2] + s) * forca) * lerp(1, tom[3], forca);
    }
    if (mat === "decal") {
      for (let k = 0; k < w * h / (est === "b" ? 90 : 40); k++) for (const f of borrao(R, x0 + R.i(0, w), y0 + R.i(0, h), R.i(2, 7), R.i(1, 4))) for (let q = 0; q < f[2]; q++) { const i = (f[1] * W + f[0] + q) * 4; if (i >= 0 && i < d.length) d[i + 3] = 0; }
      c.putImageData(id, 0, 0); return;
    }
    const grande = w * h > 6000, pinta = (F, k) => { for (const f of F) for (let q = 0; q < f[2]; q++) if (on(f[0] + q, f[1])) poe(f[0] + q, f[1], hex(k)); };
    // rachadura
    const racha = (n) => { for (let i = 0; i < n; i++) { let x = R.i(x0 + 4, x1 - 4), y = R.i(y0, y0 + h * 0.6 | 0), dx = R() < 0.5 ? -1 : 1; for (let k = 0, m = R.i(12, 34); k < m; k++) { if (on(x, y)) { poe(x, y, [30, 22, 24]); if (on(x + 1, y) && k % 3 === 0) poe(x + 1, y, [156, 146, 132]); } y++; if (R() < 0.45) x += dx; if (R() < 0.1) dx = -dx; } } };
    // ferrugem / sujeira escorrida
    const escorre = (n, k) => { for (let i = 0; i < n; i++) { const x = R.i(x0, x1), y = R.i(y0, y1 - 3), m = R.i(4, 18); for (let q = 0; q < m; q++) if (on(x, y + q) && (q < m * 0.6 || q % 2)) poe(x, y + q, hex(k)); } };
    escorre(w * h / 700, mat === "madeira" ? "#3a2c20" : "#6a3a1e");
    if (mat === "parede") racha(Math.ceil(w / (est === "b" ? 60 : 32)));
    if (est === "c") {
      // fuligem e buracos; a parede perde um canto do topo, mostrando bloco e vergalhão
      for (let i = 0; i < Math.ceil(w * h / 9000); i++) { const cx = R.i(x0, x1), cy = R.i(y0 + h * 0.2 | 0, y1), rr = R.i(12, 34); for (let y = cy - rr * 2; y < cy + rr; y++) for (let x = cx - rr; x < cx + rr; x++) { const q = Math.hypot(x - cx, (y - cy) * (y < cy ? 0.55 : 1)) / rr; if (q < 1 && on(x, y) && (1 - q) * 0.95 > BAYER[(y & 3) * 4 + (x & 3)]) { const i2 = (y * W + x) * 4; for (let z = 0; z < 3; z++) d[i2 + z] = d[i2 + z] * 0.42 + 6; } } }
      if (mat === "parede" && h > 60 && w < 600) {
        const lado = R() < 0.5, cw = Math.min(w * 0.42, R.i(38, 74)) | 0, ch = Math.min(h * 0.3, R.i(26, 52)) | 0;
        let v = 0;
        for (let i = 0; i < cw; i++) {
          v = clamp(v + R.i(-2, 2), -4, 4);
          const X = lado ? x0 + i : x1 - i, prof = Math.round(ch * Math.pow(1 - i / cw, 0.8)) + (i < cw - 5 ? v : 0) + ((i / 7 | 0) % 2 ? 4 : 0);
          let topo = -1;
          for (let y = y0; y < y0 + h * 0.5; y++) if (on(X, y)) { topo = y; break; }
          if (topo < 0) continue;
          for (let y = 0; y < y0 + ch + 2 - y0 && y < topo - y0 + prof; y++) d[((y0 + y) * W + X) * 4 + 3] = 0;
          const b = Math.min(y0 + ch + 2, topo + Math.max(0, prof));
          for (let q = 0; q < 6; q++) if (on(X, b + q)) poe(X, b + q, q === 0 ? [206, 132, 92] : q < 3 ? [138, 66, 42] : [46, 24, 20]);
        }
        for (let k = 0; k < 4; k++) { const X = lado ? x0 + 4 + k * 9 : x1 - 4 - k * 9; let b = y0; while (b < y1 && !on(X, b)) b++; for (let q = 1; q < R.i(8, 18); q++) { const X2 = X + (q > 7 ? (lado ? -1 : 1) * (q - 7 >> 1) : 0); if (X2 < 1 || X2 >= W || b - q < 0) break; const i = ((b - q) * W + X2) * 4; d[i] = 122; d[i + 1] = 66; d[i + 2] = 34; d[i + 3] = 255; } }
      }
      const s = R.i(1, grande ? 3 : 1);
      for (let i = 0; i < s; i++) { const bx = R.i(x0 + 2, x1 - 2), by = R.i(y0 + h * 0.5 | 0, y1 - 2), rr = grande ? R.i(5, 10) : R.i(2, 4); for (let k = 0; k < 4; k++) { const a = R.i(3, rr + 2); pinta(borrao(R, bx + R.i(-rr, rr) - a, by + R.i(-rr, rr) / 2 | 0, a * 2, Math.max(2, a * 0.7 | 0)), k < 3 ? "#4e0e12" : "#6e161a"); } for (let k = 0; k < rr * 1.6; k++) { const a = R.i(-rr * 2, rr * 2), b = R.i(-rr, rr); if (on(bx + a, by + b)) poe(bx + a, by + b, [122, 20, 24]); } for (let k = 0; k < 4; k++) { const X = bx + R.i(-rr, rr), m = R.i(4, 14); for (let q = 0; q < m; q++) if (on(X, by + q)) poe(X, by + q, [90, 14, 18]); } }
    }
    if (est === "d") {
      // matéria orgânica subindo do pé e agarrada nos cantos: tom de carne escura, com brilho e esporos
      const carne = ["#3a1626", "#6a2440", "#9a3f58", "#d07a80"], nn = Math.ceil(w / (grande ? 26 : 16));
      const massa = (cx, cy, lw, lh) => { const F = borrao(R, cx - (lw >> 1), cy - lh, lw, lh); pinta(F, carne[0]); pinta(F.slice(1).map((f) => [f[0] + 1, f[1], f[2] - 2]), carne[1]); pinta(F.slice(1, Math.max(2, lh >> 1)).map((f) => [f[0] + 2 + (f[2] >> 3), f[1], f[2] >> 2]), carne[2]); if (lh > 4) pinta([[cx - (lw >> 3), cy - lh + 2, 2]], "#f0b0a0"); };
      const veia = (x, y, m, g0, dir) => { let dx = dir; for (let k = 0; k < m; k++) { const g = Math.max(0, Math.round((1 - k / m) * g0)); for (let q = -g; q <= g; q++) if (on(x + q, y)) poe(x + q, y, hex(q === g && g ? carne[0] : q === -g && g ? carne[2] : carne[1])); if (k % 9 === 4 && g > 0 && on(x - g, y)) poe(x - g, y, hex(carne[3])); y--; if (R() < 0.5) x += dx; if (R() < 0.16) dx = R.i(-1, 1); if (g0 > 1 && k > 5 && R() < 0.07) veia(x, y, (m - k) * 0.6 | 0, g0 - 1, dx > 0 ? -1 : 1); if (k > 6 && R() < 0.05) massa(x, y + 2, R.i(4, 7), R.i(3, 6)); } };
      for (let i = 0; i < nn; i++) { const x = R.i(x0, x1), m = R.i(10, Math.max(12, Math.min(110, h * 0.6))); veia(x, y1 - 1, m, grande ? 3 : 1, R.i(-1, 1)); massa(x, y1 + 1, grande ? R.i(18, 40) : R.i(6, 12), grande ? R.i(6, 13) : R.i(3, 5)); }
      if (grande) for (let i = 0; i < w / 30; i++) { const x = R.i(x0 + 4, x1 - 4); let t = y0; while (t < y1 && !on(x, t)) t++; for (let k = 0, m = R.i(8, 34); k < m; k++) for (let q = 0; q < (k < m / 3 ? 3 : 2); q++) if (on(x + q, t + k)) poe(x + q, t + k, hex(carne[q ? 1 : 2])); }
      for (let i = 0; i < w * h / 420; i++) { const x = R.i(x0, x1), y = R.i(y0, y1); if (on(x, y)) { poe(x, y, hex(R() < 0.6 ? "#a8e05a" : "#e8ff9a")); if (R() < 0.4 && on(x + 1, y)) poe(x + 1, y, hex("#5a8a34")); } }
    }
    c.putImageData(id, 0, 0);
    // mato: no topo da laje, pendurado, e no pé
    if (mat === "planta" || !grande && est !== "b") return;
    const V = est === "d" ? ["#3a4a24", "#6a7a2a", "#8a5a6a"] : ["#2f5a2a", "#4a7a3e", "#6a9a4a"], dens = est === "b" ? 0.4 : 0.26;
    let corre = 0;
    for (let x = x0; x <= x1; x++) {
      if (corre <= 0) { corre = R() < dens * 0.24 ? R.i(4, 16) : 0; if (!corre) continue; }
      corre--;
      let t = y0; while (t < y1 && !on(x, t)) t++;
      if (t - y0 > h * 0.4) continue;
      const a = R.i(1, 4); r(c, x, t - a, 1, a + 2, R.p(V));
      if (R() < 0.13) { let X = x; for (let k = 0, m = R.i(8, Math.min(46, h * 0.5 | 0) + 8); k < m; k++) { if (R() < 0.25) X += R.i(-1, 1); if (on(X, t + k)) { r(c, X, t + k, 1, 1, V[0]); if (k % 3 === 0) r(c, X + (k % 2 ? 1 : -1), t + k, 1, 1, R.p(V)); if (k % 7 === 3) r(c, X - 1, t + k, 3, 1, V[2]); } } }
    }
    if (chao) for (let x = x0; x <= x1; x += R.i(1, 6)) { const a = R.i(2, est === "b" ? 9 : 6); r(c, x, y1 - a + 1, 1, a, R.p(V)); if (R() < 0.3) r(c, x + 1, y1 - a, 1, 2, V[2]); }
  }

  // ---------------------------------------------------------------- registro
  const LISTA = [];
  /** Registra uma peça na paleta. o: opções do MAPA.def e mais: mat (material do estrago), uso (texto da documentação), camada (fundo, meio, frente), semOl (sem contorno). */
  function peca(cat, id, nome, fn, o = {}) {
    LISTA.push(Object.assign({ id, cat, nome }, o));
    MAPA.def(cat, id, nome, (c, R, x, y, it) => {
      EST = it.est || "a"; Q = RNG((it.s || 1) * 31 + 7);
      try { fn(c, R, x, y, it); if (!o.semOl) contorno(c); } finally { EST = "a"; }
    }, Object.assign({ cen: 1 }, o));
  }
  return { ESTADOS, COR, LISTA, peca, gasta, bloco, borrao, falha, reboco, concreto, sombra, arranque, laje, eternit, telhaBarro, vidro, buraco, tabua, janela, vasoJanela, porta, portaAco, letra, placa, toldo, caixaAgua, parabolica, espinha, contorno, tinta, NOITE,
    get est() { return EST; }, get Q() { return Q; } };
})();
