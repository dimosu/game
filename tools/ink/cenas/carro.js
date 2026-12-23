// Carro velho de rua (hatch quadradão genérico, sem marca), cor pela variante. Metros (3,6 x 1,4).
const QZ = require('./_qz');
module.exports = ({ makeBuilder, makeSculpt, KIT: K }) => ({
  id: 'qz-carro', name: 'Carro velho', seed: 39,
  build(seed) {
    const cor = QZ.COR || 'azul';
    const P = QZ.pal([cor, 'vidro', 'couro', 'metal', 'amarelo', 'vermelho'].filter((v, i, a) => a.indexOf(v) === i));
    const B = makeBuilder(seed, P.pal);
    const S = K.sculpt(makeSculpt(B));
    const c = P.m(cor), vi = P.m('vidro'), pn = P.m('couro'), met = P.m('metal'), fa = P.m('amarelo', 2), la = P.m('vermelho', 2);
    const G = S.grp(0.04);
    S.box([0, 0.55, 0], [1.8, 0.28, 0.78], c, Object.assign({ res: 0.03, rd: 0.12 }, G));      // corpo
    S.box([-0.25, 1.05, 0], [1.05, 0.26, 0.72], c, Object.assign({ res: 0.03, rd: 0.12 }, G)); // cabine
    S.box([-0.25, 1.06, 0.73], [0.95, 0.19, 0.02], vi, { res: 0.02 });                          // vidros laterais
    S.box([0.82, 1.04, 0], [0.02, 0.18, 0.62], vi, { res: 0.02, ax: [[0.85, 0.53, 0], [-0.53, 0.85, 0], [0, 0, 1]] }); // para-brisa
    S.box([-0.25, 1.06, 0.74], [0.02, 0.19, 0.02], c, { res: 0.015 });                          // coluna do meio
    for (const x of [-1.15, 1.15]) for (const z of [-0.72, 0.72]) S.torus([x, 0.3, z], 0.22, 0.1, pn, { res: 0.015, ax: QZ.EM_PE });
    for (const x of [-1.15, 1.15]) S.ball([x, 0.3, 0.8], [0.12, 0.12, 0.03], met, { res: 0.012 });
    S.box([1.81, 0.62, 0.5], [0.02, 0.07, 0.13], fa, { res: 0.012 });                           // farol
    S.box([-1.81, 0.62, 0.55], [0.02, 0.07, 0.1], la, { res: 0.012 });                          // lanterna
    S.box([1.85, 0.36, 0], [0.04, 0.05, 0.78], met, { res: 0.015 });                             // para-choques
    S.box([-1.85, 0.36, 0], [0.04, 0.05, 0.78], met, { res: 0.015 });
    QZ.sol(S);
    S.bake();
    return QZ.fim(B, 0.7);
  }
});
