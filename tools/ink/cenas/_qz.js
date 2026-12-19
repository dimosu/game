// Base comum das cenas do Quebrada Z no Ink Studio.
// Toda cena usa a MESMA câmera e o MESMO tamanho de tela (128 px), então 1 unidade = 1 metro = ~40 px no jogo
// em todos os props (escala igual entre eles). Paleta: escuros frios, luz quente (identidade do jogo).
const ENV = process.env;
const QZ = {
  H: 128,
  // variantes (tools/ink/variantes.json passa por variável de ambiente): escala (perto da câmera = maior),
  // ângulo da câmera e cor
  S: +ENV.QZ_S || 1,
  YAW: ENV.QZ_YAW !== undefined && ENV.QZ_YAW !== '' ? +ENV.QZ_YAW : null,
  COR: ENV.QZ_COR || null,
  yaw: (def) => (QZ.YAW !== null ? QZ.YAW : def === undefined || def === null ? 0 : def),
  // sol que gira junto com a câmera: a luz vem sempre de cima/esquerda de quem olha (igual no jogo todo)
  sol(S, def) {
    const d = QZ.yaw(def) - 0.32, c = Math.cos(d), s = Math.sin(d), L = [-0.5, 0.8, 0.45];
    const v = [L[0] * c + L[2] * s, L[1], -L[0] * s + L[2] * c], n = Math.hypot(v[0], v[1], v[2]);
    S.sun = v.map((q) => q / n);
  },
  dist: 6.8, // ~30 px por metro: personagem de 1,75 m tem ~65-70 px no jogo, prop nunca passa dele (pedido do dono)
  // QZ_PITCH=0: de lado puro, sem ver o teto (carros: pedido do dono 15/12, igual ao carro do cenário)
  cam: (ty, yaw) => ({ target: [0, ty * QZ.S0(), 0], dist: QZ.dist * (+ENV.QZ_K || 1) / QZ.S, pitch: ENV.QZ_PITCH !== undefined && ENV.QZ_PITCH !== '' ? +ENV.QZ_PITCH : 0.22, yaw: QZ.yaw(yaw) }),
  S0: () => 1,
  // yaw: de que lado a câmera olha (0 = de frente, reto; pedido do dono 15/12. 0.32 = 3/4; Math.PI = de costas)
  fim: (B, ty, o, yaw) => B.finish(Object.assign({ cam: QZ.cam(ty, yaw), detail: 14, dither: 0, radius: 2 }, o || {})),
  // rampas (escuro -> claro) em hex. Cada cena monta a paleta com as rampas que usa.
  R: {
    tinta: [0x0c0a14],
    vermelho: [0x2a0a10, 0x6a1418, 0xb0242a, 0xe8463a, 0xff8a5a],
    vinho: [0x1a0812, 0x3e0c22, 0x6c1634, 0x9c2a48, 0xc8506a],
    metal: [0x1e1c26, 0x3a3640, 0x7a7680, 0xc8c4bc],
    amarelo: [0x5a3a0a, 0xa86e10, 0xe0a820, 0xffd84a],
    madeira: [0x24140c, 0x4a2a16, 0x7a4a26, 0xa8703a, 0xd09a5a],
    vidroVerde: [0x0c2414, 0x1e4a26, 0x2e6b2f, 0x5aa04a, 0xb8f0a0],
    vidroMarrom: [0x200c04, 0x4a200a, 0x7a4a12, 0xb87a2a],
    folha: [0x0a1e12, 0x14361c, 0x24562a, 0x3e7e34, 0x7ab84a, 0xc8e070],
    terra: [0x1e120c, 0x3a2418, 0x5a3a26],
    lata: [0x2a2a34, 0x5a5a66, 0x9a9aa4, 0xdcdce0],
    azul: [0x0a1430, 0x14306a, 0x2a5aa8, 0x5a90d8, 0xa0d0ff],
    couro: [0x0e0c10, 0x24202a, 0x3c3644, 0x5e5668],
    branco: [0x6a6670, 0xa8a4ac, 0xe8e4d8],
    neon: [0xff3d8b, 0xffa0c8],
    roxo: [0x120a1e, 0x2a1440, 0x46226a, 0x6a3a98, 0x9a6ac8],
    feltro: [0x0a2414, 0x14401e, 0x1e5a2a, 0x2f7a3a, 0x4aa25a],
    pedra: [0x2a2824, 0x4a4640, 0x7a766e, 0xa09a8e, 0xc8c2b4],
    vidro: [0x1a2a3a, 0x3a5a7a, 0x7aa8c8, 0xc8e8f8],
    luz: [0xffb056, 0xffe08a, 0xfff3c4, 0xffffff],
    verde: [0x0a1e10, 0x14401e, 0x226a30, 0x3a9a48, 0x7ad07a],
    ferrugem: [0x1a0c06, 0x3a1c0c, 0x6a3418, 0x9a5226, 0xc8783a],
    // armas v29.41 (remake + skins do armário)
    polimero: [0x131119, 0x25222d, 0x393542, 0x544f5d, 0x787283],
    aco: [0x26262e, 0x44444f, 0x6a6a7c, 0x9a9aaa, 0xd2d2dc],
    areia: [0x392b19, 0x695131, 0x997d51, 0xc7a977, 0xe7cf9f],
    tijolo: [0x39130d, 0x6d2919, 0x9f4327, 0xc76539, 0xe78f57],
    ouro: [0x492905, 0x89590d, 0xc78f19, 0xefbf39, 0xffef89],
    mata: [0x19210f, 0x2d3919, 0x495929, 0x6d7d3f, 0x99a75f],
    rosa: [0x490929, 0x89134f, 0xcf297f, 0xff59a7, 0xffa7d7],
    ciano: [0x05393f, 0x096977, 0x13a7b7, 0x3fdfe7, 0xa7fff7],
    cromo: [0x292d37, 0x59616f, 0x97a1af, 0xcfd7df, 0xf7fbfe],
    sangue: [0x29050b, 0x510b17, 0x891323, 0xbf2539, 0xef5969],
    gelo: [0x0f2339, 0x1d4969, 0x397fa7, 0x79bfdf, 0xc7efff],
    lima: [0x1f3305, 0x3f6909, 0x6fa713, 0xa7df3f, 0xdfffa7]
  },
  // monta paleta e devolve {pal, m(nome)} com os índices de cada rampa
  pal(nomes) {
    const pal = [0x0c0a14], idx = {};
    for (const n of nomes) { idx[n] = []; for (const c of QZ.R[n]) { idx[n].push(pal.length); pal.push(c); } }
    return { pal, m: (n, a, b) => ({ r: idx[n].slice(a || 0, b === undefined ? undefined : b) }) };
  },
  // eixos para pôr um anel (torus) de pé no plano x-y
  EM_PE: [[1, 0, 0], [0, 0, 1], [0, 1, 0]],
  DEITADO_X: [[0, 1, 0], [1, 0, 0], [0, 0, 1]]
};
module.exports = QZ;
