// FIGURA: vilão de corpo inteiro, 16 poses desenhadas. O passo troca de desenho pela distância andada (o pé não escorrega),
// o golpe usa preparo e batida, e cada perda de vida pinta ferida em todas as poses, no mesmo lugar do corpo.
"use strict";
window.FIGURA = (() => {
  const K = 90 / 62, R = Math.random, cl = (v, a, b) => v < a ? a : v > b ? b : v, QUEM = { adega: "ademir", lava: "moacir", quadra: "toninho", copa: "afogado", trem: "maquinista" }, FOLHA = {}, EST = new WeakMap();
  const PASSO = { ademir: 74, ademirmq: 74, ademirbt: 74, moacir: 78, moacir1: 78, moacir2: 78, moacir3: 78, toninho: 66, afogado: 68, momo: 60, momosolto: 64, dono: 82, maquinista: 72, observador: 68, observador1: 68, capitao: 76 }, METAL = { dono: 1, momo: 1 }, JOGA = /^(chave|garrafas|coroa|recibo|cospe|cabo|chama|assobio|apagao)$/, TONTO = /^(falha|perdido|cansa|tonto)$/, PREP = /^(prepara|ergue)$/, LATARIA = ["moacir", "moacir1", "moacir2", "moacir3"];
  let corpos = [], run = "";
  const nome = (z) => { if (!z) return ""; if (z.vil === "lapa") return z.ex && z.ex.livre ? "momosolto" : "momo"; if (z.vil === "adega") return z.figT || "ademirmq"; if (z.vil === "lava") return "moacir" + (window.VILOES && VILOES.V && VILOES.V.z === z ? ["", 1, 2, 3][VILOES.V.placa] : ""); // número = quantas chapas ainda estão no corpo
    if (z.vil) return QUEM[z.vil] || ""; if (z.boss && !z.cap && window.HIST && HIST.camp() && M().id === "lapa" && !(window.ETAPA && ETAPA.on)) return "dono"; if (z.cap) return "capitao"; if (z.boss && !z.etapa) return z.hp > (z.maxHp || 1) * TOUCA ? "observador" : "observador1"; return z.figN || ""; };
  const TOUCA = .28; // com menos que isso de vida o capuz do Elias cai e o olho começa a falhar
  /** acha no desenho o olho (frente da cabeça) e a luz vermelha da câmera, contados do pé e do meio */
  function marcos(c) {
    const w = c.width, h = c.height, d = c.getContext("2d").getImageData(0, 0, w, h).data; let r = 0, y0 = Math.round(h * .085), l = [0, 0, 0]; for (let y = y0 - 1; y <= y0 + 1; y++) for (let x = w - 1; x >= 0; x--) if (d[(y * w + x) * 4 + 3] > 90) { r = Math.max(r, x); break; }
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 90 && d[i] > 170 && d[i + 1] < 80 && d[i + 2] < 80) { l[0] += i / 4 % w; l[1] += Math.floor(i / 4 / w); l[2]++; } 
    let en = 0, ex = 0, ey = 0; for (let i = 0; i < d.length; i += 4) if (d[i] === 122 && d[i + 1] === 10 && d[i + 2] === 8) { ex += i / 4 % w; ey += Math.floor(i / 4 / w); en++; } if (en) l = [ex, ey, en]; // olho infravermelho do Elias: cor marcada no recorte
    let bi = null, bn = 0, bx = 0, by = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 90 && d[i + 2] > 190 && d[i + 2] - d[i] > 60) { bx += i / 4 % w; by += Math.floor(i / 4 / w); bn++; } if (bn) bi = [bx / bn - w / 2, h - by / bn]; // chama piloto do maçarico: azul viva
    return { w, h, bico: bi, olho: [r - 4 - w / 2, h - y0], led: l[2] ? [l[0] / l[2] + .5 - w / 2, h - l[1] / l[2] - .5] : null };
  }
  function folha(n) { if (FOLHA[n]) return FOLHA[n]; const f = FOLHA[n] = { n, q: [], ok: 0, erro: 0 }; for (let k = 0; k < 16; k++) { const i = new Image(); i.onload = () => { const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; c.getContext("2d").drawImage(i, 0, 0); f.q[k] = { c, t: MOTOR.textura(c), ...marcos(c) }; f.ok++; }; i.onerror = () => { f.erro = 1; }; i.src = "noir/pecas/etapas/fg-" + n + "-" + k + ".png"; } return f; }
  /** o capuz solta: trapo voando para trás e poeira do pano */
  function capuz(z) { const f = z.face || 1, e = EST.get(z), y = (e && e.y || 0) + 100; S.cam.shake = Math.max(S.cam.shake, 6); try { SFX.whoosh(); } catch (x) {} for (let i = 0; i < 26; i++) PONTE.G.part.push({ x: z.x * K + R() * 16 - 8, y: y + R() * 12, z: 14, s: 1 + R() * 2.4, c: i % 3 ? [.2, .2, .19] : [.11, .11, .11], a: 1, vx: -f * (30 + R() * 90), vy: 10 + R() * 70, g: 150, vida: 1 + R(), luz: 1, gira: 5, dx: 2, dy: 1 }); }
  /** true quando este corpo é desenhado aqui e não pelo esqueleto */
  const tem = (z) => { let n = nome(z); if (!n) return false; if (z.vil === "lava") { LATARIA.forEach(folha); if (folha(n).ok < 16) n = "moacir"; } if (/^observador/.test(n)) { folha("observador"); if (folha("observador1").ok < 16) n = "observador"; if (z.figN === "observador" && n === "observador1") capuz(z); } const f = folha(n); if (!f.erro) z.figN = n; return f.ok === 16; };
  const S1 = [158, 16, 18], S2 = [98, 7, 10], S3 = [46, 4, 6], NIVEL = [.88, .72, .55, .38, .2];
  function fere(e, f) { // repinta as 16 poses com as feridas deste chefe
    e.t = f.q.map((q, k) => {
      const w = q.c.width, h = q.c.height, c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.drawImage(q.c, 0, 0); const im = g.getImageData(0, 0, w, h), d = im.data, px = (x, y, c, a = 1) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= w || y >= h) return; const j = (y * w + x) * 4; if (d[j + 3] < 90) return; for (let i = 0; i < 3; i++) d[j + i] += (c[i] - d[j + i]) * a; };
      const deitado = k === 15;
      for (const o of e.l) {
        let v = deitado ? .35 + o.u * .3 : o.v, y = Math.round(h * v), l = 0, r = w - 1; const op = (x) => d[(y * w + x) * 4 + 3] > 90; if (deitado) { l = 0; r = w - 1; } else { while (l < w && !op(l)) l++; while (r > l && !op(r)) r--; } if (r - l < 4) continue; let x = Math.round(l + (r - l) * (deitado ? o.v : o.u)); for (let i = 0; i < 12 && !op(x); i++) x += x < (l + r) / 2 ? 1 : -1;
        if (o.m) { for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (Math.abs(a) + Math.abs(b) < 4) px(x + a, y + b, [14, 12, 13], .95); px(x, y, [255, 140, 50]); px(x + 1, y, [255, 90, 30]); for (let i = 2; i < 6 + o.g; i++) { px(x + i, y - i * .8, [14, 12, 13]); px(x - i, y + i * .5, [14, 12, 13]); } continue; }
        if (o.t === "fogo") { for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { const s = Math.hypot(a, b); if (s < 4.3) px(x + a, y + b, s < 1.6 ? [140, 52, 30] : s < 2.8 ? [58, 26, 20] : [22, 15, 14], .9); } continue; }
        if (o.t === "corte") for (let i = -4 - o.g; i <= 4 + o.g; i++) { px(x + i, y + i * .5 - 1, S3); px(x + i, y + i * .5, S1); px(x + i, y + i * .5 + 1, S2, .8); } else { for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) { const s = Math.hypot(a, b), h = Math.abs(Math.sin((a + 7) * 12.9 + (b + 3) * 78.2 + o.n) * 43758.5) % 1; if (s < 1.6 + h * 1.6) px(x + a, y + b, a >= 0 && a < 2 && b >= 0 && b < 2 ? S3 : h > .45 ? S1 : S2, s > 2 ? .7 : 1); } } // furo pequeno e fundo com borda rasgada: nunca uma cruz
        for (let s = 0; s < 2 + (o.g > 1 ? 1 : 0); s++) for (let i = 0, n = deitado ? 2 : 4 + o.g * 3 + Math.floor(o.n * (s * 2.3 + 3) % 7); i < n; i++) px(x - 1 + s, y + 2 + i, i > n - 3 ? S3 : S2, .92);
      }
      if (e.n > 2) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = Math.sin((x >> 2) * 12.9 + (y >> 2) * 78.2) * 43758.5; if (s - Math.floor(s) < (e.n - 2) * .07) px(x, y, METAL[f.n] ? [20, 17, 17] : S2, .4); } // sujeira em mancha
      g.putImageData(im, 0, 0); return MOTOR.textura(c);
    });
  }
  function estado(z) {
    const n = z.figN, f = folha(n); let e = EST.get(z); if (!e) EST.set(z, e = { l: [], n: 0, t: null, k: 0, fase: 0, x: z.x, at: 0, troca: 0, lean: 0, fn: n }); if (e.fn !== n) { e.fn = n; for (const o of e.l) if (!METAL[n]) o.m = 0; if (e.t) fere(e, f); }
    const v = z.hp / (z.maxHp || 1); let g = z.hp <= 0 ? 5 : 0; if (!g) for (const q of NIVEL) if (v <= q) g++; if (g > e.n) { const u = z._nr && z._nr.ult || {}, t = u.src === "fire" || u.src === "boom" ? "fogo" : u.src === "melee" ? "corte" : "bala"; while (e.n < g) { e.n++; for (let i = 0; i < (e.n > 1 ? 2 : 1); i++) e.l.push({ u: .28 + R() * .44, v: .24 + R() * .52, t: i ? (R() < .5 ? "corte" : t) : t, g: Math.min(2, e.n - 1), n: R() * 99 | 0, m: METAL[n] && R() < .65 ? 1 : 0 }); } fere(e, f); S.cam.shake = Math.max(S.cam.shake, 5); if (METAL[n]) GOLPES.estilhaco(z.x, z.y - 44, 22, [8, 4.4, 1]); if (PONTE.G.CB && n !== "momo") PONTE.G.CB.sangue(z.x * K, 62, 6, -(z.face || 1), 30, 1.2); } return e;
  }
  /** qual desenho usar agora */
  function pose(z, e, dt) {
    const V = window.VILOES && VILOES.V && VILOES.V.z === z ? VILOES.V : null, x = z.ex, st = x && x.st && x.st !== "anda" ? x.st : V ? V.st : z.bs === "clarao" ? "" : ""; const mv = Math.abs(z.x - e.x); if (mv < 60) e.fase += mv * K / (PASSO[e.fn] || 70); e.v = e.v * .8 + (dt > 0 ? mv / dt : 0) * .2 || 0; e.x = z.x;
    if (z.desp != null && z.state === "dead") return z.desp; if (x && x.pose != null && z.state !== "dead") return x.pose; if (z.state === "dead") return z.deadT < .22 ? 13 : z.deadT < .95 ? 14 : 15; if (z.alto > 2 || z.anim === "Jump") return 11; if (TONTO.test(st) || z.stun > 0) return Math.sin(S.t * 5 + z.x) > .2 ? 13 : 10; if (z.agarrado) return 13;
    if (z.anim === "Attack" || z.anim === "Attack_1") { e.at += dt; if (JOGA.test(st)) return x.n ? 12 : 8; if (PREP.test(st)) return 8; if (st === "martela") return z.agach > .3 ? 10 : 8; if (st === "martelo" || st === "barriga") return 10; if (st === "bate" || st === "empurra" || st === "fogo" || st === "onda" || st === "descarga" || st === "grita" || st === "raio") return 9; if (st === "pancada" || st === "soco") return st === "soco" ? ((x.t * 1.2 / .42) % 1 < .55 ? 8 : 9) : x.n ? 9 : 8; return e.at < .28 ? 8 : 9; } e.at = 0;
    if (z.agach > .42) return 10; if (/Walk|Run/.test(z.anim) && e.v > 8) return 2 + Math.floor((e.fase % 1) * 6) % 6; return Math.sin(S.t * 2.1 + z.x * .01) > 0 ? 0 : 1;
  }
  function quadro(PL, z, e, dt) {
    if (z.some && z.state === "dead") return; const f = folha(z.figN), k = pose(z, e, dt); if (k !== e.k) { e.k = k; e.troca = .11; } e.troca = Math.max(0, e.troca - dt); const t = (e.t || f.q.map((q) => q.t))[k]; if (!t) return; const b = z._nr, anda = k > 1 && k < 8, s = e.troca / .11, d = z.face || 1; const alvo = anda ? cl(e.v / 340, 0, 1) * .12 : 0; e.lean += (alvo - e.lean) * (1 - Math.exp(-dt * 8)); const res = k < 2 || z.desp === 14 ? Math.sin(S.t * 2.1 + z.x * .01) * .006 : 0, br = z.flashT > 0 ? 1.7 : 1.22, treme = TONTO.test(z.ex && z.ex.st || "") ? Math.sin(S.t * 70) * .8 : 0;
    const y = (z.gy != null ? 0 : 0) + (b ? b.piso || 0 : 0) + Math.max(0, z.alto || 0) + (322 - z.y > 1 ? (322 - z.y) * K : 0) + (anda ? Math.abs(Math.sin(e.fase * 6.283)) * 1.5 : 0) - (z.afunda || 0); if (z.emerge > .3 && z.boss) return; const cp = e.n >= 4 && k < 8 ? .045 : 0;
    if (dt > 0 && e.n > 1 && z.state !== "dead" && (e.pinga = (e.pinga || 0) - dt) < 0) { e.pinga = [9, 9, 1.4, .9, .5, .3][e.n] * (.7 + R() * .6); if (METAL[e.fn]) { GOLPES.estilhaco(z.x + (R() - .5) * 20, z.y - 20 - R() * 44, 3 + e.n, [8, 4.4, 1]); if (e.n > 2) PONTE.G.part.push({ x: z.x * K, y: y + 80, z: 2, s: 5, cres: 10, nuv: .5, c: [.13, .13, .14], a: .5, vx: 6, vy: 34, g: -8, vida: 1.3 }); } else PONTE.G.CB.sangue(z.x * K + (R() - .5) * 14, y + 30 + R() * 34, 6, R() < .5 ? -1 : 1, 2 + e.n, .22); }
    e.y = y; PL.push(ATOR.quad(t, z.x * K + treme, y, z.state === "dead" ? 1 : 4, -d * (e.lean + cp) , { d, ax: .5, ay: 0, ex: 1 + s * .03 - res, ey: 1 - s * .045 + res, cor: [br, br, br, 0], rug: .55 })); { const q = PL[PL.length - 1]; e.Q = { o: q.o.slice(), u: q.u.slice(), w: q.w.slice() }; } if (z.afunda > 0 && PL.length) { const q = PL[PL.length - 1]; if (q.o[1] + q.w[1] > 1) { q.w[0] = 0; q.uv = q.uv || [0, 0, 1, 1]; PONTE.corta(q, 1); } else PL.pop(); }
  }
  function desenha(PL, LZ, dt, tempo) {
    const r = S.runId + "|" + S.mi; if (r !== run) { run = r; corpos = []; } for (const z of S.zs) if ((z.vil || z.boss || z.figN) && tem(z)) { const e = estado(z); quadro(PL, z, e, dt); if (z.state === "dead" && !z.figM) { z.figM = 1; corpos.push(z); } }
    for (const z of corpos) if (!S.zs.includes(z)) { z.deadT = (z.deadT || 1) + dt; quadro(PL, z, EST.get(z), dt); }
  }
  /** ponto do desenho atual no mundo: "olho" ou "led". Sai do próprio quadro desenhado: acompanha inclinação, esticada e tremida do corpo */
  const ponto = (z, q) => { const e = EST.get(z), f = e && FOLHA[e.fn], o = f && f.q[e.k] && f.q[e.k][q]; if (!o) return null; const Q = e.Q, m = f.q[e.k]; if (!Q || !m.w) return [z.x * K + o[0] * (z.face || 1), (e.y || 0) + o[1]]; const a = o[0] / m.w + .5, b = o[1] / m.h; return [Q.o[0] + Q.u[0] * a + Q.w[0] * b, Q.o[1] + Q.u[1] * a + Q.w[1] * b]; };
  return { tem, desenha, ponto, folha, nome, FOLHA };
})();
