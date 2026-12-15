// Espada-de-são-jorge numa lata de tinta reaproveitada (vaso de quebrada). Metros.
const QZ = require('./_qz');
module.exports = ({ makeBuilder, makeSculpt, KIT: K }) => ({
  id: 'qz-planta', name: 'Espada-de-são-jorge na lata', seed: 11,
  build(seed) {
    const P = QZ.pal(['lata', 'folha', 'terra', 'amarelo']);
    const B = makeBuilder(seed, P.pal);
    const S = K.sculpt(makeSculpt(B));
    const lata = P.m('lata'), fo = P.m('folha'), te = P.m('terra'), am = P.m('amarelo', 2);
    S.lathe([0, 0, 0], 0.3, 0.15, lata, { res: 0.012 });
    S.torus([0, 0.3, 0], 0.15, 0.012, lata, { res: 0.008 });
    S.lathe([0, 0.12, 0.0], 0.06, 0.155, am, { res: 0.01 });  // rótulo amarelo
    S.lathe([0, 0.25, 0], 0.04, 0.14, te, { res: 0.012 });
    const folhas = [[-0.07, 0.02, 0.72, -0.12], [0.0, 0.05, 0.9, 0.02], [0.06, -0.03, 0.78, 0.14], [-0.02, -0.06, 0.6, -0.04], [0.09, 0.05, 0.55, 0.22], [-0.1, -0.02, 0.5, -0.25]];
    for (const [x, z, h, inc] of folhas) {
      const pts = [];
      for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push([x + inc * h * t * t, 0.28 + h * t, z]); }
      S.tube(pts, t => 0.035 * Math.sin(Math.PI * Math.min(1, 0.15 + t)) + 0.004, 0, fo, { res: 0.01 });
    }
    QZ.sol(S);
    S.bake();
    return QZ.fim(B, 0.55);
  }
});
