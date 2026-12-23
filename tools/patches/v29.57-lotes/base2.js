/* ==== CEN v29.57: pincéis que os lotes novos dividem (móveis, metal, tecido) e as peças que se mexem ==== */
(() => {
  const r = P.r;
  /** Caixa com luz em cima e à esquerda, sombra embaixo e à direita. */
  CEN.caixa = (c, x, y, w, h, k, o = {}) => { r(c, x, y, w, h, k); r(c, x, y, w, 1, shade(k, o.l == null ? 0.3 : o.l)); r(c, x, y, 1, h, shade(k, 0.14)); if (w > 5) r(c, x + w - 2, y + 1, 2, h - 1, shade(k, -0.28)); r(c, x, y + h - 1, w, 1, shade(k, -0.42)); };
  /** Tábua de madeira deitada, com veio. */
  CEN.tampo = (c, R, x, y, w, h, k) => { CEN.caixa(c, x, y, w, h, k); for (let i = 4; i < w - 6; i += R.i(9, 18)) r(c, x + i, y + 1 + R.i(0, Math.max(0, h - 3)), R.i(4, 9), 1, shade(k, -0.18)); };
  /** Pés de móvel: posições em relação a x. */
  CEN.pes = (c, x, y, h, L, k, w = 3) => { for (const a of L) { r(c, x + a, y - h, w, h, k); r(c, x + a, y - h, 1, h, shade(k, 0.3)); r(c, x + a + w - 1, y - h, 1, h, shade(k, -0.35)); } };
  /** Frente de armário ou gaveta com puxador. lado: 0 puxador no meio, -1 esquerda, 1 direita. */
  CEN.frente = (c, x, y, w, h, k, lado = 0, pux = "#c8ccd2") => { CEN.caixa(c, x, y, w, h, k, { l: 0.2 }); if (lado) r(c, lado < 0 ? x + 3 : x + w - 5, y + (h >> 1) - 3, 2, 6, pux); else r(c, x + (w >> 1) - 4, y + Math.min(4, h >> 1), 8, 1, pux); };
  /** Pano com dobras caindo: colchas, cortinas, toalhas. */
  CEN.pano = (c, R, x, y, w, h, k, o = {}) => { const passo = o.passo || 6; for (let i = 0; i < w; i++) { const q = (i % passo) / passo, b = o.barra ? Math.round(Math.sin(i / 5) * 1.5) : 0; r(c, x + i, y, 1, h + b, shade(k, q < 0.25 ? 0.16 : q < 0.55 ? 0 : q < 0.8 ? -0.14 : -0.28)); } if (o.lista) for (let j = 5; j < h - 2; j += o.lista[1] || 9) for (let i = 0; i < w; i++) r(c, x + i, y + j, 1, 2, shade(o.lista[0], (i % passo) / passo > 0.7 ? -0.22 : 0)); r(c, x, y, w, 1, shade(k, 0.3)); };
  /** Garrafa em pé: x canto, y pé. */
  CEN.garrafa = (c, x, y, k, h = 11) => { r(c, x, y - h + 4, 4, h - 4, k); r(c, x + 1, y - h, 2, 4, shade(k, -0.15)); r(c, x, y - h + 4, 1, h - 4, shade(k, 0.45)); r(c, x, y - 5, 4, 2, "#efe6d2"); r(c, x + 1, y - h, 2, 1, "#e0b040"); };
  CEN.BEBIDA = ["#2f6a3a", "#7a4a12", "#c9862a", "#3f6fae", "#b0382e", "#d8d2c0", "#5a2a5e"];
  CEN.liga = () => CEN.est === "a";
  CEN.acende = () => CEN.est === "a" && CEN.NOITE();
  /** Peça que se mexe. anda(c, x, y, it, t, w): desenha o quadro do instante t. No criador ela aparece parada; na partida segue o relógio da partida. */
  CEN.viva = (cat, id, nome, anda, o = {}) => CEN.peca(cat, id, nome, (c, R, x, y, it) => anda(c, x, y, it, 2.4, it.w || o.lg || 30), Object.assign({ semOl: 1, mat: "fio", parede: 1, vivo: anda }, o));
  /** Desenha as peças vivas que aparecem na tela. */
  CEN.anda = (c) => { const m = M(); if (!m.vivos) return; for (const v of m.vivos) if (v.x + v.w > S.cam.x - 60 && v.x < S.cam.x + VW + 60) { try { v.fn(c, Math.round(v.x), Math.round(v.y), v.it, S.t + (v.it.s % 97) * 0.37, v.w); } catch (e) {} } c.globalAlpha = 1; };
})();
