// PARKOUR: o jeito de se mexer do capítulo de São Paulo. Corrida, rolamento, mortal, pulo na parede, tirolesa, giro que rebate bala, foco (tempo lento),
// duas miras ao mesmo tempo e bala que ricocheteia em placa. Vale só nas etapas que ligam (treino, furtivo.js): no resto do jogo nada aqui roda.
// A física é própria e a mesma para quem joga e para o Norduk, que faz cada movimento antes de cobrar. Tudo em pixels do cenário (y para cima); K converte.
"use strict";
window.PARKOUR = (() => {
  const K = 90 / 62, G0_ = 322, cl = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, R = Math.random, rnd = (a, b) => a + R() * (b - a), TAU = Math.PI * 2, sg = Math.sign;
  /** peso: tudo em pixels por segundo (ao quadrado). arranca forte e cede perto do máximo; frear e virar gastam chão; no ar o embalo fica quase inteiro */
  const V = { anda: 150, corre: 330, agacha: 95, giro: 215, salta: 230, rola: 385, pulo: 566, gx: 325, gy: 552, arranca: 1700, freia: 1300, vira: 2150, joelho: 720, perde: 240, arMais: 980, arVira: 1350, arSolta: 150, g: 1379, topo: .7, desce: 1.4, corta: 2700, alto: 88, baixo: 52, meia: 11, desliza: -125, tRola: .46, voa: 405, voaY: 330 };
  /** missão furtiva: o corpo arranca e para com calma, agachado anda mais depressa e abaixar no meio da corrida desliza para o passo baixo em vez de rolar */
  const DURO = { ...V }, MACIO = { corre: 300, agacha: 140, arranca: 1050, freia: 880, vira: 1500, joelho: 430 };
  const PK = { macio: 0, suaviza: (v) => { PK.macio = v; Object.assign(V, DURO, v ? MACIO : null); }, rampas: [], dirige: null, on: 0, foco: 0, medida: 1, V };
  // ---------- pista ----------
  const TOPO = 310, CABO = [[2640, TOPO + 158], [3570, 168]], JANELA = 5750;
  /** [x0, x1, y0, y1, nome]. ow = só segura quem cai de cima */
  const base = () => [[-900, 1400, -700, 0], [1610, 2700, -700, 0], [3500, 7100, -700, 0], [900, 1120, 58, 176, "duto"], [2120, 2150, 116, 440, "muro"], [2300, 2700, 0, TOPO, "torre"], [5040, 5062, 0, 420, "portao"], [5400, 5424, 0, 200, "mureta"], [5742, 5766, 128, 420, "galpao"], [5744, 5760, 0, 128, "vidro"], [7000, 7100, 0, 500, "fim"]];
  let FINO = [[6060, 6420, 96, 106]], FT = FINO /* passarelas mais a tampa dos objetos parados (quebra.js) */;
  let SO = base(), temCabo = 1, x0 = 0, slabs0 = null;
  const X = (x) => x0 + x / K, Y = (y) => G0_ - y / K;
  /** os sólidos também param bala: entram na lista de paredes do mapa */
  function paredes() { const m = M(); if (!slabs0) slabs0 = m.slabs.slice(); m.slabs = slabs0.concat(SO.filter((s) => s[4]).map((s) => [X(s[0]), Y(s[3]), (s[1] - s[0]) / K, (s[3] - s[2]) / K])); }
  const tira = (n) => { SO = SO.filter((s) => s[4] !== n); paredes(); }, tem = (n) => SO.some((s) => s[4] === n);
  const bate = (x, y, h, s) => x + V.meia > s[0] && x - V.meia < s[1] && y < s[3] - .01 && y + h > s[2];
  const cabe = (x, y, h) => !SO.some((s) => bate(x, y, h, s));
  // ---------- corpo ----------
  const corpo = (x, y = 0) => ({ x, y, vx: 0, vy: 0, chao: 1, coy: 0, buf: 0, par: 0, parT: 0, trava: 0, rola: 0, rd: 1, giro: 0, gt: 0, gcd: 0, rot: 0, av: 0, rs: 1, ax: 0, der: 0, am: 0, amv: 0, rv: 999, emenda: 0, h: V.alto, baixo: 0, cabo: 0, voo: 0, enc: 0, cv: 0, solta: 0, ev: [] });
  /** a conta anda em fatias curtas e iguais: pulo com a mesma altura em qualquer tela, de 30 a 240 quadros */
  function passo(q, i, dt) { const n = Math.max(1, Math.ceil(dt * 120 - .001)), h = dt / n, ev = []; let j = i; q.vb = 0; for (let k = 0; k < n; k++) { fatia(q, j, h); for (const e of q.ev) ev.push(e); if (!k && i.puloE) j = Object.assign({}, i, { puloE: 0 }); } q.ev = ev; return q; }
  /** segundos até o chão de baixo, para a cambalhota fechar em pé */
  function ateChao(q) { let t = -700; const x = q.x + q.vx * .2; for (const s of SO) if (x > s[0] && x < s[1] && s[3] <= q.y + 1) t = Math.max(t, s[3]); for (const s of FT) if (x > s[0] && x < s[1] && s[3] <= q.y + 1) t = Math.max(t, s[3]); const h = Math.max(0, q.y - t), sobe = Math.max(0, q.vy), g = V.g * V.desce, v = Math.max(0, -q.vy); return sobe / V.g + (Math.sqrt(v * v + 2 * g * (h + sobe * sobe / (2 * V.g))) - v) / g; }
  /** tem parede na frente, a menos de d? */
  const perto = (q, l, d) => SO.some((s) => s[3] - q.y > 24 && s[2] < q.y + 80 && (l > 0 ? s[0] >= q.x && s[0] - q.x < d : s[1] <= q.x && q.x - s[1] < d));
  const rumo = (v, a, d) => v < a ? Math.min(a, v + d) : Math.max(a, v - d);
  function fatia(q, i, dt) {
    q.ev.length = 0; const vx0 = q.vx, chao0 = q.chao; if (q.solta > 0) q.solta -= dt; if (q.gcd > 0) q.gcd -= dt; if (q.trava > 0) q.trava -= dt; q.buf = i.puloE ? .13 : q.buf - dt; q.parT -= dt;
    if (q.cabo) { const [[ax, ay], [bx, by]] = CABO; q.cv = Math.min(430, q.cv + 330 * dt); q.x += q.cv * dt; const u = (q.x - ax) / (bx - ax); q.y = mix(ay, by, u) - 132; q.vx = q.cv; q.vy = 0; q.chao = 0; q.rot = 0; if (q.buf > 0 || u >= 1) { q.cabo = 0; q.solta = .6; q.vy = q.buf > 0 ? 420 : 90; q.vx = Math.min(q.cv, 380); q.buf = 0; q.ev.push("solta"); } return q; }
    // giro em pé: bala rebate enquanto dura
    if (i.giro && !q.gt && q.gcd <= 0 && !q.rola) { q.gt = .001; q.ev.push("giro"); }
    if (q.gt) { q.gt += dt; q.giro += dt * 16; if (q.gt > (i.giro ? 1.15 : .4) && Math.abs(Math.sin(q.giro)) < .3 || q.gt > 1.4) { q.gt = 0; q.giro = 0; q.gcd = .4; } }
    // rolamento
    if (i.baixo && q.chao && !q.rola && Math.abs(q.vx) > (PK.macio ? 270 : 230) && i.mv && !(PK.macio && q.baixo)) { q.rola = V.tRola; q.rd = sg(q.vx); q.am = q.amv = 0; q.emenda = 0; q.rv = 999; q.ev.push("rola"); }
    if (q.rola) { q.rola -= dt; q.rot = (1 - Math.max(0, q.rola) / V.tRola) * TAU; q.rs = q.rd; if (q.rola <= 0) { if (i.baixo && i.mv === q.rd && !PK.macio || !cabe(q.x, q.y, V.alto) && !(PK.macio && cabe(q.x, q.y, 64))) { q.rola += V.tRola; q.rot = 0; q.emenda = 1; } else { q.rola = 0; q.rot = 0; } } }
    q.baixo = !q.rola && q.chao && (i.baixo || !cabe(q.x, q.y, V.alto)) ? 1 : 0; q.h = q.rola > 0 || q.rot > .5 ? V.baixo : q.baixo ? 64 : V.alto; if (q.h > V.baixo && !cabe(q.x, q.y, q.h)) q.h = V.baixo;
    { const v = Math.abs(q.vx), d = sg(q.vx), lim = q.baixo ? V.agacha : q.gt ? V.giro : i.corre ? V.corre : V.anda, junto = i.mv && (!d || sg(i.mv) === d); let alvo = i.mv * lim, ac;
      if (q.rola > 0) { alvo = q.rd * mix(V.corre * (q.emenda ? .9 : 1), q.emenda ? V.corre : V.rola, Math.max(0, q.rola) / V.tRola); if (Math.abs(alvo) > q.rv) alvo = q.rd * q.rv; ac = v > Math.abs(alvo) ? V.perde * 2 : 2600; }
      else if (q.chao) ac = junto ? v > lim ? lim === V.corre ? V.perde : lim === V.anda ? 760 : V.freia : V.arranca * (1 - .6 * v / V.corre) : i.mv ? V.vira : i.baixo && v > V.agacha ? V.joelho : V.freia;
      else if (q.trava > 0) ac = 0; else if (junto) { ac = V.arMais; if (v > lim) alvo = q.vx; } else ac = i.mv ? V.arVira : V.arSolta; if (i.foco && !q.chao) ac *= .25;
      q.vx = rumo(q.vx, alvo, ac * dt); const freando = q.chao && !q.rola && !junto && v > (PK.macio ? 210 : 130); if (freando && q.der < .05) q.ev.push("derrapa"); q.der = rumo(q.der, freando ? 1 : 0, dt * (freando ? 11 : 7)); }
    // pulo: do chão, ou da parede
    q.coy = q.chao ? .1 : q.coy - dt; if (q.buf > 0 && q.coy > 0 && cabe(q.x, q.y + 2, V.baixo)) { q.vy = V.pulo; q.chao = 0; q.coy = q.buf = 0; q.rola = 0; q.rot = 0; q.h = cabe(q.x, q.y + 2, V.alto) ? V.alto : V.baixo /* debaixo do duto o pulo é encolhido: em pé ele atravessava o teto */; q.ev.push("pulo"); }
    else if (q.buf > 0 && !q.chao && q.parT > 0 && q.par) { q.vx = -q.par * V.gx; q.vy = V.gy; q.trava = .17; q.buf = 0; q.rot = 0; q.ev.push("parede"); q.parT = 0; }
    // segundo pulo, com embalo de corrida: um impulso para a frente e o corpo se estica no ar. Parado ou andando não faz nada. Uma vez por pulo, e nunca de cara para uma parede
    else if (q.buf > 0 && !q.chao && !q.voo && !q.rot && !q.rola && q.trava <= 0 && q.vy < 520 && Math.abs(q.vx) > V.salta && ateChao(q) > .07 && !perto(q, sg(q.vx), 130)) { q.voo = .001; q.enc = 0; q.rs = sg(q.vx); q.rot = .02; q.buf = 0; q.vx = q.rs * Math.max(Math.abs(q.vx), V.voa); q.vy = Math.max(q.vy, V.voaY); q.ev.push("mortal"); }
    const vyA = q.vy; if (!q.chao) { q.vy -= V.g * (q.voo ? .82 : Math.abs(q.vy) < 85 ? V.topo : q.vy < 0 ? V.desce : 1) * dt; if (!q.voo && !i.pulo && q.vy > 110 && q.trava <= 0 && !q.sobeB) q.vy = Math.max(110, q.vy - V.corta * dt); if (q.vy <= 110) q.sobeB = 0; if (q.parT > 0 && q.par && i.mv === q.par && q.vy < V.desliza) q.vy = rumo(q.vy, V.desliza, 4200 * dt); q.vy = Math.max(q.vy, -960);
      // corpo jogado para a frente: deita no rumo em que voa, e perto do chão encolhe para cair rolando
      if (q.voo) { const t = Math.PI / 2 + Math.atan2(-q.vy, Math.abs(q.vx) + 60) * .7; q.voo += dt; q.rot += (cl(t, 1.05, 1.72) - q.rot) * (1 - Math.exp(-dt * 8.5)); q.enc = rumo(q.enc, ateChao(q) < .13 && q.vy < 0 ? 1 : 0, dt * 9); }
      else if (q.rot > 0) { const t = Math.max(.07, ateChao(q) - .05), falta = TAU - q.rot; q.av += (cl(falta / t, 6, 15) - q.av) * (1 - Math.exp(-dt * 14)); q.rot += dt * q.av; if (q.rot >= TAU) q.rot = 0; } }
    // anda e bate
    let nx = q.x + q.vx * dt; const lado = sg(q.vx); for (const s of SO) if (bate(nx, q.y + .5, q.h, s) && !bate(q.x, q.y + .5, q.h, s)) { nx = lado > 0 ? s[0] - V.meia - .01 : s[1] + V.meia + .01; if (!q.chao && s[3] - q.y > 40 && s[2] < q.y + 60) { q.par = lado; q.parT = .13; const sobe = s[3] - q.y; if (sobe < 52 && s[3] < 400 && i.mv === lado && q.vy < 330 && cabe(q.x + lado * 24, s[3] + 1, V.baixo)) { /* a mão alcança a beirada: sobe de uma vez */ q.vy = Math.sqrt(2 * V.g * (sobe + 14)); q.sobeB = 1; q.trava = 0; q.buf = 0; q.rot = 0; q.ev.push("beira"); } } q.bateu = s[4]; if (Math.abs(q.vx) > Math.abs(q.vb || 0)) q.vb = q.vx; q.ev.push("bateu"); q.vx = 0; } q.x = nx;
    const era = q.chao, vy0 = q.vy; let ny = q.y + (chao0 && !era ? q.vy : (vyA + q.vy) / 2) * dt; q.chao = 0;
    if (q.vy > 0) { for (const s of SO) if (bate(q.x, ny, q.h, s) && !bate(q.x, q.y, q.h, s)) { ny = s[2] - q.h - .01; q.vy = 0; } }
    else { let t = -1e9; for (const s of SO) if (q.x + V.meia > s[0] && q.x - V.meia < s[1] && q.y >= s[3] - 1 && ny <= s[3] + (era ? 3 : 0)) t = Math.max(t, s[3]); for (const s of FT) if (!(i.baixo && !i.mv) && q.x > s[0] && q.x < s[1] && q.y >= s[3] - 1 && ny <= s[3] + (era ? 3 : 0)) t = Math.max(t, s[3]); for (const [ax, ay, bx, by] of PK.rampas) if (!(i.baixo && !i.mv) && q.x >= ax && q.x <= bx) { /* chão inclinado: viga caída, braço de máquina. Quem já pisa acompanha a subida */ const a = mix(ay, by, (q.x - ax) / (bx - ax || 1)); if (q.y >= a - (era ? 13 : 5) && ny <= a + (era ? 8 : 0)) t = Math.max(t, a); }
      if (t > -1e8) { ny = t; q.vy = 0; q.chao = 1; } }
    q.y = ny; if (q.chao && q.voo) { q.voo = 0; q.rot = cl(q.rot, 1.15, 2.4); q.ev.push("rola"); }
    if (q.chao && !era) { q.par = 0; q.sobeB = 0; const imp = cl((-vy0 - 330) / 600, 0, 1), rolou = i.baixo && i.mv || q.rot > 1.1; q.imp = imp; if (vy0 < -330) q.ev.push("cai"); /* cair em pé cobra velocidade e dobra o joelho; rolar não cobra nada */ if (!rolou) { q.vx *= 1 - .34 * imp * imp; q.amv = Math.max(q.amv, 5 + imp * 13); } if (q.rot > 1.1 && q.rot < 5.9) { /* chegou de costas ou de cabeça: vira rolamento, com o embalo que tiver */ q.rd = q.rs; q.rola = Math.max(.12, V.tRola * (1 - q.rot / TAU)); q.rv = Math.max(170, Math.abs(q.vx) + 40); q.emenda = 0; if (sg(q.vx) !== q.rd) q.vx *= .3; } else if (!q.rola) q.rot = 0; }
    q.amv -= (q.am * 260 + q.amv * 25) * dt; q.am = cl(q.am + q.amv * dt, 0, 1); q.ax = mix(q.ax, q.chao && dt > 0 && !q.rola ? (q.vx - vx0) / dt : 0, 1 - Math.exp(-dt * 13));
    if (!temCabo) return q; if (!q.chao && q.solta <= 0 && Math.abs(q.x - CABO[0][0]) < 20 && Math.abs(q.y - TOPO) < 60 || q.chao && Math.abs(q.x - CABO[0][0]) < 12 && q.y > TOPO - 4 && i.mv > 0) { q.cabo = 1; q.voo = q.enc = 0; q.cv = Math.max(120, Math.abs(q.vx)); q.x = CABO[0][0]; q.rola = q.rot = q.gt = q.giro = 0; q.ev.push("cabo"); }
    return q;
  }
  /** passa o corpo da física para quem o desenho e o resto do jogo conhecem */
  function veste(p, q) {
    p.x = X(q.x); p.y = Y(q.y - (q.beira || 0)); p.vx = q.vx / K; p.vy = -q.vy / K; p.onGround = !!q.chao; let t = q.y - 90; if (!q.chao) for (const s of SO) if (q.x > s[0] && q.x < s[1] && s[3] <= q.y + 1) t = Math.max(t, s[3]); p.gy = q.chao ? p.y : Y(Math.min(t, q.y - 4)); p.duck = q.baixo ? 1 : 0; p.pend = q.cabo ? 1 : 0; p.pendMira = q.cabo && p.ws[p.cur] && p.cur !== 2 ? 1 : 0;
    const d = p.face || 1, k = p.pk || (p.pk = { t: 0 }); k.rot = q.cabo ? -d * .16 : -d * q.rs * q.rot; k.voo = q.voo ? 1 - q.enc : 0; k.t = q.voo ? q.enc : q.rot > .02 ? Math.min(1, Math.sin(Math.min(1, q.rot / TAU) * Math.PI) * 1.9) : 0; k.h = q.rola > 0 || q.enc > .3 ? 27 : 0; k.par = q.parT > 0 && !q.chao ? q.par * d : 0; k.n = q.cabo ? "z" : q.voo ? "v" : q.rot > .02 ? "m" : k.par ? "w" + k.par : ""; k.sx = q.gt ? Math.cos(q.giro) : null; k.inc = q.rola > 0 ? 0 : cl(q.ax / 1500, -1, 1) * d * 13; k.der = q.der; k.vd = (sg(q.vx) || 1) * d; k.am = q.am; k.sobe = q.vy / 566;
  }
  /** giro em pé: o corpo afina de lado e abre de costas, em passos inteiros de pixel */
  PK.achata = (pl, s, x, k) => { const c = Math.round(k * 7) / 7, a = Math.max(.3, Math.abs(c)) * (c < 0 ? -1 : 1); pl.o = [x + (pl.o[0] - x) * a, pl.o[1], pl.o[2]]; pl.u = [pl.u[0] * a, 0, 0]; if (a < 0) pl.vira = !pl.vira; if (s && s.r) { const [r0, r1, r2, r3] = s.r, m = Math.abs(a); s.r = [x + (r0 - x) * m, r1, r2 * m, r3]; } };
  // ---------- quem joga ----------
  let eu = null, N = null, solta = 1, rmb = 0, kc = 0, fkT = 0, trava = null, est = 0, alvos = [], cp = null, caiu = 0, dito = {}, combo = 0, comboT = 0, rebT = 0, fim = 0, lentoT = 0, feito = {};
  addEventListener("keydown", (e) => { if (PK.on && e.code === "KeyC") kc = 1; }, true); addEventListener("keyup", (e) => { if (e.code === "KeyC") kc = 0; }, true);
  const larga = () => { rmb = 0; trava = null; };
  addEventListener("mousedown", (e) => { if (PK.on && e.button === 2) { rmb = 1; prende(); } }, true); addEventListener("mouseup", (e) => { if (e.button === 2) larga(); }, true); addEventListener("blur", () => { larga(); kc = kx = 0; });
  addEventListener("mousemove", (e) => { if (rmb && e.isTrusted && !(e.buttons & 2)) larga(); }, true); // soltou fora da janela: o aviso de soltar nunca chega
  let kx = 0; addEventListener("keydown", (e) => { if (PK.on && e.code === "KeyX") { kx = 1; e.stopImmediatePropagation(); } }, true); addEventListener("keyup", (e) => { if (e.code === "KeyX") kx = 0; }, true);
  const peito = () => [eu.x, eu.y + (eu.cabo ? 78 : eu.rola > 0 ? 30 : eu.baixo ? 58 : 72)], miraEm = (a) => { const o = peito(); return Math.atan2(-(a[1] - o[1]), a[0] - o[0]); };
  const vivos = () => alvos.filter((a) => a.vivo && !a.preso && !a.peca).map((a) => ({ a, x: a.x, y: a.y })).concat(ETAPA.vivos().map((z) => ({ z, x: (z.x - x0) * K, y: (G0_ - z.y) * K + 74 })));
  const mouse = () => { const I = S.input, q = PONTE.mouse(I.rx || 0, I.ry || 0); return [(q[0] - x0) * K, (G0_ - q[1]) * K]; };
  /** botão direito seguro: a segunda arma fica onde se clicou (no alvo, se havia um debaixo do cursor; senão, naquela direção) e a primeira segue o mouse. Soltou, as duas voltam para o cursor. Só com arma de par */
  function prende() { if (!eu || !akimbo(S.player)) return; const m = mouse(); let b = null, d = 46; for (const v of vivos()) { const q = Math.hypot(v.x - m[0], v.y - m[1]); if (q < d) { d = q; b = v; } } trava = b || { ang: miraEm(m) }; }
  const segue = (t) => t.ang != null ? [peito()[0] + Math.cos(t.ang) * 400, peito()[1] - Math.sin(t.ang) * 400] : t.a ? [t.a.x, t.a.y] : t.z ? [(t.z.x - x0) * K, (G0_ - t.z.y) * K + 74] : [t.x, t.y], morreu = (t) => t.a && !t.a.vivo || t.z && t.z.state === "dead";
  /** caiu o marcado: a arma passa para o zumbi mais perto do mesmo lado, ou continua apontada para lá */
  function proximo(t) { const u = segue(t), l = sg(u[0] - eu.x) || 1; let b = null, d = 620; for (const v of vivos()) { const q = Math.abs(v.x - eu.x); if (v.z && sg(v.x - eu.x) === l && q < d && livre(peito(), [v.x, v.y])) { d = q; b = v; } } return b || { ang: l > 0 ? 0 : Math.PI }; }
  PK.mira = (p) => {
    if (!PK.on || !eu) return; const I = S.input, k = p.pk || (p.pk = { t: 0 }), duas = akimbo(p) && !eu.cabo; k.a2 = null; if (trava && morreu(trava)) trava = proximo(trava);
    if (trava && duas) k.a2 = miraEm(segue(trava));
    else if (duas && PK.foco && (I.touch || window.GPAD && GPAD.on)) { /* sem mouse: a segunda arma escolhe sozinha outro alvo */ const c = Math.cos(p.aim); let b = null, d = 620; for (const v of vivos()) { const q = Math.hypot(v.x - eu.x, v.y - eu.y); if ((v.x - eu.x) * c < 0 && q < d && livre(peito(), [v.x, v.y])) { d = q; b = v; } } if (b) k.a2 = miraEm([b.x, b.y]); }
    p.mira2 = k.a2; // o tiro e o desenho são os mesmos do jogo todo (duas-miras.js)
  };
  PK.segunda = (p) => PK.on && p.pk && p.pk.a2 != null ? p.pk.a2 : null;
  function mexe(p, I, dt) {
    if (!eu) return; if (PK.dirige) return PK.dirige(p, I, dt); const cx = (p.x - x0) * K; if (Math.abs(cx - eu.x) > .5) { if (Math.abs(cx - eu.x) < 12) { if (cabe(cx, eu.y + .5, eu.h)) eu.x = cx; } else eu.x = cx; }
    if (rmb) I.melee = false; const giro = kc || I.dodge && 1 || fkT > 0; if (I.dodge) { I.dodge = false; fkT = .3; } if (fkT > 0) fkT -= dt; const mv = Math.abs(I.move) > .25 ? sg(I.move) : 0;
    if (PK.preso) { I.fire = I.shoot = I.melee = false; } passo(eu, PK.preso ? { mv: 0 } : { mv: fim ? 0 : mv, pulo: I.jump, puloE: I.jumpEdge, baixo: I.down, giro, foco: PK.foco ? 1 : 0, corre: I.sprint || I.runEdge ? 1 : 0 }, dt); I.jumpEdge = false; veste(p, eu); p.running = 0; p.iT = eu.gt || eu.rola > 0 ? Math.max(p.iT || 0, .05) : p.iT; efeitos(p, eu, 1); p.sta = 100; p.exh = 0;
    if (eu.gt) for (const b of S.eproj) if (!b.reb && !b.dead && Math.abs(b.x - p.x) < 24 && b.y > p.y - 66 && b.y < p.y + 4) { b.reb = 1; const a = alvos.find((q) => q.vivo && q.k === "drone"), dx = a ? X(a.x) - b.x : -b.vx, dy = a ? Y(a.y) - b.y : -90, l = Math.hypot(dx, dy) || 1; b.vx = dx / l * 420; b.vy = dy / l * 420; b.dmg = 0; b.x += b.vx * .04; b.y += b.vy * .04; S.hitStop = .03; faisca(b.x, b.y); SFX.clang(); feito.rebate = (feito.rebate || 0) + 1; ganha("REBATEU"); }
    if (eu.bateu === "vidro" && eu.ev.includes("bateu") && (!eu.chao || eu.rola > 0 || Math.abs(eu.vb) > 150)) quebra(eu.vb);
    if (p.kickT > 0 && !p.pkC && p.kickT < p.kickMax * .6) { p.pkC = 1; for (const a of alvos) if (a.vivo && !a.preso && (a.x - eu.x) * p.face > -8 && (a.x - eu.x) * p.face < 74 && Math.abs(a.y - eu.y - 50) < 60) fere(a, 60, p.face); if (ENTULHO.on) ENTULHO.chuta(eu.x, eu.y, p.face); if (tem("vidro") && Math.abs(eu.x - 5752) < 60) quebra(p.face * 240); } if (!(p.kickT > 0)) p.pkC = 0;
    if (eu.y < -430) { caiu = 1; const c = cp || [200, 0]; Object.assign(eu, corpo(c[0], c[1])); veste(p, eu); S.cam.x = p.x - VW / 2; ETAPA.preto = 1; if (!dito.queda) { dito.queda = 1; diz("Caiu. Todo mundo cai. Volta."); } }
  }
  const faisca = (x, y) => { for (let k = 0; k < 7; k++) S.parts.push({ x, y, vx: rnd(-150, 150), vy: rnd(-170, 40), life: .3, max: .3, col: k & 1 ? "#ffe08a" : "#fff", sz: 1, g: 500 }); };
  function efeitos(p, q, meu) { for (const e of q.ev) { const v = meu ? 1 : .45; if (e === "pulo" || e === "parede" || e === "rola") { FXP.som("k_pulo", p.x, .5 * v); FXP.pisa(p.x, p.y, e === "parede" ? -q.par : sg(q.vx) || 1); } if (e === "mortal" || e === "giro" || e === "parede") SFX.whoosh(false); if (e === "cai") { FXP.pisa(p.x, p.y, p.face); if (meu) S.cam.shake = Math.max(S.cam.shake, .6 + (q.imp || 0) * 3.2); } if (e === "derrapa") { FXP.som("k_pulo", p.x, .3 * v); FXP.pisa(p.x + sg(q.vx) * 7, p.y, sg(q.vx)); } if (e === "cabo") { SFX.clang(); FXP.som("k_corta", p.x, .5 * v); } if (meu) feito[e] = (feito[e] || 0) + 1; } if (q.cabo && R() < .5) S.parts.push({ x: p.x + 8, y: Y(q.y + 134), vx: rnd(-60, 0), vy: rnd(-20, 60), life: .25, max: .25, col: "#ffd27a", sz: 1, g: 400 }); }
  const ganha = (t) => { combo++; comboT = 4; PK.medida = Math.min(1, PK.medida + .2); marca(t); };
  // ---------- alvos ----------
  const alvo = (k, x, y, o = {}) => Object.assign({ k, x, y, w: k === "drone" ? 24 : k === "gas" ? 15 : 16, h: k === "drone" ? 15 : k === "gas" ? 22 : 32, hp: k === "drone" ? 60 : 1, vivo: 1, bal: 0, bv: 0, t: rnd(0, 3), cd: 1.2 }, o);
  function fere(a, d, dir, x, y) {
    if (a.g) return a.g.fere(d, dir, a.g); if (a.k === "gas") { S.hitN = (S.hitN || 0) + 1; ENTULHO.fere(a.c, 99, dir, dir * 40, 60); a.vivo = 0; a.quando = S.t; ganha(a.ric ? "RICOCHETE" : ""); return; }
    a.hp -= d; a.bv += dir * 2.6; a.m = .1; S.hitN = (S.hitN || 0) + 1; if (a.hp > 0) { SFX.clang(); return; } a.vivo = 0; a.quando = S.t; a.cai = 0; a.vy = 60; const q = X(a.x), w = Y(a.y); for (let k = 0; k < 16; k++) S.parts.push({ x: q + rnd(-8, 8), y: w + rnd(-12, 12), vx: dir * rnd(20, 130) + rnd(-50, 50), vy: rnd(-180, 20), life: rnd(.5, 1.1), max: 1.1, col: a.k === "drone" ? ["#3a3b3d", "#a39a86", "#ffb347"][k % 3] : ["#d9c3a0", "#a88f6c", "#7f684c"][k % 3], sz: 2, g: 700, bounce: 1, fy: G0_ }); try { SFX.kill && SFX.kill(); } catch (e) {} FXP.som("g_bate_madeira", q, .8); const j = eu.cabo ? "NA TIROLESA" : eu.gt ? "NO GIRO" : !eu.chao ? "NO AR" : eu.rola > 0 ? "ROLANDO" : a.ric ? "RICOCHETE" : ""; ganha(j);
  }
  /** raio contra caixa [x0, x1, y0, y1], tudo em pixels */
  const raio = (o, dx, dy, b) => { let a = 0, z = 1e9; for (const [p, d, l, h] of [[o[0], dx, b[0], b[1]], [o[1], dy, b[2], b[3]]]) { if (Math.abs(d) < 1e-6) { if (p < l || p > h) return 1e9; continue; } const u = (l - p) / d, v = (h - p) / d; a = Math.max(a, Math.min(u, v)); z = Math.min(z, Math.max(u, v)); } return a <= z ? a : 1e9; };
  const livre = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, dx = (b[0] - a[0]) / l, dy = (b[1] - a[1]) / l; return !SO.some((s) => raio(a, dx, dy, s) < l - 6); };
  /** tiro de quem joga: devolve até onde a bala foi (unidades do jogo) */
  PK.tiro = (mx, my, dx, dy, ate, dano) => {
    if (!PK.on) return ate; const o = [(mx - x0) * K, (G0_ - my) * K]; let t = ate * K, q = null; for (const a of alvos) { if (a.k === "placa" ? 0 : !a.vivo || a.preso) continue; const r = raio(o, dx, -dy, [a.x - a.w, a.x + a.w, a.y - a.h, a.y + a.h]); if (r < t) { t = r; q = a; } } if (ENTULHO.on && !q) { const u = balaNoResto(o, dx, -dy, t, dano); if (u < t - .01) { if (tem("vidro") && raio(o, dx, -dy, [5744, 5760, 0, 128]) < u) quebra(sg(dx) * 60); return u / K; } } if (tem("vidro") && raio(o, dx, -dy, [5744, 5760, 0, 128]) < t + 6) quebra(sg(dx) * 60); if (!q) return ate;
    const hx = o[0] + dx * t, hy = o[1] - dy * t; if (q.k !== "placa") { fere(q, dano, sg(dx) || 1); return t / K; }
    q.bv += sg(dx) * 1.6; faisca(X(hx), Y(hy)); SFX.clang(); try { SFX.ric(0); } catch (e) {} let b = null, d = 760; for (const v of vivos()) { const l = Math.hypot(v.x - hx, v.y - hy); if (l < d && livre([hx, hy], [v.x, v.y])) { d = l; b = v; } }
    const fx = b ? b.x : hx + rnd(-200, 200), fy = b ? b.y : hy - 160; S.tracers.push({ x0: X(hx), y0: Y(hy), x1: X(fx), y1: Y(fy), life: .11, max: .11, col: "#ffe08a" }); if (b && b.a) { b.a.ric = 1; feito.ric = 1; fere(b.a, dano * 1.5, sg(fx - hx) || 1); } else if (b) { feito.ric = 1; hurtZ(b.z, dano * 1.5, true, "gun", sg(fx - hx), X(fx), Y(fy)); }
    return t / K;
  };
  /** janela: quem passa correndo, no ar ou de chute atravessa o vidro, e o tempo segura um instante */
  function quebra(v) { if (!tem("vidro")) return; tira("vidro"); eu.vx = Math.abs(v) > 200 && Math.abs(eu.x - 5752) < 40 ? v : eu.vx; lentoT = .9; S.cam.shake = 7; for (let k = 0; k < 46; k++) S.parts.push({ x: X(5752 + rnd(-4, 4)), y: Y(rnd(4, 126)), vx: rnd(10, 220) * (sg(v) || 1), vy: rnd(-160, 60), life: rnd(.8, 1.6), max: 1.6, col: ["#cfe6ee", "#8fb4c4", "#ffffff"][k % 3], sz: k % 4 ? 1 : 2, g: 620, bounce: 1, fy: G0_ }); FXP.som("k_vidro", X(5752), 1); SFX.clang(); horda(); }
  function horda() { if (feito.horda) return; feito.horda = 1; const T = ["ze", "gari", "pedreiro", "ze2", "motoboy", "pixador", "grita"]; [6010, 6130, 6240, 6350, 6460, 6570, 6690].forEach((x, i) => { const z = ETAPA.zumbi(X(x), T[i], 90); if (z) z.face = -1; }); }
  function drones(dt, p) {
    for (const a of alvos) { a.t += dt; a.m = Math.max(0, (a.m || 0) - dt); a.bv += (-a.bal * 26 - a.bv * 1.7) * dt; a.bal += a.bv * dt; if (!a.vivo) { if (a.k === "drone" && a.y > 6) { a.vy -= 900 * dt; a.y = Math.max(6, a.y + a.vy * dt); a.cai += dt * 6; if (a.y <= 6) { SFX.clang(); S.cam.shake = 3; } } continue; } if (a.k !== "drone") continue;
      a.y = a.y0 + Math.sin(a.t * 1.7) * 7; a.x = a.xb + Math.sin(a.t * .8) * 16; const perto = eu.x > 3560 && eu.x < 4560 && !CINE.on; if (!perto || !livre([a.x, a.y], peito())) { a.cd = Math.max(a.cd, .8); continue; } a.cd -= dt; if (a.cd < 0) { a.n = (a.n || 0) + 1; const o = peito(), l = Math.hypot(o[0] - a.x, o[1] - a.y) || 1, v = 235; S.eproj.push({ k: "bullet", x: X(a.x - 14), y: Y(a.y - 4), vx: (o[0] - a.x) / l * v, vy: -(o[1] - a.y) / l * v, g: 0, life: 4, dmg: 12, rot: 0, pk: 1 }); FXP.som("k_botao", X(a.x), .7); try { SFX.shot("pistol", 0); } catch (e) {} a.cd = a.n % 3 ? .16 : 2; } }
    for (const b of S.eproj) if (b.reb && !b.dead) for (const a of alvos) if (a.vivo && a.k === "drone" && Math.abs(X(a.x) - b.x) < 18 && Math.abs(Y(a.y) - b.y) < 14) { b.dead = 1; fere(a, 40, sg(b.vx) || 1); }
  }
  // ---------- tempo ----------
  /** controle: LB segura o Foco. Aqui não há granada, então o jogo-base não vê o botão (l1C diz que já foi usado) */
  const padLB = (I) => { if (!(window.GPAD && GPAD.on)) return 0; let q = 0; try { for (const g of navigator.getGamepads()) if (g && g.buttons[4] && g.buttons[4].pressed) q = 1; } catch (e) {} if (q) I.l1C = 1; return q; };
  let fAt = 1; /** quanto o tempo do mundo anda neste quadro. rdt é o tempo de verdade */
  PK.fator = (rdt) => { if (!PK.on || S.mode !== "play") return 1; rdt = Math.min(.1, rdt); const I = S.input, voa = eu && eu.voo && !eu.enc && (I.sprint || I.runEdge) /* soltou o SHIFT, o tempo volta */, lb = padLB(I), quer = (kx || lb || PK.toque || voa) && !CINE.on && !fim; /* X, ou se jogar no ar */ if (quer && (voa /* no SHIFT: não depende da barra */ || (PK.foco ? PK.medida > 0 : PK.medida > .12))) { if (!PK.foco) SFX.whoosh(true); PK.foco = 1; } else PK.foco = 0; PK.medida = cl(PK.medida + (PK.foco ? voa && !kx && !lb ? 0 : -rdt / 7 : rdt / 9), 0, 1); if (lentoT > 0) lentoT -= rdt; const f = lentoT > 0 ? .25 : PK.foco ? voa && !kx && !lb ? .42 : .3 : 1; fAt += (f - fAt) * (1 - Math.exp(-rdt * 14)); vinheta(1 - fAt); if (comboT > 0 && (comboT -= rdt * (.3 + .7 * fAt)) <= 0) combo = 0; return fAt; };
  // ---------- tela ----------
  const $c = (t, id, css) => { const e = document.createElement(t); e.id = id; e.style.cssText = css; document.body.append(e); return e; }; let eV = null, eD = null, eC = null, eB = null, dAt = "";
  function telas() { if (eV) return; const f = 'font-family:Jost,"Century Gothic","Futura","Segoe UI",sans-serif;pointer-events:none;'; eV = $c("div", "pkFoco", "position:fixed;inset:0;z-index:4;pointer-events:none;opacity:0;background:radial-gradient(ellipse at 50% 50%,#0000 42%,#0a1c2e70 74%,#040a14e0 100%)"); eD = $c("div", "pkDica", f + "position:fixed;z-index:22;left:50%;top:max(13vh,64px);transform:translateX(-50%);text-align:center;color:#efe2c2;font-size:clamp(13px,2.3vh,21px);letter-spacing:.04em;text-shadow:0 1px 3px #000,0 0 12px #000;opacity:0;transition:opacity .35s;line-height:1.7;max-width:min(92vw,150vh)"); eC = $c("div", "pkCombo", f + "position:fixed;z-index:22;right:max(3vw,calc((100vw - 205vh)/2));top:16vh;text-align:right;color:#fff;font-size:clamp(20px,4.6vh,44px);font-weight:600;text-shadow:0 2px 0 #0008,0 0 14px #000;opacity:0;transition:opacity .25s");
    const s = document.createElement("style"); s.textContent = "@media (max-width:1000px){#pkDica{max-width:44vw!important;white-space:normal!important;text-wrap:balance}}#pkDica kbd{display:inline-block;font:600 .92em/1.5 inherit;font-family:inherit;padding:0 .55em;margin:0 .15em;border:1px solid #d9bd7c;border-radius:4px;background:#0a0806c0;color:#ffe7b0}#pkCombo small{display:block;font-size:.42em;letter-spacing:.22em;font-weight:400;color:#d9bd7c}#pkBotao{position:fixed;z-index:30;width:56px;height:44px;border:0;border-radius:3px;background:#d8ccb0;color:#221c16;font:700 13px Jost,'Segoe UI',sans-serif;letter-spacing:.06em;box-shadow:0 2px 6px #000a;transform:rotate(-2deg);touch-action:none;display:none}#pkBotao.on{background:#9fd4ff}body.pkToque #pkDica{max-width:38vw!important}body.cinema #pkDica,body.cinema #pkCombo,body.cinema #pkBotao{display:none!important}"; document.head.append(s);
    eB = document.createElement("button"); eB.id = "pkBotao"; eB.textContent = "FOCO"; document.body.append(eB); eB.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); PK.toque = PK.toque ? 0 : 1; eB.classList.toggle("on", !!PK.toque); }); }
  const vinheta = (a) => { if (eV) eV.style.opacity = cl(a * 1.3, 0, 1); }, dica = (h) => { if (h === dAt || !eD) return; dAt = h; if (h) eD.innerHTML = h; eD.style.opacity = h ? 1 : 0; };
  function marca(t) { if (!eC) return; eC.innerHTML = ""; const s = document.createElement("small"); s.textContent = t || ""; eC.append("x" + combo, s); }
  const diz = (t) => HIST.X.diz("NORDUK", t), kb = (k) => "<kbd>" + k + "</kbd>";
  // ---------- pista: o que se aprende em cada trecho ----------
  // x = onde o Norduk espera | ate = daqui em diante o trecho acabou | ok = pode seguir antes de chegar lá | pc e toque = como se faz
  const T_ = [
    { x: 760, ate: 1130, fala: "Correr você sabe. Agora some por baixo.", pc: kb("A") + kb("D") + " anda, " + kb("SHIFT") + " corre. Correndo, " + kb("S") + " rola", toque: "Direcional até o fim corre. Correndo, puxe para baixo para rolar", cp: [300, 0] },
    { x: 1300, ate: 1620, fala: "Um pulo é pulo. No segundo você se joga.", pc: "Correndo, pule e aperte " + kb("ESPAÇO") + " de novo: o corpo se joga e cai rolando. " + kb("SHIFT") + " apertado segura a câmera lenta, soltar volta ao normal", toque: "Correndo, PULAR e PULAR de novo no ar: o corpo se joga para a frente e cai rolando", cp: [1190, 0] },
    { x: 1960, ate: 2310, fala: "Parede também é chão. Só dura menos.", pc: kb("ESPAÇO") + " encostado na parede: pula para a outra", toque: "PULAR encostado na parede: pula para a outra", cp: [1700, 0] },
    { x: 2560, ate: 3500, fala: "Uma mão no cabo. A outra trabalha.", pc: "Pegue a roldana e atire nos bonecos. " + kb("ESPAÇO") + " solta", toque: "Pegue a roldana e atire nos bonecos. PULAR solta", cp: [2440, TOPO] },
    { x: 3660, ate: 4560, fala: "Bala vem reto. Você não precisa estar reto.", pc: "Segure " + kb("C") + " para girar: a bala volta. " + kb("X") + " deixa tudo lento. Derrube os drones", toque: "Aperte ESQUIVA para girar: a bala volta. Derrube os drones", cp: [3600, 0], ok: () => !alvos.some((a) => a.k === "drone" && a.vivo) },
    { x: 4720, ate: 5070, fala: "Dois alvos, um tiro de cada mão. Na mesma respiração.", pc: "Segure o " + kb("BOTÃO DIREITO") + " num boneco: uma arma fica nele. Leve o mouse ao outro e atire. Soltou, as duas miram juntas", toque: "Toque em FOCO e atire: a segunda arma acha o outro boneco", cp: [4640, 0], ok: () => !tem("portao") },
    { x: 5270, ate: 5430, fala: "Tem gás atrás do muro. Conversa com a placa.", pc: "Atire na placa: a bala desvia para o botijão", toque: "Atire na placa: a bala desvia para o botijão", cp: [5150, 0], ok: () => !tem("mureta") },
    { x: 5660, ate: 6980, fala: "Agora junta tudo. Entra pela janela.", pc: "Atravesse o vidro correndo. " + kb("F") + " chuta. O cabo da carga corta a tiro", toque: "Atravesse o vidro correndo. O cabo da carga corta a tiro", cp: [5560, 0], ok: () => feito.horda && !ETAPA.vivos().length }
  ];
  /** o Norduk joga com os mesmos comandos de quem joga: aqui só se decide o que ele aperta */
  function ia(q, a) { const o = { mv: 0, pulo: 0, puloE: 0, baixo: 0, giro: 0, corre: 1 }; if (q.cabo) return o; if (q.x > 2146 && q.x < 2302 && q.y < TOPO - 2) { if (q.chao) { o.mv = 1; q.ld = 1; if (q.x > 2262) o.pulo = o.puloE = 1; } else { if (q.parT > 0 && q.vy < 330 && !(q.par > 0 && q.y > TOPO - 52)) { o.puloE = 1; q.ld = -q.par; } o.mv = q.ld || 1; o.pulo = 1; if (q.y > TOPO - 60 && q.vx > 0) o.mv = 1; } return o; } const falta = a - q.x, para = q.vx * q.vx / (2 * V.freia); if (q.chao && Math.abs(falta) > 6 && Math.abs(falta) <= para + 3 && sg(q.vx) === sg(falta)) return o; if (Math.abs(falta) > 6 || !q.chao) { o.mv = sg(falta) || 1; if (q.x > 830 && q.x < 1100) o.baixo = 1; if (q.x > 1372 && q.x < 1396 && q.chao) o.puloE = 1; if (q.x > 1370 && q.x < 1600) { o.pulo = 1; if (!q.chao && q.vy < 330 && q.vy > 200 && !q.voo) o.puloE = 1; } } return o; }
  /** aparência do Norduk na pista de teste: ?norduk=livre (cara limpa) ou, sem nada, máscara com a balaclava aberta por baixo */
  const NK = { livre: ["norduk2", null] }[new URLSearchParams(location.search).get("norduk")] || ["norduk", "_missao"];
  function norduk(dt) {
    const p = N.p, q = N.q, t = T_[N.i], u = T_[N.i + 1]; N.t += dt; if (N.vai) { if (u && Math.abs(q.x - u.x) < 12 && q.chao) { N.i++; N.vai = 0; N.t = 0; N.dito = 0; } } else if (u && eu.x > t.x - 170 && N.t > .5 && (!t.ok || t.ok())) { N.vai = 1; }
    const a = N.vai && u ? u.x : t.x, o = N.fim ? { mv: 0 } : ia(q, a); if (!N.vai && N.i === 4 && Math.abs(eu.x - q.x) < 420 && !feito.rebate && N.t % 2.6 < .5) o.giro = 1; if (N.vai && N.i === 7) o.mv = 0;
    passo(q, o, dt); if (q.y < -430) Object.assign(q, corpo((u || t).x, N.i === 2 ? TOPO : 0)); if (Math.abs(q.vx) > 20) p.face = sg(q.vx); else p.face = sg(eu.x - q.x) || 1; veste(p, q); efeitos(p, q, 0); ATOR.tempo(p, dt); p.aim = p.face > 0 ? 0 : Math.PI; p.ges = !N.vai && q.chao && !q.gt && Math.abs(q.vx) < 8 ? { k: "cruza" } : null;
    if (!N.dito && !N.vai && Math.abs(eu.x - q.x) < 520 && Math.abs(eu.y - q.y) < 200) { N.dito = 1; diz(T_[N.i].fala); }
  }
  /** celular: o botão do foco mora em cima do PULAR, onde o jogador tiver posto ele */
  function botao() { const v = S.input.touch && !CINE.on && !fim; if (v !== PK.bv) { PK.bv = v; document.body.classList.toggle("pkToque", !!v); eB.style.display = v ? "block" : "none"; if (v) { const j = document.getElementById("bJump"), q = j && j.getBoundingClientRect(); eB.style.left = (q && q.width ? q.left + q.width / 2 - 28 : 170) + "px"; eB.style.top = (q && q.width ? q.top - 56 : innerHeight - 190) + "px"; } } }
  function trecho() { let i = 0; while (i < T_.length - 1 && (eu.x > T_[i].ate || eu.y > 300 && i < 3 && eu.x > 2300)) i++; if (i !== est) { est = i; ETAPA.objetivo("TREINO " + (i + 1) + "/" + T_.length, ["Passe por baixo do duto", "Salte o vão", "Suba entre as paredes", "Desça pelo cabo", "Atravesse o fogo dos drones", "Acerte os dois ao mesmo tempo", "Acerte o botijão atrás do muro", "Limpe o galpão"][i]); } botao(); const t = T_[i]; if (t.cp && eu.chao && eu.x > t.cp[0] && (i !== 3 || eu.y > 300)) cp = t.cp; dica(CINE.on || fim || feito.horda || GU && GU.k && GU.t < 3 ? "" : S.input.touch ? t.toque : t.pc); }
  /** liga a física numa pista: paredes [x0, x1, y0, y1, nome], passarelas finas, onde quem joga começa. Cabo só existe no treino */
  function monta(sol, fino, x, cabo) { telas(); x0 = M().rooms[0].x0; slabs0 = null; SO = sol; FINO = FT = fino; temCabo = cabo; paredes(); eu = corpo(x); est = -1; feito = {}; dito = {}; combo = 0; fim = 0; cp = [x, 0]; trava = null; alvos = []; PK.medida = 1; PK.toque = 0; PK.alt = null; PK.camK = 1; PK.nz = 0; PK.bv = null; PK.preso = 0; PK.rampas = []; PK.dirige = null; PK.on = 1; ETAPA.seco = 0; S.torchOff = 1e9; S.period = "noite"; const p = S.player; p.x = X(x); p.y = p.gy = G0_; p.face = 1; p.aim = 0; p.zc = 14; if (!antes) antes = [p.ws[0], p.cur, p.coldre, p.comFaca]; p.coldre = 1; p.comFaca = 0; arma(p); p.hp = p.maxHp; S.cam.x = p.x - VW / 2; ETAPA.camD = 60; veste(p, eu); PONTE.F.estado.posto = 0; }
  function desmonta() { PK.on = 0; if (ENTULHO.on) ENTULHO.fecha(); GU = CG = null; LP = []; FT = FINO; PK.rampas = []; PK.dirige = null; PK.foco = 0; PK.preso = 0; kx = 0; rmb = 0; trava = null; if (slabs0) M().slabs = slabs0; slabs0 = null; const p = S.player; if (p && antes) { [p.ws[0], p.cur, p.coldre, p.comFaca] = antes; antes = null; p.relT = p.swapT = 0; } if (p) { p.pk = null; p.pend = p.pendMira = 0; p.duck = 0; } dica(""); vinheta(0); if (eC) eC.style.opacity = 0; if (eB) eB.style.display = "none"; document.body.classList.remove("pkToque"); }
  /** câmera que acompanha o corpo, medidor do foco e sequência */
  function acompanha(dt) { const p = S.player; ETAPA.camD = mix(ETAPA.camD || 0, eu.cabo ? 150 : cl(eu.vx * .22, -70, 70) + p.face * 34 + (GU && GU.k && GU.t < 2.6 ? cl(5010 - eu.x, 0, 230) : 0) /* a carga solta: a câmera mostra o muro */, 1 - Math.exp(-dt * (GU && GU.k && GU.t < 2.6 ? 6 : 2.4))); { const c = PK.alt == null ? eu.y : PK.alt; PK.alt = PK.dirige ? 0 : eu.cabo ? eu.y - 62 /* descendo, mostra mais do que vem embaixo */ : eu.chao ? eu.y : cl(c, eu.y - 100, eu.y + 40); ETAPA.camH = Math.max(-60, PK.alt * PK.camK); } ETAPA.barra("FOCO", PK.medida, PK.foco ? "#9fd4ff" : "#5d8fb8"); eC.style.opacity = combo > 1 ? 1 : 0; }
  function comum(PL, LZ, tempo, B) {
      // bala lenta: dá para ver chegando
      for (const b of S.eproj) if (b.pk && !b.dead) { const y = (G0_ - b.y) * K; PONTE.G.linha.push({ x: b.x * K, y, z: 15, s: 2.6, c: b.reb ? [2, 5, 8] : [8, 2.6, .8], a: 1, dx: b.vx * .05, dy: -b.vy * .05 }); LZ.push({ x: b.x * K, y, z: 26, r: 70, c: b.reb ? [.5, .8, 1] : [1, .5, .2], i: 1.6, limpo: 1 }); }
      // onde a primeira arma está presa
      if (trava && trava.ang == null && eu && PK.segunda(S.player) != null) { const s = segue(trava), r = 15 + Math.sin(tempo * 9) * 2; for (const [u, v] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { PONTE.G.linha.push({ x: B + s[0] + u * r, y: s[1] + v * r, z: 24, s: 1, c: [5, 3.4, .8], a: .95, dx: -u * 6, dy: 0 }); PONTE.G.linha.push({ x: B + s[0] + u * r, y: s[1] + v * r, z: 24, s: 1, c: [5, 3.4, .8], a: .95, dx: 0, dy: -v * 6 }); } }
  }
  // ---------- cenário que reage (quebra.js) ----------
  /** GU = guindaste do portão; CG = carga pendurada no galpão; LP = lâmpadas que balançam */
  let GU = null, CG = null, LP = [];
  const LUZ_ = 78, pendulo = (q, L, at, dt) => { q.w += (-1379 / L * Math.sin(q.a) - at * q.w) * dt; q.a = cl(q.a + q.w * dt, -1.35, 1.35); };
  /** onde está a argola e o miolo das vigas de uma carga presa em (px, py) por um cabo de c pixels */
  const daCarga = (q) => { const s = Math.sin(q.a), c = Math.cos(q.a); return { ax: q.px + s * q.c, ay: q.py - c * q.c, x: q.px + s * (q.c + 95), y: q.py - c * (q.c + 95) }; };
  function entulha() {
    const E = ENTULHO; E.arte("ar-carga", "ar-gancho"); E.abre({ X, Y, so: () => SO, fino: () => FINO, muro: (m) => { const h = m.alto(); if (h <= 36) tira(m.nome); else { SO = SO.map((s) => s[4] === m.nome ? [s[0], s[1], 0, h, s[4]] : s); paredes(); } }, bum: (x, y, r) => { for (const l of LP) if (Math.abs(l.x - x) < r * 2.4) l.w += sg(l.x - x || 1) * rnd(3, 6); if (CG && Math.abs(CG.px - x) < r * 2) CG.w += sg(CG.px - x || 1) * 1.4; for (const a of alvos) if (a.vivo && a.k !== "gas" && a.k !== "placa" && Math.hypot(a.x - x, a.y - y) < r) fere(a, 60, sg(a.x - x) || 1); lentoT = Math.max(lentoT, .28); } });
    E.muro("portao", { x0: 5040, x1: 5062, h: 420, fil: 12, tx: "p_cimento", mat: "pedra", cor: [.5, .5, .54, 0] }); E.muro("mureta", { x0: 5400, x1: 5424, h: 200, fil: 10, z1: 34, tx: "p_tijolo", mat: "tijolo", cor: [.7, .6, .56, 0], hp: 90 });
    GU = { k: 0, t: 0, a: -.84, a0: -.84, w: 0, px: 5040, py: 480, c: 215, corpo: null }; CG = { a: 0, w: 0, px: 5975, py: 300, c: 40, hp: 70, on: 1 }; LP = [5880, 6240, 6600, 6920].map((x) => ({ x, a: 0, w: 0 }));
    /* nada solto no caminho: os tambores ficam atrás de quem corre, só a bala e a explosão pegam */ const tb = (x) => E.poe("tambor", x, 0, { fundo: 1, z0: -40, z1: -16 }); [3990, 4020, 4150].forEach(tb);
    { const g = E.poe("gas", 5470); alvos.find((a) => a.k === "gas").c = g; }
    [6170, 6380, 6720].forEach(tb);
  }
  /** os dois bonecos caíram juntos: a trava abre e a carga desce no arco dela, até o muro */
  function solta_() { GU.k = 1; GU.w = 0; SFX.clang(); FXP.som("k_corta", X(4600), 1); for (let k = 0; k < 8; k++) faisca(X(4596 + rnd(-6, 6)), Y(280)); }
  /** só um caiu: a carga dá um tranco e a trava segura de novo */
  function tranco() { if (!GU) return; GU.w += 1.5; SFX.clang(); }
  function reage(dt) {
    const E = ENTULHO; if (!E.on || !GU) return;
    if (!GU.k) { GU.w += ((GU.a0 - GU.a) * 160 - GU.w * 7) * dt; GU.a += GU.w * dt; } else {
      GU.t += dt; const n = Math.max(1, Math.ceil(dt * 120)); for (let i = 0; i < n; i++) { pendulo(GU, GU.c + 95, GU.k === 2 ? .42 : 0, dt / n); if (GU.k === 1) { const p = daCarga(GU); if (p.x + Math.cos(GU.a) * 79 >= 5038) { GU.k = 2; GU.w *= .5; const m = E.muros.find((m) => m.nome === "portao"); m.quebra(0, 245, 430, 170); lentoT = .75; S.cam.shake = 10; CINE.som.grava("impacto", 1, X(5040)); SFX.clang(); diz("Agora você está me ouvindo."); } } }
      const p = daCarga(GU), v = GU.w * (GU.c + 95); GU.corpo = { x: p.x, y: p.y, a: GU.a, vx: Math.cos(GU.a) * v, vy: Math.sin(GU.a) * v, w: GU.w, hw: 77, hh: 23 };
    }
    E.move = GU.corpo ? [GU.corpo] : []; if (CG) pendulo(CG, CG.c + 95, .5, dt); for (const l of LP) pendulo(l, LUZ_, .55, dt);
    const g = alvos.find((a) => a.k === "gas"); if (g && g.c) { if (g.c.fim) g.vivo = 0; g.x = g.c.x; g.y = g.c.y; }
    E.passo(dt, [eu, N && N.q]); FT = E.plat.length ? FINO.concat(E.plat) : FINO;
  }
  /** o que a bala acha no caminho além de alvo e zumbi: cabo e carga do galpão, lâmpada, carga do guindaste, objeto solto e muro */
  function balaNoResto(o, dx, dy, t, dano) {
    let u = ENTULHO.tiro(o, dx, dy, t, dano); const hit = (b) => { const r = raio(o, dx, dy, b); return r < u ? r : 0; }; let r;
    if (CG && CG.on) { const p = daCarga(CG); if ((r = hit([p.ax - 7, p.ax + 7, p.ay - 48, p.ay + 50]))) { u = r; CG.hp -= dano; CG.w += sg(dx) * .25; faisca(X(o[0] + dx * r), Y(o[1] + dy * r)); SFX.clang(); if (CG.hp <= 0) corta_(); } else if ((r = hit([p.x - 78, p.x + 78, p.y - 24, p.y + 24]))) { u = r; CG.w += sg(dx) * .22; faisca(X(o[0] + dx * r), Y(o[1] + dy * r)); SFX.clang(); } }
    if (GU) { const p = daCarga(GU); if ((r = hit([p.x - 66, p.x + 66, p.y - 30, p.y + 30]))) { u = r; GU.w += sg(dx) * (GU.k ? .16 : .5); faisca(X(o[0] + dx * r), Y(o[1] + dy * r)); SFX.clang(); } }
    for (const l of LP) { const x = l.x + Math.sin(l.a) * LUZ_, y = 300 - Math.cos(l.a) * LUZ_; if ((r = hit([x - 13, x + 13, y - 6, y + 14]))) { l.w += sg(dx) * 4.5; faisca(X(x), Y(y)); SFX.clang(); } }
    return u;
  }
  /** cabo cortado: a carga vira peso solto */
  function corta_() { const p = daCarga(CG); CG.on = 0; FXP.som("k_corta", X(CG.px), 1); ENTULHO.corpo(p.x, p.y, 156, 50, { a: CG.a, w: CG.w + rnd(-.5, .5), vx: CG.w * 100, tx: "e_ar-carga", uv: [0, .58, 1, 1], mat: "lata", d: 2, z0: -30, z1: 3, z: -13, lim: 1e9, carga: 1 }); /* a corrente cai com ela, em pedaços */ const s = Math.sin(CG.a), c = Math.cos(CG.a); for (const [i, j] of [[2, 0], [3, 0], [2, 1], [3, 1], [1, 2], [4, 2]]) { const lx = (i + .5) * 26.3 - 79, ly = -(j + .5) * 23; ENTULHO.corpo(p.ax + lx * c - ly * s, p.ay + lx * s + ly * c, 24, 9, { a: CG.a, w: rnd(-5, 5), vx: rnd(-50, 50), vy: rnd(-20, 60), tx: "e_ar-carga", uv: [i / 6, j * .192, (i + 1) / 6, (j + 1) * .192], alt: 23, mat: "lata", d: .6, z0: 4, z1: 24, lim: 1e9, pedaco: 1 }); } lentoT = Math.max(lentoT, .3); }
  /** guindaste, carga do galpão e lâmpadas */
  function pendurados(PL, LZ, ve, B, por) {
    if (!GU) return; const T = PONTE.G.tex, fio = (x0, y0, x1, y1, z, g = 2.2, c = [.2, .2, .23, 0]) => { const l = Math.hypot(x1 - x0, y1 - y0) || 1, u = [x1 - x0, y1 - y0, 0], w = [-(y1 - y0) / l * g, (x1 - x0) / l * g, 0]; PL.push({ tex: T.t_cimento, o: [B + x0 - w[0] / 2, y0 - w[1] / 2, z], u, w, n: [0, 0, 1], uv: [0, .1, .4, .11], cheio: 1, cor: c, rug: .5 }); };
    if (ve(B + 4560, 700, 20)) {
      const p = daCarga(GU); fio(GU.px, GU.py, p.ax, p.ay - 4, 19); fio(GU.px + 5, GU.py, p.ax + 3, p.ay - 4, 18.5); por(T["e_ar-carga"], p.ax, p.ay + 3, 20, GU.a, { ax: .5, ay: 1, cor: [1.15, 1.12, 1.1, .02] }); LZ.push({ x: B + p.x, y: p.y + 30, z: 80, r: 210, c: [1, .84, .6], i: 1.7, limpo: 1 });
      // a trava, com uma luz para cada boneco
      if (!GU.k) fio(4596, 280, p.ax, p.ay, 17, 1.8); por(T["e_ar-gancho"], 4590, 300, -8, 0, { ax: .5, ay: 1 }); const d = alvos.filter((a) => a.par); d.forEach((a, i) => { const on = GU.k || !a.vivo, c = on ? [.2, 1, .4] : [1, .14, .08], x = 4578 + i * 18; PL.push({ tex: T.bulbo, o: [B + x, 246, -5], u: [9, 0, 0], w: [0, 9, 0], n: [0, 0, 1], uv: [0, 0, 1, 1], cor: [c[0] * 3, c[1] * 3, c[2] * 3, 1], rug: 1 }); LZ.push({ x: B + x + 4, y: 250, z: 16, r: 60, c, i: 1.6, limpo: 1 }); });
    }
    if (!CG.on && ve(B + CG.px - 20, 40, -14)) fio(CG.px, CG.py, CG.px + Math.sin(CG.a) * 34, CG.py - Math.cos(CG.a) * 34, -13.5); if (CG.on && ve(B + CG.px - 90, 180, -14)) { const p = daCarga(CG); fio(CG.px, CG.py, p.ax, p.ay - 4, -13.5); por(T["e_ar-carga"], p.ax, p.ay + 3, -13, CG.a, { ax: .5, ay: 1, cor: [1.1, 1.05, 1, .01] }); }
    for (const l of LP) { const x = l.x + Math.sin(l.a) * LUZ_, y = 300 - Math.cos(l.a) * LUZ_; if (ve(B + x - 20, 40, -30)) { fio(l.x, 300, x, y + 8, -31, 1.6); por(T.prato, x, y + 11, -30, l.a, { ax: .5, ay: 1 }); por(T.pratoLuz, x, y + 2, -29.5, l.a, { ax: .5, ay: 1, cor: [1, 1, 1, .9] }); } if (Math.abs(l.x - eu.x) < 1100) LZ.push({ x: B + x, y, z: -20, r: 330, c: [1, .74, .42], i: 3, som: l.x === 6240 ? 1 : 0 }); }
  }
  // ---------- etapa ----------
  const CENA = {
    abre() { if (window.SAMPA && !SAMPA.livre) return SAMPA.aviso();
      monta(base(), [[6060, 6420, 96, 106]], 300, 1); N = { p: ATOR.entra(ATOR.novo(NK[0], X(760), { zc: 4 })), q: corpo(640), i: 0, vai: 0, t: 0, dito: 1 }; N.q.x = 520; N.p.x = X(520); ETAPA.rosto = { NORDUK: NK[1] }; T_[0].x = 760; ETAPA.fase = "treino";
      alvos = [alvo("man", 2960, 372, { pau: 520 }), alvo("man", 3230, 316, { pau: 470 }), alvo("drone", 4180, 168), alvo("drone", 4400, 112), alvo("man", 4500, 92, { par: 1, pau: 250 }), alvo("man", 4940, 92, { par: 1, pau: 250 }), alvo("placa", 5505, 300, { w: 23, h: 23, pau: 392 }), alvo("gas", 5470, 22)]; entulha(); for (const a of alvos) { a.y0 = a.y; a.xb = a.x; }
      const p = S.player; ETAPA.ar = Object.assign({}, AR); veste(N.p, N.q);
      p.ges = { k: "ouve" }; p.aim = 0; N.p.face = -1; N.p.aim = Math.PI; CINE.trava([["NORDUK", "Marcos. Achei que você fosse mais alto."], ["MARCOS", "Tira a máscara para falar comigo."], ["NORDUK", "Não. Aqui quem anda na rua morre. A gente anda por cima."], ["NORDUK", "Vem. Faz o que eu fizer."]], { x: X(415), mh: 104, fim: () => { p.ges = null; N.t = 1; } });
    },
    passo(dt) {
      const p = S.player; if (!PK.on || !eu) return; ETAPA.preto = Math.max(0, (ETAPA.preto || 0) - dt * 2.2); if (p.hp < 40) p.hp = 40; norduk(dt); drones(dt, p); trecho(); for (const w of p.ws) if (w) { w.res = 240; }
      const dois = alvos.filter((a) => a.par); if (dois.every((a) => !a.vivo) && tem("portao")) { if (GU && GU.k) { /* a carga já vem */ } else if (Math.abs(dois[0].quando - dois[1].quando) < .5) solta_(); else for (const a of dois) if (S.t - a.quando > .9) { a.vivo = 1; a.hp = 1; if (!dito.dois) { dito.dois = 1; diz("Um de cada vez não serve. Os dois juntos."); } } } else if (tem("portao") && !(GU && GU.k)) for (const a of dois) { if (!a.vivo && !a.puxou) { a.puxou = 1; tranco(); } if (!a.vivo && S.t - a.quando > .9) { a.vivo = 1; a.hp = 1; a.puxou = 0; } }
      { /* zumbi abatido também conta na sequência */ const n = ETAPA.vivos().length; if (feito.horda && n < (PK.nz || 0)) ganha(eu.gt ? "NO GIRO" : !eu.chao ? "NO AR" : eu.rola > 0 ? "ROLANDO" : PK.segunda(p) != null ? "DUAS MIRAS" : ""); PK.nz = n; }
      reage(dt);
      acompanha(dt);
      if (!fim && feito.horda && !ETAPA.vivos().length && eu.x > 5760 && eu.chao) { fim = 1; const q = N.q; Object.assign(q, corpo(eu.x < 6400 ? eu.x + 150 : eu.x - 150)); N.i = 7; N.fim = 1; N.vai = 0; lentoT = .5; setTimeout(() => { if (!PK.on) return; p.face = sg(X(q.x) - p.x) || 1; p.aim = p.face > 0 ? 0 : Math.PI; N.p.face = -p.face; N.p.aim = p.face > 0 ? Math.PI : 0; N.p.ges = null; p.coldre = 1; p.ges = { k: "ouve" }; CINE.trava([["NORDUK", "Caiu " + (caiu ? "" : "menos do que eu apostei. Nem uma vez.") + (caiu ? "e levantou. É só isso que a rua cobra." : "")], ["NORDUK", "Guarda o fôlego. A cidade é maior do que esta laje."]], { x: (p.x + X(q.x)) / 2, mh: 104, fim: () => { p.ges = null; CENA.fecha(); ETAPA.sai(); PK.premio("parkour"); } }); }, 900); }
    },
    fecha() { if (N) ATOR.sai(N.p); N = null; desmonta(); },
    pontos: () => [],
    desenha(PL, LZ, dt, tempo, ve) {
      const T = PONTE.G.tex, B = X(0) * K, P = PONTE.G.plano; const por = (t, x, y, z, a = 0, o = {}) => t && PL.push(ATOR.quad(t, B + x, y, z, a, o)), fio = (x, y, h, z = -20) => PL.push({ tex: T.t_cimento, o: [B + x - .8, y, z], u: [1.6, 0, 0], w: [0, h, 0], n: [0, 0, 1], uv: [0, .1, .01, .4], cheio: 1, cor: [.16, .16, .18, 0], rug: .6 });
      for (const a of alvos) { if (!ve(B + a.x - 60, 120, -10)) continue; const c = a.m > 0 ? [2, 1.8, 1.6, .1] : [1, 1, 1, 0]; if (a.k === "man") { if (a.vivo) { const t = T["e_sp-manequim"]; fio(a.x, a.y + 44, a.pau - a.y - 44, -9); por(t, a.x, a.y + 46, -8, a.bal * .4, { ax: .5, ay: 1, cor: c }); } } else if (a.k === "placa") { fio(a.x - 13, a.y + 36, a.pau - a.y - 36, -9); fio(a.x + 13, a.y + 36, a.pau - a.y - 36, -9); por(T["e_sp-placa"], a.x, a.y + 38, -8, a.bal * .3, { ax: .5, ay: 1, cor: [1.2, 1.2, 1.2, .03] }); LZ.push({ x: B + a.x, y: a.y, z: 40, r: 120, c: [1, .9, .7], i: 1.5, limpo: 1 }); }
        else { const mira = a.vivo && a.cd < .5, t = ATOR.obj("drone-olho-" + (!a.vivo ? "quebrado" : mira ? "tiro" : 1 + (a.t * 16 | 0) % 2), 53, 31, () => {}); por(t, a.x, a.y, 10, a.vivo ? Math.sin(a.t * 2) * .05 : .5, { d: -1, cor: c }); if (a.vivo) LZ.push({ x: B + a.x - 14, y: a.y - 4, z: 34, r: mira ? 130 : 70, c: mira ? [1, .15, .1] : [1, 1, 1], i: mira ? 3 : 1, limpo: 1 }); } }
      comum(PL, LZ, tempo, B); pendurados(PL, LZ, ve, B, por); ENTULHO.desenha(PL, LZ, ve, B);
      // cabo e roldana
      const [[ax, ay], [bx, by]] = CABO, l = Math.hypot(bx - ax, by - ay); PL.push({ tex: T.t_cimento, o: [B + ax - 40, ay + 3 + 40 * (ay - by) / (bx - ax), 2], u: [bx - ax + 80, (by - ay) * (1 + 80 / (bx - ax)), 0], w: [0, 2, 0], n: [0, 0, 1], uv: [0, .1, 1, .104], cheio: 1, cor: [.3, .3, .34, .01], rug: .4 }); for (const q of [eu, N && N.q]) if (q && q.cabo) por(T["e_sp-roldana"], q.x + 13, q.y + 132, 3, Math.atan2(by - ay, bx - ax), { ax: .5, ay: .87 }); if (!eu.cabo && !(N && N.q.cabo)) por(T["e_sp-roldana"], ax + 10, ay, 3, 0, { ax: .5, ay: .87 }); void l;
      // máscara acesa: os dois olhos deixam luz no que está perto
      if (N && N.p.pos) { const c = N.p.pos.cab, d = N.p.face, a = c[2]; LZ.push({ x: c[0] + d * 30, y: c[1] + 10, z: 26, r: 62, c: [.86, .94, 1], i: .7, limpo: 1 }); LZ.push({ x: c[0] - d * 40, y: c[1] + 20, z: 12, r: 120, c: [.5, .7, 1], i: 1.6, limpo: 1 }); void a; }
    }
  };
  // ---------- prêmio: terminar a missão dá a roupa de quem guiou ----------
  const CHAVE = "noirSP"; let antes = null; // arma e coldre que o jogador tinha antes da missão
  /** tipos de missão de São Paulo já terminados: "parkour" (Norduk), "invasao" (Dimo) */
  PK.feitas = () => { try { return (localStorage.getItem(CHAVE) || "").split(",").filter(Boolean); } catch (e) { return []; } };
  PK.premio = (tipo) => { const f = PK.feitas(); if (!f.includes(tipo)) try { localStorage.setItem(CHAVE, f.concat(tipo).join()); } catch (e) {} let n = []; try { n = LOOK.checkUnlocks(); } catch (e) {} if (n.length) setTimeout(() => { UI.toast((tipo === "parkour" ? "ROUPA DO NORDUK" : "ROUPAS DO DIMO") + " NO VESTIÁRIO", "#ffd84a"); try { FXP.som("k_veste", S.player.x, .8, { rev: 0 }); } catch (e) {} }, 3200); return n; };
  function arma(p) { p.ws[0] = { id: "glock", rk: "blue", mag: 20, res: 240 }; p.ws[0].mag = wst(p.ws[0]).mag; p.cur = 0; p.relT = p.swapT = 0; }
  const AR = { ceu: [.07, .1, .16], chao: [.03, .034, .05], cor: [.03, .042, .066], z0: 260, z1: 2600, k: 1.35, d: .5, exp: 1.34, tom: [.98, 1, 1.03], mh: 196 };
  // ---------- cenário: lajes de São Paulo ----------
  PK.pista = (f) => {
    const { L, ZF, X, tex, parede, chao, bloco, p, luz, face } = f, C = L._cx || 0, a = tex["e_sp-ceu-a"], b = tex["e_sp-ceu-b"]; if (!a || !b) return;
    // cidade ao longe, com paralaxe
    { const e = 2.6, w = 416 * e, h = 512 * e, o = C * .86 - 1700; for (let i = Math.floor((C - o - 1900) / w); i * w + o < C + 1900; i++) { const q = i & 1 ? b : a; L.push({ tex: q, o: [i * w + o, -640, -1490], u: [w + 1, 0, 0], w: [0, h, 0], n: [0, 0, 1], uv: [0, 0, 1, 1], cor: [1.25, 1.25, 1.32, .16], rug: 1 }); /* mais céu para cima: a mesma nuvem, espelhada */ for (let k = 0; k < 3; k++) L.push({ tex: q, o: [i * w + o, h - 641 + k * (h * .24 - 1), -1490], u: [w + 1, 0, 0], w: [0, h * .24, 0], n: [0, 0, 1], uv: k & 1 ? [0, 0, 1, .24] : [0, .24, 1, 0], cor: [1.25, 1.25, 1.32, .16], rug: 1 }); } }
    const laje = (x0, x1, y, tx, cor) => { chao("t_cimento", x0, x1, ZF, 74, y, [.4, 4, .5, .5], [.74, .74, .78, 0]); parede(tx, x0, x1, y - 620, y, 74, cor); bloco("t_cimento", x0 - 3, x1 + 3, y - 9, y + 1, 70, 79, [.62, .62, .66, 0]); bloco("p_tijolo", x0, x1, y, y + 30, ZF - 8, ZF, [.5, .46, .46, 0]); bloco("t_cimento", x0, x1, y + 30, y + 35, ZF - 11, ZF + 3, [.66, .66, .7, 0]); for (const [px, d] of [[x0, -1], [x1, 1]]) face(tx, [X + px, y - 620, ZF - 8], [0, 0, 82 - ZF], [0, 620, 0], [d, 0, 0], cor.map((v, i) => i < 3 ? v * .6 : v)); };
    const poe = (n, x, y, z = -56, o = {}) => tex["e_sp-" + n] && p("e_sp-" + n, x, z, Object.assign({ y }, o)), mastro = (x, y0, y1, z = -16) => bloco("t_cimento", x - 3, x + 3, y0, y1, z - 6, z, [.3, .3, .34, 0]), viga = (x0, x1, y, z = -14) => bloco("t_cimento", x0, x1, y, y + 7, z - 7, z, [.32, .31, .34, 0]);
    laje(-900, 1400, 0, "p_reboco", [.34, .33, .36, 0]); laje(1610, 2300, 0, "p_tijolo", [.4, .33, .32, 0]); laje(3500, 5742, 0, "p_reboco", [.32, .32, .36, 0]);
    // ponta esquerda: a casa de máquinas de onde ele saiu
    bloco("p_reboco", -900, 130, 0, 330, ZF - 8, -20, [.42, .4, .42, 0]); p("porta-ferro", 40, -19); luz(76, 132, 10, 240, [1, .62, .3], 2.6, { som: 1 }); poe("chamine", 170, 0, -66); poe("condensador", 380, 0); poe("condensador", 446, 0); poe("colchao", 620, 0, -62); luz(420, 200, 60, 420, [.5, .66, 1], 1.5, { limpo: 1 });
    // duto
    bloco("p_cimento", 900, 1120, 58, 128, -60, 30, [.5, .52, .56, .006]); for (let x = 900; x < 1121; x += 55) bloco("t_cimento", x - 3, x + 3, 56, 130, -62, 32, [.62, .64, .7, .008]); for (const x of [905, 1108]) mastro(x, 0, 58, -50); poe("condensador", 925, 130, -30); poe("condensador", 1030, 130, -34); luz(1010, 40, 40, 150, [1, .55, .22], 1.4, { limpo: 1 });
    poe("chamine", 1240, 0, -66); luz(1330, 90, 40, 260, [.6, .75, 1], 1.6, { limpo: 1 }); luz(1505, -120, 0, 420, [1, .4, .14], 2.2, { limpo: 1 });
    // muro suspenso e torre
    poe("colchao", 1760, 0, -62); luz(1800, 170, 50, 320, [.55, .7, 1], 1.6, { limpo: 1 });
    for (const x of [2126, 2144]) mastro(x, 0, 116, -40); bloco("p_tijolo", 2120, 2150, 116, 440, ZF, 20, [.72, .6, .56, 0], "t_cimento"); bloco("p_tijolo", 2300, 2700, -620, TOPO, ZF, 74, [.62, .52, .5, 0], "t_cimento"); bloco("t_cimento", 2297, 2703, TOPO - 8, TOPO + 1, ZF, 78, [.66, .66, .7, 0]); bloco("p_tijolo", 2330, 2700, TOPO, TOPO + 26, ZF - 6, ZF, [.5, .46, .46, 0]);
    luz(2226, 60, 44, 230, [1, .6, .28], 2.4); luz(2226, 300, 60, 260, [.6, .76, 1], 1.8, { limpo: 1 }); for (const [x, y] of [[2380, 210], [2480, 210], [2590, 210], [2380, 90], [2480, 90], [2590, 90]]) { bloco("t_cimento", x - 3, x + 47, y - 4, y + 60, 70, 76, [.5, .5, .54, 0]); face("t_cimento", [X + x, y, 77], [44, 0, 0], [0, 56, 0], [0, 0, 1], (x + y) % 3 ? [.06, .07, .1, 0] : [1.5, .86, .36, .5]); }
    // tirolesa: mastros e o guindaste que segura os bonecos
    mastro(2606, TOPO, TOPO + 176, 0); viga(2600, 2650, TOPO + 168, 0); luz(2620, TOPO + 120, 40, 260, [1, .72, .4], 2.4, { limpo: 1 }); for (const [x, h] of [[2960, 520], [3230, 470]]) { bloco("t_cimento", x + 40, x + 50, -620, h + 10, -70, -60, [.36, .34, .3, 0]); viga(x - 14, x + 52, h, -6); luz(x, h - 90, 50, 210, [1, .8, .5], 2, { limpo: 1 }); } luz(3100, -150, 0, 520, [1, .4, .14], 2.4, { limpo: 1 });
    mastro(3596, 0, 182, 0); viga(3560, 3602, 176, 0);
    // drones
    poe("condensador", 3740, 0); poe("chamine", 3900, 0, -66); poe("colchao", 4050, 0, -62); poe("condensador", 4290, 0); luz(3760, 170, 60, 340, [.55, .7, 1], 1.7, { limpo: 1 }); luz(4240, 180, 60, 360, [.55, .7, 1], 1.7, { limpo: 1 });
    // dois alvos
    for (const x of [4500, 4940]) { mastro(x + 34, 0, 262, -30); viga(x - 12, x + 40, 250, -6); luz(x, 150, 60, 210, [1, .8, .5], 2.4, { limpo: 1 }); } poe("chamine", 4640, 0, -66);
    // guindaste: o mastro fica atrás do muro e o braço passa por cima
    bloco("t_cimento", 5196, 5212, 0, 520, -76, -60, [.72, .5, .14, .01]); bloco("t_cimento", 4980, 5260, 484, 498, -74, -62, [.72, .5, .14, .01]); bloco("t_cimento", 5236, 5262, 456, 486, -80, -56, [.4, .4, .44, 0]); for (let y = 30; y < 480; y += 44) bloco("t_cimento", 5194, 5214, y, y + 4, -78, -58, [.4, .28, .1, 0]); bloco("t_cimento", 5032, 5048, 478, 486, -74, 24, [.6, .42, .14, .01]);
    mastro(4586, 0, 296, -30); if (tem("portao")) luz(5020, 130, 50, 130, [1, .16, .1], 1.6, { limpo: 1 });
    // ricochete
    mastro(5550, 0, 400, -40); viga(5480, 5556, 390, -6); luz(5470, 110, 50, 170, [1, .8, .5], 2, { limpo: 1 });
    // galpão
    chao("t_cimento", 5742, 7100, ZF, 74, 0, [.5, 4, .5, .4], [.6, .58, .58, 0]); parede("p_tijolo", 5742, 7100, 0, 420, ZF, [.5, .43, .42, 0]); parede("p_reboco", 5742, 7100, -620, 0, 74, [.3, .3, .33, 0]); bloco("p_tijolo", 5742, 5766, 128, 420, ZF, 40, [.6, .5, .48, 0]); parede("t_cimento", 5766, 7100, 300, 560, 44, [.05, .05, .06, 0]); bloco("t_cimento", 5742, 5766, 122, 130, ZF, 42, [.6, .6, .64, 0]);
    if (tem("vidro")) for (let z = ZF; z < 40; z += 32) face("t_cimento", [X + 5752, 0, z], [0, 0, 30], [0, 122, 0], [-1, 0, 0], [.5, .72, .84, .12], .1);
    bloco("t_cimento", 6060, 6420, 96, 106, ZF, -2, [.44, .44, .48, 0]); for (const x of [6070, 6240, 6404]) mastro(x, 106, 300, -60); poe("colchao", 5960, 0, -62); poe("condensador", 6500, 0); poe("colchao", 6780, 0, -62); bloco("p_cimento", 7000, 7100, 0, 500, ZF, 60, [.4, .4, .43, 0]);
  };
  /** onde a chuva não cai: dentro do galpão e debaixo do duto */
  PK.coberto = (x, y) => { if (PK.teto) return true; const q = x - x0 * K; return q > 5742 && y < 430 || q > 900 && q < 1120 && y < 128; };
  Object.defineProperties(PK, { eu: { get: () => eu }, SO: { get: () => SO }, alvos: { get: () => alvos }, acabou: { get: () => fim, set: (v) => { fim = v; } } });
  Object.assign(PK, { solidos: (sol, fino) => { SO = sol; FINO = FT = fino; paredes(); }, mexe, passo, corpo, ia, CENA, monta, desmonta, acompanha, botao, comum, veste, livre, peito, marca, dica, alvo, faisca, X, Y, kb, pisca: (t) => { lentoT = t; }, abre: (fim) => ETAPA.entraEm("treino", "treino", CENA, fim || (() => { try { toMenu(); } catch (e) {} })), dbg: () => ({ eu, N, alvos, SO, feito, est, cp, trava, rmb, T_ }), leva: (x, y = 0) => { Object.assign(eu, corpo(x, y)); veste(S.player, eu); S.cam.x = S.player.x - VW / 2; }, prendeT: (v) => { rmb = v; v ? prende() : trava = null; } });
  // atalho do teste local: abrir o jogo com #sp no endereço entra direto no treino
  if (typeof location !== "undefined" && /#sp\b/.test(location.hash)) addEventListener("load", () => SAMPA.entra(() => PK.abre()));
  return PK;
})();
