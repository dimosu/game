// ===== PORTA (v29.32): portas e portões pagos com física nos mapas em 2.5D.
// Arte Ink (porta de madeira, portão de ferro de correr, porta de aço de enrolar), de frente.
// Ao comprar: a porta gira na dobradiça vindo pra frente (mola com tranco no batente), o portão corre pra dentro
// do muro com inércia e quica no fim, a porta de aço enrola subindo e dá um tranco lá em cima.
// Explosão perto balança a porta aberta e chacoalha a fechada.
const PORTA = (() => {
  const CFG = {
    porta: { alvo: 1.22, k: 26, amort: 3.2, lim: 1.36, quica: 0.35 },
    portao: { acel: 260, max: 120, quica: 0.3 },
    aco: { acel: 240, max: 150, quica: 0.25, sobra: 6 }
  };
  const ARTE = { door: "porta.g", gate: "portao.g", fence: "portao.g", shutter: "porta-aco.g" };
  const on = (d) => INK.ok && PROF.ON[MAPS[S.mi] && MAPS[S.mi].id];
  const fx = (d) => d.fx || (d.fx = { a: 0, v: 0, o: 0, t: -1, sac: 0, bateu: 0 });
  // folha da porta com a placa (VIP/STAFF) já pintada, uma vez por porta
  function folha(d) {
    if (d.leaf) return d.leaf;
    let id = ARTE[d.style || "shutter"] || "porta-aco.g";
    if (id === "porta.g") {
      const c = INK.cor(d.col || "#6b4426", ["madeira", "roxo", "lata"]);
      if (c !== "madeira" && INK.R["porta." + c + ".g"]) id = "porta." + c + ".g";
    }
    const q = INK.R[id];
    if (!q) return null;
    const [cv, x] = mkCanvas(q[2], q[3]);
    x.drawImage(INK.im, q[0], q[1], q[2], q[3], 0, 0, q[2], q[3]);
    return d.leaf = cv;
  }
  function som(k, d) {
    try {
      if (SFX.porta) SFX.porta(k, clamp((d.x - S.cam.x) / VW * 2 - 1, -1, 1));
    } catch (e) {}
  }
  // física (passo de tempo do próprio jogo)
  function passo(d, f, open, dt) {
    f.sac = Math.max(0, f.sac - dt);
    if (!open) {
      f.a = f.v = f.o = 0;
      f.ini = f.fim = 0;
      return;
    }
    const st = d.style || "shutter";
    if (st === "door") {
      const C = CFG.porta;
      if (!f.ini) { f.ini = 1; f.v = 3.2; som("range", d); }
      f.v += ((C.alvo - f.a) * C.k - f.v * C.amort) * dt;
      f.a += f.v * dt;
      if (f.a > C.lim) {
        f.a = C.lim;
        if (f.v > 0.6) { som("bate", d); S.cam.shake = Math.max(S.cam.shake, 1.5); }
        f.v = -f.v * C.quica;
      }
      if (f.a < 0) { f.a = 0; f.v = Math.abs(f.v) * 0.3; }
    } else if (st === "gate" || st === "fence") {
      const C = CFG.portao, w = folha(d) ? folha(d).width - 6 : 32;
      if (!f.ini) { f.ini = 1; som("corre", d); }
      if (!f.fim) f.v = Math.min(C.max, f.v + C.acel * dt);
      f.o += f.v * dt;
      if (f.o > w) {
        f.o = w;
        if (!f.fim) { f.fim = 1; som("bate", d); S.cam.shake = Math.max(S.cam.shake, 2); }
        f.v = -Math.abs(f.v) * C.quica;
      }
      if (f.fim) { f.v += C.acel * 0.6 * dt; if (Math.abs(f.v) < 4 && f.o >= w - 0.5) f.v = 0; }
    } else {
      const C = CFG.aco, h = (folha(d) ? folha(d).height : 76) - C.sobra;
      if (!f.ini) { f.ini = 1; som("enrola", d); }
      if (!f.fim) f.v = Math.min(C.max, f.v + C.acel * dt);
      f.o += f.v * dt;
      if (f.o > h) {
        f.o = h;
        if (!f.fim) { f.fim = 1; som("bate", d); S.cam.shake = Math.max(S.cam.shake, 1.5); }
        f.v = -Math.abs(f.v) * C.quica;
      }
      if (f.fim) { f.v += C.acel * dt; if (Math.abs(f.v) < 4 && f.o >= h - 0.5) f.v = 0; }
    }
  }
  function draw(g2, d, open) {
    if (!on(d)) return false;
    const lf = folha(d);
    if (!lf) return false;
    const f = fx(d), t = S.t, dt = clamp(f.t < 0 ? 0 : t - f.t, 0, 0.05);
    f.t = t;
    passo(d, f, open, dt);
    const st = d.style || "shutter", w = lf.width, h = lf.height, x0 = Math.round(d.x - w / 2), yb = G0;
    const tr = f.sac > 0 ? Math.round(Math.sin(t * 60) * f.sac * 3) : 0; // chacoalhada de explosão
    if (st === "door") {
      // vão escuro atrás e batente; a folha gira na dobradiça da esquerda vindo pra frente (coluna a coluna)
      g2.fillStyle = "#07060a";
      if (f.a > 0.01) g2.fillRect(x0 + 2, yb - h + 2, w - 4, h - 2);
      const ca = Math.cos(f.a), sa = Math.sin(f.a);
      if (f.a < 0.01) g2.drawImage(lf, x0 + tr, yb - h);
      else for (let u = 0; u < w; u++) {
        const k = 1 + (u / w) * sa * 0.16, X = Math.round(x0 + u * ca), hh = Math.round(h * k), Y = Math.round(yb + (u / w) * sa * 7);
        g2.drawImage(lf, u, 0, 1, h, X, Y - hh, 1 + (ca > 0.5 ? 1 : 0), hh);
      }
      if (f.a > 0.01) {
        // folha virando pra longe da luz: escurece; borda da espessura na ponta
        g2.globalAlpha = clamp(sa * 0.38, 0, 0.4);
        g2.fillStyle = "#08060c";
        const xe = Math.round(x0 + w * ca);
        g2.fillRect(x0, yb - h - 4, Math.max(1, xe - x0 + 1), h + 12);
        g2.globalAlpha = 1;
        const k = 1 + sa * 0.16, hh = Math.round(h * k), Y = Math.round(yb + sa * 7);
        g2.fillStyle = "#1a120c";
        g2.fillRect(xe, Y - hh, 2, hh);
      }
      batente(g2, x0, w, h, yb, "#2a1e16");
      if (d.sign) placa(g2, d.sign, x0 + w + 5 + (d.sign.length * 5 + 5) / 2, yb - h + 22); // na parede, do lado da porta
      return true;
    }
    if (st === "gate" || st === "fence") {
      // corre pra dentro do muro da esquerda (recorte no vão), tremendo um pixel enquanto anda
      const o = Math.round(f.o), bal = f.v > 20 ? ((t * 30) | 0) % 2 : 0;
      g2.save();
      g2.beginPath();
      g2.rect(x0, yb - h - 6, w + 1, h + 8);
      g2.clip();
      g2.drawImage(lf, x0 - o + tr, yb - h - bal);
      g2.restore();
      // trilho e coluna
      g2.fillStyle = "#1e1c22";
      g2.fillRect(x0 - 3, yb - h - 4, 3, h + 4);
      g2.fillRect(x0 + w, yb - h - 4, 3, h + 4);
      g2.fillStyle = "#6a6e76";
      g2.fillRect(x0 - 3, yb - h - 4, 1, h + 4);
      g2.fillRect(x0 + w, yb - h - 4, 1, h + 4);
      g2.fillStyle = "#2a2c32";
      g2.fillRect(x0 - 3, yb - 1, w + 6, 2);
      return true;
    }
    // porta de aço: enrola pra cima (mostra a parte de baixo da cortina subindo pra caixa)
    const o = Math.round(f.o), vis = h - o;
    if (vis > 0) g2.drawImage(lf, 0, o, w, vis, x0 + tr, yb - h, w, vis);
    g2.fillStyle = "#24262c";
    g2.fillRect(x0 - 2, yb - h - 6, w + 4, 7);
    g2.fillStyle = "#6a6e76";
    g2.fillRect(x0 - 2, yb - h - 6, w + 4, 1);
    g2.fillStyle = "#14151a";
    g2.fillRect(x0 - 2, yb - h, w + 4, 1);
    g2.fillStyle = "#1e1c22";
    g2.fillRect(x0 - 2, yb - h, 2, h);
    g2.fillRect(x0 + w, yb - h, 2, h);
    return true;
  }
  // placa (VIP, STAFF) na parede ao lado da porta: não gira com a folha
  function placa(g2, txt, cx, y) {
    const w = txt.length * 5 + 5, x = Math.round(cx - w / 2);
    g2.fillStyle = "#14101a";
    g2.fillRect(x, y - 10, w, 10);
    g2.fillStyle = "#e9e2cf";
    g2.fillRect(x + 1, y - 9, w - 2, 8);
    T(g2, txt, x + 3, y - 8, "#b22a20");
  }
  function batente(g2, x0, w, h, yb, col) {
    g2.fillStyle = col;
    g2.fillRect(x0 - 3, yb - h - 4, 3, h + 4);
    g2.fillRect(x0 + w, yb - h - 4, 3, h + 4);
    g2.fillRect(x0 - 3, yb - h - 4, w + 6, 4);
    g2.fillStyle = shade(col, 0.35);
    g2.fillRect(x0 - 3, yb - h - 4, w + 6, 1);
    g2.fillRect(x0 - 3, yb - h - 4, 1, h + 4);
  }
  // explosão perto: porta aberta balança, fechada chacoalha
  function boom(x, y, r) {
    const m = MAPS[S.mi];
    if (!m || !PROF.ON[m.id]) return;
    for (const d of m.doors) {
      const dx = d.x - x, dist = Math.abs(dx);
      if (dist > r + 60 || Math.abs(y - (G0 - 38)) > 120) continue;
      const f = fx(d), k = 1 - dist / (r + 60);
      if (S.opened[d.id] && d.style === "door") f.v += (dx < 0 ? -1 : 1) * 4 * k;
      else f.sac = Math.max(f.sac, 0.35 * k);
    }
  }
  return { CFG, draw, boom };
})();
