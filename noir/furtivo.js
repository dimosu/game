// FURTIVO: missão que dá para passar sem ser visto. Gente do FBP de guarda, que olha, escuta, desconfia e chama reforço.
// Ser visto não acaba a missão: vira tiroteio. Quem joga se mexe com a física de parkour.js. Vale só na etapa que abrir isto: no resto do jogo nada aqui roda.
// Medidas em pixels do cenário (y para cima), como em parkour.js.
"use strict";
window.FURTIVO = (() => {
  const PK = PARKOUR, { X, Y, kb } = PK, K = 90 / 62, R = Math.random, rnd = (a, b) => a + R() * (b - a), cl = (v, a, b) => v < a ? a : v > b ? b : v, sg = Math.sign;
  /** olho: altura da vista | longe e baixo: até onde enxerga quem está em pé e quem está agachado | pega: de quão longe ele dispara para o golpe por trás | abafado: até onde se ouve a pistola com silenciador */
  const V = { abafado: 170, olho: 80, longe: 300, baixo: 175, pega: 215, anda: 62, corre: 150, assobio: 480, tiro: 1100 };
  const TIPO = { fbp1: { hp: 60, arma: "glock", raj: 1, cad: 1.25 }, fbp2: { hp: 60, arma: "glock", raj: 1, cad: 1.1 }, fbp3: { hp: 60, arma: "deagle", raj: 1, cad: 1.5 }, tat1: { hp: 130, arma: "m4", raj: 3, cad: 1.7, luz: 1 }, tat2: { hp: 130, arma: "m4", raj: 3, cad: 1.6, luz: 1 }, tat3: { hp: 170, arma: "m4", raj: 4, cad: 1.8, luz: 1 } };
  let G = [], ESC = [], N = null, golpe = null, st = null, saida = 0, volta = null, ke = 0, kq = 0, asT = 0, passoT = 0, perto = null, eP = null, eA = null;
  const diz = (q, t) => { try { HIST.X.diz(q, t); } catch (e) {} }, toca = (n, v) => { try { CINE.som.toca(n, v); } catch (e) {} }, som = (n, x, v) => { try { FXP.som(n, x, v, { rev: 0 }); } catch (e) {} };
  const ligado = () => PK.on && ETAPA.on && ETAPA.id === "furtivo" && !CINE.on;
  addEventListener("keydown", (e) => { if (!ligado() || e.repeat) return; if (e.code === "KeyE") { ke = .35; e.stopImmediatePropagation(); } if (e.code === "KeyQ") { kq = 1; e.stopImmediatePropagation(); } }, true);
  // ---------- guardas ----------
  /** o: rota [x0, x1] que ele vai e volta | faz: fone, cigarro, conversa | vira [segundos para um lado, segundos para o outro] */
  function guarda(look, x, face, o = {}) {
    const t = TIPO[look], g = Object.assign({ look, t, x, y: 0, face, face0: face, casa: x, hp: t.hp, est: "calmo", sus: 0, et: 0, cd: 1, n: 0, tv: rnd(0, 1), ir: 1, viu: new Set(), semVer: 9 }, o);
    g.at = ATOR.entra(ATOR.novo(look, X(x), { zc: 6, face, coldre: 1 })); if (t.luz) g.at.ws = [{ id: t.arma, mag: 30 }, null];
    g.alvo = PK.alvo("gente", x, 48, { w: 12, h: 44, hp: t.hp, g }); g.fere = fere; PK.alvos.push(g.alvo); G.push(g); return g;
  }
  const depe = () => G.filter((g) => g.est !== "caido"), alerta = () => G.some((g) => g.est === "alerta");
  /** atrás de caixa e agachado: só acha quem chega em cima */
  const escondido = () => { const e = PK.eu; return e && (e.baixo || golpe) && e.chao && e.y < 4 && ESC.some((q) => e.x > q[0] - 16 && e.x < q[1] + 16) ? 1 : 0; };
  /** quanto este guarda enxerga quem joga agora: 0 nada, 1 em cheio */
  function enxerga(g) {
    const e = PK.eu, dx = (e.x - g.x) * g.face, d = Math.abs(dx), o = PK.peito(), dy = Math.abs(o[1] - g.y - V.olho); if (escondido() && (d > 40 || g.est === "calmo") && g.semVer > .4) return 0;
    if (dx < 0) return d < 30 && !e.baixo && dy < 50 ? .5 : 0; const l = (e.baixo || e.rola > 0 ? V.baixo : V.longe) * (g.est === "alerta" ? 1.6 : g.faz === "fone" && g.est === "calmo" ? .7 : 1);
    if (d > l || dy > 26 + d * .3 || !PK.livre([g.x, g.y + V.olho], o)) return 0; return 1 - d / l * .75;
  }
  function muda(g, e) { g.est = e; g.et = 0; g.n = 0; g.at.ges = null; if (e === "calmo") { g.sus = 0; g.vai = null; g.at.coldre = 1; if (!g.t.luz) g.at.ws = [null, null]; } }
  function suspeita(g, x, q) { if (g.est === "caido" || g.est === "preso" || g.est === "alerta") return; g.sus = Math.max(g.sus, .5); g.vai = x; g.motivo = q; if (g.est !== "desconfia") { muda(g, "desconfia"); som("k_botao", X(g.x), .35); } }
  function alarma(g) {
    if (g.est === "caido" || g.est === "preso" || g.est === "alerta") return; muda(g, "alerta"); g.sus = 1; g.semVer = 0; g.cd = .75; g.vai = PK.eu.x; g.at.ws = [{ id: g.t.arma, mag: 30, laser: 1 }, null]; g.at.coldre = 0; g.at.swapT = .3; SFX.clang();
    if (!st.visto) { st.visto = 1; st.vt = 0; PK.pisca(.35); ETAPA.objetivo("ALERTA", "Eles viram você"); diz("DIMO", "Viram você. Acabou a discrição, se defende."); } for (const o of depe()) if (o !== g && Math.abs(o.x - g.x) < 420) suspeita(o, PK.eu.x, "grito");
  }
  /** barulho: quem está perto vai ver o que foi; tiro levanta todo mundo que ouviu */
  function barulho(x, y, r, tiro) { for (const g of depe()) { const d = Math.hypot(g.x - x, g.y - y); if (d > r) continue; if (tiro) alarma(g); else if (g.est !== "alerta") suspeita(g, x, "som"); } }
  /** a pistola que o Dimo entrega. Pouca bala: a mão continua sendo o jeito principal */
  const PISTOLA = "usp", muda_ = () => { const p = S.player, w = p && p.ws[p.cur]; return !!w && (w.id === PISTOLA || !!(window.ARM && ARM.silenciada && ARM.silenciada(w.id))); };
  function recebe() { const p = S.player, w = p.ws[0] = { id: PISTOLA, mag: 12, res: 12, so: 1 }; w.mag = wst(w).mag; p.cur = 0; p.relT = p.swapT = 0; }
  function fere(d, dir, g) {
    if (g.est === "caido" || g.est === "preso") return; g.hp -= g.est === "alerta" ? d : muda_() ? g.hp : d * 2; /* quem não sabe de nada cai com um tiro da pistola calada */ g.at.kick = 3; const x = X(g.x), y = Y(g.y + 60); for (let k = 0; k < 6; k++) S.parts.push({ x, y, vx: dir * rnd(20, 120), vy: rnd(-90, 30), life: .45, max: .45, col: k & 1 ? "#8c1a1a" : "#5c1010", sz: 1, g: 500 }); S.hitN = (S.hitN || 0) + 1;
    if (g.hp <= 0) { st.mortos++; cai(g, dir); PK.marca("DERRUBADO"); } else alarma(g);
  }
  function cai(g, dir, tomba) { g.est = "caido"; g.at.tomba = tomba || 0; g.alvo.vivo = 0; g.at.ges = null; g.at.vx = 0; g.at.face = dir ? -dir : g.at.face; g.at.dead = 1; g.at.ws = [null, null]; try { CINE.som.toca("corpo"); } catch (e) {} }
  // ---------- golpe por trás: dispara de longe, tampa a boca e apaga de um dos quatro jeitos ----------
  /** dur: segundos do fim do golpe | bate: quando acerta (a gravata não tem pancada) | arma: precisa de arma na mão | elmo: serve em quem usa capacete */
  const FIM = { gravata: { dur: 1.5, elmo: 1 }, coronhada: { dur: .62, bate: .25, arma: 1 }, cotovelo: { dur: .66, bate: .3, elmo: 1 }, ombro: { dur: .66, bate: .3, elmo: 1 } };
  const BOCA = .46, VAI = 720, COLA = 13, suave = (u) => u * u * (3 - 2 * u); let ultimo = "", temArma = 0;
  function podePegar() {
    const e = PK.eu; if (golpe || !e.chao || e.gt) return null; let b = null, d = V.pega;
    for (const g of G) { if (g.est !== "calmo" && g.est !== "desconfia") continue; const q = Math.abs(g.x - e.x); if (q < d && Math.abs(g.y - e.y) < 20 && (e.x - g.x) * g.face < 6 && PK.livre([e.x, e.y + 50], [g.x, g.y + 50])) { d = q; b = g; } } return b;
  }
  /** nunca o mesmo jeito duas vezes seguidas; coronhada não é para quem está de capacete */
  function sorteia(g) { const L = Object.keys(FIM).filter((k) => k !== ultimo && (!FIM[k].arma || temArma) && (!g.t.luz || FIM[k].elmo)); return ultimo = L[R() * L.length | 0]; }
  function pega(g, jeito) {
    const e = PK.eu, p = S.player, w = p.ws[0]; temArma = !!w && p.cur !== 2; const k = jeito || sorteia(g), ate = g.x - g.face * COLA; golpe = { g, t: 0, k, x0: e.x, ate, ida: cl(Math.abs(ate - e.x) / VAI, .07, .32), d: g.face, cold: p.coldre }; PK.preso = 1; g.est = "preso"; g.vx = 0; e.rola = 0; e.rot = 0; p.coldre = 1; p.ges = null; SFX.whoosh(true); som("k_pulo", p.x, .4);
  }
  const uma = (n) => golpe[n] ? 0 : golpe[n] = 1;
  function golpeia(dt) {
    const p = S.player, e = PK.eu, q = golpe, g = q.g, d = q.d, f = FIM[q.k], t = q.t += dt; let x = q.ate; p.face = d; p.aim = d > 0 ? 0 : Math.PI; e.vy = 0;
    if (t < q.ida) { const u = t / q.ida, s = 1 - (1 - u) * (1 - u); e.x = q.x0 + (q.ate - q.x0) * s; e.vx = sg(q.ate - q.x0) * 330 * (1 - u * .5); PK.veste(p, e); if (Math.abs(q.ate - q.x0) > 60 && R() < dt * 40) S.parts.push({ x: p.x, y: p.y - 2, vx: -sg(e.vx) * rnd(10, 50), vy: rnd(-30, -6), life: .3, max: .3, col: "#6d6a66", sz: 1, g: 60 }); return; }
    e.vx = 0; const b = t - q.ida, a = b - BOCA; // b: mão na boca; a: o golpe que apaga
    if (uma("n0")) { som("k_mochila", p.x, .7); S.cam.shake = Math.max(S.cam.shake, 1.6); g.at.ws = [null, null]; g.at.coldre = 1; }
    if (a < 0) { p.ges = { k: "boca", r: 2.6, anda: 1 }; g.at.ges = { k: "abafado", r: 2.4, anda: 1 }; const v = Math.sin(cl(b / BOCA, 0, 1) * Math.PI); g.x = q.ate + d * (COLA - 5 * v); x = q.ate - d * 5 * v; } // puxa para trás e segura
    else if (q.k === "gravata") {
      p.ges = { k: "mataleao", r: 1.6, anda: 1 }; const u = cl((a - f.dur * .5) / (f.dur * .5), 0, 1); if (g.est === "preso") g.at.ges = u > .3 ? { k: "apagou", r: 1.3, anda: 1 } : { k: "sufoca", r: 1.6, anda: 1 }; p.agacha = u > .12 ? 1 : 0; g.at.agacha = u > .05 ? 1 : 0; x -= d * 7 * suave(u); g.x = q.ate + d * COLA - d * 7 * suave(u); if (a % .34 < dt && u < .2) som("k_pulo", p.x, .16); if (u > .86 && uma("n2")) cai(g, 0, -d * 26);
    } else {
      const antes = a < f.bate, u = cl(a / f.bate, 0, 1), v = cl((a - f.bate) / (f.dur - f.bate), 0, 1); x += antes ? -d * 9 * suave(u) : -d * 9 * (1 - suave(Math.min(1, v * 5))) - d * 6 * suave(v);
      if (q.k === "coronhada") { p.coldre = 0; p.ges = null; p.cur = 0; p.butMax = .36; p.butT = Math.max(.001, .36 * (1 - (antes ? u * .44 : .44 + v * .56))); } else { const n = q.k === "cotovelo" ? "coto" : "mao"; p.ges = v > .55 ? { k: "ouve", r: 1.6, anda: 1 } : { k: n + (antes && u < .72 ? "Tras" : "Bate"), r: antes && u < .72 ? 3.2 : 5, anda: 1 }; }
      if (g.est === "preso") g.at.ges = antes ? { k: "abafado", r: 2, anda: 1 } : { k: "apagou", r: 4, anda: 1 };
      if (!antes && uma("n1")) { S.hitStop = Math.max(S.hitStop || 0, .055); S.cam.shake = Math.max(S.cam.shake, 3.2); toca(q.k === "coronhada" ? "taco" : "porrada", .6); som("k_osso", p.x, .3); const X0 = X(g.x), Y0 = Y(g.y + (q.k === "ombro" ? 72 : 82)); for (let i = 0; i < 6; i++) S.parts.push({ x: X0, y: Y0, vx: d * rnd(20, 90), vy: rnd(-70, 10), life: .28, max: .28, col: i & 1 ? "#e8dfc8" : "#8d8578", sz: 1, g: 300 }); }
      if (!antes) { g.at.agacha = 1; if (a > f.bate + (q.k === "ombro" ? .2 : .1) && uma("n2")) cai(g, 0, d * (q.k === "ombro" ? 40 : 110)); }
    }
    e.x = x; PK.veste(p, e); if (g.est === "preso") g.at.x = X(g.x);
    if (a >= f.dur) { golpe = null; PK.preso = 0; p.ges = null; p.agacha = 0; p.butT = 0; p.coldre = q.cold; g.at.agacha = 0; if (g.est === "preso") cai(g, 0); st.pegos++; PK.marca("CALADO"); if (!st.d1) { st.d1 = 1; diz("DIMO", "Esse dorme até amanhã. E não viu a sua cara."); } }
  }
  // ---------- cabeça de cada guarda ----------
  const piso = (g, x) => { let a = -800, b = 4300; for (const s of PK.SO) if (s[2] < 88 && s[3] > 10 && s[4]) { if (s[1] <= g.x) a = Math.max(a, s[1] + 14); else if (s[0] >= g.x) b = Math.min(b, s[0] - 14); } return cl(x, a, b); };
  /** anda até x; devolve 1 quando chegou (ou quando não dá para passar) */
  function vaiA(g, x, v, dt) { const a = piso(g, x), d = a - g.x; if (Math.abs(d) < 5) { g.vx = 0; return 1; } g.face = sg(d); g.vx = g.face * v; g.x += g.vx * Math.min(dt, Math.abs(d) / v); return 0; }
  function pensa(g, dt) {
    const e = PK.eu, at = g.at; g.et += dt; g.vx = 0; if (g.est === "caido") return; if (g.est === "preso") { g.at.x = X(g.x); return; }
    const v = golpe && golpe.g !== g && !escondido() ? Math.max(enxerga(g), 0) * 1.4 : enxerga(g); g.semVer = v ? 0 : g.semVer + dt;
    if (g.est !== "alerta") { // enche mais rápido de perto; esvazia devagar
      if (v) { g.sus += dt * (.26 + v * v * 2.5) * (g.est === "desconfia" ? 1.35 : 1); if (g.sus >= 1) alarma(g); else if (g.sus > .45 && g.est === "calmo") suspeita(g, e.x, "vulto"); else if (g.est === "desconfia") g.vai = e.x; } else if (g.est === "calmo") g.sus = Math.max(0, g.sus - dt * .3);
      for (const c of G) if (c.est === "caido" && !g.viu.has(c) && (c.x - g.x) * g.face > 0 && Math.abs(c.x - g.x) < 230 && PK.livre([g.x, V.olho], [c.x, 14])) { g.viu.add(c); if (c.x < 1e9) { suspeita(g, c.x, "corpo"); g.corpo = 1; } }
    }
    if (g.est === "calmo") {
      if (g.rota) { if (g.para > 0) g.para -= dt; else if (vaiA(g, g.rota[g.ir], V.anda, dt)) { g.ir ^= 1; g.para = 1.9; } }
      else if (Math.abs(g.x - g.casa) > 6) vaiA(g, g.casa, V.anda, dt); else { g.face = g.face0; if (g.vira) { g.tv += dt; if (g.tv % (g.vira[0] + g.vira[1]) > g.vira[0]) g.face = -g.face0; } }
      at.ges = g.vx ? null : g.faz === "fone" ? { k: "fone", fala: 1 } : g.faz === "cigarro" ? { k: g.et % 5 < 1.4 ? "traga" : "cigarro" } : g.faz === "conversa" ? { k: (S.t + g.casa) % 7 < 3.5 ? "fala" : "cruza", fala: 1 } : null;
    } else if (g.est === "desconfia") { // para, olha, vai ver, procura, volta
      at.ges = null; if (g.n === 0) { if (Math.abs(g.vai - g.x) > 8) g.face = sg(g.vai - g.x); if (g.et > .9) { g.n = 1; g.et = 0; } } else if (g.n === 1) { if (vaiA(g, g.vai - g.face * (g.motivo === "som" ? 74 : 60), V.anda * 1.15, dt) || g.et > 9) { g.n = 2; g.et = 0; if (g.corpo) { g.corpo = 0; diz("RÁDIO", "Homem caído no depósito. Fecha tudo."); st.corpo = 1; for (const o of depe()) if (o !== g && o.est === "calmo") { o.sus = Math.max(o.sus, .3); } } } }
      else { const q = g.et % 2.6; if (q < dt) g.face = -g.face; if (g.et > 4.4) { g.volta = 1; muda(g, "calmo"); } }
    } else { // alerta: mira, avisa, atira, vai atrás
      const o = PK.peito(), d = Math.abs(e.x - g.x); if (v) { g.vai = e.x; g.face = sg(e.x - g.x) || g.face; } const mx = o[0] - g.x, my = o[1] - g.y - 62; at.ang = Math.atan2(-my, mx); if (v) { g.cd -= dt; if (g.cd < 0) { tiro(g, o); g.k = (g.k || 0) + 1; g.cd = g.k % g.t.raj ? .13 : g.t.cad; } else if (d > 250) vaiA(g, e.x, V.anda, dt); } else { g.cd = Math.max(g.cd, .6); if (g.semVer > .8 && vaiA(g, g.vai, V.corre, dt) && g.semVer > 6) { muda(g, "desconfia"); g.vai = g.x; g.n = 2; } }
    }
    at.x = X(g.x); at.y = at.gy = Y(g.y); at.vx = g.vx / K; at.face = g.face; { const bx = g.est === "alerta" ? 0 : g.est === "desconfia" ? .25 : .72; /* de ronda o cano vai baixo */ at.aim = g.est === "alerta" && g.semVer < .8 ? at.ang : g.face > 0 ? bx : Math.PI - bx; } g.alvo.x = g.x; g.alvo.y = g.y + 48; g.alvo.vivo = 1;
  }
  function tiro(g, o) { const b = [g.x + g.face * 40, g.y + 64], l = Math.hypot(o[0] - b[0], o[1] - b[1]) || 1, a = Math.atan2(o[1] - b[1], o[0] - b[0]) + rnd(-.05, .05), v = 300; S.eproj.push({ k: "bullet", x: X(b[0]), y: Y(b[1]), vx: Math.cos(a) * v, vy: -Math.sin(a) * v, g: 0, life: 3, dmg: 9, rot: 0, pk: 1 }); g.at.fireT = .14; g.at.kick = 3; try { SFX.shot(g.t.arma, cl((X(g.x) - S.cam.x) / VW * 2 - 1, -1, 1)); } catch (e) {} void l; }
  /** quem deu o alerta e continuou de pé chama mais dois, uma vez só */
  function reforco() { if (st.ref || !st.visto || st.vt < 5 || !G.some((g) => g.est === "alerta")) return; st.ref = 1; diz("RÁDIO", "Invasor no depósito. Dois homens descendo."); const x = Math.min(4290, PK.eu.x + 760); const ja = new Set(G.filter((g) => g.est !== "caido" && Math.abs(g.x - PK.eu.x) < 1000).map((g) => g.look)), L = ["tat2", "tat3", "tat1"].filter((l) => !ja.has(l)).concat(["fbp3", "fbp1"].filter((l) => !ja.has(l)), ["tat2", "tat3"]); /* cara nova: nunca dois iguais na mesma briga */ for (const [l, d] of [[L[0], 0], [L[1], 70]]) { const g = guarda(l, x + d, -1); g.y = 0; g.casa = x - 200 + d; alarma(g); } }
  // ---------- pista ----------
  const SOL = () => [[-900, 4500, -700, 0], [-900, 60, 0, 420, "fundo"], [1150, 1330, 68, 420, "duto"], [2150, 2174, 128, 420, "verga"], [3050, 3074, 128, 420, "verga2"], [4320, 4500, 0, 420, "fim"]], PASSA = () => [[2330, 2900, 96, 106]];
  const LUGAR = [[560, 680], [1500, 1620], [1800, 1920], [2230, 2350], [2790, 2910], [3170, 3290], [3560, 3680], [3850, 3960]];
  const T_ = [
    { ate: 1150, cp: 260, o: "Passe pelo homem do telefone", pc: kb("SHIFT") + " corre e faz barulho, " + kb("S") + " agacha. Pelas costas, " + kb("E") + " alcança de longe", toque: "Direcional para baixo agacha. Pelas costas, toque em PEGAR: alcança de longe" },
    { ate: 2160, cp: 1240, o: "Passe pela ronda", pc: "Agachado atrás das caixas ninguém vê você. Espere ele virar", toque: "Agachado atrás das caixas ninguém vê você. Espere ele virar" },
    { ate: 3060, cp: 2190, o: "Passe pelos dois", pc: kb("Q") + " assobia: quem ouve vem ver. Ou suba e passe por cima", toque: "ASSOBIO chama quem ouve. Ou suba e passe por cima" },
    { ate: 9e3, cp: 3090, o: "Chegue até o Dimo", pc: "Um anda, o outro olha para trás de vez em quando", toque: "Um anda, o outro olha para trás de vez em quando" }];
  function povo() {
    for (const g of G) ATOR.sai(g.at); G = []; PK.alvos.length = 0; guarda("fbp1", 900, 1, { faz: "fone" }); guarda("tat1", 1980, -1, { rota: [1410, 2060], ir: 0 }); guarda("fbp2", 2560, 1, { faz: "conversa" }); guarda("tat2", 2632, -1, { faz: "conversa" }); guarda("tat3", 3340, 1, { rota: [3230, 3800], ir: 1 }); guarda("fbp3", 4040, -1, { faz: "cigarro", vira: [4.2, 3.4] });
  }
  const zera = () => { st = { visto: 0, vt: 0, pegos: 0, mortos: 0, ref: 0, trecho: -1, d1: 0, corpo: 0, quedas: st ? st.quedas : 0 }; };
  /** quem cai volta para o começo do trecho; só quem estava dali para a frente volta ao posto */
  function recomeca() { const p = S.player, i = Math.max(0, st.trecho), q = st.quedas + 1; golpe = null; PK.preso = 0; p.ges = null; p.agacha = 0; S.eproj = []; const x = T_[i].cp, fora = G.filter((g) => g.est === "caido" && g.casa < x).map((g) => g.look + g.casa); povo(); for (const g of G) if (fora.includes(g.look + g.casa)) { cai(g, 0); g.at.oculto = 1; g.x = 1e9; } zera(); st.quedas = q; PK.leva(x); recebe(); p.hp = p.maxHp; ETAPA.preto = 1; diz("DIMO", q > 1 ? "De novo. Conta os passos dele antes de andar." : "Quase. Volta e olha primeiro."); }
  const RV = {}; /** ele dispara na frente e o escuro engole: na tela fica o rastro verde do óculos. Reaparece do outro lado */
  function some(dt) { const p = N.p; N.foge += dt; p.vx = Math.min(420, N.foge * 2600) / K; p.x += p.vx * dt; if (N.foge > .62) { ETAPA.preto = 1; ETAPA.rosto = null; /* longe, pelo rádio: rosto normal */ N.foge = 0; p.vx = 0; p.x = X(4200); p.face = -1; p.aim = Math.PI; } }
  /** o Dimo estende a pistola, o Marcos pega e guarda */
  function passa(PL, dt) {
    if (!N || !N.da) return; const t = N.da += dt, p = S.player, a = N.p.pos, d = p.face, u = suave(cl((t - .95) / .3, 0, 1)), v = cl((t - 1.7) / .35, 0, 1); N.p.ges = t < 1.5 ? { k: "entrega", r: 1.4 } : { k: "ouve" }; p.ges = t < .55 ? { k: "ouve" } : t < 1.75 ? { k: "recebe", r: 1.4 } : { k: "ouve", r: 1.3 };
    const o = PONTE.G.texArma(PISTOLA); if (!o || !a || v >= 1 || t < .22) return; const e = PK.eu, m = [e.x + X(0) * K + d * 27, e.y + 66], q = [a.maoP[0] + (m[0] - a.maoP[0]) * u - d * 19 * v, a.maoP[1] + (m[1] - a.maoP[1]) * u - 17 * v]; // cabo virado para quem recebe
    PL.push(ATOR.quad(o, q[0], q[1], 16, .12 - v * .9, { d: d, cor: [1.25, 1.25, 1.3, .04] })); if (u > .5 && !N.pg) { N.pg = 1; som("k_chaves", p.x, .3); som("k_botao", p.x, .5); }
  }
  const CENA = {
    abre() {
      PK.teto = 1; PK.suaviza(1); ETAPA.fase = "furtivo"; PK.monta(SOL(), PASSA(), 260, 0); botoes(); golpe = null; st = null; zera(); ESC = LUGAR; G = []; povo(); saida = 0; ETAPA.rosto = { DIMO: "_missao" }; const p = S.player; N = { p: ATOR.entra(ATOR.novo("dimo2", X(320), { zc: 4, face: -1, aim: Math.PI })), fase: 0 }; ETAPA.ar = Object.assign({}, AR);
      p.ges = { k: "ouve" }; CINE.trava([["DIMO", "Aí dentro é gente do FBP. A escala deles eu sei de cor."], ["MARCOS", "Sabe como?"], ["DIMO", "Sabendo. Entra calado e sai calado. Se te virem, vira tiro."]], { x: X(290), mh: 96, fim: () => { N.da = .001; CINE.trava([["DIMO", "Leva esta. Com silenciador, a sala do lado não escuta."], ["MARCOS", "E quem estiver na mesma sala?"], ["DIMO", "Esse você não pode errar. Eu espero do outro lado."]], { x: X(290), mh: 96, fim: () => { N.da = 0; recebe(); p.ges = null; N.foge = .001; N.p.ges = null; N.p.face = 1; N.p.aim = 0; } }); } });
    },
    passo(dt) {
      const p = S.player, e = PK.eu; if (!PK.on || !e) return; ETAPA.preto = Math.max(0, (ETAPA.preto || 0) - dt * 2.2); for (const w of p.ws) if (w && w.id !== PISTOLA) w.res = 240; asT -= dt; if (st.visto) st.vt += dt;
      if (p.hp < 34 && !PK.acabou) return recomeca();
      // o que faz barulho: correr, cair de alto, atirar, chutar
      passoT -= dt; if (e.chao && !e.baixo && Math.abs(e.vx) > 200 && passoT <= 0) { passoT = .3; barulho(e.x, e.y, 150); } if (e.ev && e.ev.includes("cai")) barulho(e.x, e.y, 210); if ((p.fireT || 0) > Math.max(0, volta || 0) + .02) muda_() ? barulho(e.x, e.y, V.abafado) : barulho(e.x, e.y, V.tiro, 1); volta = p.fireT || 0;
      perto = PK.acabou ? null : podePegar(); if (perto && ke > 0) { pega(perto); ke = 0; } ke = Math.max(0, ke - dt); /* apertou um instante antes da hora: ainda vale */ if (kq && asT <= 0 && !golpe) { asT = 1.4; SFX.assobio(0); if (!e.vx) { p.ges = { k: "traga" }; setTimeout(() => { if (p.ges && p.ges.k === "traga") p.ges = null; }, 500); } let b = null, d = V.assobio; for (const g of depe()) { const q = Math.abs(g.x - e.x); if (g.est !== "alerta" && q < d) { d = q; b = g; } } if (b) suspeita(b, e.x, "som"); } kq = 0;
      if (golpe) golpeia(dt); for (const g of G) { pensa(g, dt); ATOR.tempo(g.at, dt); } if (N) { ATOR.tempo(N.p, dt); if (N.foge) some(dt); else N.p.ges = { k: "cruza" }; } reforco();
      let i = 0; while (i < T_.length - 1 && e.x > T_[i].ate) i++; if (i !== st.trecho) { st.trecho = i; ETAPA.objetivo("DEPÓSITO " + (i + 1) + "/" + T_.length, T_[i].o); } PK.dica(CINE.on || PK.acabou || st.visto && alerta() ? "" : S.input.touch ? T_[i].toque : T_[i].pc); PK.botao(); toque(); PK.acompanha(dt);
      if (!PK.acabou && e.x > 4110 && e.chao && !golpe && !alerta()) fecho(p);
    },
    fecha() { for (const g of G) ATOR.sai(g.at); G = []; if (N) ATOR.sai(N.p); N = null; golpe = null; perto = null; PK.teto = 0; PK.suaviza(0); const p = S.player; if (p) { p.ges = null; p.agacha = 0; } if (eP) eP.style.display = eA.style.display = "none"; PK.desmonta(); },
    pontos: () => [],
    /** o LED da visão noturna: um ponto verde e o rastro quando ele se mexe depressa */
    led(LZ, dt) { const c = N && N.p.pos && ATOR.naCabeca(N.p, 26, 15); if (!c) return; ATOR.rastro(RV, N.p, c, 1, dt, (k) => [.3 * k, 7 * k + 1, .9 * k]); PONTE.G.linha.push({ x: Math.floor(c[0]) + .5, y: Math.floor(c[1]) + .5, z: 4.4, s: .5, c: [.8, 12, 2], a: 1, dx: 0, dy: .5 }); LZ.push({ x: c[0] + N.p.pos.d * 2, y: c[1], z: 9, r: 15, c: [.2, 1, .3], i: .45 }); },
    desenha(PL, LZ, dt, tempo, ve) { CENA.led(LZ, dt); passa(PL, dt);
      const B = X(0) * K, T = PONTE.G.tex; PK.comum(PL, LZ, tempo, B);
      for (const g of G) { const q = g.at.pos; if (!q || !ve(B + g.x - 80, 160, -10)) continue; const d = g.at.face, c = q.cab;
        if (g.t.luz && g.est !== "caido" && g.est !== "preso") { LZ.push({ x: c[0] + d * 70, y: c[1] - 26, z: 30, r: 120, c: g.est === "alerta" ? [1, .5, .4] : [1, .95, .8], i: 1.8, limpo: 1 }); LZ.push({ x: c[0] + d * 150, y: 14, z: 30, r: 130, c: [1, .95, .8], i: 1.3, limpo: 1 }); }
        if (g.est === "caido" || g.est === "preso") continue; const oc = g.est === "calmo" && !g.vx;
        if (g.faz === "fone" && oc) { PL.push(ATOR.quad(ATOR.obj("celular", 6, 11, () => {}), q.maoP[0] + d * 2, q.maoP[1] + 2, q.z + 2, .15 * d, { d, cor: [1.2, 1.3, 1.5, .5] })); LZ.push({ x: q.maoP[0] + d * 6, y: q.maoP[1] + 4, z: q.z + 14, r: 60, c: [.5, .75, 1], i: 1.6 }); }
        if (g.faz === "cigarro" && oc) { const m = q.maoP; PONTE.G.linha.push({ x: m[0] + d * 5, y: m[1] + 3, z: q.z + 3, s: 1.1, c: [6, 2, .5], a: 1, dx: d, dy: 0 }); if (R() < dt * 7) PONTE.G.part.push({ x: m[0] + d * 6, y: m[1] + 6, z: q.z + 3, s: 1.4, cres: 5, nuv: .4, freia: 1, c: [.5, .5, .54], a: .28, vx: rnd(-4, 4), vy: rnd(12, 20), g: -3, vida: 1.6 }); }
        const s = g.est === "alerta" ? 1 : g.sus; if (s > .06) { const t = selo(g.est === "alerta" ? 11 : Math.min(10, s * 10 | 0)), pulo = g.et < .25 && g.est !== "calmo" ? Math.sin(g.et / .25 * Math.PI) * 9 : 0; if (t) PL.push(ATOR.quad(t, c[0], c[1] + 40 + pulo, 60, 0, { cor: [1, 1, 1, .9] })); } }
      if (perto && !golpe && perto.at.pos) { const t = selo("E"), c = perto.at.pos.cab; if (t && !S.input.touch) PL.push(ATOR.quad(t, c[0], c[1] + (perto.sus > .06 ? 58 : 38) + Math.sin(tempo * 6), 60, 0, { cor: [1, 1, 1, .9] })); }
      if (N && N.p.pos) { const c = N.p.pos.cab, d = N.p.face; LZ.push({ x: c[0] + d * 30, y: c[1] + 10, z: 26, r: 62, c: [.86, .94, 1], i: .7, limpo: 1 }); LZ.push({ x: c[0] - d * 40, y: c[1] + 20, z: 12, r: 120, c: [.5, .7, 1], i: 1.6, limpo: 1 }); } void T;
    }
  };
  function fecho(p) { ETAPA.rosto = { DIMO: "_missao" };
    PK.acabou = 1; S.eproj = []; const l = sg(X(4200) - p.x) || 1; p.face = l; p.aim = l > 0 ? 0 : Math.PI; p.coldre = 1; N.p.face = -l; N.p.aim = l > 0 ? Math.PI : 0; N.p.ges = null; p.ges = { k: "ouve" }; PK.dica(""); toque(); if (!st.visto) { ETAPA.objetivo("NINGUÉM VIU", st.pegos ? "Passou calado" : "Passou como se não existisse"); try { CINE.som.toca("impacto"); } catch (e) {} }
    const f = !st.visto && st.mortos ? [["DIMO", "Calado foi. Limpo, não."], ["MARCOS", "Era a cara dele ou a minha."]] : st.visto ? [["DIMO", "O quarteirão inteiro ouviu você."], ["MARCOS", "Eu saí, não saí?"], ["DIMO", "Saiu. Amanhã eles dobram a segurança por sua causa."]] : st.pegos ? [["DIMO", st.pegos > 1 ? "Eles vão acordar com o pescoço doendo e nenhuma história para contar." : "Ele vai acordar com o pescoço doendo e nenhuma história para contar."], ["MARCOS", "Melhor assim."]] : [["DIMO", "Eu estava olhando e quase não vi."], ["MARCOS", "Quase."]];
    setTimeout(() => { if (PK.on) CINE.trava(f, { x: (p.x + X(4200)) / 2, mh: 104, fim: () => { p.ges = null; CENA.fecha(); ETAPA.sai(); PK.premio("invasao"); } }); }, st.visto ? 400 : 1500);
  }
  // ---------- selos em cima da cabeça: feitos em pixel, sem arquivo ----------
  const SE = {}, LET = { "?": ["01110", "11011", "00011", "00110", "01100", "00000", "01100"], "!": ["0110", "0110", "0110", "0110", "0110", "0000", "0110"], E: ["1111", "1000", "1000", "1110", "1000", "1000", "1111"] };
  function selo(n) {
    if (SE[n]) return SE[n]; if (typeof MOTOR === "undefined") return null; const al = n === 11, te = n === "E", l = LET[te ? "E" : al ? "!" : "?"], w = l[0].length, c = document.createElement("canvas"); c.width = w + (te ? 8 : 2); c.height = te ? 13 : 9; const x = c.getContext("2d"), o = te ? 4 : 1, oy = te ? 3 : 1;
    if (te) { x.fillStyle = "#d9bd7c"; x.fillRect(1, 0, c.width - 2, 13); x.fillRect(0, 1, c.width, 11); x.fillStyle = "#14100a"; x.fillRect(1, 1, c.width - 2, 11); } else { x.fillStyle = "#0a0806"; l.forEach((r, j) => { for (let i = 0; i < w; i++) if (+r[i]) x.fillRect(i, j, 3, 3); }); }
    l.forEach((r, j) => { for (let i = 0; i < w; i++) if (+r[i]) { x.fillStyle = te ? "#ffe7b0" : al ? "#ff4a30" : j >= 7 - n * .7 ? "#ffc23a" : "#b9b4a6"; x.fillRect(i + o, j + oy, 1, 1); } }); const g = document.createElement("canvas"), k = 2; g.width = c.width * k; g.height = c.height * k; const y = g.getContext("2d"); y.imageSmoothingEnabled = false; y.drawImage(c, 0, 0, g.width, g.height); return SE[n] = MOTOR.textura(g);
  }
  // ---------- celular ----------
  function botoes() {
    if (eP) return; const f = (t, fn) => { const b = document.createElement("button"); b.className = "fuBotao"; b.textContent = t; document.body.append(b); b.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); fn(); }); return b; }; eP = f("PEGAR", () => { ke = .35; }); eA = f("ASSOBIO", () => { kq = 1; });
    const s = document.createElement("style"); s.textContent = ".fuBotao{position:fixed;z-index:30;width:76px;height:40px;border:0;border-radius:3px;background:#d8ccb0;color:#221c16;font:700 12px Jost,'Segoe UI',sans-serif;letter-spacing:.05em;box-shadow:0 2px 6px #000a;transform:rotate(-2deg);touch-action:none;display:none}body.cinema .fuBotao{display:none!important}"; document.head.append(s);
  }
  function toque() { if (!eP) return; const v = S.input.touch && !CINE.on && !PK.acabou, b = document.getElementById("pkBotao"), r = b && b.getBoundingClientRect(); eA.style.display = v && !perto ? "block" : "none"; eP.style.display = v && perto && !golpe ? "block" : "none"; if (v && r) for (const q of [eA, eP]) { q.style.left = r.left - 10 + "px"; q.style.top = r.top - 46 + "px"; } }
  // ---------- cenário: o depósito ----------
  const AR = { ceu: [.05, .06, .08], chao: [.045, .046, .056], cor: [.05, .056, .074], z0: 260, z1: 2200, k: 1, d: .4, exp: 1.3, tom: [1, 1, 1.02], mh: 206 };
  const pista = (f) => {
    const { ZF, X: X0, parede, chao, bloco, p, luz, L, tex } = f, a = 60, b = 4320;
    chao("t_cimento", -900, 4500, ZF, 74, 0, [.5, 4, .5, .4], [.56, .58, .62, 0]); parede("p_cimento", -900, 4500, 0, 430, ZF, [.36, .4, .46, 0]); parede("p_reboco", -900, 4500, -620, 0, 74, [.22, .22, .25, 0]); parede("p_cimento", -900, 4500, 0, 62, ZF + 1, [.2, .24, .3, 0]); parede("t_cimento", -900, 4500, 62, 66, ZF + 2, [.7, .56, .16, .01]); parede("t_cimento", -900, 4500, 330, 560, 44, [.05, .05, .06, 0]);
    bloco("p_cimento", -900, a, 0, 430, ZF, 60, [.34, .36, .4, 0]); bloco("p_cimento", b, 4500, 0, 430, ZF, 60, [.34, .36, .4, 0]); p("porta-ferro", 110, ZF + 6); p("porta-ferro", 4250, ZF + 6);
    for (let x = 200; x < b; x += 340) bloco("p_cimento", x - 9, x + 9, 0, 330, ZF, ZF + 14, [.42, .46, .52, 0]); for (const y of [268, 288]) bloco("t_cimento", a, b, y, y + 7, -70, -63, [.3, .32, .36, .004]);
    // parede com a passagem baixa e as duas vergas
    bloco("p_cimento", 1150, 1330, 68, 430, ZF, 30, [.46, .5, .56, 0]); bloco("t_cimento", 1146, 1334, 64, 71, ZF, 34, [.86, .68, .18, .01]); luz(1240, 40, 20, 170, [1, .55, .22], 1.5, { limpo: 1 }); for (const x of [2150, 3050]) { bloco("p_cimento", x, x + 24, 128, 430, ZF, 40, [.46, .5, .56, 0]); bloco("t_cimento", x - 3, x + 27, 123, 130, ZF, 43, [.86, .68, .18, .01]); bloco("p_cimento", x, x + 24, 0, 128, ZF, ZF + 16, [.4, .44, .5, 0]); }
    // passarela
    bloco("t_cimento", 2330, 2900, 96, 106, ZF, -6, [.42, .44, .5, .004]); for (const x of [2340, 2615, 2890]) bloco("t_cimento", x - 3, x + 3, 106, 330, -60, -54, [.3, .3, .34, 0]); for (const y of [128, 146]) bloco("t_cimento", 2330, 2900, y, y + 3, -76, -73, [.7, .56, .16, .01]);
    // móveis encostados
    for (const [n, x, z] of [["arquivo", 380, -70], ["arquivo", 424, -70], ["mesa-mapa", 800, -62], ["mochilas-militar", 1000, -66], ["caixa-energia", 1100, ZF + 4], ["tambores-militar", 1440, -62], ["palete", 1720, -60], ["gerador", 2050, -66], ["arquivo", 2470, -70], ["mesa-mapa", 2700, -62], ["extintor", 3010, -60], ["tambores-militar", 3130, -64], ["cama-campanha", 3400, -66], ["palete", 3750, -60], ["arquivo", 4110, -70]]) p(n, x, z);
    // caixas da frente: é atrás delas que se esconde
    for (const [x0, x1] of LUGAR) { p("caixotes-militares", x0 - 12, 52); }
    // luz em poças: entre uma e outra fica escuro
    for (const x of [330, 860, 1420, 1720, 2060, 2590, 2980, 3420, 3780, 4080]) { bloco("t_cimento", x - 1, x + 1, 232, 330, -32, -30, [.2, .2, .22, 0]); luz(x, 96, 60, 260, [.86, .92, 1], 1.7, { limpo: 1 }); luz(x, 222, -20, 320, [.9, .96, 1], 3, { som: x === 2590 ? 1 : 0 }); if (tex.prato) L.push(PONTE.G.plano(tex.prato, X0 + x - 11, 222, -30, {})); } luz(4200, 120, 20, 200, [1, .72, .4], 1.8, { limpo: 1 });
  };
  const abre = (fim) => ETAPA.entraEm("furtivo", "furtivo", CENA, fim || (() => { try { toMenu(); } catch (e) {} }));
  // atalho do teste local: abrir o jogo com #furtivo no endereço
  if (typeof location !== "undefined" && /#furtivo\b/.test(location.hash)) { const t = setInterval(() => { if (!(window.PONTE && PONTE.pronto && window.ETAPA && ETAPA.povoPronto && window.CINE)) return; clearInterval(t); setTimeout(() => { const e = document.getElementById("qmEntry"); if (e) e.remove(); abre(); }, 900); }, 300); }
  return { FIM, pega, selo, abre, pista, CENA, V, guarda, barulho, aperta: (k) => { if (k === "E") ke = .35; else kq = 1; }, dbg: () => ({ G, st, golpe, perto, N }) };
})();
