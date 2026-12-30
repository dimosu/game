// MOLEJO: o corpo com peso por cima da pose. O comando continua exato (quem decide onde o corpo está é parkour.js); aqui só o desenho ganha inércia:
// cada osso é um pêndulo preso por músculo à pose. Arrancar, frear, virar, pular, cair e rolar empurram os ossos, que atrasam, passam do ponto e assentam.
// Vale para quem tem P.pk (treino de parkour, missão furtiva, Norduk). No resto do jogo nada aqui roda.
"use strict";
window.MOLEJO = (B, M) => {
  const I = M.id, os = M.os, N = os.length, G2 = B.G2, PI = Math.PI, TAU = PI * 2, S = Math.sin, C = Math.cos, cl = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t;
  const volta = (a) => { a = (a + PI) % TAU; return a < 0 ? a + PI : a - PI; };
  /** w: rapidez do músculo (rad/s) | z: amortecimento (menos de 1 passa do ponto) | l: comprimento do pêndulo em px | v: quanto o vento pega | p: quanto o osso acompanha o atraso do osso pai */
  const TIPO = {
    peito: { w: 11.5, z: .42, l: 95, v: .5, p: 0 }, cabeca: { w: 13, z: .4, l: 80, v: .5, p: .3 }, bacia: { w: 13, z: .5, l: 95, v: .4, p: .5 },
    braco: { w: 9, z: .3, l: 44, v: 1.1, p: .45 }, ante: { w: 10, z: .3, l: 40, v: 1.2, p: .7 }, mao: { w: 13, z: .35, l: 40, v: .8, p: .8 },
    coxa: { w: 10.5, z: .4, l: 60, v: 1, p: .4 }, canela: { w: 9.5, z: .33, l: 46, v: 1.25, p: .65 }, pe: { w: 13, z: .35, l: 46, v: .8, p: .8 }
  };
  const L = os.map((o) => TIPO[o.t] || TIPO.peito), ordem = M.ordem, perna = os.map((o) => /^(coxa|canela|pe)$/.test(o.t)), braco = os.map((o) => /^(braco|ante|mao)$/.test(o.t));
  const novo = (T, d) => ({ a: T.slice(), w: T.map(() => 0), T0: T.slice(), d, vx: 0, vy: 0, ax: 0, ay: 0, gr: 0, dg: 0, ar: 0, qx: 0, qvx: 0, qy: 0, qvy: 0, noAr: 0, arma: 0, aw: 0 });
  /** T: pose pronta (radianos, olhando para +x). o: { gr: giro do corpo inteiro, armado, preso: mãos ocupadas por gesto ou cabo, livre: pernas sem chão }. Devolve o deslocamento da cintura */
  function passo(J, P, T, dt, o) {
    let m = J.mo; const d = P.d; if (!m || !m.a || m.a.length !== N) m = J.mo = novo(T, d); if (!(dt > 0)) return m; dt = Math.min(dt, .05);
    // virou de lado: o corpo de antes continua onde estava no mundo e gira para o lado novo, em vez de trocar de desenho
    if (m.d !== d) { for (let i = 0; i < N; i++) if (!perna[i] || m.ar > .5) { m.a[i] = PI - m.a[i]; m.w[i] = -m.w[i]; m.T0[i] = PI - m.T0[i]; } m.qx = -m.qx; m.qvx = -m.qvx; m.vx = -m.vx; m.ax = -m.ax; m.gr = -m.gr; m.d = d; }
    const vx = P.v * d, vy = o.livre ? P.vy : 0, f = 1 - Math.exp(-dt * 30); m.ax = mix(m.ax, cl((vx - m.vx) / dt, -3200, 3200), f); m.ay = mix(m.ay, cl((vy - m.vy) / dt, -3200, 3200), f);
    const bateu = m.noAr && !P.noAr0 && !o.livre ? cl(-m.vy, 0, 900) : 0; m.vx = vx; m.vy = vy; m.noAr = o.livre ? 1 : 0;
    // giro do corpo: os ossos moram num quadro que gira junto, e sentem quando o giro começa e acaba
    let dg = cl(volta(o.gr - m.gr) / dt, -16, 16); if (!o.gr) dg = 0; const tranco = cl((dg - m.dg) * .3, -3.2, 3.2); m.dg = dg; m.gr = o.gr;
    m.ar += ((o.livre || o.gr ? 1 : 0) - m.ar) * (1 - Math.exp(-dt * (o.livre || o.gr ? 26 : 15)));
    const n = Math.max(1, Math.ceil(dt * 240)), h = dt / n, X = [], fim = [];
    for (let i = 0; i < N; i++) { // a pose que muda depressa (passada, mortal) puxa o músculo junto
      const v = cl(volta(T[i] - m.T0[i]) / dt, -14, 14); X[i] = v; if (!braco[i] || !o.armado) m.w[i] -= tranco * (perna[i] ? 1 : braco[i] ? 1.1 : .35); if (bateu) m.w[i] += bateu * (L[i] === TIPO.peito ? -.0034 : os[i].t === "cabeca" ? -.006 : braco[i] ? (os[i].t === "braco" ? -.006 : .008) : 0); m.T0[i] = T[i];
    }
    const solto = o.livre ? 1 : 0, rola = o.gr && !o.livre ? 1 : 0, vento = solto * 2.9;
    for (let s = 0; s < n; s++) for (const i of ordem) {
      const q = L[i], ip = os[i].ip, duro = (o.preso && braco[i] ? 2.6 : 1) * (rola ? 1.5 : 1) * (o.preso && !perna[i] ? 1.5 : 1), W = q.w * duro, z = Math.min(1, q.z * (duro > 1 ? 1.5 : 1)), g = m.a[i] + o.gr;
      // no chão o peso já está na pose; no ar sobra o vento contra o movimento, e a freada ou o tranco do pai
      let fx = -m.ax * (solto ? .5 : 1), fy = solto ? 0 : -m.ay * .4; fx -= vx * vento * q.v; fy -= vy * vento * q.v * .8; if (rola) fy -= 620;
      const alvo = T[i] + (ip >= 0 ? volta(m.a[ip] - T[ip]) * q.p : 0), e = volta(alvo - m.a[i]), torque = (C(g) * fy - S(g) * fx) / q.l;
      m.w[i] = cl(m.w[i] + (W * W * e - 2 * z * W * (m.w[i] - X[i] * .82) + torque) * h, -26, 26); m.a[i] += m.w[i] * h;
      // junta não dobra ao contrário: vale o limite do osso ou o da pose, o que for mais aberto
      if (ip >= 0 && os[i].lim) { const l = os[i].lim, r = volta(m.a[i] - m.a[ip] - l[0]), t = volta(T[i] - T[ip] - l[0]), lo = Math.min(l[1] * G2, t), hi = Math.max(l[2] * G2, t); if (r < lo) { m.a[i] += lo - r; m.w[i] = Math.max(m.w[i], m.w[ip]) * .5; } else if (r > hi) { m.a[i] += hi - r; m.w[i] = Math.min(m.w[i], m.w[ip]) * .5; } }
    }
    // cintura: na freada segue um pouco para a frente e volta; no pouso afunda e devolve
    m.qvy -= bateu * .16; { const kx = 150, cx = 13, ky = 230, cy = 15, fx = solto || rola ? 0 : -m.ax * .62; for (let s = 0; s < n; s++) { m.qvx += (fx - kx * m.qx - cx * m.qvx) * h; m.qx = cl(m.qx + m.qvx * h, -8, 8); m.qvy += (-ky * m.qy - cy * m.qvy) * h; m.qy = cl(m.qy + m.qvy * h, -15, 3); } }
    // braços com arma: vão juntos, como uma peça só, para a mira não sair do lugar
    { const ab = T[I.bracoP] + o.gr, fx = -m.ax * (solto ? .5 : 1) - vx * vento * .25, fy = -vy * vento * .5 - bateu * 22; for (let s = 0; s < n; s++) { m.aw += (-190 * m.arma - 13 * m.aw + (C(ab) * fy - S(ab) * fx) / 90) * h; m.arma = cl(m.arma + m.aw * h, -.17, .17); } }
    for (let i = 0; i < N; i++) { if (perna[i] || os[i].t === "bacia") fim[i] = T[i] + volta(m.a[i] - T[i]) * m.ar; else if (braco[i] && o.armado) { fim[i] = T[i] + m.arma; m.a[i] = fim[i]; m.w[i] = m.aw; } else fim[i] = m.a[i]; }
    // no chão a perna é da passada; o que o corpo sente ali vem pela cintura
    if (m.ar < .04) for (let i = 0; i < N; i++) if (perna[i]) { m.a[i] = T[i]; m.w[i] = X[i] * .6; }
    m.fim = fim; return m;
  }
  return { passo, TIPO, volta };
};
