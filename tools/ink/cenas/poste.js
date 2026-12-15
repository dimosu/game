// Poste de concreto de rua (~4,6 m) com braço e luminária. A luz acesa de noite é do jogo. Metros.
const QZ = require('./_qz');
module.exports = ({ makeBuilder, makeSculpt, KIT: K }) => ({
  id: 'qz-poste', name: 'Poste de rua', seed: 73,
  build(seed) {
    const P = QZ.pal(['pedra', 'metal', 'luz']);
    const B = makeBuilder(seed, P.pal);
    const S = K.sculpt(makeSculpt(B));
    const pd = P.m('pedra', 0, 4), met = P.m('metal'), luz = P.m('luz', 0, 2);
    S.lathe([0, 0, 0], 4.5, (t) => 0.11 - t * 0.05, pd, { res: 0.02 });                  // poste afunilado
    S.box([0, 0.06, 0], [0.16, 0.06, 0.16], pd, { res: 0.02 });                            // base
    for (const y of [3.7, 4.05]) S.box([0, y, 0.0], [0.08, 0.02, 0.36], met, { res: 0.01 }); // cruzetas dos fios
    for (const y of [3.7, 4.05]) for (const z of [-0.3, 0.3]) S.ball([0, y + 0.04, z], 0.025, P.m('pedra', 3), { res: 0.006 });
    S.tube([[0, 4.25, 0], [0.45, 4.5, 0], [0.85, 4.45, 0]], 0.025, 0.02, met, { res: 0.01 }); // braço
    S.box([0.9, 4.42, 0], [0.16, 0.04, 0.07], met, { res: 0.01, rd: 0.02 });             // cabeça
    S.box([0.9, 4.375, 0], [0.12, 0.012, 0.05], luz, { res: 0.008 });                    // lente
    S.box([0, 2.2, 0.11], [0.06, 0.12, 0.02], met, { res: 0.008 });                       // plaquinha
    QZ.sol(S);
    S.bake();
    return QZ.fim(B, 2.2);
  }
});
