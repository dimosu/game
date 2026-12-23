/* ==== GRA v29.74: grafites do criador de mapas ====
   Letra de verdade (bolha, bloco, pincel, gótico, marcador) montada na hora com o texto e as cores do autor, 17 figuras e
   murais prontos. As letras são só máscaras (media/grafite/letras.png) e as figuras já vêm em pixel art (figuras.png); os
   dois saem de tools/grafite/gerar.js. Se as imagens não carregarem, a peça fica sem desenho e o jogo segue. */
const GRA = window.GRA = (() => {
  const AT = /*ATLAS*/null;
  const G = { ok: 0 }, bits = {};
  const INKC = [21, 14, 28];
  const abre = (n, fim) => { const im = new Image(); im.onload = () => fim(im); im.onerror = () => console.warn("grafite: não abriu " + n); im.src = "media/grafite/" + n + ".png"; };
  let falta = 2, FI = null;
  const pronto = () => { if (--falta) return; G.ok = 1; for (const k in LAYERS) if (LAYERS[k] && MAPS[k] && MAPS[k].criador) delete LAYERS[k]; };
  abre("letras", (im) => { const [, x] = mkCanvas(im.width, im.height); x.drawImage(im, 0, 0); bits.w = im.width; bits.d = x.getImageData(0, 0, im.width, im.height).data; pronto(); });
  abre("figuras", (im) => { FI = im; pronto(); });

  // ---------------------------------------------------------------- letras
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  /** Rampa de tinta: sombra puxa para o frio, luz para o quente. */
  const rampa = (h) => { const c = rgb(h), m = (t, f) => c.map((v, i) => Math.round(v + (t[i] - v) * f)); return [m([40, 10, 70], 0.55), m([50, 20, 90], 0.26), c, m([255, 236, 170], 0.38), m([255, 252, 236], 0.76)]; };
  const letra = (est, ch) => AT.letras[est][ch] || AT.letras[est][ch.normalize("NFD")[0]];
  /** Aumenta a mancha em r px (redondo). */
  function gorda(a, W, H, r) {
    const o = new Uint8Array(W * H), V = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + 1) V.push(y * W + x);
    for (let i = 0; i < a.length; i++) if (a[i]) for (const v of V) { const j = i + v; if (j >= 0 && j < o.length) o[j] = 1; }
    return o;
  }
  const ESTILO = {
    bolha: { junta: -4, pula: 3, borda: 1, bloco: 4, nuvem: 1, brilho: 1, pinga: 0.03 },
    bloco: { junta: -2, pula: 1, borda: 1, bloco: 6, nuvem: 0, brilho: 1, pinga: 0.02 },
    pincel: { junta: 0, pula: 2, borda: 0, bloco: 2, nuvem: 0, brilho: 0, pinga: 0.05, risco: 1 },
    gotico: { junta: 0, pula: 0, borda: 1, bloco: 3, nuvem: 0, brilho: 1, pinga: 0.04 },
    marcador: { junta: -1, pula: 1, borda: 1, bloco: 2, nuvem: 1, brilho: 0, pinga: 0.02 }
  };
  const FEITO = new Map();
  /** Grafite com texto: devolve um canvas cortado no desenho. cor = tinta da letra, cor2 = contorno e nuvem. */
  function escreve(txt, est, cor, cor2, s, op = {}) {
    if (!G.ok) return null;
    txt = String(txt || "").toUpperCase().slice(0, 24); if (!txt.trim()) txt = "Z";
    const ch = [txt, est, cor, cor2, s, op.limpo ? 1 : 0].join("|"), tem = FEITO.get(ch);
    if (tem) return tem;
    const E = ESTILO[est], R = RNG(s * 131 + 7), linhas = txt.length > 9 && txt.includes(" ") ? parte(txt) : [txt], M = 16;
    const larg = (t) => [...t].reduce((n, q) => { const g = letra(est, q); return n + (g ? g[2] + E.junta : 11); }, 0) - E.junta;
    const LW = Math.max(...linhas.map(larg)), LH = 41, W = LW + M * 2 + E.bloco, H = linhas.length * LH + M * 2 + 14, N = W * H;
    const corpo = new Uint8Array(N), dono = new Uint8Array(N);
    let n = 0;
    linhas.forEach((t, li) => {
      let x = M + Math.round((LW - larg(t)) / 2); const base = M + 36 + li * LH, k = t.length;
      [...t].forEach((q, i) => {
        const g = letra(est, q); if (!g) { x += 11; return; }
        // a palavra faz um arco leve e cada letra pula um pouco, como na parede
        const arco = est === "bolha" || est === "bloco" ? -Math.round(Math.sin(Math.PI * (i + 0.5) / k) * 3) : 0, dy = base - g[4] + arco + (E.pula ? R.i(-E.pula, E.pula) : 0);
        n = n % 250 + 1;
        for (let b = 0; b < g[3]; b++) for (let a = 0; a < g[2]; a++) if (bits.d[((g[1] + b) * bits.w + g[0] + a) * 4 + 3]) { const X = x + a, Y = dy + b; if (X > 0 && Y > 0 && X < W - 1 && Y < H - 1) { corpo[Y * W + X] = 1; dono[Y * W + X] = n; } }
        x += g[2] + E.junta;
      });
    });
    if (E.risco) { const y = M + 36 + (linhas.length - 1) * LH + 5; for (let i = 0; i < LW + 8; i++) { const h = Math.round(3 - i / LW * 2.6), Y = y - Math.round(Math.sin(i / LW * 2.6) * 4); for (let j = 0; j < Math.max(1, h); j++) corpo[(Y + j) * W + M - 4 + i] = 1; } }
    const P = rampa(cor), Q = rampa(cor2), sai = new Uint8ClampedArray(N * 4);
    const put = (i, k, a = 255) => { sai[i * 4] = k[0]; sai[i * 4 + 1] = k[1]; sai[i * 4 + 2] = k[2]; sai[i * 4 + 3] = a; };
    // corte entre letras encostadas: a de cima (da direita) ganha uma linha de tinta na beira
    const corte = new Uint8Array(N);
    for (let i = W + 1; i < N - W - 1; i++) if (corpo[i]) for (const v of [1, W, W + 1, 1 - W]) if (corpo[i + v] && dono[i + v] > dono[i]) { corte[i] = 1; break; }
    const tinta = gorda(corpo, W, H, 2), fundo = new Uint8Array(N);
    for (let i = 0; i < N; i++) if (tinta[i]) for (let k = 0; k <= E.bloco; k++) { const j = i + k * W + k; if (j < N && i % W + k < W) fundo[j] = Math.max(fundo[j], k ? 1 : 2); }
    const fora = E.borda ? gorda(fundo.map((v) => v ? 1 : 0), W, H, 2) : null;
    if (E.nuvem && !op.limpo) { // nuvem de spray atrás
      const nu = new Uint8Array(N);
      for (let q = 0; q < W / 11; q++) { const cx = M + R() * (W - M * 2), cy = H / 2 - 4 + (R() - 0.5) * (H - 46), r = 11 + R() * 8; for (let y = Math.max(1, cy - r | 0); y < Math.min(H - 1, cy + r); y++) for (let x = Math.max(1, cx - r | 0); x < Math.min(W - 1, cx + r); x++) if ((x - cx) ** 2 + (y - cy) ** 2 < r * r) nu[y * W + x] = 1; }
      const nb = gorda(nu, W, H, 1);
      for (let i = 0; i < N; i++) if (nb[i]) put(i, nu[i] ? (i / W | 0) > H * 0.6 && (i % W + (i / W | 0)) % 2 ? Q[0] : Q[1] : Q[0]);
    }
    if (fora) for (let i = 0; i < N; i++) if (fora[i]) put(i, Q[4]);
    for (let i = 0; i < N; i++) if (fundo[i]) put(i, fundo[i] === 2 ? INKC : E.bloco > 2 && !tinta[i] ? ((i % W) - (i / W | 0) + 999) % 5 === 0 ? Q[0] : Q[1] : INKC);
    if (E.bloco > 2) for (let i = 0; i < N - W - 1; i++) if (fundo[i] === 1 && !tinta[i] && (!fundo[i + 1] || !fundo[i + W] || !fundo[i + W + 1])) put(i, INKC);
    // tinta escorrendo
    for (let x = 0; x < W; x++) if (R() < E.pinga) { let y = H - 1; while (y > 0 && !fundo[y * W + x]) y--; if (y > 0) for (let k = 1, m = R.i(4, 12); k < m && y + k < H; k++) { put((y + k) * W + x, INKC); if (k > m - 3 && x + 1 < W) put((y + k) * W + x + 1, INKC); } }
    // tinta da letra: faixas com pontilhado na troca, luz na quina de cima e à esquerda, sombra embaixo e à direita
    const alto = {}; for (let i = 0; i < N; i++) if (corpo[i]) { const d = dono[i], y = i / W | 0, q = alto[d] || (alto[d] = [y, y]); if (y < q[0]) q[0] = y; if (y > q[1]) q[1] = y; }
    for (let i = 0; i < N; i++) if (corpo[i]) {
      if (corte[i]) { put(i, INKC); continue; }
      const y = i / W | 0, x = i % W, [a, b] = alto[dono[i]], t = (y - a) / Math.max(1, b - a), f = t * 3 + ((x + y) % 2 ? 0.16 : -0.16);
      let k = f < 0.95 ? 3 : f < 2.15 ? 2 : 1;
      if (E.bloco > 2) { if (!corpo[i + W] || !corpo[i + 1] || corte[i + 1]) k = Math.max(0, k - 1); if (!corpo[i - W] || !corpo[i - 1] && t < 0.7) k = Math.min(4, k + 1); }
      put(i, P[k]);
    }
    if (E.brilho) for (const d in alto) { // risco de luz por dentro, perto da quina
      const a = alto[d][0]; let feito = 0;
      for (let y = a + 4; y < a + 12 && feito < 5; y++) for (let x = 2; x < W - 4; x++) { const i = y * W + x; if (dono[i] == d && corpo[i] && !corpo[i - 4] !== !corpo[i - 3] && corpo[i - 3] && corpo[i + 3]) { put(i, [255, 255, 248]); if (feito < 2) put(i + 1, [255, 255, 248]); feito++; break; } }
    }
    if (!op.limpo) for (let k = 0; k < W / 9; k++) { const i = (R.i(2, H - 3)) * W + R.i(2, W - 3); if (!sai[i * 4 + 3]) { put(i, Q[1]); if (R() < 0.3) { put(i + 1, Q[1]); put(i + W, Q[1]); put(i + W + 1, Q[1]); } } }
    const [c, x] = mkCanvas(W, H); x.putImageData(new ImageData(sai, W, H), 0, 0);
    const o = corta(c);
    if (FEITO.size > 160) FEITO.clear();
    FEITO.set(ch, o);
    return o;
  }
  function parte(t) { const p = t.split(" "); let m = 1, d = 1e9; for (let i = 1; i < p.length; i++) { const e = Math.abs(p.slice(0, i).join(" ").length - p.slice(i).join(" ").length); if (e < d) { d = e; m = i; } } return [p.slice(0, m).join(" "), p.slice(m).join(" ")]; }
  function corta(c) {
    const W = c.width, H = c.height, d = c.getContext("2d").getImageData(0, 0, W, H).data; let a = W, b = 0, t = H, u = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { a = Math.min(a, x); b = Math.max(b, x); t = Math.min(t, y); u = Math.max(u, y); }
    if (b < a) return c;
    const [o, x] = mkCanvas(b - a + 1, u - t + 1); x.drawImage(c, -a, -t); return o;
  }
  const figura = (c, k, x, y) => { const q = AT.figuras[k]; if (G.ok) c.drawImage(FI, q[0], q[1], q[2], q[3], Math.round(x), Math.round(y), q[2], q[3]); };
  const mede = (k) => AT.figuras[k];

  // ---------------------------------------------------------------- sorteio (peça "Grafite", parede pronta)
  const FALA = ["CRIA", "FAVELA", "PAZ", "ZN", "MORRO", "QUEBRADA", "RESISTE", "VIVO", "BAILE", "021", "FÉ", "SONHA", "LAJE", "SALVE", "TAMO JUNTO", "FELAS Z", "SAMBA", "FUNK", "SÓ VITÓRIA", "HELL", "AXÉ", "RESPEITA", "É NÓIS", "ZONA NORTE", "LUZ", "CORRE", "ASA", "TROPA"];
  const PAR = [["#ff3d8b", "#28c8e8"], ["#ffc81f", "#e0283a"], ["#5ad04a", "#7a3df0"], ["#28b8e8", "#ff8a2a"], ["#ff7a2a", "#3a4ac0"], ["#b45aff", "#ffd22a"], ["#f4ecdc", "#e0283a"], ["#2ad0a0", "#c0287a"], ["#e8344a", "#f4d8a0"], ["#c8d0dc", "#2a6ae0"]];
  const NOMES = ["bolha", "bloco", "pincel", "gotico", "marcador"];
  const umDe = (R, L) => L[Math.min(L.length - 1, R() * L.length | 0)];
  /** Lista de grafites para as paredes prontas, no formato do GRAF ({ im, r }). */
  let LISTA = null;
  function atlas() {
    if (!G.ok) return null;
    if (LISTA) return LISTA;
    const R = RNG(2971), P = FALA.map((t, i) => { const k = PAR[i % PAR.length]; return escreve(t, t.length > 8 ? umDe(R, ["pincel", "marcador", "gotico"]) : NOMES[i % 5], k[0], k[1], i + 3); });
    for (const k in AT.figuras) { const q = AT.figuras[k], [c, x] = mkCanvas(q[2], q[3]); figura(x, k, 0, 0); P.push(c); }
    let x = 0, y = 0, h = 0; const r = [];
    for (const c of P) { if (x + c.width > 900) { x = 0; y += h + 1; h = 0; } r.push([x, y, c.width, c.height]); x += c.width + 1; h = Math.max(h, c.height); }
    const [im, g] = mkCanvas(900, y + h); P.forEach((c, i) => g.drawImage(c, r[i][0], r[i][1])); im.complete = true;
    return LISTA = { im, r };
  }
  /** Lista nova com a conta zerada, só com os que cabem na altura: a mesma montagem sorteia sempre os mesmos. Vazia (null) enquanto a imagem não abriu. */
  const lista = (alt = 999) => { const A = atlas(); if (!A) return null; const r = A.r.filter((q) => q[3] <= alt); return { im: A.im, r, use: r.map(() => 0) }; };
  return Object.assign(G, { escreve, figura, mede, atlas, lista, AT, FALA, PAR, NOMES, umDe });
})();
(() => {
  const { peca, letra, reboco } = CEN, r = P.r, { umDe } = GRA;
  MAPA.CATS.splice(MAPA.CATS.findIndex((q) => q[0] === "graf") + 1, 0, ["grafite", "GRAFITES"]);
  const F = (id, nome, fn, o) => peca("grafite", id, nome, fn, Object.assign({ parede: 1, mat: "decal", semOl: 1, camada: "meio" }, o));
  const poe = (c, f, x, y) => { if (f) c.drawImage(f, x, y); };
  // --- com o texto do autor
  for (const [id, nome, cor, cor2, txt] of [["bolha", "Letra bolha", "#ff3d8b", "#28c8e8", "CRIA"], ["bloco", "Letra bloco 3D", "#ffc81f", "#e0283a", "MORRO"], ["pincel", "Tag de pincel", "#28b8e8", "#f4ecdc", "FAVELA"], ["gotico", "Letra gótica", "#f4ecdc", "#7a3df0", "QUEBRADA"], ["marcador", "Letra de marcador", "#5ad04a", "#ff8a2a", "É NÓIS"]])
    F("gr-" + id, nome, (c, R, x, y, it) => poe(c, GRA.escreve(it.txt, id, it.cor, it.cor2 || cor2, it.s % 997), x, y), { txt, max: 24, cor, cor2, sorte: 1 });
  // as duas peças antigas: mesmo id, desenho novo e sorteado
  Object.assign(MAPA.O.grafite, { cat: "grafite", nome: "Grafite sorteado", fn: (c, R, x, y, it) => { const q = RNG(it.s * 53 + 11), k = umDe(q, GRA.PAR); poe(c, GRA.escreve(umDe(q, GRA.FALA), umDe(q, GRA.NOMES), k[0], k[1], it.s % 997), x, y); }, semOl: 1 });
  Object.assign(MAPA.O.pixo, { cat: "grafite", nome: "Tag sorteada", fn: (c, R, x, y, it) => { const q = RNG(it.s * 71 + 5), k = umDe(q, ["#1c1424", "#c0262a", "#f4ecdc", "#2a5ac0", "#2f8a4e"]); poe(c, GRA.escreve(umDe(q, GRA.FALA), umDe(q, ["pincel", "marcador"]), k, k === "#1c1424" ? "#8a7aa0" : "#1c1424", it.s % 997, { limpo: 1 }), x, y); }, semOl: 1 });
  // --- figuras
  for (const k in GRA.AT.figuras) F("fig-" + k, GRA.AT.nomes[k], (c, R, x, y) => { const q = GRA.mede(k); GRA.figura(c, k, x, y); if (!GRA.ok) r(c, x, y, q[2], q[3], "#5a5060"); });
  // --- murais: fundo pintado na parede, figura e letra
  const faixa = (c, x, y, w, h, L) => { const n = L.length - 1; for (let j = 0; j < h; j++) { const t = j / h * n, i = Math.min(n - 1, t | 0), f = t - i; for (let a = 0; a < w; a += 2) r(c, x + a, y + j, 2, 1, ((a >> 1) + j) % 2 ? L[f > 0.35 ? i + 1 : i] : L[f > 0.65 ? i + 1 : i]); } };
  const beira = (c, R, x, y, w, h) => { for (let i = 0; i < w; i += 3) { c.clearRect(x + i, y, 3, R.i(0, 3)); const b = R.i(0, 3); c.clearRect(x + i, y + h - b, 3, b); } for (let j = 0; j < h; j += 3) { c.clearRect(x, y + j, R.i(0, 3), 3); const b = R.i(0, 3); c.clearRect(x + w - b, y + j, b, 3); } };
  const casas = (c, R, x, b, w, K, a) => { for (let i = 0; i < w; i += 9) { const h = Math.round(a * (0.5 + 0.5 * Math.sin(i / w * 5 + 0.8)) + R.i(8, 16)), k = umDe(R, K); r(c, x + i, b - h, 11, h, k); r(c, x + i, b - h, 11, 2, shade(k, 0.3)); r(c, x + i + 9, b - h, 2, h, shade(k, -0.3)); for (let j = 5; j < h - 4; j += 8) { r(c, x + i + 2, b - h + j, 2, 3, R() < 0.5 ? "#ffe07a" : shade(k, -0.5)); r(c, x + i + 6, b - h + j, 2, 3, R() < 0.4 ? "#ffe07a" : shade(k, -0.5)); } } };
  const M = (id, nome, txt, est, cor, cor2, w0, h, fn) => F("mural-" + id, nome, (c, R, x, y, it) => { const f = GRA.escreve(it.txt, est, it.cor, it.cor2 || cor2, it.s % 997, { limpo: 1 }), q = RNG(it.s * 37 + 3); c.save(); c.beginPath(); const w = Math.max(w0, fn.lado(f ? f.width : 80)); c.rect(x, y, w, h); c.clip(); fn(c, q, x, y, w, h, f); beira(c, q, x, y, w, h); c.restore(); }, { txt, max: 18, cor, cor2, sorte: 1 });
  const mural = (lado, fn) => Object.assign(fn, { lado });
  M("zumbi", "Mural: zumbi e nome", "FELAS Z", "bloco", "#7ed04a", "#7a3df0", 210, 96, mural((n) => n + 116, (c, R, x, y, w, h, f) => {
    faixa(c, x, y, w, h, ["#2a1248", "#5a1e6a", "#a82a6a", "#e8584a"]); for (let i = 0; i < 40; i++) r(c, x + R.i(2, w - 3), y + R.i(2, h >> 1), 1, 1, "#f4d8ff"); casas(c, R, x, y + h, w, ["#241038", "#30164a", "#3a1a50"], 14);
    GRA.figura(c, "zumbi", x + 8, y + 14); if (f) c.drawImage(f, x + 102, y + Math.round((h - f.height) / 2)); }));
  M("sol", "Mural: pôr do sol no morro", "MORRO", "pincel", "#fff4d8", "#c0264a", 220, 100, mural((n) => n + 40, (c, R, x, y, w, h, f) => {
    faixa(c, x, y, w, h, ["#3a1a6a", "#c0305a", "#ff7a3a", "#ffd05a"]); P.circle(c, x + (w >> 1), y + 52, 27, "#ffb03a"); P.circle(c, x + (w >> 1), y + 52, 24, "#ffe48a"); casas(c, R, x, y + h, w, ["#c04a2a", "#d98a2a", "#3f74b0", "#3f8a5a", "#b83a5a", "#8a5ac0"], 26);
    if (f) c.drawImage(f, x + (w - f.width >> 1), y + 8); }));
  M("baile", "Mural: baile", "HOJE TEM BAILE", "marcador", "#ffd22a", "#7a3df0", 250, 104, mural((n) => n + 156, (c, R, x, y, w, h, f) => {
    faixa(c, x, y, w, h, ["#0e1240", "#1c1a6a", "#5a1e9a"]); for (let i = 0; i < 6; i++) { const a = x + w * (i + 0.5) / 6; c.globalAlpha = 0.3; for (let j = 0; j < h; j++) r(c, Math.round(a + (i - 2.5) * j * 0.22 - j * 0.1), y + j, Math.max(2, j * 0.2 | 0), 1, ["#ff3d8b", "#28d0f0", "#ffd22a"][i % 3]); c.globalAlpha = 1; }
    GRA.figura(c, "caixa", x + 6, y + 20); GRA.figura(c, "boombox", x + w - 74, y + h - 54); if (f) c.drawImage(f, x + 80, y + Math.max(2, (h - f.height >> 1) - 4)); }));
  M("mar", "Mural: capivara na praia", "SUAVE", "bolha", "#ffd22a", "#1a6ab0", 220, 100, mural((n) => n + 112, (c, R, x, y, w, h, f) => {
    faixa(c, x, y, w, 58, ["#28a8e0", "#7ad8f0", "#c8f4f0"]); for (const [a, l, q] of [[w * 0.62, 70, 40], [w * 0.86, 46, 28], [w * 0.4, 50, 18]]) for (let i = -l; i < l; i++) { const t = q * Math.cos(i / l * 1.57) ** 0.7; r(c, Math.round(x + a + i), Math.round(y + 58 - t), 1, Math.ceil(t), i < 0 ? "#3f9a6a" : "#2a7a5a"); }
    r(c, x, y + 56, w, 20, "#1a78c0"); for (let i = 0; i < w / 5; i++) r(c, x + R.i(0, w), y + R.i(58, 73), R.i(4, 12), 1, "#8ae0f8"); r(c, x, y + 75, w, 2, "#ffffff"); r(c, x, y + 77, w, h, "#f0d08a"); P.speck(c, R, x, y + 78, w, h - 78, ["#d0a85a", "#ffeab0"], w); GRA.figura(c, "capivara", x + 8, y + 26); if (f) c.drawImage(f, x + 100, y + Math.round((h - f.height) / 2) - 4); }));
  M("fe", "Mural: anjo do morro", "FÉ", "gotico", "#ffffff", "#c08a1a", 190, 104, mural((n) => Math.max(n + 30, 150), (c, R, x, y, w, h, f) => {
    faixa(c, x, y, w, h, ["#1a4aa0", "#3a8ad8", "#a8dcf4"]); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28; for (let q = 20; q < 120; q++) if ((q + i) % 2) r(c, Math.round(x + w / 2 + Math.cos(a) * q), Math.round(y + 34 + Math.sin(a) * q), 2, 1, "#fff0a0"); } casas(c, R, x, y + h, w, ["#1a3a78", "#24508e", "#2a5a9a"], 16);
    GRA.figura(c, "anjo", x + (w - GRA.mede("anjo")[2] >> 1), y + 6); if (f) c.drawImage(f, x + (w - f.width >> 1), y + h - f.height - 2); }));
})();
