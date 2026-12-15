// Porta de aço de enrolar (comércio), lâminas onduladas, barra de baixo com puxador. Metros (0,9 x 2,5).
const QZ = require('./_qz');
module.exports = ({ makeBuilder, makeSculpt, KIT: K }) => ({
  id: 'qz-porta-aco', name: 'Porta de aço', seed: 71,
  build(seed) {
    const P = QZ.pal(['lata', 'ferrugem', 'amarelo']);
    const B = makeBuilder(seed, P.pal);
    const S = K.sculpt(makeSculpt(B));
    const la = P.m('lata'), fu = P.m('ferrugem', 1), am = P.m('amarelo', 1);
    for (let i = 0; i < 25; i++) S.box([0, 0.12 + i * 0.096, 0.012], [0.44, 0.04, 0.012], la, { res: 0.008, rd: 0.01 }); // lâminas
    S.box([0, 0.05, 0.02], [0.45, 0.05, 0.02], la, { res: 0.01 });                   // barra de baixo
    S.box([0, 0.14, 0.045], [0.06, 0.02, 0.012], am, { res: 0.006 });                // puxador
    QZ.sol(S);
    S.bake();
    return QZ.fim(B, 1.25);
  }
});
