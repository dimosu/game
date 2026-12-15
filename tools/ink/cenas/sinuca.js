// Mesa de sinuca de bar: feltro verde, borda de madeira, caçapas, bolas e taco. Metros (1,8 x 0,9).
const QZ = require('./_qz');
module.exports = ({ makeBuilder, makeSculpt, KIT: K }) => ({
  id: 'qz-sinuca', name: 'Mesa de sinuca', seed: 25,
  build(seed) {
    const P = QZ.pal(['feltro', 'madeira', 'branco', 'vermelho', 'amarelo', 'azul']);
    const B = makeBuilder(seed, P.pal);
    const S = K.sculpt(makeSculpt(B));
    const f = P.m('feltro'), mad = P.m('madeira'), br = P.m('branco'), vr = P.m('vermelho'), am = P.m('amarelo'), az = P.m('azul');
    S.box([0, 0.55, 0], [0.9, 0.12, 0.45], mad, { res: 0.018, rd: 0.03 });                 // caixa
    S.box([0, 0.66, 0], [0.82, 0.03, 0.37], f, { res: 0.015 });                            // feltro
    S.box([0, 0.69, 0], [0.8, 0.03, 0.35], f, { res: 0.015, neg: 1 });                     // rebaixo do feltro
    for (const x of [-0.84, 0, 0.84]) for (const z of [-0.39, 0.39]) S.ball([x, 0.68, z], 0.045, P.m('tinta' in {} ? 'feltro' : 'feltro', 0, 1), { res: 0.01, neg: 1 });
    for (const x of [-0.78, 0.78]) for (const z of [-0.33, 0.33]) S.box([x, 0.22, z], [0.07, 0.22, 0.07], mad, { res: 0.015 }); // pés
    const bolas = [[0.3, 0.05, br], [-0.2, -0.1, vr], [-0.26, 0.06, am], [-0.32, -0.05, az], [0.1, 0.18, vr]];
    for (const [x, z, m] of bolas) S.ball([x, 0.705, z], 0.03, m, { res: 0.006 });
    S.tube([[0.4, 0.72, 0.2], [-0.5, 0.74, 0.28]], 0.012, 0.008, mad, { res: 0.006 }); // taco
    QZ.sol(S);
    S.bake();
    return QZ.fim(B, 0.45);
  }
});
