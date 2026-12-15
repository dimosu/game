// Mesa de dominó de concreto da pracinha, com as pedras e dois banquinhos. Metros.
const QZ = require('./_qz');
module.exports = ({ makeBuilder, makeSculpt, KIT: K }) => ({
  id: 'qz-mesa-domino', name: 'Mesa de dominó', seed: 37,
  build(seed) {
    const P = QZ.pal(['pedra', 'branco']);
    const B = makeBuilder(seed, P.pal);
    const S = K.sculpt(makeSculpt(B));
    const pe = P.m('pedra'), br = P.m('branco', 1);
    S.box([0, 0.7, 0], [0.42, 0.04, 0.42], pe, { res: 0.014, rd: 0.02, bump: [0.004, 30] });
    S.lathe([0, 0, 0], 0.68, (t) => 0.12 - t * 0.04, pe, { res: 0.012 });
    for (const x of [-0.62, 0.62]) S.lathe([x, 0, 0], 0.42, (t) => 0.13 - t * 0.03, pe, { res: 0.012 });
    const pedras = [[-0.2, 0.05, 0], [-0.1, 0.05, 0], [0, 0.05, 0.3], [0.08, 0.1, 1.57], [0.2, -0.1, 0.2], [-0.25, -0.2, 1.2]];
    for (const [x, z, a] of pedras) S.box([x, 0.75, z], [0.04, 0.008, 0.02], br, { res: 0.005, ax: [[Math.cos(a), 0, Math.sin(a)], [0, 1, 0], [-Math.sin(a), 0, Math.cos(a)]] });
    QZ.sol(S);
    S.bake();
    return QZ.fim(B, 0.4);
  }
});
