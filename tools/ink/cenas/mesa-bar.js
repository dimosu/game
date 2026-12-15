// Mesa de plástico de bar com cerveja (garrafa marrom) e copo americano. Metros.
const QZ = require('./_qz');
module.exports = ({ makeBuilder, makeSculpt, KIT: K }) => ({
  id: 'qz-mesa-bar', name: 'Mesa de bar', seed: 23,
  build(seed) {
    const cor = QZ.COR || 'branco';
    const P = QZ.pal([cor, 'vidroMarrom', 'amarelo', 'lata'].filter((v, i, a) => a.indexOf(v) === i));
    const B = makeBuilder(seed, P.pal);
    const S = K.sculpt(makeSculpt(B));
    const m = P.m(cor), vm = P.m('vidroMarrom'), am = P.m('amarelo', 1), la = P.m('lata');
    S.box([0, 0.7, 0], [0.36, 0.022, 0.36], m, { res: 0.012, rd: 0.02 });
    for (const x of [-0.3, 0.3]) for (const z of [-0.3, 0.3]) S.tube([[x, 0.69, z], [x * 1.1, 0, z * 1.1]], 0.024, 0.02, m, { res: 0.01 });
    S.lathe([-0.08, 0.72, 0.05], 0.3, (t) => (t < 0.6 ? 0.04 : t < 0.78 ? 0.04 - (t - 0.6) * 0.15 : 0.016), vm, { res: 0.008 }); // garrafa
    S.lathe([0.12, 0.72, 0.08], 0.1, (t) => 0.03 + t * 0.008, am, { res: 0.008 });                                                 // copo com cerveja
    S.lathe([0.16, 0.72, -0.14], 0.12, 0.033, la, { res: 0.008 });                                                                // latinha
    QZ.sol(S);
    S.bake();
    return QZ.fim(B, 0.45);
  }
});
