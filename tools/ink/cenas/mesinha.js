// Mesinha de centro do lounge com garrafas, copo e cinzeiro. Metros.
const QZ = require('./_qz');
module.exports = ({ makeBuilder, makeSculpt, KIT: K }) => ({
  id: 'qz-mesinha', name: 'Mesinha com garrafas', seed: 7,
  build(seed) {
    const P = QZ.pal(['madeira', 'metal', 'vidroVerde', 'vidroMarrom', 'branco']);
    const B = makeBuilder(seed, P.pal);
    const S = K.sculpt(makeSculpt(B));
    const mad = P.m('madeira'), met = P.m('metal'), vv = P.m('vidroVerde'), vm = P.m('vidroMarrom'), br = P.m('branco');
    S.box([0, 0.4, 0], [0.5, 0.03, 0.28], mad, { res: 0.018, rd: 0.01 });
    for (const x of [-0.44, 0.44]) for (const z of [-0.22, 0.22]) S.tube([[x, 0, z], [x, 0.38, z]], 0.022, 0.022, met, { res: 0.012 });
    S.box([0, 0.12, 0], [0.44, 0.01, 0.22], mad, { res: 0.02 }); // prateleira de baixo
    const garrafa = (x, z, h, m) => {
      S.lathe([x, 0.43, z], h, t => (t < 0.62 ? 0.045 : t < 0.78 ? 0.045 - (t - 0.62) * 0.17 : 0.018), m, { res: 0.01 });
    };
    garrafa(-0.3, 0.05, 0.3, vv); garrafa(-0.18, -0.08, 0.34, vm); garrafa(0.28, -0.1, 0.28, vv);
    S.lathe([0.05, 0.43, 0.1], 0.1, t => 0.035 + t * 0.01, br, { res: 0.01 });          // copo americano
    S.lathe([0.25, 0.43, 0.12], 0.03, 0.07, met, { res: 0.01 });                        // cinzeiro
    QZ.sol(S);
    S.bake();
    return QZ.fim(B, 0.35);
  }
});
