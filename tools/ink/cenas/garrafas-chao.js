// Garrafas vazias largadas no chão (duas deitadas, uma em pé, cacos). Metros.
const QZ = require('./_qz');
module.exports = ({ makeBuilder, makeSculpt, KIT: K }) => ({
  id: 'qz-garrafas-chao', name: 'Garrafas vazias', seed: 47,
  build(seed) {
    const P = QZ.pal(['vidroVerde', 'vidroMarrom', 'branco']);
    const B = makeBuilder(seed, P.pal);
    const S = K.sculpt(makeSculpt(B));
    const vv = P.m('vidroVerde'), vm = P.m('vidroMarrom'), br = P.m('branco');
    const deit = (x, z, a, m) => {
      const c = Math.cos(a), s = Math.sin(a);
      S.lathe([x, 0.035, z], 0.3, t => (t < 0.62 ? 0.035 : 0.016), m, { res: 0.008, ax: [[0, 1, 0], [-c, 0, -s], [s, 0, -c]] });
    };
    deit(-0.2, 0.05, 0.2, vm);
    deit(0.12, -0.05, -0.5, vv);
    S.lathe([0.32, 0, 0.08], 0.3, t => (t < 0.62 ? 0.035 : 0.016), vm, { res: 0.008 });
    S.box([0.3, 0.29, 0.08], [0.018, 0.008, 0.018], br, { res: 0.006 }); // rótulo/tampa
    for (const [x, z] of [[-0.4, 0.1], [-0.33, -0.06], [0.0, 0.12]]) S.box([x, 0.006, z], [0.02, 0.006, 0.015], vv, { res: 0.005 }); // cacos
    QZ.sol(S);
    S.bake();
    return QZ.fim(B, 0.12);
  }
});
