// Moto tombada no chão, deitada de lado (caiu pra trás, o lado dela pra câmera), de quem largou correndo. Metros.
const QZ = require('./_qz'), gira = require('./_gira'), moto = require('./_moto');
module.exports = ({ makeBuilder, makeSculpt, KIT: K }) => ({
  id: 'qz-moto-tombada', name: 'Moto tombada', seed: 67,
  build(seed) {
    const cor = QZ.COR || 'azul', dest = cor === 'ferrugem';
    const P = QZ.pal([dest ? 'vermelho' : cor, 'couro', 'metal', 'amarelo', 'ferrugem'].filter((v, i, a) => a.indexOf(v) === i));
    const B = makeBuilder(seed, P.pal);
    const S = K.sculpt(makeSculpt(B));
    moto(S, P, gira('x', -1.1, [0, 0, 0], 0.07), dest ? 'vermelho' : cor, dest);
    QZ.sol(S);
    S.bake();
    return QZ.fim(B, 0.2);
  }
});
