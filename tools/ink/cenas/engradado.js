// Dois engradados de cerveja empilhados (plástico amarelo) com garrafas marrons. Metros.
const QZ = require('./_qz');
module.exports = ({ makeBuilder, makeSculpt, KIT: K }) => ({
  id: 'qz-engradado', name: 'Engradados de cerveja', seed: 9,
  build(seed) {
    const P = QZ.pal(['amarelo', 'vidroMarrom', 'vermelho']);
    const B = makeBuilder(seed, P.pal);
    const S = K.sculpt(makeSculpt(B));
    const am = P.m('amarelo'), vm = P.m('vidroMarrom'), vr = P.m('vermelho', 1, 4);
    const caixa = (x, y, m) => {
      S.box([x, y + 0.15, 0], [0.24, 0.15, 0.18], m, { res: 0.015, rd: 0.015 });
      S.box([x, y + 0.2, 0.185], [0.08, 0.025, 0.02], m, { res: 0.01, neg: 1 }); // alça vazada
      S.box([x, y + 0.2, -0.185], [0.08, 0.025, 0.02], m, { res: 0.01, neg: 1 });
      for (const sx of [-0.12, 0, 0.12]) S.box([x + sx, y + 0.06, 0.185], [0.035, 0.04, 0.01], m, { res: 0.01, neg: 1 }); // furos
    };
    caixa(0, 0, am); caixa(0.03, 0.3, vr);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++)
      S.lathe([0.03 - 0.18 + i * 0.12, 0.6, -0.12 + j * 0.12], 0.12, t => (t < 0.4 ? 0.035 : 0.018), vm, { res: 0.01 }); // gargalos
    QZ.sol(S);
    S.bake();
    return QZ.fim(B, 0.4);
  }
});
