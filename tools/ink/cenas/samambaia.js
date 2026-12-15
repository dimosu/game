// Samambaia em vaso de barro (folhas caindo em arco). Metros.
const QZ = require('./_qz');
module.exports = ({ makeBuilder, makeSculpt, KIT: K }) => ({
  id: 'qz-samambaia', name: 'Samambaia', seed: 19,
  build(seed) {
    const P = QZ.pal(['terra', 'vermelho', 'folha']);
    const B = makeBuilder(seed, P.pal);
    const S = K.sculpt(makeSculpt(B));
    const barro = P.m('vermelho', 0, 3), fo = P.m('folha'), te = P.m('terra');
    S.lathe([0, 0, 0], 0.32, t => 0.12 + t * 0.07, barro, { res: 0.012 });
    S.torus([0, 0.32, 0], 0.19, 0.02, barro, { res: 0.01 });
    S.lathe([0, 0.28, 0], 0.04, 0.17, te, { res: 0.012 });
    const n = 11;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + 0.3, L = 0.45 + ((i * 37) % 10) / 40, pts = [];
      for (let k = 0; k <= 9; k++) {
        const t = k / 9, r = 0.05 + t * L, y = 0.34 + Math.sin(t * Math.PI * 0.85) * 0.28 - t * t * 0.22;
        pts.push([Math.cos(a) * r, y, Math.sin(a) * r * 0.8]);
      }
      S.tube(pts, t => 0.03 * (1 - t) + 0.006, 0, fo, { res: 0.009, bump: [0.008, 40] });
    }
    QZ.sol(S);
    S.bake();
    return QZ.fim(B, 0.35);
  }
});
