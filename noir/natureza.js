// NATUREZA: o que vive e se mexe no cenário (window.NATUREZA). Vento no mato, nas árvores e no varal; capim novo no pé do muro; rato, barata, pombo, gato,
// morcego, mariposa, mosca, vaga-lume, urubu e siri; vulto de zumbi em cima dos telhados; helicóptero com holofote; pó no facho da lâmpada e curto na fiação.
// Tudo foge de tiro, explosão e de quem corre. É só desenho: ninguém daqui machuca, bloqueia ou vale ponto, e nada vai pela rede (cada aparelho tem os seus).
// O que mora em cada lugar sai do mapa e da posição (sempre igual); quantos aparecem ao mesmo tempo sai de LEVE.nivel.
// Bicho não brota nem some no ar: entra e sai pela beira da tela, pelo céu, por trás de peça grande ou por buraco na areia.
"use strict";
window.NATUREZA = (() => {
  const K = 90 / 62, G0 = 322, R = Math.random, PI = Math.PI, TAU = PI * 2, S_ = Math.sin, C_ = Math.cos, cl = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k, rnd = (a, b) => a + (b - a) * R(), pick = (a) => a[R() * a.length | 0];
  const acaso = (n) => { const v = S_(n * 91.733 + 7.31) * 43758.547; return v - Math.floor(v); };
  const X = { on: true, bichos: [], luzes: 0 }; let t = 0, tAnt = 0, mapaId = "", lugares = new Map(), nomes = null, folha = null, B = X.bichos, relogio = {}, mola = new Map(), heli = null, vulto = [], po = [];
  // quanto cabe em cada nível: [bichos, vultos, pó no ar, moscas por corpo, capim]
  const TETO = [[46, 3, 46, 4, 1], [34, 2, 30, 3, 1], [24, 2, 16, 2, 1], [16, 1, 8, 2, .6], [8, 0, 0, 0, .4], [5, 0, 0, 0, 0]];
  const teto = () => { const q = TETO[cl(LEVE.nivel, 0, 5)]; return LEVE.pc ? q : LEVE.nivel < 2 ? TETO[2] : q; };

  // ---------- desenho dos bichos: pixel por pixel, olhando para a direita ----------
  const COR = { ".": null, k: "#15110f", d: "#2b2320", m: "#4a3c34", l: "#6e5a4c", h: "#93796a", r: "#b98a84", e: "#e8d9b0", w: "#d8d4cc", g: "#7c8088", G: "#5a5e68", H: "#a4a8b0", v: "#3f6a5c", V: "#6a4f7a", o: "#c98a3a", O: "#e0a85a", c: "#8a4a24", C: "#b5652f", x: "#5a2a18", b: "#0e0d12", B: "#221f2a", p: "#3a3444", s: "#b8442c", S: "#d9684a", T: "#7e2a1c", y: "#cdbb8e", Y: "#9a8760" };
  const FIG = {
    rato0: ["..................", "...........hh.....", "......lllllhrl....", "k...lmmmmmmmmkll..", ".kklmmmmmmmmmmmmr.", "...kddmmmmmmddd...", "....r..d...d..r..."],
    rato1: ["..................", "...........hh.....", ".....llllllhrl....", "....lmmmmmmmmkll..", "kkklmmmmmmmmmmmmr.", "...kddmmmmmmddd...", "......dr..rd......"],
    rato2: ["...........hh.....", ".........llhrl....", ".......lmmmmkll...", ".....lmmmmmmmmmr..", "k...lmmmmmmmdd....", ".kkkddmmmmmmr.....", "....rr.dd.........."],
    pombo0: ["......GG....", ".....GgkO...", ".....vVG....", "..ggggvG....", "GGHHgggg....", "kkGGggG.....", "...s.s......"],
    pombo1: ["............", "............", "..ggggG.....", "GGHHggvvGg..", "kkGGgggVGkO.", "....ggg.....", "...s.s......"],
    voa0: ["....HH......", "...HgG......", "...ggG..GG..", "kGggggvVgkO.", ".kGGggggG...", "............", "............"],
    voa1: ["............", "............", "........GG..", "kGggggvVgkO.", ".kGHgggG....", "...HgG......", "....HH......"],
    gato0: ["..........c...c..", "..........CcccC..", "..........CoCoCc.", "k..........CCCw..", "ck........cCCC...", ".cc.....cCCCCw...", "..cc..cCCCCCCw...", "...cCCCCcCCcCw...", "....CCCCCCC.Cw...", "....xccccxx.xw..."],
    gato1: ["...............", "..........c..c...", "k.........CccC...", "ck..cCCCCCCoCoc..", ".cccCCcCCcCCCw...", "...CCCCCCCCCw....", "...Cc..x...Cc....", "..cc..x.....cc...", ".xx..........xx.."],
    gato2: ["...............", "..........c..c...", "..........CccC...", "kccccCCCCCCoCoc..", "...CCCcCCcCCCw...", "...CCCCCCCCCw....", "....cCx..xCc.....", ".....cxx.xc......", "......x...x......"],
    morc0: ["b.........b", "bBb.....bBb", ".bBBbkbBBb.", "..bBpkpBb..", "....kpk....", ".....k....."],
    morc1: ["...........", "....k.k....", "bbBBpkpBBbb", ".bBb.p.bBb.", "...........", "..........."],
    morc2: ["....k.k....", "....pkp....", "..bBpppBb..", ".bBb.k.bBb.", ".b.......b.", "..........."],
    uru0: ["b.................b", ".bBb...........bBb.", "...bBBbb...bbBBb...", "......bBBbBBb.s....", ".......bbBBbbkk....", "......bb..........."],
    uru1: ["...................", "...................", "bbBBbbb.....bbBBbbb", "....bbBBBbBBBbs....", ".......bbBBbbkk....", "......bb..........."],
    uruP: ["....kk...", "...bss...", "..bBk....", ".bBBb....", ".bBBb....", "bBBb.....", "bb.y....."],
    siri0: ["S.......S", "sS.k.k.Ss", ".s.s.s.s.", "..SSSSS..", ".sSsSsSs.", "T.TsssT.T", ".T.....T."],
    siri1: [".S.....S.", ".sSk.kSs.", "..ss.ss..", "..SSSSS..", ".sSsSsSs.", ".TTsssTT.", "T.......T"],
    bar0: [".k.k.", "kxcxk", "kxxxk", ".k.k."], bar1: ["k...k", ".xcxk", "kxxx.", "k...k"],
    mari0: ["Y...Y", "yYkYy", ".YkY.", ".Y.Y."], mari1: [".Y.Y.", ".yky.", "..k..", "....."],
    heli: ["................kk..............", "..kkkkkkkkkkkkkkkkkkkkkkkkkkkkkk", "................BB..............", "k.........bBBBBBBBBBb...........", "bk......bBBBBBBBBpppHb..........", ".bbbbbbBBBBBBBBBBppHHHb.........", "..bbbbbbBBBBBBBBBppppHb.........", ".........bBBBBBBBBBBBb..........", "..........k....k....k...........", "........kkkkkkkkkkkkkkk........."]
  };
  const CEL = {};
  function pinta() {
    const c = document.createElement("canvas"), W = 256; c.width = W; c.height = 128; const x = c.getContext("2d"); let px = 1, py = 1, lh = 0;
    for (const n in FIG) { const f = FIG[n], w = Math.max(...f.map((l) => l.length)), h = f.length; if (px + w + 1 > W) { px = 1; py += lh + 2; lh = 0; } f.forEach((l, j) => { for (let i = 0; i < l.length; i++) if (COR[l[i]]) { x.fillStyle = COR[l[i]]; x.fillRect(px + i, py + j, 1, 1); } }); CEL[n] = [px, py, w, h]; px += w + 2; lh = Math.max(lh, h); }
    // tufo de capim: folhas finas saindo do mesmo pé, três desenhos
    for (let k = 0; k < 4; k++) { const w = 26, h = 17; if (px + w + 1 > W) { px = 1; py += lh + 2; lh = 0; } for (let i = 0; i < 17; i++) { const a = acaso(k * 40 + i), b = acaso(k * 40 + i + 99), x0 = 13 + (a - .5) * 15, alto = 5 + b * (h - 6), vira = (a - .5) * 9 + (b - .5) * 4; for (let j = 0; j < alto; j++) { const u = j / alto; x.fillStyle = u > .75 ? ["#8f9a55", "#a59a58", "#7f9150"][i % 3] : u > .35 ? ["#5f7238", "#56692f", "#6d6b36"][i % 3] : "#36431f"; x.fillRect(px + Math.round(x0 + vira * u * u), py + h - 1 - j, u < .3 && i % 3 === 0 ? 2 : 1, 1); } } CEL["capim" + k] = [px, py, w, h]; px += w + 2; lh = Math.max(lh, h); }
    X.tela = c; folha = MOTOR.textura(c); folha.fonte = c;
  }
  /** põe uma figura na cena. (x, y) = meio do pé */
  /** bicho de verdade some numa tela de celular: aqui eles são um pouco maiores que o natural */
  const GRANDE = { rato: 1.35, bar: 1.3, pombo: 1.45, voa: 1.5, siri: 1.4, morc: 1.35, gato: 1.2, uru: 1.3 };
  function fig(PL, n, x, y, z, d = 1, o = {}) { const q = CEL[n], e = (o.e || 1) * (GRANDE[n.replace(/\d+$/, "")] || 1), w = q[2] * e, h = q[3] * e; let u0 = q[0] / folha.w, u1 = (q[0] + q[2]) / folha.w; if (d < 0) [u0, u1] = [u1, u0]; const p = { tex: folha, o: [x - w / 2, y, z], u: [w, 0, 0], w: [o.inc || 0, h, 0], uv: [u0, q[1] / folha.h, u1, (q[1] + q[3]) / folha.h], rug: .9, cor: o.cor || [1.15, 1.1, 1.05, 0] }; if (o.giro) { const c = C_(o.giro), s = S_(o.giro); p.u = [w * c, w * s, 0]; p.w = [-h * s, h * c, 0]; p.o = [x - (w * c - h * s) / 2, y - (w * s + h * c) / 2, z]; } PL.push(p); return p; }

  // ---------- vento ----------
  const SOPRO = { clear: .3, garoa: .36, rain: .55, storm: 1.5, nevoa: .16, vento: 1.7, cinza: .34, sand: 1.6 };
  /** vento em x agora: negativo sopra para a esquerda, como a chuva. A rajada atravessa a rua, então o mato de um lado mexe antes do outro */
  X.vento = (x) => { const [w, f] = window.CLIMA ? CLIMA.agora() : ["clear", 0], b = mix(SOPRO.clear, SOPRO[w] || .3, w === "clear" ? 1 : f), r = .5 + .5 * S_(t * .75 + x * .0052) * S_(t * .23 + x * .0011 + 1); return -b * (.35 + r) - b * .22 * S_(t * 2.5 + x * .021); };
  /** quem passou ou explodiu perto empurra a planta */
  function empurrao(x, y, h) {
    let f = 0; for (const o of FISICA.ondas) { const dx = x - o.x, d = Math.abs(dx), frente = o.t * 900; if (d < o.r && Math.abs(y - o.y) < o.r && d < frente) f += Math.sign(dx || 1) * o.f / 60 * (1 - d / o.r) * Math.exp(-o.t * 5); }
    for (const p of andando) { const dx = p[0] - x; if (Math.abs(dx) < 24 && p[1] > y - 30 && p[1] < y + h) f += p[2] / 130 * (1 - Math.abs(dx) / 24); } return f;
  }
  let andando = [];
  // peça do cenário que balança: [quanto a ponta anda para cada 1 de vento, em parte da altura; mola; preso em cima?]
  const PLANTA = { capim: [.5, 9], arbusto: [.1, 7], mamona: [.13, 6], "bananeira-noir": [.12, 4.5], bananeira: [.12, 4.5], samambaia: [.1, 7], girassois: [.12, 5], "canteiro-flores": [.09, 7], "mato-rachadura": [.3, 8], vaso: [.05, 8], "palmeira-vaso": [.07, 6], bambuzal: [.075, 3.2], arvore: [.028, 2.4], "arvore-seca": [.016, 2.6], mangueira: [.02, 2.2], ipe: [.026, 2.4], coqueiro: [.06, 2.6], m_arvore: [.026, 2.4], trepadeira: [.05, 5, 1], roupa0: [.22, 4, 1], roupa1: [.22, 4.4, 1], roupa2: [.22, 3.7, 1], "faixa-baile": [.12, 4, 1], "bandeira-mastro": [.012, 5], "rede-volei": [.03, 5], "rede-camuflagem": [.05, 4, 1], toldo: [.02, 6, 1] };
  // telhado e muro onde dá para pousar, andar e ficar de pé
  const TELHADO = /^(barbearia|sobrado|casa-|mercadinho|boteco|comercio-fechado|oficina-motos|muro-chapisco|m_n-|m_cinema|banca-jornal|igrejinha|m_ponto-onibus|c_rua|casinha|guarita)/, CARRO = /^(carro|carro-queimado|proto-kombi|van|m_viatura)$/, FIO = /^(caixa-luz-gato|poste-luz-noir|torre-holofote)$/, LIXO = /^(proto-lixo|entulho|galoes-agua|proto-caixas|mala)$/;
  const PERFIL = {};
  /** altura do desenho em cada coluna, para o gato andar em cima da telha de verdade */
  function perfil(n) { if (PERFIL[n]) return PERFIL[n]; const i = PONTE.F.imagem(n); if (!i) return PERFIL[n] = []; const c = document.createElement("canvas"), w = c.width = i.width, h = c.height = i.height, x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, w, h).data, a = new Int16Array(w); for (let k = 0; k < w; k++) { let y = 0; while (y < h && d[(y * w + k) * 4 + 3] < 128) y++; a[k] = h - y; } return PERFIL[n] = a; }
  /** trecho plano de pelo menos L pontos em cima da peça: [x0, x1, y] */
  function planos(n, L) { const k = n + "|" + L; if (PERFIL[k]) return PERFIL[k]; const a = perfil(n), s = []; let i = 0; while (i < a.length) { let j = i, m = a[i]; while (j < a.length && Math.abs(a[j] - m) <= 2) j++; if (j - i >= L && m > 40) s.push([i, j, m]); i = Math.max(j, i + 1); } return PERFIL[k] = s; }

  /** lê a cena montada: balança o que é planta ou pano e anota os lugares onde mora bicho */
  function le(PL, dt, ve, m) {
    if (!nomes) { nomes = new Map(); const tx = PONTE.F.pincel.tex; for (const n in tx) if (!nomes.has(tx[n])) nomes.set(tx[n], n); }
    const n = PL.length; for (let i = 0; i < n; i++) {
      const p = PL[i], nome = nomes.get(p.tex); if (!nome || !p.w || !(p.w[1] > 0)) continue; const f = PLANTA[nome];
      const lg = Math.abs(p.u[0]), x0 = Math.min(p.o[0], p.o[0] + p.u[0]), x = x0 + lg / 2, y = p.o[1];
      if (f && !p.u[2]) { const k = nome + (x | 0) + "|" + (p.o[2] | 0); let q = mola.get(k); if (!q) mola.set(k, q = { a: 0, v: 0, s: acaso(x) * 6, u: t }); q.u = t; const ar = dentroDe(x, m) ? .1 : 1, alvo = X.vento(x + p.o[2] * 2) * ar + S_(t * (1.1 + q.s * .09) + q.s) * .1 * ar, w2 = f[1] * f[1]; q.v += ((alvo - q.a) * w2 + empurrao(x, y, p.w[1]) * w2 * 2.4 - q.v * f[1] * .55) * dt; q.a = cl(q.a + q.v * dt, -3.4, 3.4); const s = q.a * f[0] * p.w[1]; if (f[2]) { p.o = [p.o[0] - (f[2] === 1 ? -s : s), p.o[1], p.o[2]]; p.w = [-s, p.w[1], 0]; } else p.w = [s, p.w[1], 0]; }
      if (!lugares.has(nome + (x | 0))) { const tipo = TELHADO.test(nome) ? "telhado" : CARRO.test(nome) ? "carro" : FIO.test(nome) ? "fio" : LIXO.test(nome) ? "lixo" : f && !f[2] && /capim|arbusto|mamona|banan|samam|bambu|arvore|mang|ipe|flor|giras|mato/.test(nome) ? "mato" : ""; if (tipo) lugares.set(nome + (x | 0), { tipo, nome, x, x0, w: lg, y, h: p.w[1], z: p.o[2], vira: p.u[0] < 0, s: acaso(x * .37 + p.w[1]) }); else if (lg > 30) lugares.set(nome + (x | 0), { tipo: "" }); }
    }
    if (mola.size > 500) for (const [k, q] of mola) if (t - q.u > 6) mola.delete(k);
  }
  let salas = []; const dentroDe = (x, m) => { const s = salas; for (const r of s) if (x >= r[0] && x <= r[1]) return !r[2]; return false; };

  // ---------- capim novo no pé do muro ----------
  function capim(PL, m, cam, meia, dt) {
    const q = teto()[4]; if (!q) return; const a = Math.floor((cam.x - meia - 40) / 46), b = Math.ceil((cam.x + meia + 40) / 46), dia = S.period !== "noite";
    for (let i = a; i <= b; i++) { const s = acaso(i * 1.7 + S.mi * 31); if (s > .44 * q) continue; const x = i * 46 + acaso(i * 3.1) * 34, r = salas.find((o) => x > o[0] + 30 && x < o[1] - 30); if (!r || !r[2] || r[3] || livre(m, x)) continue;
      const z = -80 + acaso(i * 5.3) * 10, e = .62 + acaso(i * 7.7) * .5, k = "cp" + i; let o = mola.get(k); if (!o) mola.set(k, o = { a: 0, v: 0 }); o.u = t; const alvo = X.vento(x) + S_(t * 1.7 + i) * .1; o.v += ((alvo - o.a) * 95 + empurrao(x, 0, 18) * 260 - o.v * 5.2) * dt; o.a = cl(o.a + o.v * dt, -3.2, 3.2);
      fig(PL, "capim" + (i & 3), x, 0, z, i & 4 ? 1 : -1, { e, inc: o.a * 5.5 * e, cor: dia ? [.95, 1, .85, 0] : [.9, 1.02, .82, 0] }); }
  }
  /** perto de porta, saída de zumbi ou máquina não nasce capim: nada cobre o que se usa */
  const livre = (m, x) => { const u = x / K; for (const d of m.doors || []) if (Math.abs((d.x || -999) - u) < 34) return true; for (const b of S.bars || []) if (Math.abs(b.x - u) < 46) return true; for (const p of m.perks || []) if (Math.abs(p.x + 14 - u) < 34) return true; return false; };

  // ---------- bichos ----------
  const conta = (q) => { let n = 0; for (const b of B) if (b.q === q) n++; return n; }, bota = (o) => { B.push(Object.assign({ t: 0, f: R() * 9, vx: 0, vy: 0, d: 1, med: 0 }, o)); return o; };
  const som = (n, x, v) => { try { FXP.som(n, x / K, v, { max: 1, gap: 2 }); } catch (e) {} };
  /** barulho ou clarão: quem está perto foge */
  X.susto = (x, y, r) => { for (const b of B) if (Math.abs(b.x - x) < r && Math.abs(b.y - y) < r * 1.2) { b.med = Math.max(b.med, 1); b.fx = x; } for (const v of vulto) if (Math.abs(v.b.x - x) < r * .9) v.sai = v.sai || t + rnd(.1, .8); };
  X.tiro = (x, y) => { if (t - (relogio.tiro || -9) < .12) return; relogio.tiro = t; X.susto(x, y, 420); };
  const passa = (chave, a, b) => { if (relogio[chave] == null) relogio[chave] = t + rnd(a, b) * R(); if (t < relogio[chave]) return false; relogio[chave] = t + rnd(a, b); return true; };
  function chama(m, cam, meia, CT) {
    const noite = S.period !== "dia" && S.period !== "tarde", cx = cam.x, sala = salas.find((r) => cx >= r[0] && cx <= r[1]), fora = !sala || sala[2], T = teto(), beira = (z) => meia * (cam.d - z) / cam.d + 26, praia = sala && sala[3]; if (B.length >= T[0]) return;
    const [w] = window.CLIMA ? CLIMA.agora() : ["clear"], chove = w === "rain" || w === "storm";
    // rato: corre junto da parede, para, cheira e segue. Entra por um lado e sai pelo outro
    if (!praia && passa("rato", 5, 12) && conta("rato") < 3) { const l = R() < .5 ? -1 : 1, z = -72 + R() * 8, n = R() < .3 ? 2 : 1; for (let i = 0; i < n; i++) bota({ q: "rato", x: cx + l * (beira(z) + i * 26), y: 0, z, d: -l, v: rnd(80, 125), para: rnd(.6, 1.8), e: rnd(1.1, 1.4) }); }
    // barata: sai de baixo de máquina ou geladeira, roda um pouco e volta
    if (!fora && passa("barata", 4, 9) && conta("barata") < 8) { const L = (m.perks || []).map((p) => (p.x + 14) * K).concat(m.box ? [(m.box.x + 17) * K] : []).filter((x) => Math.abs(x - cx) < meia); if (L.length) { const c = pick(L), n = 2 + R() * 4 | 0; for (let i = 0; i < n; i++) bota({ q: "barata", x: c + rnd(-12, 12), y: .4, z: -46, casa: c, vai: R() * TAU, troca: 0, vive: rnd(3, 7) }); } }
    if (fora && !noite && !chove && passa("pombo", 6, 14) && conta("pombo") < 6) { const l = R() < .5 ? -1 : 1, n = 2 + R() * 3 | 0, x1 = cx + rnd(-.55, .55) * meia; if (!livre(m, x1)) for (let i = 0; i < n; i++) bota({ q: "pombo", x: cx + l * (beira(-60) + 30 + i * 22), y: rnd(120, 210), z: -64 + i * 5, ax: x1 + (i - n / 2) * rnd(16, 26), ay: 0, st: "chega", d: -l }); }
    if (fora && noite && passa("morcego", 10, 24) && conta("morcego") < 4) { const l = R() < .5 ? -1 : 1, n = 3 + R() * 4 | 0, y = rnd(170, 235); for (let i = 0; i < n; i++) bota({ q: "morcego", x: cx + l * (beira(-120) + 20 + i * rnd(16, 34)), y: y + rnd(-24, 24), z: rnd(-190, -70), d: -l, v: rnd(120, 180), e: rnd(.8, 1.25) }); }
    if (fora && !noite && !chove && passa("urubu", 10, 22) && conta("urubu") < 3) { const l = R() < .5 ? -1 : 1; for (let i = 0; i < 2 + R() * 2; i++) bota({ q: "urubu", x: cx + l * (beira(-420) + i * 70), y: rnd(300, 390), z: -430 + i * 30, d: -l, v: rnd(26, 40), e: rnd(1.1, 1.5), cx: 0 }); }
    if (praia && passa("siri", 4, 9) && conta("siri") < 5) { const x = cx + rnd(-.8, .8) * meia; bota({ q: "siri", x, y: -7, z: rnd(-66, -40), st: "sobe", vive: rnd(4, 9), v: 0 }); }
    // moradores fixos de cada lugar
    for (const [k, l] of lugares) { if (!l.tipo || Math.abs(l.x - cx) > meia + l.w * .5 + 120) { l.on = 0; continue; } if (l.on) continue; l.on = 1; if (B.length >= T[0]) break;
      if (l.tipo === "mato" && noite && !chove && l.s < .75 && LEVE.nivel < 5) for (let i = 0; i < 2 + l.s * 5; i++) bota({ q: "vaga", x: l.x + rnd(-.6, .6) * l.w, y: l.y + rnd(8, Math.min(90, l.h)), z: l.z + rnd(4, 30), ox: l.x, oy: l.y + Math.min(46, l.h * .5), lg: l.w * .6 + 26, k });
      if (l.tipo === "lixo" && l.s < .8) for (let i = 0; i < 3; i++) bota({ q: "mosca", x: l.x, y: l.y + l.h * .8, z: l.z + 6, ox: l.x, oy: l.y + l.h + 6, k });
      if ((l.tipo === "telhado" || l.tipo === "carro") && t > (l.volta || 0)) { const P = planos(l.nome, l.tipo === "carro" ? 22 : 46); if (!P.length) continue; const [a, b, h] = P[acaso(l.x + 3) * P.length | 0], xx = (u) => l.vira ? l.x0 + l.w - u : l.x0 + u, y = l.y + h; if (y > 235) continue;
        if (l.s < (l.tipo === "carro" ? .5 : .3)) { if (!conta("gato")) bota({ q: "gato", x: xx((a + b) / 2), y: y - 1, z: l.z - 2, a: Math.min(xx(a), xx(b)) + 8, b: Math.max(xx(a), xx(b)) - 8, d: l.s < .15 ? 1 : -1, l, st: "senta", para: rnd(3, 9) }); }
        else if (l.s < .62 && !noite && !chove) { const n = 2 + l.s * 5 | 0; for (let i = 0; i < n; i++) bota({ q: "pombo", x: xx(a + (b - a) * (i + .5 + rnd(-.3, .3)) / n), y: y - 1, z: l.z - 2, st: "pousa", telha: 1, d: R() < .5 ? 1 : -1, l }); }
      } }
    // mosca em cima de corpo parado; mariposa em volta da lâmpada
    if (T[3] && passa("mosca", .8, 1.6)) for (const b of PONTE.G.Z) if (b.morto > 3 && b.morto < 24 && !b._mosca && Math.abs(b.x - cx) < meia && conta("mosca") < 14) { b._mosca = 1; for (let i = 0; i < T[3]; i++) bota({ q: "mosca", x: b.rx, y: (b.y || 0) + 12, z: b.z + 6, de: b }); }
    if (noite && fora && !chove) for (const c of CT) { const id = "l" + (c.x / 20 | 0); if (c.y < 120 || c.y > 230 || c.z < -70 || c.i < .8 || Math.abs(c.x - cx) > meia || B.some((b) => b.lamp === id)) continue; const n = LEVE.nivel < 2 ? 4 : 2; for (let i = 0; i < n; i++) bota({ q: "mariposa", x: c.x + rnd(-20, 20), y: c.y + rnd(-16, 10), z: c.z + 4, lamp: id, ox: c.x, oy: c.y - 6, r: rnd(7, 24), g: R() * TAU, w: rnd(2.5, 5) * (R() < .5 ? 1 : -1), acesa: t }); }
  }
  const FOGE = { rato: 1.9, pombo: 1, gato: 1 };
  function anda(b, dt, PL, part, cam, meia, gente, LZ, linha) {
    b.t += dt; b.med = Math.max(0, b.med - dt * .35); const lim = meia * (cam.d - b.z) / cam.d + 70, longe = Math.abs(b.x - cam.x) > lim; let perto = null, pd = 1e9; if (b.q === "rato" || b.q === "pombo" || b.q === "gato" || b.q === "siri" || b.q === "barata") for (const p of gente) { const d = Math.hypot(p[0] - b.x, (p[1] - b.y) * .8); if (d < pd) { pd = d; perto = p; } }
    switch (b.q) {
      case "rato": { const susto = b.med > .2 || pd < 46; if (susto && !b.fuga) { b.fuga = 1; const fx = b.med > .2 && b.fx != null && !(pd < 46) ? b.fx : perto[0]; b.d = b.x >= fx ? 1 : -1; } b.para -= dt; const cheira = !b.fuga && b.para < 0; if (b.para < -b.pausa || b.fuga) { b.para = rnd(.5, 1.8); b.pausa = rnd(.5, 1.6); } b.pausa = b.pausa || .8; const v = cheira ? 0 : b.v * (b.fuga ? FOGE.rato : 1); b.x += b.d * v * dt; b.f += v * dt * .085; fig(PL, cheira ? "rato2" : "rato" + (b.f & 1), b.x, 0, b.z, b.d, { e: b.e }); if (longe) return false; break; }
      case "barata": { const claro = b.med > .2 || pd < 40; b.vive -= dt; if (claro) b.vive = Math.min(b.vive, .0); if ((b.troca -= dt) < 0) { b.troca = rnd(.2, .7); b.vai = R() * TAU; b.v = R() < .3 ? 0 : rnd(20, 55); } let vx = C_(b.vai) * b.v, vz = S_(b.vai) * b.v * .4; if (b.vive <= 0) { const dx = b.casa - b.x; vx = Math.sign(dx) * 120; vz = -50; if (Math.abs(dx) < 10 && b.z < -50) return false; } b.x += vx * dt; b.z = cl(b.z + vz * dt, -56, -34); b.f += Math.abs(vx) * dt * .4; fig(PL, "bar" + (b.f & 1), b.x, .5, b.z, vx < 0 ? -1 : 1, { e: .8 }); if (longe) return false; break; }
      case "pombo": {
        if (b.st !== "foge" && (b.med > .25 || b.st === "chao" && pd < 60 || b.telha && pd < 40)) { b.st = "foge"; const fx = perto && pd < 60 ? perto[0] : b.fx == null ? b.x : b.fx; b.d = b.x >= fx ? 1 : -1; b.vx = b.d * rnd(90, 170); b.vy = rnd(110, 190); if (b.l) b.l.volta = t + 25; for (let i = 0; i < 2; i++) part.push({ x: b.x, y: b.y + 6, z: b.z + 1, s: .9, c: [.62, .63, .67], a: .9, vx: rnd(-22, 22), vy: rnd(6, 22), g: 22, vida: rnd(1, 2), luz: 1, dx: 1.6, dy: .5, gira: 4 }); }
        if (b.st === "chega") { const dx = b.ax - b.x, dy = b.ay - b.y, d = Math.hypot(dx, dy), v = cl(d * 1.6, 34, 170); b.x += dx / (d || 1) * v * dt; b.y += dy / (d || 1) * v * dt; b.d = Math.sign(dx) || b.d; if (d < 3) { b.st = "chao"; b.y = b.ay; b.fica = rnd(8, 18); } }
        else if (b.st === "foge") { b.x += b.vx * dt; b.y += b.vy * dt; b.vy = Math.max(40, b.vy - 30 * dt); if (longe || b.y > 400) return false; }
        else if (b.st === "chao") { b.fica -= dt; if (b.fica < 0) { b.st = "foge"; b.vx = b.d * 120; b.vy = 130; } if ((b.para = (b.para || 1) - dt) < 0) { b.para = rnd(.6, 2.2); b.anda = R() < .55 ? pick([-1, 1]) : 0; if (b.anda) b.d = b.anda; } if (b.anda) { b.x += b.anda * 15 * dt; b.f += dt * 6; } }
        const voa = b.st === "chega" || b.st === "foge"; fig(PL, voa ? "voa" + ((b.t * (b.st === "foge" ? 13 : 9) + b.f) & 1) : S_(b.t * 1.3 + b.f) > .35 && b.st === "chao" ? "pombo1" : "pombo0", b.x, b.y, b.z, b.d, { e: 1.25 }); if (b.telha && longe) { b.l.on = 0; return false; } break; }
      case "gato": { if ((b.med > .3 || pd < 50) && b.st !== "foge") { b.st = "foge"; b.d = b.x >= (b.med > .3 && b.fx != null ? b.fx : perto ? perto[0] : b.x) ? 1 : -1; b.l.volta = t + 40; }
        if (b.st === "foge") { b.x += b.d * 190 * dt; if (b.x > b.b || b.x < b.a) { b.vy -= 520 * dt; b.y += b.vy * dt; b.z = Math.min(b.z, b.l.z - 9); } b.f += dt * 11; if (longe || b.y < b.l.y - 30) return false; fig(PL, "gato" + (1 + (b.f & 1)), b.x, b.y, b.z, b.d); break; } // pula para trás do telhado
        b.para -= dt; if (b.st === "senta") { if (b.para < 0 && b.b - b.a > 40) { b.st = "anda"; b.alvo = rnd(b.a, b.b); b.d = b.alvo > b.x ? 1 : -1; } fig(PL, "gato0", b.x, b.y, b.z, b.d); if (S_(b.t * .7) > -.96) for (const dx of [2.5, 4.5]) linha.push({ x: b.x + b.d * dx, y: b.y + 7.4, z: b.z + 1.5, s: .5, c: [1.1, 1.3, .35], a: .8 }); } else { b.x += b.d * 26 * dt; b.f += dt * 5; fig(PL, "gato" + (1 + (b.f & 1)), b.x, b.y, b.z, b.d); if ((b.alvo - b.x) * b.d < 0) { b.st = "senta"; b.para = rnd(4, 12); } } if (longe) { b.l.on = 0; return false; } break; }
      case "morcego": b.x += b.d * b.v * (1 + b.med) * dt; b.y += (S_(b.t * 5 + b.f) * 46 + S_(b.t * 11 + b.f * 2) * 40 + b.med * 60) * dt; fig(PL, "morc" + [0, 1, 2, 1][(b.t * 14 + b.f | 0) & 3], b.x, b.y, b.z, 1, { e: b.e, cor: [1.5, 1.4, 1.6, 0] }); if (longe && (b.x - cam.x) * b.d > 0) return false; break;
      case "urubu": b.x += b.d * b.v * dt; b.y += S_(b.t * .5 + b.f) * 5 * dt; fig(PL, S_(b.t * .6 + b.f) > .8 ? "uru" + ((b.t * 5) & 1) : "uru1", b.x, b.y, b.z, b.d, { e: b.e, giro: S_(b.t * .4 + b.f) * .12, cor: [.8, .8, .85, 0] }); if (longe && (b.x - cam.x) * b.d > 0) return false; break;
      case "siri": { const some = b.st === "desce"; if (b.st === "sobe") { b.y += 14 * dt; if (R() < .5) part.push({ x: b.x + rnd(-5, 5), y: 1, z: b.z + 2, s: .7, c: [.55, .42, .25], a: .9, vx: rnd(-24, 24), vy: rnd(14, 40), g: 190, vida: .35, luz: 1 }); if (b.y >= 0) { b.y = 0; b.st = "anda"; } } else if (some) { b.y -= 22 * dt; if (b.y < -8) return false; if (R() < .5) part.push({ x: b.x + rnd(-5, 5), y: 1, z: b.z + 2, s: .7, c: [.55, .42, .25], a: .9, vx: rnd(-24, 24), vy: rnd(14, 40), g: 190, vida: .35, luz: 1 }); } else { b.vive -= dt; if (b.med > .2 || pd < 50) { b.d = b.x >= (perto && pd < 50 ? perto[0] : b.fx) ? 1 : -1; b.v = 120; b.vive = Math.min(b.vive, .7); } else if ((b.troca = (b.troca || 0) - dt) < 0) { b.troca = rnd(.4, 1.4); b.v = R() < .45 ? 0 : rnd(20, 48); b.d = pick([-1, 1]); } b.x += b.d * b.v * dt; b.f += b.v * dt * .3; if (b.vive < 0) b.st = "desce"; } fig(PL, "siri" + (b.f & 1), b.x, b.y, b.z, b.d, {}); if (longe) return false; break; }
      case "mosca": { const c = b.de; if (c) { if (c.morto > 26 || !c.q || !PONTE.G.Z.includes(c)) return false; b.ox = c.rx; b.oy = (c.q.base || 0) + 12; } b.vx += (rnd(-900, 900) + (b.ox - b.x) * 26) * dt; b.vy += (rnd(-900, 900) + (b.oy - b.y) * 30) * dt; b.vx *= 1 - 2.4 * dt; b.vy *= 1 - 2.4 * dt; b.x += b.vx * dt; b.y = Math.max(1, b.y + b.vy * dt); linha.push({ x: b.x, y: b.y, z: b.z, s: .55, c: [.02, .02, .025], a: .95, luz: 1, dx: .5, dy: 0 }); if (longe) { const l = lugares.get(b.k); if (l) l.on = 0; return false; } break; }
      case "vaga": { b.vx += (rnd(-160, 160) + (b.ox - b.x) * .9) * dt; b.vy += (rnd(-130, 130) + (b.oy - b.y) * 1.6) * dt; b.vx *= 1 - 1.3 * dt; b.vy *= 1 - 1.3 * dt; if (b.med > .1) { b.vx += (b.x > b.fx ? 200 : -200) * dt; b.vy += 80 * dt; } b.x += b.vx * dt; b.y = Math.max(4, b.y + b.vy * dt); const p = Math.max(0, S_(b.t * 1.5 + b.f)) ** 2; b.br = p; if (p > .03) linha.push({ x: b.x, y: b.y, z: b.z, s: 1.05, c: [2.1 * p, 3.4 * p, .4 * p], a: 1 }); if (p > .85 && !X.luzes) { X.luzes = 1; LZ.push({ x: b.x, y: b.y, z: b.z + 6, r: 62, c: [.6, 1, .2], i: .8 * p }); } if (longe) { const l = lugares.get(b.k); if (l) l.on = 0; return false; } break; }
      case "mariposa": { b.g += b.w * dt * (1 + .5 * S_(b.t * 3 + b.f)); const r = b.r * (1 + .3 * S_(b.t * 2.2 + b.f)); if (t - b.acesa > 1.2 || b.med > .3) { b.vy = (b.vy || 0) + 30 * dt; b.ox += (b.f > 4 ? 60 : -60) * dt; b.oy += b.vy * dt; if (b.oy > 330) return false; } b.x = b.ox + C_(b.g) * r; b.y = b.oy + S_(b.g * 1.3) * r * .7; fig(PL, "mari" + ((b.t * 16 + b.f) & 1), b.x, b.y, b.z + S_(b.g) * 8, 1, { e: .8, cor: [1, 1, .95, .02] }); if (longe) return false; break; }
    } return true;
  }

  // ---------- vulto: zumbi parado em cima do telhado, só a sombra e o olho. Recua para trás da casa quando percebe barulho ----------
  function vultos(PL, m, cam, meia, dt, linha) {
    const n = teto()[1], noite = S.period !== "dia"; if (!n || !noite) { vulto.length = 0; return; }
    for (const [k, l] of lugares) if (l.tipo === "telhado" && l.s > .3 && vulto.length < n && !(t < (l.vv || 0)) && !vulto.some((v) => v.k === k) && Math.abs(l.x - cam.x) > meia * .4 && Math.abs(l.x - cam.x) < meia + 240) { const P = planos(l.nome, 60); if (!P.length) continue; const [a, b, h] = P[P.length * acaso(l.x + 9) | 0], y = l.y + h; if (y > 190 || y < 90) continue;
      const E = PONTE.G.B.E, esp = pick(["ze", "caixa", "civil", "pedreiro"].filter((e) => E[e])), e3 = E[esp], x = l.vira ? l.x0 + l.w - (a + b) / 2 : l.x0 + (a + b) / 2; if (!e3) continue;
      vulto.push({ k, l, y, sobe: Math.abs(l.x - cam.x) > meia + 30 ? 1 : 0, b: { cena: "jogo", o: null, x, y, z: l.z - 7, esp, e3, A: e3.rest.slice(), P: [], off: e3.os.map(() => 0), vel: e3.os.map(() => 0), falta: new Set(), tocos: [], furos: [], jorro: [], manca: { L: 0, P: 0 }, sem: R() * 9, fase: R(), at: 0, atT: .8, est: "", h: e3.h * .55, rx: x, a: "anda", hp: 1, max: 1, d: 1, pm: {}, parado: true, alt: e3.h, sob: 0, tel: 0, bloq: 0, desv: 0, tonto: 0 } }); }
    const p = S.player, px = p ? p.x * K : cam.x; vulto = vulto.filter((v) => { const b = v.b; if (Math.abs(b.x - cam.x) > meia + 330) return false; if (!v.sai && Math.abs(px - b.x) < 80) v.sai = t + rnd(.2, 1); if (v.sai && t > v.sai) { v.sobe -= dt * 1.1; if (v.sobe < -.02) { v.l.vv = t + 45; return false; } } else v.sobe = Math.min(1, v.sobe + dt * .5); const q = cl(v.sobe, 0, 1), u = q * q * (3 - 2 * q); b.y = v.y - (1 - u) * (b.alt * .98); b.d = px > b.x ? 1 : -1; b.parado = !(v.sai || q < 1); if (!b.parado) b.fase += dt * .5;
      const PO = PONTE.G.PO, B3 = PONTE.G.B; PO.zumbi(b, dt, t); if (PO.desenhaZumbi(b, [.16, .17, .22])) { PL.push(B3.plano(b.rx, b.y + b.h, b.z, b.d, { cor: [.55, .6, .75, 0] })[0]); const i = b.e3.id.cabeca, o = b.P[i]; if (o && S_(t * 1.1 + b.sem) > -.95) { const a = b.A[i], cx = b.x + b.d * (o[0] + C_(a) * 7 + 3.4), cy = b.y + b.h + o[1] + S_(a) * 7; if (cy > v.y + 2) linha.push({ x: cx, y: cy, z: b.z + 2, s: .75, c: [3.6, .25, .12], a: 1 }); } } return true; });
  }

  // ---------- helicóptero ao longe, com holofote varrendo a rua ----------
  function helicoptero(PL, LZ, linha, cam, meia, dt, fora, ondaViva) {
    if (S.period === "dia") { heli = null; return; } if (!heli) { if (!fora || !passa("heli", 55, 100) || relogio.heliN == null && (relogio.heliN = 1)) return; const l = R() < .5 ? -1 : 1; heli = { d: -l, z: -330, y: rnd(268, 290), t: 0 }; heli.x = cam.x + l * (meia * (cam.d - heli.z) / cam.d + 60); try { SOM.play("longe_heli", { vol: .5, pan: l * .6, max: 1 }); } catch (e) {} }
    const h = heli, lim = meia * (cam.d - h.z) / cam.d + 70; h.t += dt; h.x += h.d * 82 * dt; h.y += S_(h.t * 1.4) * 4 * dt; if ((h.x - cam.x) * h.d > lim) { heli = null; return; }
    fig(PL, "heli", h.x, h.y, h.z, h.d, { e: 1.5, giro: -h.d * .09, cor: [1.1, 1.15, 1.35, 0] }); if (h.t * 1.4 % 1 < .16) linha.push({ x: h.x - h.d * 20, y: h.y + 2, z: h.z + 3, s: 2, c: [7, .5, .3], a: 1 }); linha.push({ x: h.x + h.d * 7, y: h.y - 7, z: h.z + 3, s: 2.2, c: [5, 5.4, 6], a: 1 });
    if (!fora || ondaViva > 11 && !LEVE.pc) return; const k = cam.d / (cam.d - h.z), sx = cam.x + (h.x - cam.x) * k, ax = sx + S_(h.t * 1.1) * 130 + h.d * 40, x = sx, y = 330, z = 40, v = [ax - x, -y, -40 - z], n = Math.hypot(...v); LZ.push({ x, y, z, r: 560, c: [.8, .9, 1], i: 2.3 * Math.min(1, h.t), dir: v.map((a) => a / n), cone: .93, som: LEVE.pc ? 1 : 0 });
  }

  // ---------- pó no ar: só aparece onde há luz ----------
  function poeira(linha, cam, meia, dt, fora) { const n = Math.round(teto()[2] * (fora ? .6 : 1)); while (po.length < n) po.push({ x: cam.x + rnd(-1, 1) * meia, y: rnd(8, 190), z: rnd(-70, 60), f: R() * 9, s: rnd(.3, .6) }); if (po.length > n) po.length = n; const v = fora ? X.vento(cam.x) * 26 : 0; for (const q of po) { q.f += dt; q.x += (v + S_(q.f * .7) * 5) * dt; q.y += (S_(q.f * .43) * 4 - 1.2) * dt; const h = meia + 20; if (q.x < cam.x - h) q.x += h * 2; if (q.x > cam.x + h) q.x -= h * 2; if (q.y < 4) q.y = 190; linha.push({ x: q.x, y: q.y, z: q.z, s: q.s, c: [.9, .85, .75], a: .34 + .22 * S_(q.f * 2), luz: 1 }); } }
  /** curto na fiação: estalo de faísca caindo da caixa de luz ou do poste, com o clarão dela */
  let curto = null;
  function faiscas(LZ, part, cam, meia, dt) {
    if (!curto && passa("curto", 7, 18)) { const L = [...lugares.values()].filter((l) => l.tipo === "fio" && Math.abs(l.x - cam.x) < meia); if (L.length) { const l = pick(L); curto = { x: l.nome === "caixa-luz-gato" ? l.x : l.x + rnd(-6, 6), y: l.nome === "caixa-luz-gato" ? l.y + l.h * .55 : Math.min(200, l.y + l.h * .82), z: l.z + 5, t: 0, n: 2 + R() * 3 | 0, prox: 0 }; } }
    if (!curto) return; const c = curto; c.t += dt; if (c.t > c.prox) { if (!c.n--) { curto = null; return; } c.prox = c.t + rnd(.08, .5); c.b = 1; const n = LEVE.nivel < 3 ? 12 : 6; for (let i = 0; i < n; i++) { const a = rnd(-2.9, .3), v = rnd(30, 150); part.push({ x: c.x, y: c.y, z: c.z, s: rnd(.4, .9), c: pick([[5, 6.5, 9], [8, 7, 4]]), a: 1, vx: C_(a) * v, vy: S_(a) * v * .6 + 40, g: 360, vida: rnd(.35, .9), ch: 1 }); } part.push({ x: c.x, y: c.y, z: c.z, s: 3, c: [.3, .3, .34], a: .3, nuv: .28, cres: 12, vx: rnd(-6, 6), vy: 16, vida: 1.2, luz: 1 }); }
    c.b *= Math.exp(-dt * 16); if (c.b > .04) LZ.push({ x: c.x, y: c.y, z: c.z + 12, r: 190, c: [.6, .8, 1], i: 4.6 * c.b });
  }

  /** chamado por ponte.js logo depois do cenário e das pessoas. PL planos, LZ luzes, A luzes do cenário */
  X.quadro = (o) => {
    if (!X.on) return; const { m, PL, LZ, A, part, linha, cam, meia, ve, fora } = o; let dt = o.dt; t = o.t; if (!folha) pinta(); X.luzes = 0;
    const et = window.ETAPA && ETAPA.on || window.CASAS && CASAS.at || window.PALCO && PALCO.P.g.length || window.CINE && CINE.on, id = m.id + "|" + S.mi + "|" + (et ? "e" : "") + (S.player && S.player._vid || "");
    if (id !== mapaId) { mapaId = id; B.length = 0; vulto.length = 0; heli = null; curto = null; lugares.clear(); mola.clear(); if (window.EFEITOS) EFEITOS.limpa(); relogio = {}; po.length = 0; nomes = null; }
    salas = m.rooms.map((r) => [r.x0 * K, r.x1 * K, r.T && r.T.out ? 1 : 0, r.T && r.T.out && /AREIA|DESTRO/.test(r.T.name || r.name || "") ? 1 : 0]); andando = []; const gente = []; for (const p of o.gente) { const q = [p.x * K, (G0 - p.y) * K, p.vx || 0]; gente.push(q); andando.push(q); } for (const b of PONTE.G.Z) if (b.morto == null) andando.push([b.x, b.y || 0, (b.vAnd || 0) * .8]);
    le(PL, dt, ve, m); if (et) return; capim(PL, m, cam, meia, dt); chama(m, cam, meia, A); let k = 0; for (const b of B) if (anda(b, dt, PL, part, cam, meia, gente, LZ, linha)) B[k++] = b; B.length = k;
    vultos(PL, m, cam, meia, dt, linha); helicoptero(PL, LZ, linha, cam, meia, dt, fora, andando.length); poeira(linha, cam, meia, dt, fora); faiscas(LZ, part, cam, meia, dt);
    for (const b of B) if (b.q === "mariposa" && A.some((l) => Math.abs(l.x - b.ox) < 24 && l.i > .5)) b.acesa = t;
  };
  /** para os testes: chama um bicho agora */
  X.agora = (q) => { relogio[q] = -1; if (q === "heli") relogio.heliN = 1; }; X.fig = fig; X.CEL = CEL; X.pinta = pinta; X.lugares = () => lugares; X.vultos = () => vulto; X.heli = () => heli; X.lista = () => B;
  return X;
})();
