// Galão de gasolina vermelho, 20 L (prop chutável e explosivo). Medidas em metros.
const QZ = require('./_qz');
module.exports = ({ makeBuilder, makeSculpt, KIT: K }) => ({
  id: 'qz-galao', name: 'Galão de gasolina', seed: 3,
  build(seed) {
    const P = QZ.pal(['vermelho', 'metal', 'amarelo']);
    const B = makeBuilder(seed, P.pal);
    const S = K.sculpt(makeSculpt(B));
    const red = P.m('vermelho'), met = P.m('metal'), yel = P.m('amarelo');
    S.box([0, 0.24, 0], [0.18, 0.23, 0.09], red, { res: 0.012, rd: 0.03 });        // corpo
    S.box([0, 0.24, 0.092], [0.12, 0.14, 0.008], red, { res: 0.01, rd: 0.008 });   // painel em relevo
    S.box([0, 0.24, 0.1], [0.09, 0.018, 0.006], yel, { res: 0.008 });              // faixa amarela
    S.torus([0.05, 0.5, 0], 0.075, 0.02, red, { res: 0.008, ax: QZ.EM_PE });       // alça
    S.tube([[-0.12, 0.45, 0], [-0.17, 0.56, 0]], 0.03, 0.024, met, { res: 0.008 }); // bico
    S.ball([-0.172, 0.575, 0], 0.034, met, { res: 0.008 });                        // tampa
    QZ.sol(S);
    S.bake();
    return QZ.fim(B, 0.3);
  }
});
