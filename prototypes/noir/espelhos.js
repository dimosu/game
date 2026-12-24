// Onde cada peça reflete: vidro (v) e metal liso ou pintura lisa (m). Fora daqui tudo é fosco: parede, borracha, madeira, ferrugem.
// Coordenadas em pixels da peça de referência (w); "f" tira a grade clara do vidro, "c" deixa só a cor da lataria.
function ESPELHOS(tex) {
  const r = (x, y, a, b) => [[x, y], [a, y], [a, b], [x, b]], maq = { w: 53, v: [r(5, 7, 39, 47)] };
  const T = {
    carro: { w: 260, v: [[[74, 32], [95, 6], [133, 6], [133, 32]], [[137, 6], [165, 6], [183, 30], [137, 32]]], m: [r(3, 33, 257, 72)], c: "r" },
    "carro-virado": { w: 238, v: [[[6, 64], [36, 64], [40, 84], [14, 84]], [[42, 62], [90, 62], [88, 86], [46, 86]], [[96, 62], [160, 62], [132, 86], [94, 86]]], m: [r(3, 28, 235, 62)], c: "b" },
    "proto-kombi": { w: 219, v: [r(28, 30, 67, 50), r(72, 30, 114, 50), r(159, 30, 196, 50)], m: [r(2, 52, 114, 90), r(156, 52, 216, 90)], c: "b" },
    onibus: { w: 336, v: [r(66, 28, 110, 68), r(116, 28, 160, 68), r(166, 28, 208, 68), r(214, 28, 258, 68), r(304, 28, 336, 68), r(30, 22, 56, 130), r(268, 22, 296, 130)], m: [r(0, 94, 336, 128)], c: "b" },
    viatura: { w: 179, v: [[[36, 32], [52, 14], [86, 14], [86, 32]], [[92, 14], [122, 14], [134, 32], [92, 32]]], m: [r(44, 34, 122, 60)] },
    ambulancia: { w: 211, v: [r(165, 20, 196, 42), [[16, 60], [34, 36], [52, 36], [46, 60]]], m: [r(60, 14, 160, 100)], c: "l" },
    "caminhao-tropa": { w: 327, v: [[[58, 56], [64, 34], [88, 34], [88, 56]]] },
    "geladeira-cerveja": { w: 64, v: [r(8, 22, 57, 96)] }, tv: { w: 58, v: [r(8, 2, 49, 27)] }, "mesa-pc": { w: 81, v: [r(14, 2, 45, 19)] },
    janela: { w: 64, v: [r(7, 6, 56, 54)], f: 1 }, "janela-basculante": { w: 49, v: [r(4, 5, 44, 38)], f: 1 }, "janela-grade": { w: 70, v: [r(3, 4, 65, 46)], f: 1 },
    "guarda-roupa": { w: 58, v: [r(6, 10, 23, 52)] }, fogao: { w: 32, v: [r(5, 21, 27, 37)] }, "maquina-lavar": { w: 42, v: [[[13, 31], [16, 24], [22, 21], [29, 24], [32, 31], [29, 38], [22, 41], [16, 38]]] },
    "casa-puxadinho": { w: 298, v: [r(155, 54, 208, 94), r(212, 188, 254, 232), r(107, 190, 160, 232)], f: 1 }, "casa-laje": { w: 296, v: [r(46, 164, 108, 212), r(140, 166, 176, 208)], f: 1 },
    "casa-varanda": { w: 290, v: [r(108, 112, 160, 156), r(212, 110, 254, 150)], f: 1 }, "casa-reboco": { w: 267, v: [r(108, 108, 174, 156), r(200, 120, 232, 148)], f: 1 },
    sobreposta: { w: 296, v: [r(154, 132, 205, 172), r(47, 132, 96, 176), r(94, 250, 149, 300)], f: 1 }, barbearia: { w: 238, v: [r(104, 100, 158, 148)], f: 1 },
    "n-cinema-fechado": { w: 253, v: [r(82, 144, 106, 190), r(113, 144, 140, 190), r(147, 144, 170, 190)] }, "n-farmacia-saqueada": { w: 273, v: [r(18, 78, 154, 148)], c: "caco" }
  };
  for (const k of "acai caldo corre dupla jug pedreiro rodada speed tap".split(" ")) T["proto-maq_" + k] = maq;
  const COR = { r: (r, g, b) => r > g * 1.7 && r > b * 1.5, b: (r, g, b) => b > r * 1.12, l: (r, g, b) => Math.min(r, g, b) > 125, caco: (r, g, b) => b > r * 1.02 && r + g + b > 210 };
  return (nome, bmp) => {
    const t = tex[nome], d = T[nome] || T[nome.replace(/^m_/, "")]; if (!t || !d || !bmp || t.esp) return; const e = bmp.width / d.w, mk = () => { const c = document.createElement("canvas"); c.width = bmp.width; c.height = bmp.height; return c.getContext("2d", { willReadFrequently: true }); }, a = mk(), z = mk(); z.drawImage(bmp, 0, 0); a.fillStyle = "#000"; a.fillRect(0, 0, bmp.width, bmp.height);
    for (const [L, cor] of [[d.m || [], "#800000"], [d.v || [], "#ff0000"]]) { a.fillStyle = cor; for (const p of L) { a.beginPath(); p.forEach(([x, y], i) => i ? a.lineTo(x * e, y * e) : a.moveTo(x * e, y * e)); a.fill(); } }
    const I = a.getImageData(0, 0, bmp.width, bmp.height), S = z.getImageData(0, 0, bmp.width, bmp.height).data, Q = I.data; for (let i = 0; i < Q.length; i += 4) { let v = Q[i] > 190 ? 255 : Q[i] > 60 ? 128 : 0; const r = S[i], g = S[i + 1], b = S[i + 2]; if (S[i + 3] < 128) v = 0; if (v === 255 && d.f && r * .3 + g * .59 + b * .11 > 104) v = 0; if (d.c && (v === 128 || d.c === "caco") && !COR[d.c](r, g, b)) v = 0; Q[i] = v; Q[i + 1] = Q[i + 2] = 0; Q[i + 3] = 255; }
    a.putImageData(I, 0, 0); t.esp = MOTOR.textura(a.canvas);
  };
}
