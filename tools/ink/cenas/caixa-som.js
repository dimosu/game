// Caixa de som do paredão (madeira preta, dois falantes e corneta). Metros.
const QZ = require('./_qz');
module.exports = ({ makeBuilder, makeSculpt, KIT: K }) => ({
  id: 'qz-caixa-som', name: 'Caixa de som', seed: 31,
  build(seed) {
    const P = QZ.pal(['couro', 'metal', 'neon']);
    const B = makeBuilder(seed, P.pal);
    const S = K.sculpt(makeSculpt(B));
    const cx = P.m('couro'), met = P.m('metal'), ne = P.m('neon');
    S.box([0, 0.38, 0], [0.32, 0.38, 0.24], cx, { res: 0.014, rd: 0.015 });
    for (const [y, r] of [[0.22, 0.17], [0.56, 0.11]]) {
      S.torus([0, y, 0.24], r, 0.018, met, { res: 0.008, ax: QZ.EM_PE });
      S.ball([0, y, 0.2], [r * 0.9, r * 0.9, 0.05], cx, { res: 0.008 });
      S.ball([0, y, 0.23], 0.03, met, { res: 0.006 });
    }
    S.box([0, 0.71, 0.24], [0.12, 0.025, 0.01], ne, { res: 0.006 }); // led
    QZ.sol(S);
    S.bake();
    return QZ.fim(B, 0.4);
  }
});
