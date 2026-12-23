// ===== PORTA (v29.32): portas e portões pagos com física nos mapas em 2.5D.
// Jeito Terraria (pedido do dono 15/12): fechada, a porta é uma tábua fina vista de lado no vão; ao comprar ela abre
// pra frente, virando a folha inteira (arte Ink do jogo) para o lado oposto de quem abriu, com mola e tranco.
// Portão de ferro na rua: o mesmo, entre dois pilares com murinho dos dois lados (parece portão de verdade).
// A porta de aço da adega continua enrolando pra cima.
// Explosão perto balança a porta aberta e chacoalha a fechada.
const PORTA = (() => {
  const CFG = {
    porta: { k: 150, amort: 13, fina: 5 }, // mola da abertura (passa um pouco do fim e volta), largura fechada
    portao: { k: 110, amort: 11, fina: 5, muro: 46, alto: 30, pilar: 44 },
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
      f.ini = f.fim = f.bateu = 0;
      return;
    }
    const st = d.style || "shutter";
    if (st === "door" || st === "gate" || st === "fence") {
      const C = st === "door" ? CFG.porta : CFG.portao;
      if (!f.ini) {
        f.ini = 1;
        // abre para o lado oposto de quem comprou (jogador mais perto)
        const p = S.player, lf = folha(d), W = lf ? lf.width + 4 : 30;
        f.lado = p && p.x > d.x ? -1 : 1;
        if (livre(d.x, f.lado, W) < W && livre(d.x, -f.lado, W) >= W) f.lado = -f.lado; // nunca abre na frente de perk, arma, loja ou geladeira
        f.v = 2;
        som(st === "door" ? "range" : "corre", d);
      }
      f.v += ((1 - f.a) * C.k - f.v * C.amort) * dt;
      f.a += f.v * dt;
      if (f.a > 1.02 && f.v > 0 && !f.bateu) { f.bateu = 1; som("bate", d); S.cam.shake = Math.max(S.cam.shake, 1.2); }
      if (f.a < 0) { f.a = 0; f.v = Math.abs(f.v) * 0.3; }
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
    // v29.36: fora da tela só a física anda (antes desenhava todas as portas do mapa a cada quadro)
    const cam = S.camX || 0;
    if (d.x < cam - 140 || d.x > cam + VW + 140) return true;
    if (st === "door" || st === "gate" || st === "fence") {
      const portao = st !== "door", C = portao ? CFG.portao : CFG.porta, cx = Math.round(d.x);
      // muro e porta fechada (tábua fina) mudam pouco: desenho guardado por porta (era ~80 fillRect por quadro)
      const R2 = (portao ? C.muro : 0) + 40, ox = cx - R2, oy = yb - h - 16, CW = R2 * 2, CH = h + 18, bx = MAPS[S.mi].box ? MAPS[S.mi].box.x : 0;
      if (portao) g2.drawImage(camada(d, "m" + bx, ox, oy, CW, CH, (x) => muro(x, cx, yb, w)), ox, oy);
      const a = clamp(f.a, 0, 1.12);
      if (a < 0.04 && !tr) g2.drawImage(camada(d, "f", ox, oy, CW, CH, (x) => fina(x, lf, cx, yb, h, C.fina, portao)), ox, oy);
      else if (a < 0.04) fina(g2, lf, cx + tr, yb, h, C.fina, portao);
      else {
        // folha virando de frente: largura cresce da dobradiça (no vão) para o lado de abrir
        const L = f.lado || 1, W = Math.max(C.fina, Math.round(w * a)), hx = cx + L * 2, x = L > 0 ? hx : hx - W;
        sombraFolha(g2, x, yb, W);
        g2.save();
        if (L < 0) { g2.translate(x + W, 0); g2.scale(-1, 1); g2.drawImage(lf, 0, 0, w, h, 0, yb - h, W, h); }
        else g2.drawImage(lf, 0, 0, w, h, x, yb - h, W, h);
        g2.restore();
        // enquanto gira, a folha fica mais escura (de lado pra luz)
        if (a < 0.9) {
          g2.globalAlpha = (0.9 - a) * 0.5;
          g2.fillStyle = "#08060c";
          g2.fillRect(x, yb - h, W, h);
          g2.globalAlpha = 1;
        }
        // dobradiça
        g2.fillStyle = "#14101a";
        for (const yy of [0.18, 0.8]) g2.fillRect(hx - 1, Math.round(yb - h * yy) - 2, 2, 4);
      }
      if (d.sign) placa(g2, d.sign, cx + (f.lado || 1) * -1 * (14 + (d.sign.length * 5 + 5) / 2), yb - h + 22);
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
  // porta fechada vista de lado (tábua fina), com as cores da própria folha
  function camada(d, k, ox, oy, W, H, fn) {
    const c = d._cc && d._cc.de === S.mi ? d._cc : (d._cc = { de: S.mi });
    if (!c[k]) {
      const [cv, x] = mkCanvas(W, H);
      x.translate(-ox, -oy);
      fn(x);
      c[k] = cv;
    }
    return c[k];
  }
  function fina(g2, lf, cx, yb, h, w, ferro) {
    const q = lf._col || (lf._col = lf.getContext("2d").getImageData(lf.width >> 1, 0, 1, lf.height).data), x = cx - (w >> 1);
    g2.fillStyle = "#0c0a10";
    g2.fillRect(x - 1, yb - h - 1, w + 2, h + 1);
    for (let y = 0; y < h; y++) {
      const k = y * 4;
      if (q[k + 3] < 20) continue;
      g2.fillStyle = `rgb(${q[k]},${q[k + 1]},${q[k + 2]})`;
      g2.fillRect(x, yb - h + y, w, 1);
    }
    g2.globalAlpha = 0.35;
    g2.fillStyle = "#fff";
    g2.fillRect(x, yb - h, 1, h);
    g2.globalAlpha = 0.4;
    g2.fillStyle = "#000";
    g2.fillRect(x + w - 1, yb - h, 1, h);
    g2.globalAlpha = 1;
    if (ferro) {
      g2.fillStyle = "#6a6e76";
      for (let y = yb - h + 4; y < yb - 2; y += 9) g2.fillRect(x, y, w, 1);
    } else {
      g2.fillStyle = "#d8b04a";
      g2.fillRect(x + w - 2, Math.round(yb - h * 0.48), 1, 2); // maçaneta
    }
  }
  function sombraFolha(g2, x, yb, W) {
    g2.fillStyle = "rgba(6,4,12,.45)";
    g2.fillRect(x - 1, yb - 1, W + 2, 2);
  }
  // espaço livre (px) saindo do vão para o lado L até a primeira perk, arma de parede, loja ou geladeira do fiado
  function livre(cx, L, max) {
    const m = MAPS[S.mi], ocup = [];
    for (const q of m.perks) if (q.y === G0) ocup.push([q.x - 4, q.x + 32]);
    for (const b of m.buys) if (b.y === G0) ocup.push([b.x - 22, b.x + 22]);
    for (const sp of m.stallSpots || []) ocup.push([sp.x - 6, sp.x + 150]);
    if (m.box && m.box.y === G0) ocup.push([m.box.x - 4, m.box.x + BOX_W + 4]);
    let d = max;
    for (const [a, b] of ocup) {
      if (L > 0 && b > cx && a < cx + 2 + max) d = Math.min(d, a - cx - 2);
      if (L < 0 && a < cx && b > cx - 2 - max) d = Math.min(d, cx - 2 - b);
    }
    return Math.max(0, d);
  }
  // murinho com pilares dos dois lados do portão de ferro da rua
  function muro(g2, cx, yb, w) {
    const C = CFG.portao, R = RNG(cx | 0);
    for (const L of [-1, 1]) {
      const mw = Math.min(C.muro, livre(cx, L, C.muro + 10) - 6);
      const x0 = L > 0 ? cx + 4 : cx - 4 - mw, xp = L > 0 ? cx + 3 : cx - 9;
      // muro: reboco com tijolo aparecendo, faixa suja embaixo e chapéu em cima
      if (mw < 10) { pilar(g2, xp, yb, C); continue; }
      g2.fillStyle = "#151218";
      g2.fillRect(x0 - 1, yb - C.alto - 1, mw + 2, C.alto + 1);
      g2.fillStyle = "#8a8174";
      g2.fillRect(x0, yb - C.alto, mw, C.alto);
      g2.fillStyle = "#6e665c";
      g2.fillRect(x0, yb - 6, mw, 6);
      g2.fillStyle = "#a89f90";
      g2.fillRect(x0 - 1, yb - C.alto - 3, mw + 2, 3);
      g2.fillStyle = "#5e5850";
      g2.fillRect(x0 - 1, yb - C.alto, mw + 2, 1);
      for (let i = 0; i < 4; i++) {
        const bx = x0 + 3 + ((R() * Math.max(1, mw - 14)) | 0), by = yb - C.alto + 4 + ((R() * (C.alto - 14)) | 0);
        g2.fillStyle = "#8a4a32";
        g2.fillRect(bx, by, 7, 3);
        g2.fillRect(bx + 3, by + 4, 7, 3);
        g2.fillStyle = "#6a3626";
        g2.fillRect(bx, by + 3, 10, 1);
      }
      pilar(g2, xp, yb, C);
    }
  }
  function pilar(g2, xp, yb, C) {
    g2.fillStyle = "#151218";
    g2.fillRect(xp - 1, yb - C.pilar - 1, 8, C.pilar + 1);
    g2.fillStyle = "#9a9284";
    g2.fillRect(xp, yb - C.pilar, 6, C.pilar);
    g2.fillStyle = "#b8b0a0";
    g2.fillRect(xp - 1, yb - C.pilar - 3, 8, 3);
    g2.fillStyle = "#7a7266";
    g2.fillRect(xp + 4, yb - C.pilar, 2, C.pilar);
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
      if (S.opened[d.id] && d.style !== "shutter") f.v -= 3 * k;
      else f.sac = Math.max(f.sac, 0.35 * k);
    }
  }
  return { CFG, draw, boom };
})();
