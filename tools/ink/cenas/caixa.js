// Um engradado de bebida sozinho (plástico, cor pela variante QZ_COR) com gargalos, para pilhas do bar e do estoque. Metros.
const QZ = require('./_qz');
module.exports = ({ makeBuilder, makeSculpt, KIT: K }) => ({
  id: 'qz-caixa', name: 'Engradado de bebida', seed: 41,
  build(seed) {
    const cor = QZ.COR || 'amarelo';
    const P = QZ.pal([cor, 'vidroMarrom', 'vidroVerde'].filter((v, i, a) => a.indexOf(v) === i));
    const B = makeBuilder(seed, P.pal);
    const S = K.sculpt(makeSculpt(B));
    const c = P.m(cor), vm = P.m('vidroMarrom'), vv = P.m('vidroVerde');
    S.box([0, 0.15, 0], [0.24, 0.15, 0.18], c, { res: 0.015, rd: 0.015 });
    S.box([0, 0.21, 0.185], [0.08, 0.025, 0.02], c, { res: 0.01, neg: 1 });
    for (const sx of [-0.12, 0, 0.12]) S.box([sx, 0.07, 0.185], [0.035, 0.04, 0.01], c, { res: 0.01, neg: 1 });
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++)
      S.lathe([-0.18 + i * 0.12, 0.3, -0.12 + j * 0.12], 0.1, t => (t < 0.4 ? 0.035 : 0.017), (i + j) % 3 ? vm : vv, { res: 0.01 });
    QZ.sol(S);
    S.bake();
    return QZ.fim(B, 0.2);
  }
});
