// Folha de portão de ferro de correr (grade com chapa embaixo e cadeado). Metros (1,3 x 2,7).
const QZ = require('./_qz');
module.exports = ({ makeBuilder, makeSculpt, KIT: K }) => ({
  id: 'qz-portao', name: 'Portão de ferro', seed: 67,
  build(seed) {
    const P = QZ.pal(['metal', 'ferrugem', 'amarelo']);
    const B = makeBuilder(seed, P.pal);
    const S = K.sculpt(makeSculpt(B));
    const fe = P.m('metal'), fu = P.m('ferrugem', 1), am = P.m('amarelo', 1);
    for (const y of [0.04, 0.95, 2.66]) S.box([0, y, 0], [0.65, 0.04, 0.03], fe, { res: 0.012 });  // travessas
    for (let i = 0; i <= 10; i++) S.box([-0.62 + i * 0.124, 1.35, 0], [0.016, 1.33, 0.016], fe, { res: 0.008 }); // grade
    for (let i = 0; i <= 10; i++) S.box([-0.62 + i * 0.124, 2.74, 0], [0.012, 0.05, 0.012], fe, { res: 0.006 }); // pontas
    S.box([0, 0.5, 0.005], [0.63, 0.42, 0.012], fe, { res: 0.012 });                 // chapa de baixo
    S.box([0.55, 1.0, 0.05], [0.05, 0.06, 0.02], am, { res: 0.006 });                // cadeado
    S.torus([0.55, 1.08, 0.05], 0.03, 0.008, fe, { res: 0.005, ax: QZ.EM_PE });
    QZ.sol(S);
    S.bake();
    return QZ.fim(B, 1.37);
  }
});
