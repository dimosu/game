// BALANÇO: física do que a pessoa leva solto. Capa e aba de casaco voam, mochila e violão sacodem, corrente e medalha pendem, pompom e asa tremem.
// Cada pedaço tem `fis`: "pano", "bolsa", "pendulo", "mola", "helice", "pluma", "asa" (dobra da raiz para a ponta) ou "corda" (pingente preso em outra peça, dois elos soltos). Sem `fis` o pedaço é duro e segue o osso, como sempre foi.
// O estado é de cada pessoa e sai do que já se vê na tela (posição e lado), então o parceiro da sala balança igual sem mandar nada pela rede.
// Conta por pessoa: até uns 9 pedaços, de 1 a 4 pontos cada. O desenho usa o mesmo atlas e a mesma chamada do corpo.
"use strict";
window.BALANCO = (() => {
  const PI = Math.PI, G = 620, cl = (v, a, b) => v < a ? a : v > b ? b : v, K = 1.5; // K = pontos do ateliê por unidade do jogo
  // osso que carrega -> [nome no esqueleto, ângulo dele com o corpo parado]
  const OSSO = { cabeca: ["cabeca", PI / 2], peito: ["peito", PI / 2], bacia: ["peito", PI / 2], coxa: ["coxaP", -PI / 2], canela: ["canelaP", -PI / 2], pe: ["peP", 0], braco: ["bracoP", -PI / 2], coxaP: ["coxaP", -PI / 2] };
  const PANO = { trava: [-1.25, .3], nos: 3 }, LIM = { pendulo: .9, bolsa: .2, mola: .3, pluma: .5 };
  const rand = (n) => { const v = Math.sin(n * 91.7) * 4375.85; return v - Math.floor(v); };
  /** cada pedaço começa num ponto do balanço, sempre o mesmo, para dois não irem juntos */
  const fase = (q) => rand(q.w + q.h * 7 + q.u * 3) * 6;
  /** desvio máximo: enfeite colado no peito mexe pouco, o que pende da cintura mexe muito */
  const lim = (q) => q.lim || (q.fis === "pendulo" && q.em === "peito" ? .26 : LIM[q.fis] || .3);
  // ---------- vento da rua: sopra para a esquerda, como a chuva e a folha de clima.js, em rajadas. Dentro de casa quase para ----------
  const SOPRO = { clear: 70, garoa: 85, rain: 130, storm: 330, nevoa: 40, vento: 380, cinza: 80, sand: 400 };
  /** força do vento agora, no sentido de quem olha para o lado d: negativo empurra a roupa para trás */
  function vento(t, d) { const C = window.CLIMA, [w, f] = C ? C.agora() : ["clear", 0], b = SOPRO.clear + ((SOPRO[w] || SOPRO.clear) - SOPRO.clear) * (w === "clear" ? 1 : f), raj = .6 + .4 * Math.sin(t * .8) * Math.sin(t * .27 + 1) + .16 * Math.sin(t * 2.3); return -d * b * raj * (1 - .92 * (C ? C.C.dentro : 0)); }
  /** sopro de explosão perto da pessoa: capa, saia, corrente e pluma voam para longe dela e voltam. As ondas são as de fisica.js, em pontos do desenho */
  function sopro(p, d) { const L = window.FISICA && FISICA.ondas; if (!L || !L.length) return 0; const k = 90 / 62, x = p.x * k, y = (322 - p.y) * k + 45; let w = 0; for (const o of L) { const dx = x - o.x, e = Math.abs(dx); if (e < o.r && Math.abs(y - o.y) < o.r && e < o.t * 900) w += (Math.sign(dx) || 1) * o.f * 3.2 * (1 - e / o.r) * Math.exp(-o.t * 4); } return cl(w, -900, 900) * d; }
  // ---------- estado de cada pessoa ----------
  const G_ = new WeakMap();
  const novo = (q, x, y) => ({ x, y, vx: 0, a: 0, va: 0, b: 0, vb: 0, n: elos(q) ? Array.from({ length: elos(q) }, () => ({ a: 0, v: 0 })) : null, fixo: q.fis === "asa", s: fase(q) });
  const elos = (q) => q.fis === "pano" || q.fis === "asa" ? PANO.nos : q.fis === "corda" ? 2 : 0;
  /** começo do quadro: quanto tempo passou e quanto a pessoa andou */
  function pessoa(p) {
    let s = G_.get(p); const t = S.t, d = p.face < 0 ? -1 : 1; if (!s) G_.set(p, s = { t, x: p.x, y: p.y, d, v: 0, vy: 0, ax: 0, ay: 0, f: 0, L: new Map(), dt: 0, w: 0 });
    const dt = t - s.t; if (dt <= 0) { if (dt < 0) s.t = t; s.dt = 0; return s; } const k = Math.min(dt, .05); let vx = (p.x - s.x) / dt * d, vy = -(p.y - s.y) / dt; if (Math.abs(p.x - s.x) > 90 || Math.abs(p.y - s.y) > 120) { vx = vy = 0; } // porta, van e teletransporte não puxam a capa
    vx = cl(vx, -420, 420); vy = cl(vy, -700, 500); if (d !== s.d) { s.v = -s.v; for (const q of s.L.values()) { q.a = -q.a; q.va = -q.va; if (q.n && !q.fixo) for (const o of q.n) { o.a = -o.a; o.v = -o.v; } } }
    const m = Math.min(1, k * 14), v = s.v + (vx - s.v) * m, w = s.vy + (vy - s.vy) * m; s.ax = cl((v - s.v) / k, -1800, 1800); s.ay = cl((w - s.vy) / k, -2600, 2600); s.v = v; s.vy = w; s.f += Math.abs(v) * k / 17; s.w = vento(t, d) + sopro(p, d); s.t = t; s.x = p.x; s.y = p.y; s.d = d; s.dt = k; return s;
  }
  /** um passo da conta de um pedaço. a = ângulo do osso fora do repouso */
  function passo(s, q, o, a) {
    const dt = s.dt; if (!dt) return; const n = dt > .025 ? 2 : 1, h = dt / n, chao = Math.abs(s.vy) < 25 ? Math.min(1, Math.abs(s.v) / 90) : 0, L = Math.max(5, (q.h - q.oy) / K);
    for (let i = 0; i < n; i++) {
      if (q.fis === "pano") { // vento contra quem anda, peso para baixo e cada trecho puxando o seguinte
        const vv = Math.max(120, G + s.ay * .5 - s.vy * 1.1), sopro = Math.sin(s.t * 1.3 + o.s) * 14; let ant = 0; o.n.forEach((e, j) => { const onda = (Math.sin(s.t * 13 - j * 1.5 + o.s) * .5 + Math.sin(s.f * 2 - j * .9) * .5) * Math.abs(s.v) * (.5 + j * .35) + Math.sin(s.t * 9 - j * 1.4 + o.s) * Math.abs(s.w) * (.22 + j * .14), fx = (-s.v * (2.1 + j * .75) + s.w * (.75 + j * .3) - s.ax * .22 - sopro + onda) * (q.peso || 1), alvo = cl(Math.atan2(fx, vv + Math.min(0, s.vy) * .3), PANO.trava[0], q.frente || (q.atras ? .12 : .6)), r = 16 - j * 2.6; e.v += ((alvo - e.a) * r * r * .55 + (j ? (ant - e.a) * 26 : 0) - e.v * r * .8) * h; e.a = cl(e.a + e.v * h, PANO.trava[0] - .15, q.frente || (q.atras ? .2 : .75)); ant = e.a; });
      } else if (q.fis === "asa") { // a raiz puxa e a ponta atrasa. Subindo, o ar empurra a asa para baixo; caindo, ela abre para cima
        let ant = 0; o.n.forEach((e, j) => { const alvo = cl(Math.sin(s.t * 1.9 - j * .7 + o.s) * (.03 + j * .02) + Math.sin(s.t * 8 - j * 1.3) * Math.abs(s.w) * 7e-5 * (j + 1) + s.v * 5e-4 * (1 + j * .5) + s.vy * 6e-4 * (1 + j * .5) + Math.sin(s.f * 2 - j * .9) * chao * (.035 + j * .02), -.42, .42), r = 14 - j * 3; e.v += ((alvo - e.a) * r * r + (j ? (ant - e.a) * 30 : 0) - e.v * r * .75) * h; e.a = cl(e.a + e.v * h, -.5, .5); ant = e.a; });
      } else if (q.fis === "corda") { // pingente: dois elos pendurados na bolsa, cada um puxado pelo de cima e pelo tranco da própria bolsa
        const ax = s.ax * .4 + (o.ax || 0), ay = s.ay * .3 + (o.ay || 0); let ant = 0; o.n.forEach((e, j) => { const L = j ? 7 : 4.5; e.v += ((-Math.sin(e.a) * Math.max(150, G + ay) - Math.cos(e.a) * ax * .55) / L + (s.w - s.v) * (.035 + j * .02) + (j ? (ant - e.a) * 60 : 0) - e.v * (j ? 3 : 3.6)) * h; e.v = cl(e.v, -16, 16); e.a = cl(e.a + e.v * h, j ? ant - 1 : -1.3, j ? ant + 1 : 1.3); ant = e.a; });
      } else if (q.fis === "pendulo") { const m = lim(q), g = G / Math.min(34, L); o.va += (-Math.sin(o.a) * g - s.ax / Math.min(34, L) * .5 - s.v * .05 + s.w * .02 - o.va * 2.6 + Math.sin(s.f * 2 + o.s) * chao * 34) * h; o.a += o.va * h; if (Math.abs(o.a) > m) { o.a = m * Math.sign(o.a); o.va *= -.3; } }
      else { const m = lim(q), r = q.fis === "bolsa" ? 13 : q.fis === "pluma" ? 9 : 19, c = q.fis === "bolsa" ? 5 : q.fis === "pluma" ? 3.4 : 5.4, f = q.fis === "bolsa" ? .012 : .03; // mola: o osso puxa, o pedaço atrasa e volta tremendo
        o.va += (-o.a * r * r + s.ax * f * (q.fis === "bolsa" ? 1 : 1.3) - s.v * (q.fis === "pluma" ? .12 : 0) + s.w * (q.fis === "pluma" ? .1 : 0) + s.vy * (q.fis === "mola" ? .05 : .015) + Math.sin(s.f * 2 + o.s) * chao * (q.fis === "bolsa" ? 11 : 32) + (q.fis === "bolsa" ? 0 : Math.sin(s.t * 2.1 + o.s) * 3) - o.va * c) * h; o.a = cl(o.a + o.va * h, -m, m);
        if (q.fis === "bolsa") { const g = Math.max(0, Math.sin(s.f * 2 + 1)) * chao * 300; o.vb += (-o.b * 330 - s.ay * .32 + g - 60 * chao - o.vb * 13) * h; o.b = cl(o.b + o.vb * h, -2.4, 3); } }
    }
  }
  /** o mesmo balanço em conta fechada, para a prévia dos menus: o laço de quadros se repete sem pulo */
  function menu(q, tipo, t) {
    const an = tipo === "anda" ? 1 : tipo === "corre" ? 2 : 0, w = an ? t * .95 * 2 * PI : t / 3.5 * 2 * PI, s = Math.round(fase(q)), c = { a: 0, b: 0, w: 0, n: null, s };
    if (q.fis === "pano") c.n = Array.from({ length: PANO.nos }, (_, j) => ({ a: an ? -(an * .3 + j * .1) + Math.sin(w * 2 - j * 1.1) * (.06 + j * .035) : -.05 - j * .02 + Math.sin(w - j * .8 + s) * (.045 + j * .03) + Math.sin(w * 2 - j * 1.3) * (.015 + j * .015) }));
    else if (q.fis === "asa") c.n = Array.from({ length: PANO.nos }, (_, j) => ({ a: an * .035 * (1 + j * .5) + Math.sin(w * (an ? 2 : 1) - j * .8 + s) * (.035 + j * .025) * (an ? 1.4 : 1) }));
    else if (q.fis === "corda") c.n = [0, 1].map((j) => ({ a: -an * .1 + Math.sin(w * 2 - j * .9 + s) * (.07 + .1 * an) * (1 + j * .5) }));
    else if (q.fis === "helice") c.w = an ? w * 3 : w * 2; else if (q.fis === "bolsa") { c.a = an ? Math.sin(w * 2 + s) * .05 * an : 0; c.b = an ? Math.max(0, Math.sin(w * 2 + 1)) * an - .4 * an : 0; }
    else { const m = lim(q); c.a = an ? Math.sin(w * 2 + s) * Math.min(m, .13 * an) - (q.fis === "pendulo" ? .05 * an : .06 * an) : Math.sin(w + s) * Math.min(m, .05); } return c;
  }
  /** saia, barra de casaco e poncho dão a volta no corpo: em vez de girar inteiras, a barra escorrega para trás e a cintura fica no lugar */
  const roda = (q) => !!q.roda || !q.atras && q.w >= 22;
  /** em que retalhos o pedaço é desenhado: [linha, altura, coluna, largura, x, y, ângulo], em pontos do ateliê a partir do ponto preso, y para cima */
  function retalhos(q, o, g, a, f) {
    const R = []; if (q.fis === "helice") { const c = Math.max(.16, Math.abs(Math.cos(o.w))), w = Math.max(3, q.w * c), x = cl(q.ox - w / 2, 0, q.w - w); f(0, q.h, x, w, q.ox - x, q.oy, 0, 0, a); return; }
    if (!o.n) { const p = q.fis === "pendulo" ? o.a : a + o.a; f(0, q.h, 0, q.w, q.ox, q.oy, 0, (o.b || 0) * K, p); return; }
    if (q.fis === "corda") { const e = o.n[0].a, L = q.fio; f(0, L + 1, 0, q.w, q.ox, 0, 0, 0, e); f(L, q.h - L, 0, q.w, q.ox, 0, Math.sin(e) * L, -Math.cos(e) * L, o.n[1].a); return; }
    if (q.fis === "asa") { // fatias em pé, da raiz para a ponta, cada uma saindo do fim da anterior
      const e = g + 2, N = o.n.length, T = Math.max(1, q.ox); let x = 0, y = 0; f(0, q.h, Math.floor(q.ox), q.w - Math.floor(q.ox), 0, q.oy, 0, 0, a + o.n[0].a);
      for (let x1 = Math.floor(q.ox); x1 > 0;) { const l = Math.min(e, x1), u = cl((q.ox - x1 + l / 2) / T * N - .5, 0, N - 1), i = Math.floor(u), an = a + o.n[i].a + ((o.n[i + 1] || o.n[i]).a - o.n[i].a) * (u - i), m = Math.min(2, q.w - x1); f(0, q.h, x1 - l, l + m, l, q.oy, x, y, an); x -= Math.cos(an) * l; y -= Math.sin(an) * l; x1 -= l; } return; }
    // pano: fatias deitadas seguindo a curva dos nós
    const T = Math.max(1, q.h - q.oy), N = o.n.length, rd = roda(q); let x = 0, y = 0, y0 = 0; if (q.oy > 0) f(0, Math.min(q.h, q.oy + 1), 0, q.w, q.ox, q.oy, 0, 0, rd ? a : o.n[0].a * .3);
    for (y0 = Math.floor(q.oy); y0 < q.h;) { const h = Math.min(g, q.h - y0), u = cl((y0 + h / 2 - q.oy) / T * N - .5, 0, N - 1), i = Math.floor(u), k = u - i, an = o.n[i].a + ((o.n[i + 1] || o.n[i]).a - o.n[i].a) * k; if (rd) { f(y0, Math.min(h + 1, q.h - y0), 0, q.w, q.ox, 0, x, y, 0); x += Math.sin(an) * h * .5; y -= h; y0 += h; continue; } f(y0, Math.min(h + 1, q.h - y0), 0, q.w, q.ox, 0, x, y, an); x += Math.sin(an) * h; y -= Math.cos(an) * h; y0 += h; }
  }
  const UM = [1, 1, 1];
  /** onde fica o ponto de amarração do pingente: gira e sobe junto com a peça que o carrega */
  const amarra = (q, X, Y, A, b) => [X + (q.dx * Math.cos(A) + q.dy * Math.sin(A)) / K, Y + (q.dx * Math.sin(A) - q.dy * Math.cos(A)) / K + b];
  /** desenha no jogo. p0 = ponto do osso na célula, ao = ângulo do osso */
  function solto(B, s, q, p0, ao, cor, lado = "") {
    const O = OSSO[q.em], a = ao - (q.em === "pe" ? 0 : O[1]), c = Math.cos(a), n = Math.sin(a), k = q.id + lado, pai = q.pai && s.L.get(q.pai.id + lado); let x = p0[0] + q.u * c - q.v * n, y = p0[1] + q.u * n + q.v * c; if (q.pai) { if (!pai || pai.X == null) return; [x, y] = amarra(q, pai.X, pai.Y, pai.A, pai.b); } let o = s.L.get(k); if (!o) { if (s.L.size > 40) s.L.clear(); s.L.set(k, o = novo(q, x, y)); }
    if (o.t !== s.t) { o.t = s.t; if (q.fis === "helice") o.w = (o.w || 0) + s.dt * (5 + Math.abs(s.v) * .09 + Math.abs(s.vy) * .05); else { if (q.pai && s.dt) { const vx = (x - o.x) / s.dt, vy = (y - o.y) / s.dt, m = .4; o.ax = (o.ax || 0) * (1 - m) + cl((vx - (o.px || 0)) / s.dt, -1500, 1500) * m; o.ay = (o.ay || 0) * (1 - m) + cl((vy - (o.py || 0)) / s.dt, -1500, 1500) * m; o.px = vx; o.py = vy; o.x = x; o.y = y; } passo(s, q, o, a); } o.X = x; o.Y = y; o.A = a + o.a; }
    const r = q.p.c, grosso = window.LEVE && LEVE.nivel >= 3 ? 7 : 4;
    retalhos(q, o, grosso, a, (y0, h, x0, w, ox, oy, dx, dy, an) => B.peca([r[0] + x0 * 2, r[1] + y0 * 2, w * 2, h * 2], [ox * 2, oy * 2], B.esc3, x + dx / K, y + dy / K, an, cor || UM));
  }
  /** desenha na prévia: f(coluna, linha, x, y) para cada ponto visível, já com o giro. X, Y = ponto do osso na tela, y para baixo */
  function previa(q, tipo, t, X, Y, ao, ponto) {
    const a = ao - (q.em === "pe" ? 0 : OSSO[q.em][1]), c0 = Math.cos(a), s0 = Math.sin(a), Q = q.pai || q; let PX = X + (Q.u * c0 - Q.v * s0) * K, PY = Y - (Q.u * s0 + Q.v * c0) * K; if (q.pai) { const m = menu(q.pai, tipo, t), [u, v] = amarra(q, 0, 0, a + m.a, m.b); PX += u * K; PY -= v * K; }
    retalhos(q, menu(q, tipo, t), 3, a, (y0, h, x0, w, ox, oy, dx, dy, an) => { if (Math.abs(an) < .03) an = 0; const c = Math.cos(an), s = Math.sin(an), mx = PX + dx, my = PY - dy, r = Math.ceil(Math.hypot(Math.max(ox, w - ox), Math.max(oy, h - oy))) + 1; for (let y = Math.floor(my - r); y <= my + r; y++) for (let x = Math.floor(mx - r); x <= mx + r; x++) { const u = x + .5 - mx, v = y + .5 - my, i = Math.floor(ox + u * c - v * s), j = Math.floor(oy + u * s + v * c); if (i >= 0 && j >= 0 && i < w && j < h) ponto(Math.floor(x0) + i, y0 + j, x, y); } });
  }
  return { vento, sopro, OSSO, pessoa, solto, previa, menu, lim };
})();
