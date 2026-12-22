/* ==== MAPA.LUZES v29.63: tipos de luz do criador de mapas, escuro e cor da sombra por cômodo, climas prontos ====
   Tudo sai do mapa (JSON) e do relógio da partida: nada a mais vai pela rede e os dois jogadores veem a mesma luz. */
MAPA.LUZES = (() => {
  const RAD = Math.PI / 180, num = (v, a, b, d) => { v = v == null || v === "" ? NaN : +v; return isFinite(v) ? Math.round(clamp(v, a, b)) : d; };
  const cor1 = (v, d) => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : d;
  // r alcance; ab abertura do facho em graus (na janela, a largura em px); ang para onde aponta (0 = para baixo, positivo = direita);
  // fe quanto o facho aparece no ar (%); anda = tem movimento próprio, com velocidade; so = é só a luz, sem aparelho
  const TIPOS = {
    lampada: { nome: "Lâmpada", r: 100, cor: "#ffd58a" },
    fluoro: { nome: "Luz branca", r: 100, cor: "#ffd58a" },
    brilho: { nome: "Só o brilho", r: 100, cor: "#ffd58a", so: 1 },
    pendente: { nome: "Luminária de mesa de bar", r: 190, cor: "#ffd08a", cone: 1, ab: 80, ang: 0, fe: 45, fio: 1 },
    refletor: { nome: "Refletor", r: 260, cor: "#fff1d6", cone: 1, ab: 45, ang: 30, fe: 50 },
    canhao: { nome: "Canhão de show", r: 300, cor: "#ff3d8b", cone: 1, ab: 22, ang: 0, fe: 90, anda: 1 },
    arandela: { nome: "Arandela de parede", r: 110, cor: "#ffc98a", ab: 70, fe: 25 },
    chao: { nome: "Luz de chão", r: 200, cor: "#8a5aff", cone: 1, ab: 50, ang: 180, fe: 45 },
    janela: { nome: "Luz pela janela", r: 230, cor: "#a8c0ff", cone: 1, ab: 46, ang: 35, fe: 50 },
    vela: { nome: "Vela", r: 70, cor: "#ffb056" },
    lampiao: { nome: "Lampião", r: 120, cor: "#ffbf6a", fio: 1 },
    fogo: { nome: "Clarão de fogo", r: 150, cor: "#ff8a3a", so: 1 },
    tv: { nome: "Clarão de TV", r: 120, cor: "#8fc0ff", so: 1 },
    giro: { nome: "Giroflex", r: 240, cor: "#ff2a2a", cor2: "#2a5aff", ab: 55, fe: 55, anda: 1 },
    globo: { nome: "Globo de espelhos", r: 170, cor: "#ffffff", cor2: "#ff3d8b", fe: 100, anda: 1, fio: 1 },
    laser: { nome: "Laser de baile", r: 300, cor: "#3dff6a", cor2: "#3dff6a", cone: 1, ab: 70, ang: 0, fe: 100, anda: 1 },
    estrobo: { nome: "Estrobo", r: 240, cor: "#ffffff", anda: 1 }
  };
  const novo = (t) => TIPOS[t] && !/^(lampada|fluoro|brilho)$/.test(t);
  // a mesma escala da luz animada: nada pisca mais que 2,6 vezes por segundo, por causa de quem é sensível
  const HZ = [0, 0.35, 0.6, 1, 1.7, 2.6];

  /** Item de luz conferido campo por campo. Só guarda o que foge do padrão do tipo. */
  function limpa(i, x, fios) {
    const t = Object.prototype.hasOwnProperty.call(TIPOS, i.t) ? i.t : "lampada", D = TIPOS[t];
    const o = { k: "luz", t, x, y: num(i.y, 60, G0, 214), r: num(i.r, 20, 600, D.r), cor: cor1(i.cor, D.cor), fio: fios.indexOf(i.fio) >= 0 ? i.fio : "" };
    const poe = (k, a, b, d) => { const v = num(i[k], a, b, d); if (v !== d) o[k] = v; };
    poe("f", 10, 150, 100);
    if (i.nf === 1 || i.nf === 2) o.nf = i.nf;
    if (!novo(t)) return o;
    if (D.cone) poe("ang", -180, 180, D.ang);
    if (D.ab) poe("ab", 8, t === "janela" ? 160 : 140, D.ab);
    if (D.fe) poe("fe", 0, 150, D.fe);
    if (D.cor2) o.cor2 = cor1(i.cor2, D.cor2);
    if (D.anda) o.vel = num(i.vel, 1, 5, 3);
    if (i.so && !D.so) o.so = 1;
    return o;
  }
  const val = (o, k) => o[k] == null ? TIPOS[o.t][k] || 0 : o[k];
  /** A luz do item como o jogo guarda em m.lights. */
  function doMapa(o, an) {
    const i = 0.85 * (o.f || 100) / 100;
    if (!novo(o.t)) return { x: o.x, y: o.y, r: o.r, c: o.cor, i, fl: o.t === "lampada" ? "bulb" : o.t === "fluoro" ? "fluoro" : void 0, neon: o.t === "brilho" ? 1 : void 0, an };
    return { x: o.x, y: o.y, r: o.r, c: o.cor, i, lz: o, cheio: 1, an };
  }

  // ---------------------------------------------------------------- figuras do facho
  const CON = new Map();
  /** Facho apontado para baixo a partir do meio da folha; sem cor = branco. Degraus de força, não degradê, para combinar com o pixel. */
  function facho(ab, cor) {
    ab = Math.round(ab / 4) * 4 || 4;
    const k = ab + "|" + (cor || "");
    let c = CON.get(k), x;
    if (c) return c;
    const N = 192, M = N / 2;
    if (CON.size > 160) CON.clear();
    [c, x] = mkCanvas(N, N);
    if (cor) { x.drawImage(facho(ab), 0, 0); x.globalCompositeOperation = "source-in"; x.fillStyle = cor; x.fillRect(0, 0, N, N); }
    else {
      const im = x.createImageData(N, N), meia = ab / 2 * RAD;
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const u = i - M + 0.5, v = j - M + 0.5, d = Math.hypot(u, v) / M, a = Math.abs(Math.atan2(u, v)) / meia;
        if (d >= 1 || a >= 1) continue;
        const lado = a < 0.6 ? 1 : a < 0.8 ? 0.68 : 0.34, q = Math.ceil((1 - d) * 10) / 10, p = (j * N + i) * 4;
        im.data[p] = im.data[p + 1] = im.data[p + 2] = 255; im.data[p + 3] = 255 * lado * Math.min(1, q * 1.25);
      }
      x.putImageData(im, 0, 0);
    }
    CON.set(k, c);
    return c;
  }
  function poeFacho(c, x, y, ang, ab, r, cor) { c.save(); c.translate(x, y); c.rotate(-ang * RAD); c.drawImage(facho(ab, cor), -r, -r, r * 2, r * 2); c.restore(); }
  const redondo = (c, x, y, r, cor) => c.drawImage(cor ? tintGlow(cor) : GLOW, x - r, y - r, r * 2, r * 2);
  /** Quadros de luz que a janela joga no cômodo: duas folhas de vidro, com a sombra do caixilho no meio. */
  function vidros(c, o, x, y, cor, al) {
    const w = val(o, "ab"), tan = Math.tan(clamp(val(o, "ang"), -75, 75) * RAD), n = 12, h = o.r / n;
    c.fillStyle = cor || "#fff";
    for (let k = 0; k < n; k++) {
      const y0 = k * h, dx = y0 * tan, q = w * (1 + k * 0.05) / 2;
      c.globalAlpha = clamp(al * (1 - k / n), 0, 1);
      for (const s of [-1, 1]) { const a = x + dx + (s < 0 ? -q : 2); c.beginPath(); c.moveTo(a, y + y0); c.lineTo(a + q - 2, y + y0); c.lineTo(a + q - 2 + h * tan, y + y0 + h); c.lineTo(a + h * tan, y + y0 + h); c.fill(); }
    }
  }
  /** Fachos do momento: [ângulo, abertura, alcance, cor, força]. */
  function fachos(o, t, cor) {
    const ab = val(o, "ab"), a = val(o, "ang"), z = HZ[o.vel || 3];
    switch (o.t) {
      case "canhao": return [[a + 38 * Math.sin(t * z * 1.3 + o.x * 0.05), ab, o.r, cor, 1]];
      case "arandela": return [[0, ab, o.r, cor, 1], [180, ab, o.r, cor, 0.9]];
      case "giro": return [[0, cor], [Math.PI, o.cor2]].map(([f, k]) => { const q = Math.cos(t * z * Math.PI + f); return [q > 0 ? 90 : -90, ab, Math.max(8, o.r * Math.abs(q)), k, Math.abs(q)]; });
      default: return [[a, ab, o.r, cor, 1]];
    }
  }
  /** Tremor de vela, fogo e televisão e o liga e desliga do estrobo. */
  function tremor(o, t) {
    const s = (a, b) => Math.sin(t * a + o.x * b);
    if (o.t === "vela") return 0.84 + 0.1 * s(7, 1) + 0.06 * s(17, 3);
    if (o.t === "lampiao") return 0.93 + 0.05 * s(5, 1) + 0.02 * s(13, 2);
    if (o.t === "fogo") return 0.76 + 0.14 * s(8, 1) + 0.1 * s(15, 2);
    if (o.t === "tv") return 0.72 + 0.16 * Math.round(2 * s(2.1, 1)) / 2 + 0.12 * s(5.3, 2);
    if (o.t === "estrobo") return t * HZ[o.vel || 3] % 1 < 0.3 ? 1 : 0.04;
    return 1;
  }
  /** Desenha a forma da luz l. cor vazia = recorta o escuro; com cor = soma a cor. lim = [x0, x1, y0, y1] na tela. */
  function forma(c, l, x, i, t, cor, lim) {
    const o = l.lz;
    i *= tremor(o, t);
    if (i < 0.02) return;
    c.save();
    if (lim) { c.beginPath(); c.rect(lim[0], lim[2], lim[1] - lim[0], lim[3] - lim[2]); c.clip(); }
    if (o.t === "janela") { vidros(c, o, x, l.y + 12, cor, i); c.globalAlpha = clamp(i * 0.7, 0, 1); redondo(c, x, l.y, val(o, "ab") * 0.9, cor); }
    else if (o.t === "laser" || o.t === "globo") { c.globalAlpha = clamp(i * 0.6, 0, 1); redondo(c, x, l.y, o.t === "globo" ? o.r : 40, cor); }
    else if (TIPOS[o.t].ab) {
      for (const f of fachos(o, t, l.c)) { c.globalAlpha = clamp(i * f[4], 0, 1); poeFacho(c, x, l.y, f[0], f[1], f[2], cor && f[3]); }
      c.globalAlpha = clamp(i * 0.8, 0, 1); redondo(c, x, l.y, Math.min(34, l.r * 0.3), cor);
    } else { c.globalAlpha = clamp(i, 0, 1); redondo(c, x, l.y, l.r, cor); }
    c.restore();
  }
  /** O que se vê no ar e no chão, por cima de tudo: facho, poça de luz, laser e pontinhos do globo. */
  function noAr(c, m, l, x, i, t, lim) {
    const o = l.lz, fe = val(o, "fe") / 100;
    i *= tremor(o, t);
    if (i < 0.03) return;
    c.save();
    c.globalCompositeOperation = "lighter";
    if (lim) { c.beginPath(); c.rect(lim[0], lim[2], lim[1] - lim[0], lim[3] - lim[2]); c.clip(); }
    if (o.t === "laser") {
      const a = val(o, "ang"), ab = val(o, "ab"), z = HZ[o.vel || 3];
      for (let k = 0; k < 7; k++) {
        const g = (a + ab / 2 * Math.sin(t * z * 1.7 + k * 0.9) * (k % 2 ? 1 : -1) + (k - 3) * ab / 14) * RAD, cr = k % 2 ? o.cor2 : l.c, X = x + Math.sin(g) * o.r, Y = l.y + Math.cos(g) * o.r;
        c.strokeStyle = cr;
        for (const [w, al] of [[3, 0.22], [1, 0.9]]) { c.lineWidth = w; c.globalAlpha = clamp(al * fe * i, 0, 1); c.beginPath(); c.moveTo(x, l.y); c.lineTo(X, Y); c.stroke(); }
      }
    } else if (o.t === "globo") {
      const z = HZ[o.vel || 3];
      for (let k = 0; k < 54; k++) {
        const g = k * 2.39996 + t * z * 0.7, q = Math.cos(g);
        if (q < 0.05) continue;
        const v = (k % 9 - 2) / 6, X = x + Math.sin(g) * o.r * 1.5, Y = l.y + v * o.r * 0.95 + 10;
        c.globalAlpha = clamp(0.85 * q * fe * i, 0, 1); c.fillStyle = k % 3 ? l.c : o.cor2; c.fillRect(Math.round(X), Math.round(Y), k % 2 ? 4 : 3, 3);
      }
    } else if (o.t === "janela") vidros(c, o, x, l.y + 12, l.c, 0.26 * fe * i);
    else if (TIPOS[o.t].ab) for (const f of fachos(o, t, l.c)) {
      c.globalAlpha = clamp(0.42 * fe * f[4] * i, 0, 1);
      if (fe > 0) poeFacho(c, x, l.y, f[0], f[1], f[2], f[3]);
      // poça de luz onde o facho bate no piso
      const h = MAPA.pisoAbaixo(m, l.x, l.y) - l.y, d = h / Math.cos(f[0] * RAD);
      if (Math.abs(f[0]) < 70 && h > 8 && d < f[2]) { const w = Math.min(f[2], d * Math.tan(Math.min(70, f[1] / 2) * RAD) * 1.25 + 8), k = 1 - d / f[2]; c.globalAlpha = clamp(0.75 * k * i, 0, 1); c.drawImage(tintGlow(f[3]), x + h * Math.tan(f[0] * RAD) - w, l.y + h - 7, w * 2, 18); }
    }
    c.restore();
  }

  // ---------------------------------------------------------------- escuro do cômodo
  const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.substr(i, 2), 16));
  /** Cor e força do escuro de um cômodo com ajuste próprio, ou nada. */
  function escuro(s, A, dk) {
    if (!s || s.esc == null && !s.tom) return null;
    const T = s.tom && rgb(s.tom), a = s.esc != null ? s.esc / 100 * 0.97 : Math.max(dk, 0.5);
    return "rgba(" + (T ? T.map((v, i) => Math.round(v * 0.32 + A[i] * 0.2)) : A).join(",") + "," + a.toFixed(3) + ")";
  }
  function limpaSala(o, s) {
    const e = num(s.esc, 0, 100, null), t = cor1(s.tom, "");
    if (e != null) o.esc = e;
    if (t) o.tom = t;
    return o;
  }
  /** No jogo: troca o escuro dos cômodos com ajuste próprio, antes de as luzes recortarem. */
  function amb(c, m, camX, A, dk) {
    m.rooms.forEach((r, i) => {
      const f = escuro(m.criador.salas[i], A, dk), a = Math.max(0, r.x0 - 6 - camX), b = Math.min(VW, r.x1 + 6 - camX);
      if (!f || b <= a) return;
      c.clearRect(a, 0, b - a, VH); c.fillStyle = f; c.fillRect(a, 0, b - a, VH);
    });
  }
  /** No jogo: fachos visíveis, depois da luz. */
  function fachosNoAr(c, m, camX) {
    if (QUAL.tier >= 2) return;
    for (const l of m.lights) {
      if (!l.lz || l.i < 0.03) continue;
      const x = l.x - camX;
      if (x < -l.r * 1.6 || x > VW + l.r * 1.6) continue;
      noAr(c, m, l, x, l.i, S.t, limTela(LUZ.lim(l), camX));
    }
  }
  const limTela = (L, camX) => L && [Math.max(-20, L[0] - camX), Math.min(VW + 20, L[1] - camX), Math.max(-20, L[2]), Math.min(VH + 20, L[3])];

  // ---------------------------------------------------------------- luz ao vivo na tela do criador
  /** A mesma conta do jogo num retângulo do mapa, sem precisar montar a partida. c já está em coordenadas do mapa. */
  let FO = null;
  function pinta(c, m, j, x0, larg, t) {
    const q = Math.min(0.5, 1500 / larg), W = Math.max(2, Math.ceil(larg * q)), H = Math.ceil(VH * q), V = MAPA.VIDA;
    if (!FO) FO = [mkCanvas(W, H), mkCanvas(W, H)];
    for (const f of FO) if (f[0].width !== W || f[0].height !== H) { f[0].width = W; f[0].height = H; }
    const [[ec, e], [tc1, k]] = FO, per = j.periodo || "noite", pc = CONFIG.periods[per], noite = per === "noite";
    const A = hex(noite ? m.amb : PERIOD_MOOD[per].amb), dk = noite ? Math.max(m.dark, pc.dark) : pc.dark;
    for (const g of [e, k]) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, W, H); g.setTransform(q, 0, 0, q, -x0 * q, 0); g.imageSmoothingEnabled = true; }
    e.fillStyle = `rgba(${A[0]},${A[1]},${A[2]},${dk})`; e.fillRect(x0, 0, larg, VH);
    m.rooms.forEach((r, i) => {
      const f = escuro(j.salas[i], A, dk), a = r.x0 - 6, w = r.w + 12;
      if (r.x1 < x0 || r.x0 > x0 + larg) return;
      if (f) { e.clearRect(a, 0, w, VH); e.fillStyle = f; e.fillRect(a, 0, w, VH); }
      else if (!r.T.out && LUZ.CFG.dentro[per]) { e.fillStyle = `rgba(${A[0]},${A[1]},${A[2]},${LUZ.CFG.dentro[per]})`; e.fillRect(a, 0, w, VH); }
      if (r.T.out) { const G = e.createLinearGradient(0, 0, 0, VH); G.addColorStop(0, "rgba(0,0,0,.78)"); G.addColorStop(0.55, "rgba(0,0,0,.5)"); G.addColorStop(1, "rgba(0,0,0,.18)"); e.globalCompositeOperation = "destination-out"; e.fillStyle = G; e.fillRect(a, 0, w, VH); e.globalCompositeOperation = "source-over"; }
    });
    e.globalCompositeOperation = "destination-out"; k.globalCompositeOperation = "lighter";
    const todas = m.lights.concat(m.perks.map((p) => ({ x: p.x + 14, y: p.y - 50, r: 66, c: PERKS[p.id].glow, i: 0.6, neon: 1 }))), vivas = [];
    for (let l of todas) {
      if (l.x + l.r * 1.6 < x0 || l.x - l.r * 1.6 > x0 + larg) continue;
      const r = m.rooms.find((q) => l.x >= q.x0 - 6 && l.x < q.x1 + 6);
      let i = l.i, cr = l.c, L = null;
      if (l.an) { i *= V.forca(l.an.a, l.an.v, t, l.an.f); if (l.an.a === "cores") cr = V.corDaVez(l.an.c, l.an.c2, V.passo(l.an.v, t)); }
      if (!l.cheio) i *= r && !r.T.out ? Math.max(pc.lamps, LUZ.CFG.lampDentro) : pc.lamps;
      if (r) { L = [r.x0 - 6, r.x1 + 6, -20, VH + 20]; for (const a of r.andares || []) if (l.x >= a.x0 - 4 && l.x <= a.x1 + 4) { if (l.y > a.y + 4) L[2] = Math.max(L[2], a.y + 9); else L[3] = Math.min(L[3], a.y + 1); } }
      l = Object.assign({}, l, { c: cr, i });
      if (l.lz) { forma(e, l, l.x, i, t, "", L); forma(k, l, l.x, i * 0.3, t, cr, L); vivas.push([l, L]); continue; }
      for (const [g, cor, al, rr] of [[e, "", 1, 1], [k, cr && cr !== "#fff" ? cr : 0, l.neon ? 0.32 : 0.16, l.neon ? 0.9 : 0.8]]) {
        if (cor === 0) continue;
        g.save(); if (L) { g.beginPath(); g.rect(L[0], L[2], L[1] - L[0], L[3] - L[2]); g.clip(); }
        g.globalAlpha = clamp(al * i, 0, 1); redondo(g, l.x, l.y, l.r * rr, cor); g.restore();
      }
    }
    c.save();
    c.imageSmoothingEnabled = true;
    c.globalAlpha = 1; c.drawImage(ec, x0, 0, larg, VH);
    c.globalCompositeOperation = "lighter"; c.drawImage(tc1, x0, 0, larg, VH);
    for (const [l, L] of vivas) noAr(c, m, l, l.x, l.i, t, L);
    c.restore();
  }

  // ---------------------------------------------------------------- aparelhos
  const O_ = "#120e14", FERRO = "#3a3e48", FERRO2 = "#6a707c";
  /** Lata do refletor girada para onde ele aponta, pixel a pixel, sem borrar. */
  function lata(c, x, y, ang, w, h, k) {
    const s = Math.sin(-ang * RAD), q = Math.cos(-ang * RAD), R = Math.ceil(Math.hypot(w, h));
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const u = i * q + j * s, v = -i * s + j * q; // desfaz o giro
      if (Math.abs(u) > w / 2 || v < -h || v > 1) continue;
      const b = Math.abs(u) > w / 2 - 1 || v < -h + 1;
      P.r(c, x + i, y + j, 1, 1, v > -1.5 ? k : b ? O_ : u < 0 ? FERRO2 : FERRO);
    }
  }
  /** Desenha o aparelho da luz o. teto: de onde ele pende. */
  function aparelho(c, o, x, teto, fio) {
    if (o.so || TIPOS[o.t].so) return;
    const y = o.y, k = o.cor, r = (a, b, w, h, q) => P.r(c, x + a, y + b, w, h, q), pende = (b) => fio(o.fio || "fio", x, teto, y + b);
    switch (o.t) {
      case "pendente": pende(-9); r(-2, -11, 4, 3, O_); for (let i = 0; i < 9; i++) { r(-3 - i, -9 + i, 7 + i * 2, 1, O_); if (i) r(-2 - i, -9 + i, 5 + i * 2, 1, i < 3 ? "#5a8a6a" : "#2f5f46"); } r(-12, 0, 25, 1, O_); r(-3, 0, 7, 2, k); r(-1, 0, 3, 2, "#ffffff"); break;
      case "refletor": case "canhao": { const g = o.t === "canhao", a = val(o, "ang"), cima = Math.abs(a) > 90; if (!cima) { if (o.fio) pende(-14); else r(-5, -17, 11, 3, O_); r(-1, -15, 3, 12, FERRO); } else { r(-7, 8, 15, 3, O_); r(-1, 0, 3, 9, FERRO); } lata(c, x, y, a, g ? 9 : 14, g ? 17 : 10, k); r(-1, -4, 2, 2, "#c0c4cc"); break; }
      case "arandela": r(-3, -7, 7, 14, O_); r(-2, -6, 5, 12, FERRO2); r(-6, -2, 13, 4, O_); r(-5, -1, 11, 2, "#c8a25a"); r(-4, -4, 9, 2, k); r(-4, 2, 9, 2, k); break;
      case "chao": r(-8, 0, 17, 6, O_); r(-7, 1, 15, 4, FERRO); r(-7, 1, 15, 1, FERRO2); r(-5, -1, 11, 2, k); r(-2, -1, 5, 1, "#ffffff"); break;
      case "janela": { const w = val(o, "ab"), a = -(w >> 1) - 3; r(a, -18, w + 6, 34, O_); r(a + 1, -17, w + 4, 32, "#6a4a30"); r(a + 3, -15, w, 28, k); r(a + 3, -15, w, 9, shade(k, 0.3)); r(-1, -15, 2, 28, "#4a3220"); r(a + 3, -2, w, 2, "#4a3220"); r(a - 2, 15, w + 10, 3, O_); r(a - 1, 15, w + 8, 1, "#8a6a48"); break; }
      case "vela": r(-5, 6, 11, 3, O_); r(-4, 6, 9, 1, "#8a8e96"); r(-2, -3, 5, 9, "#e8dcc0"); r(-2, -3, 1, 9, "#fff6e0"); r(2, -1, 1, 4, "#c8b890"); r(0, -5, 1, 2, "#2a1a14"); r(-1, -9, 3, 4, k); r(0, -11, 1, 3, k); r(0, -8, 1, 3, "#ffffff"); break;
      case "lampiao": pende(-13); P.line(c, x - 5, y - 6, x, y - 12, O_); P.line(c, x + 5, y - 6, x, y - 12, O_); r(-5, -8, 11, 3, O_); r(-4, -8, 9, 1, "#a83a2a"); r(-4, -5, 9, 10, k); r(-1, -3, 3, 7, "#ffffff"); r(-4, -5, 1, 10, O_); r(4, -5, 1, 10, O_); r(-6, 5, 13, 5, O_); r(-5, 6, 11, 2, "#a83a2a"); break;
      case "giro": r(-10, 5, 21, 4, O_); r(-9, 5, 19, 1, FERRO2); r(-9, -4, 9, 9, O_); r(1, -4, 9, 9, O_); r(-8, -3, 8, 8, k); r(1, -3, 8, 8, o.cor2); r(-7, -2, 2, 5, "#ffffff"); r(2, -2, 2, 5, "#ffffff"); break;
      case "globo": pende(-9); r(-2, -11, 5, 3, O_); for (let j = -9; j <= 9; j++) { const w = Math.floor(Math.sqrt(90 - j * j)); r(-w, j, w * 2 + 1, 1, O_); if (w > 1) for (let i = -w + 1; i < w; i++) r(i, j, 1, 1, j % 3 === 0 || i % 3 === 0 ? "#5a6070" : (i * 7 + j * 5 + 90) % 11 < 3 ? "#ffffff" : i + j < 0 ? "#c8d0dc" : "#8a92a4"); } break;
      case "laser": if (o.fio) pende(-6); r(-8, -7, 17, 9, O_); r(-7, -6, 15, 6, FERRO); r(-7, -6, 15, 1, FERRO2); r(-1, 1, 3, 2, k); r(5, -4, 1, 1, "#ff3a2a"); break;
      case "estrobo": if (o.fio) pende(-7); r(-13, -7, 27, 13, O_); r(-12, -6, 25, 11, "#4a4e58"); r(-10, -4, 21, 7, "#e8eef4"); for (let i = -7; i < 10; i += 5) r(i, -4, 1, 7, "#8a92a0"); break;
    }
  }

  // ---------------------------------------------------------------- climas prontos
  const esp = (w, passo, fn) => { const n = Math.max(1, Math.round(w / passo)); return Array.from({ length: n }, (_, i) => fn(Math.round((i + 0.5) * w / n), i, n)); };
  const L = (t, x, y, q) => Object.assign({ k: "luz", t, x, y }, q), ALTO = CEIL + 40;
  /** nome, escuro (0 a 100), cor da sombra e as luzes para um cômodo de largura w. */
  const CLIMAS = [
    { id: "boteco", nome: "Boteco", esc: 62, tom: "", faz: (w) => esp(w, 190, (x) => L("pendente", x, 196)) },
    { id: "baile", nome: "Baile funk", esc: 80, tom: "#5a1a8a", faz: (w) => esp(w, 170, (x, i) => L("canhao", x, ALTO, { cor: ["#ff3d8b", "#3ee6ff", "#8a5aff", "#ffd84a"][i % 4], ang: i % 2 ? 18 : -18 })).concat(L("laser", Math.round(w / 2), ALTO + 6, { cor: "#3dff6a", cor2: "#3ee6ff" })) },
    { id: "globo", nome: "Discoteca", esc: 74, tom: "#3a2a7a", faz: (w) => esp(w, 380, (x) => L("globo", x, ALTO + 22, { r: 190 })).concat(esp(w, 260, (x, i) => L("chao", x, G0 - 5, { cor: i % 2 ? "#ff3d8b" : "#3ea6ff" }))) },
    { id: "palco", nome: "Palco", esc: 86, tom: "", faz: (w) => [-1, 0, 1].map((s) => L("refletor", Math.round(w / 2 + s * Math.min(200, w * 0.32)), ALTO, { ang: -s * 32, cor: s ? "#fff1d6" : "#ffffff", ab: 34, r: 300, fe: 80 })) },
    { id: "neon", nome: "Neon", esc: 72, tom: "#1a2a7a", faz: (w) => esp(w, 170, (x, i) => L("brilho", x, 190, { cor: i % 2 ? "#ff3d8b" : "#3ee6ff", r: 120 })).concat(esp(w, 300, (x, i) => L("arandela", x, 220, { cor: i % 2 ? "#3ee6ff" : "#ff3d8b" }))) },
    { id: "luar", nome: "Luar", esc: 78, tom: "#2a4a8a", faz: (w) => esp(w, 230, (x) => L("janela", x, 180)) },
    { id: "tarde", nome: "Fim de tarde", esc: 48, tom: "#7a3a1a", faz: (w) => esp(w, 230, (x) => L("janela", x, 180, { cor: "#ffb056", ang: 52, r: 260, f: 120, fe: 90 })) },
    { id: "velas", nome: "À luz de velas", esc: 88, tom: "#3a1a0a", faz: (w) => esp(w, 120, (x, i) => L("vela", x, i % 2 ? 262 : 250, { r: 84 })) },
    { id: "hospital", nome: "Posto de saúde", esc: 44, tom: "#2a5a5a", faz: (w) => esp(w, 170, (x, i) => L("fluoro", x, 196, Object.assign({ cor: "#d8fff4", r: 130, fio: "corrente" }, i % 3 === 1 ? { anim: "pisca", vel: 2 } : null))) },
    { id: "abandono", nome: "Abandonado", esc: 90, tom: "", faz: (w) => esp(w, 330, (x, i) => i % 2 ? L("janela", x, 180, { f: 60, cor: "#8aa0b8" }) : L("lampada", x, 200, { r: 90, f: 80, anim: "pisca", vel: 1 })) },
    { id: "sangue", nome: "Alerta vermelho", esc: 76, tom: "#8a1010", faz: (w) => esp(w, 260, (x) => L("giro", x, 190, { cor2: "#ff2a2a" })).concat(esp(w, 260, (x) => L("brilho", Math.min(w - 20, x + 70), 230, { cor: "#ff2a2a", r: 90, f: 70 }))) },
    { id: "blitz", nome: "Blitz", esc: 80, tom: "#1a1a5a", faz: (w) => esp(w, 280, (x) => L("giro", x, 230)) },
    { id: "incendio", nome: "Incêndio", esc: 70, tom: "#8a2a0a", faz: (w) => esp(w, 170, (x, i) => L("fogo", x, 300 - (i % 2) * 40, { r: 170 })) },
    { id: "lampioes", nome: "Lampiões", esc: 80, tom: "#2a2a4a", faz: (w) => esp(w, 200, (x) => L("lampiao", x, 206)) },
    { id: "breu", nome: "Breu total", esc: 98, tom: "", faz: () => [] }
  ];
  /** Troca a luz do cômodo pela do clima pronto; o resto do cômodo não muda. */
  function aplica(s, id) {
    const C = CLIMAS.find((q) => q.id === id), n = Object.assign({}, s, { itens: s.itens.filter((o) => o.k !== "luz").concat(C.faz(s.w)), esc: C.esc });
    if (C.tom) n.tom = C.tom; else delete n.tom;
    return MAPA.limpaSala(n);
  }
  return { TIPOS, CLIMAS, novo, limpa, limpaSala, val, doMapa, forma, limTela, amb, fachosNoAr, pinta, aparelho, aplica };
})();
