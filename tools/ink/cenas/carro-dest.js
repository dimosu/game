// Carro largado e destruído: lataria desbotada com ferrugem, vidros estourados, sem a roda da frente (bico no chão),
// capô entreaberto. Mesma forma do carro velho (3,6 x 1,4 m), cor pela variante.
const QZ = require('./_qz'), gira = require('./_gira');
module.exports = ({ makeBuilder, makeSculpt, KIT: K }) => ({
  id: 'qz-carro-dest', name: 'Carro destruído', seed: 71,
  build(seed) {
    const cor = QZ.COR || 'branco';
    const P = QZ.pal([cor, 'ferrugem', 'vidro', 'couro', 'metal'].filter((v, i, a) => a.indexOf(v) === i));
    const B = makeBuilder(seed, P.pal);
    const S = K.sculpt(makeSculpt(B));
    const c = P.m(cor, 0, 3), fe = P.m('ferrugem'), vi = P.m('vidro', 0, 2), pn = P.m('couro'), met = P.m('metal'), es = P.m('couro', 0, 1);
    const g = gira('z', -0.075, [-1.15, 0.3, 0]), T = g.T, o = (x) => Object.assign({}, x, { ax: g.A(x.ax) });
    const G = S.grp(0.04);
    S.box(T([0, 0.55, 0]), [1.8, 0.28, 0.78], c, o(Object.assign({ res: 0.03, rd: 0.12 }, G)));
    S.box(T([-0.25, 1.05, 0]), [1.05, 0.26, 0.72], c, o(Object.assign({ res: 0.03, rd: 0.12 }, G)));
    // vidros estourados: buraco escuro com caco nas bordas
    S.box(T([-0.25, 1.06, 0.73]), [0.95, 0.19, 0.02], es, o({ res: 0.02 }));
    for (const [x, y] of [[-1.1, 1.18], [-0.9, 0.93], [0.55, 1.17], [0.62, 0.95], [-0.3, 1.2]]) S.box(T([x, y, 0.745]), [0.09, 0.04, 0.012], vi, o({ res: 0.01 }));
    S.box(T([0.82, 1.04, 0]), [0.02, 0.18, 0.62], es, o({ res: 0.02, ax: [[0.85, 0.53, 0], [-0.53, 0.85, 0], [0, 0, 1]] }));
    S.box(T([-0.25, 1.06, 0.75]), [0.02, 0.19, 0.02], c, o({ res: 0.015 }));
    // ferrugem por cima da tinta (manchas largas embaixo, onde a água pára)
    // manchas irregulares: várias gotas achatadas de tamanhos diferentes (fica mais orgânico que retângulo)
    let q = 7;
    const rnd = () => ((q = (q * 16807) % 2147483647) / 2147483647);
    for (const [x, y, w, h, n] of [[-1.45, 0.38, 0.3, 0.1, 6], [-0.55, 0.34, 0.45, 0.07, 7], [0.55, 0.4, 0.4, 0.1, 7], [1.35, 0.5, 0.3, 0.12, 5], [-1.6, 0.7, 0.12, 0.08, 3], [0.15, 0.66, 0.12, 0.05, 3], [1.55, 0.74, 0.16, 0.05, 3]])
      for (let i = 0; i < n; i++) S.ball(T([x + (rnd() - 0.5) * w * 2, y + (rnd() - 0.5) * h * 2, 0.785]), [0.04 + rnd() * 0.08, 0.025 + rnd() * 0.045, 0.012], i % 3 ? fe : P.m('ferrugem', 0, 3), o({ res: 0.012 }));
    S.box(T([0.4, 0.84, 0]), [0.06, 0.02, 0.7], fe, o({ res: 0.015 }));
    // capô entreaberto (levantado na frente)
    S.box(T([1.25, 0.9, 0]), [0.55, 0.02, 0.74], c, o({ res: 0.02, ax: [[0.97, 0.24, 0], [-0.24, 0.97, 0], [0, 0, 1]] }));
    // rodas: só a de trás e o disco do freio da frente (a roda da frente sumiu)
    for (const z of [-0.72, 0.72]) S.torus(T([-1.15, 0.3, z]), 0.22, 0.1, pn, o({ res: 0.015, ax: QZ.EM_PE }));
    S.ball(T([-1.15, 0.3, 0.8]), [0.12, 0.12, 0.03], fe, o({ res: 0.012 }));
    S.ball(T([1.15, 0.3, 0.6]), [0.15, 0.15, 0.03], fe, o({ res: 0.012 }));
    S.box(T([1.85, 0.36, 0.2]), [0.04, 0.05, 0.5], met, o({ res: 0.015, ax: [[0.9, 0, 0.43], [0, 1, 0], [-0.43, 0, 0.9]] })); // para-choque solto
    S.box(T([-1.85, 0.36, 0]), [0.04, 0.05, 0.78], fe, o({ res: 0.015 }));
    QZ.sol(S);
    S.bake();
    return QZ.fim(B, 0.7);
  }
});
