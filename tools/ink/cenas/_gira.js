// Gira uma peça inteira (para prop torto, tombado ou afundado): T(p) leva um ponto, A(ax) leva os eixos de uma peça.
// eixo 'z' = inclina de frente pra trás (bico pra baixo), 'x' = deita de lado. Ângulo em radianos, em volta do pivô.
module.exports = function gira(eixo, ang, piv, sobe) {
  const c = Math.cos(ang), s = Math.sin(ang), p0 = piv || [0, 0, 0], dy = sobe || 0;
  const r = (v) => eixo === 'z' ? [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]] : [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c];
  const T = (p) => { const q = r([p[0] - p0[0], p[1] - p0[1], p[2] - p0[2]]); return [q[0] + p0[0], q[1] + p0[1] + dy, q[2] + p0[2]]; };
  const A = (ax) => (ax || [[1, 0, 0], [0, 1, 0], [0, 0, 1]]).map(r);
  return { T, A };
};
