// Pneu velho caído (um deitado e um em pé encostado). Metros.
const QZ = require('./_qz');
module.exports = ({ makeBuilder, makeSculpt, KIT: K }) => ({
  id: 'qz-pneu', name: 'Pneus velhos', seed: 53,
  build(seed) {
    const P = QZ.pal(['couro', 'metal']);
    const B = makeBuilder(seed, P.pal);
    const S = K.sculpt(makeSculpt(B));
    const pn = P.m('couro'), met = P.m('metal');
    S.torus([0, 0.1, 0], 0.24, 0.1, pn, { res: 0.012 });
    S.torus([0.36, 0.33, -0.05], 0.24, 0.09, pn, { res: 0.012, ax: QZ.EM_PE });
    S.ball([0.36, 0.33, -0.05], [0.12, 0.12, 0.05], met, { res: 0.01 });
    QZ.sol(S);
    S.bake();
    return QZ.fim(B, 0.25);
  }
});
