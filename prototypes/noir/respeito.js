// RESPEITO: depois de derrotar um chefe que era amigo, dá para apertar F ao lado dele. Ninguém obriga e nada é dado em troca.
// Ele para, acende um cigarro, traga, solta a fumaça, põe um joelho no chão e pede desculpa. Deixa o cigarro aceso ali, levanta e segue.
// Alguns passos adiante, sem parar de andar, ele enxuga o rosto. O jogo não comenta.
"use strict";
window.RESPEITO = (() => {
  const K = 90 / 62, R = Math.random, rnd = (a, b) => a + R() * (b - a), cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const FALA = {
    adega: [["MARCOS", "Desculpa, seu Ademir.", "pesar"], ["MARCOS", "Eu tô com medo. Não conta pra ninguém.", "pesar"], ["MARCOS", "O portão eu conserto. Vai ficar torto.", "pesar"]],
    lava: [["MARCOS", "Desculpa, seu Moacir. A gente demorou.", "pesar"], ["MARCOS", "Eu não durmo desde o seu Ademir. O Juninho perguntou. Eu falei que era a cama.", "pesar"]],
    copa: [["MARCOS", "Desculpa, Cláudio. Eu fiquei na areia.", "pesar"], ["MARCOS", "O Juninho perguntou se eu tava chorando. Eu falei que era maresia.", "pesar"], ["MARCOS", "Não era.", "pesar"]],
    lapa: [["MARCOS", "Desculpa, seu Nilton.", "pesar"], ["MARCOS", "O senhor é o quarto. Eu falo pra eles que parei de contar.", "pesar"], ["MARCOS", "Eu só queria ir pra casa.", "pesar"]] };
  let r = null, c = null, cinza = null, lagrima = null; const st = document.createElement("style"); st.textContent = "#rspF{position:fixed;left:50%;bottom:19%;transform:translateX(-50%);z-index:40;color:#efe6cf;font:normal 500 15px/1 \"Century Gothic\",\"Futura\",\"Avenir Next\",\"Segoe UI\",sans-serif;font-style:normal!important;letter-spacing:.2em;opacity:0;transition:opacity .5s;pointer-events:auto;cursor:pointer;text-shadow:0 1px 6px #000}#rspF.on{opacity:.92}#rspF:not(.on){pointer-events:none}#rspF b{display:inline-block;border:1px solid #c8a867;padding:5px 9px 3px;margin-right:12px;color:#e8c987;letter-spacing:0}"; document.head.append(st);
  const el = document.createElement("div"); el.id = "rspF"; el.innerHTML = "<b>F</b>RESPEITAR O MOMENTO"; document.body.append(el);
  const som = (n, v, x) => { try { if (v == null || !CINE.som.grava(n, v, x)) CINE.som.toca(n); } catch (e) {} }, calmo = (d) => !S.zs.some((z) => z.state === "in" && Math.abs(z.x - S.player.x) < d);
  const perto = () => r && !c && S.player && r.p === S.player && r.m === S.mi && S.mode === "play" && !S.player.dead && !CINE.on && !(window.DESPEDIDA && DESPEDIDA.c) && S.player.onGround && Math.abs(S.player.x - r.x) < 78 && calmo(150);
  /** chamado quando a despedida acaba */
  function arma(k, z, l) { r = null; if (!FALA[k] || !HIST.camp() || !S.player || S.player.dead) return; r = { k, l, p: S.player, m: S.mi, x: k === "copa" ? S.player.x - l * 26 : z.x }; }
  addEventListener("keydown", (e) => { if (e.code !== "KeyF" || e.repeat || !perto()) return; e.stopImmediatePropagation(); e.preventDefault(); comeca(); }, true); el.addEventListener("pointerdown", (e) => { e.stopPropagation(); if (perto()) comeca(); });
  function comeca() { const p = S.player, l = Math.sign(p.x - r.x) || r.l; c = { k: r.k, x: r.x, l, i: 0, t: 0, f: {}, fumo: 0, brasa: 0 }; r = null; el.classList.remove("on"); p._folego = 0; CINE.trava([["", "..."]], { x: p.x, mh: 100, cena, fim: acaba }); }
  const uma = (k, t) => c.t >= t && !c.f[k] && (c.f[k] = 1), M_ = () => PONTE.maos && PONTE.maos(S.player), fumaca = (x, y, d, n, a = .2) => { for (let i = 0; i < n; i++) PONTE.G.part.push({ x: x + rnd(-1, 1), y: y + rnd(-1, 1), z: 22, s: rnd(1, 2.2), c: [.62, .62, .66], a, vx: d * rnd(6, 22), vy: rnd(5, 15), g: -5, vida: rnd(1.4, 2.8), cres: rnd(4, 8), luz: 1 }); };
  // anda até o corpo · acende (a primeira faísca falha) · traga · solta · ajoelha e fala · deixa o cigarro · levanta
  const ETA = [{ n: "anda", d: 6, mh: 104 }, { n: "acende", d: 2.3, mh: 74, g: "acende" }, { n: "traga", d: 1.7, mh: 66, g: "traga" }, { n: "solta", d: 2.9, mh: 78, g: "cigarro" }, { n: "traga", d: 1.3, mh: 78, g: "traga" }, { n: "solta", d: 2, mh: 86, g: "cigarro" }, { n: "joelho", d: 1.3, mh: 74, g: "cigarro" }, { n: "fala", d: 30, mh: 66, g: "cigarro" }, { n: "deixa", d: 1.7, mh: 72, g: "pega" }, { n: "levanta", d: 1.7, mh: 104, g: "chao" }];
  function cena(dt, q) {
    const p = S.player, e = ETA[c.i]; c.t += dt; p.vx = 0; if (q.pular) return true; CINE.clima.aExp = .55; CINE.clima.aSat = .5; const vai = () => { c.i++; c.t = 0; c.f = {}; }; let pronto = c.t >= e.d;
    if (e.n === "anda") { const a = c.x + c.l * ({ copa: 0, lapa: 54, lava: 76 }[c.k] == null ? 40 : { copa: 0, lapa: 54, lava: 76 }[c.k]), d = a - p.x; p.ges = null; if (Math.abs(d) < 2) { p.face = -c.l; if (c.para == null) c.para = c.t; pronto = c.t - c.para > .9; } else { const v = Math.sign(d) * Math.min(46, Math.abs(d) / Math.max(dt, .001)); p.x += v * dt; p.vx = v; p.face = Math.sign(d); } }
    else { p.face = -c.l; p.ges = { k: e.g, gente: 2 }; p.agacha = c.i >= 6 && c.i < 9 ? 1 : 0; }
    const m = M_(); if (e.n === "acende") { if (uma("a", .75)) { som("k_botao", .5, p.x); c.chama = .12; } if (uma("b", 1.3)) { som("k_botao", .7, p.x); c.chama = .75; c.fumo = 1; } if (uma("s", 1.9) && m) fumaca(m.boca[0], m.boca[1], m.d, 3, .14); }
    c.chama = Math.max(0, (c.chama || 0) - dt); c.brasa += ((e.n === "traga" && c.t > .5 ? 1 : .3) - c.brasa) * (1 - Math.exp(-dt * 5)); if (e.n === "solta" && c.t > .35 && c.t < 1.7 && m && R() < dt * 26) fumaca(m.boca[0], m.boca[1], m.d, 1); if (c.fumo && m && R() < dt * 5) fumaca(m.mao[0], m.mao[1] + 2, 0, 1, .1);
    if (e.n === "joelho" && uma("j", .25)) som("corpo", .35, p.x); if (e.n === "fala") { if (uma("f", 0)) q.fala(FALA[c.k]); pronto = !c.quieto && q.segue(dt); if (pronto) { q.cala(); } }
    if (e.n === "deixa" && uma("d", 1)) { c.fumo = 0; cinza = { x: p.x - c.l * 13, p, m: S.mi, t: 0 }; }
    c.mh = c.mh == null ? 104 : c.mh + (e.mh - c.mh) * (1 - Math.exp(-dt * 1.3)); q.cx(cl(p.x - c.l * 14, 70, M().w - 70), c.mh, 1); if (pronto) { vai(); if (c.i >= ETA.length) return true; } return false;
  }
  function acaba() { const p = S.player; if (p) { p.ges = null; p.agacha = 0; p.vx = 0; lagrima = { p, m: S.mi, x: p.x, t: 0, on: 0 }; } c = null; }
  /** a cada passo: mostra o F, e a lágrima alguns passos adiante */
  function passo(dt) {
    const v = !!perto(); if (v !== el.classList.contains("on")) el.classList.toggle("on", v); const p = S.player; if (r && (r.p !== p || r.m !== S.mi)) r = null; if (cinza && (cinza.p !== p || cinza.m !== S.mi)) cinza = null; if (!lagrima || CINE.on) return; const L = lagrima; if (L.p !== p || L.m !== S.mi || p.dead) { lagrima = null; return; }
    if (!L.on) { if (Math.abs(p.x - L.x) > 85 && p.onGround && calmo(170) && !(p.fireT > 0) && !(p.relT > 0)) { L.on = 1; L.t = 0; } return; }
    L.t += dt; if (L.t > 2 || p.fireT > 0 || p.hurtT > 0 || !p.onGround) { if (p.ges && p.ges.gente === 2) p.ges = null; lagrima = null; return; } p.ges = { k: "enxuga", gente: 2, anda: 1 };
  }
  function desenha(PL, LZ, dt, tempo) {
    const T = PONTE.G.tex, vara = (x, y, w, h, z, cor) => PL.push({ tex: T.t_cimento, o: [x, y, z], u: [w, 0, 0], w: [0, h, 0], n: [0, 0, 1], uv: [0, 0, .02, .02], cheio: 1, cor, rug: 1 }), ponta = (x, y, z, k) => PL.push({ tex: T.t_cimento, o: [x - .7, y - .1, z + 1], u: [1.4, 0, 0], w: [0, 1.5, 0], n: [0, 0, 1], uv: [0, 0, .02, .02], cheio: 1, cor: [.8 + .9 * k, .26 + .4 * k, .05, 1], rug: 1 });
    if (cinza) { if (cinza.t < 40) { cinza.t += dt; const x = cinza.x * K, b = .35 + .2 * Math.sin(tempo * 2); vara(x - .7, .4, 1.4, 6, 24, [.95, .92, .86, 0]); ponta(x, 7, 24, b * (1 - cinza.t / 40)); if (R() < dt * 5) fumaca(x, 8, 0, 1, .1); } }
    if (!c) return; const m = M_(); if (!m) return; const p = S.player; LZ.push({ x: p.x * K - c.l * 34, y: 92, z: 56, r: 170, c: [.62, .74, 1], i: 1.5, limpo: 1 }, { x: c.x * K, y: 80, z: 40, r: 150, c: [1, .7, .4], i: 1.3, limpo: 1 });
    if (c.fumo || ETA[c.i].n === "acende" && c.t > .4) { const na = ETA[c.i].g !== "cigarro" && ETA[c.i].g !== "pega", o = na ? m.boca : m.mao, d = m.d, x = o[0], y = o[1]; vara(d > 0 ? x : x - 6, y - .6, 6, 1.3, 23, [.95, .92, .86, 0]); if (c.fumo) ponta(x + d * 6.4, y, 23, c.brasa); }
    if (c.chama > 0) { const x = m.boca[0] + m.d * 7, y = m.boca[1] - 2; PL.push({ tex: T.bulbo, o: [x - 1.5, y - 1, 25], u: [3, 0, 0], w: [0, 5, 0], n: [0, 0, 1], uv: [0, 0, 1, 1], cor: [1.6, .85, .25, 1], rug: 1 }); LZ.push({ x, y, z: 40, r: 60, c: [1, .62, .28], i: .9 + Math.sin(tempo * 40) * .12, limpo: 1 }); }
  }
  return { arma, passo, desenha, comeca, perto, get r() { return r; }, get c() { return c; }, get lagrima() { return lagrima; }, ETA };
})();
