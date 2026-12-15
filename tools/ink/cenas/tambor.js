// Tambor de óleo azul, amassado, usado de mesa no beco. Metros.
const QZ = require('./_qz');
module.exports = ({ makeBuilder, makeSculpt, KIT: K }) => ({
  id: 'qz-tambor', name: 'Tambor de óleo', seed: 13,
  build(seed) {
    const P = QZ.pal(['azul', 'metal', 'vermelho']);
    const B = makeBuilder(seed, P.pal);
    const S = K.sculpt(makeSculpt(B));
    const az = P.m('azul'), met = P.m('metal'), fer = P.m('vermelho', 0, 3);
    S.lathe([0, 0, 0], 0.88, 0.29, az, { res: 0.018, bump: [0.006, 9] });
    for (const y of [0.02, 0.3, 0.58, 0.86]) S.torus([0, y, 0], 0.29, 0.014, met, { res: 0.01 });
    S.box([0.18, 0.5, 0.24], [0.06, 0.09, 0.02], fer, { res: 0.012, rd: 0.02 }); // ferrugem
    QZ.sol(S);
    S.bake();
    return QZ.fim(B, 0.45);
  }
});
