// Cadeira de plástico de bar (a clássica empilhável), cor pela variante (QZ_COR). Metros.
const QZ = require('./_qz');
module.exports = ({ makeBuilder, makeSculpt, KIT: K }) => ({
  id: 'qz-cadeira', name: 'Cadeira de plástico', seed: 21,
  build(seed) {
    const cor = QZ.COR || 'vermelho';
    const P = QZ.pal([cor]);
    const B = makeBuilder(seed, P.pal);
    const S = K.sculpt(makeSculpt(B));
    const m = P.m(cor), G = S.grp(0.02);
    S.box([0, 0.44, 0.02], [0.22, 0.025, 0.21], m, Object.assign({ res: 0.01, rd: 0.02 }, G));           // assento
    S.box([0, 0.66, -0.2], [0.21, 0.2, 0.02], m, Object.assign({ res: 0.01, rd: 0.02 }, G));             // encosto
    S.box([0, 0.72, -0.19], [0.14, 0.05, 0.03], m, { res: 0.008, neg: 1 });                               // vão do encosto
    for (const x of [-0.19, 0.19]) for (const z of [-0.18, 0.2]) S.tube([[x, 0.43, z], [x * 1.12, 0, z * 1.12]], 0.022, 0.018, m, Object.assign({ res: 0.008 }, G));
    QZ.sol(S);
    S.bake();
    return QZ.fim(B, 0.42);
  }
});
