// Moto parada no pezinho (um pouco inclinada), cor pela variante; QZ_COR=ferrugem dá a moto largada e destruída. Metros.
const QZ = require('./_qz'), gira = require('./_gira'), moto = require('./_moto');
module.exports = ({ makeBuilder, makeSculpt, KIT: K }) => ({
  id: 'qz-moto', name: 'Moto parada', seed: 61,
  build(seed) {
    const cor = QZ.COR || 'vermelho', dest = cor === 'ferrugem';
    const P = QZ.pal([dest ? 'azul' : cor, 'couro', 'metal', 'amarelo', 'ferrugem'].filter((v, i, a) => a.indexOf(v) === i));
    const B = makeBuilder(seed, P.pal);
    const S = K.sculpt(makeSculpt(B));
    moto(S, P, gira('x', -0.1, [0, 0, 0], 0.02), dest ? 'azul' : cor, dest);
    S.tube([[-0.1, 0.32, -0.08], [-0.18, 0, -0.2]], 0.01, 0.01, P.m('metal'), { res: 0.006 }); // pezinho
    QZ.sol(S);
    S.bake();
    return QZ.fim(B, 0.5);
  }
});
