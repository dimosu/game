// Sacos de lixo pretos amontoados, com uma lata amassada. Apocalipse: lixo não é recolhido. Metros.
const QZ = require('./_qz');
module.exports = ({ makeBuilder, makeSculpt, KIT: K }) => ({
  id: 'qz-saco-lixo', name: 'Sacos de lixo', seed: 43,
  build(seed) {
    const P = QZ.pal(['couro', 'vermelho']);
    const B = makeBuilder(seed, P.pal);
    const S = K.sculpt(makeSculpt(B));
    const pt = P.m('couro'), vr = P.m('vermelho');
    const G = S.grp(0.05);
    S.ball([-0.14, 0.2, 0], [0.26, 0.2, 0.22], pt, Object.assign({ res: 0.015 }, G));
    S.ball([0.2, 0.16, 0.05], [0.2, 0.16, 0.19], pt, Object.assign({ res: 0.015 }, G));
    S.ball([0.02, 0.38, -0.04], [0.18, 0.14, 0.17], pt, Object.assign({ res: 0.015 }, G));
    S.tube([[-0.14, 0.38, 0], [-0.12, 0.46, 0]], 0.03, 0.015, pt, { res: 0.008 }); // nó
    S.lathe([0.42, 0, 0.12], 0.11, 0.032, vr, { res: 0.008, ax: [[0, 1, 0], [-1, 0, 0], [0, 0, 1]] }); // lata deitada
    QZ.sol(S);
    S.bake();
    return QZ.fim(B, 0.2);
  }
});
