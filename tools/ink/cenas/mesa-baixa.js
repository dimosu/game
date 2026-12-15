// Mesinha baixa do lounge (escura) com garrafas, copos e um balde de gelo. Metros.
const QZ = require('./_qz');
module.exports = ({ makeBuilder, makeSculpt, KIT: K }) => ({
  id: 'qz-mesa-baixa', name: 'Mesinha de garrafas', seed: 27,
  build(seed) {
    const P = QZ.pal(['couro', 'vidroVerde', 'vidroMarrom', 'lata', 'vidro']);
    const B = makeBuilder(seed, P.pal);
    const S = K.sculpt(makeSculpt(B));
    const t = P.m('couro'), vv = P.m('vidroVerde'), vm = P.m('vidroMarrom'), la = P.m('lata'), vi = P.m('vidro');
    S.box([0, 0.3, 0], [0.45, 0.03, 0.25], t, { res: 0.014, rd: 0.01 });
    for (const x of [-0.4, 0.4]) S.box([x, 0.14, 0], [0.03, 0.14, 0.2], t, { res: 0.012 });
    const garrafa = (x, z, h, m) => S.lathe([x, 0.33, z], h, (q) => (q < 0.6 ? 0.04 : q < 0.78 ? 0.04 - (q - 0.6) * 0.15 : 0.016), m, { res: 0.008 });
    garrafa(-0.3, 0.02, 0.3, vv); garrafa(-0.2, -0.1, 0.32, vm); garrafa(0.32, 0.06, 0.28, vv);
    S.lathe([0.05, 0.33, 0.0], 0.14, (q) => 0.09 + q * 0.02, la, { res: 0.008 }); // balde de gelo
    for (const [x, z] of [[-0.06, 0.15], [0.18, 0.14]]) S.lathe([x, 0.33, z], 0.08, 0.03, vi, { res: 0.007 });
    QZ.sol(S);
    S.bake();
    return QZ.fim(B, 0.3);
  }
});
