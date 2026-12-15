// Luminária pendente (cúpula de metal e lâmpada acesa). O fio é desenhado no jogo. Metros.
const QZ = require('./_qz');
module.exports = ({ makeBuilder, makeSculpt, KIT: K }) => ({
  id: 'qz-luminaria', name: 'Luminária pendente', seed: 29,
  build(seed) {
    const P = QZ.pal(['metal', 'luz']);
    const B = makeBuilder(seed, P.pal);
    const S = K.sculpt(makeSculpt(B));
    const met = P.m('metal'), luz = P.m('luz', 1);
    S.lathe([0, 0.0, 0], 0.12, (t) => 0.16 - t * 0.12, met, { res: 0.008 });     // cúpula
    S.lathe([0, 0.0, 0], 0.1, (t) => 0.145 - t * 0.12, met, { res: 0.008, neg: 1 });
    S.ball([0, -0.01, 0], 0.06, luz, { res: 0.006 });                            // lâmpada
    S.lathe([0, 0.12, 0], 0.04, 0.02, met, { res: 0.006 });                       // soquete
    QZ.sol(S);
    S.bake();
    return QZ.fim(B, 0.05);
  }
});
