// ==== PISOS E ESCADAS v29.54 ==== a escada é feita do mesmo material do andar: mesma cor, mesma espessura, mesmo corrimão.
// Usado pelas escadas de concreto da campanha (drawStair) e por todo andar do criador de mapas.
const ANDAR = (() => {
  const H = 10; // espessura do piso
  const COR = { laje: "#8a857c", madeira: "#7a4e2c", metal: "#7d858f", vidro: "#7fc4d8" };
  const barra = (c, x, y, a, b) => { P.r(c, x, y, 1, 24, a); P.r(c, x + 1, y, 1, 24, b); };
  /** Corrimão de um andar, de x0 a x1, pisando em y. */
  function grade(c, x0, x1, y, tipo) {
    if (!tipo || x1 - x0 < 4) return;
    if (tipo === "madeira") {
      for (let x = x0; x < x1 - 1; x += 9) { P.r(c, x, y - 20, 3, 20, "#4a2c18"); P.r(c, x, y - 20, 1, 20, "#8a5a32"); }
      P.r(c, x0, y - 23, x1 - x0, 4, "#4a2c18"); P.r(c, x0, y - 23, x1 - x0, 2, "#9a6a3e");
      return;
    }
    for (let x = x0; x < x1 - 1; x += 7) P.r(c, x, y - 23, 1, 23, "#4a4e56");
    for (let x = x0; x < x1 - 1; x += 42) barra(c, x, y - 24, "#2e3138", "#8a9098");
    barra(c, x1 - 2, y - 24, "#2e3138", "#8a9098");
    P.r(c, x0, y - 25, x1 - x0, 3, "#2e3138"); P.r(c, x0, y - 25, x1 - x0, 1, "#aab0b8");
    P.r(c, x0, y - 4, x1 - x0, 1, "#5a6068");
  }
  /** Piso de um andar. o: { mat, cor, vaos:[[a,b]] } (vaos: onde uma escada passa por dentro dele). */
  function piso(c, R, x0, x1, y, o) {
    const mat = o.mat || "laje", cor = o.cor || COR[mat], w = x1 - x0;
    if (mat === "metal") {
      P.r(c, x0, y, w, H, "rgba(20,22,28,.55)");
      for (let x = x0; x < x1; x += 3) P.r(c, x, y + 2, 1, H - 4, shade(cor, -0.35));
      P.r(c, x0, y, w, 3, shade(cor, -0.2)); P.r(c, x0, y, w, 1, shade(cor, 0.4));
      P.r(c, x0, y + H - 3, w, 3, shade(cor, -0.45)); P.r(c, x0, y + H - 3, w, 1, cor);
    } else if (mat === "madeira") {
      P.r(c, x0, y, w, H, shade(cor, -0.5));
      P.r(c, x0, y, w, 5, cor); P.r(c, x0, y, w, 1, shade(cor, 0.35)); P.r(c, x0, y + 4, w, 1, shade(cor, -0.3));
      for (let x = x0 + R.i(12, 34); x < x1 - 2; x += R.i(26, 44)) P.r(c, x, y, 1, 5, shade(cor, -0.45));
      for (let x = x0 + 3; x < x1 - 7; x += 24) { P.r(c, x, y + 5, 8, 6, shade(cor, -0.2)); P.r(c, x, y + 5, 8, 1, shade(cor, -0.55)); P.r(c, x, y + 10, 8, 1, shade(cor, -0.6)); }
    } else if (mat === "vidro") {
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(cor.substr(i, 2), 16));
      P.r(c, x0, y, w, H, "rgba(" + r + "," + g + "," + b + ",.42)"); P.r(c, x0, y, w, 2, shade(cor, 0.5)); P.r(c, x0, y + H - 1, w, 1, shade(cor, -0.4));
      for (let x = x0; x < x1; x += 48) { P.r(c, x, y, 2, H, shade(cor, -0.5)); for (let k = 0; k < 6; k++) P.r(c, x + 14 + k, y + 8 - k, 1, 1, "rgba(255,255,255,.7)"); }
    } else slab(c, R, x0, x1, y, H, cor);
    for (const [a, b] of o.vaos || []) {
      const p = Math.max(x0, a), q = Math.min(x1, b);
      if (q - p < 3) continue;
      P.r(c, p, y, q - p, H, shade(cor, -0.7)); P.r(c, p, y, q - p, 1, shade(cor, -0.3)); P.r(c, p, y, 2, H, shade(cor, -0.4)); P.r(c, q - 2, y, 2, H, shade(cor, -0.5));
    }
    P.r(c, x0, y + H, w, 3, "rgba(0,0,0,.35)");
  }
  function pilar(c, x, y0, y1, mat, cor) {
    if (y1 - y0 < 4) return;
    const k = cor || COR[mat] || COR.laje, w = mat === "metal" || mat === "vidro" ? 5 : 8, a = x - (w >> 1);
    P.r(c, a, y0, w, y1 - y0, shade(k, -0.35)); P.r(c, a + 1, y0, w - 3, y1 - y0, shade(k, -0.12)); P.r(c, a + 1, y0, 1, y1 - y0, shade(k, 0.18));
    P.r(c, a - 1, y0, w + 2, 3, shade(k, -0.2)); P.r(c, a - 1, y1 - 3, w + 2, 3, shade(k, -0.3));
  }
  /** Escada do pé (fx, yb) até o topo (tx, yt), com n degraus. o: { mat, cor, grade, cheia } */
  function escada(c, R, e, o = {}) {
    const mat = o.mat || "laje", cor = o.cor || COR[mat], { fx, tx, yb, yt, n } = e, run = Math.abs(tx - fx), dir = Math.sign(tx - fx) || 1, rh = (yb - yt) / n, tw = run / n, inc = (yb - yt) / run;
    const luz = shade(cor, 0.25), sombra = shade(cor, -0.35), fundo = shade(cor, -0.16);
    if (mat === "laje") {
      for (let k = 0; k < n; k++) {
        const y = Math.round(yb - (k + 1) * rh), a = Math.round(fx + dir * k * tw), b = Math.round(fx + dir * (k + 1) * tw), x0 = Math.min(a, b), w = Math.abs(b - a);
        // corpo do degrau coluna por coluna: a barriga da escada é uma diagonal lisa, da grossura do andar
        for (let q = 0; q < w; q++) {
          const d = dir > 0 ? x0 + q - fx : fx - x0 - q, bai = o.cheia ? yb : Math.min(yb, Math.round(yb - d * inc + H + 3));
          if (bai <= y) continue;
          P.r(c, x0 + q, y, 1, bai - y, fundo);
          if (!o.cheia && bai < yb) { P.r(c, x0 + q, bai - 1, 1, 1, sombra); P.r(c, x0 + q, bai, 1, 3, "rgba(0,0,0,.3)"); }
        }
        P.r(c, x0, y, w, 3, cor); P.r(c, x0, y, w, 1, luz); P.r(c, x0, y + 3, w, 1, sombra);
        P.r(c, dir > 0 ? x0 : x0 + w - 1, y + 1, 1, Math.max(1, Math.round(rh) - 1), sombra);
        for (let q = 0; q < w; q += 3) if (R() < 0.5) P.r(c, x0 + R.i(0, Math.max(0, w - 2)), y + 4 + R.i(0, Math.round(rh) + 3), 1, 1, R() < 0.5 ? shade(cor, -0.26) : shade(cor, -0.06));
      }
    } else {
      const forte = mat === "madeira" ? 7 : 5, k1 = mat === "vidro" ? "#5a6068" : shade(cor, -0.42), k2 = mat === "vidro" ? "#aab0b8" : shade(cor, -0.1);
      for (let d = 0; d < run; d++) {
        const y = Math.round(yb - d * inc), x = Math.round(dir > 0 ? fx + d : fx - d - 1);
        const h = Math.min(forte, yb - y);
        if (h > 0) { P.r(c, x, y, 1, h, k1); P.r(c, x, y, 1, 1, k2); }
      }
      for (let k = 0; k < n; k++) {
        const y = Math.round(yb - (k + 1) * rh), a = Math.round(fx + dir * k * tw), b = Math.round(fx + dir * (k + 1) * tw), x0 = Math.min(a, b) - 1, w = Math.abs(b - a) + 2;
        P.r(c, x0, y, w, mat === "madeira" ? 4 : 3, mat === "madeira" ? shade(cor, -0.35) : shade(cor, -0.3)); P.r(c, x0, y, w, 2, cor); P.r(c, x0, y, w, 1, shade(cor, 0.4));
      }
    }
    if (o.grade) {
      const mad = o.grade === "madeira", passo = mad ? 9 : 7;
      for (let d = Math.round(tw / 2); d < run; d += passo) { const k = Math.min(n - 1, Math.floor(d / tw)), x = Math.round(fx + dir * d), y = Math.round(yb - (k + 1) * rh), t = Math.round(yb - d * inc - rh / 2 - 23); P.r(c, x, t, mad ? 3 : 1, y - t, mad ? "#4a2c18" : "#4a4e56"); if (mad) P.r(c, x, t, 1, y - t, "#8a5a32"); }
      for (let d = Math.round(tw / 2); d <= run; d++) { const x = Math.round(fx + dir * d) - (dir < 0 ? 0 : 1), y = Math.round(yb - d * inc - 24 - (1 - d / run) * rh / 2); P.r(c, x, y, 1, 3, mad ? "#4a2c18" : "#2e3138"); P.r(c, x, y, 1, mad ? 2 : 1, mad ? "#9a6a3e" : "#aab0b8"); }
      const px = Math.round(fx + dir * tw / 2);
      P.r(c, px - 1, Math.round(yb - rh - 24), 3, 24, mad ? "#4a2c18" : "#2e3138"); P.r(c, px, Math.round(yb - rh - 24), 1, 24, mad ? "#9a6a3e" : "#8a9098");
    }
  }
  return { H, COR, piso, escada, grade, pilar };
})();
