/* Peças noir no criador de mapas. Roda por cima do jogo original, só nesta página de teste.
   - Aba NOIR: peças novas e objetos do protótipo noir.
   - Cada peça remasterizada entra na aba da original, com "· noir" no nome.
   - Módulos: paredes que emendam em qualquer largura e cor, laje, saídas de zumbi, casas que crescem.
   - Os 7 mapas do jogo recriados: cômodos em CÔMODOS (listas "· NOIR") e mapas inteiros em MEUS MAPAS. Casca vazia + peças soltas.
   - Tecla N (ou o botão): troca TODAS as peças, fundos, pisos e armas pela versão remasterizada, em qualquer mapa. */
(async () => {
  const B = "/prototypes/noir-assets/pecas/", img = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error("não carregou " + u)); i.src = u; });
  const N = window.NOIR = { on: false, fundo: () => false, piso: (f) => f, dentro() {}, fora: () => false };
  // protótipo: nada do que se faz aqui vai para a conta
  try { SAVE.save = () => {}; SAVE.push = () => {}; NET.startRun = () => {}; } catch (e) {}
  const [cat, folha, planos] = await Promise.all([fetch(B + "catalogo.json").then((r) => r.json()), img(B + "pecas.png"), fetch(B + "fundos.json").then((r) => r.json())]);
  const FU = {}; await Promise.all(planos.map(async (n) => { for (const p of ["dia", "noite"]) FU[n + "-" + p] = await img(B + "fundos/" + n + "-" + p + ".png"); }));
  const Q = new Map(cat.pecas.map((q) => [q.id, q])), O = MAPA.O, ORIG = {};

  // 8 peças do jogo (altar de velas, memorial, barracas e torre militares...) não dizem a força da luz; sem ela a luz nova recebe NaN e abre um buraco preto na tela
  for (const D of Object.values(O)) if (Array.isArray(D.luz) && !(D.luz[4] >= 0)) D.luz[4] = .7;

  /** Desenha o recorte q em (x, y) = canto de cima. Peça que muda de tamanho repete o miolo; as pontas não deformam. */
  function poe(c, q, x, y, w, h) {
    const [X, Y, W, H] = q.r; w = Math.max(2, Math.round(w || W)); h = Math.max(2, Math.round(h || H)); x = Math.round(x); y = Math.round(y);
    /** [origem, largura, destino, largura]: pontas inteiras e miolo repetido sem deformar, cortado onde as bordas casam (cx, cy do catálogo). */
    const eixo = (n, v, k) => { if (v === n) return [[0, n, 0, n]]; const [a, b] = k || [Math.round(n * .3), Math.round(n * .7)], m = b - a, fim = n - b, o = []; if (v < n) { const e = Math.ceil(v * a / (a + fim)); return v <= a + fim ? [[0, e, 0, e], [n - (v - e), v - e, e, v - e]] : [[0, v - fim, 0, v - fim], [b, fim, v - fim, fim]]; }
      o.push([0, a, 0, a]); let p = a; while (p < v - fim) { const l = Math.min(m, v - fim - p); o.push([a, l, p, l]); p += l; } o.push([b, fim, v - fim, fim]); return o; };
    c.imageSmoothingEnabled = false;
    for (const [a, b, A, L] of eixo(W, w, q.cx)) for (const [p, r, P0, K] of eixo(H, h, q.cy)) if (b > 0 && r > 0) c.drawImage(q.img || folha, X + a, Y + p, b, r, x + A, y + P0, L, K);
  }
  /** A mesma peça em outra cor: só a parte pintada da cor original muda, guardando luz e sujeira. */
  const TINTA = new Map();
  function tinge(q, de, para) {
    const ch = q.id + para; let t = TINTA.get(ch); if (t) return t; const [X, Y, W, H] = q.r, h = (r, g, b) => { const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m; return [d ? (M === r ? (g - b) / d + 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4) % 6 * 60 : 0, M ? d / M : 0, M / 255]; }, hex = (v) => [1, 3, 5].map((i) => parseInt(v.substr(i, 2), 16));
    const f = document.createElement("canvas"); f.width = W; f.height = H; const g = f.getContext("2d", { willReadFrequently: true }); g.drawImage(folha, X, Y, W, H, 0, 0, W, H); const d = g.getImageData(0, 0, W, H), a = d.data, D = h(...hex(de)), P0 = hex(para), pc = P0[0] * .3 + P0[1] * .59 + P0[2] * .11, P = P0.map((v) => (pc + (v - pc) * .62) * .9), pl = P[0] * .3 + P[1] * .59 + P[2] * .11, claro = []; let S = [], m = 0;
    for (let i = 0; i < a.length; i += 4) { if (a[i + 3] < 9) continue; const v = h(a[i], a[i + 1], a[i + 2]), dif = Math.abs((v[0] - D[0] + 540) % 360 - 180); if (D[1] > .2 ? dif < 38 && v[1] > .16 : v[1] < .28 && v[2] > .22) S.push(i); else if (v[1] < .3 && v[2] > .25) claro.push(i); }
    if (S.length < W * H * .08) S = claro; for (const i of S) { m += a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11; }
    m = m / (S.length || 1) || 1; for (const i of S) { const k = (a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11) / m * .85; for (let c = 0; c < 3; c++) a[i + c] = Math.min(255, Math.round((pl + (P[c] - pl) * .75) * k / 6) * 6); }
    g.putImageData(d, 0, 0); t = { id: ch, r: [0, 0, W, H], cx: q.cx, cy: q.cy, img: f }; if (TINTA.size > 300) TINTA.clear(); TINTA.set(ch, t); return t;
  }
  /** Grade ou cerca: um passo exato (poste a poste) repetido; duas lado a lado, com largura múltipla do passo, viram uma só. */
  const repete = (c, q, x, y, w, h) => { const p = q.passo; c.save(); c.beginPath(); c.rect(x, y - 4, w, h + 8); c.clip(); for (let a = 0; a < w; a += p) poe(c, q, x + a, y, p, h); c.restore(); };
  const estraga = (c, it, mat) => { if (it.est && it.est !== "a") try { CEN.gasta(c, it.est, it.s || 1, mat || "metal"); } catch (e) {} };
  const RUIM = new Set(["mancha-umidade", "ferrugem"]); // manchas transparentes: ficam como são
  /** Desenho remasterizado de D no lugar que o original ocupa. */
  const remaster = (D, q0) => (c, R, x, y, it) => {
    if (D.txt != null && it.txt !== D.txt) { const f = ORIG[D.id][0]; return N.gasto(c, x - 60, y - 260, (it.w || 120) + 360, 420, (g) => f(g, R, x, y, it)); } // letreiro do autor: letra do jogo, envelhecida
    const q = D.cor && it.cor && it.cor !== D.cor ? tinge(q0, D.cor, it.cor) : q0;
    q.o = q0.o; q.ox = q0.ox; q.oy = q0.oy; // mesmo centro e mesmo pé da original (na parede, mesmo alto)
    const [W0, H0] = q.o || [q.r[2], q.r[3]], w = q.r[2] + (D.w ? (it.w || D.w) - D.w : 0), h = q.r[3] + (D.h ? (it.h || D.h) - D.h : 0), pc = (q.ox + W0 / 2) * (D.w ? (it.w || D.w) / D.w : 1);
    poe(c, q, x + pc - w / 2, D.parede ? y + q.oy : y + q.oy + H0 - h, w, h); estraga(c, it, D.mat);
  };
  // as funções de ruído servem para piso e para gastar desenho sem versão noir
  let n = 0;
  for (const D of Object.values(O)) {
    const q = Q.get("r-" + D.id); if (!q || RUIM.has(D.id)) continue;
    const f = remaster(D, q); ORIG[D.id] = [D.fn, f];
    const op = Object.assign({}, D); for (const k of ["id", "cat", "nome", "fn"]) delete op[k];
    MAPA.def(D.cat, "nr-" + D.id, D.nome + " · noir", f, op); n++;
  }
  MAPA.CATS.splice(2, 0, ["noir", "NOIR"]);
  for (const q of cat.pecas) if (q.nova) MAPA.def("noir", "nz-" + q.id.slice(2), q.nome, (c, R, x, y, it) => {
    const f = q.cor && it.cor && it.cor !== q.cor ? tinge(q, q.cor, it.cor) : q; if (q.faixa) repete(c, f, x, y - it.h, it.w, it.h); else if (q.wm) poe(c, f, x, y - it.h, it.w, it.h); else poe(c, f, x - q.r[2] / 2, q.parede ? y : y - q.r[3]); estraga(c, it);
  }, Object.assign({}, q.parede && { parede: 1 }, q.tras && { tras: 1 }, q.luz && { luz: q.luz.length > 3 ? q.luz : q.luz.concat("#ffb868", .4) }, q.wm && { w: q.w, wm: q.wm, h: q.h, hm: q.hm, cor: q.cor, atras: 1 }));

  // fundos: o plano pronto se repete na largura pedida
  N.fundo = (c, nome, W, per) => { const f = N.on && FU[nome + "-" + (per === "noite" ? "noite" : "dia")]; if (!f) return false; const k = Math.max(1, Math.round(W / f.width)), l = W / k; c.imageSmoothingEnabled = false; for (let i = 0; i < k; i++) c.drawImage(f, Math.round(i * l), 60, Math.ceil(l), f.height); return true; };
  // pisos: a textura do jogo com menos cor, tons agrupados e manchas de uso
  const rui = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
  const suave = (x, y) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v); return (rui(a, b) * (1 - s) + rui(a + 1, b) * s) * (1 - t) + (rui(a, b + 1) * (1 - s) + rui(a + 1, b + 1) * s) * t; };
  N.piso = (f) => !N.on ? f : (x, j, FH) => { const p = f(x, j, FH), m = p[0] * .3 + p[1] * .59 + p[2] * .11, s = suave(x / 34, j / 7), g = suave(x / 9 + 50, j / 3), k = (s > .62 ? .74 : s > .5 ? .86 : 1) * (g > .72 ? .84 : 1) * .92; return [0, 1, 2].map((i) => Math.round((m + (p[i] - m) * .62) * k * [1.03, 1, .95][i] * 28) / 28); };

  // ---- módulos: tudo abaixo monta qualquer cômodo, em qualquer largura e cor
  const tela = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d", { willReadFrequently: true }); x.imageSmoothingEnabled = false; return [c, x]; };
  /** Desenha com fn numa folha à parte, tira cor, mancha e devolve: serve para o que não tem desenho noir próprio. */
  const gasto = N.gasto = (c, x, y, w, h, fn) => {
    x = Math.floor(x); y = Math.floor(y); w = Math.ceil(w); h = Math.ceil(h); if (w < 1 || h < 1) return; const [f, g] = tela(w, h); g.translate(-x, -y); fn(g); g.setTransform(1, 0, 0, 1, 0, 0);
    const d = g.getImageData(0, 0, w, h), a = d.data; for (let i = 0; i < a.length; i += 4) if (a[i + 3]) { const X = x + (i >> 2) % w, Y = y + ((i >> 2) / w | 0), m = a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11, s = suave(X / 9, Y / 7), k = (s > .7 ? .72 : s > .52 ? .86 : 1) * .9; for (let q = 0; q < 3; q++) a[i + q] = Math.round((m + (a[i + q] - m) * .6) * k * [1.03, 1, .94][q] / 9) * 9; }
    g.putImageData(d, 0, 0); c.imageSmoothingEnabled = false; c.drawImage(f, x, y);
  };
  const PAR = {}, TEX = new Map(), rgb = (h) => [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16)), lum = (r, g, b) => r * .3 + g * .59 + b * .11;
  await Promise.all((await fetch(B + "paredes.json").then((r) => r.ok ? r.json() : [])).map(async (k) => { PAR[k] = await img(B + "paredes/" + k + ".png"); }));
  /** Parede pronta na cor pedida. Só a tinta muda: tijolo aparente, mancha e trinca ficam. */
  function textura(tipo, cor) {
    const ch = tipo + cor; let f = TEX.get(ch); if (f) return f; const im = PAR[tipo], [t, g] = tela(im.width, im.height); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, t.width, t.height), a = d.data, C = rgb(cor); let m = 0, n = 0;
    for (let i = 0; i < a.length; i += 4) { m += lum(a[i], a[i + 1], a[i + 2]); n++; } m /= n; const L = Math.max(30, lum(...C)), cz = lum(...C);
    for (let i = 0; i < a.length; i += 4) { const M = Math.max(a[i], a[i + 1], a[i + 2]), s = M ? (M - Math.min(a[i], a[i + 1], a[i + 2])) / M : 0, k = tipo === "tijolo" ? .55 : Math.min(1, Math.max(0, (.34 - s) / .14)), l = lum(a[i], a[i + 1], a[i + 2]) / m * (.35 + .65 * Math.min(1, L / 150)); for (let q = 0; q < 3; q++) a[i + q] = Math.round((a[i + q] * (1 - k) + Math.min(255, (cz + (C[q] - cz) * .72) * l * .92 * (150 / Math.max(150, L)) ** .2) * k) / 6) * 6; }
    g.putImageData(d, 0, 0); if (TEX.size > 60) TEX.clear(); TEX.set(ch, t); return t;
  }
  /** Reveste um retângulo com módulos de 64 px de borda igual: sorteia a variação de cada um, então nem muro comprido mostra repetição. base = linha do chão. */
  const MOD = 64, reveste = N.reveste = (c, tipo, cor, x, y, w, h, x0 = x, base = y + h, sorte = 1) => {
    const t = textura(tipo, cor), H = t.height, V = t.width / MOD; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.imageSmoothingEnabled = false; let ant = -1;
    for (let b = base; b > y; b -= H) for (let i = Math.floor((x - x0) / MOD); x0 + i * MOD < x + w; i++) { let v = Math.floor(rui(i + 3, Math.round(x0) % 97 + b % 7 + sorte * 13) * V) % V; if (v === ant) v = (v + 3) % V; ant = v; c.drawImage(t, v * MOD, 0, MOD, H, x0 + i * MOD, b - H, MOD, H); }
    c.restore();
  };
  const escurece = (c, x, y, w, h, baixo) => { for (let j = 0; j < h; j += 3) { c.fillStyle = "rgba(8,6,10," + (.5 * (1 - j / h)).toFixed(2) + ")"; c.fillRect(x, baixo ? y + h - j - 3 : y + j, w, 3); } };
  N.dentro = (c, s, X, w) => { // parede de cômodo do autor
    const p = s.parede; if (!N.on || !PAR[p.tipo]) return; const top = CEIL + 12, rod = Math.min(p.rodape, WB - top - 20); reveste(c, p.tipo, p.cor, X, top, w, WB - top, X, WB);
    if (rod && PAR.azulejo) { reveste(c, "azulejo", p.r2, X, WB - rod, w, rod, X, WB); c.fillStyle = "#2a2420"; c.fillRect(X, WB - rod - 1, w, 1); c.fillStyle = "rgba(230,220,200,.35)"; c.fillRect(X, WB - rod, w, 1); }
    escurece(c, X, top, w, 27); escurece(c, X, WB - 24, w, 24, 1); c.fillStyle = "#1c1715"; c.fillRect(X, WB - 3, w, 3);
  };
  N.fora = (c, R, p, X, w) => { if (!N.on) return false; if (p.tipo === "tijolo" && PAR.tijolo) { reveste(c, "tijolo", "#8a4430", X, 150, w, WB - 150, X, WB); escurece(c, X, WB - 30, w, 30, 1); slab(c, R, X, X + w, 146, 5); return true; } return false; };
  // funções de estrutura do jogo com versão noir
  const troca = (nome, novo) => { const f = window[nome]; if (typeof f !== "function") return console.warn("noir: sem função", nome); window[nome] = function () { return N.on && novo.apply(this, arguments) !== false ? undefined : f.apply(this, arguments); }; return f; };
  troca("muro", (c, R, x, y, w, h, cor) => { if (!PAR.muro) return false; reveste(c, "muro", cor || "#8a857c", x, y, w, h, x, y + h); c.fillStyle = "#2a2622"; c.fillRect(x, y, w, 1); c.fillStyle = "rgba(235,225,205,.45)"; c.fillRect(x, y + 1, w, 2); escurece(c, x, y + h - Math.min(18, h >> 1), w, Math.min(18, h >> 1), 1); });
  troca("slab", (c, R, x0, x1, y, h, cor) => { if (!PAR.cimento) return false; h = h || 10; reveste(c, "cimento", cor || "#8a857c", x0, y, x1 - x0, h, 0, y + 200); c.fillStyle = "rgba(240,230,210,.4)"; c.fillRect(x0, y, x1 - x0, 1); c.fillStyle = "rgba(10,8,8,.55)"; c.fillRect(x0, y + h - 2, x1 - x0, 2); });
  const telhado = (id) => (c, x, y) => { const q = Q.get("r-" + id); if (!q || q.codigo) return false; poe(c, q, x, y - q.r[3]); };
  troca("waterTank", telhado("caixa-dagua")); troca("parabolica", telhado("parabolica")); troca("antenna", telhado("antena-tv"));
  const CASAS = ["nr-casinha", "nz-casa-a", "nz-casa-b", "nz-casa-c", "nz-casa-d"].filter((k) => O[k]);
  troca("houseBox", (c, R, x, top, w, cor, o) => { const t = CASAS[Math.abs(Math.round(x * 7 + w * 3)) % CASAS.length], yb = (o && o.yb) || WB; if (!t) return false; O[t].fn(c, R, x, yb, { t, w, h: yb - top, cor, s: 1 }); });
  for (const [k, cx] of [["escada", (c, R, e) => [Math.min(e.fx, e.tx) - 6, Math.min(e.yt, e.yb) - 34, Math.abs(e.tx - e.fx) + 12, Math.abs(e.yb - e.yt) + 40]], ["grade", (c, x0, x1, y) => [x0 - 2, y - 28, x1 - x0 + 4, 32]], ["pilar", (c, x, y0, y1) => [x - 8, y0 - 2, 16, y1 - y0 + 6]], ["piso", (c, R, x0, x1, y, o) => [x0 - 2, y - 2, x1 - x0 + 4, 18]]]) { const f = ANDAR[k]; ANDAR[k] = (c, ...a) => N.on ? gasto(c, ...cx(c, ...a), (g) => f(g, ...a)) : f(c, ...a); }
  for (const L of LEVELS) L.ends = L.ends.map((f) => (c, R, x0, x1) => N.on ? gasto(c, x0, 0, x1 - x0, VH, (g) => f(g, R, x0, x1)) : f(c, R, x0, x1));
  // saídas de zumbi: um desenho por tipo, no mesmo lugar e tamanho das do jogo
  const SAI_N = await fetch(B + "saidas.json").then((r) => r.ok ? r.json() : {}); await Promise.all(Object.keys(SAI_N).map(async (k) => { SAI_N[k].img = await img(B + "saidas/" + k + ".png"); })); SAI_N.door = SAI_N.window;
  troca("entry", (c, R, b) => { const q = SAI_N[b.look || "hole"]; if (!q) return false; c.imageSmoothingEnabled = false; c.drawImage(q.img, Math.round(b.x + q.dx), (b.py == null ? b.y : b.py) + q.pe - q.img.height); });
  // paredes também como peça solta, para puxadinho, fachada e divisória
  for (const [k, nome, cor] of [["reboco", "reboco", "#c9a86a"], ["muro", "muro rebocado", "#b8b0a0"], ["tijolo", "tijolo", "#8a4430"], ["cimento", "cimento", "#8a857c"], ["azulejo", "azulejo", "#c8d4d8"], ["madeira", "madeira", "#8a5a34"], ["listras", "papel de parede", "#8a6a5a"]]) if (PAR[k]) MAPA.def("noir", "nz-parede-" + k, "Parede de " + nome, (c, R, x, y, it) => { reveste(c, k, it.cor, x, y - it.h, it.w, it.h, x, y, it.s || 1); c.fillStyle = "rgba(240,230,210,.3)"; c.fillRect(x, y - it.h, it.w, 1); escurece(c, x, y - 14, it.w, 14, 1); }, { atras: 1, tras: 1, sorte: 1, w: 128, wm: [16, 12000], h: 126, hm: [16, 256], cor });

  // muro, parede e grade do jogo passam a usar os módulos: a peça estica sem denunciar emenda
  const MODU = { muro: ["muro"], "parede-tijolo": ["tijolo", "#8a4430"], "parede-bloco": ["tijolo", "#a8603c"], "parede-reboco": ["reboco"] }, GRADE = { alambrado: "nz-grade-alambrado-a", cerca: "nz-grade-tabua-a", "grade-contencao": "nz-grade-contencao-a", "grade-balcao": 0 };
  for (const id in MODU) { const [t, fixa] = MODU[id], D = O[id], P = O["nz-parede-" + t]; if (!D || !P || !ORIG[id]) continue; const f = (c, R, x, y, it) => t === "muro" ? window.muro(c, R, x, y - (it.h || D.h || 58), it.w || D.w, it.h || D.h || 58, it.cor || D.cor) : P.fn(c, R, x, y, Object.assign({}, it, { w: it.w || D.w, h: it.h || D.h || 126, cor: it.cor || fixa || D.cor || P.cor })); ORIG[id][1] = f; O["nr-" + id].fn = f; }
  for (const id in GRADE) { const G = O[GRADE[id]], D = O[id]; if (!G || !D || !ORIG[id]) continue; const f = (c, R, x, y, it) => G.fn(c, R, x, y, Object.assign({}, it, { w: it.w || D.w || G.w, h: it.h || D.h || G.h })); ORIG[id][1] = f; O["nr-" + id].fn = f; }

  // ---- mapas do jogo recriados: a casca de cada cômodo é uma pintura vazia; móveis, casas, carros e placas vêm soltos por cima
  const [SALAS, SOLTAS] = await Promise.all(["mapas.json", "itens.json"].map((f) => fetch(B + f).then((r) => r.ok ? r.json() : f[0] === "m" ? [] : {}))), CASCA = {}, MPS = {};
  await Promise.all(SALAS.map(async (k) => { CASCA[k] = await img(B + "mapas/" + k + ".png"); }));
  const noir1 = (L) => L.map((o, i) => o.k === "obj" && O["nr-" + o.t] ? Object.assign({}, o, { t: o.t === "casinha" ? CASAS[(i * 3 + Math.round(o.x / 60)) % CASAS.length] : "nr-" + o.t }) : o);
  // cada pintura é de um cômodo pronto do jogo, na ordem em que ele aparece no mapa dele
  const DE = {}, conta = {}; for (const q of Object.values(MAPA.PRONTOS)) if (q.mapa !== "adega") { const i = conta[q.mapa] = (conta[q.mapa] || 0) + 1; DE[q.z] = q.mapa + "_" + (i - 1); }
  for (const b in DE) {
    const im = CASCA[DE[b]], z = "nr-" + b, Z0 = ZONES[b], p = MAPA.PRONTOS[b]; if (!im || !Z0) continue;
    const Z = ZONES[z] = Object.assign({}, Z0, { noir: z, noir0: b, draw(c, R, q) { c.imageSmoothingEnabled = false; c.drawImage(im, q.x0, 0); }, itens: noir1((SOLTAS[DE[b]] || []).concat(MAPA.itensDe(b))) });
    MAPA.PRONTOS[z] = { z, mapa: p.mapa, mapaNome: p.mapaNome, nome: Z0.name, w: Z.w, fora: Z.out ? 1 : 0, noir: 1 };
  }
  // os mapas seguem os da campanha de hoje: cômodo pronto usa a pintura, cômodo montado no criador troca parede e peças pelas noir
  LEVELS.forEach((L) => { MPS[L.id] = MAPA.daCampanha(L.id).salas.map((s) => Object.assign({}, s, ZONES["nr-" + s.base] ? { base: "nr-" + s.base, itens: noir1((SOLTAS[DE[s.base]] || []).concat(s.itens)) } : { itens: noir1(s.itens) })); });
  const itens0 = MAPA.itensDe; MAPA.itensDe = (z) => ZONES[z] && ZONES[z].noir ? JSON.parse(JSON.stringify(ZONES[z].itens)) : itens0(z);
  // céu do Cristo: no lugar das nuvens chapadas, a estátua em contraluz, alinhada com o pedestal quando ele existe no mapa
  const CEU_CRISTO = (LEVELS.find((L) => L.id === "cristo") || {}).skyDraw;
  N.ceu = (m, c, w) => {
    if (!N.on || !m.skyDraw || m.skyDraw !== CEU_CRISTO) return false;
    const i = m.criador ? m.criador.salas.findIndex((q) => /cr_pedestal$/.test(q.base || "")) : -1, r = m.rooms[i], xc = r ? (r.x0 + r.x1) / 2 : m.w / 2;
    const cx = Math.round(Math.max(0, Math.min(w - VW, (xc - VW / 2) * (w - VW) / Math.max(1, m.w - VW))) + VW / 2), S0 = 1.3, y0 = 100;
    const forma = (dx, cor) => { c.fillStyle = cor; for (const L of [[[-15, 18], [15, 18], [13, 60], [15, 92], [25, 232], [-25, 232], [-15, 92], [-13, 60]], [[-14, 17], [-70, 18], [-104, 20], [-116, 21], [-116, 25], [-104, 27], [-98, 31], [-84, 28], [-64, 30], [-52, 37], [-40, 36], [-26, 46], [-13, 52]], [[14, 17], [70, 18], [104, 20], [116, 21], [116, 25], [104, 27], [98, 31], [84, 28], [64, 30], [52, 37], [40, 36], [26, 46], [13, 52]], [[-5, 8], [5, 8], [8, 19], [-8, 19]], [[-6, -1], [-3, -5], [3, -5], [6, -1], [6, 8], [4, 12], [-4, 12], [-6, 8]]]) { // varre linha a linha, para a borda ficar em pixel duro
      const P = L.map(([x, y]) => [cx + dx + x * S0, y0 + y * S0]), a = Math.floor(Math.min(...P.map((q) => q[1]))), b = Math.ceil(Math.max(...P.map((q) => q[1])));
      for (let y = a; y < b; y++) { const X = []; P.forEach((q, k) => { const z = P[(k + 1) % P.length], v = y + .5; if ((q[1] <= v) !== (z[1] <= v)) X.push(q[0] + (v - q[1]) / (z[1] - q[1]) * (z[0] - q[0])); }); X.sort((u, v) => u - v); for (let k = 0; k + 1 < X.length; k += 2) c.fillRect(Math.round(X[k]), y, Math.max(1, Math.round(X[k + 1]) - Math.round(X[k])), 1); }
    } };
    c.save(); forma(-1, "#a8463c"); forma(0, "#17101c"); // fio de luz de um lado, corpo escuro
    c.fillStyle = "#2a1a28"; for (let k = -3; k <= 3; k++) for (let y = 66; y < 230; y += 1) if ((y * 7 + k * 13) % 11 > 3) c.fillRect(Math.round(cx + k * (3 + y / 60) * S0), Math.round(y0 + y * S0), 1, 1); // pregas do manto
    c.restore(); return true;
  };
  // paisagem de cada mapa, nos três planos remasterizados; sem isto o jogo usaria o fundo automático antigo
  const PAISAGEM = { adega: ["cristo", "morro", "casas"], lava: ["skyline", "conjunto", "lajes"], quadra: ["morros", "predios", "campo"], laje: ["pao", "morro", "lajes"], cristo: ["mar", "mata", "arvores"], copa: ["pao", "orla", "palmeiras"], lapa: ["morros", "arcos", "sobrados"] };
  const poeFundo = (j, id) => { const t = PAISAGEM[id]; j.salas.forEach((q) => { q.nev = 0; }); /* sem a neblina roxa: o ar é da luz */ if (t) j.salas.forEach((q) => { if (MAPA.ehFora(q)) q.fd = FUNDO.limpa({ longe: t[0], meio: t[1], perto: t[2], s: 7 }); }); return j; };
  N.MAPAS = LEVELS.filter((L) => SALAS.length && MPS[L.id].length === MAPA.daCampanha(L.id).salas.length).map((L) => ({ id: L.id, nome: L.name, copia() { if (!N.on) N.liga(true); const j = MAPA.daCampanha(L.id); j.nome = (L.name + " NOIR").slice(0, 28); j.salas = JSON.parse(JSON.stringify(MPS[L.id])); return MAPA.limpa(poeFundo(j, L.id)); } }));

  const ARMAS = []; // [recorte do jogo, desenho original, remaster]
  for (const q of cat.pecas) if (q.arma) for (const k of [q.arma + ".padrao@2", q.arma + ".padrao"]) { const c = ARM.cut[k]; if (!c || !c.getContext) continue; const o = document.createElement("canvas"); o.width = c.width; o.height = c.height; o.getContext("2d").drawImage(c, 0, 0); ARMAS.push([c, o, q]); }

  // máquinas de perk e barraca do armeiro do protótipo noir; galão, barril e lixeira com menos cor
  const MAQ = {}; await Promise.all(Object.keys(PERKS).map(async (k) => { const f = B + "novas-grande/proto-maq_" + k + ".png"; try { MAQ[k] = await img(f); } catch (e) { console.warn("noir: sem máquina", k); } }));
  const LOJA = Q.get("n-proto-loja"), maq0 = window.perkMachine, base0 = window.stallBase, topo0 = window.stallTop, dyn0 = window.drawDynp0;
  window.perkMachine = function (c, R, x, y, id) { const f = N.on && MAQ[id]; if (!f) return maq0(c, R, x, y, id); c.imageSmoothingEnabled = false; c.drawImage(f, Math.round(x + 14 - f.width / 2), y - f.height); };
  window.stallBase = function (c, R, x, y) { if (N.on && LOJA) poe(c, LOJA, x + 40 - LOJA.r[2] / 2, y - LOJA.r[3]); else base0(c, R, x, y); };
  window.stallTop = function (c, x, y, t, open) { if (!(N.on && LOJA)) return topo0(c, x, y, t, open); if (open < 1) { c.save(); c.fillStyle = "#14100e"; c.globalAlpha *= .55 * (1 - open); c.fillRect(x - 10, y - 62, 100, 40); c.restore(); } };
  window.drawDynp0 = function (c, o, flash) { if (!N.on) return dyn0(c, o, flash); const f = c.filter; c.filter = "saturate(.55) brightness(.82) sepia(.15)"; try { dyn0(c, o, flash); } finally { c.filter = f || "none"; } };

  const bt = document.createElement("button"); bt.style.cssText = "position:fixed;right:8px;top:8px;z-index:99999;font:12px monospace;padding:6px 10px;background:#1b1712;color:#e0b060;border:1px solid #6b5230;cursor:pointer";
  N.liga = (v) => {
    N.on = !!v; for (const id in ORIG) O[id].fn = ORIG[id][N.on ? 1 : 0];
    for (const [c, o, q] of ARMAS) { const x = c.getContext("2d"); x.clearRect(0, 0, c.width, c.height); if (N.on) { x.imageSmoothingEnabled = false; x.drawImage(folha, ...q.r, 0, 0, c.width, c.height); } else x.drawImage(o, 0, 0); }
    FUNDO.zera(); N.limpa(); bt.textContent = "NOIR (N): " + (N.on ? "LIGADO" : "desligado");
    try { const E = MAPA.editor.E; if (E.on) { E.mm = null; MAPA.editor.refaz(); } } catch (e) { console.warn("noir", e); }
  };
  /** O jogo guarda cada peça desenhada; a memória dele só esvazia quando chega mídia nova. */
  N.limpa = () => { const g = GRA.ok; GRA.ok = !g; MAPA.recorta("noir-limpa", 4, 4, 1, 1, () => {}); GRA.ok = g; MAPA.recorta("noir-limpa", 4, 4, 1, 1, () => {}); };
  bt.onclick = () => { N.liga(!N.on); bt.blur(); }; document.body.appendChild(bt);
  addEventListener("keydown", (e) => { if (e.code === "KeyN" && !e.ctrlKey && !e.metaKey && !/INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName || "")) N.liga(!N.on); });
  // o céu pintado já tem nuvens: as animadas, de desenho chapado, não entram por cima
  const nuv0 = FXV.cloudSpr, vazio = document.createElement("canvas"); vazio.width = vazio.height = 8; FXV.cloudSpr = function () { const q = nuv0.apply(this, arguments); return N.on ? Array.isArray(q) ? q.map(() => vazio) : vazio : q; };
  N.liga(true); N.pronto = { remaster: n, novas: cat.pecas.filter((q) => q.nova).length, armas: ARMAS.length, comodos: SALAS.length, paredes: Object.keys(PAR).length, saidas: Object.keys(SAI_N).length, mapas: N.MAPAS.length }; console.log("noir pronto", JSON.stringify(N.pronto));
})().catch((e) => console.error("noir", e));
