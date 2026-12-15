// ===== EVT (v29.32): acontecimentos raros no fundo da cidade, como se o apocalipse estivesse rolando em outra área.
// Casa que explode e fica pegando fogo, tiroteio com traçantes no céu, explosão ao longe, fogos de aviso,
// sinalizador e helicóptero com holofote. Aleatórios e espaçados (pedido do dono: nunca toda hora).
// Nascem atrás das casas do fundo (andam com elas) e são desenhados em pixel, sem borrar.
const EVT = (() => {
  const CFG = {
    primeiro: [25, 55], // segundos de partida até o primeiro
    intervalo: [55, 150], // entre um e outro
    max: 2, // ao mesmo tempo (o fogo de uma casa dura bastante)
    pesos: { casa: 3, tiroteio: 3, explosao: 2, fogos: 2, sinalizador: 2, helicoptero: 1 }
  };
  let ev = [], prox = 0, ult = -1, sky = new WeakMap();
  const rr = (a, b) => a + Math.random() * (b - a);
  const on = (m) => PROF.ON[m.id] && (S.mode === "play" || S.mode === "over") && !fxReduced();
  const leve = () => QUAL.tier >= 2;
  // Presos no mundo, logo atrás das casas do próprio mapa: as chamas e a fumaça sobem por trás dos telhados,
  // e quem volta ao lugar ainda vê a casa queimando.
  const COL = mkCanvas(1, VH);
  function topo(src, col) {
    try {
      COL[1].clearRect(0, 0, 1, VH);
      COL[1].drawImage(src, col, 0, 1, VH, 0, 0, 1, VH);
      const d = COL[1].getImageData(0, 0, 1, VH).data;
      for (let i = 0; i < VH; i++) if (d[i * 4 + 3] > 200) return i;
    } catch (e) {}
    return VH;
  }
  // altura do telhado do próprio mapa na coluna x do mundo (o céu começa acima dele)
  function ceu(L, wx) {
    wx = Math.round(wx);
    for (const t of L.mainT || []) if (wx >= t.x && wx < t.x + t.w) return topo(t.c, wx - t.x);
    return 0;
  }
  // fumaça em pixel: discos pré-desenhados por raio e tom
  const PUF = {};
  function puf(r, tom) {
    const k = r + "|" + tom;
    if (PUF[k]) return PUF[k];
    const t = mkCanvas(r * 2 + 2, r * 2 + 2), x = t[1];
    x.fillStyle = tom;
    for (let dy = -r; dy <= r; dy++) {
      const w = Math.floor(Math.sqrt(r * r - dy * dy));
      x.fillRect(r + 1 - w, r + 1 + dy, w * 2 + 1, 1);
    }
    return PUF[k] = t[0];
  }
  const FUMO = ["#1a161c", "#2a2428", "#3a3236", "#4a4246"], FUMO_N = ["#5a3e3a", "#5e4c52", "#6a5c64", "#7a6e78"];
  function novo(L, camX) {
    const tot = Object.values(CFG.pesos).reduce((a, b) => a + b, 0);
    let r = Math.random() * tot, tipo = "casa";
    for (const k in CFG.pesos) if ((r -= CFG.pesos[k]) < 0) { tipo = k; break; }
    // procura uma coluna com céu aparecendo por cima das casas (dentro de casa não tem)
    let x = null, y = 0;
    for (let k = 0; k < 10 && x == null; k++) {
      const wx = Math.round(camX + rr(VW * 0.1, VW * 0.9)), t = ceu(L, wx);
      if (t > 36 && t < VH - 70) { x = wx; y = t; }
    }
    if (x == null) return false;
    const l = { x0f: (cx) => Math.round(cx), x0: Math.round(camX) };
    const e = { tipo, l, x, y: y + 4, t: 0, p: [], f: [], dur: 12, ok: 0 };
    if (tipo === "casa") e.dur = rr(55, 90);
    if (tipo === "explosao") e.dur = 22;
    if (tipo === "tiroteio") {
      e.dur = rr(7, 13);
      e.x2 = e.x + Math.round(rr(60, 140)) * (Math.random() < 0.5 ? -1 : 1);
      e.y2 = Math.max(30, Math.min(VH - 70, ceu(L, e.x2) + 3));
      e.nx = 0.3;
    }
    if (tipo === "fogos") { e.dur = 9; e.nx = 0.2; e.n = 3 + (Math.random() * 4 | 0); }
    if (tipo === "sinalizador") e.dur = 14;
    if (tipo === "helicoptero") {
      e.dur = 40;
      e.dir = Math.random() < 0.5 ? 1 : -1;
      e.x = l.x0 + (e.dir > 0 ? -30 : VW + 30);
      e.hy = Math.round(rr(34, 70));
    }
    ev.push(e);
    return true;
  }
  const pan = (X) => clamp(X / VW * 2 - 1, -1, 1) * 0.6;
  function som(k, X, atraso) {
    try {
      if (SFX.longe) SFX.longe(k, pan(X), atraso || 0);
    } catch (e) {}
  }
  function passo(e, dt, X0) {
    e.t += dt;
    const n = leve() ? 0.5 : 1;
    if (e.tipo === "casa" || e.tipo === "explosao") {
      if (!e.ok) {
        e.ok = 1;
        e.flash = 1;
        som("boom", X0, rr(0.5, 1.2)); // o som chega depois da luz
        for (let i = 0; i < 18 * n; i++) e.p.push({ x: e.x, y: e.y - 4, vx: rr(-70, 70), vy: rr(-150, -60), v: 1, c: Math.random() < 0.5 ? "#140e10" : "#3a2a22" });
        for (let i = 0; i < 10 * n; i++) e.f.push({ x: e.x + rr(-6, 6), y: e.y - rr(2, 12), r: 3 + (Math.random() * 4 | 0), vy: rr(-14, -6), vx: rr(-6, 6), a: 0, life: rr(4, 8), k: 2 });
      }
      e.flash = Math.max(0, (e.flash || 0) - dt * 2.2);
      // fogo e fumaça: a casa fica queimando, o fogo diminui no fim
      const vivo = e.tipo === "casa" ? clamp((e.dur - e.t) / 15, 0, 1) : clamp(1 - e.t / 3, 0, 1);
      e.fogo = vivo;
      if (Math.random() < dt * (e.tipo === "casa" ? 3.2 : 1.5) * n * (0.3 + vivo)) {
        const w = AMB.wind || 0.5;
        e.f.push({ x: e.x + rr(-8, 8), y: e.y - 8, r: 3 + (Math.random() * 3 | 0), vy: rr(-16, -9), vx: w * rr(2, 6), a: 0, life: rr(7, 12), k: 0 });
      }
    } else if (e.tipo === "tiroteio") {
      if (e.t > e.nx) {
        // rajada de um dos dois lados, traçante cruzando baixo ou subindo pro céu
        const de = Math.random() < 0.5, ox = de ? e.x : e.x2, oy = (de ? e.y : e.y2) - 3, alvo = de ? e.x2 : e.x;
        const k = 3 + (Math.random() * 6 | 0), ceu = Math.random() < 0.6;
        for (let i = 0; i < k; i++) {
          const ang = ceu ? (alvo > ox ? rr(-1.3, -0.5) : rr(-2.6, -1.8)) : Math.atan2(-rr(30, 70), alvo - ox), sp = rr(260, 340);
          e.p.push({ x: ox, y: oy, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, v: 0.5, d: i * 0.09, c: Math.random() < 0.7 ? "#ffd27a" : "#ff6a4a", tr: 1, ox, oy });
        }
        som("tiro", ox - e.x + X0, rr(0.3, 0.7));
        e.nx = e.t + rr(0.6, 1.8);
      }
    } else if (e.tipo === "fogos") {
      if (e.t > e.nx && e.n > 0) {
        e.n--;
        e.p.push({ x: e.x + rr(-20, 20), y: e.y - 2, vx: rr(-10, 10), vy: rr(-105, -85), v: rr(1.6, 2), c: "#fff3c4", sobe: 1 });
        e.nx = e.t + rr(0.4, 1.1);
      }
    } else if (e.tipo === "sinalizador") {
      if (!e.ok) {
        e.ok = 1;
        e.p.push({ x: e.x, y: e.y - 2, vx: rr(-8, 8), vy: -110, v: 99, c: "#ff3a2a", flare: 1 });
      }
    } else if (e.tipo === "helicoptero") {
      e.x += e.dir * 34 * dt;
      if (Math.random() < dt * 0.5) som("heli", X0, 0);
    }
    // partículas (detritos, traçantes, fogos, sinalizador)
    for (const p of e.p) {
      if (p.d > 0) { p.d -= dt; continue; }
      p.v -= dt;
      if (p.flare) {
        p.vy = Math.min(p.vy + 60 * dt, 9);
        p.vx *= 1 - dt;
        if (Math.random() < dt * 10) e.f.push({ x: p.x, y: p.y, r: 1, vy: -3, vx: (AMB.wind || 0.5) * 4, a: 0, life: 4, k: 1 });
      } else if (!p.tr) p.vy += (p.sobe ? 45 : 160) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.sobe && p.vy > -40 && !p.pop) {
        p.pop = 1;
        p.v = 0;
        const cor = ["#ff4a6a", "#ffd84a", "#7aff8a", "#7ac8ff", "#fff3c4"][Math.random() * 5 | 0];
        for (let i = 0; i < 14 * n; i++) {
          const a = i / (14 * n) * 6.283;
          e.p.push({ x: p.x, y: p.y, vx: Math.cos(a) * rr(34, 50), vy: Math.sin(a) * rr(34, 50), v: rr(0.8, 1.3), c: cor, faisca: 1 });
        }
        e.flash = 0.35;
        e.fx = p.x;
        e.fy = p.y;
        som("fogo", 0, rr(0.6, 1));
      }
      if (p.faisca) { p.vx *= 1 - dt * 2; p.vy = p.vy * (1 - dt * 2) + 20 * dt; }
    }
    e.p = e.p.filter((p) => p.v > 0 || p.d > 0);
    for (const f of e.f) {
      f.a += dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.vx += (AMB.wind || 0.5) * dt * 1.5;
    }
    e.f = e.f.filter((f) => f.a < f.life);
    if (e.tipo === "casa" || e.tipo === "explosao") e.flash = Math.max(e.flash || 0, 0);
    else if (e.flash) e.flash = Math.max(0, e.flash - dt * 2);
  }
  function desenha(g2, e, X0) {
    const noite = (S.period || "noite") === "noite", tarde = S.period === "tarde";
    // clarão no céu (aditivo)
    if (e.flash > 0.01 || e.fogo > 0) {
      g2.globalCompositeOperation = "lighter";
      const r = 30 + 60 * (e.flash || 0) + 18 * (e.fogo || 0);
      g2.globalAlpha = clamp((e.flash || 0) * (noite ? 0.9 : 0.5) + (e.fogo || 0) * (noite ? 0.35 : tarde ? 0.18 : 0.1) * (0.85 + 0.15 * Math.sin(S.t * 13)), 0, 1);
      g2.drawImage(tintGlow(e.tipo === "fogos" ? "#fff0c0" : "#ff8a3a"), Math.round((e.fx != null ? e.fx : e.x) - e.l.x0 - r), Math.round((e.fy != null ? e.fy : e.y) - r), r * 2, r * 2);
      g2.globalAlpha = 1;
      g2.globalCompositeOperation = "source-over";
    }
    const X = (x) => Math.round(x - e.l.x0);
    // fumaça (atrás do fogo)
    for (const f of e.f) {
      const k = f.a / f.life, r = Math.min(16, Math.round(f.r + k * (f.k === 1 ? 4 : 13)));
      g2.globalAlpha = (f.k === 1 ? 0.35 : 0.85) * (1 - k * k);
      const tom = f.k === 1 ? "#8a7a7e" : noite && k < 0.18 && e.fogo > 0 ? "#7a3a26" : (noite ? FUMO_N : FUMO)[Math.min(3, (k * 4) | 0)];
      g2.drawImage(puf(r, tom), X(f.x) - r - 1, Math.round(f.y) - r - 1);
    }
    g2.globalAlpha = 1;
    // bola de fogo e chamas
    if (e.tipo === "casa" || e.tipo === "explosao") {
      const b = clamp(1 - e.t / 0.7, 0, 1);
      if (b > 0) {
        const r = Math.round(6 + (1 - b) * 18);
        g2.drawImage(puf(r, "#ff7a1a"), X(e.x) - r - 1, e.y - r - 4);
        g2.drawImage(puf(Math.max(1, r - 4), "#ffd84a"), X(e.x) - Math.max(1, r - 4) - 1, e.y - Math.max(1, r - 4) - 4);
      }
      if (e.fogo > 0) {
        const w = Math.round(18 * e.fogo) + 2;
        for (let i = -w; i <= w; i += 2) {
          const h = Math.round((4 + 7 * Math.abs(Math.sin(S.t * 9 + i * 1.7)) + (w - Math.abs(i)) * 0.8) * e.fogo);
          if (h <= 0) continue;
          g2.fillStyle = "#c8301a";
          g2.fillRect(X(e.x) + i, e.y - h, 2, h);
          g2.fillStyle = "#ff9a2a";
          g2.fillRect(X(e.x) + i, e.y - Math.round(h * 0.6), 2, Math.round(h * 0.6));
          if (h > 4) {
            g2.fillStyle = "#ffe07a";
            g2.fillRect(X(e.x) + i, e.y - Math.round(h * 0.3), 1, Math.round(h * 0.3));
          }
        }
      }
    }
    if (e.tipo === "helicoptero") {
      const hx = X(e.x), hy = e.hy;
      g2.fillStyle = noite ? "#0a0810" : "#2a2a34";
      g2.fillRect(hx - 8, hy, 14, 5);
      g2.fillRect(hx - 6, hy - 1, 9, 1);
      g2.fillRect(e.dir > 0 ? hx - 18 : hx + 6, hy + 1, 12, 2);
      g2.fillRect(hx - 6, hy + 6, 11, 1);
      g2.fillRect(hx - 13 + ((S.t * 30) | 0) % 3 * 3, hy - 3, 26, 1);
      if ((S.t * 2 | 0) % 2) { g2.fillStyle = "#ff3a2a"; g2.fillRect(hx - 7 * e.dir, hy + 1, 1, 1); }
      if (noite) {
        // holofote varrendo os telhados
        const ang = Math.sin(S.t * 0.7 + e.x * 0.01) * 0.35, bx = hx + Math.round(Math.tan(ang) * 70);
        g2.globalCompositeOperation = "lighter";
        g2.globalAlpha = 0.18;
        g2.fillStyle = "#fff3c4";
        g2.beginPath();
        g2.moveTo(hx, hy + 4);
        g2.lineTo(bx - 9, hy + 74);
        g2.lineTo(bx + 9, hy + 74);
        g2.fill();
        g2.globalAlpha = 1;
        g2.globalCompositeOperation = "source-over";
      }
    }
    // partículas
    for (const p of e.p) {
      if (p.d > 0) continue;
      const px = X(p.x), py = Math.round(p.y);
      if (p.tr) {
        // traçante: risco curto na direção do tiro + clarão da boca
        const k = 1 / Math.hypot(p.vx, p.vy);
        g2.globalCompositeOperation = "lighter";
        g2.fillStyle = p.c;
        for (let s = 0; s < 12; s++) {
          g2.globalAlpha = 1 - s / 13;
          g2.fillRect(Math.round(p.x - p.vx * k * s) - e.l.x0, Math.round(p.y - p.vy * k * s), s < 3 ? 2 : 1, s < 3 ? 2 : 1);
        }
        g2.globalAlpha = 1;
        g2.globalCompositeOperation = "source-over";
        if (p.v > 0.42) {
          g2.fillStyle = "#fff3c4";
          g2.fillRect(X(p.ox) - 1, Math.round(p.oy) - 1, 2, 2);
        }
      } else if (p.flare) {
        g2.globalCompositeOperation = "lighter";
        g2.globalAlpha = 0.45 + 0.1 * Math.sin(S.t * 20);
        g2.drawImage(tintGlow("#ff3a2a"), px - 34, py - 34, 68, 68);
        g2.globalAlpha = 1;
        g2.globalCompositeOperation = "source-over";
        g2.fillStyle = "#ffe0d0";
        g2.fillRect(px, py, 2, 2);
      } else if (p.faisca || p.sobe) {
        // fogos: rastro do foguete e faíscas que brilham (aditivo), 2 px no começo
        g2.globalCompositeOperation = "lighter";
        g2.globalAlpha = p.faisca ? clamp(p.v * 1.2, 0, 1) : 1;
        g2.fillStyle = p.c;
        const sz = p.faisca && p.v > 0.7 ? 2 : 1;
        g2.fillRect(px, py, sz, sz);
        if (p.sobe) for (let s = 1; s < 5; s++) { g2.globalAlpha = 1 - s / 5; g2.fillRect(Math.round(px - p.vx * 0.012 * s), Math.round(py - p.vy * 0.012 * s), 1, 1); }
        g2.globalAlpha = 1;
        g2.globalCompositeOperation = "source-over";
      } else {
        g2.fillStyle = p.c;
        g2.fillRect(px, py, 2, 2);
      }
    }
  }
  // chamado no render logo antes das casas do fundo (elas cobrem a base do fogo)
  function draw(g2, L, m, camX) {
    if (!on(m)) return;
    const t = S.t;
    if (ult < 0 || t < ult - 1) { ev = []; prox = t + rr(CFG.primeiro[0], CFG.primeiro[1]); }
    const dt = clamp(t - (ult < 0 ? t : ult), 0, 0.1);
    ult = t;
    if (S.mode === "play" && t >= prox) {
      // sem céu à vista (dentro de casa) tenta de novo daqui a pouco
      prox = ev.length < CFG.max && !novo(L, camX) ? t + rr(6, 12) : t + rr(CFG.intervalo[0], CFG.intervalo[1]);
    }
    for (const e of ev) {
      e.l.x0 = e.l.x0f(camX);
      passo(e, dt, e.x - e.l.x0);
      if (e.x - e.l.x0 > -120 && e.x - e.l.x0 < VW + 120) desenha(g2, e, 0);
    }
    ev = ev.filter((e) => e.t < e.dur || e.f.length || e.p.length);
  }
  // força um acontecimento (teste/QA): EVT.ja("casa")
  function ja(tipo) {
    const L = LAYERS[S.mi], w = CFG.pesos;
    if (!L) return false;
    CFG.pesos = { [tipo]: 1 };
    const r = novo(L, S.camX || 0);
    CFG.pesos = w;
    prox = S.t + rr(CFG.intervalo[0], CFG.intervalo[1]);
    return r;
  }
  const dbg = (X) => ceu(LAYERS[S.mi], (S.camX || 0) + X);
  return { CFG, draw, ja, dbg, get lista() { return ev; } };
})();
