// SEU ADEMIR: o faz-tudo que prometeu consertar o portão "amanhã". A maquita nunca desliga. Corta uma placa de rua do cenário e bate
// com ela até arremessar. Quem atira nele enquanto ele corta faz a maquita engasgar: é a hora dele abrir a guarda.
"use strict";
window.ADEMIR = (() => {
  const K = 90 / 62, CH = 322, R = Math.random, rnd = (a, b) => a + R() * (b - a), cl = (v, a, b) => v < a ? a : v > b ? b : v; let P = [], V = null, DS = [], num = 0;
  const diz = (q, t) => { try { HIST.X.diz(q, t, 1); } catch (e) {} }, som = (n, v = .8, x) => { try { CINE.som.grava(n, v, x); } catch (e) {} };
  const pt = (o) => PONTE.G.part.push(o);
  /** faísca de esmeril: sai em leque, longa e fina, quica e morre laranja */
  function faisca(x, y, n, dir, f = 1) { for (let i = 0; i < n; i++) { const a = rnd(-.25, 1.15), v = rnd(130, 420) * f; pt({ x: x * K + rnd(-2, 2), y: y + rnd(-2, 2), z: rnd(8, 30), s: rnd(.5, 1.2), c: i % 4 ? [9, 4.6, 1.1] : [12, 9, 4], a: 1, vx: dir * Math.cos(a) * v, vy: Math.sin(a) * v, g: 520, vida: rnd(.18, .7), luz: 0, dx: dir * Math.cos(a) * 5, dy: Math.sin(a) * 5 }); } }
  const arte = (n, w, h, f) => ATOR.obj(n, w, h, f), T = { placa: () => arte("placa-rua", 40, 112, (r) => { r(18, 20, 4, 92, "#7b8086"); r(6, 0, 28, 28, "#c9a21c"); }), toco: () => arte("placa-rua-toco", 24, 20, (r) => { r(10, 2, 4, 18, "#7b8086"); }), solta: () => arte("placa-rua-solta", 100, 34, (r) => { r(20, 15, 80, 4, "#7b8086"); r(0, 3, 28, 28, "#c9a21c"); }), disco: () => arte("disco-corte", 22, 22, (r) => { r(2, 2, 18, 18, "#b9c0c6"); }) };
  /** placas de rua ao longo do mapa. Nenhuma aparece na frente de quem joga */
  function arma(v) {
    V = v; P = []; DS = []; const m = M(), [a, b] = V.z._lim || m.inner, W = b - a, N = cl(Math.round(W / 300), V.z._lim ? 4 : 5, 10), c = S.cam.x + VW / 2, lim = V.z._lim || [a, b], cheio = [].concat(m.buys || [], m.perks || [], m.perksFull || [], m.stallSpots || [], m.box ? [m.box] : [], m.mesa ? [m.mesa] : [], (m.doors || []).map((d) => ({ x: d.x, y: d.y }))).filter((o) => o && Math.abs(o.y - CH) < 50);
    for (let i = 0; i < N; i++) { const x0 = a + W * (i + .5) / N; for (let k = 0; k < 40; k++) { const x = x0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 14; if (x < a + 30 || x > b - 30 || Math.abs(x - c) < VW / 2 + 16 || cheio.some((o) => Math.abs(o.x - x) < 44) || P.some((o) => Math.abs(o.x - x) < 90)) continue; P.push({ x, st: "pe", t: 0 }); break; } }
  }
  const muda = (s) => { V.st = s; V.t0 = 0; V.n = 0; V.fx = 0; }, frente = (q, r) => { const p = S.player, d = (p.x - q.x) * q.face; return d > -12 && d < r && Math.abs(p.y - q.y) < 50 && !(p.dodgeT > 0); };
  const noChao = () => S.player.y > CH - 14, perto = (q) => { const m = V.z._lim || M().inner; let b = null, d = 330; for (const o of P) if (o.st === "pe" && o.x > m[0] + 10 && o.x < m[1] - 10) { const e = Math.abs(o.x - q.x), porta = (M().doors || []).some((w) => !S.opened[w.id] && w.x > Math.min(o.x, q.x) && w.x < Math.max(o.x, q.x)); if (e < d && !porta) { d = e; b = o; } } return b; };
  /** onde está o disco da maquita na pose de agora: [x, altura] */
  const disco = (q) => { const f = q.face; return q.ex && q.ex.pose === 12 ? [q.x + f * 25, 5] : q.agach > .42 ? [q.x + f * 36, 20] : q.anim === "Attack" ? [q.x + f * (V.st === "corta3" && V.fx ? 46 : -6), V.fx ? 66 : 104] : [q.x + f * 26, 50]; };
  function z(q, dt) {
    const p = S.player, m = { inner: q._lim || M().inner }, dx = p.x - q.x, ad = Math.abs(dx), lado = Math.sign(dx) || 1, bt = V.modo === "bt", raiva = q.hp < q.maxHp * .5, e = q.ex || (q.ex = { st: "", t: 0 }); V.t0 = (V.t0 || 0) + dt; q.vx = 0; q.agach = 0; q.anim = "Idle"; e.pose = null; q.figT = bt ? "ademirbt" : "ademirmq"; CHEFEON.meu(() => discos(dt));
    const anda = (v) => { const x = q.x; q.x = cl(q.x + v * dt, m.inner[0] + 16, m.inner[1] - 16); q.anim = Math.abs(v) > 110 ? "Run" : v ? "Walk" : "Idle"; return Math.abs(q.x - x) < Math.abs(v * dt) * .4; }, t = V.t0, cansa = (s) => { muda("cansa"); V.tq = s; }; V.cd -= dt; V.corta = (V.corta == null ? 3 : V.corta) - dt;
    if (!bt) { V.ron = (V.ron || 0) - dt; if (V.ron <= 0) { V.ron = V.st === "anda" ? 1.5 : .8; som("serra", V.st === "anda" ? .18 : .6, q.x); } if (V.st === "anda" && R() < dt * 9) { const d = disco(q); faisca(d[0], d[1], 2, q.face, .5); } }
    if (V.st === "anda") {
      q.face = lado; if (!bt && V.corta <= 0) { const o = perto(q); if (o) { V.alvo = o; muda("busca"); return fim(q, dt); } V.corta = 4; }
      if (bt) { if (V.golpes <= 0 && ad > 70) muda("lanca"); else if (ad < 82 && V.cd <= 0) muda(R() < .55 ? "varre" : "esmaga"); else if (ad > 62) anda(lado * (raiva ? 92 : 72)); }
      else if (ad < 54 && V.cd <= 0) muda("corta3"); else if (V.cd <= 0 && ad > 110 && ad < 380) muda(R() < .55 ? "risca" : "disco"); else if (ad > 40) anda(lado * (raiva ? 96 : 70));
    }
    else if (V.st === "corta3") { // três cortes: cada um avisa com a maquita para trás
      const c = raiva ? .5 : .62, k = Math.floor(t / c), u = t % c; q.anim = "Attack"; if (k >= 3) { V.cd = rnd(1, 1.8); V.st = "anda"; } else { V.fx = u > c * .55 ? 1 : 0; e.pose = V.fx ? 9 : 8; if (!V.fx) q.face = lado; else { faisca(q.x + q.face * 46, 66, 3, -q.face, .8); if (V.n <= k) { V.n = k + 1; q.x = cl(q.x + q.face * 12, m.inner[0] + 16, m.inner[1] - 16); som("serra", 1, q.x); if (frente(q, 62)) { hurtPlayer(14, q.face * 150); faisca(p.x, 50, 20, -q.face); S.cam.shake = 6; } } } }
    }
    else if (V.st === "risca") { // encosta o disco no chão e corre: a trilha de faísca vem na frente
      if (t < .7) { q.face = lado; q.agach = .6; faisca(q.x + q.face * 34, 6, 4, -q.face, .8); if (!V.n) { V.n = 1; som("serra", 1, q.x); } } else if (t < 1.75) { e.pose = 12; const x = q.x + q.face * 25, bateu = anda(q.face * (raiva ? 390 : 340)); faisca(x, 4, 9, -q.face, 1.2); S.cam.shake = Math.max(S.cam.shake, 2.4); if (V.n < 2 && frente(q, 34)) { V.n = 2; hurtPlayer(24, q.face * 380); faisca(p.x, 46, 34, -q.face); } if (bateu) { faisca(x, 50, 60, -q.face); S.cam.shake = 12; som("impacto", 1, q.x); cansa(2.3); } } else { if (raiva) GOLPES.onda(q.x + q.face * 30, q.face, 12, 330, 210, null, { brasa: 1, dono: q }); cansa(1.5); if (!V.dica) { V.dica = 1; diz("DUDA", "A maquita engasgou! Agora, Marcos!"); } }
    }
    else if (V.st === "disco") { // o disco solta da maquita, cai girando no chão, pega embalo e corre rente: só escapa quem pula
      const n = raiva ? 2 : 1; q.face = lado; e.pose = t < .55 ? 8 : 9; q.anim = "Attack"; if (t < .55) faisca(q.x - q.face * 6, 104, 3, -q.face, .7);
      if (V.n < n && t > .55 + V.n * .75) { V.n++; DS.push({ i: ++num, x: q.x + q.face * 40, y: 56, vx: q.face * 70, vy: 30, l: q.face, a: 0, t: 0, ch: 0, v: 0, volta: raiva ? 1 : 0 }); som("impacto", .5, q.x); som("serra", 1, q.x); if (!V.d3) { V.d3 = 1; diz("DUDA", "O disco soltou! Pula, Marcos!"); } }
      if (t > .55 + n * .75) { V.st = "anda"; V.cd = rnd(1.2, 2.2); } }
    else if (V.st === "busca") { const o = V.alvo, d = o.x - q.x, f = Math.sign(d) || 1; if (o.st !== "pe" || t > 5) { V.st = "anda"; V.corta = 3; } else if (Math.abs(d) > 38) { q.face = f; anda(f * 150); } else { q.face = f; muda("serra"); V.dor = 0; if (!V.d2) { V.d2 = 1; diz("JUNINHO", "Ele tá cortando a placa! Atira nele antes que ele arranque!"); } } }
    else if (V.st === "serra") { // cortando a placa: dá para interromper
      const o = V.alvo; q.agach = .7; o.t = t; faisca(o.x - q.face * 3, 20, 13, -q.face, 1.1); faisca(o.x, 20, 3, q.face, .7); S.cam.shake = Math.max(S.cam.shake, 1.2); if (V.dor > q.maxHp * .045) { faisca(o.x, 20, 40, -q.face); som("impacto", .8, q.x); V.corta = 5; o.t = 0; cansa(2.6); diz("DUDA", "Travou o disco! Ele tá aberto!"); } else if (t > 1.7) { o.st = "toco"; V.modo = "bt"; V.golpes = raiva ? 6 : 4; muda("ergue"); som("porrada", .8, q.x); faisca(o.x, 20, 50, -q.face, 1.2); S.cam.shake = 7; }
    }
    else if (V.st === "ergue") { e.pose = t < .35 ? 10 : 8; if (t > .7) { V.st = "anda"; V.cd = .2; } }
    else if (V.st === "varre") { const a = raiva ? .5 : .64; q.anim = "Attack"; if (t < a) { q.face = lado; e.pose = 8; } else { e.pose = 9; if (!V.n) { V.n = 1; V.golpes--; som("arrasta", .7, q.x); try { SFX.whoosh(true); } catch (x) {} q.x = cl(q.x + q.face * 14, m.inner[0] + 16, m.inner[1] - 16); if (frente(q, 98) && !p.duck) { hurtPlayer(22, q.face * 420); som("porrada", 1, p.x); S.cam.shake = 9; } } if (t > a + .5) { V.st = "anda"; V.cd = rnd(.5, 1.1); } } }
    else if (V.st === "esmaga") { const a = raiva ? .6 : .75; q.anim = "Attack"; if (t < a) { q.face = lado; e.pose = 11; } else { e.pose = 10; if (!V.n) { V.n = 1; V.golpes--; const x = q.x + q.face * 74; som("porrada", 1, x); som("impacto", .9, x); S.cam.shake = 11; faisca(x, 5, 30, q.face, .8); GOLPES.poeira(x, 18); if (frente(q, 98)) hurtPlayer(26, q.face * 200); GOLPES.onda(x, q.face, 13, 280, 200, null, { dono: q }); } if (t > a + .75) { V.st = "anda"; V.cd = rnd(.6, 1.2); } } }
    else if (V.st === "lanca") { q.anim = "Attack"; if (t < .6) { q.face = lado; e.pose = 8; } else { e.pose = 12; if (!V.n) { V.n = 1; GOLPES.joga("placa", q.x + q.face * 40, CH - 46, q.face * 470, -30, 24, { dono: q, kb: 420 }); som("arrasta", 1, q.x); } if (t > 1) { V.modo = "mq"; V.corta = rnd(6, 9); V.cd = .8; V.st = "anda"; som("serra", 1, q.x); } } }
    else if (V.st === "cansa") { q.agach = .55 + .15 * Math.sin(t * 6); if (!bt && R() < dt * 5) { const d = disco(q); fumo(d[0], d[1]); } if (t > V.tq) { V.st = "anda"; V.cd = .5; } }
    else V.st = "anda"; return fim(q, dt);
  }
  /** discos soltos: caem, quicam, patinam no lugar cuspindo faísca e disparam */
  function discos(dt) {
    const p = S.player, m = V && V.z._lim || M().inner; for (const o of DS) { o.t += dt; if (o.ch < 1) { o.vy -= 620 * dt; o.y += o.vy * dt; o.x += o.vx * dt; o.a -= o.l * 22 * dt; if (o.y <= 10) { o.y = 10; if (o.vy < -90) { o.vy *= -.35; faisca(o.x, 4, 14, -o.l, .8); som("impacto", .4, o.x); } else { o.ch = 1; o.t = 0; som("serra", 1, o.x); } } continue; }
      o.a -= o.l * 46 * dt; if (o.t < .32) { faisca(o.x, 3, 7, -o.l, 1); continue; } o.v = Math.min(520, o.v + 1500 * dt); o.x += o.l * o.v * dt; faisca(o.x, 3, 4, -o.l, 1); if ((o.s = (o.s || 0) - dt) < 0) { o.s = .35; som("serra", .7, o.x); }
      if (!o.bateu && Math.abs(p.x - o.x) < 15 && p.y > CH - 18 && !(p.dodgeT > 0) && !p.dead) { o.bateu = 1; hurtPlayer(20, o.l * 220); faisca(p.x, 14, 24, -o.l); S.cam.shake = 7; }
      const porta = (M().doors || []).some((w) => !S.opened[w.id] && Math.abs(w.y - CH) < 60 && Math.abs(w.x - o.x) < 12); if (o.x < m[0] + 8 || o.x > m[1] - 8 || porta) { faisca(o.x, 10, 40, -o.l, 1); som("impacto", .8, o.x); if (o.volta-- > 0) { o.l = -o.l; o.x += o.l * 16; o.v = 200; o.bateu = 0; } else o.fim = 1; } if (o.t > 4) o.fim = 1; } DS = DS.filter((o) => !o.fim);
  }
  const fumo = (x, y) => pt({ x: x * K, y, z: 12, s: 2, c: [.3, .3, .31], a: .5, vx: rnd(-8, 8), vy: rnd(14, 30), vida: 1.1, cres: 5, luz: 1 }), fim = (q, dt) => { phys(q, dt); return true; };
  function dano(q, d) { if (V.st === "serra") V.dor = (V.dor || 0) + d; return V.st === "cansa" ? d * 1.6 : d * .85; }
  function desenha(PL, LZ, dt, tempo) {
    if (!V) return; const c = (S.cam.x + VW / 2); for (const o of P) { if (Math.abs(o.x - c) > VW) continue; const pe = o.st === "pe", t = pe ? T.placa() : T.toco(); if (!t) continue; const s = V.st === "serra" && V.alvo === o ? Math.sin(tempo * 90) * .02 : 0; PL.push(ATOR.quad(t, o.x * K, 0, 1, s, { ax: .5, ay: 0, cor: [1.05, 1.05, 1.05, 0], rug: .4 })); if (!pe) { o.q = (o.q || 0) + dt; if (o.q < 5) LZ.push({ x: o.x * K, y: 24, z: 18, r: 46, c: [1, .42, .1], i: 1.6 * (1 - o.q / 5) }); } }
    for (const o of DS) { const t = T.disco(); if (t) PL.push(ATOR.quad(t, o.x * K, o.y, 10, o.a, { ax: .5, ay: .5, cor: [1.5, 1.4, 1.25, .1], rug: .3 })); LZ.push({ x: o.x * K, y: o.y + 4, z: 30, r: 130, c: [1, .6, .22], i: 2.4 + R() * 1.6 }); }
    const q = V.z; if (q.state === "dead" || V.modo === "bt" || q.alto > 2) return; const d = disco(q), forte = /serra|risca|corta3/.test(V.st) ? 1 : .25; LZ.push({ x: d[0] * K, y: d[1] + 4, z: 34, r: 60 + 130 * forte, c: [1, .62, .24], i: (.5 + 3.4 * forte) * (.6 + R() * .4) });
  }
  return { arma, z, dano, limpa: () => { DS = []; }, get DS() { return DS; }, discos, /** convidado: placas, discos e estado vêm do anfitrião (rede.js) */ poe(v, p, d) { V = v; if (p) P = p; if (d) DS = d; }, desenha, faisca, T, get P() { return P; } };
})();
