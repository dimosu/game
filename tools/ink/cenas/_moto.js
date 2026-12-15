// Moto de rua genérica (sem marca), montada em metros: comprimento no x (frente = +x), lado pra câmera = +z.
// g = gira (de _gira.js) para pôr de pé, tombada ou torta. dest = sem banco, farol quebrado, ferrugem.
const QZ = require('./_qz');
module.exports = function moto(S, P, g, cor, dest) {
  const c = P.m(cor), pn = P.m('couro'), met = P.m('metal'), fa = P.m('amarelo', 2), fe = P.m('ferrugem', 1, 4);
  const T = g.T, A = g.A, o = (x) => Object.assign({}, x || {}, { ax: A(x && x.ax) });
  const tb = (pts, r0, r1, m, x) => S.tube(pts.map(T), r0, r1, m, x || { res: 0.008 });
  for (const x of [-0.66, 0.68]) {
    S.torus(T([x, 0.29, 0]), 0.24, 0.065, pn, o({ res: 0.01, ax: QZ.EM_PE }));          // pneu
    S.ball(T([x, 0.29, 0]), [0.07, 0.07, 0.05], met, o({ res: 0.008 }));                  // cubo
    if (!dest || x < 0) for (let k = 0; k < 4; k++) {                                     // raios
      const a = k * Math.PI / 4;
      tb([[x - Math.cos(a) * 0.2, 0.29 - Math.sin(a) * 0.2, 0.01], [x + Math.cos(a) * 0.2, 0.29 + Math.sin(a) * 0.2, 0.01]], 0.008, 0.008, met);
    }
  }
  tb([[-0.66, 0.29, 0.05], [-0.2, 0.5, 0.05]], 0.022, 0.022, met);                         // balança
  tb([[-0.2, 0.5, 0], [0.42, 0.86, 0]], 0.03, 0.03, dest ? fe : c);                        // quadro
  S.box(T([-0.02, 0.4, 0]), [0.2, 0.13, 0.1], met, o({ res: 0.01, rd: 0.04 }));            // motor
  S.ball(T([0.12, 0.78, 0]), [0.25, 0.1, 0.13], dest ? fe : c, o({ res: 0.01 }));          // tanque
  if (!dest) S.box(T([-0.32, 0.75, 0]), [0.3, 0.045, 0.11], pn, o({ res: 0.01, rd: 0.03 })); // banco
  else S.box(T([-0.32, 0.72, 0]), [0.26, 0.02, 0.08], met, o({ res: 0.01 }));               // só a base do banco
  S.box(T([-0.66, 0.6, 0]), [0.2, 0.03, 0.07], dest ? fe : c, o({ res: 0.01, rd: 0.02 }));  // para-lama de trás
  for (const z of [-0.07, 0.07]) tb([[0.68, 0.29, z], [0.46, 0.96, z]], 0.016, 0.016, met); // garfo
  tb([[0.46, 0.98, -0.3], [0.46, 0.98, 0.3]], 0.013, 0.013, met);                          // guidão
  for (const z of [-0.29, 0.29]) S.ball(T([0.46, 0.98, z]), [0.02, 0.02, 0.05], pn, o({ res: 0.006 }));
  S.ball(T([0.57, 0.88, 0]), [0.03, 0.065, 0.065], dest ? met : fa, o({ res: 0.006 }));    // farol
  tb([[-0.05, 0.32, 0.12], [-0.72, 0.42, 0.13]], 0.03, 0.035, met);                         // escapamento
  if (dest) for (const p of [[0.1, 0.84, 0.1], [-0.05, 0.75, 0.11], [0.25, 0.8, 0.09]]) S.ball(T(p), [0.05, 0.03, 0.02], fe, o({ res: 0.006 }));
};
