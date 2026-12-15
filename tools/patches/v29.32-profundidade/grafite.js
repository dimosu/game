// ===== GRAFGEN (v29.32): grafites refeitos em pixel art de verdade, no estilo do pixelart-gaussiansplat.
// O atlas antigo era foto reduzida (chuvisco, cor lavada). Agora cada peça é desenhada aqui, pixel a pixel:
// paleta pequena por peça (sombra puxa pro frio, luz pro quente), contorno "tinta" escuro da própria cor,
// e um bloco 3D atrás das letras (profundidade, combina com o 2.5D dos mapas). Gera o mesmo formato do GRAF
// ({ im, r: [[x, y, w, h]] }), então grafPut/grafPick e o cenário continuam iguais.
const GRAFGEN = (() => {
  // fonte 5x7 (linhas de cima pra baixo, 1 = tinta)
  const F = {
    A: "01110 10001 10001 11111 10001 10001 10001", B: "11110 10001 10001 11110 10001 10001 11110",
    C: "01111 10000 10000 10000 10000 10000 01111", D: "11110 10001 10001 10001 10001 10001 11110",
    E: "11111 10000 10000 11110 10000 10000 11111", F: "11111 10000 10000 11110 10000 10000 10000",
    G: "01111 10000 10000 10011 10001 10001 01111", H: "10001 10001 10001 11111 10001 10001 10001",
    I: "11111 00100 00100 00100 00100 00100 11111", J: "00111 00001 00001 00001 10001 10001 01110",
    K: "10001 10010 10100 11000 10100 10010 10001", L: "10000 10000 10000 10000 10000 10000 11111",
    M: "10001 11011 10101 10101 10001 10001 10001", N: "10001 11001 10101 10011 10001 10001 10001",
    O: "01110 10001 10001 10001 10001 10001 01110", P: "11110 10001 10001 11110 10000 10000 10000",
    Q: "01110 10001 10001 10001 10101 10010 01101", R: "11110 10001 10001 11110 10100 10010 10001",
    S: "01111 10000 10000 01110 00001 00001 11110", T: "11111 00100 00100 00100 00100 00100 00100",
    U: "10001 10001 10001 10001 10001 10001 01110", V: "10001 10001 10001 10001 10001 01010 00100",
    W: "10001 10001 10001 10101 10101 11011 10001", X: "10001 10001 01010 00100 01010 10001 10001",
    Y: "10001 10001 01010 00100 00100 00100 00100", Z: "11111 00001 00010 00100 01000 10000 11111",
    0: "01110 10011 10101 10101 11001 10001 01110", 1: "00100 01100 00100 00100 00100 00100 01110",
    2: "01110 10001 00001 00110 01000 10000 11111", 3: "11110 00001 00001 01110 00001 00001 11110",
    "!": "00100 00100 00100 00100 00100 00000 00100", " ": "00000 00000 00000 00000 00000 00000 00000"
  };
  // símbolos 9x9
  const SYM = {
    sorriso: "001111100 010000010 101101101 100101001 101101101 100000001 101000101 010111010 001111100",
    caveira: "001111100 011111110 111111111 110010011 110010011 111101111 011111110 001010100 001111100",
    coroa: "000000000 100010001 110111011 111111111 111111111 101010101 111111111 111111111 000000000",
    coracao: "011000110 111101111 111111111 111111111 111111111 011111110 001111100 000111000 000010000",
    estrela: "000010000 000111000 000111000 111111111 011111110 001111100 011101110 011000110 110000011",
    raio: "000011110 000111100 001111000 011111110 111111100 000111000 001110000 011100000 011000000"
  };
  const WORDS = ["ZN", "RJ", "PAZ", "FE", "VILA", "MORRO", "CRIA", "AXE", "BAILE", "QZ", "HELL", "LAJE", "VIVO", "FAVELA", "SALVE", "QUEBRADA", "021", "RESISTE", "SONHA", "VAI", "LAPA", "FUNK", "SAMBA", "TAMO JUNTO", "ZONA NORTE", "FE EM DEUS", "CRIA DA LAJE", "SO VITORIA"];
  // tintas: [sombra, base, luz, brilho], sombra mais fria e luz mais quente (rampa de pixel artista)
  const HUES = [330, 190, 95, 48, 22, 0, 275, 210, 160];
  const hsl = (h, s, l) => {
    h = (h % 360 + 360) % 360;
    const a = s * Math.min(l, 1 - l), f = (n) => { const k = (n + h / 30) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
    return [f(0), f(8), f(4)].map((v) => Math.round(v * 255));
  };
  const ramp = (h, chrome) => chrome ? [hsl(230, 0.12, 0.3), hsl(220, 0.08, 0.55), hsl(45, 0.1, 0.78), hsl(50, 0.3, 0.95)] : [hsl(h - 18, 0.62, 0.3), hsl(h, 0.78, 0.5), hsl(h + 12, 0.85, 0.7), hsl(h + 20, 0.9, 0.9)];
  const ink = (c) => c.map((v, i) => Math.round(v * 0.22 + [10, 8, 22][i]));
  // máscara = { w, h, a: Uint8Array }
  const mk = (w, h) => ({ w, h, a: new Uint8Array(w * h) });
  const get = (m, x, y) => x >= 0 && y >= 0 && x < m.w && y < m.h ? m.a[y * m.w + x] : 0;
  function dil(m, r, round) {
    const o = mk(m.w, m.h);
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
      let v = 0;
      for (let dy = -r; dy <= r && !v; dy++) for (let dx = -r; dx <= r && !v; dx++) if ((!round || dx * dx + dy * dy <= r * r + 1) && get(m, x + dx, y + dy)) v = 1;
      o.a[y * m.w + x] = v;
    }
    return o;
  }
  function text(word, sc, R, bounce, slant, gap = 0) {
    const adv = 6 * sc + gap;
    const lines = word.length > 7 && word.includes(" ") ? (() => { const p = word.split(" "), h = Math.ceil(p.length / 2); return [p.slice(0, h).join(" "), p.slice(h).join(" ")]; })() : [word];
    const lw = Math.max(...lines.map((l) => l.length)) * adv + 4 * sc, lh = lines.length * 8 * sc + 6 * sc;
    const PAD = 10, m = mk(lw + PAD * 2 + 14, lh + PAD * 2);
    lines.forEach((ln, li) => {
      const off = Math.round((lw - ln.length * adv) / 2);
      [...ln].forEach((ch, k) => {
        const g = (F[ch] || F[" "]).split(" "), by = bounce ? Math.round(R.r(-1, 1) * sc) : 0;
        for (let y = 0; y < 7; y++) for (let x = 0; x < 5; x++) if (g[y][x] === "1") for (let yy = 0; yy < sc; yy++) for (let xx = 0; xx < sc; xx++) {
          const Y = PAD + li * 8 * sc + y * sc + yy + by, X = PAD + off + k * adv + x * sc + xx + Math.round(slant * (7 * sc - (y * sc + yy)));
          if (X >= 0 && Y >= 0 && X < m.w && Y < m.h) m.a[Y * m.w + X] = 1;
        }
      });
    });
    return m;
  }
  function symbol(name, sc) {
    const g = SYM[name].split(" "), PAD = 6, m = mk(9 * sc + PAD * 2 + 4, 9 * sc + PAD * 2 + 4);
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (g[y][x] === "1") for (let yy = 0; yy < sc; yy++) for (let xx = 0; xx < sc; xx++) m.a[(PAD + y * sc + yy) * m.w + PAD + x * sc + xx] = 1;
    return m;
  }
  // pinta uma peça: preenchimento em faixas da rampa, contorno claro, bloco 3D, contorno tinta, escorrido e brilho
  function piece(fill, R, o) {
    const P = ramp(o.hue, o.chrome), Q = ramp(o.hue2, false), W = fill.w, H = fill.h + 8;
    const body = mk(W, H);
    for (let i = 0; i < fill.a.length; i++) body.a[i] = fill.a[i];
    const rim = o.rim ? dil(body, 1, true) : body;
    const ext = mk(W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let k = 1; k <= o.depth; k++) if (get(rim, x - k, y - k)) { ext.a[y * W + x] = 1; break; }
    // escorrido: algumas colunas da base pingam
    const drip = mk(W, H);
    if (o.drip) for (let x = 0; x < W; x++) {
      if (R() > 0.07) continue;
      let yb = -1;
      for (let y = H - 1; y >= 0; y--) if (get(body, x, y)) { yb = y; break; }
      if (yb < 0) continue;
      const len = 2 + (R() * 5 | 0);
      for (let k = 1; k <= len && yb + k < H; k++) drip.a[(yb + k) * W + x] = 1;
    }
    const all = mk(W, H);
    for (let i = 0; i < all.a.length; i++) all.a[i] = rim.a[i] | ext.a[i] | drip.a[i];
    const out = dil(all, 1, false);
    // limites verticais do corpo (para as faixas)
    let y0 = H, y1 = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (body.a[y * W + x]) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const img = new ImageData(W, H), d = img.data, ink0 = ink(o.chrome ? P[0] : Q[0]);
    const put = (i, c) => { d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; d[i * 4 + 3] = 255; };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (body.a[i]) {
        const t = (y - y0) / Math.max(1, y1 - y0);
        // faixas duras (sem degradê): luz em cima, base no meio, sombra embaixo; quina de cima-esquerda brilha
        let c = t < 0.28 ? P[2] : t < 0.72 ? P[1] : P[0];
        if (!get(body, x - 1, y - 1) && t < 0.6) c = P[3];
        put(i, c);
      } else if (drip.a[i]) put(i, P[0]);
      else if (rim.a[i]) put(i, o.chrome ? Q[1] : Q[3]);
      else if (ext.a[i]) put(i, (x + y) % 2 && o.depth > 2 ? Q[0] : ink(Q[1]).map((v, k) => Math.min(255, v + [18, 14, 30][k])));
      else if (out.a[i]) put(i, ink0);
    }
    // brilhos de spray: cruzinhas claras em cima do preenchimento
    for (let k = 0; k < o.shine; k++) {
      const x = 2 + (R() * (W - 4) | 0), y = y0 + (R() * Math.max(1, (y1 - y0) * 0.5) | 0);
      if (!get(body, x, y)) continue;
      for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (get(body, x + dx, y + dy)) put((y + dy) * W + x + dx, [255, 255, 240]);
    }
    return trim(img);
  }
  function trim(img) {
    const { width: W, height: H, data: d } = img;
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const c = document.createElement("canvas");
    c.width = x1 - x0 + 1;
    c.height = y1 - y0 + 1;
    c.getContext("2d").putImageData(img, -x0, -y0);
    return c;
  }
  function build() {
    const R = RNG(9032), parts = [];
    const pickHue = () => HUES[R() * HUES.length | 0];
    for (const w of WORDS) {
      const short = w.length <= 4, long = w.length > 9;
      // estilos: bolha (throw-up), bloco 3D, e tag inclinada
      const st = short ? R.p(["bolha", "bloco"]) : long ? R.p(["bloco", "tag"]) : R.p(["bolha", "bloco", "tag"]);
      let h1 = pickHue(), h2 = (h1 + 140 + R() * 80) % 360;
      const chrome = st === "bolha" && R() < 0.3;
      if (st === "tag") parts.push(piece(text(w, 2, R, 1, 0.3, 1), R, { hue: h1, hue2: h2, depth: 2, rim: 0, drip: 1, shine: 1 }));
      else {
        const sc = short ? 3 : 2;
        let m = text(w, sc, R, st === "bolha", st === "bolha" ? 0 : 0.1, st === "bolha" ? sc + 1 : 0);
        if (st === "bolha") m = dil(m, 1, true);
        parts.push(piece(m, R, { hue: h1, hue2: h2, chrome, depth: st === "bloco" ? 3 : 2, rim: 1, drip: R() < 0.6, shine: 3 }));
      }
      // um segundo jeito das palavras curtas (mais variedade sem repetir igual)
      if (w.length <= 5) parts.push(piece(text(w, 2, R, 1, 0, 1), R, { hue: pickHue(), hue2: pickHue(), depth: 2, rim: 1, drip: 1, shine: 2 }));
    }
    for (const s of Object.keys(SYM)) for (const sc of [2, 3]) {
      const hue = { sorriso: 48, caveira: 210, coroa: 45, coracao: 350, estrela: 55, raio: 50 }[s];
      parts.push(piece(symbol(s, sc), R, { hue, hue2: hue + 180, chrome: s === "caveira", depth: 2, rim: 1, drip: s !== "estrela", shine: 1 }));
    }
    // atlas em prateleiras de até 760 px
    const AW = 760, r = [];
    let x = 0, y = 0, rowH = 0;
    for (const c of parts) {
      if (x + c.width > AW) { x = 0; y += rowH + 1; rowH = 0; }
      r.push([x, y, c.width, c.height]);
      x += c.width + 1;
      rowH = Math.max(rowH, c.height);
    }
    const at = document.createElement("canvas");
    at.width = AW;
    at.height = y + rowH;
    const ax = at.getContext("2d");
    parts.forEach((c, i) => ax.drawImage(c, r[i][0], r[i][1]));
    at.complete = true;
    return { im: at, r };
  }
  return { build };
})();
try {
  const nv = GRAFGEN.build();
  GRAF.im = nv.im;
  GRAF.r = nv.r;
  GRAF.use = GRAF.r.map(() => 0);
} catch (e) {
  console.warn("grafgen", e);
}
