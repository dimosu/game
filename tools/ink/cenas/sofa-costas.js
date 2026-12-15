// Sofá visto de costas (primeiro plano). Sofá de veludo vinho do lounge, gasto (fita prata num remendo). Metros.
const QZ = require('./_qz');
module.exports = ({ makeBuilder, makeSculpt, KIT: K }) => ({
  id: 'qz-sofa-costas', name: 'Sofá do lounge de costas (primeiro plano)', seed: 5,
  build(seed) {
    const cor = QZ.COR || 'vinho', P = QZ.pal([cor, 'madeira', 'lata']);
    const B = makeBuilder(seed, P.pal);
    const S = K.sculpt(makeSculpt(B));
    const v = P.m(cor), mad = P.m('madeira'), fita = P.m('lata', 1);
    const G = S.grp(0.04);
    S.box([0, 0.3, 0], [0.95, 0.12, 0.38], v, Object.assign({ res: 0.025, rd: 0.06 }, G));            // base
    S.box([0, 0.56, -0.3], [0.95, 0.24, 0.1], v, Object.assign({ res: 0.025, rd: 0.08 }, G));          // encosto
    for (const s of [-1, 1]) S.box([s * 0.88, 0.45, 0], [0.1, 0.17, 0.4], v, Object.assign({ res: 0.022, rd: 0.07 }, G)); // braços
    for (const s of [-1, 1]) S.box([s * 0.4, 0.47, 0.04], [0.38, 0.07, 0.3], v, { res: 0.02, rd: 0.06 }); // almofadas do assento
    for (const s of [-1, 1]) S.box([s * 0.4, 0.62, -0.2], [0.36, 0.14, 0.06], v, { res: 0.02, rd: 0.06 }); // almofadas do encosto
    for (const s of [-1, 1]) for (const z of [-0.3, 0.3]) S.box([s * 0.85, 0.09, z], [0.04, 0.09, 0.04], mad, { res: 0.015 }); // pés
    S.box([0.5, 0.56, 0.33], [0.1, 0.06, 0.01], fita, { res: 0.012 });                               // remendo de fita
    QZ.sol(S, Math.PI - 0.32);
    S.bake();
    return QZ.fim(B, 0.5, null, Math.PI - 0.32);
  }
});
