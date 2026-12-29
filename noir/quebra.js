// ENTULHO: o cenário que reage. Caixas com peso, giro, atrito e empilhamento; muro que quebra em pedaços e desaba; caixote, engradado, tambor e botijão
// que se empurra, chuta e acerta a tiro. Só existe enquanto uma etapa liga (abre/fecha). Tudo em pixels do cenário, y para cima, como em parkour.js.
"use strict";
window.ENTULHO = (() => {
  const K = 90 / 62, G = 1379, R = Math.random, rnd = (a, b) => a + R() * (b - a), cl = (v, a, b) => v < a ? a : v > b ? b : v, sg = Math.sign, abs = Math.abs;
  const E = { on: 0, C: [], muros: [], plat: [], MAX: 130, n: 0 };
  let ctx = null, C = E.C, mov = [] /* pesos que alguém move de fora (carga do guindaste): empurram e não são empurrados */, est = [], estDe = null, somT = {};
  const px = (x) => ctx.X(x) * K, tex = () => PONTE.G.tex;
  /** aparelho fraco: menos fatias de muro e menos pedaços guardados */
  const leve = () => typeof QUAL !== "undefined" && QUAL.tier >= 2;
  // ---------- corpo ----------
  /** x, y = centro; w, h = tamanho; z0, z1 = faixa de profundidade: só bate em quem divide a mesma faixa. lim = pancada que racha; fr = quantas vezes ainda racha */
  function corpo(x, y, w, h, o = {}) { const m = w * h * (o.d || 1); const c = Object.assign({ x, y, a: 0, vx: 0, vy: 0, w: 0, W: w, H: h, hw: w / 2, hh: h / 2, im: 1 / m, ii: 12 / (m * (w * w + h * h)), z0: 0, z1: 20, t: 0, dor: 0, sono: 0, cs: 1, sn: 0, id: ++E.n }, o); lado(c); C.push(c); return c; }
  function lado(c) { c.cs = Math.cos(c.a); c.sn = Math.sin(c.a); const a = abs(c.cs), b = abs(c.sn); c.ex = a * c.hw + b * c.hh; c.ey = b * c.hw + a * c.hh; }
  const acorda = (x0, x1) => { for (const c of C) if (c.x + c.ex > x0 && c.x - c.ex < x1) c.dor = c.sono = 0; };
  E.acorda = acorda;
  const parado = (s) => { const c = { x: (s[0] + s[1]) / 2, y: (s[2] + s[3]) / 2, a: 0, vx: 0, vy: 0, w: 0, hw: (s[1] - s[0]) / 2, hh: (s[3] - s[2]) / 2, im: 0, ii: 0, cs: 1, sn: 0, fixo: 1 }; c.ex = c.hw; c.ey = c.hh; return c; };
  // ---------- contato entre duas caixas ----------
  function contatos(A, B, out) {
    const dx = B.x - A.x, dy = B.y - A.y; if (abs(dx) > A.ex + B.ex || abs(dy) > A.ey + B.ey) return;
    const c = A.cs * B.cs + A.sn * B.sn, s = A.cs * B.sn - A.sn * B.cs, ac = abs(c) + 1e-6, as = abs(s) + 1e-6;
    const ax = A.cs * dx + A.sn * dy, ay = -A.sn * dx + A.cs * dy, bx = B.cs * dx + B.sn * dy, by = -B.sn * dx + B.cs * dy;
    const e = [abs(ax) - A.hw - ac * B.hw - as * B.hh, abs(ay) - A.hh - as * B.hw - ac * B.hh, abs(bx) - B.hw - ac * A.hw - as * A.hh, abs(by) - B.hh - as * A.hw - ac * A.hh];
    if (e[0] > 0 || e[1] > 0 || e[2] > 0 || e[3] > 0) return;
    let k = 0; for (let i = 1; i < 4; i++) if (e[i] > e[k] * .95 + .1) k = i;
    const P = k < 2 ? A : B, Q = k < 2 ? B : A, eixo = k & 1, d = [ax, ay, bx, by][k] * (k < 2 ? 1 : -1), l = d < 0 ? -1 : 1; // n sai de P para Q
    const nx = l * (eixo ? -P.sn : P.cs), ny = l * (eixo ? P.cs : P.sn), hn = eixo ? P.hh : P.hw, ht = eixo ? P.hw : P.hh, tx = -ny, ty = nx;
    // a face de Q que mais encara P
    const qx = Q.cs * nx + Q.sn * ny, qy = -Q.sn * nx + Q.cs * ny; let u, v; if (abs(qx) > abs(qy)) { const f = qx > 0 ? -Q.hw : Q.hw; u = [f, -Q.hh]; v = [f, Q.hh]; } else { const f = qy > 0 ? -Q.hh : Q.hh; u = [-Q.hw, f]; v = [Q.hw, f]; }
    const pt = (p) => { const x = Q.x + Q.cs * p[0] - Q.sn * p[1] - P.x, y = Q.y + Q.sn * p[0] + Q.cs * p[1] - P.y; return [x * nx + y * ny, x * tx + y * ty]; }; u = pt(u); v = pt(v);
    if (u[1] > v[1]) { const q = u; u = v; v = q; } if (v[1] < -ht || u[1] > ht) return; const m = (v[0] - u[0]) / (v[1] - u[1] || 1), corta = (t) => [u[0] + (t - u[1]) * m, t]; const p0 = u[1] < -ht ? corta(-ht) : u, p1 = v[1] > ht ? corta(ht) : v, sinal = k < 2 ? 1 : -1;
    for (const p of [p0, p1]) { const sep = p[0] - hn; if (sep <= 0) out.push({ A, B, nx: nx * sinal, ny: ny * sinal, x: P.x + p[0] * nx + p[1] * tx, y: P.y + p[0] * ny + p[1] * ty, sep, pn: 0, pt: 0, mu: A.liso || B.liso ? .1 : .62 }); }
  }
  // ---------- um passo ----------
  const junta = (a, b) => a.fixo || b.fixo || Math.min(a.z1, b.z1) - Math.max(a.z0, b.z0) > 2;
  function fatia(h) {
    const at = []; for (const c of C) if (!c.dor) { c.vy -= G * h; c.vx *= 1 - .15 * h; c.w *= 1 - .5 * h; at.push(c); }
    if (!at.length) return; const L = [];
    for (const a of at) { for (const s of est) contatos(s, a, L); for (const s of mov) contatos(s, a, L); for (const b of C) if (b !== a && (b.dor || b.id > a.id) && abs(b.x - a.x) <= a.ex + b.ex && junta(a, b)) { const n = L.length; contatos(a, b, L); if (b.dor && L.length > n) { const v = Math.hypot(a.vx, a.vy); if (v > 60 && a.im < b.im * 9) { b.dor = b.sono = 0; } } } }
    for (const c of L) {
      const A = c.A, B = c.B, ia = A.dor ? 0 : A.im, ib = B.dor ? 0 : B.im, ja = A.dor ? 0 : A.ii, jb = B.dor ? 0 : B.ii; c.ia = ia; c.ib = ib; c.ja = ja; c.jb = jb; const rx = c.rx = c.x - A.x, ry = c.ry = c.y - A.y, sx = c.sx = c.x - B.x, sy = c.sy = c.y - B.y, a = rx * c.ny - ry * c.nx, b = sx * c.ny - sy * c.nx, p = rx * c.nx + ry * c.ny, q = sx * c.nx + sy * c.ny;
      c.mn = 1 / (ia + ib + ja * a * a + jb * b * b || 1); c.mt = 1 / (ia + ib + ja * p * p + jb * q * q || 1); const vn = (B.vx - B.w * sy - A.vx + A.w * ry) * c.nx + (B.vy + B.w * sx - A.vy - A.w * rx) * c.ny; c.alvo = Math.max(vn < -90 ? -vn * .16 : 0, Math.min(150, .18 / h * Math.max(0, -c.sep - .6)));
      if (vn < -70) { for (const [q_, o] of [[A, B], [B, A]]) if (!q_.fixo && (o.fixo || o.dor || o.im < q_.im * 3)) q_.pan = Math.max(q_.pan || 0, -vn); if (vn < -130) toca(A.fixo ? B : A, -vn, c); }
    }
    for (let k = 0; k < 9; k++) for (const c of L) {
      const A = c.A, B = c.B; let vx = B.vx - B.w * c.sy - A.vx + A.w * c.ry, vy = B.vy + B.w * c.sx - A.vy - A.w * c.rx; let p = Math.max(0, c.pn + (c.alvo - (vx * c.nx + vy * c.ny)) * c.mn), d = p - c.pn; c.pn = p; aplica(c, c.nx * d, c.ny * d);
      vx = B.vx - B.w * c.sy - A.vx + A.w * c.ry; vy = B.vy + B.w * c.sx - A.vy - A.w * c.rx; const m = c.pn * c.mu; p = cl(c.pt - (vx * -c.ny + vy * c.nx) * c.mt, -m, m); d = p - c.pt; c.pt = p; aplica(c, -c.ny * d, c.nx * d);
    }
    for (const c of at) { c.vx = cl(c.vx, -1100, 1100); c.vy = cl(c.vy, -1100, 1100); c.w = cl(c.w, -22, 22); c.x += c.vx * h; c.y += c.vy * h; c.a += c.w * h; lado(c); c.t += h; const v = Math.hypot(c.vx, c.vy) + abs(c.w) * 8; if (v < 16) { if ((c.sono += h) > .45) { c.dor = 1; c.vx = c.vy = c.w = 0; } } else c.sono = v < 34 ? c.sono * .9 : 0; }
  }
  function aplica(c, jx, jy) { const A = c.A, B = c.B; A.vx -= jx * c.ia; A.vy -= jy * c.ia; A.w -= (c.rx * jy - c.ry * jx) * c.ja; B.vx += jx * c.ib; B.vy += jy * c.ib; B.w += (c.sx * jy - c.sy * jx) * c.jb; }
  // ---------- som e pó ----------
  const SOM_ = { pedra: ["impacto", .55], tijolo: ["impacto", .42], madeira: ["g_bate_madeira", .5, 1], plastico: ["g_bate_madeira", .35, 1], lata: ["lata", .6] };
  function grita(n, x, v) { if ((somT[n] || 0) > S.t) return; somT[n] = S.t + .07; const q = SOM_[n]; if (!q) return; try { if (q[2]) FXP.som(q[0], ctx.X(x), q[1] * v); else CINE.som.grava(q[0], q[1] * v, ctx.X(x)); } catch (e) {} }
  function toca(c, v, p) { if (c.mat) grita(c.mat, c.x, cl(v / 480, .15, 1)); if ((c.mat === "pedra" || c.mat === "tijolo") && v > 200 && R() < .6) po(p.x, p.y, 1, (c.z0 + c.z1) / 2, c.mat); if (c.W * c.H > 2400 && v > 220) S.cam.shake = Math.max(S.cam.shake, Math.min(7, c.W * c.H / 1400)); }
  /** nuvem de pó de reboco ou de tijolo */
  function po(x, y, n, z = 14, mat = "pedra", v = 60) { const P = PONTE.G.part; if (P.length > 420) return; for (let i = 0; i < n; i++) { const c = rnd(.34, .5), t = mat === "tijolo"; P.push({ x: px(x) + rnd(-12, 12), y: Math.max(2, y + rnd(-8, 10)), z: z + rnd(-14, 14), s: rnd(5, 10), cres: rnd(12, 24), nuv: .42, freia: 1.5, c: t ? [c * 1.05, c * .8, c * .7] : [c, c * .97, c * .92], a: 0, vx: rnd(-v, v), vy: rnd(4, v), g: -3, vida: rnd(1, 2.4) }); } }
  const CACO = { pedra: ["#8d8a84", "#6c6964", "#b3afa6"], tijolo: ["#8e4636", "#6d3227", "#b9a797"], madeira: ["#b07a48", "#7d5330", "#d2a269"], plastico: ["#c53a30", "#d8a92e", "#3f6fa8"], lata: ["#a4443a", "#5b2a26", "#c9c2b4"] };
  function cacos(x, y, n, mat, dir = 0, f = 1) { for (let i = 0; i < n && S.parts.length < 500; i++) S.parts.push({ x: ctx.X(x + rnd(-6, 6)), y: ctx.Y(y + rnd(-6, 6)), vx: dir * rnd(20, 150) * f + rnd(-70, 70), vy: rnd(-190, 30) * f, life: rnd(.6, 1.3), max: 1.3, col: CACO[mat][i % 3], sz: i % 3 ? 1 : 2, g: 700, bounce: 1, fy: ctx.Y(0) }); }
  // ---------- desenho da pedra quebrada: um recorte da própria parede, com a borda lascada ----------
  const FOTO = {}, PED = {}; let base = "";
  function foto(n) { if (FOTO[n]) return; const i = new Image(); FOTO[n] = i; i.src = (window.NOIR_BASE || "noir/pecas/") + "paredes/" + (n === "pedra" ? "cimento" : "tijolo") + ".png"; }
  function lasca(mat, w, h, v) {
    w = Math.max(5, Math.round(w)); h = Math.max(5, Math.round(h)); const k = mat + w + "x" + h + "." + v; if (PED[k]) return PED[k]; const f = FOTO[mat]; if (!f || !f.complete || !f.naturalWidth) return null;
    const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d", { willReadFrequently: true }); let s = (w * 73 + h * 31 + v * 977) % 9973 + 1; const r = () => (s = s * 16807 % 2147483647) / 2147483647; g.drawImage(f, Math.floor(r() * (f.naturalWidth - w)), Math.floor(r() * (f.naturalHeight - h)), w, h, 0, 0, w, h);
    const q = g.getImageData(0, 0, w, h), D = q.data, corte = (n, m) => { const a = []; let u = r() * m; for (let i = 0; i < n; i++) { if (r() < .45) u = cl(u + (r() < .5 ? -1 : 1), 0, m); const p = Math.min(i, n - 1 - i); a.push(Math.round(u) + (p < 2 ? 2 - p : 0)); } return a; }, mx = Math.min(4, w * .16), my = Math.min(4, h * .16), T = corte(w, my), F = corte(w, my), A = corte(h, mx), B = corte(h, mx);
    const tem = (x, y) => x >= 0 && y >= 0 && x < w && y < h && y >= T[x] && y < h - F[x] && x >= A[y] && x < w - B[y]; const M = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) M.push(tem(x, y) ? 1 : 0); const m = (x, y) => x >= 0 && y >= 0 && x < w && y < h && M[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (!m(x, y)) { D[i + 3] = 0; continue; } let e = 1; if (!m(x, y - 1)) e = 1.42; else if (!m(x, y + 1)) e = .42; else if (!m(x + 1, y) || !m(x - 1, y)) e = .6; else if (!m(x, y - 2)) e = 1.18; e *= .92 + r() * .16; for (let j = 0; j < 3; j++) D[i + j] = Math.min(255, D[i + j] * e); D[i + 3] = 255; }
    if (w > 13 && h > 13) { let x = w * (.3 + r() * .4) | 0; for (let y = 0; y < h * .7; y++) { x += r() < .3 ? -1 : r() < .45 ? 1 : 0; const i = (y * w + x) * 4; if (m(x, y)) for (let j = 0; j < 3; j++) D[i + j] *= .5; } }
    g.putImageData(q, 0, 0); return PED[k] = MOTOR.textura(c);
  }
  // ---------- rachar ----------
  /** o corpo se parte em pedaços menores, que saem com a velocidade que ele tinha naquele ponto */
  function racha(c, forca = 60, dir = 0) {
    const i = C.indexOf(c); if (i < 0) return; C.splice(i, 1); acorda(c.x - c.ex - 20, c.x + c.ex + 20); const pedra = c.mat === "pedra" || c.mat === "tijolo", lado_ = c.peca || (c.W > 60 || c.H > 60 ? 34 : 17), nx = Math.max(1, Math.round(c.W / lado_)), ny = Math.max(nx > 1 ? 1 : 2, Math.round(c.H / lado_)), w = c.W / nx, h = c.H / ny, u = c.uv;
    cacos(c.x, c.y, Math.min(16, 4 + nx * ny * 2), c.mat, dir); if (pedra) po(c.x, c.y, Math.min(5, 1 + nx * ny >> 1), (c.z0 + c.z1) / 2, c.mat);
    for (let a = 0; a < nx; a++) for (let b = 0; b < ny; b++) { const lx = (a + .5) * w - c.hw, ly = (b + .5) * h - c.hh, dx = c.cs * lx - c.sn * ly, dy = c.sn * lx + c.cs * ly, l = Math.hypot(dx, dy) || 1; if (C.length >= E.MAX && w * h < 500) continue;
      corpo(c.x + dx, c.y + dy, w * (pedra ? .97 : 1), h * (pedra ? .97 : 1), { a: c.a, vx: c.vx - c.w * dy + dx / l * forca * R() + dir * rnd(.2, 1) * forca, vy: c.vy + c.w * dx + dy / l * forca * R() + rnd(0, .6) * forca, w: c.w + rnd(-4, 4), mat: c.mat, d: c.d, cor: c.cor, z0: c.z0, z1: c.z1, fr: pedra ? (c.fr || 1) - 1 : 0, lim: pedra ? 420 : 1e9, pedaco: 1, v: R() * 5 | 0, tx: pedra ? null : c.tx, uv: u && [u[0] + (u[2] - u[0]) * a / nx, u[3] - (u[3] - u[1]) * (b + 1) / ny, u[0] + (u[2] - u[0]) * (a + 1) / nx, u[3] - (u[3] - u[1]) * b / ny] }); }
  }
  E.racha = racha;
  /** arte de peça que esta etapa usa e a lista das outras etapas não carrega */
  E.arte = (...N) => { for (const n of N) if (!tex()["e_" + n]) { const i = new Image(); i.onload = () => { tex()["e_" + n] = MOTOR.textura(i); }; i.src = (window.NOIR_BASE || "noir/pecas/") + "etapas/" + n + ".png"; } };
  // ---------- objetos ----------
  /** r = recorte na arte [x0, y0, x1, y1]; ov = pixels de cima que são enfeite (fruta, gargalo) e não seguram peso */
  const cx = (t, r, o) => Object.assign({ t, r, ov: 0, mat: "madeira", d: .5, hp: 40, lim: 620, peca: 18, z0: 0, z1: 20 }, o), eng = (i, j) => cx("engradados", [i * 24, 4 + j * 15, i * 24 + 23, 19 + j * 15], { mat: "plastico", d: .55, hp: 26, peca: 12 });
  const TIPO = { tomate: cx("caixote-feira", [0, 1, 54, 34], { ov: 6 }), vazio: cx("caixote-feira", [0, 35, 50, 62], {}), limao: cx("caixote-feira", [50, 26, 105, 62], { ov: 8 }), tambor: cx("proto-tambor", [0, 0, 27, 46], { mat: "lata", d: .8, hp: 34, lim: 1e9, bum: 150, peca: 14 }), gas: cx("botijao", [0, 0, 29, 45], { ov: 6, mat: "lata", d: 1, hp: 30, lim: 1e9, bum: 175, peca: 13 }) };
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) TIPO["cerveja" + i + j] = eng(i, j);
  function poe(n, x, y = 0, o = {}) { const q = TIPO[n], t = tex()[q.t]; if (!t) return null; const w = q.r[2] - q.r[0], h = q.r[3] - q.r[1] - q.ov, k = [105, 62], b = { "caixote-feira": k, engradados: [71, 48], "proto-tambor": [27, 46], botijao: [29, 45] }[q.t]; return corpo(x, y + h / 2, w, h, Object.assign({ tipo: n, tx: q.t, uv: [q.r[0] / b[0], (q.r[1] + q.ov) / b[1], q.r[2] / b[0], q.r[3] / b[1]], ov: q.ov, uvT: q.r[1] / b[1], mat: q.mat, d: q.d, hp: q.hp, lim: q.lim, bum: q.bum, peca: q.peca, z0: q.z0, z1: q.z1, dor: 1 }, o)); }
  E.poe = poe; E.corpo = corpo; E.po = po; E.cacos = cacos;
  /** pilha de engradados de cerveja, um por um */
  E.pilha = (x, col = 3, alt = 3) => { for (let i = 0; i < col; i++) for (let j = 0; j < alt; j++) poe("cerveja" + i % 3 + (2 - j % 3), x + (i - (col - 1) / 2) * 24.4, j * 15); };
  function fere(c, d, dir, fx = 0, fy = 0, hx = c.x, hy = c.y) {
    c.dor = c.sono = 0; acorda(c.x - c.ex - 8, c.x + c.ex + 8); const m = Math.min(1.6, c.im * 700); c.vx += fx * m; c.vy += fy * m; c.w += cl(((hx - c.x) * fy - (hy - c.y) * fx) * m * .004, -9, 9); if (c.hp == null) return; c.hp -= d; if (c.hp > 0 || c.fim) return; c.fim = 1;
    if (c.bum) { c.pavio = c.pavio || .07 + R() * .1; } else racha(c, 120, dir);
  }
  E.fere = fere;
  function estoura(c) { const x = c.x, y = c.y; c.mat = "lata"; c.cor = [.62, .55, .52, 0]; c.fr = 0; racha(c, 420, 0); explode(x, y, c.bum); }
  /** explosão: empurra e fere tudo em volta, derruba muro, pega zumbi */
  function explode(x, y, r) {
    try { window.explode(ctx.X(x), ctx.Y(y + 6), r / K, 160, 4); } catch (e) { console.warn("entulho", e); } po(x, y, 7, 14, "pedra", 130);
    for (const c of C.slice()) { const dx = c.x - x, dy = c.y - y + 14, l = Math.hypot(dx, dy) || 1; if (l > r * 1.5) continue; const f = (1 - l / (r * 1.5)) * 760; fere(c, l < r ? 60 : 0, sg(dx), dx / l * f, dy / l * f + f * .35); }
    for (const m of E.muros) if (m.n && x + r > m.x0 && x - r < m.x1) { const a = Math.max(0, y - r * .6), b = y + r * .75, d = sg((m.x0 + m.x1) / 2 - x) || 1; m.quebra(a, b, d * 330, 130); } if (ctx.bum) ctx.bum(x, y, r);
  }
  E.explode = explode;
  // ---------- muro ----------
  /** parede em pé feita de fileiras. Quebrou uma fileira, o que estava em cima perde o apoio, tomba e se parte no chão */
  E.muro = (nome, o) => {
    const m = Object.assign({ nome, x0: 0, x1: 22, h: 200, fil: 20, z0: -82, z1: 40, fatias: 3, mat: "pedra", tx: "p_cimento", cor: [.5, .5, .54, 0], hp: 1e9 }, o); if (leve()) m.fatias = 2; m.n = m.fil; m.ph = m.h / m.fil; m.vida = Array(m.fil).fill(m.hp); m.alto = () => m.n * m.ph; foto(m.mat);
    m.quebra = (y0, y1, vx, vy) => {
      const a = cl(Math.floor(y0 / m.ph), 0, m.n), b = cl(Math.ceil(y1 / m.ph), a, m.n), w = m.x1 - m.x0, xc = (m.x0 + m.x1) / 2, dz = (m.z1 - m.z0) / m.fatias, nn = m.n; if (a >= nn || b <= a) return 0; m.n = a; const s = sg(vx) || 1;
      for (let f = 0; f < m.fatias; f++) { const z = { z0: m.z0 + f * dz, z1: m.z0 + (f + 1) * dz, mat: m.mat, cor: m.cor, d: m.mat === "pedra" ? 1.4 : 1 }, pas = m.ph < 24 ? 2 : 1;
        for (let i = a; i < b; i += pas) { const q = Math.min(pas, b - i), y = (i + q / 2) * m.ph, meio = 1 - abs((y - (y0 + y1) / 2) / ((y1 - y0) / 2 + 1)) * .6; corpo(xc + s * rnd(0, 5), y, w * .96, q * m.ph * .96, Object.assign({ vx: vx * meio * rnd(.6, 1.15), vy: vy * rnd(-.2, 1.1), w: rnd(-7, 7), fr: 1, lim: 260, v: R() * 5 | 0 }, z)); }
        if (nn > b) { const h = (nn - b) * m.ph; corpo(xc, b * m.ph + h / 2, w * .96, h - 1, Object.assign(h > 80 ? { laje: 1, tx: m.tx, y0w: b * m.ph } : {}, { vx: vx * rnd(.1, .22), vy: 0, w: -s * rnd(.35, .95), fr: 2, lim: 170, peca: 34, v: R() * 5 | 0 }, z)); } }
      po(xc, (y0 + y1) / 2, 9, 10, m.mat, 110); cacos(xc, (y0 + y1) / 2, 22, m.mat, s, 1.5); grita(m.mat, xc, 1); acorda(m.x0 - 40, m.x1 + 40); if (ctx.muro) ctx.muro(m); return b - a; };
    m.fere = (y, d, dir) => { const i = cl(Math.floor(y / m.ph), 0, m.n - 1); cacos(dir > 0 ? m.x0 : m.x1, y, 5, m.mat, -dir); po(dir > 0 ? m.x0 : m.x1, y, 1, 14, m.mat, 30); if ((m.vida[i] -= d) <= 0) m.quebra(i * m.ph + 1, (i + 1) * m.ph - 1, dir * 170, 60); };
    E.muros.push(m); return m;
  };
  // ---------- tiro, chute e corpo de quem passa ----------
  const corta = (c, ox, oy, dx, dy) => { const x = ox - c.x, y = oy - c.y, a = c.cs * x + c.sn * y, b = -c.sn * x + c.cs * y, u = c.cs * dx + c.sn * dy, v = -c.sn * dx + c.cs * dy; let t0 = 0, t1 = 1e9; for (const [p, d, h] of [[a, u, c.hw], [b, v, c.hh]]) { if (abs(d) < 1e-6) { if (abs(p) > h) return 1e9; continue; } const i = (-h - p) / d, j = (h - p) / d; t0 = Math.max(t0, Math.min(i, j)); t1 = Math.min(t1, Math.max(i, j)); } return t0 <= t1 ? t0 : 1e9; };
  /** raio da bala (o = origem, dy para cima, t = até onde ela já ia). Devolve onde parou */
  E.tiro = (o, dx, dy, t, dano) => {
    let q = null; for (const c of C) { if (!c.fundo && c.z1 < 4 || c.z0 > 30 || c.W * c.H < 300) continue; const r = corta(c, o[0], o[1], dx, dy); if (r > 12 && r < t) { t = r; q = c; } } const x = o[0] + dx * t, y = o[1] + dy * t;
    if (q) { fere(q, dano, sg(dx) || 1, dx * 105, dy * 105 + 34, x, y); cacos(x, y, 4, q.mat, -sg(dx)); grita(q.mat, x, .8); return t; }
    for (const m of E.muros) if (m.n && x > m.x0 - 9 && x < m.x1 + 9 && y > 0 && y < m.alto()) m.fere(y, dano, sg(dx) || 1); return t;
  };
  E.chuta = (x, y, dir) => { let n = 0; for (const c of C.slice()) { const d = (c.x - x) * dir; if (c.z1 < 4 || c.z0 > 30 || d < -10 || d > 62 + c.ex || abs(c.y - y - 40) > 46 + c.ey) continue; n++; fere(c, 22, dir, dir * 400, 190, c.x - dir * c.ex, c.y + 6); } if (n) S.cam.shake = Math.max(S.cam.shake, 3); return n; };
  function empurra(q, dt) {
    const v = q.vx, a = abs(v); for (const c of C) { if (c.z1 < 4 || c.z0 > 26 || abs(c.x - q.x) > c.ex + 11 || c.y - c.ey > q.y + q.h || c.y + c.ey < q.y + 7) continue; if (a < 25) continue; const d = sg(v); if ((c.x - q.x) * d < -6) continue; c.dor = c.sono = 0; const m = Math.min(1, c.im * 1100);
      if (a > 215) { if (c.bate > 0) continue; c.bate = .22; c.vx = d * Math.max(c.vx * d, a * (.75 + .5 * m) * rnd(.85, 1.15)); c.vy += rnd(60, 190) * (.5 + .5 * m); c.w -= d * rnd(1, 6); acorda(c.x - c.ex - 6, c.x + c.ex + 6); grita(c.mat, c.x, .6); } else if (c.vx * d < a) c.vx = d * a; }
  }
  /** pedaço pesado em velocidade machuca zumbi */
  function esmaga() { const Z = window.ETAPA && ETAPA.vivos ? ETAPA.vivos() : []; if (Z.length) for (const c of C) { if (c.dor || 1 / c.im < 380) continue; const v = Math.hypot(c.vx, c.vy); if (v < 210) continue; for (const z of Z) { const x = (z.x - ctx.X(0)) * K; if (abs(x - c.x) > c.ex + 13 || c.y - c.ey > 84 || c.y + c.ey < 4 || (c.pz || (c.pz = {}))[z.id || z.x | 0] > S.t) continue; c.pz[z.id || z.x | 0] = S.t + .5; const d = sg(c.vx) || 1; hurtZ(z, Math.min(260, v * .14 * Math.min(4, 1 / c.im / 900 + .4)), false, "fis", d, z.x, z.y - 34); grita(c.mat, c.x, 1); c.vx *= .7; } } }
  // ---------- quadro ----------
  E.abre = (c) => { ctx = c; C = E.C = []; E.muros = []; E.plat = []; estDe = null; E.on = 1; E.MAX = leve() ? 80 : 130; foto("pedra"); foto("tijolo"); };
  E.fecha = () => { E.on = 0; E.move = mov = []; C = E.C = []; E.muros = []; E.plat = []; est = []; estDe = null; ctx = null; };
  E.passo = (dt, gente = []) => {
    if (!E.on || !(dt > 0)) return; const so = ctx.so(); if (so !== estDe) { estDe = so; est = so.concat(ctx.fino()).map(parado); for (const c of C) c.dor = c.sono = 0; }
    for (const c of C.slice()) { if (c.bate > 0) c.bate -= dt; if (c.pavio > 0 && (c.pavio -= dt) <= 0) estoura(c); } for (const q of gente) if (q) empurra(q, dt);
    mov = (E.move || []).map((m) => { const c = Object.assign({ im: 0, ii: 0, fixo: 1, liso: 1 }, m); lado(c); if (abs(c.vx) + abs(c.vy) > 30) for (const q of C) if (q.dor && abs(q.x - c.x) < q.ex + c.ex + 4 && abs(q.y - c.y) < q.ey + c.ey + 4) q.dor = q.sono = 0; return c; });
    const n = Math.min(6, Math.max(1, Math.ceil(dt * 80))); for (let i = 0; i < n; i++) fatia(Math.min(dt, .075) / n); esmaga();
    for (const c of C.slice()) { const p = c.pan || 0; c.pan = 0; if (c.y < -520) C.splice(C.indexOf(c), 1); else if (p > (c.lim || 1e9) && (c.fr > 0 || c.hp != null && !c.bum)) racha(c, Math.min(130, p * .28)); }
    if (C.length > E.MAX) { const v = S.player ? (S.player.x - ctx.X(0)) * K : 0, i = C.findIndex((c) => c.pedaco && c.dor && abs(c.x - v) > 900); if (i >= 0) C.splice(i, 1); }
    E.plat = []; for (const c of C) if (c.dor && c.z1 > 4 && c.z0 < 26) { const f = abs(c.sn) < .09 ? c.hw : abs(c.cs) < .09 ? c.hh : 0; if (f >= 13) E.plat.push([c.x - f, c.x + f, c.y - c.ey, c.y + c.ey]); }
  };
  // ---------- desenho ----------
  /** caixa de textura contínua, girada: a frente e os lados que aparecem */
  function caixa(PL, t, c, B, y0w = 0) {
    const cs = c.cs, sn = c.sn, ux = cs * c.W, uy = sn * c.W, wx = -sn * c.H, wy = cs * c.H, ox = B + c.x - (ux + wx) / 2, oy = c.y - (uy + wy) / 2, dz = c.z1 - c.z0, u0 = (c.uw || 0) / t.w, u1 = u0 + c.W / t.w, v0 = 1 - (y0w + c.H) / t.h, v1 = 1 - y0w / t.h, k = c.cor || [1, 1, 1, 0], tom = (e) => [k[0] * e, k[1] * e, k[2] * e, k[3] || 0], q = (o, u, w, n, uv, e) => PL.push({ tex: t, o, u, w, n, uv, cheio: 1, cor: tom(e), rug: .9 });
    q([ox, oy, c.z1], [ux, uy, 0], [wx, wy, 0], [0, 0, 1], [u0, v0, u1, v1], 1); const a = c.z0 / t.w, b = c.z1 / t.w; q([ox, oy, c.z0], [0, 0, dz], [wx, wy, 0], [-cs, -sn, 0], [a, v0, b, v1], .7 - .25 * sn); q([ox + ux, oy + uy, c.z0], [0, 0, dz], [wx, wy, 0], [cs, sn, 0], [a, v0, b, v1], .7 + .25 * sn);
    if (cs > .1) q([ox + wx, oy + wy, c.z0], [ux, uy, 0], [0, 0, dz], [-sn, cs, 0], [u0, 0, u1, dz / t.h], 1); else if (cs < -.1) q([ox, oy, c.z0], [ux, uy, 0], [0, 0, dz], [sn, -cs, 0], [u0, 0, u1, dz / t.h], 1);
  }
  E.caixa = caixa;
  E.desenha = (PL, LZ, ve, B) => {
    if (!E.on) return; const T = tex();
    for (const m of E.muros) if (m.n && ve(B + m.x0, m.x1 - m.x0, m.z1)) { const h = m.alto(), w = m.x1 - m.x0, inteiro = m.n === m.fil; caixa(PL, T[m.tx], { x: (m.x0 + m.x1) / 2, y: h / 2, W: w, H: h, cs: 1, sn: 0, z0: m.z0, z1: m.z1, cor: m.cor, uw: B + m.x0 }, B); if (!inteiro) for (let z = m.z1 - 1, i = 0; z > m.z0; z -= 24, i++) { const t = lasca(m.mat, w, 13, i % 5); if (t) PL.push(ATOR.quad(t, B + m.x0 + w / 2, h - 5, z, 0, { ax: .5, ay: 0, cor: m.cor })); } }
    for (const c of C) {
      if (!ve(B + c.x - c.ex - 20, c.ex * 2 + 40, c.z1)) continue; if (c.laje) { caixa(PL, T[c.tx], c, B, c.y0w); continue; }
      if (c.tx) { const t = T[c.tx], u = c.uv; if (!t) continue; const top = c.ov && !c.pedaco ? c.ov : 0, h = c.alt || c.H + top, uv = top ? [u[0], c.uvT, u[2], u[3]] : u; PL.push(ATOR.quad(t, B + c.x, c.y, c.z || c.id % 5 * .7 + 7, c.a, { ax: .5, ay: c.alt ? .5 : c.H / 2 / h, uv, ex: c.W / t.w, ey: h / t.h, cor: c.pavio ? [2.4, 1.4, .8, .3] : c.cor || [1, 1, 1, 0], rug: .7 })); continue; }
      const t = lasca(c.mat, c.W, c.H, c.v || 0); if (!t) continue; const k = c.cor, n = 3; for (let i = 0; i < n; i++) { const e = [.7, 1.05, 1.75][i]; PL.push(ATOR.quad(t, B + c.x, c.y, c.z0 + 6 + (c.z1 - c.z0 - 8) * (i + 1) / n, c.a, { ax: .5, ay: .5, cor: [k[0] * e, k[1] * e, k[2] * e, 0], rug: .9 })); }
    }
  };
  /** para os testes */
  E.dbg = () => ({ n: C.length, acordados: C.filter((c) => !c.dor).length, plat: E.plat.length, est: est.length });
  return E;
})();
