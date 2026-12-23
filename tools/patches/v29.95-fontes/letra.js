/* v29.95 LETRA: letreiro pintado de spray (troca de rodada e porta de aço).
   As letras são o mesmo desenho da fonte "Quebrada Letreiro" (tools/fontes), pintadas pixel a pixel no canvas. */
window.LETRA = (() => {
  const G = /*GLIFOS*/null;
  // l = brilho de cima, a = tinta de cima, b = tinta de baixo, e = sombra dentro da letra
  const TEMA = {
    osso: { l: "#ffffff", a: "#f6ecd6", b: "#d3c3a2", e: "#8f7f66" },
    sangue: { l: "#ff9a7a", a: "#ff3b2e", b: "#d01f1c", e: "#7d0d10" },
    ouro: { l: "#fff3b0", a: "#ffd23c", b: "#ff9a1f", e: "#a5480a" },
    verde: { l: "#e4ffc8", a: "#8dff5a", b: "#35c43e", e: "#12692a" },
  };
  const TINTA = "#0a0710";
  const sorte = (n) => () => ((n = (n * 1103515245 + 12345) & 0x7fffffff) >> 8) / 0x7fffff;
  const letra = (ch) => G[ch] || G[ch.toUpperCase()] || null;
  /** largura do texto em pixels do desenho */
  const mede = (t) => { let w = 0; for (const ch of t) { const g = letra(ch); w += g ? g[0] + 1 : 5; } return Math.max(0, w - 1); };
  /** partes: [[texto, tema], ...]; o: {faixa: pincelada escura atrás, pinga: tinta escorrendo, n: semente}. Devolve um canvas em tamanho 1:1. */
  function arte(partes, o) {
    o = o || {};
    const R = sorte((o.n | 0) * 7919 + 77), px = o.faixa ? 22 : 8, topo = 8, base = topo + 12, tw = mede(partes.map((p) => p[0]).join(""));
    const W = tw + px * 2, H = base + 16, M = new Array(W * H).fill(null), em = (x, y) => x >= 0 && y >= 0 && x < W && y < H && M[y * W + x];
    let X = px;
    for (const [t, tema] of partes) for (const ch of t) {
      const g = letra(ch);
      if (!g) { X += 5; continue; }
      g[2].split(" ").forEach((h, i) => { const v = parseInt(h, 16), y = base - g[1] + i; for (let x = 0; x < g[0]; x++) if (v >> x & 1) M[y * W + X + x] = { t: TEMA[tema], y: y - topo }; });
      X += g[0] + 1;
    }
    // tinta escorrendo dos pés das letras
    if (o.pinga !== 0) for (let x = px; x < W - px; x++) {
      if (!em(x, base - 1) || em(x - 1, base) || em(x - 2, base) || R() > 0.24) continue;
      const n = 2 + (R() * R() * 9 | 0);
      for (let i = 0; i < n; i++) M[(base + i) * W + x] = { t: em(x, base - 1).t, y: 12 + i, g: 1 };
    }
    const c = document.createElement("canvas"), x = c.getContext("2d");
    c.width = W; c.height = H;
    const P = (X, Y, cor) => { x.fillStyle = cor; x.fillRect(X, Y, 1, 1); };
    if (o.faixa) for (let y = 3; y < base + 5; y++) {
      const k = Math.abs(y - (topo + 6)) / 11, e = 2 + k * k * 9 + R() * 8 | 0, d = 2 + k * k * 9 + R() * 8 | 0;
      x.fillStyle = "rgba(10,7,16,.86)"; x.fillRect(e, y, W - e - d, 1);
      if (R() < 0.5) x.fillRect(Math.max(0, e - 3 - (R() * 3 | 0)), y, 2, 1);
      if (R() < 0.5) x.fillRect(W - d + 1 + (R() * 3 | 0), y, 2, 1);
    }
    // respingos
    for (let i = 0; i < W / 5; i++) { const X = R() * W | 0, Y = R() * (base + 6) | 0, t = partes[X * partes.length / W | 0][1]; if (!em(X, Y)) { x.globalAlpha = 0.35 + R() * 0.4; P(X, Y, TEMA[t].b); } }
    x.globalAlpha = 1;
    // contorno + sombra dura
    for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) if (em(X, y)) { const g = em(X, y).g; x.fillStyle = TINTA; g ? x.fillRect(X - 1, y - 1, 3, 3) : x.fillRect(X - 1, y - 1, 4, 4); }
    for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) {
      const q = em(X, y);
      if (!q) continue;
      const t = q.t;
      P(X, y, q.g ? t.b : !em(X, y - 1) ? t.l : !em(X, y + 1) || em(X, y + 1).g ? t.e : q.y < 6 ? t.a : q.y === 6 ? ((X + y) & 1 ? t.a : t.b) : t.b);
    }
    c.className = "ltArte";
    c.setAttribute("role", "img");
    c.setAttribute("aria-label", partes.map((p) => p[0]).join(""));
    return c;
  }
  const poe = (c, k) => { c.style.width = c.width * k + "px"; c.style.height = c.height * k + "px"; return c; };
  const el = (cls, t) => { const e = document.createElement("div"); e.className = cls; if (t) e.textContent = t; return e; };
  /** começo da rodada, no meio da partida */
  function onda(n, sub) {
    const B = $("banner"), k = innerHeight <= 420 ? 3 : 4, d = el("ltOnda");
    d.append(poe(arte([["ONDA ", "osso"], [String(n), "sangue"]], { faixa: 1, n }), k));
    if (sub) d.append(el("ltFita", sub));
    B.innerHTML = "";
    B.append(d);
  }
  /** pintura na porta de aço da loja */
  function porta(partes, sub) {
    const T = $("shutter").querySelector(".sTxt"), c = arte(partes, { n: partes[0][0].length + (S.round | 0) });
    const k = Math.max(2, Math.min(9, Math.floor(innerWidth * 0.86 / c.width), Math.floor(innerHeight * 0.42 / c.height)));
    T.innerHTML = "";
    T.append(poe(c, k));
    if (sub) T.append(el("ltFita", sub));
  }
  // as fontes entram antes do primeiro uso, para o HUD não piscar com outra letra
  try { ['48px "Quebrada Letreiro"', '16px "Quebrada Placar"', "12px Yoster", "16px Pixelzone"].forEach((f) => document.fonts.load(f, "A8")); } catch (e) {}
  return { arte, onda, porta, mede, TEMA };
})();
