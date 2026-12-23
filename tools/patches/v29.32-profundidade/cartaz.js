// ===== CARTAZ (v29.33): cartazes lambe-lambe colados nas paredes (pedido do dono: cartazes nos mapas).
// Desenhados aqui, pixel a pixel, na mesma linha do jogo (papel claro, tinta escura, contorno de 1 px):
// desaparecido com tirinhas de telefone, aviso de quarentena, evacuação, baile e "SOS". Papel velho: canto rasgado,
// ponta descolando, mancha de chuva, às vezes sangue. Só colam em parede lisa (o código olha os pixels do cenário
// antes) e nunca em cima de perk, arma, loja, saída de zumbi, porta, janela ou escada.
const CARTAZ = (() => {
  // fonte 3x5 (5 linhas de 3 bits)
  const F = {
    A: "010 101 111 101 101", B: "110 101 110 101 110", C: "011 100 100 100 011", D: "110 101 101 101 110",
    E: "111 100 110 100 111", F: "111 100 110 100 100", G: "011 100 101 101 011", H: "101 101 111 101 101",
    I: "111 010 010 010 111", J: "001 001 001 101 010", L: "100 100 100 100 111", M: "101 111 111 101 101",
    N: "110 101 101 101 101", O: "010 101 101 101 010", P: "110 101 110 100 100", R: "110 101 110 101 101",
    S: "011 100 010 001 110", T: "111 010 010 010 010", U: "101 101 101 101 111", V: "101 101 101 101 010",
    Z: "111 001 010 100 111", X: "101 101 010 101 101", Y: "101 101 010 010 010", "?": "110 001 010 000 010",
    "!": "010 010 010 000 010", "-": "000 000 111 000 000", " ": "000 000 000 000 000", 0: "111 101 101 101 111",
    1: "010 110 010 010 111", 2: "110 001 010 100 111", 3: "110 001 010 001 110", 9: "111 101 111 001 011"
  };
  const larg = (t) => t.length * 4 - 1;
  function txt(c, t, x, y, col) {
    c.fillStyle = col;
    for (const ch of t) {
      const g = (F[ch] || F[" "]).split(" ");
      for (let r = 0; r < 5; r++) for (let b = 0; b < 3; b++) if (g[r][b] === "1") c.fillRect(x + b, y + r, 1, 1);
      x += 4;
    }
  }
  const linhas = (c, rng, x, y, w, n, col) => {
    c.fillStyle = col;
    for (let i = 0; i < n; i++) c.fillRect(x, y + i * 2, Math.max(3, w - Math.floor(rng() * 6)), 1);
  };
  // modelos: [largura, altura, desenho]
  const MOD = {
    sumiu: [21, 29, (c, rng, w, h) => {
      papel(c, w, h, "#e6dcc2", "#c8bc9e");
      c.fillStyle = "#1a1418";
      c.fillRect(1, 1, w - 2, 7);
      const t = rng() < 0.5 ? "SUMIU" : "VIU?";
      txt(c, t, Math.round((w - larg(t)) / 2), 2, "#f0e8d0");
      // retrato em xerox (cinza), cabeça e ombro
      c.fillStyle = "#8a8478";
      c.fillRect(5, 9, w - 10, 10);
      c.fillStyle = "#4a4640";
      c.fillRect(8, 11, 5, 5);
      c.fillRect(7, 16, 7, 3);
      linhas(c, rng, 3, 20, w - 6, 2, "#4a4238");
      // tirinhas do telefone (umas já arrancadas)
      for (let x = 1; x < w - 1; x += 3) if (rng() < 0.75) {
        c.fillStyle = "#d8ceb2";
        c.fillRect(x, 24, 2, 5);
        c.fillStyle = "#5a5246";
        c.fillRect(x, 25, 1, 3);
      } else c.clearRect(x, 24, 2, 5);
      c.clearRect(0, 24, 1, 5);
      c.clearRect(w - 1, 24, 1, 5);
    }],
    quarentena: [25, 23, (c, rng, w, h) => {
      papel(c, w, h, "#e0b020", "#b08414");
      for (let x = -6; x < w; x += 4) for (let y = 0; y < 4; y++) {
        c.fillStyle = "#1a1418";
        c.fillRect(x + y + 1, 1 + y, 2, 1);
        c.fillRect(x + y + 1, h - 5 + y, 2, 1);
      }
      c.clearRect(0, 0, 1, 1);
      txt(c, "ZONA", Math.round((w - larg("ZONA")) / 2), 6, "#1a1418");
      txt(c, "Z", Math.round((w - 3) / 2), 12, "#8a1414");
      c.fillStyle = "#1a1418";
      c.fillRect(4, 14, 5, 1);
      c.fillRect(w - 9, 14, 5, 1);
    }],
    fuja: [19, 25, (c, rng, w, h) => {
      papel(c, w, h, "#ece6da", "#bcb4a6");
      c.fillStyle = "#b0242a";
      c.fillRect(Math.round(w / 2) - 1, 3, 3, 9);
      c.fillRect(Math.round(w / 2) - 4, 6, 9, 3);
      txt(c, "FUJA", Math.round((w - larg("FUJA")) / 2), 14, "#b0242a");
      // seta
      c.fillStyle = "#1a1418";
      c.fillRect(4, 21, w - 8, 1);
      c.fillRect(w - 6, 20, 1, 3);
      c.fillRect(w - 7, 19, 1, 5);
    }],
    baile: [23, 29, (c, rng, w, h) => {
      papel(c, w, h, "#1a0a20", "#0e0612");
      const neo = ["#ff3d8b", "#3ee6ff", "#ffd84a"][Math.floor(rng() * 3)];
      txt(c, "BAILE", Math.round((w - larg("BAILE")) / 2), 3, neo);
      c.fillStyle = "#f0e8d0";
      for (let i = 0; i < 9; i++) c.fillRect(3 + Math.floor(rng() * (w - 6)), 10 + Math.floor(rng() * 8), 1, 1);
      c.fillStyle = neo;
      c.fillRect(4, 19, w - 8, 1);
      txt(c, "SEXTA", Math.round((w - larg("SEXTA")) / 2), 21, "#f0e8d0");
    }],
    sos: [17, 21, (c, rng, w, h) => {
      papel(c, w, h, "#d8d4cc", "#a8a49c");
      txt(c, "SOS", Math.round((w - larg("SOS")) / 2), 3, "#8a1414");
      linhas(c, rng, 3, 10, w - 6, 4, "#3a3430");
      c.fillStyle = "#3a3430";
      c.fillRect(3, 18, 5, 1);
    }],
    vivo: [31, 19, (c, rng, w, h) => {
      papel(c, w, h, "#f0eee6", "#c0bcb0");
      txt(c, "TO VIVO", 1 + Math.max(0, Math.round((w - 2 - larg("TO VIVO")) / 2)), 3, "#1a1418");
      linhas(c, rng, 3, 10, w - 6, 3, "#5a5448");
      txt(c, "9", w - 6, 13, "#2a5aa8");
    }]
  };
  const TIPOS = Object.keys(MOD);
  // papel com contorno escuro de 1 px (borda de cola) e uma sombra de borda embaixo
  function papel(c, w, h, cor, sombra) {
    c.fillStyle = cor;
    c.fillRect(0, 0, w, h);
    c.fillStyle = sombra;
    c.fillRect(0, h - 1, w, 1);
    c.fillRect(w - 1, 0, 1, h);
  }
  // envelhece: canto rasgado, ponta descolando (dobra clara + sombra), manchas de chuva, sangue às vezes
  function velho(c, rng, w, h, sangue) {
    const d = c.getImageData(0, 0, w, h), a = d.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (!a[i + 3]) continue;
      const v = 0.04 * y / h + (rng() < 0.08 ? 0.08 : 0);
      a[i] *= 1 - v; a[i + 1] *= 1 - v * 1.1; a[i + 2] *= 1 - v * 1.4;
    }
    c.putImageData(d, 0, 0);
    // rasgos: 1-2 cantos comidos em degrau
    for (let k = 0; k < 1 + (rng() < 0.4 ? 1 : 0); k++) {
      const cx = rng() < 0.5 ? 0 : w - 1, cy = rng() < 0.5 ? 0 : h - 1, n = 2 + Math.floor(rng() * 4);
      for (let i = 0; i < n; i++) c.clearRect(cx ? cx - (n - i) + 1 : 0, cy ? cy - i : i, n - i, 1);
    }
    // ponta descolando (canto de baixo), papel do avesso mais claro
    if (rng() < 0.5) {
      const x = rng() < 0.5 ? 0 : w - 4;
      c.clearRect(x, h - 4, 4, 4);
      c.fillStyle = "rgba(240,232,210,.9)";
      for (let i = 0; i < 3; i++) c.fillRect(x + (x ? 0 : 1 + i), h - 4 + i, 3 - i, 1);
      c.fillStyle = "rgba(10,6,14,.35)";
      c.fillRect(x + (x ? 3 : 0), h - 3, 1, 3);
    }
    // escorrido de chuva
    c.fillStyle = "rgba(60,48,30,.22)";
    for (let i = 0; i < 2; i++) {
      const x = 2 + Math.floor(rng() * (w - 4)), y0 = Math.floor(rng() * h * 0.5);
      c.fillRect(x, y0, 1, 4 + Math.floor(rng() * h * 0.4));
    }
    if (sangue) {
      const x = Math.floor(rng() * w), y = Math.floor(rng() * h * 0.6);
      c.fillStyle = "#6a1418";
      c.fillRect(x, y, 3, 2);
      c.fillRect(x + 1, y + 2, 1, 4 + Math.floor(rng() * 5));
      c.fillStyle = "#52101a";
      for (let i = 0; i < 4; i++) c.fillRect(x - 3 + Math.floor(rng() * 9), y - 2 + Math.floor(rng() * 6), 1, 1);
    }
  }
  function gera(rng, tipo) {
    const [w, h, fn] = MOD[tipo], cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    const c = cv.getContext("2d");
    fn(c, rng, w, h);
    velho(c, rng, w, h, rng() < 0.25);
    return cv;
  }
  // parede lisa? (pouca variação de cor no retângulo, um pouco maior que o cartaz)
  function lisa(mx, x, y, w, h, vazioOk, lim) {
    let d;
    try {
      d = mx.getImageData(x - 2, y - 2, w + 4, h + 4).data;
    } catch (e) {
      return false;
    }
    let n = 0, sr = 0, sg = 0, sb = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 250) {
        if (vazioOk) continue;
        return false;
      }
      sr += d[i]; sg += d[i + 1]; sb += d[i + 2]; n++;
    }
    if (!n) return true;
    sr /= n; sg /= n; sb /= n;
    let fora = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] >= 250 && Math.abs(d[i] - sr) + Math.abs(d[i + 1] - sg) + Math.abs(d[i + 2] - sb) > 70) fora++;
    return fora / n < (lim || 0.06);
  }
  // quantos cartazes por cômodo e em que altura (y do topo do cartaz relativo ao chão)
  const POR = { AVENIDA: 3, PRACINHA: 2, ADEGA: 1, LOUNGE: 0, ESTOQUE: 1, QUINTAL: 2 };
  const DENTRO = ["sumiu", "sos", "baile", "vivo"];
  function cola(mx, m) {
    const rng = RNG(m.seed * 13 + 7), feitos = [];
    // o que tem altura na parede (o que fica só no chão, tipo lixo e vaso, não atrapalha um cartaz mais alto)
    const bloq = [], add = (a, b) => bloq.push([a, b]);
    for (const p of m.perks) if (p.y === G0) add(p.x - 14, p.x + 46);
    for (const b of m.buys) if (b.y === G0) add(b.cx - 34, b.cx + 74);
    for (const sp of m.spawns) if (sp.y >= G0 - 4) add(sp.x - 30, sp.x + 30);
    for (const op of m.openings) if (op.y + op.h > G0 - 40) add(op.x - 6, op.x + op.w + 6);
    for (const d of m.doors) add(d.x - 34, d.x + 34);
    for (const sp of m.stallSpots || []) add(sp.x - 10, sp.x + 150);
    for (const n of m.npcs || []) if (n.y === G0) add(n.x - 20, n.x + 20);
    for (const p of m.plats) if (p.st) add(Math.min(p.x1, p.x2) - 10, Math.max(p.x1, p.x2) + 10);
    for (const w of m.walls) if (!w.door && w.y2 >= G0 - 10) add(w.x - 8, w.x + 8);
    if (m.box && m.box.y === G0) add(m.box.x - 6, m.box.x + BOX_W + 6);
    for (const r of m.rooms) {
      if (r.stair) add(Math.min(r.stair.fx, r.stair.tx) - 12, Math.max(r.stair.fx, r.stair.tx) + 12);
      if (r.stall != null) add(r.stall - 10, r.stall + 112);
      for (const b of r.wins || []) add(b.x - 22, b.x + 22);
    }
    for (const r of m.rooms) {
      let n = POR[m.id + ":" + (r.T && r.T.name)] != null ? POR[m.id + ":" + (r.T && r.T.name)] : m.id === "adega" ? POR[r.T && r.T.name] || 0 : r.T && r.T.out ? 1 : 0;
      if (!n) continue;
      const fora = !!(r.T && r.T.out);
      // todos os x possíveis do cômodo, de 4 em 4, em ordem sorteada; para cada um tenta 3 alturas
      const xs = [];
      for (let x = r.x0 + 22; x < r.x1 - 22; x += 4) xs.push(x);
      for (let i = xs.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [xs[i], xs[j]] = [xs[j], xs[i]]; }
      let testes = 0;
      for (const x of xs) {
        if (n <= 0 || testes > 90) break;
        // lambe-lambe na rua costuma vir em série: às vezes 2 iguais lado a lado
        const tipo = fora ? TIPOS[Math.floor(rng() * TIPOS.length)] : DENTRO[Math.floor(rng() * DENTRO.length)];
        const serie = fora && rng() < 0.35 ? 2 : 1, [w, h] = MOD[tipo], W = w * serie + (serie - 1);
        if (x + W > r.x1 - 20) continue;
        if (bloq.some((k) => x - 3 < k[1] && x + W + 3 > k[0])) continue;
        if (feitos.some((k) => x - 12 < k[1] && x + W + 12 > k[0])) continue;
        const ys = [0, 1, 2].map((k) => Math.round(G0 - 36 - h - k * 12 - rng() * 4));
        const y = ys.find((yy) => (testes++, lisa(mx, x, yy, W, h)));
        if (y == null) continue;
        for (let s = 0; s < serie; s++) mx.drawImage(gera(rng, tipo), x + s * (w + 1), y + (s && rng() < 0.5 ? 1 : 0));
        feitos.push([x, x + W]);
        n--;
      }
    }
    return feitos;
  }
  return { gera, cola, lisa, TIPOS, POR };
})();
