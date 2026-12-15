// Mesa de sinuca de bar: feltro verde, borda de madeira, caçapas, bolas e taco. Metros (1,8 x 0,9).
const QZ = require('./_qz');
module.exports = ({ makeBuilder, makeSculpt, KIT: K }) => ({
  id: 'qz-sinuca', name: 'Mesa de sinuca', seed: 25,
  build(seed) {
    const P = QZ.pal(['feltro', 'madeira', 'branco', 'vermelho', 'amarelo', 'azul']);
    const B = makeBuilder(seed, P.pal);
    const S = K.sculpt(makeSculpt(B));
    const f = P.m('feltro'), mad = P.m('madeira'), br = P.m('branco'), vr = P.m('vermelho'), am = P.m('amarelo'), az = P.m('azul');
    S.box([0, 0.6, 0], [1.25, 0.13, 0.6], mad, { res: 0.018, rd: 0.03 });                 // caixa
    S.box([0, 0.72, 0], [1.15, 0.03, 0.51], f, { res: 0.015 });                            // feltro
    S.box([0, 0.75, 0], [1.13, 0.03, 0.49], f, { res: 0.015, neg: 1 });                     // rebaixo do feltro
    for (const x of [-1.18, 0, 1.18]) for (const z of [-0.54, 0.54]) S.ball([x, 0.74, z], 0.045, P.m('tinta' in {} ? 'feltro' : 'feltro', 0, 1), { res: 0.01, neg: 1 });
    for (const x of [-1.08, 1.08]) for (const z of [-0.45, 0.45]) S.box([x, 0.24, z], [0.09, 0.24, 0.09], mad, { res: 0.015 }); // pés
    const bolas = [[0.45, 0.05, br], [-0.3, -0.12, vr], [-0.37, 0.08, am], [-0.45, -0.06, az], [0.15, 0.24, vr]];
    for (const [x, z, m] of bolas) S.ball([x, 0.765, z], 0.032, m, { res: 0.006 });
    S.tube([[0.55, 0.78, 0.25], [-0.7, 0.8, 0.36]], 0.012, 0.008, mad, { res: 0.006 }); // taco
    QZ.sol(S);
    S.bake();
    return QZ.fim(B, 0.45);
  }
});
