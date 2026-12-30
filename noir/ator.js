// ATORES: gente de carne e osso que anda, mira, atira, senta no ombro e carrega coisa no meio da partida (Agente 000, dupla da loja).
// Usa o esqueleto e as poses do jogador, com roupa, cabeça, altura e largura próprias. Quem manda no ator só mexe em campos: x, face, aim, ws, ges, throwT...
"use strict";
window.ATOR = (() => {
  const K = 90 / 62, E3 = 3, cl = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  /** cada pixel da cabeça vale 2 pontos, como na roupa do ateliê */
  const PX = 2 / (E3 * .7), PRETO = ["#131317", "#1c1c21", "#28282e", "#131317"], CHUMBO = ["#20242a", "#2b3037", "#3a4049", "#20242a"];
  /** roupa do guarda-roupa do protagonista, toda na mesma cor. outras = {"parte:peça": cores} */
  const veste1 = (pecas, cor, pele, outras) => { const cores = {}; for (const k in pecas) if (pecas[k] !== "sem") cores[k + ":" + pecas[k]] = cor; return { corpo: "forte", alt: "alto", pele, ...pecas, cores: Object.assign(cores, outras) }; };
  const terno = (corpo, pele) => ({ corpo, alt: "medio", pele, fantasia: "v-agente", cabFan: 0, cores: { "fa-v-agente": ["#1d1f25", "#2b2e37"] } });
  const tatico = (x) => veste1({ camiseta: "longa", blusa: "nv-balistico", calca: "tatica", pe: "coturno", luva: "tatica", cotovelo: "tatica", joelho: "tatica", ...x }, CHUMBO, "#96603c", { "blusa:nv-balistico": PRETO, "joelho:tatica": PRETO, "cotovelo:tatica": PRETO, "pe:coturno": PRETO, "luva:tatica": PRETO });
  // pele/blusa/camisa/calca/pe: do escuro ao claro. nu = braço de fora. largo = quanto cada parte engorda. alt = altura em relação ao Marcos
  const LOOK = {
    agente: { blusa: "#0c0d11 #171920 #272a33 #434856", camisa: "#8d9096 #b9bcc2 #dcdee2 #f4f5f7", calca: "#0b0c10 #14161c #21242c #383c48", pe: "#050506 #0e0e11 #1d1d22 #4a4a54", gravata: "#5a0d14 #8c1822 #b52a34", pele: "#6d5f60 #a89a9a #d6cbc9 #f3ece9", alt: 1.06, cab: "agente", reserva: "homem" },
    agente2: { blusa: "#0c0d11 #171920 #272a33 #434856", camisa: "#8d9096 #b9bcc2 #dcdee2 #f4f5f7", calca: "#0b0c10 #14161c #21242c #383c48", pe: "#050506 #0e0e11 #1d1d22 #4a4a54", gravata: "#5a0d14 #8c1822 #b52a34", pele: "#6d5f60 #a89a9a #d6cbc9 #f3ece9", alt: 1.08, cab: "agente", reserva: "homem" , exo: 1 },
    fortao: { blusa: "#15160e #2b2d1d #43472f #5e6243", camisa: "#15160e #2b2d1d #43472f #5e6243", calca: "#1c1310 #33251e #4a372c #604a3b", pe: "#180f12 #362420 #4f322a #7e4f3b", pele: "#23130b #42261a #6b4230 #966349", nu: 1, alt: 1.2, largo: { peito: 1.42, bacia: 1.22, braco: 1.72, ante: 1.6, mao: 1.3, coxa: 1.3, canela: 1.2, pe: 1.12 }, cab: "fortao", reserva: "homem", cabE: 1.02 },
    // gente do capítulo de São Paulo: roupa do guarda-roupa do protagonista (ATELIE), cabeça própria. Todos no pixel do Marcos: cabE .952
    // o Norduk em missão usa máscara por cima da balaclava de rosto aberto; norduk2 é ele de cara limpa. O gorro da blusa fica sempre caído nas costas
    norduk: { alt: 1.03, cab: "norduk-bala", reserva: "homem", moch: "norduk", cabE: PX, rig: 1, ap: { corpo: "forte", alt: "alto", pele: "#84432a", fantasia: "sp-norduk" } },
    norduk2: { alt: 1.03, cab: "norduk-livre", reserva: "homem", moch: "norduk", cabE: PX, rig: 1, ap: { corpo: "forte", alt: "alto", pele: "#84432a", fantasia: "sp-norduk" } },
    // Dimo, todo de preto e de luva. dimo: em lugar seguro, touca, óculos escuro e manga curta. dimo2: em missão, balaclava, visão noturna, manga comprida, joelheira, cotoveleira, ombreira e coturno
    dimo: { alt: 1.03, reserva: "homem", cab: "dimo", moch: "dimo", cabE: PX, rig: 1, ap: { corpo: "forte", alt: "alto", pele: "#84432a", fantasia: "sp-dimo-casa" } },
    dimo2: { alt: 1.03, reserva: "homem", cab: "dimo2", moch: "dimo", cabE: PX, rig: 1, ap: { corpo: "forte", alt: "alto", pele: "#84432a", fantasia: "sp-dimo" } },
    // gente do FBP: escritório de terno e gravata, segurança de capacete, colete e joelheira
    fbp1: { alt: 1.02, cab: "fbp-homem", reserva: "homem", cabE: PX, rig: 1, ap: terno("normal", "#96603c") },
    fbp2: { alt: .97, cab: "fbp-mulher", reserva: "luana", cabE: PX, rig: 1, ap: terno("mulher", "#b67c58") },
    fbp3: { alt: 1.01, cab: "fbp-chefe", reserva: "homem", cabE: PX, rig: 1, ap: terno("forte", "#b67c58") },
    tat1: { alt: 1.05, cab: "tat-oculos", reserva: "homem", cabE: PX, rig: 1, ap: tatico() },
    tat2: { alt: 1.04, cab: "tat-barba", reserva: "homem", cabE: PX, rig: 1, ap: tatico({ cotovelo: "sem" }) },
    tat3: { alt: 1.07, cab: "tat-viseira", reserva: "homem", cabE: PX, rig: 1, ap: tatico({ calca: "cargo" }) },
    // os mesmos, infectados: cabeça própria e mão cinzenta
    "fbp1-inf": { alt: 1.02, cab: "fbp-homem-inf", reserva: "homem", cabE: PX, rig: 1, ap: terno("normal", "#7f8672") }, "fbp2-inf": { alt: .97, cab: "fbp-mulher-inf", reserva: "luana", cabE: PX, rig: 1, ap: terno("mulher", "#8d9480") }, "fbp3-inf": { alt: 1.01, cab: "fbp-chefe-inf", reserva: "homem", cabE: PX, rig: 1, ap: terno("forte", "#8d9480") },
    "tat1-inf": { alt: 1.05, cab: "tat-oculos-inf", reserva: "homem", cabE: PX, rig: 1, ap: tatico({ pele: "#7f8672" }) }, "tat2-inf": { alt: 1.04, cab: "tat-barba-inf", reserva: "homem", cabE: PX, rig: 1, ap: tatico({ cotovelo: "sem", pele: "#7f8672" }) }, "tat3-inf": { alt: 1.07, cab: "tat-viseira-inf", reserva: "homem", cabE: PX, rig: 1, ap: tatico({ calca: "cargo", pele: "#7f8672" }) },
    nerd: { blusa: "#2a1d2a #4d3844 #664854 #b99695", camisa: "#2a1d2a #4d3844 #664854 #b99695", calca: "#1d1824 #352c3c #423b50 #74525c", pe: "#6a2444 #a43e6c #dc6c9c #f6aac8", pele: "#7a4c44 #b98478 #e6b9aa #fadfd4", alt: .72, largo: { peito: .82, braco: .8, ante: .84, coxa: .84, canela: .84 }, cab: "nerd", reserva: "luana", cabE: 1.22 }
  };
  const PRONTA = {}, TEX = {}; let G, B, PO, tex; const lig = () => { if (G) return true; if (!window.PONTE || !PONTE.pronto) return false; G = PONTE.G; B = G.B; PO = G.PO; tex = G.tex; return true; };
  const tinge = (r, l) => { const p = cl(l / 118, 0, .999) * (r.length - 1), i = p | 0, f = p - i; return r[i].map((v, k) => mix(v, r[i + 1][k], f)); };
  function veste(n) {
    if (PRONTA[n]) return PRONTA[n]; if (!lig()) return null; const r = LOOK[n], RP = G.RP, M = B.E.marcos, ram = {}, sub = [], subo = []; for (const k of ["blusa", "camisa", "calca", "pe", "pele", "gravata"]) if (r[k]) ram[k] = r[k].split(" ").map(hex);
    if (!r.ap) M.os.forEach((o, i) => { const q = RP.PC[o.k] || RP.PC[o.k.replace(/L$/, "P")]; if (!q) return; const w = q.w, h = q.h, src = new ImageData(new Uint8ClampedArray(q.im.data), w, h), d = src.data, br = o.t === "braco" || o.t === "ante", mg = o.t === "braco";
      for (let k = 0; k < q.z.length; k++) { const z = q.z[k]; if (!z || o.t === "cabeca") continue; const j = k * 4, l = d[j] * .3 + d[j + 1] * .59 + d[j + 2] * .11, y = k / w / E3 | 0, x = k % w / E3 | 0; const pal = ram.gravata && z === 2 && (o.t !== "peito" || y > h / E3 * .56); let g = z === 1 || z === 6 || pal ? ram.blusa : z === 2 ? ram.camisa : z === 3 ? ram.calca : z === 4 ? ram.pe : z === 5 ? ram.pele : z === 8 ? (r.nu ? ram.pele : ram.camisa) : null;
        if (r.nu && br && (z === 1 || z === 6 || z === 2)) g = mg && y < 4 ? ram.blusa : ram.pele; if (ram.gravata && o.t === "ante" && (z === 5 || z === 2 || z === 8)) g = y > h / E3 * .84 ? ram.camisa : ram.blusa; if (ram.gravata && o.t === "peito" && z === 2 && !pal && x % 3 === 1) g = ram.gravata; if (!g) continue; const c = tinge(g, (ram.gravata && o.t === "ante" && z === 5 && g === ram.blusa ? l * .5 : l) * 1.14 + 6); d[j] = c[0]; d[j + 1] = c[1]; d[j + 2] = c[2]; }
      const f = r.largo && r.largo[o.t] || 1, W = Math.max(E3, Math.round(w / E3 * f) * E3); let out = src; if (W !== w) { out = new ImageData(W, h); for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) { const a = Math.min(w - 1, (Math.floor(Math.floor(x / E3) / (W / E3) * (w / E3)) * E3) + x % E3), s = (y * w + a) * 4, t = (y * W + x) * 4; for (let c = 0; c < 4; c++) out.data[t + c] = d[s + c]; } }
      const [x, y] = B.reserva(W, h); B.ctx.putImageData(out, x, y); B.sobe(x, y, W, h); sub[i] = [x, y, W, h]; subo[i] = [o.o[0] * W / w, o.o[1]]; });
    const v = PRONTA[n] = { r, sub, subo, cab: null }; const poe = (nm, volta) => { const i = new Image(); i.onload = () => { const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; c.getContext("2d").drawImage(i, 0, 0); v.wh = [i.width, i.height]; v.cab = B.poe3(c, i.width * .46, i.height - 5); B.sobe(...v.cab.c); }; i.onerror = () => volta && poe(volta); i.src = "noir/pecas/etapas/cab-" + nm + ".png"; }; poe(r.cab, r.reserva); return v;
  }
  // exoesqueleto por cima da roupa: peça presa em cada junta. [arquivo, x e y da junta na imagem, giro em relação ao membro]
  const EXO = { peito: [["peito", .42, 1.02, -Math.PI / 2]], bacia: [["bacia", .5, .1, Math.PI / 2]], braco: [["braco", .42, -.02, Math.PI / 2], ["ombro", .5, .36, Math.PI / 2]], ante: [["ante", .5, -.02, Math.PI / 2]], coxa: [["coxa", .45, -.02, Math.PI / 2]], canela: [["canela", .5, .14, Math.PI / 2]], pe: [["pe", .26, -.75, null]] }, XP = {};
  function exo(n) { if (XP[n]) return XP[n].p; const q = XP[n] = { p: null }, i = new Image(); i.onload = () => { const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; c.getContext("2d").drawImage(i, 0, 0); q.p = B.poe3(c, 0, 0); q.w = i.width; q.h = i.height; B.sobe(...q.p.c); }; i.src = "noir/pecas/etapas/" + n + ".png"; return null; }
  /** peça desenhada na malha do guarda-roupa novo: 2 pontos por pixel, e não os 3 das peças antigas */
  const FINO = 2 / 3;
  function vesteExo(o, q, a) { const L = EXO[o.t]; if (!L) return; for (const [m, x, y, g] of L) { const n = "exo-" + m, p = exo(n); if (!p) continue; const k = XP[n], f = /L$/.test(o.k) ? .55 : 1; B.peca(p.c, [k.w * x * E3, k.h * y * E3], B.esc3 * .92, q[0], q[1], g == null ? a - o.a0 : a + g, [1.5 * f, 1.32 * f, .84 * f]); } }
  /** ganchos de desenho deste corpo, no lugar dos do Marcos */
  function vest(p) {
    const v = veste(p.ator); if (!v) return null; const ca = B.E.marcos.id.cabeca, fe = window.FERIDAS && p.dono ? FERIDAS.ator(p, v) : null, V = v.r.ap && ATELIE.vestAtor(p.ator, v.r.ap);
    if (v.r.ap && !V) return { sub: null, some: () => true, costas() {}, depois() {} }; // o guarda-roupa ainda não chegou
    return { sub: V ? null : fe || v.sub, subo: V ? null : v.subo, glow: V && V.glow, S: V ? V.S : null, pecaDe: V ? V.pecaDe : null, some: (i) => i === ca ? !!v.cab : V ? V.some(i) : false,
      // mochila: o topo fica na linha do ombro e o fundo na cintura, encostada nas costas
      costas(_, noPeito, at) { if (!v.r.moch) return; const n = "moch-" + v.r.moch, m = exo(n); if (!m) return; const q = noPeito(-4.5, 18.5), k = XP[n]; B.peca(m.c, [k.w * E3, 0], B.esc3 * FINO, q[0], q[1], at, [1.1, 1.1, 1.15]); },
      depois(i, o, q, a) { if (V && i !== ca) V.depois(i, o, q, a); if (v.r.moch && o.t === "peito") { const m = exo("moch-alca"), k = XP["moch-alca"]; if (m) B.peca(m.c, [k.w * .5 * E3, k.h * .98 * E3], B.esc3 * FINO, q[0], q[1], a - o.a0, [1.1, 1.1, 1.15]); } if (v.r.exo) vesteExo(o, q, a); if (i === ca && v.cab) B.peca(v.cab.c, v.cab.o, B.esc3 * .7 * (v.r.cabE || 1), q[0], q[1], a - o.a0, [1, 1, 1]); } };
  }
  /** depois da pose: onde está cada mão, o ombro e a cabeça, em pixels do mundo */
  function marca(p, P, J, y) { const I = PO.I, e = p.alt || 1, d = P.d, f = (k, ex = 0) => { const q = J.P[I[k]], a = J.A[I[k]]; return [P.x + d * (q[0] + Math.cos(a) * ex) * e, y + (q[1] + Math.sin(a) * ex + J.h) * e, a]; }; p.pos = { maoP: f("maoP", 5), maoL: f("maoL", 5), ombro: f("bracoP"), cab: f("cabeca"), peito: f("peito"), z: P.z, d, boca: P.boca && [P.x + d * P.boca[0] * e, y + P.boca[1] * e] }; }
  /** onde caiu no mundo um pixel do desenho da cabeça (o LED do óculos, por exemplo) */
  function naCabeca(p, x, y) { const v = PRONTA[p.ator], c = p.pos && p.pos.cab; if (!v || !v.wh || !c) return null; const m = B.E.marcos, a = c[2] - m.os[m.id.cabeca].a0, k = E3 * B.esc3 * .7 * (v.r.cabE || 1) * (p.alt || 1), dx = (x - v.wh[0] * .46) * k, dy = (v.wh[1] - 5 - y) * k; return [c[0] + p.pos.d * (dx * Math.cos(a) - dy * Math.sin(a)), c[1] + dx * Math.sin(a) + dy * Math.cos(a)]; }
  /** rastro de uma luz pequena que se move depressa (olho do Observador, visão noturna do Dimo): por onde ela passou no último quarto de segundo. Parado não há rastro; o salto entre dois lugares também não deixa um. m guarda a memória de quem usa */
  const VIDA = .19;
  function rastro(m, quem, c, on, dt, cor) {
    let l = m.l || []; if (m.q !== quem) { l = []; m.q = quem; } const u = l[l.length - 1]; if (u) { const dx = c[0] - u.x, dy = c[1] - u.y; if (Math.hypot(dx, dy) > 60) l = []; else if (Math.abs(dy) > 2) for (const q of l) q.y += dy * .8; } // a cabeça sobe e desce ao trocar de pose: o rastro acompanha em vez de fazer degrau
    for (const q of l) q.t += dt; l = l.filter((q) => q.t < VIDA); const v = l[l.length - 1]; if (!v || Math.hypot(c[0] - v.x, c[1] - v.y) > 1.2) l.push({ x: c[0], y: c[1], t: 0, on }); m.l = l;
    const P = l.concat({ x: c[0], y: c[1], t: 0, on }); for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], dx = b.x - a.x, dy = b.y - a.y; if (Math.hypot(dx, dy) < .6) continue; const k = 1 - a.t / VIDA, g = Math.min(a.on, b.on); PONTE.G.linha.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: m.z || 4.2, s: .5, c: cor(k), a: .62 * k * k * g, dx, dy }); }
  }
  /** imagem: a do Codex quando existe; senão, o desenho simples feito em código */
  function obj(n, w, h, f) { if (!lig()) return null; if (TEX[n]) return TEX[n]; const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); f((a, b, l, m, cor) => { x.fillStyle = cor; x.fillRect(a, b, l, m); }, x); TEX[n] = MOTOR.textura(c); const i = new Image(); i.onload = () => { TEX[n] = MOTOR.textura(i); }; i.src = "noir/pecas/etapas/" + n + ".png"; return TEX[n]; }
  /** quadro girado em torno de um ponto da imagem (ax, ay de 0 a 1, ay de baixo para cima) */
  function quad(t, x, y, z, a, o = {}) { const e = o.e || 1, w = t.w * e * (o.ex || 1), h = t.h * e * (o.ey || 1), d = o.d < 0 ? -1 : 1, c = Math.cos(a), s = Math.sin(a), ax = (o.ax == null ? .5 : o.ax) * w * d, ay = (o.ay == null ? .5 : o.ay) * h; return { tex: t, o: [x - ax * c + ay * s, y - ax * s - ay * c, z], u: [w * d * c, w * d * s, 0], w: [-h * s, h * c, 0], n: [0, 0, 1], uv: o.uv || [0, 0, 1, 1], cor: o.cor || [1, 1, 1, 0], rug: o.rug == null ? .6 : o.rug, vira: d < 0 }; }
  function novo(look, x, o = {}) { return Object.assign({ ator: look, alt: LOOK[look].alt, x, y: 322, gy: 322, face: 1, aim: 0, onGround: true, vx: 0, vy: 0, ws: [null, null], cur: 0, perks: {}, fireT: 0, melT: 0, butT: 0, throwT: 0, kickT: 0, kick: 0, zc: 8 }, o); }
  /** relógios que o jogo normalmente toca no jogador */
  function tempo(p, dt) { for (const k of ["fireT", "melT", "butT", "throwT", "kickT", "dodgeT", "swapT", "relT", "usaT"]) if (p[k] > 0) p[k] = Math.max(0, p[k] - dt); p.kick = Math.max(0, (p.kick || 0) - dt * 26); }
  const L = new Set(); /* atores em cena */ const entra = (p) => (L.add(p), p), sai = (p) => L.delete(p);
  return { LOOK, naCabeca, rastro, veste, vest, marca, obj, quad, novo, tempo, entra, sai, lista: L, limpa: () => L.clear(), K };
})();
