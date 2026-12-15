// Folha de porta de madeira de 4 almofadas, gasta, maçaneta de latão (cor pela variante QZ_COR). Metros (0,8 x 2,5),
// de frente e sem batente: o jogo desenha o batente e gira a folha quando a porta é comprada.
const QZ = require('./_qz');
module.exports = ({ makeBuilder, makeSculpt, KIT: K }) => ({
  id: 'qz-porta', name: 'Porta de madeira', seed: 61,
  build(seed) {
    const cor = QZ.COR || 'madeira';
    const P = QZ.pal([cor, 'amarelo', 'metal'].filter((v, i, a) => a.indexOf(v) === i));
    const B = makeBuilder(seed, P.pal);
    const S = K.sculpt(makeSculpt(B));
    const m = P.m(cor), la = P.m('amarelo', 1), met = P.m('metal');
    S.box([0, 1.25, 0], [0.4, 1.25, 0.025], m, { res: 0.012 });                       // folha
    for (const y of [0.55, 1.15, 1.75]) S.box([0, y + 0.25, 0.028], [0.32, 0.012, 0.01], m, { res: 0.01 }); // travessas
    for (const [y, h] of [[0.42, 0.28], [1.02, 0.25], [1.62, 0.25], [2.2, 0.2]]) for (const x of [-0.17, 0.17])
      S.box([x, y + 0.03, 0.02], [0.12, h * 0.5, 0.012], m, { res: 0.01, neg: 1 });  // almofadas rebaixadas
    S.box([0.3, 1.1, 0.045], [0.035, 0.07, 0.01], met, { res: 0.006 });              // espelho da fechadura
    S.ball([0.3, 1.12, 0.07], 0.028, la, { res: 0.006 });                            // maçaneta
    S.box([0, 0.05, 0.03], [0.4, 0.05, 0.01], met, { res: 0.01 });                   // chapa de baixo (chutada)
    QZ.sol(S);
    S.bake();
    return QZ.fim(B, 1.25);
  }
});
