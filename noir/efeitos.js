// EFEITOS: tiro, impacto, explosão, fogo, sangue e poeira em camadas (window.EFEITOS). O tempo de cada camada segue o guia da skill effekseer-vfx:
// clarão curto, corpo que segura a cor, faísca e estilhaço para um lado só, fumaça que toma o lugar do fogo e afina por último, marca no chão.
// Usa as partículas do motor (G.part): `nuv` sem `luz` brilha sozinha (fogo), `nuv` com `luz` é fumaça iluminada pela cena. Nenhuma arte nova, nenhum dano muda.
// Quem chama: ponte.js (tiro, dano, morte, explosão, fogo) e fisica.js (passo, chute, queda). O tiro e a explosão do parceiro passam por aqui também.
"use strict";
window.EFEITOS = (() => {
  const K = 90 / 62, G0 = 322, R = Math.random, cl = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k, rnd = (a, b) => a + (b - a) * R(), pick = (a) => a[R() * a.length | 0];
  const X = { on: true }; let fogos = [], fila = [], marcas = [], luzes = [], t = 0; const G = () => PONTE.G, pt = (o) => { G().part.push(o); return o; };
  /** quanto de cada camada cabe no aparelho */
  const q_ = () => LEVE.pc ? [1, .75, .5, .35, .25, .2][LEVE.nivel] : [.6, .55, .4, .25, .15, .1][LEVE.nivel], N = (n) => Math.max(1, Math.round(n * q_()));
  const chove = () => { const [w, f] = window.CLIMA ? CLIMA.agora() : ["clear", 0]; return f > .4 && /rain|storm|garoa/.test(w) && !(window.CLIMA && CLIMA.C && CLIMA.C.dentro > .5); };
  // cor do fogo conforme esfria: branco amarelado, laranja, vermelho, carvão
  const RAMPA = [[0, 9, 7.4, 4.2], [.12, 8, 4.4, 1.1], [.34, 6, 2.1, .3], [.56, 3, .75, .1], [.74, .7, .2, .08], [1, .16, .12, .1]];
  const rampa = (u, c) => { let i = 0; while (i < RAMPA.length - 2 && u > RAMPA[i + 1][0]) i++; const a = RAMPA[i], b = RAMPA[i + 1], k = cl((u - a[0]) / (b[0] - a[0]), 0, 1); c[0] = mix(a[1], b[1], k); c[1] = mix(a[2], b[2], k); c[2] = mix(a[3], b[3], k); };
  const depois = (s, f) => fila.push({ t: t + s, f });
  const bola = (o) => { o.c = [9, 7, 4]; o.u0 = o.vida; fogos.push(pt(o)); return o; };
  const fumaca = (x, y, z, s, c, a, vx, vy, vida, cres, freia = .8) => pt({ x, y, z, s, c, a: 0, nuv: a, vx, vy, vida, cres, freia, g: -4, luz: 1 });
  /** luz que se apaga devagar: brasa e fogo depois do clarão */
  const luz = (o) => { o.t0 = o.t; luzes.push(o); };

  // ---------- explosão ----------
  X.explode = (X0, Y0, r, chao) => {
    const e = cl(r / 130, .45, 1.5), no = Y0 - chao < 46, y = Math.max(Y0, chao + 14 * e); // e = tamanho
    // 1. miolo de fogo: bolas que estouram para fora, freiam e escurecem
    for (let i = 0; i < N(12); i++) { const a = i / N(12) * 6.28 + rnd(-.3, .3), v = rnd(60, 190) * e; bola({ x: X0 + Math.cos(a) * 6 * e, y: y + Math.abs(Math.sin(a)) * 6 * e, z: rnd(4, 24), s: rnd(17, 26) * e, a: 0, nuv: 1, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .75 + 46 * e, vida: rnd(.5, .95), cres: 34 * e, freia: 5.2, g: -30 }); }
    // 2. cogumelo que sobe com o resto do fogo
    depois(.05, () => { for (let i = 0; i < N(5); i++) bola({ x: X0 + rnd(-10, 10) * e, y: y + rnd(6, 22) * e, z: rnd(0, 14), s: rnd(15, 22) * e, a: 0, nuv: 1, vx: rnd(-22, 22), vy: rnd(90, 170) * e, vida: rnd(.7, 1.2), cres: 24 * e, freia: 1.6, g: -10 }); });
    // 3. fumaça preta que toma o lugar do fogo
    for (let k = 0; k < 4; k++) depois(.12 + k * .12, () => { const w = window.NATUREZA ? NATUREZA.vento(X0) * 26 : 0; for (let i = 0; i < N(7); i++) fumaca(X0 + rnd(-32, 32) * e, y + rnd(0, 34) * e + k * 14, rnd(-44, -8), rnd(19, 30) * e, pick([[.2, .185, .175], [.13, .125, .12], [.28, .25, .23]]), 1 - k * .06, rnd(-26, 26) + w, rnd(26, 60), rnd(1.8, 3.4), rnd(13, 22) * e, .5); });
    if (no) { // 4. anel de poeira correndo rente ao chão
      for (let i = 0; i < N(14); i++) { const d = i & 1 ? 1 : -1; fumaca(X0 + d * rnd(4, 18), chao + rnd(2, 8), rnd(-30, 20), rnd(9, 15) * e, [.4, .34, .28], .85, d * rnd(150, 380) * e, rnd(4, 26), rnd(.7, 1.4), rnd(18, 30), 3); }
      marcas.push({ x: X0, y: chao, r: 30 * e, k: R() * 4 | 0, t: 0, f: R() < .5 }); if (marcas.length > 14) marcas.shift(); }
    // 5. faísca comprida, pedaço de entulho que quica e brasa que fica no ar
    for (let i = 0; i < N(26); i++) { const a = rnd(.1, 3.04), v = rnd(150, 420) * Math.sqrt(e), vx = Math.cos(a) * v, vy = Math.sin(a) * v * .8; pt({ x: X0, y: y + 4, z: rnd(-8, 26), s: rnd(.5, 1.2), c: pick([[9, 5, 1.6], [8, 3.4, .7], [9, 7, 3]]), a: 1, vx, vy, g: 420, vida: rnd(.3, .95), ch: 1, dx: vx * .022, dy: vy * .022, risco: 1 }); }
    for (let i = 0; i < N(15); i++) pt({ x: X0 + rnd(-10, 10), y: y + 2, z: rnd(-16, 32), s: rnd(1, 2.5), c: pick([[.3, .2, .15], [.2, .19, .18], [.42, .3, .2]]), a: 1, vx: rnd(-230, 230) * e, vy: rnd(90, 330), g: 460, vida: rnd(1.4, 2.6), luz: 1, ch: 1, caps: 1, gira: rnd(-18, 18), dx: 2, dy: 1 });
    depois(.1, () => { for (let i = 0; i < N(20); i++) pt({ x: X0 + rnd(-46, 46) * e, y: y + rnd(0, 60) * e, z: rnd(-20, 40), s: rnd(.45, .85), c: [6.5, 2, .35], a: 1, vx: rnd(-26, 26), vy: rnd(20, 90), g: 14, vida: rnd(1, 2.8), brasa: R() * 9 }); });
    luz({ x: X0, y: y + 20, z: 30, r: 300 * e, c: [1, .4, .1], i: 4, t: 1.5, treme: 1 }); if (window.FISICA) FISICA.sopro(X0, y, r * 1.25, 230 * Math.sqrt(e));
  };

  // ---------- tiro ----------
  const CANO = new WeakMap(), PESO = { pistol: .7, smg: .6, rifle: 1, lmg: 1.1, shotgun: 1.7, sniper: 1.9 };
  /** (x, y) = boca do cano, a = ângulo na tela, d = lado */
  X.tiro = (p, x, y, d, a, k, chao, z0) => {
    const f = PESO[k]; if (!f) return; const c = Math.cos(a) * d, s = Math.sin(a), z = z0 + 3; let h = CANO.get(p); if (!h) CANO.set(p, h = { k: 0 }); h.k = Math.min(1.6, h.k + .13 * f); h.t = t; h.x = x - p.x * K; h.y = y - chao; h.z = z;
    for (let i = 0; i < N(4 + 7 * f); i++) { const w = rnd(-.3, .3) * (k === "shotgun" ? 1.5 : 1), v = rnd(190, 460), vx = (c * Math.cos(w) - s * Math.sin(w)) * v, vy = (s * Math.cos(w) + c * Math.sin(w)) * v; pt({ x, y, z, s: rnd(.4, .8), c: pick([[9, 6, 2], [9, 4, 1]]), a: 1, vx, vy, g: 220, vida: rnd(.05, .15 + .05 * f), dx: vx * .018, dy: vy * .018, risco: 1 }); }
    if (f > 1.4) { for (const l of [-1, 1]) for (let i = 0; i < N(4); i++) { const v = rnd(80, 190); pt({ x, y, z, s: rnd(.5, 1), c: [8, 3.6, .9], a: 1, vx: -s * l * v + c * 40, vy: c * l * d * v * .8, vida: rnd(.05, .12) }); } bola({ x: x + c * 9, y: y + s * 9, z, s: 6, a: 0, nuv: .8, vx: c * 130, vy: s * 130, vida: .13, cres: 50, freia: 6 }); }
    if (R() < .55 * f && q_() > .2) fumaca(x + c * 5, y + s * 5, z, rnd(2.5, 4) * f ** .5, [.7, .68, .66], .6, c * rnd(40, 90), s * 50 + rnd(10, 22), rnd(.4, .8), 13, 3.6);
    if (f > 1.4 && y - chao < 80) X.poeira(x + c * 26, chao, c < 0 ? -1 : 1, .8); if (window.NATUREZA) NATUREZA.tiro(x, y);
  };
  /** bala que parou na parede: lasca, pó na cor do reboco, faísca e um clarão mínimo */
  X.parede = (x, y, a) => { const c = Math.cos(a), s = -Math.sin(a), X0 = x * K, Y = (G0 - y) * K; if (Math.abs(X0 - G().cam.x) > G().cam.mh * 2.4) return; for (let i = 0; i < N(7); i++) { const w = rnd(-1, 1), v = rnd(50, 210); pt({ x: X0 - c * 2, y: Y, z: rnd(6, 16), s: rnd(.6, 1.5), c: pick([[.5, .3, .22], [.55, .5, .44], [.34, .2, .15]]), a: 1, vx: (-c * Math.cos(w) - s * Math.sin(w)) * v, vy: (-s * Math.cos(w) + Math.abs(Math.sin(w))) * v * .7 + 30, g: 420, vida: rnd(.5, 1.1), luz: 1, ch: 1, gira: rnd(-14, 14), dx: 1.4, dy: .6 }); } for (let i = 0; i < N(4); i++) { const vx = -c * rnd(60, 240), vy = rnd(-60, 160); pt({ x: X0 - c * 2, y: Y, z: 14, s: .6, c: [8, 5, 2], a: 1, vx, vy, g: 300, vida: rnd(.06, .2), dx: vx * .018, dy: vy * .018, risco: 1 }); } fumaca(X0 - c * 4, Y, 10, 5, [.68, .6, .52], .8, -c * 34, 12, rnd(.5, .9), 13, 2.6); luz({ x: X0 - c * 8, y: Y, z: 18, r: 70, c: [1, .75, .4], i: 1.6, t: .07 }); };

  // ---------- corpo ----------
  /** golpe que pegou: estalo de contato de dois quadros e, com a violência ligada, a névoa fina que segue a bala */
  X.acerto = (x, y, z, dir, forte, cabeca) => { pt({ x: x - dir * 3, y, z: z + 6, s: forte ? 3.6 : 2.3, c: [6, 4.6, 3], a: .9, vida: .035 }); if (!G().sangue) return; if (R() < (forte || cabeca ? 1 : .45) && q_() > .12) fumaca(x + dir * 6, y, z + 3, forte ? 7 : 5, [.62, .03, .03], .85, dir * rnd(50, 130), rnd(0, 26), rnd(.22, .4), 20, 4.5); if (cabeca) for (let i = 0; i < N(7); i++) { const vx = dir * rnd(60, 260), vy = rnd(-20, 170); pt({ x, y, z: z + rnd(-3, 6), s: rnd(.6, 1.4), c: [.11, .004, .005], a: 1, vx, vy, g: 380, vida: 1.2, luz: 1, ch: 1, sang: 1, dx: vx * .014, dy: vy * .014 }); } };
  X.morte = (x, y, z, dir, est) => { if (!G().sangue) return; for (let i = 0; i < N(est ? 7 : 3); i++) fumaca(x + rnd(-8, 8), y + rnd(-12, 14), z + rnd(-4, 8), rnd(8, 13), [.55, .025, .025], est ? .95 : .7, dir * rnd(10, est ? 150 : 70), rnd(-8, 34), rnd(.35, .7), 18, 3.4); };

  // ---------- chão ----------
  X.poeira = (x, y, d, f = 1) => { if (q_() < .15) return; if (chove()) { for (let i = 0; i < N(9 * f); i++) pt({ x: x + rnd(-5, 5), y: y + 1, z: rnd(-6, 14), s: rnd(.5, 1), c: [.7, .8, .95], a: .7, vx: d * rnd(10, 90) * f, vy: rnd(40, 130) * f, g: 420, vida: rnd(.2, .5), luz: 1 }); return; } for (let i = 0; i < N(4 * f + 1); i++) fumaca(x + rnd(-5, 5), y + rnd(1, 4), rnd(-6, 14), rnd(4, 7) * Math.min(1.4, f), [.62, .56, .48], .7, d * rnd(20, 90) * f, rnd(5, 20), rnd(.35, .75), 13, 3.4); };
  X.passo = (x, y, d, v) => { if (q_() < .24) return; if (chove()) { if (y < 3) for (let i = 0; i < N(4); i++) pt({ x: x + rnd(-4, 4), y: y + 1, z: rnd(-2, 12), s: rnd(.4, .8), c: [.7, .8, .95], a: .6, vx: -d * rnd(6, 50), vy: rnd(30, 90), g: 420, vida: rnd(.15, .35), luz: 1 }); return; } if (v > 130) fumaca(x - d * 5, y + 2, rnd(0, 8), rnd(3, 4.6), [.6, .54, .46], .45, -d * rnd(8, 26), rnd(4, 11), rnd(.3, .55), 9, 2.6); };
  /** fogo no chão: brasa que sobe e fumaça escura por cima. Chamado por foco, a cada quadro */
  X.queima = (x, y, w, dt) => { const q = q_(), v = window.NATUREZA ? NATUREZA.vento(x) * 16 : 0; if (R() < dt * 16 * q) pt({ x: x + rnd(-.5, .5) * w, y: y + rnd(8, 26), z: rnd(0, 22), s: rnd(.4, .8), c: [7, 2.4, .4], a: 1, vx: rnd(-14, 14) + v, vy: rnd(40, 110), g: -6, vida: rnd(.7, 1.8), brasa: R() * 9 }); if (R() < dt * 5 * q) fumaca(x + rnd(-.4, .4) * w, y + rnd(26, 40), rnd(-6, 10), rnd(9, 14), [.4, .37, .35], .7, rnd(-8, 8) + v, rnd(38, 64), rnd(1.1, 2), 12, .4); };
  X.emChamas = (b, dt) => { if (R() < dt * 9 * q_()) pt({ x: b.x + rnd(-9, 9), y: (b.y || 0) + rnd(20, 80), z: b.z + 4, s: .6, c: [7, 2.4, .4], a: 1, vx: rnd(-16, 16), vy: rnd(40, 90), g: -6, vida: rnd(.5, 1.2), brasa: R() * 9 }); if (R() < dt * 4 * q_()) fumaca(b.x + rnd(-6, 6), (b.y || 0) + 84, b.z - 2, 9, [.36, .34, .33], .65, rnd(-10, 10), 46, 1.3, 11, .4); };

  /** começo do quadro: marca no chão entra antes das pessoas. Fim: cor do fogo, brasa, luz que apaga */
  X.quadro = (PL, LZ, dt, tempo, cam, meia, gente) => {
    t = tempo; if (fila.length) fila = fila.filter((o) => { if (t < o.t && o.t - t < 5) return true; if (t >= o.t) o.f(); return false; });
    fogos = fogos.filter((p) => { const u = 1 - p.vida / p.u0; rampa(u, p.c); if (u > .86 && !p.luz) { p.luz = 1; p.c = [.24, .2, .18]; return false; } return p.vida > 0; });
    for (const p of G().part) { if (p.risco) { p.dx = p.vx * .02; p.dy = p.vy * .02; } if (p.brasa) { p.vx += Math.sin(t * 5 + p.brasa) * 60 * dt; const k = .55 + .45 * Math.sin(t * 13 + p.brasa * 3); p.a = Math.min(1, p.vida * 1.5) * k; } }
    const tex = PONTE.F.pincel.tex; for (const m of marcas) { m.t += dt; if (Math.abs(m.x - cam.x) > meia + 80) continue; const r = m.r, T = tex["poca" + m.k], fim = m.t > 40 ? cl(1 - (m.t - 40) / 8, 0, 1) : 1; if (!T) continue; const w = r * fim; PL.push({ tex: T, o: [m.x - (m.f ? -w : w), m.y + .5, -w * .55 + 4], u: [(m.f ? -2 : 2) * w, 0, 0], w: [0, 0, w * 1.1], n: [0, 1, 0], rug: .95, cor: [.13, .11, .1, 0] });
      const q = Math.exp(-m.t * 1.1); if (q > .05) { const h = r * (.35 + .35 * q); PL.push({ tex: T, o: [m.x - h, m.y + .8, -h * .5 + 4], u: [2 * h, 0, 0], w: [0, 0, h], n: [0, 1, 0], rug: 1, cor: [1, .3, .06, 1.6 * q * (.85 + .15 * Math.sin(t * 17 + m.x))] }); if (R() < dt * 5 * q_()) fumaca(m.x + rnd(-.5, .5) * r, m.y + 3, 4, 7, [.6, .56, .54], .5, rnd(-4, 4), 24, 1.6, 9, .3); } }
    marcas = marcas.filter((m) => m.t < 48);
    luzes = luzes.filter((l) => { l.t -= dt; if (l.t <= 0) return false; const u = l.t / l.t0; LZ.push({ x: l.x, y: l.y, z: l.z, r: l.r * (.6 + .4 * u), c: l.c, i: l.i * u * u * (l.treme ? .8 + .2 * Math.sin(t * 31) * Math.sin(t * 19) : 1) }); return true; });
    // cano quente depois de muito tiro: um fio de fumaça
    for (const p of gente) { const h = CANO.get(p); if (!h) continue; h.k = Math.max(0, h.k - dt * .5); if (h.k > .75 && t - h.t < .9 && R() < dt * 22 * q_()) fumaca(p.x * K + h.x, (G0 - p.y) * K + h.y, h.z, 2.4, [.8, .78, .76], .6, rnd(-4, 4), rnd(20, 34), .8, 5, .4); }
  };
  X.limpa = () => { fogos = []; fila = []; marcas = []; luzes = []; };
  return X;
})();
if (window.FXP) { const p0 = FXP.parede; FXP.parede = (x, y, a) => { p0(x, y, a); try { if (window.EFEITOS && window.PONTE && PONTE.pronto && EFEITOS.on) EFEITOS.parede(x, y, a); } catch (e) { console.warn("efeitos", e); } }; }
