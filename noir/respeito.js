// RESPEITO: depois de derrotar um chefe que era amigo, dá para apertar F ao lado dele. Ninguém obriga e nada é dado em troca.
// Ele para, acende um cigarro, traga, solta a fumaça, põe um joelho no chão e murmura para ele mesmo. Levanta com o cigarro na boca.
// O jogo volta e o cigarro continua queimando enquanto a pessoa joga. Quando chega no fim, ele tira da boca e joga fora.
// Alguns passos adiante, sem parar de andar, ele enxuga o rosto. O jogo não comenta.
"use strict";
window.RESPEITO = (() => {
  const K = 90 / 62, R = Math.random, rnd = (a, b) => a + R() * (b - a), cl = (v, a, b) => v < a ? a : v > b ? b : v;
  // ele não fala de medo com quem morreu. Fala baixo, com ele mesmo, como se fosse o irmão falando
  const FALA = {
    adega: [["MARCOS", "Tá tremendo por quê, Marcos?", "pesar"], ["MARCOS", "Se fosse o Rafa aqui, ele fazia o quê?", "pesar"], ["MARCOS", "Levantava. Então levanta.", "pesar"]],
    lava: [["MARCOS", "Olha pra frente, Marcos.", "pesar"], ["MARCOS", "Teu irmão dormia em qualquer canto. Hoje tu dorme também.", "pesar"]],
    copa: [["MARCOS", "É maresia, Marcos. É só maresia.", "pesar"], ["MARCOS", "Ele ia rir da tua cara. Depois ia ficar aqui do lado, quieto.", "pesar"]],
    lapa: [["MARCOS", "Falta pouco. Tu aguenta pouco.", "pesar"], ["MARCOS", "Depois tu pode cair. Agora não, Marcos. Agora tu precisa ser forte.", "pesar"]] };
  let r = null, c = null, boca = null, toco = null, lagrima = null; const DURA = 32; const st = document.createElement("style"); st.textContent = "#rspF{position:fixed;left:50%;bottom:19%;transform:translateX(-50%);z-index:40;color:#efe6cf;font:normal 500 15px/1 Jost,\"Century Gothic\",\"Futura\",\"Avenir Next\",\"Segoe UI\",sans-serif;font-style:normal!important;letter-spacing:.2em;opacity:0;transition:opacity .5s;pointer-events:auto;cursor:pointer;text-shadow:0 1px 6px #000}#rspF.on{opacity:.92}#rspF:not(.on){pointer-events:none}#rspF b{display:inline-block;border:1px solid #c8a867;padding:5px 9px 3px;margin-right:12px;color:#e8c987;letter-spacing:0}"; document.head.append(st);
  const el = document.createElement("div"); el.id = "rspF"; el.innerHTML = "<b>F</b>RESPEITAR O MOMENTO"; document.body.append(el);
  const som = (n, v, x) => { try { if (v == null || !CINE.som.grava(n, v, x)) CINE.som.toca(n); } catch (e) {} }, calmo = (d) => !S.zs.some((z) => z.state === "in" && Math.abs(z.x - S.player.x) < d);
  const perto = () => r && !c && S.player && r.p === S.player && r.m === S.mi && S.mode === "play" && !S.player.dead && !CINE.on && !(window.DESPEDIDA && DESPEDIDA.c) && S.player.onGround && Math.abs(S.player.x - r.x) < 78 && calmo(150);
  /** chamado quando a despedida acaba */
  function arma(k, z, l) { r = null; if (!FALA[k] || !HIST.camp() || !S.player || S.player.dead) return; r = { k, l, p: S.player, m: S.mi, x: k === "copa" ? S.player.x - l * 26 : z.x }; }
  addEventListener("keydown", (e) => { if (e.code !== "KeyF" || e.repeat || !perto()) return; e.stopImmediatePropagation(); e.preventDefault(); comeca(); }, true); el.addEventListener("pointerdown", (e) => { e.stopPropagation(); if (perto()) comeca(); });
  function comeca() { const p = S.player, l = Math.sign(p.x - r.x) || r.l; c = { k: r.k, x: r.x, l, i: 0, t: 0, f: {}, fumo: 0, brasa: 0 }; r = null; el.classList.remove("on"); p._folego = 0; CINE.trava([["", "..."]], { x: p.x, mh: 100, cena, fim: acaba }); }
  const uma = (k, t) => c.t >= t && !c.f[k] && (c.f[k] = 1), M_ = () => PONTE.maos && PONTE.maos(S.player), fumaca = (x, y, d, n, a = .2) => { for (let i = 0; i < n; i++) PONTE.G.part.push({ x: x + rnd(-1, 1), y: y + rnd(-1, 1), z: 22, s: rnd(1, 2.2), c: [.62, .62, .66], a, vx: d * rnd(6, 22), vy: rnd(5, 15), g: -5, vida: rnd(1.4, 2.8), cres: rnd(4, 8), luz: 1 }); };
  // anda até o corpo · acende (a primeira faísca falha) · traga · solta · ajoelha e murmura · põe o cigarro na boca · levanta
  const ETA = [{ n: "anda", d: 6, mh: 104 }, { n: "acende", d: 2.3, mh: 74, g: "acende" }, { n: "traga", d: 1.7, mh: 66, g: "traga" }, { n: "solta", d: 2.9, mh: 78, g: "cigarro" }, { n: "traga", d: 1.3, mh: 78, g: "traga" }, { n: "solta", d: 2, mh: 86, g: "cigarro" }, { n: "joelho", d: 1.3, mh: 74, g: "cigarro" }, { n: "fala", d: 30, mh: 66, g: "cigarro" }, { n: "traga", d: 1.2, mh: 72, g: "traga" }, { n: "levanta", d: 1.6, mh: 104, g: "chao" }];
  function cena(dt, q) {
    const p = S.player, e = ETA[c.i]; c.t += dt; p.vx = 0; if (q.pular) return true; CINE.clima.aExp = .55; CINE.clima.aSat = .5; const vai = () => { c.i++; c.t = 0; c.f = {}; }; let pronto = c.t >= e.d;
    if (e.n === "anda") { const a = c.x + c.l * ({ copa: 0, lapa: 54, lava: 76 }[c.k] == null ? 40 : { copa: 0, lapa: 54, lava: 76 }[c.k]), d = a - p.x; p.ges = null; if (Math.abs(d) < 2) { p.face = -c.l; if (c.para == null) c.para = c.t; pronto = c.t - c.para > .9; } else { const v = Math.sign(d) * Math.min(46, Math.abs(d) / Math.max(dt, .001)); p.x += v * dt; p.vx = v; p.face = Math.sign(d); } }
    else { p.face = -c.l; p.ges = { k: e.g, gente: 2 }; p.agacha = c.i >= 6 && c.i < 9 ? 1 : 0; }
    const m = M_(); if (e.n === "acende") { if (uma("a", .75)) { som("k_botao", .5, p.x); c.chama = .12; } if (uma("b", 1.3)) { som("k_botao", .7, p.x); c.chama = .75; c.fumo = 1; } if (uma("s", 1.9) && m) fumaca(m.boca[0], m.boca[1], m.d, 3, .14); }
    c.chama = Math.max(0, (c.chama || 0) - dt); c.brasa += ((e.n === "traga" && c.t > .5 ? 1 : .3) - c.brasa) * (1 - Math.exp(-dt * 5)); if (e.n === "solta" && c.t > .35 && c.t < 1.7 && m && R() < dt * 26) fumaca(m.boca[0], m.boca[1], m.d, 1); if (c.fumo && m && R() < dt * 5) fumaca(m.mao[0], m.mao[1] + 2, 0, 1, .1);
    if (e.n === "joelho" && uma("j", .25)) som("corpo", .35, p.x); if (e.n === "fala") { if (uma("f", 0)) q.fala(FALA[c.k]); pronto = !c.quieto && q.segue(dt); if (pronto) { q.cala(); } }
    c.mh = c.mh == null ? 104 : c.mh + (e.mh - c.mh) * (1 - Math.exp(-dt * 1.3)); q.cx(cl(p.x - c.l * 14, 70, M().w - 70), c.mh, 1); if (pronto) { vai(); if (c.i >= ETA.length) return true; } return false;
  }
  function acaba() { const p = S.player; if (p) { p.ges = null; p.agacha = 0; p.vx = 0; boca = { p, m: S.mi, t: 0, g: 0, b: .3, s: 3 }; } c = null; }
  /** a cada passo: mostra o F, e a lágrima alguns passos adiante */
  function passo(dt) {
    const v = !!perto(); if (v !== el.classList.contains("on")) el.classList.toggle("on", v); const p = S.player; if (r && (r.p !== p || r.m !== S.mi)) r = null; if (boca) queima(dt); if (!lagrima || CINE.on) return; const L = lagrima; if (L.p !== p || L.m !== S.mi || p.dead) { lagrima = null; return; }
    if (!L.on) { if (Math.abs(p.x - L.x) > 85 && p.onGround && calmo(170) && !(p.fireT > 0) && !(p.relT > 0)) { L.on = 1; L.t = 0; } return; }
    L.t += dt; if (L.t > 2 || p.fireT > 0 || p.hurtT > 0 || !p.onGround) { if (p.ges && p.ges.gente === 2) p.ges = null; lagrima = null; return; } p.ges = { k: "enxuga", gente: 2, anda: 1 };
  }
  /** o cigarro na boca com a pessoa no controle: encurta, solta fumaça e, no fim, ele tira e joga fora. No meio de uma briga ele espera; se não der, cospe */
  function queima(dt) {
    const B = boca, p = S.player; if (B.p !== p || B.m !== S.mi || !p || p.dead) { if (p && p.ges && p.ges.gente === 2) p.ges = null; boca = null; return; } if (CINE.on || S.mode !== "play") return; B.t += dt; B.s -= dt; const m = M_(); if (!m) return;
    B.b += ((B.s < .7 && B.s > 0 ? 1 : .3) - B.b) * (1 - Math.exp(-dt * 6)); if (B.s < -.5) { fumaca(m.boca[0], m.boca[1], m.d, 5, .17); B.s = rnd(3.4, 5.6); }
    if (!B.g && R() < dt * 7) fumaca(m.boca[0] + m.d * (1.5 + resta()), m.boca[1] + 1, 0, 1, .12); if (B.t < DURA) return;
    const briga = p.fireT > 0 || p.relT > 0 || p.hurtT > 0 || !p.onGround || p.dodgeT > 0 || !calmo(110) || p.ges && p.ges.gente !== 2; if (!B.g && briga && B.t < DURA + 14) return;
    if (briga) return lanca(m.boca, m.d, 40); B.g += dt; p.ges = { k: B.g < .5 ? "traga" : "cigarro", gente: 2, anda: 1 }; if (B.g > .95) { p.ges = null; lanca(m.mao, m.d, 95); }
  }
  const resta = () => 1.6 + 4.6 * Math.max(0, 1 - (boca ? boca.t : 0) / DURA);
  function lanca(o, d, v) { const p = S.player; toco = { x: o[0], y: o[1], vx: d * v, vy: 62, a: 0, t: 0, m: S.mi }; boca = null; lagrima = { p, m: S.mi, x: p.x, t: 0, on: 0 }; }
  function voa(T, dt) { T.t += dt; if (T.y > .6 || T.vy > 0) { T.vy -= 260 * dt; T.x += T.vx * dt; T.y += T.vy * dt; T.a += 14 * dt; if (T.y <= .6) { T.y = .6; T.a = 0; if (T.vy < -40) for (let i = 0; i < 7; i++) PONTE.G.part.push({ x: T.x, y: 1.5, z: 24, s: rnd(.5, .9), c: [5, 2, .5], a: 1, vx: rnd(-36, 36), vy: rnd(14, 52), g: 170, vida: rnd(.2, .5) }); T.vy = T.vy < -40 ? -T.vy * .25 : 0; T.vx *= .4; } } }
  function desenha(PL, LZ, dt, tempo) {
    const T = PONTE.G.tex, vara = (x, y, w, h, z, cor) => PL.push({ tex: T.t_cimento, o: [x, y, z], u: [w, 0, 0], w: [0, h, 0], n: [0, 0, 1], uv: [0, 0, .02, .02], cheio: 1, cor, rug: 1 }), ponta = (x, y, z, k) => PL.push({ tex: T.t_cimento, o: [x - .7, y - .1, z + 1], u: [1.4, 0, 0], w: [0, 1.5, 0], n: [0, 0, 1], uv: [0, 0, .02, .02], cheio: 1, cor: [.8 + .9 * k, .26 + .4 * k, .05, 1], rug: 1 });
    if (toco) { if (toco.m !== S.mi || toco.t > 12) toco = null; else { voa(toco, dt); const x = toco.x, y = toco.y, h = Math.abs(Math.sin(toco.a)) > .7; vara(x - (h ? .6 : 1.4), y - .5, h ? 1.3 : 2.8, h ? 2.8 : 1.3, 24, [.8, .74, .6, 0]); ponta(x + (h ? 0 : 1.6), y, 24, .5 * Math.max(0, 1 - toco.t / 10)); if (R() < dt * 3 * (1 - toco.t / 12)) fumaca(x, y + 1, 0, 1, .07); } }
    if (boca && !c && boca.p === S.player) { const m = M_(); if (m) { const o = boca.g > .5 ? m.mao : m.boca, d = m.d, n = resta(); vara(d > 0 ? o[0] : o[0] - n, o[1] - .6, n, 1.3, 23, [.95, .92, .86, 0]); ponta(o[0] + d * (n + .4), o[1], 23, boca.b); LZ.push({ x: o[0] + d * 7, y: o[1], z: 36, r: 26, c: [1, .45, .16], i: .5 * boca.b, limpo: 1 }); } }
    if (!c) return; const m = M_(); if (!m) return; const p = S.player; LZ.push({ x: p.x * K - c.l * 34, y: 92, z: 56, r: 170, c: [.62, .74, 1], i: 1.5, limpo: 1 }, { x: c.x * K, y: 80, z: 40, r: 150, c: [1, .7, .4], i: 1.3, limpo: 1 });
    if (c.fumo || ETA[c.i].n === "acende" && c.t > .4) { const na = ETA[c.i].g !== "cigarro" && ETA[c.i].g !== "pega", o = na ? m.boca : m.mao, d = m.d, x = o[0], y = o[1]; vara(d > 0 ? x : x - 6, y - .6, 6, 1.3, 23, [.95, .92, .86, 0]); if (c.fumo) ponta(x + d * 6.4, y, 23, c.brasa); }
    if (c.chama > 0) { const x = m.boca[0] + m.d * 7, y = m.boca[1] - 2; PL.push({ tex: T.bulbo, o: [x - 1.5, y - 1, 25], u: [3, 0, 0], w: [0, 5, 0], n: [0, 0, 1], uv: [0, 0, 1, 1], cor: [1.6, .85, .25, 1], rug: 1 }); LZ.push({ x, y, z: 40, r: 60, c: [1, .62, .28], i: .9 + Math.sin(tempo * 40) * .12, limpo: 1 }); }
  }
  return { arma, passo, desenha, comeca, perto, get r() { return r; }, get c() { return c; }, get lagrima() { return lagrima; }, get boca() { return boca; }, get toco() { return toco; }, ETA };
})();
