// Botijão de gás azul (13 kg) com válvula e alça. Metros.
const QZ = require('./_qz');
module.exports = ({ makeBuilder, makeSculpt, KIT: K }) => ({
  id: 'qz-botijao', name: 'Botijão de gás', seed: 33,
  build(seed) {
    const P = QZ.pal(['azul', 'metal']);
    const B = makeBuilder(seed, P.pal);
    const S = K.sculpt(makeSculpt(B));
    const az = P.m('azul'), met = P.m('metal');
    S.lathe([0, 0.03, 0], 0.48, (t) => 0.155 + Math.sin(Math.min(1, t * 1.25) * Math.PI) * 0.03 - (t > 0.82 ? (t - 0.82) * 0.5 : 0), az, { res: 0.01 });
    S.lathe([0, 0, 0], 0.05, 0.15, az, { res: 0.01 });                     // base
    S.torus([0, 0.56, 0], 0.08, 0.014, az, { res: 0.007, ax: QZ.EM_PE });  // alça
    S.lathe([0, 0.5, 0], 0.06, 0.025, met, { res: 0.006 });                // válvula
    QZ.sol(S);
    S.bake();
    return QZ.fim(B, 0.3);
  }
});
