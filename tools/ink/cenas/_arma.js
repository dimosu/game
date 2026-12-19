// Cena genérica de arma (não é assada pelo assar.py: começa com _). Quem assa é tools/ink/armas.py.
// Ambiente: QZ_ARMA (id em _armas.js), QZ_SKIN (JSON slot -> rampa), QZ_OUT (arquivo onde gravar limites e pontos).
const QZ = require('./_qz'), ARMAS = require('./_armas'), fs = require('fs');
const BASE = { corpo: 'polimero', cano: 'aco', acento: 'tijolo', cabo: 'couro', fita: 'couro', mira: 'ciano', detalhe: 'amarelo', bala: 'ouro', mata: 'mata' };
module.exports = ({ makeBuilder, makeSculpt, KIT: K }) => ({
  id: 'qz-arma', name: 'Arma', seed: 7,
  build(seed) {
    const id = process.env.QZ_ARMA, def = ARMAS[id];
    const skin = Object.assign({}, BASE, { acento: def.acento }, JSON.parse(process.env.QZ_SKIN || '{}'));
    const rampas = [...new Set(Object.values(skin))];
    const P = QZ.pal(rampas);
    const B = makeBuilder(seed, P.pal);
    const S = K.sculpt(makeSculpt(B));
    const R = +(process.env.QZ_RES || 0.0025), lim = [1e9, 1e9, -1e9, -1e9], pts = {};
    const m = (slot) => P.m(skin[slot] || slot);
    const bb = (x0, y0, x1, y1) => { lim[0] = Math.min(lim[0], x0); lim[1] = Math.min(lim[1], y0); lim[2] = Math.max(lim[2], x1); lim[3] = Math.max(lim[3], y1); };
    const p3 = (p) => [p[0], p[1], p[2] || 0];
    const gz = (g) => { const a = g * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [[c, s, 0], [-s, c, 0], [0, 0, 1]]; };
    const cantos = (c, h, g) => { const a = (g || 0) * Math.PI / 180, co = Math.cos(a), si = Math.sin(a);
      for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const x = u * h[0], y = v * h[1]; bb(c[0] + x * co - y * si, c[1] + x * si + y * co, c[0] + x * co - y * si, c[1] + x * si + y * co); } };
    const A = {
      // ang = giro em graus no plano da arma (anti-horário), para coronha, pente e cabo retos e angulosos
      box(c, h, slot, rd, ang) { const o = { res: R, rd: rd || 0 }; if (ang) o.ax = gz(ang); S.box(p3(c), h, m(slot), o); cantos(c, h, ang); },
      cut(c, h, ang) { const o = { res: R, neg: 1 }; if (ang) o.ax = gz(ang); S.box(p3(c), h, m('corpo'), o); },
      tube(ps, r0, r1, slot) { S.tube(ps.map(p3), r0, r1, m(slot), { res: R }); const r = Math.max(r0, r1); for (const p of ps) bb(p[0] - r, p[1] - r, p[0] + r, p[1] + r); },
      ball(c, r, slot) { S.ball(p3(c), r, m(slot), { res: R }); const rr = Array.isArray(r) ? r : [r, r]; bb(c[0] - rr[0], c[1] - rr[1], c[0] + rr[0], c[1] + rr[1]); },
      ring(c, Rr, r, slot) { S.torus(p3(c), Rr, r, m(slot), { res: R, ax: QZ.EM_PE }); bb(c[0] - Rr - r, c[1] - Rr - r, c[0] + Rr + r, c[1] + Rr + r); },
      pt(n, x, y) { pts[n] = [x, y]; }
    };
    def.f(A);
    if (process.env.QZ_OUT) fs.writeFileSync(process.env.QZ_OUT, JSON.stringify({ lim, pts }));
    QZ.sol(S);
    S.bake();
    // câmera mira no meio da arma
    return B.finish({ cam: { target: [(lim[0] + lim[2]) / 2, (lim[1] + lim[3]) / 2, 0], dist: QZ.dist * (+process.env.QZ_K || 1) / QZ.S, pitch: 0, yaw: 0 }, detail: +(process.env.QZ_DET || 14), dither: 0, radius: +(process.env.QZ_RAD || 2) });
  }
});
