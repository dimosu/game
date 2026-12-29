// HERDADOS: o que já existia no jogo base e ainda não aparecia no remaster. Ralph (três versões), colete no corpo, avisos dos golpes
// dos chefes, rojão, poeira mágica, acontecimentos no horizonte e ícones da loja. As regras continuam no jogo base: aqui só se desenha.
window.HERDA = (() => {
  const K = 90 / 62, G0 = 322, X = (x) => x * K, Y = (y) => (G0 - y) * K, R = Math.random, rnd = (a, b) => a + R() * (b - a), cl = (v, a, b) => v < a ? a : v > b ? b : v, PC = "noir/pecas/", V_ = "?v=1";
  const T = {}, pede = {};
  /** textura sob demanda: devolve null até a figura chegar */
  function tex(n, url) { if (T[n]) return T[n]; if (!pede[n]) { pede[n] = 1; const i = new Image(); i.onload = () => { T[n] = MOTOR.textura(i); }; i.onerror = () => { pede[n] = 2; }; i.src = url; } return null; }
  const plano = (t, x, y, z, o = {}) => { const e = o.e || 1, w = t.w * e, h = t.h * e; return Object.assign({ tex: t, o: [o.vira ? x + w : x, y, z], u: [o.vira ? -w : w, 0, 0], w: [0, h, 0], rug: .9 }, o.p); };
  const chao = (t, x, y, r, cor) => ({ tex: t, o: [x - r, y + .7, 12 - r * .3], u: [r * 2, 0, 0], w: [0, 0, r * .6], n: [0, 1, 0], uv: [0, 0, 1, 1], cor, rug: 1 });
  function pint(w, h, f) { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); f((a, b, cor, l = 1, m = 1) => { x.fillStyle = cor; x.fillRect(a, b, l, m); }); return MOTOR.textura(c); }
  let M_ = null;
  function miudos() {
    if (M_) return M_; M_ = {};
    M_.alvo = pint(48, 24, (p) => { for (let y = 0; y < 24; y++) for (let x = 0; x < 48; x++) { const d = Math.hypot((x - 23.5) / 23.5, (y - 11.5) / 11.5); if (d < 1 && d > .84 || d < .16 || d < .84 && d > .2 && (Math.abs(x - 23.5) < 1 || Math.abs(y - 11.5) < .6)) p(x, y, "#ffffff"); } });
    M_.espinho = pint(12, 40, (p) => { for (let y = 0; y < 40; y++) { const w = Math.max(1, Math.round(10 * Math.pow((y + 2) / 42, .8))), a = 6 - (w >> 1) + (y < 12 ? 1 : 0); p(a, y, y < 9 ? "#cdbfa4" : "#4e4650", w, 1); p(a, y, y < 14 ? "#fff3d8" : "#7d7280", Math.max(1, w * .35 | 0), 1); if (y % 7 === 3 && w > 4) p(a + 1, y, "#241f28", w - 2, 1); } });
    M_.mina = pint(18, 8, (p) => { p(1, 4, "#191d17", 16, 4); p(2, 3, "#4a5242", 14, 3); p(2, 3, "#6d785f", 14, 1); p(4, 6, "#2c3227", 10, 1); p(7, 1, "#2a2e26", 4, 2); });
    M_.granada = pint(8, 10, (p) => { p(1, 3, "#33402a", 6, 6); p(2, 2, "#4c5c3c", 4, 7); p(2, 3, "#74865a", 1, 4); p(3, 0, "#9aa3ab", 2, 2); p(5, 1, "#c9a24a", 2, 1); });
    M_.obus = pint(6, 20, (p) => { p(1, 4, "#3a4038", 4, 13); p(2, 4, "#6d785f", 1, 13); p(2, 0, "#6d785f", 2, 4); p(0, 1, "#23271f", 6, 2); p(2, 17, "#c9772c", 2, 3); });
    M_.vara = pint(26, 5, (p) => { p(0, 2, "#b98f56", 18, 1); p(0, 3, "#7c5c34", 18, 1); p(15, 0, "#a3242a", 9, 5); p(15, 0, "#d84a40", 9, 1); p(15, 4, "#651318", 9, 1); p(24, 1, "#ffe6a0", 2, 3); });
    M_.heli = pint(46, 16, (p) => { p(14, 5, "#11131a", 18, 8); p(11, 7, "#11131a", 4, 5); p(30, 7, "#11131a", 14, 2); p(42, 3, "#11131a", 2, 8); p(12, 7, "#2d3a4a", 4, 3); p(14, 14, "#11131a", 17, 1); p(17, 12, "#11131a", 1, 2); p(27, 12, "#11131a", 1, 2); p(22, 3, "#11131a", 2, 2); });
    return M_;
  }

  // ================= RALPH =================
  const ALT = { caramelo: 58, robo: 58, turbo: 58 }, PASSOS = 8, CORRE = 4, LUZ = { robo: [.25, .95, 1], turbo: [1, .12, .08] };
  const fig = (s, n) => s === "caramelo" && !/^passo/.test(n) ? tex("ca_" + n, PC + "etapas/ralph-" + n + ".png") : tex(s[0] + "_" + n, PC + "ralph/" + s + "-" + n + ".png" + V_);
  const DONO = new WeakMap();
  /** escolhe o desenho pela ação que o jogo base manda; o passo acompanha a distância andada, então a pata não escorrega */
  function pose(o, s, anim, actT, x, y, dt) {
    let q = DONO.get(o); if (!q) DONO.set(o, q = { x, y, d: 0, par: 0, t: 0 }); const dx = Math.abs(x - q.x); q.ar = Math.abs(y - q.y) > 1.2 * Math.max(dt, .016) * 60; q.x = x; q.y = y; if (dx < 60) q.d += dx * K; q.t += dt;
    q.par = anim === "idle" ? q.par + dt : 0;
    if (anim === "bark") return ["late", "para"][actT * 6 % 2 | 0]; if (anim === "bite") return actT < .3 ? "pula" : "late"; if (q.ar && anim !== "idle") return "pula";
    if (anim === "run") return "corre" + (q.d / 27 % CORRE | 0); if (anim === "walk") return "passo" + (q.d / 9 % PASSOS | 0); return q.par > 7 ? "senta" : "para";
  }
  function cao(o, s, anim, actT, face, PL, LZ, CO, dt, part) {
    if (!ALT[s]) return; const n = pose(o, s, anim, actT, o.x, o.y, dt), t = fig(s, n) || fig(s, "para"); for (const k of ["para", "late", "pula", "senta"]) fig(s, k); if (!t) return;
    const q = DONO.get(o), x = X(o.x), y = Y(o.y), resp = n === "para" || n === "senta" ? 1 + .012 * Math.sin(q.t * 3.1) : 1, pl = plano(t, x - t.w / 2, y, 17, { vira: face < 0, p: { cor: [1.16, 1.13, 1.1, .02] } }); pl.w[1] *= resp; PL.push(pl);
    if (o.boca && o.boca.length && window.PONTE) { const b = x + (face < 0 ? -1 : 1) * t.w * .44, by = y + t.h * (/corre/.test(n) ? .62 : .7), v = o.boca.some((q) => q.kind === "pow") ? [.5, .38, .12] : [.16, .36, .17]; PONTE.G.linha.push({ x: b, y: by, z: 18, s: 4, c: v, a: 1, dx: 8, dy: 0 }); PONTE.G.linha.push({ x: b, y: by, z: 18.2, s: 1, c: [.62, .7, .5], a: 1, dx: 5, dy: 0 }); } /* o que ele traz na boca */ const L = LUZ[s]; if (L) { const hx = x + (face < 0 ? -1 : 1) * t.w * .4, hy = y + t.h * (n === "senta" ? .84 : /corre|late/.test(n) ? .72 : .84); LZ.push({ x: hx, y: hy, z: 30, r: s === "robo" ? 74 : 56, c: L, i: (s === "robo" ? .5 : .38) * (.88 + .12 * Math.sin(q.t * 5)), limpo: 1 }); }
    if (anim === "run" && y < 3 && R() < dt * 9) part.push({ x: x - (face < 0 ? -1 : 1) * 26, y: 2, z: 16, s: rnd(1.2, 2.2), c: [.3, .28, .27], a: .35, vx: rnd(-14, 14), vy: rnd(8, 22), vida: .5, cres: 5, luz: 1 });
  }

  // ================= COLETE NO CORPO =================
  // O molde sai do próprio tronco de quem veste (Marcos ou qualquer corpo do provador): por isso cabe em gordo, magro, forte e mulher.
  const VAGA = new WeakMap(), hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), COR = { f: hx("#15171b"), b: hx("#22252b"), m: hx("#31353d"), c: hx("#434851"), l: hx("#6b727d"), o: hx("#0a0b0d"), k: hx("#b09a5c"), kk: hx("#806c3a"), me: hx("#8d949c") };
  const ruido = (x, y) => { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); };
  /** cor do colete em (u da coluna 0 costas a 1 peito, v da altura), n = estado 0 inteiro, 1 gasto, 2 rasgado */
  function pano(u, v, x, y, W, H, n) {
    const alca = v < .25; if (v < .06 || v > .9 || alca && (u < .3 || u > .74)) return null;
    if (n === 2 && (ruido(x >> 1, y >> 1) > .9 && v > .28 || v > .8 && ruido(x >> 1, 7) > .55)) return null;
    let c = u < .16 ? "f" : u < .42 ? "b" : u < .84 ? "m" : "c"; if (alca) return u < .36 || u > .68 ? COR.o : v > .18 ? COR.me : COR[c];
    if (v < .285 || v > .865) return COR.o; const yy = v * H;
    if (u > .5 && v < .56) { c = u > .92 ? "l" : "c"; if (v < .33) c = "l"; if (v > .52) c = "b"; if (u < .545) c = "o"; if (v > .37 && v < .43 && u > .62 && u < .86) c = "k"; }
    else if (v > .6 && v < .82 && u > .34) { const g = (u - .34) / .66 * 2 % 1; c = g < .1 ? "o" : v < .665 ? "l" : v < .7 ? "f" : g > .8 ? "b" : "c"; if (g > .4 && g < .56 && v > .68 && v < .75) c = "me"; }
    else if (u < .5 && v > .34) c = (yy / Math.max(2, H * .075) | 0) % 2 ? "f" : c;
    if (n && ruido(x >> 1, y >> 1) > (n === 1 ? .93 : .8) && v > .28) return n === 2 || ruido(x >> 1, (y >> 1) + 9) > .5 ? COR.k : COR.o; if (n && ruido(x >> 2, y >> 1) > .9) return COR.kk;
    return COR[c];
  }
  function molde(B, c, passo, n) {
    const d = B.ctx.getImageData(c[0], c[1], c[2], c[3]).data, W = Math.floor(c[2] / passo), H = Math.floor(c[3] / passo), sai = document.createElement("canvas"), B_ = 2; sai.width = c[2] + B_ * 2 * passo; sai.height = c[3]; const g = sai.getContext("2d"), L = [];
    for (let y = 0; y < H; y++) { let a = -1, b = -1; for (let x = 0; x < W; x++) if (d[(((y + .5) * passo | 0) * c[2] + ((x + .5) * passo | 0)) * 4 + 3] > 100) { if (a < 0) a = x; b = x; } L.push([a, b]); }
    const v0 = L.findIndex((l) => l[0] >= 0), v1 = H - 1 - [...L].reverse().findIndex((l) => l[0] >= 0); if (v0 < 0) return null; const lg = L.filter((l) => l[0] >= 0).map((l) => l[1] - l[0]).sort((a, b) => a - b), meio = lg[lg.length >> 1] || 1, h = v1 - v0 + 1;
    for (let y = v0; y <= v1; y++) { let [a, b] = L[y]; if (a < 0) continue; const v = (y - v0 + .5) / h; if (v > .25) { b += v > .6 && v < .82 && n < 2 ? 2 : 1; a -= 1; } else if (b - a < meio * .6) { const m = (a + b) / 2; a = Math.round(m - meio * .42); b = Math.round(m + meio * .42); } for (let x = a; x <= b; x++) { const u = (x - a + .5) / (b - a + 1), k = pano(u, v, x, y, b - a + 1, h, n); if (!k) continue; const borda = (x === a || x === b) && v > .25, m = borda && x === a ? .55 : 1; g.fillStyle = `rgb(${k[0] * m | 0},${k[1] * m | 0},${k[2] * m | 0})`; g.fillRect((x + B_) * passo, y * passo, passo, passo); } }
    return { cv: sai, dx: B_ * passo };
  }
  const nivel = (a) => a > 60 ? 0 : a > 28 ? 1 : 2;
  /** embrulha a roupa atual: quando o tronco acaba de ser desenhado, o colete vai por cima dele, com a mesma inclinação */
  function colete(p, V) {
    if (!p || !(p.armor > 0) || !PONTE.G) return V; const B = PONTE.G.B, n = nivel(p.armor);
    const poe = (i, o, q, a, c, og, passo, claro) => {
      let v = VAGA.get(p); if (!v) VAGA.set(p, v = { s: "", at: null, r: null, t: 0 }); const s = [c, passo, n].join(), t = performance.now(); if (v.s !== s || t - v.t > 2500 && v.t) { v.t = t; const d = B.ctx.getImageData(c[0], c[1], c[2], c[3]).data; let z = 0; for (let k = 3; k < d.length; k += 28) z = z * 31 + d[k] | 0; if (v.s !== s || v.z !== z) { v.s = s; v.z = z; const m = molde(B, c, passo, n); if (!m) return; const w = 170, h = 190; if (!v.at) v.at = B.reserva(w, h); B.ctx.clearRect(v.at[0], v.at[1], w, h); B.ctx.drawImage(m.cv, v.at[0], v.at[1]); B.sobe(v.at[0], v.at[1], w, h); v.r = { c: [v.at[0], v.at[1], Math.min(w, m.cv.width), Math.min(h, m.cv.height)], dx: m.dx }; } }
      if (v.r) B.peca(v.r.c, [og[0] + v.r.dx, og[1]], B.esc3, q[0], q[1], a, claro, 1);
    };
    return Object.assign({}, V, { sub: V && V.sub, subo: V && V.subo, some: V && V.some, costas: (...a) => V && V.costas && V.costas(...a), depois(i, o, q, a, ...r) { V && V.depois && V.depois(i, o, q, a, ...r); if (o.k !== "peito") return; const pr = V && V.pecaDe && V.pecaDe(o, a); if (pr) poe(i, o, q, pr.a, pr.c, pr.o, 2, [1, 1, 1]); else poe(i, o, q, a - o.a0, V && V.sub && V.sub[i] || o.c, V && V.subo && V.subo[i] || o.o, 3, [1, 1, 1]); } });
  }

  // ================= AVISOS E GOLPES DOS CHEFES =================
  const VERM = [1, .12, .08];
  function chefes(PL, LZ, tempo, part, linha) {
    const m = miudos(), pis = (v) => .5 + .5 * Math.sin(tempo * v), risca = (x0, y0, x1, y1, s, c, a) => linha.push({ x: (X(x0) + X(x1)) / 2, y: (Y(y0) + Y(y1)) / 2, z: 15, s, c, a, dx: (X(x1) - X(x0)), dy: Y(y1) - Y(y0) });
    const marca = (x, y, r, k, c = VERM) => { PL.push(chao(m.alvo, X(x), Y(y), r * K * (1.25 - .25 * k), [c[0], c[1], c[2], .35 + .5 * k * pis(26)])); LZ.push({ x: X(x), y: Y(y) + 16, z: 16, r: 90 + r, c, i: (1 + 2.4 * k) * (.5 + .5 * pis(26)), limpo: 1 }); };
    for (const q of S.cmort || []) if (q.t >= 0) { marca(q.x, q.y, q.r * .7, Math.min(1, q.t)); if (q.t > .7) { const y = Y(q.y) + (1 - q.t) / .3 * 350; PL.push(plano(m.obus, X(q.x) - 4, y, 14, { e: 1.4 })); part.push({ x: X(q.x), y: y + 28, z: 13, s: 2, c: [6, 2.6, .7], a: .9, vy: 50, vx: rnd(-8, 8), vida: .25 }); } }
    for (const q of S.cstrike || []) if (q.t >= 0) { marca(q.x, q.y, 22, Math.min(1, q.t / .6)); risca(q.x, q.y - 230, q.x, q.y, .7, [7, .9, .7], .5 + .4 * pis(34)); if (q.t > .6) { const k = cl((q.t - .6) / .3, 0, 1); risca(q.x, q.y - 230, q.x, q.y, 5 * k, [8, 6.4, 3.6], k); LZ.push({ x: X(q.x), y: Y(q.y) + 60, z: 30, r: 260, c: [1, .85, .6], i: 5 * k, limpo: 1 }); } }
    for (const q of S.cgren || []) { PL.push(plano(m.granada, X(q.x) - 6, Y(q.y), 15, { e: 1.4 })); if ((tempo * 14 | 0) % 2) LZ.push({ x: X(q.x), y: Y(q.y) + 12, z: 24, r: 60, c: VERM, i: 2, limpo: 1 }); marca(q.tx, q.gy, 28, .5); }
    for (const q of S.cmine || []) { PL.push(plano(m.mina, X(q.x) - 11, Y(q.y), 15, { e: 1.2 })); const ar = q.arm > 0, on = ar || (tempo * 8 | 0) % 2; if (on) { LZ.push({ x: X(q.x), y: Y(q.y) + 12, z: 24, r: 58, c: ar ? [1, .8, .25] : VERM, i: 1.8, limpo: 1 }); linha.push({ x: X(q.x), y: Y(q.y) + 9, z: 17, s: 1.4, c: ar ? [6, 4.6, 1.4] : [8, .8, .6], a: 1, dx: 0, dy: .6 }); } if (!ar && q.rest) PL.push(chao(m.alvo, X(q.x), Y(q.y), 34, [1, .1, .08, .22])); }
    for (const s of S.bspikes || []) { if (s.t < 0) continue; if (s.t < .45) { marca(s.x, s.y, 11, s.t / .45); continue; } const k = s.t < .55 ? (s.t - .45) / .1 : s.t > .8 ? Math.max(0, 1 - (s.t - .8) / .15) : 1; if (k <= 0) continue; for (const [dx, e] of [[-9, .72], [0, 1.15], [9, .86]]) { const pl = plano(m.espinho, X(s.x) + dx - 6 * e, Y(s.y), 15 + (dx ? 0 : 1), { e }); pl.w[1] *= k; PL.push(pl); } LZ.push({ x: X(s.x), y: Y(s.y) + 22, z: 40, r: 80, c: [1, .5, .35], i: .7 * k, limpo: 1 }); if (s.t < .6) for (let i = 0; i < 3; i++) part.push({ x: X(s.x) + rnd(-14, 14), y: Y(s.y) + 3, z: 17, s: rnd(1, 2.4), c: [.2, .17, .16], a: 1, vx: rnd(-70, 70), vy: rnd(60, 190), g: 420, vida: .7, luz: 1 }); }
    if (S.beam) { const b = S.beam; if (!b.on) risca(b.x0, b.y0, b.x1, b.y1, .6, [7, .8, .6], .45 + .45 * pis(50)); else { risca(b.x0, b.y0, b.x1, b.y1, 5 + pis(60), [6, .7, .8], .6); risca(b.x0, b.y0, b.x1, b.y1, 1.8, [9, 7, 7], 1); for (const k of [.02, .5, 1]) LZ.push({ x: X(b.x0 + (b.x1 - b.x0) * k), y: Y(b.y0 + (b.y1 - b.y0) * k), z: 34, r: 230, c: VERM, i: 4, limpo: 1 }); part.push({ x: X(b.x1), y: Y(b.y1), z: 17, s: rnd(1, 2), c: [8, 3, 1.4], a: 1, vx: rnd(-140, 140), vy: rnd(20, 190), g: 420, vida: .45 }); } }
    for (const w of S.bwaves || []) { const a = cl(1 - w.r / w.max, 0, 1); for (const s of [-1, 1]) { const x = X(w.x + s * w.r), y = Y(w.y); for (let i = 0; i < 3; i++) part.push({ x: x + rnd(-7, 7), y: y + rnd(0, 14), z: 16, s: rnd(2, 5) * (.4 + a), c: [.42, .39, .35], a: .7 * a, vx: s * rnd(10, 60), vy: rnd(40, 130) * a, g: 260, vida: .4, luz: 1 }); LZ.push({ x, y: y + 14, z: 26, r: 90, c: [1, .7, .4], i: 1.4 * a, limpo: 1 }); } }
    if (S.bmark) marca(S.bmark.x, S.bmark.y, 18, cl(1 - S.bmark.t / .6, .2, 1), [.62, .2, 1]);
    const z = S.boss; if (!z || z.state === "dead" || !(z.tell > 0)) return;
    if (z.bs === "dash" || z.bs === "charge") { const n = Math.min(z.dx0 + 110, 540) / 26 | 0; for (let i = 1; i < n; i++) { const x = z.x + z.dir * i * 26, on = pis(26 - i * .2) > .3 + .4 * Math.sin(i - tempo * 16); if (on) PL.push({ tex: m.alvo, o: [X(x) - 11, Y(z.y) + .7, 6], u: [22, 0, 0], w: [0, 0, 7], n: [0, 1, 0], uv: [.45, .4, .55, .6], cor: [1, .14, .08, .9], rug: 1 }); } LZ.push({ x: X(z.x + z.dir * 60), y: Y(z.y) + 14, z: 20, r: 190, c: VERM, i: 2.4 * pis(24), limpo: 1 }); }
    if (z.cap && (z.bs === "burst" || z.bs === "sweep")) try { const [mx, my] = capMuzzle(z), a = Math.atan2(z.aimY - my, z.aimX - mx); risca(mx, my, mx + Math.cos(a) * 700, my + Math.sin(a) * 700, .6, [8, .7, .5], .5 + .4 * pis(50)); linha.push({ x: X(z.aimX), y: Y(z.aimY), z: 18, s: 2, c: [9, 1, .7], a: 1, dx: 0, dy: .6 }); } catch (e) {}
  }

  // ================= ROJÃO, POEIRA MÁGICA =================
  const corDe = (h) => /^#[0-9a-f]{6}$/i.test(h || "") ? hx(h).map((v) => v / 255) : [1, .7, .3];
  function rojao(PL, LZ, part) {
    const m = miudos(); for (const q of S.projs) { if (q.k !== "fogo") continue; const x = X(q.x), y = Y(q.y), a = Math.atan2(-q.vy, q.vx), c = corDe(q.col), t = m.vara, C = Math.cos(a), s = Math.sin(a), w = t.w * 1.1, h = t.h * 1.1; PL.push({ tex: t, o: [x - (w * C - h * s) / 2, y - (w * s + h * C) / 2, 15], u: [w * C, w * s, 0], w: [-h * s, h * C, 0], rug: .9 }); LZ.push({ x, y, z: 26, r: 170, c, i: 3 }); for (let i = 0; i < 2; i++) part.push({ x: x - C * 14, y: y - s * 14, z: 14, s: rnd(.8, 2), c: c.map((v) => v * 6 + .6), a: 1, vx: -C * 60 + rnd(-26, 26), vy: -s * 60 + rnd(-26, 26), g: 90, vida: rnd(.2, .55) }); }
    for (const q of S.fogoSub || []) { const c = corDe(q.col); part.push({ x: X(q.x), y: Y(q.y), z: 14, s: 1.6, c: c.map((v) => v * 7 + .4), a: 1, vx: 0, vy: 0, vida: .09 }); }
  }
  function poeira(p, LZ, part, dt) { if (!p || p.dead || !(p.poeiraT > 0)) return; const f = p.poeiraT < 10 ? .4 + .6 * (Math.sin(p.poeiraT * 9) > 0) : 1, x = X(p.x), y = Y(p.y); LZ.push({ x, y: y + 48, z: 34, r: 120, c: [.8, .92, 1], i: .9 * f, limpo: 1 }); if (R() < dt * 26 * f) part.push({ x: x + rnd(-20, 20), y: y + rnd(4, 84), z: rnd(8, 20), s: rnd(.5, 1.2), c: [4.4, 5, 5.6], a: 1, vx: rnd(-8, 8), vy: rnd(6, 26), vida: rnd(.4, 1.1) }); }

  // ================= HORIZONTE: a cidade também está em guerra =================
  // Raro e longe (55 a 150 s entre um e outro, como no jogo base). Atrás das casas: só aparece onde há céu.
  let H = null, prox = rnd(25, 55); const ZH = -300, ceu = (cam, f) => cam.y + (f - cam.sh) * cam.mh * (cam.d - ZH) / cam.d; // altura do céu a uma fração da tela
  function horizonte(m, cam, PL, LZ, part, dt, tempo, fora) {
    if (!dt) return; const longe = (k, v) => { try { SFX.longe && SFX.longe(k, v, rnd(.3, .9)); } catch (e) {} };
    if (!H) { prox -= dt; if (prox > 0 || !fora) return; prox = rnd(55, 150); const k = ["casa", "casa", "tiros", "tiros", "fogos", "sinal", "heli"][R() * 7 | 0], par = (cam.d - ZH) / cam.d; H = { k, t: 0, n: 0, d: { casa: 40, tiros: 10, fogos: 9, sinal: 13, heli: 26 }[k], x: cam.x + rnd(-.55, .55) * 700 * par, y: ceu(cam, rnd(.42, .6)), s: R() < .5 ? -1 : 1 }; if (k === "heli") { H.x = cam.x - H.s * 1500; H.y = ceu(cam, rnd(.78, .9)); } if (k === "casa") { H.fl = 1; longe("boom", 0); for (let i = 0; i < 40; i++) part.push({ x: H.x, y: H.y, z: ZH, s: rnd(2, 6), c: [7, 2.6, .6], a: 1, vx: rnd(-170, 170), vy: rnd(60, 330), g: 260, vida: rnd(.6, 1.6) }); } }
    H.t += dt; H.fl = Math.max(0, (H.fl || 0) - dt * 1.6); const q = H;
    if (q.k === "casa") { const v = cl((q.d - q.t) / 8, 0, 1); if (R() < dt * 26 * v) part.push({ x: q.x + rnd(-30, 30), y: q.y - 10, z: ZH, s: rnd(3, 8), c: [5, 1.7, .35], a: .9, vx: rnd(-8, 12), vy: rnd(30, 90), vida: rnd(.5, 1.1) }); if (R() < dt * 7) part.push({ x: q.x + rnd(-20, 20), y: q.y + 30, z: ZH - 2, s: rnd(12, 20), c: [.12, .08, .08], a: .5, vx: rnd(8, 26), vy: rnd(24, 46), vida: rnd(3, 5), cres: 8 }); }
    else if (q.k === "tiros") { if ((q.n -= dt) < 0) { q.n = rnd(.5, 1.6); const s = R() < .5 ? 1 : -1, a = rnd(.15, 1.1); longe("tiro", 0); for (let i = 0; i < 6; i++) part.push({ x: q.x - s * 170 + s * i * 26, y: q.y + i * 26 * Math.tan(a) * .6, z: ZH, s: 1.8, c: [7, 4.4, 1.6], a: 1, vx: s * 620, vy: 620 * Math.tan(a) * .6, vida: rnd(.5, .9), dx: s * 12, dy: 12 * Math.tan(a) * .6 }); } }
    else if (q.k === "fogos") { if ((q.n -= dt) < 0) { q.n = rnd(.6, 1.3); const x = q.x + rnd(-120, 120), y = q.y + rnd(130, 240), c = [[7, 1.4, 1.8], [7, 5.4, 1.4], [1.8, 7, 2.6], [1.8, 4.4, 7]][R() * 4 | 0]; q.fl = .5; longe("fogo", 0); for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283, v = rnd(80, 130); part.push({ x, y, z: ZH, s: 2, c, a: 1, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 60, vida: rnd(.8, 1.4) }); } } }
    else if (q.k === "sinal") { const y = q.y + Math.min(120, q.t * 90) - Math.max(0, q.t - 1.6) * 14; part.push({ x: q.x + q.t * 9, y, z: ZH, s: 3.4, c: [9, 1.1, .8], a: 1, vx: 0, vy: 0, vida: .06 }, { x: q.x + q.t * 9, y, z: ZH - 1, s: 3, c: [.4, .16, .16], a: .3, vx: 6, vy: 5, vida: 2, cres: 3 }); }
    else { q.x += q.s * 115 * dt; const t = miudos().heli; PL.push(plano(t, q.x - t.w * 1.6, q.y, ZH, { e: 3.2, vira: q.s > 0, p: { cor: [2.4, 2.4, 2.8, .5] } })); part.push({ x: q.x + rnd(-60, 60), y: q.y + 50, z: ZH + 1, s: 2, c: [.2, .2, .24], a: .8, vida: .03, dx: 34, dy: 0 }); if ((tempo * 2 | 0) % 2) part.push({ x: q.x - q.s * 60, y: q.y + 24, z: ZH + 1, s: 3, c: [9, .8, .6], a: 1, vida: .03 }); const a = Math.sin(tempo * .7) * .35; for (let i = 1; i < 12; i++) part.push({ x: q.x + Math.sin(a) * i * 26, y: q.y - i * 26, z: ZH - 1, s: 4 + i * 1.7, c: [1.6, 1.5, 1.1], a: .1, vida: .03 }); if (R() < dt * .5) longe("heli", 0); }
    if (H.t > H.d) H = null;
  }

  // ================= ÍCONES DA LOJA =================
  const IC = { colete: "colete", vest: "colete", seringa: "seringa", kit: "kit", ammo: "ammo", poeira: "poeira", ac_laser: "ac_laser", ac_pente: "ac_pente", ac_mochila: "ac_mochila" }, FIG = {};
  function figura(n) { let f = FIG[n]; if (!f) { f = FIG[n] = new Image(); f.src = PC + "itens/" + n + ".png" + V_; } return f.complete && f.naturalWidth ? f : null; }
  /** desenho do remaster para a vitrine; null deixa o desenho antigo */
  function icone(id) {
    if (!id) return null; const G = window.PONTE && PONTE.G; if (IC[id]) return figura(IC[id]); let m = /^ammo_(boom|fogo|veneno|perf)/.exec(id); if (m) return figura("m_" + m[1]); m = /^pet_(\w+)$/.exec(id); if (m) return dog(m[1]);
    if (!G) return null; if (window.PINTURA && G.PO) PINTURA.nova(id); if (G.ARMA && G.ARMA[id]) return (window.PINTURA ? PINTURA.minha(id) : G.ARMA[id]).q[0]; for (const k in MELEE) if (MELEE[k].icon === id || k === id) { const b = G.BRANCA && G.BRANCA[k], c = b && (b.cv || b.c || b); if (c && c.getContext) return c; } if (typeof NADES !== "undefined" && NADES[id] && G.GRANADA && G.GRANADA[id]) { const t = window.PINTURA && GUNS[id] && PINTURA.granada(id, GUNS[id].skin); return t ? t.fonte : G.GRANADA[id].c; } return null;
  }
  function dog(s) { let f = FIG["p_" + s]; if (!f) { f = FIG["p_" + s] = new Image(); f.src = s === "caramelo" ? PC + "etapas/ralph-para.png" : PC + "ralph/" + s + "-para.png" + V_; } return f.complete && f.naturalWidth ? f : null; }
  /** a geladeira do fiado: fechada parada, aberta enquanto sorteia e mostra a arma */
  const geladeira = (aberta) => { const a = tex("gel1", PC + "itens/geladeira-fiado-aberta.png" + V_), f = tex("gel0", PC + "itens/geladeira-fiado.png" + V_); return aberta ? a : f; };
  // a vitrine já abre com os desenhos prontos
  setTimeout(() => { for (const k in IC) figura(IC[k]); for (const k of ["boom", "fogo", "veneno", "perf"]) figura("m_" + k); for (const k of ["caramelo", "robo", "turbo"]) dog(k); }, 1500);

  // ================= LOJA =================
  { const st = document.createElement("style"), F = 'Jost,"Century Gothic","Futura","Avenir Next","Segoe UI",sans-serif'; st.textContent = `
body.noir.comLoja:not(#_) :is(#nh,#wt,#qzPer,#qzMis,#qzArs){visibility:hidden!important}body.noir.comLoja:not(#_) :is(#nh,#wt,#qzPer,#qzMis,#qzArs) *{visibility:hidden!important}
body.noir #shop{font-family:${F};color:#d8c8a4;letter-spacing:.03em;background:radial-gradient(ellipse at 22% 40%,#2a1c10 0,#120d0a 46%,#070605 100%)}
body.noir #shop :is(.shTab,.shCard,.shBtn,.shLogo,.shTimer,#shRound,.lh,.ldRow,.shDesc,.shSelName,.shCash,.shCash b,.tag,.cn,.cf,.rk,small,b,span,em){font-family:${F}!important;letter-spacing:.04em}
body.noir #shop .shHead{border-bottom:1px solid #7a633455;box-shadow:none}body.noir #shop .shLogo{color:#e6c987;text-shadow:0 0 18px #e6a64a66;font-size:24px;font-weight:400;letter-spacing:.22em!important}body.noir #shop .shLogo span{color:#a48d5d;font-size:14px}
body.noir #shop #shRound{color:#a48d5d}body.noir #shop .shTimer{color:#e6c987;border:1px solid #7a6334;border-radius:2px}body.noir #shop .shTimer.low{color:#ff7a55}
body.noir #shop :is(.shStage,.shLoad,.shGrid,.shStats,.shInfo>div){border-color:#7a633433!important}
body.noir #shop .shStage{border:1px solid #7a633455;box-shadow:none;background:radial-gradient(ellipse at 50% 22%,#e6b05a55 0,#5a3c1c44 34%,transparent 66%),linear-gradient(#0d0a08 0 86%,#1d1610 86%)}body.noir #shop .shStage::before{display:none}
body.noir #shop .shCharName{color:#e6c987;text-shadow:none}
body.noir #shop .shLoad{border:1px solid #7a633455;background:#0e0b09cc;box-shadow:none}body.noir #shop .shLoad .lh{background:none;color:#a48d5d;border-bottom:1px solid #7a633455;font-size:12px;letter-spacing:.18em!important}body.noir #shop .ldRow{border-top:1px solid #7a633422;font-size:13px;height:26px}body.noir #shop .ldRow .k{width:auto;color:#a48d5d}body.noir #shop .ldRow .v{color:#e9dcbc}body.noir #shop .ldRow canvas{filter:none}body.noir #shop .bar{background:#0a0806!important;border:1px solid #7a633444!important}body.noir #shop .bar i{background:#c9963c!important}
body.noir #shop .shTab{letter-spacing:.01em!important;background:none;border:0;border-bottom:2px solid transparent;box-shadow:none;color:#a48d5d;font-size:12px;padding:8px 3px}body.noir #shop .shTab:hover{color:#f0dcae}body.noir #shop .shTab.on{background:linear-gradient(#0000,#e6a64a22);color:#f3dfae;border-bottom-color:#e6a64a;box-shadow:none}
body.noir #shop .shGrid{background:none!important;border:0!important;box-shadow:none!important}
body.noir #shop .shCard{border:1px solid #7a633444;border-radius:2px;background:radial-gradient(ellipse at 50% 55%,#e6b05a24,transparent 64%),#14100dcc;box-shadow:inset 0 -2px 0 var(--rk,#3a3024)}body.noir #shop .shCard:hover{border-color:#e6c98799}body.noir #shop .shCard :is(.cn,.cf){background:none;font-size:13px;line-height:18px;padding:4px 9px}body.noir #shop .shCard .cn{color:#d8c8a4}body.noir #shop .shCard .cf{color:#e6c987}body.noir #shop .shCard .cf em{color:#a8bb6a}body.noir #shop .shCard.sel{border-color:#e6a64a;box-shadow:inset 0 -2px 0 var(--rk,#e6a64a),0 0 22px #e6a64a33}body.noir #shop .shCard.mine{box-shadow:inset 0 -2px 0 #7d9a4c}body.noir #shop .shCard.mine .cn{color:#a8bb6a}body.noir #shop .shCard.poor .cf span{color:#d0745a}body.noir #shop .shCard .tag{background:#e6c987;color:#1a120a;font-size:10px;padding:2px 6px}
body.noir #shop .shCard .ci canvas{filter:drop-shadow(0 4px 6px #000a)}
body.noir #shop .shInfo>div{background:#0e0b09cc!important;border:1px solid #7a633444!important;box-shadow:none!important}body.noir #shop .shSelName{background:none!important;color:#e6c987!important;border-bottom:1px solid #7a633433;font-size:15px}body.noir #shop .shDesc{color:#c9bd9c;font-size:14px;line-height:1.4}
body.noir #shop .shBars{font-size:13px}body.noir #shop .shBars *{font-size:13px!important;letter-spacing:0!important}body.noir #shop .shCharName small{display:none}body.noir #shop .shCash{background:none!important;border:0!important;color:#a48d5d}body.noir #shop .shCash b{color:#e6c987}
body.noir #shop .shBtn{background:#1c1612!important;border:1px solid #7a6334!important;color:#d8c8a4!important;box-shadow:none!important;text-shadow:none!important;border-radius:2px;font-size:13px}body.noir #shop .shBtn:hover{background:#2c2118!important}body.noir #shop .shBtn.buy{background:linear-gradient(#d9973c,#a5641f)!important;color:#1a0f05!important;border-color:#f0c67a!important}body.noir #shop .shBtn.buy:disabled,body.noir #shop .shBtn.buy.dis{filter:saturate(.2) brightness(.6)}body.noir #shop .shBtn.go{background:#1d2616!important;border-color:#7d9a4c!important;color:#c6d69a!important}
body.noir #shutter{filter:brightness(.42) sepia(.35) saturate(.7) contrast(1.1)}`; document.head.append(st); }
  /** quem aparece na vitrine é o personagem do jogo, com a roupa dele, o colete e a arma escolhida */
  try { const velha = drawPreview; let OFF = null; drawPreview = function (ctx, gun, armor, t) { const G = window.PONTE && PONTE.G, cv = ctx.canvas; if (!document.body.classList.contains("noir") || !G) return velha(ctx, gun, armor, t); if (cv.width !== 256) { cv.width = 256; cv.height = 330; } const W = cv.width, H_ = cv.height; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H_); ctx.imageSmoothingEnabled = false;
    let ok = false; if (window.ATELIE && ATELIE.vale()) { OFF = OFF || document.createElement("canvas"); OFF.width = 172; OFF.height = 230; ok = ATELIE.previa(OFF, ATELIE.AP, t, 0, 0, "para"); if (ok) ctx.drawImage(OFF, (W - 172) / 2, 14); } if (!ok) { const m = G.RP.manequim(G.P.look), k = Math.max(1, Math.floor(228 / m.height)), e = 228 / m.height; ctx.drawImage(m, Math.round((W - m.width * e) / 2), 16, Math.round(m.width * e), 228); }
    const g = icone(gun); if (g) { const e = Math.min(3, 210 / g.width, 62 / g.height); ctx.drawImage(g, Math.round((W - g.width * e) / 2), Math.round(286 - g.height * e / 2), Math.round(g.width * e), Math.round(g.height * e)); } if (armor) { const v = figura("colete"); if (v) ctx.drawImage(v, W - v.width - 8, 10); } }; } catch (e) { console.warn("vitrine", e); }
  try { const velho = iconFor; iconFor = function (id, big) { return document.body.classList.contains("noir") && icone(id) || velho(id, big); }; } catch (e) { console.warn("icones", e); }

  function desenha(m, PL, LZ, CO, dt, tempo, part, linha, cam, fora) {
    const p = S.player; if (typeof PET !== "undefined") { const q = PET.get(); if (q) cao(q, q.s, q.act || q.anim, q.actT || 0, q.face, PL, LZ, CO, dt, part); const L = PET.remote || {}; for (const k in L) { const r = L[k]; if (S.t - r.t <= 1.5) cao(r, r.s, r.a, (r.f || 0) / 10, r.face, PL, LZ, CO, dt, part); } }
    chefes(PL, LZ, tempo, part, linha); rojao(PL, LZ, part); poeira(p, LZ, part, dt); if (!(window.ETAPA && ETAPA.on)) horizonte(m, cam, PL, LZ, part, dt, tempo, fora);
  }
  return { desenha, colete, geladeira, icone, tex: T, figuras: FIG, evento: (k) => { prox = 0; const r = Math.random; Math.random = r; H = null; if (k) { prox = 1e9; H = { k, t: 0, n: 0, fl: 1, d: 12, x: PONTE.G.cam.x, y: ceu(PONTE.G.cam, k === "heli" ? .85 : .5), s: 1 }; } }, get H() { return H; } };
})();
