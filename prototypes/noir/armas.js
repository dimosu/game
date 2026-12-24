// Desenho de cada arma em escala real (jogo/arsenal.png, feito por src/armas.py): corpo, peca que se mexe (ferrolho, bomba) e pente, cada um solto.
"use strict";
function ARSENAL(G) {
  const J = G.ARS, W = G.D.WEAP;
  const novo = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d", { willReadFrequently: true }); x.imageSmoothingEnabled = false; return [c, x]; };
  const corta = (d, f) => { const [c, x] = novo(d.w, d.h); if (f) x.drawImage(G.imgArs, f[0], f[1], d.w, d.h, 0, 0, d.w, d.h); return c; }, junta = (...l) => { const [c, x] = novo(l[0].width, l[0].height); for (const k of l) k && x.drawImage(k, 0, 0); return c; };
  const ARMA = {}, BRANCA = {}, GRANADA = {};
  for (const id in J.armas) { const d = J.armas[id], f = d.f, k = W[id].kind, o = ARMA[id] = { w: d.w, h: d.h, grip: d.grip, fore: d.fore, muz: d.muz, jan: d.jan, tubo: d.tubo, comp: d.comp, kind: k };
    o.base = corta(d, f.B); if (f.M) o.movel = corta(d, f.M); if (f.G) o.pente = corta(d, f.G); o.quadros = d.q ? d.q.map((q) => corta(d, q.B)) : [o.base]; o.q = o.quadros.map((c) => junta(o.pente || c, c, o.movel));
    // por onde o pente sai: canto de cima e canto de baixo do desenho do pente
    if (o.pente) { const p = o.pente.getContext("2d").getImageData(0, 0, d.w, d.h).data, l = []; for (let y = 0; y < d.h; y++) { let a = -1, b = -1; for (let x = 0; x < d.w; x++) if (p[(y * d.w + x) * 4 + 3]) { if (a < 0) a = x; b = x; } if (a >= 0) l.push([(a + b + 1) / 2, y + .5, b - a + 1]); } o.pt = l[0]; o.pb = l[l.length - 1]; o.pm = l[l.length >> 1]; }
    o.tipo = d.bomba ? "bomba" : k === "pistol" && f.M ? "ferrolho" : d.manual ? "manual" : f.M ? "janela" : ""; }
  for (const id in J.brancas) { const d = J.brancas[id]; BRANCA[id] = { w: d.w, h: d.h, grip: d.grip, c: corta(d, d.f.B) }; }
  for (const id in J.granadas) { const d = J.granadas[id]; GRANADA[id] = { w: d.w, h: d.h, c: corta(d, d.f.B) }; }
  return { ARMA, BRANCA, GRANADA, novo };
}
