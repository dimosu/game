// GOLPES: o que os chefes jogam no mundo. Onda no chão (pule), projétil (abaixe, pule ou role), jato, marca de queda, rajada de vento.
// Cada chefe usa um conjunto diferente e tem estilo próprio; aqui mora só a física, o acerto e o desenho.
"use strict";
window.GOLPES = (() => {
  const K = 90 / 62, CH = 322, R = Math.random, rnd = (a, b) => a + R() * (b - a), cl = (v, a, b) => v < a ? a : v > b ? b : v; let L = [], run = "", num = 0;
  const toca = (n) => { try { CINE.som.toca(n); } catch (e) {} }, som = (n, x, v) => { try { FXP.som(n, x, v || .8, { rev: 0 }); } catch (e) {} }, Y = (y) => (CH - y) * K;
  const pt = (o) => PONTE.G.part.push(Object.assign({ z: 12, s: 1, c: [6, 3, .8], a: 1, vx: 0, vy: 0, g: 300, vida: .5 }, o));
  // cada projétil: peso, tamanho do acerto, giro, imagem (ou desenho), brilho
  const T = {
    bala: { r: 8, vida: 1.6 }, missil: { r: 13, vida: 5, img: "mecha-missil", bum: 46, d: 26, luz: [1, .5, .18] }, serra: { r: 20, vida: 9, img: "mecha-serra", gira: 26, fica: 1 },
    ferro: { r: 10, vida: 1.6, g: 620, gira: 13, img: "mecha-placa" }, disco: { r: 11, vida: 2.4, gira: 40, img: "disco-corte" }, placa: { r: 17, vida: 2.2, g: 70, img: "placa-rua-solta" }, chave: { r: 10, vida: 4, g: 520, gira: 14, img: "chave-boca" }, garrafa: { r: 10, vida: 4, g: 560, gira: 11, img: "garrafa-momo", quebra: [2.2, 3.4, 2.4] }, coroa: { r: 13, vida: 5, gira: 15, img: "coroa-momo", fica: 1, luz: [1, .8, .3] },
    papel: { r: 9, vida: 2.4, img: "papel-recibo", gira: 5 }, agua: { r: 10, vida: 3, g: 430, agua: 1 }, tocha: { r: 11, vida: 1, fogo: 1 }, cabo: { r: 10, vida: 2, eletr: 1 }
  };
  const OBJ = {
    "garrafa-momo": [7, 18, (r) => { r(2, 0, 3, 2, "#c9b27a"); r(2, 2, 3, 5, "#33502f"); r(0, 7, 7, 11, "#3f6338"); r(1, 8, 1, 9, "#7ea06e"); r(0, 10, 7, 4, "#c9bfa6"); r(1, 12, 5, 1, "#7a2a22"); }],
    "coroa-momo": [26, 15, (r) => { r(1, 9, 24, 5, "#a87a22"); r(1, 9, 24, 1, "#ecc65a"); r(1, 13, 24, 1, "#5e420f"); for (const x of [1, 7, 12, 17, 23]) { r(x, 3, 2, 6, "#c4922c"); r(x, 1, 2, 2, "#f2d47a"); } r(5, 10, 3, 3, "#8c1822"); r(12, 10, 3, 3, "#2b5698"); r(19, 10, 3, 3, "#8c1822"); }],
    "papel-recibo": [15, 10, (r) => { r(0, 0, 15, 10, "#cfc6b0"); r(0, 9, 15, 1, "#8d8570"); for (let i = 0; i < 3; i++) r(2, 2 + i * 2, 9 - i * 2, 1, "#5c5648"); r(10, 5, 4, 3, "#9c2a24"); }],
    "mecha-missil": [25, 9, (r) => { r(2, 2, 18, 5, "#9c988a"); r(20, 3, 4, 3, "#a5281e"); r(0, 0, 4, 9, "#4a5238"); r(2, 2, 18, 1, "#cfcaba"); }], "mecha-serra": [50, 50, (r) => { for (let i = 0; i < 36; i++) { const a = i / 36 * 6.28; r(24 + Math.cos(a) * 22 | 0, 24 + Math.sin(a) * 22 | 0, 4, 4, "#8b8f94"); } r(8, 8, 34, 34, "#73777c"); r(21, 21, 8, 8, "#33363a"); }], "chave-boca": [22, 6, (r) => { r(0, 1, 22, 4, "#8b8f94"); }]
  };
  const poe = (o) => (L.push(Object.assign({ t: 0, vx: 0, vy: 0, dir: 1, i: ++num }, o)), L[L.length - 1]);
  /** projétil. o: { k, x, y, vx, vy, d, amigo, zd (dano em zumbi), ... } */
  const joga = (k, x, y, vx, vy, d, o = {}) => poe(Object.assign({ tipo: "pj", k, x, y, vx, vy, d }, o));
  /** arremesso em arco que cai em cima do alvo em T segundos */
  const arco = (k, x, y, ax, ay, tempo, d, o) => { const g = T[k].g || 420; return joga(k, x, y, (ax - x) / tempo, (ay - y) / tempo - g * tempo / 2, d, o); };
  /** onda baixa que corre pelo chão: só pega quem está no chão */
  const onda = (x, dir, d, v = 250, alc = 240, c = [.42, .38, .33], o = {}) => poe(Object.assign({ tipo: "onda", x, x0: x, dir, d, v, alc, c }, o));
  /** alvo no chão. Depois de T segundos chama f */
  const marca = (x, tempo, r, f, o = {}) => poe(Object.assign({ tipo: "marca", x, T: tempo, r, f }, o));
  /** piso eletrificado: avisa por T segundos, depois dá choque em quem está com o pé nele */
  const poca = (x, T, r, dur, d, o = {}) => poe(Object.assign({ tipo: "poca", x, T, r, dur, d }, o));
  /** cone de vento ou som à frente do chefe: empurra e fere pouco */
  const sopro = (x, y, dir, alc, d, dur = .7, c = [.8, .75, .6]) => poe({ tipo: "sopro", x, y, dir, alc, d, dur, c });
  /** jato colado no chefe (maçarico, água). de = função que diz de onde sai */
  const jato = (de, alc, d, dur, k) => poe({ tipo: "jato", de, alc, d, dur, k });
  const estilhaco = (x, y, n, c) => { for (let i = 0; i < n; i++) pt({ x: x * K, y: Y(y), s: rnd(.7, 1.6), c, vx: rnd(-150, 150), vy: rnd(30, 190), g: 460, vida: rnd(.25, .6) }); };
  const poeira = (x, n, dir = 0) => { for (let i = 0; i < n; i++) { const c = rnd(.26, .38); pt({ x: x * K + rnd(-8, 8), y: rnd(1, 6), s: rnd(2.5, 6), c: [c, c * .93, c * .84], a: .6, vx: dir * rnd(20, 90) + rnd(-40, 40), vy: rnd(16, 74), g: 50, vida: rnd(.4, .9) }); } };
  const pega = (p) => p && !p.dead && !(p.dodgeT > 0), alt = (p) => p.duck ? 34 : 56;
  function zumbis(o, x, y, r, d) { for (const z of S.zs) if (z.state !== "dead" && z !== o.dono && !(z.vil === "mecha") && Math.abs(z.x - x) < r + z.w / 2 && y > z.y - (z.h || 50) - 8 && y < z.y + 10 && !(o.feriu && o.feriu.has(z))) { if (o.uma) { (o.feriu = o.feriu || new Set()).add(z); } hurtZ(z, d, false, "melee", Math.sign(o.vx || o.dir || 1), z.x, z.y - 40); return z; } return null; }
  function passo(dt) {
    if (!S.player || !CHEFEON.roda()) return; const m = M(), k = S.runId + m.id; if (k !== run) { run = k; L = []; } if (!L.length || CINE.on) return; const p = S.player;
    for (const o of L) {
      o.t += dt; if (o.t < 0) continue;
      if (o.tipo === "pj") {
        const q = T[o.k]; if (o.guia) o.guia(o, dt); if (o.fim) continue; if (q.g) o.vy += q.g * dt; o.x += o.vx * dt; o.y += o.vy * dt; if (q.gira) o.a = (o.a || 0) + q.gira * dt * (Math.sign(o.vx) || 1); else o.a = Math.atan2(-o.vy, o.vx);
        if (!o.amigo && pega(p) && !(o.bateu > 0) && Math.abs(p.x - o.x) < q.r && o.y > p.y - alt(p) - q.r * .5 && o.y < p.y + q.r * .4) { hurtPlayer(o.d, Math.sign(o.vx || o.x - p.x || 1) * (o.kb || 150)); if (o.acerta) o.acerta(o); if (q.fica) o.bateu = .8; else acaba(o, q); } o.bateu = (o.bateu || 0) - dt;
        if (o.zd && !o.fim && (o.bz = (o.bz || 0) - dt) <= 0 && zumbis(o, o.x, o.y, q.r, o.zd)) { if (q.fica) o.bz = .12; else acaba(o, q); }
        if (!o.fim && o.y > CH - 3 && !q.fica) { o.y = CH - 3; acaba(o, q); } if (o.t > q.vida || !q.fica && (o.x < m.inner[0] - 60 || o.x > m.inner[1] + 60)) o.fim = 1;
        if (q.bum) for (let i = 0; i < 2; i++) pt({ x: o.x * K - Math.cos(o.a) * 14, y: Y(o.y) - Math.sin(o.a) * 14, s: rnd(1.5, 3.4), c: i ? [5, 2, .5] : [.34, .33, .33], a: i ? 1 : .5, vx: rnd(-14, 14), vy: rnd(-8, 20), g: -10, vida: rnd(.18, .7) });
        if (q.agua && R() < dt * 60) pt({ x: o.x * K, y: Y(o.y), s: rnd(.8, 1.8), c: [.42, .62, .66], vx: o.vx * .4, vy: -o.vy * .3, vida: .35 });
      } else if (o.tipo === "onda") {
        o.x += o.dir * o.v * dt; if ((o.pp = (o.pp || 0) - dt) <= 0) { o.pp = .028; poeira(o.x, 3, o.dir); if (o.agua) estilhaco(o.x, CH - 6, 3, [.45, .66, .7]); if (o.brasa) estilhaco(o.x, CH - 3, 2, [7, 3, .8]); } if (!o.bateu && !o.amigo && pega(p) && Math.abs(p.x - o.x) < 13 && p.y > CH - 13 && (p.onGround || p.y > CH - 9)) { o.bateu = 1; hurtPlayer(o.d, o.dir * (o.kb || 240)); if (o.agua) p.vx = o.dir * 260; }
        if (o.zd) zumbis(Object.assign(o, { uma: 1, vx: o.dir }), o.x, CH - 10, 10, o.zd); if (Math.abs(o.x - o.x0) > o.alc || o.x < m.inner[0] + 4 || o.x > m.inner[1] - 4) o.fim = 1;
      } else if (o.tipo === "marca") { if (o.segue && o.t < o.T * .6) o.x += (CHEFEON.alvo(o.dono).x - o.x) * (1 - Math.exp(-dt * 5)); if (o.t >= o.T) { o.fim = 1; o.f && o.f(o.x); } }
      else if (o.tipo === "poca") { const on = o.t > o.T; if (R() < dt * (on ? 34 : 9)) pt({ x: (o.x + rnd(-o.r, o.r)) * K, y: 2, z: rnd(2, 22), s: rnd(.5, 1.1), c: [3.4, 6, 10], vx: rnd(-60, 60), vy: rnd(40, on ? 190 : 80), g: 420, vida: rnd(.12, .34) }); if (on && !o.soou) { o.soou = 1; som("k_botao", o.x, .7); } if (on && pega(p) && Math.abs(p.x - o.x) < o.r && p.y > CH - 8 && (o.cd = (o.cd || 0) - dt) <= 0) { o.cd = .6; hurtPlayer(o.d, Math.sign(p.x - o.x || 1) * 90); } if (o.t > o.T + o.dur) o.fim = 1; }
      else if (o.tipo === "sopro") { const u = o.t / o.dur, x = (p.x - o.x) * o.dir; if (pega(p) && x > -6 && x < o.alc * Math.min(1, u * 1.6) && Math.abs(p.y - o.y - 30) < 64) { p.x = cl(p.x + o.dir * 150 * dt, m.inner[0] + 10, m.inner[1] - 10); if (!o.bateu) { o.bateu = 1; hurtPlayer(o.d, o.dir * 160); S.cam.shake = 7; } } if (u >= 1) o.fim = 1; }
      else if (o.tipo === "jato") { const b = o.de(); if (!b || o.t > o.dur) { o.fim = 1; continue; } o.b = b; const x = (p.x - b[0]) * b[2]; if (pega(p) && x > 0 && x < o.alc && Math.abs(p.y - 32 - b[1]) < (o.k === "macarico" ? 36 : 26) + x * .16 && (o.cd = (o.cd || 0) - dt) <= 0) { o.cd = .22; hurtPlayer(o.d, b[2] * 60); } for (let i = 0; i < (o.k === "macarico" ? (R() < .5 ? 1 : 0) : 4); i++) { const f = o.k === "agua"; pt({ x: b[0] * K + b[2] * rnd(0, 20), y: Y(b[1]) + rnd(-4, 4), z: rnd(8, 22), s: rnd(1.4, 3.6), cres: f ? 1 : 9, c: f ? [.42, .62, .66] : i % 2 ? [7, 2.4, .5] : [5, 1, .2], a: .9, vx: b[2] * o.alc * K * rnd(1.9, 2.6), vy: rnd(-26, 40), g: f ? 220 : -60, vida: rnd(.28, .44) }); } }
    }
    L = L.filter((o) => !o.fim);
  }
  function acaba(o, q) { if (o.fim) return; o.fim = 1; if (q.bum) { try { CHEFEON.explode(o.x, o.y - 4, q.bum, o.amigo ? o.zd || 0 : 0, o.amigo ? 0 : q.d); } catch (e) {} } else if (q.quebra) { som("k_lasca", o.x, .8); estilhaco(o.x, o.y, 14, q.quebra); } else if (q.agua) estilhaco(o.x, o.y, 12, [.45, .66, .7]); else if (o.k === "chave") { som("k_chaves", o.x, .8); estilhaco(o.x, o.y, 6, [7, 4, 1.4]); } else if (o.k === "bala") estilhaco(o.x, Math.min(o.y, CH - 1), 3, [6, 3.4, 1.2]); if (o.aoCair) o.aoCair(o); }
  function desenha(PL, LZ, dt, tempo) {
    const G = PONTE.G, tex = G.tex, luz = (x, y, z, r, c, i) => LZ.push({ x, y, z, r, c, i });
    for (const o of L) { if (o.t < 0) continue; const x = (o.x || 0) * K, y = Y(o.y || CH);
      if (o.tipo === "pj") { const q = T[o.k]; if (o.k === "bala") { G.linha.push({ x, y, z: 14, s: o.gr || .9, c: o.amigo ? [4, 7, 3] : [8, 5, 1.8], a: .9, dx: Math.cos(o.a) * 18, dy: Math.sin(o.a) * 18 }); luz(x, y, 22, 46, [1, .7, .3], 1.4); continue; } if (q.agua) { PL.push({ tex: tex.bulbo, o: [x - 6, y - 5, 14], u: [12, 0, 0], w: [0, 10, 0], n: [0, 0, 1], uv: [0, 0, 1, 1], cor: [.5, .74, .8, .15], rug: .05 }); continue; } const d = OBJ[q.img], t = d && ATOR.obj(q.img, d[0], d[1], d[2]); if (t) PL.push(ATOR.quad(t, x, y, 15, o.a || 0, { rug: .3, e: o.e || 1, cor: [1.15, 1.12, 1.08, 0] })); if (q.luz) luz(x, y, 24, 90, q.luz, 2.2); if (o.k === "serra" && y < 30 && R() < .6) pt({ x, y: 2, c: [9, 5, 1.4], s: rnd(.6, 1.2), vx: -Math.sign(o.vx) * rnd(60, 300), vy: rnd(30, 170), g: 420, vida: rnd(.15, .4) }); }
      else if (o.tipo === "marca" && !o.oculta) { const k = cl(o.t / o.T, 0, 1), r = o.r * K * (1.5 - .5 * k), on = .35 + .5 * k + .15 * Math.sin(tempo * (12 + 20 * k)), c = o.c || [1, .32, .08]; PL.push({ tex: tex.bulbo, o: [x - r, .7, -r * .42], u: [r * 2, 0, 0], w: [0, 0, r * .95], n: [0, 1, 0], uv: [0, 0, 1, 1], cor: [c[0], c[1], c[2], on], rug: 1 }); luz(x, 12, 14, o.r * 2.4, c, 1 + 2 * k); }
      else if (o.tipo === "poca") { const on = o.t > o.T, k = on ? Math.min(1, (o.T + o.dur - o.t) * 3) : .3 + .3 * Math.abs(Math.sin(tempo * 11)), r = o.r * K, c = [.32, .62, 1]; PL.push({ tex: tex.bulbo, o: [x - r * 1.2, .7, -r * .5], u: [r * 2.4, 0, 0], w: [0, 0, r * 1.1], n: [0, 1, 0], uv: [0, 0, 1, 1], cor: [c[0], c[1], c[2], (on ? .75 : .4) * k], rug: 1 }); luz(x, 10, 18, o.r * 3, c, (on ? 3 + R() * 2 : 1) * k);
        if (on) for (let a = 0; a < 3; a++) { let X = x - r + R() * r * .5, y0 = 2; const z = rnd(4, 24), n = 6, passo = r * 1.5 / n; for (let i = 0; i < n; i++) { const y1 = i === n - 1 ? 2 : rnd(2, 13); G.linha.push({ x: X + passo / 2, y: (y0 + y1) / 2, z, s: .7, c: [4, 7, 12], a: .85 * k, dx: passo, dy: y1 - y0 }); X += passo; y0 = y1; } } }
      else if (o.tipo === "sopro") { const u = o.t / o.dur; for (let i = 0; i < 4; i++) { const v = u * 1.5 - i * .16; if (v < 0 || v > 1) continue; const X = x + o.dir * v * o.alc * K, h = 16 + v * 62; for (let j = -3; j <= 3; j++) { const a = j / 3 * 1.15; G.linha.push({ x: X + o.dir * (Math.cos(a) - 1) * h * .55, y: y + Math.sin(a) * h * .62, z: 18, s: 1.1, c: o.c, a: .34 * (1 - v), dx: -o.dir * Math.sin(a) * 8, dy: Math.cos(a) * h * .22 }); } } }
      else if (o.tipo === "jato" && o.b && o.k === "macarico") ESTILO.chama(PL, LZ, o.b[0] * K, Y(o.b[1]), 14, o.b[2] < 0 ? Math.PI : 0, Math.min(1, .25 + o.t * 4, .25 + Math.max(0, o.dur - o.t) * 5), tempo);
      else if (o.tipo === "jato" && o.b && o.k !== "agua") for (let i = 0; i < 3; i++) luz(o.b[0] * K + o.b[2] * o.alc * K * (.2 + i * .33), Y(o.b[1]), 26, 130, [1, .45, .12], 2.6 + R());
      else if (o.tipo === "onda" && o.brasa) luz(x, 10, 20, 90, [1, .45, .12], 2.4);
    }
  }
  return { joga, arco, onda, marca, poca, sopro, jato, poeira, estilhaco, toca, som: (n, x, v) => { if (!(window.GSOM && GSOM.cala(n))) som(n, x, v); }, passo, desenha, limpa: (f) => { L = f ? L.filter((o) => !f(o)) : []; }, get lista() { return L; }, set lista(l) { L = l; run = S.runId + M().id; } };
})();
