// Carrinho de mão de obra (caçamba verde, roda, cabos de madeira). Metros.
const QZ = require('./_qz');
module.exports = ({ makeBuilder, makeSculpt, KIT: K }) => ({
  id: 'qz-carrinho', name: 'Carrinho de mão', seed: 35,
  build(seed) {
    const P = QZ.pal(['verde', 'metal', 'madeira', 'couro', 'terra']);
    const B = makeBuilder(seed, P.pal);
    const S = K.sculpt(makeSculpt(B));
    const v = P.m('verde'), met = P.m('metal'), mad = P.m('madeira'), pn = P.m('couro'), te = P.m('terra');
    S.box([0.05, 0.45, 0], [0.36, 0.14, 0.26], v, { res: 0.012, rd: 0.05 });
    S.box([0.05, 0.52, 0], [0.33, 0.12, 0.23], v, { res: 0.012, rd: 0.04, neg: 1 });
    S.box([0.05, 0.5, 0], [0.3, 0.04, 0.2], te, { res: 0.012, rd: 0.03 }); // areia dentro
    S.torus([0.5, 0.18, 0], 0.13, 0.05, pn, { res: 0.008, ax: QZ.DEITADO_X.length ? [[1, 0, 0], [0, 0, 1], [0, 1, 0]] : null });
    for (const z of [-0.2, 0.2]) {
      S.tube([[0.5, 0.18, z * 0.5], [-0.75, 0.55, z]], 0.02, 0.02, mad, { res: 0.008 });
      S.tube([[-0.1, 0.32, z], [-0.15, 0, z]], 0.015, 0.015, met, { res: 0.007 });
    }
    QZ.sol(S);
    S.bake();
    return QZ.fim(B, 0.3);
  }
});
