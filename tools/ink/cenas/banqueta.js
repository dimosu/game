// Banqueta de bar alta (assento de couro, pés de metal). Metros.
const QZ = require('./_qz');
module.exports = ({ makeBuilder, makeSculpt, KIT: K }) => ({
  id: 'qz-banqueta', name: 'Banqueta de bar', seed: 17,
  build(seed) {
    const P = QZ.pal(['couro', 'metal']);
    const B = makeBuilder(seed, P.pal);
    const S = K.sculpt(makeSculpt(B));
    const co = P.m('couro'), met = P.m('metal');
    S.lathe([0, 0.68, 0], 0.08, t => 0.19 - t * 0.02, co, { res: 0.012 });
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; S.tube([[Math.cos(a) * 0.08, 0.68, Math.sin(a) * 0.08], [Math.cos(a) * 0.17, 0, Math.sin(a) * 0.17]], 0.014, 0.014, met, { res: 0.01 }); }
    S.torus([0, 0.25, 0], 0.13, 0.01, met, { res: 0.01 });
    QZ.sol(S);
    S.bake();
    return QZ.fim(B, 0.4);
  }
});
