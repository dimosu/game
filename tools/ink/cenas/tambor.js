// Tambor de óleo azul, amassado, usado de mesa no beco. Metros.
const QZ = require('./_qz');
module.exports = ({ makeBuilder, makeSculpt, KIT: K }) => ({
  id: 'qz-tambor', name: 'Tambor de óleo', seed: 13,
  build(seed) {
    const cor = QZ.COR || 'azul';
    const P = QZ.pal([cor, 'metal', 'vermelho', 'branco'].filter((v, i, a) => a.indexOf(v) === i));
    const B = makeBuilder(seed, P.pal);
    const S = K.sculpt(makeSculpt(B));
    const az = P.m(cor), met = P.m('metal'), fer = P.m('vermelho', 0, 3), br = P.m('branco');
    S.lathe([0, 0, 0], 0.88, 0.29, az, { res: 0.018, bump: [0.006, 9] });
    for (const y of [0.02, 0.3, 0.58, 0.86]) S.torus([0, y, 0], 0.29, 0.014, met, { res: 0.01 });
    S.box([0.18, 0.5, 0.24], [0.06, 0.09, 0.02], fer, { res: 0.012, rd: 0.02 }); // ferrugem
    if (QZ.COR) { // tambor explosivo do jogo: etiqueta branca com o losango vermelho de inflamável
      S.box([-0.04, 0.46, 0.285], [0.09, 0.09, 0.01], br, { res: 0.01, ax: [[0.7071, 0.7071, 0], [-0.7071, 0.7071, 0], [0, 0, 1]] });
      S.box([-0.04, 0.46, 0.293], [0.045, 0.045, 0.01], fer, { res: 0.008, ax: [[0.7071, 0.7071, 0], [-0.7071, 0.7071, 0], [0, 0, 1]] });
    }
    QZ.sol(S);
    S.bake();
    return QZ.fim(B, 0.45);
  }
});
