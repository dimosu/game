// CABELO: o rabo de dreads e o laço vermelho da Duda, com peso de verdade. Cada mecha é uma corda de pontos presa na cabeça dela:
// cai com o peso, atrasa quando ela anda, abre com o vento e chicoteia quando a van bate no chão.
// É desenhado em pixel inteiro, na grade do mundo, numa folha pequena que sobe para a placa uma vez por quadro.
"use strict";
window.CABELO = (() => {
  const L = 112, cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const COR = { dread: [[30, 20, 19], [52, 33, 28], [82, 53, 41]], laco: [[112, 24, 26], [172, 44, 38], [222, 82, 60]], conta: [[150, 96, 30], [226, 172, 72], [255, 222, 130]] };
  /** o: n mechas, c comprimento em pixels, g grossura, laco comprimento das pontas do laço */
  function cria(o = {}) {
    const n = o.n || 9, c = o.c || 26, S = 7, fios = [];
    for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0; fios.push({ tipo: "dread", dx: -u * 1.6, dy: (.5 - u) * (o.abre || 5), seg: c * (.82 + .3 * Math.abs(Math.sin(i * 2.4))) / S, S, g: o.g || 2, tom: i % 3 === 1 ? 1 : 0, conta: i % 4 === 2 ? 3 + i % 3 : 0, f: i * 1.93, p: null }); }
    for (let i = 0; i < 2; i++) fios.push({ tipo: "laco", dx: .5, dy: 2 + i, seg: (o.laco || 10) * (i ? .8 : 1) / 4, S: 4, g: 2, tom: i, conta: 0, f: 9 + i * 2.7, p: null });
    const cv = document.createElement("canvas"); cv.width = cv.height = L; const g = cv.getContext("2d", { willReadFrequently: true });
    return { fios, cv, g, im: g.createImageData(L, L), T: null, t: Math.random() * 9 };
  }
  /** ax, ay: onde a cabeça prende o cabelo (mundo, em pixels). v: vento em pixels por segundo. lado: para onde ela olha */
  function passo(h, dt, ax, ay, v = 0, lado = 1, forte = 0) {
    if (!(dt > 0)) return; dt = Math.min(dt, .05); h.t += dt; const N = Math.max(1, Math.ceil(dt / .009)), d = dt / N, a0 = h.a || [ax, ay], salto = Math.hypot(ax - a0[0], ay - a0[1]) > 90; h.lado = lado;
    for (let q = 1; q <= N; q++) { const x0 = a0[0] + (ax - a0[0]) * q / N, y0 = a0[1] + (ay - a0[1]) * q / N, t = h.t - dt + d * q;
      for (const f of h.fios) { const rx = x0 + f.dx * lado, ry = y0 + f.dy; if (!f.p || salto) f.p = Array.from({ length: f.S + 1 }, (_, i) => [rx - lado * Math.min(i, 2) * f.seg * .6, ry - Math.max(0, i - 1) * f.seg * .9, 0, 0]);
        const leve = f.tipo === "laco" ? 1.7 : 1, raj = 1 + .35 * Math.sin(t * 2.3 + f.f) + .2 * Math.sin(t * 6.1 + f.f * 2);
        for (let i = 1; i <= f.S; i++) { const p = f.p[i], s = i / f.S, k = (1.5 + forte * 2.6) * leve, wx = v * raj, wy = Math.abs(v) * (.16 * Math.sin(t * (11 + forte * 5) * leve ** .5 + f.f - s * 3.2) + .05);
          p[2] += ((wx - p[2]) * k) * d; p[3] += ((wy - p[3]) * k - 560 / leve) * d; p[4] = p[0]; p[5] = p[1]; p[0] += p[2] * d; p[1] += p[3] * d; }
        f.p[0][0] = rx; f.p[0][1] = ry; // sai para trás da cabeça antes de cair
        const p1 = f.p[1]; p1[0] += (rx - lado * f.seg * .95 - p1[0]) * .3; p1[1] += (ry + f.seg * .15 - p1[1]) * .3;
        for (let r = 0; r < 4; r++) for (let i = 1; i <= f.S; i++) { const a = f.p[i - 1], b = f.p[i], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || .01, e = (l - f.seg) / l; if (i === 1) { b[0] -= dx * e; b[1] -= dy * e; } else { a[0] += dx * e * .5; a[1] += dy * e * .5; b[0] -= dx * e * .5; b[1] -= dy * e * .5; } }
        for (let i = 1; i <= f.S; i++) { const p = f.p[i]; p[2] = cl((p[0] - p[4]) / d, -900, 900); p[3] = cl((p[1] - p[5]) / d, -900, 900); } } }
    h.a = [ax, ay];
  }
  /** pinta e entrega a folha pronta: { tex, x, y, w, h } no mundo. parte: "dread" vai atrás da cabeça, "laco" na frente */
  function folha(h) {
    if (!h.a) return null; const D = h.im.data, ox = Math.floor(h.a[0]) - (L >> 1), oy = Math.floor(h.a[1]) + (L >> 1); D.fill(0);
    const poe = (x, y, c) => { const X = Math.floor(x) - ox, Y = oy - Math.floor(y); if (X < 0 || Y < 0 || X >= L || Y >= L) return; const j = (Y * L + X) * 4; D[j] = c[0]; D[j + 1] = c[1]; D[j + 2] = c[2]; D[j + 3] = 255; };
    for (const f of h.fios) { const C = COR[f.tipo]; let k = 0; const tot = f.seg * f.S; for (let i = 1; i <= f.S; i++) { const a = f.p[i - 1], b = f.p[i], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)))), deita = Math.abs(dx) > Math.abs(dy); for (let q = 0; q < m; q++, k++) { const x = a[0] + dx * q / m, y = a[1] + dy * q / m, s = (i - 1 + q / m) / f.S, conta = f.conta === i && q < 2, cc = conta ? COR.conta : C, nó = f.tipo === "dread" && (k + (f.f * 5 | 0)) % 4 === 0, c = nó && !conta ? cc[0] : cc[f.tom ? 2 : 1], g = s > .9 && f.tipo === "dread" ? 1 : f.g; poe(x, y, c); if (g > 1) { if (deita) poe(x, y - 1, cc[conta ? 1 : 0]); else poe(x - h.lado, y, cc[conta ? 1 : 0]); } } } }
    h.g.putImageData(h.im, 0, 0); if (h.T) MOTOR.atualiza(h.T, h.cv); else h.T = MOTOR.textura(h.cv); return { tex: h.T, x: ox, y: oy - L + 1, w: L, h: L };
  }
  const poe = (h, PL, z, cor) => { const f = folha(h); if (f) PL.push({ tex: f.tex, o: [f.x, f.y, z], u: [f.w, 0, 0], w: [0, f.h, 0], n: [0, 0, 1], uv: [0, 0, 1, 1], cor: cor || [1, 1, 1, 0], rug: .8 }); };
  return { cria, passo, folha, poe };
})();
