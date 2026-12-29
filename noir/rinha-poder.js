// BRIGA DE VILÃO, os poderes na tela. Cada poder é uma tira de 12 desenhos (noir/pecas/luta/gp-...): 0 a 2 nasce, 3 a 7 vive em ciclo, 8 a 11 estoura e some.
// Aqui não há regra nenhuma: só se escolhe o desenho pela idade do poder. A cauda (8 a 11) nasce na tela de cada um quando o poder some do mundo, por isso vale também pela rede.
"use strict";
window.RINHAP = (() => {
  const DIR = "noir/pecas/luta/", R = Math.random, cl = (v, a, b) => v < a ? a : v > b ? b : v, TIRA = {}, CAUDA = [], VIVO = new Map(), GOLPE = [], PRESO = [null, null];
  let MED = null, pronto = null;
  const medidas = () => pronto || (pronto = fetch(DIR + "poderes.json").then((r) => r.json()).then((j) => { MED = j; return j; }).catch((e) => { console.warn("poderes.json", e); pronto = null; return MED = {}; }));
  const imagem = (u) => new Promise((ok) => { const i = new Image(); i.onload = () => { const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; c.getContext("2d").drawImage(i, 0, 0); ok(c); }; i.onerror = () => { console.warn("poder: faltou", u); ok(null); }; i.src = u; });
  /** pede uma tira. Devolve o objeto na hora; o desenho chega depois */
  const tira = (n) => TIRA[n] || (TIRA[n] = ((o) => { o.p = medidas().then((m) => m[n] ? imagem(DIR + n + ".webp").then((c) => { if (c) { o.c = c; o.f = m[n].f; o.e = m[n].e; } }) : void 0).then(() => o); return o; })({ c: null, t: null, f: null, e: 1 }));
  const FXS = ["hit", "forte", "arco", "gancho", "soco", "defesa", "chao", "aura", "carga", "quebra", "nocaute", "raio"], tem = (n) => !!(TIRA[n] && TIRA[n].c);
  /** o carro de cada um e quem desce dele. e = tamanho, roda = [frente para trás, em pontos], m = quanto a mola cede */
  const CARRO = { agente: { v: "van", p: "agente", som: "van" }, capitao: { v: "caveirao", p: "soldado", som: "capitao_7" }, maquinista: { v: "trem", p: "fantasma", som: "maquinista_7" } };
  const FUNDO = {}, fundo = (n) => { const q = FUNDO[n] || (FUNDO[n] = { c: null, t: null, p: imagem("noir/cenas/do_" + n + ".webp").then((c) => { FUNDO[n].c = c; }) }); return q.c ? q : null; };
  /** tudo de que um lutador precisa; larga a arte de quem não está na luta */
  const pecas = (n, eu) => [...FXS.map((k) => "fx-" + k), ...(eu ? [] : [...Array.from({ length: n === "moacir" ? 9 : n === "capitao" ? 7 : 8 }, (_, k) => "gp-" + n + "-" + k), "gt-" + n, ...(n === "observador" ? ["fx-feixev"] : n === "agente" ? ["fx-feixeo"] : []), ...(CARRO[n] ? ["ve-" + CARRO[n].v, "pe-" + CARRO[n].p] : [])])];
  const carrega = (n, eu) => { if (!eu) fundo(n); return Promise.all(pecas(n, eu).map((k) => tira(k).p)); };
  const larga = (L) => { const fica = new Set(L.flatMap(([n, eu]) => pecas(n, eu))); for (const k in TIRA) if (/^(g[pt]|ve|pe)-/.test(k) && !fica.has(k)) delete TIRA[k]; for (const k in FUNDO) if (!L.some(([n]) => n === k)) delete FUNDO[k]; };
  const zera = () => { CAUDA.length = GOLPE.length = 0; VIVO.clear(); PRESO[0] = PRESO[1] = null; };
  /** um quadro da tira, preso na âncora dele (o meio, ou o meio do pé). x, y em pontos do motor */
  function poe(PL, n, i, x, y, o = {}) {
    const q = tira(n); if (!q.c) return false; const f = q.f[cl(i | 0, 0, q.f.length - 1)]; if (f[2] < 3) return true; const t = q.t || (q.t = MOTOR.textura(q.c)), W = q.c.width, H = q.c.height;
    const p = ATOR.quad({ w: f[2] / 2, h: f[3] / 2 }, x, y, o.z || 12, o.a || 0, { d: o.d || 1, ax: -f[4] / f[2], ay: (f[3] + f[5]) / f[3], e: q.e * (o.e || 1), ex: o.ex || 1, ey: o.ey || 1, cor: o.cor || [1.02, 1.02, 1.02, .1], rug: .6, uv: [f[0] / W, f[1] / H, (f[0] + f[2]) / W, (f[1] + f[3]) / H] });
    p.tex = t; PL.push(p); return true;
  }
  const TAM = { hit: .68, forte: .6, nocaute: .82, quebra: .85, carga: .85, chao: .85 }, tinta = (c, k = 1.5, luz = .45) => [.2 + c[0] * k * .56, .2 + c[1] * k * .56, .2 + c[2] * k * .56, luz * .3];
  /** pancada, risco de golpe, poeira: roda uma vez e acaba. seg = lutador que ele acompanha */
  const fx = (n, x, y, o = {}) => { if (GOLPE.length > 26) GOLPE.shift(); GOLPE.push({ n: "fx-" + n, x, y, t: 0, fps: 26, d: 1, e: 1, c: [1, 1, 1], z: 18, ...o, ...(TAM[n] ? { e: (o.e || 1) * TAM[n] } : 0) }); };
  // ---------- qual desenho, pela idade ----------
  const NASCE = [3, 2, 3, 3, 3, 4, 3, 4], GIRA = [4, 2, 4, 3, 4, 5, 4, 5], ciclo = (t, k) => { const a = NASCE[k] * 3; return t < a ? t / NASCE[k] | 0 : 3 + ((t - a) / GIRA[k] | 0) % 5; };
  // o que cai do céu foi desenhado voando para a direita: gira até apontar para o chão
  const QUEDA = { ademir: -1.5, moacir: -.75, toninho: -1.2 };
  const chao = (k, tipo) => k === 2 || k === 3 || k === 6 || tipo === "atravessa";
  const cauda = (n, x, y, o) => { if (CAUDA.length > 14) CAUDA.shift(); CAUDA.push({ n, x, y, t: 0, i0: 8, i1: 12, fps: 15, d: 1, e: 1, z: 13, ...o }); };
  /** desenha um poder vivo. Devolve falso se a arte dele não existe */
  function vivo(PL, p, mx, ctx) {
    const o = p.o, k = o.art || p.k, n = "gp-" + p.n + "-" + k; if (p.t < 0 && !p.mira) return true; if (p.t < 0) return true; if (!tem(n)) return tira(n).f != null;
    const t = p.t, rem = p.vida - t, tipo = o.tipo || ""; let x = p.x, y = p.y, e = p.e, a = 0, i = ciclo(t, p.k), z = 13; const v = { n, x, y, e, d: p.d, k: p.k, tipo, t };
    if (tipo === "cai") { e = ctx.muitos ? .82 : 1; a = (QUEDA[p.n] || 0) * p.d; if (rem <= 16) { i = 8 + cl((16 - rem) / 4, 0, 3.9); y = 62; a = 0; v.fim = 1; } else y = Math.max(62, y); z = 16; }
    else if (tipo === "atravessa") { y = 0; e = 1.22; i = 3 + (t / 4 | 0) % 5; z = 16; }
    else if (tipo === "feixe" || tipo === "orbita") return false;
    else if (o.jato) { i = t < 6 ? t / 2 | 0 : rem < 9 ? 8 + (9 - rem) / 2.4 : 3 + (t / 3 | 0) % 5; x -= p.d * 6; e = p.e; z = 15; v.fim = rem < 10 ? 1 : 0; }
    else if (o.muro) { // o chão vai se abrindo em tijolo até chegar em alguém
      const w = "gp-" + p.n + "-5"; for (const [r, j] of [[0, t / 3 & 1], [30, 0], [58, 11]]) if (t > r / 3) poe(PL, w, j, mx + x - p.d * r, 0, { d: p.d, z: 13 - r * .02, e: r ? .72 : .8, ey: r === 30 ? .8 : 1 }); v.fim = 1; VIVO.set(p.id, v); return true; }
    else if (p.k === 5) { e = .5; i = 4 + (t / 4 | 0) % 4; }
    else if (p.k === 1) { x += p.d * 4; z = 15; }
    else if (p.k === 0) a = Math.abs(p.vy || 0) > 1 ? Math.atan2(p.vy, Math.abs(p.vx) || 1) * p.d : p.a && !o.gira ? p.a : 0;
    if (chao(p.k, tipo)) y = p.k === 6 ? Math.max(0, p.y - 66) : 0;
    v.x = x; v.y = y; v.e = e; v.a = a;
    if (p.k === 6 && tem("gt-" + p.n) && t >= 6) { // furacão: a pele gira em volta do funil, e o desenho à mão só abre e fecha
      const s = Math.min(1, (t - 3) / 12), b = Math.sin(t * .13) * .05; poe(PL, "gt-" + p.n, (t / 2.2 | 0) % 12, mx + x, y, { d: 1, z: 15, e: p.e * 1.02, ex: s * (1 + b), ey: s * (1 - b * .6), a: Math.sin(t * .09) * .05, cor: [1.02, 1.02, 1.02, .1] }); if (t < 12) poe(PL, n, t / 3 | 0, mx + x, y, { d: p.d, z: 16, e }); }
    else poe(PL, n, i, mx + x, y, { d: p.d, z, e, a, ex: tipo === "cai" || v.fim ? 1 : 1 + Math.sin(t * .8) * .02 });
    VIVO.set(p.id, v); return true;
  }
  /** o olho e o satélite abrem, carregam, atiram e fecham. u = começo do tiro */
  const arma = (PL, n, x, y, t, tiro, rem, o) => { const i = t < tiro * .6 ? t / (tiro * .2) | 0 : t < tiro ? 3 + (t / 4 & 1) : rem < 10 ? 10 + (10 - rem) / 5 : 5 + (t / 3 | 0) % 5; return poe(PL, n, i, x, y, o); };
  /** raio contínuo: o desenho corre ao longo dele, em 4 quadros. d = 1 direita, -1 esquerda, 0 cai do céu até (x, y) */
  function feixe(PL, n, x, y, d, tam, esp, t, z) {
    const q = tira(n); if (!q.c) return; const T = q.t || (q.t = MOTOR.textura(q.c)), f = q.f[(t / 3 | 0) % 4], k = esp / (f[3] / 2), L = f[2] / 2 * k, v0 = (f[1] + .5) / q.c.height, v1 = (f[1] + f[3] - .5) / q.c.height, s = (t * 11) % L; let r = 0, c = (L - s) % L;
    for (let i = 0; r < tam && i < 9; i++) { const l = Math.min(L - c, tam - r), a = c / L, b = (c + l) / L, o = { tex: T, n: [0, 0, 1], cor: [1, 1, 1, .06], rug: 1 }; if (d) PL.push({ ...o, o: [d > 0 ? x + r : x - r - l, y - esp / 2, z], u: [l, 0, 0], w: [0, esp, 0], uv: d > 0 ? [a, v0, b, v1] : [b, v0, a, v1] }); else PL.push({ ...o, o: [x + esp / 2, y + tam - r - l, z], u: [0, l, 0], w: [-esp, 0, 0], uv: [b, v0, a, v1] }); r += l; c = 0; }
  }
  /** quem sumiu do mundo deixa o estouro no lugar */
  function some(w, CORES) {
    const ha = new Set(w.pj.map((p) => p.id));
    for (const [id, v] of VIVO) if (!ha.has(id)) { VIVO.delete(id); if (v.fim || v.tipo === "atravessa") continue; if (v.k === 5) continue; const gira = v.k === 6; cauda(v.n, v.x, v.y, { d: v.d, e: v.e, a: v.a || 0, fps: gira ? 11 : 16, z: v.k === 1 ? 15 : 14 }); void CORES; }
  }
  // ---------- quem está preso ----------
  /** desenha a prisão ou o muro em volta de alguém. Devolve se o corpo ainda aparece */
  function prisao(PL, f, dono, mx, t) {
    const st = f.st === "preso" && !f.mord ? f.muro ? 1 + f.muro : 1 : 0; let s = PRESO[f.i];
    if (!st) { if (s) { if (s.st === 1) cauda(s.n, s.x, s.y, { fps: 14, z: 15 }); PRESO[f.i] = null; } return true; }
    if (!s) s = PRESO[f.i] = { t0: t, tb: -1, n: "gp-" + dono + "-5" }; if (s.st && st > s.st) s.tb = t; s.st = st; s.x = f.x; s.y = f.muro ? 0 : f.y + 50; const id = (t - s.t0) * 60;
    if (f.muro) { const u = s.tb < 0 ? 9 : (t - s.tb) * 60, tr = u < 14 ? Math.sin(u * 2.4) * (14 - u) * .42 : 0; poe(PL, s.n, id < 12 ? id / 3 : 3 + f.muro, mx + f.x + tr, 0, { z: id < 12 ? 14 : 2.2, e: 1.06, ex: u < 5 ? 1.05 : 1, cor: u < 4 ? [1.9, 1.9, 1.9, .5] : [1.12, 1.12, 1.12, .1] }); return id < 11; }
    poe(PL, s.n, id < 16 ? id / 4 : 4 + (id / 5 | 0) % 4, mx + f.x, s.y, { z: 14, e: 1.04 }); return true;
  }
  const desaba = (n, x, b) => { PRESO.forEach((s, i) => { if (s && Math.abs(s.x - x) < 40) PRESO[i] = null; }); cauda("gp-" + n + "-5", x, 0, { i0: b ? 7 : 9, i1: 12, fps: b ? 15 : 9, z: 16, e: 1.12 }); };
  const estouro = (n, k, x, y, e = 1) => cauda("gp-" + n + "-" + k, x, y, { e, fps: 10, z: 21 });
  /** o carro: caixa na mola, rodas que giram pelo caminho andado, porta de correr. X = meio; est = { x0, v, y, vy, a, va } guarda a mola. Tira ve-: 0 fechado, 1 aberto, 2 folha da porta, 3 roda, 4 biela */
  function carro(PL, n, x, est, porta, z, e = 1, d = 1) {
    const q = tira("ve-" + CARRO[n].v), M = MED && MED["ve-" + CARRO[n].v]; if (!q.c || !M) return null; const y = est.y || 0, a = (est.a || 0), R0 = M.rodas, gi = -est.giro, o = { z, d, e, a };
    const ve = "ve-" + CARRO[n].v, cs = Math.cos(a), sn = Math.sin(a); poe(PL, ve, porta > 0 ? 1 : 0, x, y, o);
    if (porta > 0 && M.corre) { const px = -M.corre * porta * e * d; poe(PL, ve, 2, x + px * cs, y + px * sn, { ...o, z: z + .25 }); }
    else if (porta > 0) { const px = M.dob * e * d, ab = porta < .55; poe(PL, ve, ab ? 2 : 5, x + px * cs, y + px * sn, { ...o, z: z + .25, ex: ab ? Math.max(.1, 1 - porta / .55 * .9) : .12 + .88 * (porta - .55) / .45 }); }
    for (const [rx, ry, re] of R0) poe(PL, ve, 3, x + rx * e * d, ry * e, { z: z + .5, e: e * (re || 1), a: gi * d }); if (M.biela) { const rr = M.manivela * e, an = gi * d + (d > 0 ? M.pino : Math.PI - M.pino), bx = (R0[0][0] + R0[R0.length - 1][0]) / 2 * e * d; poe(PL, ve, 4, x + bx + Math.cos(an) * rr, R0[0][1] * e + Math.sin(an) * rr, { z: z + .7, e, d }); } return M;
  }
  /** a mola do carro: v = velocidade agora. Freou, o bico desce; parou, balança e assenta */
  function mola(est, x, dt, peso = 0) { const v = dt > 0 ? (x - est.x) / dt : 0; if (est.x == null) { est.x = x; est.v = 0; est.giro = 0; est.y = est.vy = est.a = est.va = 0; return est; } const ac = cl((v - est.v) * .6, -160, 160); est.giro += (x - est.x) / (est.raio || 20); est.v = v; est.x = x; est.va += (-est.a * 210 - est.va * 8 + ac * .055 * 1) * dt; est.a = cl(est.a + est.va * dt, -.07, .07); est.vy += (-est.y * 260 - est.vy * 9 + (Math.abs(v) > 60 ? (R() - .5) * 420 : 0) - peso) * dt; est.y = cl(est.y + est.vy * dt, -5, 5); return est; }
  /** o que roda sozinho: caudas e pancadas */
  function solto(PL, w, mx, dt, luz) {
    for (const L of [CAUDA, GOLPE]) for (let j = L.length - 1; j >= 0; j--) {
      const o = L[j], cd = L === CAUDA, i = (cd ? o.i0 : 0) + (o.t * o.fps | 0), fim = cd ? o.i1 : 12; if (i >= fim) { L.splice(j, 1); continue; } const f = o.seg == null ? null : w.f[o.seg], x = f ? f.x + o.x * o.d : o.x, y = f ? f.y + o.y : o.y;
      poe(PL, o.n, i, mx + x, y, cd ? { d: o.d, z: o.z, e: o.e, a: o.a } : { d: o.d, z: o.z, e: o.e, a: o.a, cor: tinta(o.c, (o.k || 1.5) * (o.n === "fx-chao" ? 1.75 : 1), o.luz == null ? .5 : o.luz) }); if (!cd && o.l) luz(x, y + 20, 40, o.l, o.c, 1.6 * (1 - i / 12)); o.t += dt; }
  }
  return { medidas, tira, carrega, larga, zera, poe, fx, tinta, vivo, arma, feixe, some, prisao, desaba, solto, tem, ciclo, chao, fundo, estouro, carro, mola, CARRO };
})();
