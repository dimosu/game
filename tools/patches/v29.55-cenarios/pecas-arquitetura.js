/* CEN v29.55: arquitetura. Fachadas inteiras (ficam atrás de tudo) e peças soltas para montar a sua. */
(() => {
  const { COR, peca, bloco, falha, reboco, concreto, sombra, arranque, laje, eternit, telhaBarro, buraco, janela, vasoJanela, porta, portaAco, letra, placa, toldo, caixaAgua, parabolica, espinha, tinta, NOITE } = CEN;
  const r = P.r, F = { tras: 1, mat: "parede", camada: "fundo" }, GR = ["#e4dfd2", "#1f3a5a", "#6a2a22", "#2f5a3e"];
  MAPA.CATS.push(["fachada", "FACHADAS"], ["estrut", "ESTRUTURA"]);
  const fach = (id, nome, w, wm, h, hm, cor, fn, o) => peca("fachada", id, nome, fn, Object.assign({}, F, { w, wm, h, hm, cor }, o));
  // pilares e vigas de concreto aparentes, a marca da casa em construção
  const esqueleto = (c, R, x, y, w, h, vigas) => { concreto(c, R, x, y - h, 8, h); concreto(c, R, x + w - 8, y - h, 8, h); if (w > 150) concreto(c, R, x + (w >> 1) - 4, y - h, 8, h); for (const v of vigas) concreto(c, R, x, v, w, 7); };
  const numero = (c, x, y, n) => { r(c, x, y, textW(n) + 5, 11, "#12243f"); r(c, x + 1, y + 1, textW(n) + 3, 9, "#2f5f9e"); T(c, n, x + 3, y + 2, "#f4efe0"); };
  const nCasa = (R) => String(R.i(2, 98) * 3);
  const relogio = (c, x, y) => { r(c, x, y, 16, 22, "#1a1618"); r(c, x + 1, y + 1, 14, 20, "#8a8e90"); r(c, x + 1, y + 1, 14, 1, "#c0c4c6"); r(c, x + 3, y + 4, 10, 8, "#20303a"); r(c, x + 4, y + 5, 5, 2, "#7aa0b0"); r(c, x + 4, y + 15, 8, 1, "#4a4e50"); r(c, x + 7, y + 22, 2, 14, "#6a6e70"); };
  const cano = (c, x, y0, y1, cor = "#b9b4a8") => { r(c, x, y0, 4, y1 - y0, tinta(cor)); r(c, x + 1, y0, 2, y1 - y0, cor); r(c, x + 1, y0, 1, y1 - y0, shade(cor, 0.25)); for (let j = y0 + 18; j < y1 - 4; j += 34) r(c, x - 1, j, 6, 2, "#5a5650"); };
  const ar = (c, x, y) => { r(c, x - 1, y - 1, 26, 17, "#1a1618"); r(c, x, y, 24, 15, "#d2cdc0"); r(c, x, y, 24, 1, "#f4f0e4"); for (let i = 0; i < 4; i++) r(c, x + 2, y + 3 + i * 3, 13, 1, "#8e897c"); P.circle(c, x + 19, y + 7, 3, "#8e897c"); r(c, x + 2, y + 16, 2, 4, "#4a4744"); r(c, x + 20, y + 16, 2, 4, "#4a4744"); };
  // varal de laje com roupa de verdade: camiseta, calça, lençol, camisa de time
  const varal = (c, R, x0, x1, y) => {
    r(c, x0, y - 26, 2, 26, "#6a6e74"); r(c, x1, y - 26, 2, 26, "#6a6e74"); P.wire(c, x0, y - 25, x1, y - 25, 3, "#cfcabc");
    const vazio = CEN.est === "c" ? 0.7 : CEN.est === "a" ? 0 : 0.45;
    for (let a = x0 + 5; a < x1 - 12;) { const t = R.i(0, 3), k = R.p(["#c0262a", "#e8e0cc", "#2f5f9e", "#d9a52e", "#2f7a4e", "#22222a", "#c86a8a"]), yy = y - 23, l = [11, 9, 20, 11][t]; if (CEN.Q() >= vazio) { if (t === 2) { r(c, a, yy, l, 16, k); for (let i = 4; i < l; i += 5) r(c, a + i, yy, 1, 16, shade(k, -0.14)); } else if (t === 1) { r(c, a, yy, 9, 4, k); r(c, a, yy + 4, 4, 12, k); r(c, a + 5, yy + 4, 4, 12, shade(k, -0.1)); } else { r(c, a - 2, yy, 15, 5, k); r(c, a, yy + 4, 11, 9, k); r(c, a + 4, yy, 3, 2, shade(k, -0.5)); if (t === 3) for (let i = 1; i < 11; i += 4) r(c, a + i, yy + 2, 2, 11, shade(k, 0.55)); } } a += l + R.i(4, 8); }
  };
  // interiores que aparecem com a porta de aço aberta
  const garrafas = (c, R, x, y, w) => { for (let i = 0; i < w - 3; i += 5) { const k = R.p(["#2e6b2f", "#7a4a12", "#c9a227", "#b8c8d0", "#8a2a2a"]), a = R.i(8, 11); r(c, x + i, y - a + 3, 4, a - 3, k); r(c, x + i + 1, y - a, 2, 3, shade(k, -0.2)); r(c, x + i, y - a + 3, 1, a - 3, shade(k, 0.35)); r(c, x + i, y - 4, 4, 2, "#e8e0c8"); } };
  const dentroAdega = (c, R, x, y, w, h) => { r(c, x, y, w, h, "#3a2a2e"); r(c, x, y, w, 3, "#ff4a8a"); r(c, x, y + 3, w, 1, "#8a2a50"); for (let j = 18; j < h - 26; j += 16) { r(c, x + 2, y + j, w - 4, 2, "#6a4426"); garrafas(c, R, x + 4, y + j, w - 8); } r(c, x + 4, y + h - 25, w - 8, 25, "#1a1216"); r(c, x + 5, y + h - 24, w - 10, 23, "#8a2420"); r(c, x + 5, y + h - 24, w - 10, 3, "#c8a878"); for (let i = 12; i < w - 12; i += 12) r(c, x + i, y + h - 19, 1, 18, "#5a1614"); };
  const dentroMercado = (c, R, x, y, w, h) => { r(c, x, y, w, h, "#4a463a"); r(c, x, y, w, 2, "#e8f0e0"); for (let j = 14; j < h - 4; j += 13) { r(c, x + 2, y + j, w - 4, 2, "#b8b4a8"); for (let i = 4; i < w - 8;) { const l = R.i(4, 9), a = R.i(5, 9), k = R.p(["#c0262a", "#d9a52e", "#2f7a4e", "#2f5f9e", "#e8e0cc", "#c86a2a"]); r(c, x + i, y + j - a, l, a, k); r(c, x + i, y + j - a, l, 1, shade(k, 0.3)); r(c, x + i + 1, y + j - (a >> 1), l - 2, 1, "#f4efe0"); i += l + 1; } } };
  const dentroBarber = (c, R, x, y, w, h) => { r(c, x, y, w, h, "#2a3038"); r(c, x, y, w, 2, "#e8f0f8"); r(c, x + 5, y + 10, w - 10, 26, "#c8d4dc"); r(c, x + 6, y + 11, w - 12, 24, "#6a8494"); for (let i = 0; i < 16; i++) r(c, x + 14 + i, y + 12 + i, 3, 1, "#9ab4c4"); const m = x + (w >> 1) - 8; r(c, m, y + h - 34, 16, 18, "#1a1216"); r(c, m + 1, y + h - 33, 14, 15, "#a02a24"); r(c, m - 3, y + h - 18, 22, 5, "#a02a24"); r(c, m + 6, y + h - 13, 4, 10, "#9aa0a8"); r(c, m, y + h - 4, 16, 3, "#5a6068"); };
  const dentroMoto = (c, R, x, y, w, h) => { r(c, x, y, w, h, "#2c2826"); r(c, x, y, w, 2, "#ffe0a0"); r(c, x + 4, y + 9, w - 8, 24, "#5a4a34"); for (let i = 8; i < w - 10; i += 9) { const a = R.i(6, 14); r(c, x + i, y + 13, 2, a, "#b8bcc4"); r(c, x + i - 1, y + 12, 4, 3, "#8a8e96"); } for (let k = 0; k < 3; k++) { P.circle(c, x + 14, y + h - 9 - k * 12, 6, "#0c0c0e"); P.circle(c, x + 14, y + h - 9 - k * 12, 3, "#3a3a40"); } r(c, x + w - 34, y + h - 26, 28, 26, "#a02a24"); for (let j = 0; j < 4; j++) { r(c, x + w - 32, y + h - 23 + j * 6, 24, 1, "#5a1614"); r(c, x + w - 23, y + h - 21 + j * 6, 6, 1, "#d8d4c8"); } };

  // ================================================================ fachadas
  fach("casa-bloco", "Casa de tijolo aparente", 150, [100, 260], 104, [96, 210], "#ac5a34", (c, R, x, y, it) => {
    const w = it.w, h = it.h, t = y - h, n = nCasa(R);
    bloco(c, R, x, t, w, h, it.cor); esqueleto(c, R, x, y, w, h, h > 170 ? [t + 6, y - 102] : [t + 6]);
    laje(c, R, x, t - 2, w);
    const px = x + w - 48;
    porta(c, R, px, y, 28, 72, "#8a8f94");
    for (let a = x + 18; a + 36 < px - 8; a += 58) janela(c, R, a, y - 68, 34, 28, { grade: "#e4dfd2", tipo: "basculante" });
    if (h > 170) for (let a = x + 20; a + 32 < x + w - 8; a += 62) janela(c, R, a, t + 32, 32, 28, { tipo: a > x + 60 ? "vao" : "correr" });
    numero(c, px + 2, y - 88, n);
    caixaAgua(c, R, x + 20, t - 3, 40, 26); espinha(c, x + w - 30, t - 2, 30);
  });
  fach("casa-reboco", "Casa com reboco pela metade", 170, [120, 280], 112, [100, 210], "#b9b0a0", (c, R, x, y, it) => {
    const w = it.w, h = it.h, t = y - h, n = nCasa(R);
    reboco(c, R, x, t, w, h, it.cor);
    // o reboco parou no meio: a parte de cima ainda é bloco, com borda irregular
    c.save(); c.beginPath(); let v = 0; for (let i = 0; i < w; i += 3) { v = clamp(v + R.i(-3, 3), -9, 9); c.rect(x + i, t, 3, Math.round(h * 0.34 + v + i / w * h * 0.22)); } c.clip(); bloco(c, R, x, t, w, h); c.restore();
    esqueleto(c, R, x, y, w, h, [t + 5]); laje(c, R, x, t - 2, w, { ferro: 1 });
    porta(c, R, x + 20, y, 28, 72, "#3f7a4e");
    janela(c, R, x + 72, y - 70, 40, 30, { grade: "#3a3d42" });
    if (w > 160) janela(c, R, x + w - 38, y - 66, 20, 22, { tipo: "basculante" });
    relogio(c, x + 52, y - 50); numero(c, x + 24, y - 88, n);
    if (h > 170) for (let a = x + 22; a + 34 < x + w; a += 60) janela(c, R, a, t + 30, 32, 28, { tipo: "vao" });
    parabolica(c, x + w - 30, t - 2);
  });
  fach("casa-pintada", "Casa pintada", 160, [110, 280], 106, [96, 210], "#3f74b0", (c, R, x, y, it) => {
    const w = it.w, h = it.h, t = y - h, n = nCasa(R), b = shade(it.cor, -0.42);
    reboco(c, R, x, t, w, h, it.cor, { falhas: 1 });
    r(c, x, y - 24, w, 24, b); r(c, x, y - 25, w, 1, shade(it.cor, 0.35)); P.grime(c, x, y - 14, w, 14, "#4a3020", 0.6); // barrado
    r(c, x, t, 1, h, shade(it.cor, 0.2)); r(c, x + w - 2, t, 2, h, shade(it.cor, -0.35));
    const px = x + (w >> 1) - 15;
    porta(c, R, px, y, 30, 73, "#efe6d2");
    for (const a of w > 150 ? [x + 16, x + w - 52] : [x + 10]) if (Math.abs(a + 18 - px - 15) > 34) { janela(c, R, a, y - 72, 36, 30, { grade: "#f0ead8" }); vasoJanela(c, R, a, y - 41, 36); }
    if (h > 170) for (let a = x + 18; a + 36 < x + w - 6; a += (w - 70)) janela(c, R, a, t + 28, 36, 30, { grade: "#f0ead8" });
    eternit(c, R, x - 7, t - 9, w + 14, 14);
    numero(c, px + 8, y - 90, n); espinha(c, x + 18, t - 8, 28);
  });
  fach("sobrado", "Sobrado com sacada", 170, [140, 260], 206, [196, 226], "#d2a545", (c, R, x, y, it) => {
    const w = it.w, h = it.h, t = y - h, m = y - 100, sx = x + 14, sw = Math.round(w * 0.56);
    reboco(c, R, x, t, w, h, it.cor, { falhas: 2 }); reboco(c, R, x, m, w, 100, shade(it.cor, -0.34));
    concreto(c, R, x - 3, m - 4, w + 6, 8); sombra(c, x, m + 4, w, 6);
    porta(c, R, sx + 10, m - 4, 34, 66, "#d8d4c8"); janela(c, R, x + w - 50, t + 32, 34, 30, { grade: "#e4dfd2" });
    // sacada com guarda-corpo de ferro
    r(c, sx - 5, m - 5, sw + 10, 9, tinta(COR.concreto)); concreto(c, R, sx - 4, m - 4, sw + 8, 7);
    const g = "#e8e2d2"; r(c, sx - 3, m - 34, sw + 6, 2, g); r(c, sx - 3, m - 32, sw + 6, 1, "#7a756a"); for (let i = 0; i <= sw + 4; i += 6) { r(c, sx - 3 + i, m - 32, 1, 28, g); r(c, sx - 2 + i, m - 32, 1, 28, "rgba(10,8,16,.35)"); } r(c, sx - 3, m - 10, sw + 6, 1, g);
    for (let i = 0; i < 3; i++) vasoJanela(c, R, sx + sw - 34 + i * 12, m - 4, 9);
    sombra(c, sx - 4, m + 4, sw + 8, 8, 0.5);
    // garagem embaixo e porta
    portaAco(c, R, x + 14, y - 80, Math.max(56, w - 90), 80, { cor: "#6f8a96" }); porta(c, R, x + w - 48, y, 28, 72, "#7a4a2a", { tipo: "madeira" });
    laje(c, R, x, t - 2, w, { aba: 7, ferro: 0 }); r(c, x + 4, t - 22, w - 8, 20, tinta(it.cor)); reboco(c, R, x + 5, t - 21, w - 10, 19, shade(it.cor, -0.1)); r(c, x + 3, t - 23, w - 6, 3, "#bcb8ae");
    caixaAgua(c, R, x + w - 62, t - 23, 38, 24); ar(c, x + w - 46, t + 74);
  });
  fach("casa-puxadinho", "Casa com puxadinho", 180, [150, 260], 190, [170, 220], "#c98a5a", (c, R, x, y, it) => {
    const w = it.w, h = it.h, t = y - h, m = y - 98, pw = Math.round(w * 0.58), px = x + w - pw + 8;
    // andar de cima menor, em bloco, passando um pouco da casa de baixo
    bloco(c, R, px, t, pw, h - 98); concreto(c, R, px, t, 6, h - 98); concreto(c, R, px + pw - 6, t, 6, h - 98);
    janela(c, R, px + 16, t + 26, 34, 28, { tipo: "correr" }); if (pw > 90) janela(c, R, px + pw - 32, t + 30, 18, 20, { tipo: "vao" });
    eternit(c, R, px - 8, t - 10, pw + 16, 13);
    // laje de baixo vira quintal: varal, caixa d'água
    varal(c, R, x + 4, px - 10, m - 6);
    reboco(c, R, x, m, w, 98, it.cor, { falhas: 2 }); laje(c, R, x, m - 6, w, { ferro: 0 });
    porta(c, R, x + 18, y, 28, 72, "#2f5f9e"); janela(c, R, x + 66, y - 70, 38, 30, { grade: "#e4dfd2" }); if (w > 160) janela(c, R, x + w - 44, y - 70, 30, 30, { tipo: "veneziana" });
    cano(c, x + 109, m - 30, y); relogio(c, x + 2, y - 60);
  });
  fach("casa-laje", "Casa com laje de churrasco", 190, [150, 280], 108, [100, 130], "#a8483a", (c, R, x, y, it) => {
    const w = it.w, h = it.h, t = y - h;
    reboco(c, R, x, t, w, h, it.cor, { falhas: 2 }); esqueleto(c, R, x, y, w, h, []);
    // mureta, cobertura de telha, caixa d'água em cima de pilares, churrasqueira e varal
    const cw = Math.round(w * 0.44);
    for (const a of [x + 6, x + cw]) { r(c, a, t - 66, 4, 60, "#4a3424"); r(c, a, t - 66, 1, 60, "#7a5a3a"); }
    eternit(c, R, x - 4, t - 76, cw + 16, 12, "#8f8a80");
    r(c, x + 20, t - 40, 22, 34, "#1c1412"); bloco(c, R, x + 21, t - 39, 20, 33, "#8a4430"); r(c, x + 24, t - 30, 14, 9, "#120c0c"); if (CEN.est === "a" && NOITE()) { r(c, x + 26, t - 25, 10, 3, "#ff7a2a"); r(c, x + 28, t - 26, 5, 1, "#ffd060"); }
    r(c, x + 27, t - 58, 8, 19, "#6a6660");
    varal(c, R, x + cw + 14, x + w - 52, t - 8);
    concreto(c, R, x + w - 46, t - 36, 6, 30); concreto(c, R, x + w - 16, t - 36, 6, 30); concreto(c, R, x + w - 49, t - 40, 42, 5); caixaAgua(c, R, x + w - 47, t - 40, 38, 26);
    r(c, x - 1, t - 18, w + 2, 14, tinta(it.cor)); bloco(c, R, x, t - 17, w, 13); laje(c, R, x, t - 4, w, { ferro: 0 });
    porta(c, R, x + w - 50, y, 30, 73, "#c9c4b8"); janela(c, R, x + 22, y - 72, 44, 32, { grade: "#1f2a3a" }); if (w > 180) janela(c, R, x + 88, y - 70, 26, 28, { tipo: "basculante" });
    cano(c, x + w - 62, t + 8, y);
  });
  fach("casa-varanda", "Casa com varanda", 180, [150, 280], 104, [98, 120], "#6fa08a", (c, R, x, y, it) => {
    const w = it.w, h = it.h, t = y - h, vw = Math.round(w * 0.62);
    reboco(c, R, x, t, w, h, it.cor, { falhas: 1 });
    r(c, x + 6, t + 16, vw, h - 16, shade(it.cor, -0.38)); sombra(c, x + 6, t + 16, vw, 14, 0.5);
    porta(c, R, x + 16, y, 28, 70, "#7a4a2a", { tipo: "madeira" }); janela(c, R, x + 62, y - 68, 38, 28, { tipo: "veneziana" });
    janela(c, R, x + w - 44, y - 70, 28, 28, { grade: "#efe6d2" });
    for (const a of [x + 3, x + 3 + vw]) { r(c, a - 1, t + 14, 9, h - 14, tinta("#d8d0bc")); r(c, a, t + 14, 7, h - 14, "#d8d0bc"); r(c, a, t + 14, 2, h - 14, "#f2ecdc"); r(c, a - 2, y - 10, 11, 10, "#a8a090"); }
    // mureta com cobogó
    r(c, x + 52, y - 27, vw - 50, 27, tinta("#c86a42")); for (let j = 0; j < 3; j++) for (let i = 0; i < vw - 54; i += 9) { r(c, x + 53 + i, y - 25 + j * 8, 8, 7, "#c06a44"); r(c, x + 53 + i, y - 25 + j * 8, 8, 1, "#e09a70"); r(c, x + 55 + i, y - 23 + j * 8, 4, 3, "#2a1614"); } r(c, x + 50, y - 29, vw - 46, 3, "#d8d0bc");
    for (let i = 0; i < 2; i++) { const a = x + 58 + i * 34; r(c, a + 5, t + 16, 1, 10, "#2a2420"); vasoJanela(c, R, a, t + 33, 11); }
    telhaBarro(c, R, x - 8, t - 8, w + 16, 24); parabolica(c, x + w - 34, t - 8);
  });
  fach("sobreposta", "Casas empilhadas do morro", 190, [160, 280], 226, [196, 234], "#c05a3a", (c, R, x, y, it) => {
    const w = it.w, h = it.h, a1 = Math.round(h * 0.42), a2 = Math.round(h * 0.33), a3 = h - a1 - a2;
    const w3 = Math.round(w * 0.46), x3 = x + Math.round(w * 0.4), w2 = Math.round(w * 0.74), x2 = x + 8;
    // de cima para baixo, cada morador fez a sua
    bloco(c, R, x3, y - h, w3, a3); concreto(c, R, x3, y - h, 6, a3); concreto(c, R, x3 + w3 - 6, y - h, 6, a3); janela(c, R, x3 + 18, y - h + 20, 28, 22, { tipo: "vao" }); laje(c, R, x3, y - h - 2, w3, {});
    reboco(c, R, x2, y - a1 - a2, w2, a2, "#7f9fb8", { falhas: 1 }); laje(c, R, x2, y - a1 - a2 - 3, w2, { ferro: 0 }); janela(c, R, x2 + 16, y - a1 - a2 + 22, 32, 26, { grade: "#efe6d2" }); janela(c, R, x2 + w2 - 48, y - a1 - a2 + 22, 32, 26, { tipo: "correr" }); ar(c, x2 + 62, y - a1 - a2 + 26);
    caixaAgua(c, R, x2 + 6, y - a1 - a2 - 4, 36, 24); varal(c, R, x2 + w2 + 2, x + w - 8, y - a1 - 7);
    reboco(c, R, x, y - a1, w, a1, it.cor, { falhas: 2 }); laje(c, R, x, y - a1 - 4, w, { ferro: 0 });
    porta(c, R, x + 16, y, 28, 71, "#4a5a4a"); janela(c, R, x + 60, y - 68, 34, 28, { grade: "#efe6d2" });
    // escada de concreto encostada que sobe para a casa de cima
    const n = 13, ex = x + w - 74; for (let i = 0; i < n; i++) { const alt = Math.round((a1 - 6) * (i + 1) / n); r(c, ex + i * 5, y - alt, 6, 5, "#b4b0a6"); r(c, ex + i * 5, y - alt, 6, 1, "#dcd8cc"); r(c, ex + i * 5, y - alt + 5, 5, Math.min(16, alt - 5), "#6a665e"); r(c, ex + i * 5, y - alt - 22, 1, 22, i % 3 ? "rgba(0,0,0,0)" : "#c8c4b8"); } P.line(c, ex, y - 28, ex + n * 5, y - a1 - 18, "#d8d4c8"); P.line(c, ex, y - 27, ex + n * 5, y - a1 - 17, "#5a5650");
    cano(c, x + 104, y - a1 + 6, y);
  });
  const comercio = (id, nome, w, cor, txt, dentro, o = {}) => fach(id, nome, w, [110, 280], o.h || 120, [118, 210], cor, (c, R, x, y, it) => {
    const w = it.w, h = it.h, t = y - h, lx = x + 9, lw = w - (w > 140 ? 54 : 18);
    reboco(c, R, x, t, w, h, it.cor, { falhas: 1 });
    if (o.azulejo) { const m = y - 30; for (let j = 0; j < 30; j += 6) for (let i = 0; i < w; i += 6) { const k = (i / 6 + j / 6) % 2 ? o.azulejo : "#ece6d8", q = Math.min(5, w - i); r(c, x + i, m + j, q, 5, shade(k, R() * 0.12 - 0.08)); r(c, x + i, m + j, q, 1, shade(k, 0.2)); } r(c, x, m - 2, w, 2, shade(o.azulejo, -0.3)); }
    if (h > 170) for (let a = x + 18; a + 34 < x + w - 4; a += 62) janela(c, R, a, t + 26, 32, 28, { grade: GR[R.i(0, 3)] });
    portaAco(c, R, lx, y - 78, lw, 78, { ab: o.ab == null ? 0.86 : o.ab, dentro, cor: o.aco });
    if (w > 140) { porta(c, R, x + w - 36, y, 26, 71, o.porta || "#7a7e84"); }
    if (o.toldo) toldo(c, R, lx - 2, y - 88, lw + 4, o.toldo, 14);
    placa(c, R, x + 5, y - 110, w - 10, 24, it.txt, o.placa || "#8a1f1c", { fio: o.fio, letra: o.letra });
    laje(c, R, x, t - 2, w, { ferro: h > 170 ? 0 : 1 });
    if (o.extra) o.extra(c, R, x, y, w, h, t);
  }, { txt, uso: o.uso });
  comercio("adega", "Adega", 180, "#4a3a4e", "ADEGA DO MORRO", dentroAdega, { placa: "#1e1420", fio: "#ff4a8a", letra: "#ffd23a", aco: "#5a5e66", extra: (c, R, x, y, w) => { const on = CEN.est === "a"; r(c, x + 4, y - 84, w - 8, 1, on ? "#ff4a8a" : "#4a2a3a"); if (on) r(c, x + 4, y - 83, w - 8, 1, "#8a2a50"); }, uso: "Setor 02. Porta de aço levantada mostra as prateleiras e o balcão." });
  comercio("boteco", "Boteco de esquina", 190, "#d2b45a", "BAR DA NENA", dentroAdega, { placa: "#1f4a86", azulejo: "#3f74b0", toldo: "#c0262a", porta: "#2f5f9e", uso: "Combina com mesa e cadeira de plástico na calçada." });
  comercio("mercadinho", "Mercadinho", 200, "#e0d6bc", "MERCADINHO", dentroMercado, { placa: "#b0251f", letra: "#ffe04a", toldo: "#2f7a4e", porta: "#5a6a5a" });
  comercio("barbearia", "Barbearia", 150, "#2e3038", "BARBEARIA", dentroBarber, { placa: "#14151a", fio: "#c9ccd2", extra: (c, R, x, y, w) => { const X = x + w - 45; r(c, X, y - 74, 7, 30, "#1a1618"); for (let j = 0; j < 26; j++) for (let i = 0; i < 5; i++) r(c, X + 1 + i, y - 72 + j, 1, 1, ["#c0262a", "#f2efe6", "#2f5f9e", "#f2efe6"][((i + j) / 3 | 0) % 4]); } });
  comercio("oficina-motos", "Oficina de motos", 190, "#8a8478", "MOTO PEÇAS", dentroMoto, { placa: "#d9a52e", letra: "#1a1618", fio: "#1a1618", porta: "#6a2a22" });
  comercio("comercio-fechado", "Comércio fechado", 150, "#9a6a4a", "ALUGA-SE", null, { ab: 0, placa: "#6a6e74", fio: "#4a4e54", aco: "#8f8b80", uso: "Portas de aço abaixadas: bom para preencher a rua." });
  fach("igrejinha", "Igrejinha", 140, [120, 200], 120, [110, 150], "#e6e0d0", (c, R, x, y, it) => {
    const w = it.w, h = it.h, t = y - h, m = x + (w >> 1), az = "#3f74b0";
    reboco(c, R, x, t, w, h, it.cor, { falhas: 1 });
    for (let j = 0; j < 40; j++) { const q = Math.round((w / 2 + 2) * (j + 1) / 40); r(c, m - q - 2, t - 40 + j, q * 2 + 4, 1, tinta(it.cor)); r(c, m - q + 1, t - 40 + j, q * 2 - 2, 1, j % 9 ? it.cor : shade(it.cor, -0.05)); r(c, m - q - 2, t - 40 + j, 5, 1, az); r(c, m + q - 3, t - 40 + j, 5, 1, shade(az, -0.25)); }
    r(c, m - 2, t - 64, 4, 25, "#4a3424"); r(c, m - 8, t - 57, 16, 4, "#4a3424"); r(c, m - 2, t - 64, 1, 25, "#8a6a4a"); r(c, m - 8, t - 57, 16, 1, "#8a6a4a");
    P.circle(c, m, t - 12, 9, "#2a2430"); P.circle(c, m, t - 12, 7, CEN.est === "a" && NOITE() ? "#ffd27a" : "#4a6a8a"); r(c, m, t - 19, 1, 15, "#2a2430"); r(c, m - 7, t - 12, 15, 1, "#2a2430");
    for (const a of [x, x + w - 6]) r(c, a, t, 6, h, az); r(c, x, y - 16, w, 16, az); r(c, x, y - 17, w, 1, shade(az, 0.4)); P.grime(c, x, y - 12, w, 12, "#4a3020", 0.6);
    porta(c, R, m - 17, y, 34, 74, "#6e4527", { tipo: "madeira" }); r(c, m, y - 74, 1, 74, "#2a1810");
    for (const a of [x + 16, x + w - 34]) { janela(c, R, a, y - 72, 18, 34, { tipo: "basculante", caix: "#6e4527" }); r(c, a - 1, y - 76, 20, 2, az); }
    letra(c, it.txt, m, t + 10, w - 16, "#2f5486");
  }, { txt: "CASA DE ORAÇÃO" });
  fach("beco", "Beco", 74, [56, 120], 190, [120, 226], "#8a5a44", (c, R, x, y, it) => {
    // passagem estreita entre duas casas: as paredes fogem para o fundo e a luz fica lá no fim
    const w = it.w, h = it.h, t = y - h, pw = Math.round(w * 0.3), fx = x + pw, fw = w - pw * 2, noite = NOITE();
    r(c, x, t, w, h, "#14101a"); r(c, fx, t, fw, Math.round(h * 0.5), noite ? "#1c2036" : "#8fb0c8"); r(c, fx, t + Math.round(h * 0.18), fw, Math.round(h * 0.36), noite ? "#2a2230" : "#8a6a5a");
    for (let i = 0; i < 3; i++) r(c, fx + 2 + i * 8, t + Math.round(h * 0.26) + i * 11, 4, 5, noite && CEN.est === "a" ? "#ffb056" : "#2a2430");
    for (let i = 0; i < pw; i++) { const q = i / pw, e = shade("#a8583a", -0.25 - q * 0.45), d = shade(it.cor, -0.3 - q * 0.42), b = Math.round(q * 26); r(c, x + i, t, 1, h - b, e); r(c, x + w - 1 - i, t, 1, h - b, d); for (let j = 5; j < h - b; j += 8) r(c, x + i, t + j + Math.round((h * 0.5 - j) * q * 0.12), 1, 1, shade(e, -0.35)); }
    const base = y - 26; for (let i = 0; i < 7; i++) { const yy = base - i * 6, m = i * 1.4 | 0; r(c, fx + m, yy, fw - m * 2, 6, shade("#8d8a84", -0.3 - i * 0.05)); r(c, fx + m, yy, fw - m * 2, 1, shade("#bcb8ae", -0.1 - i * 0.06)); }
    for (let j = 0; j < 26; j++) { const m = Math.round(pw * (1 - j / 26)); r(c, x + m, base + j, w - m * 2, 1, shade("#6a665e", -0.32 + j / 90)); } r(c, x + (w >> 1) - 2, base, 4, 26, "#35312e");
    r(c, x + pw - 5, y - 122, 7, 2, "#3a3d42"); r(c, x + pw, y - 120, 4, 3, CEN.est === "a" && noite ? "#ffe0a0" : "#6a6e74");
    P.wire(c, x, t + 24, x + w, t + 16, 8, "#0c0a10"); P.wire(c, x, t + 38, x + w, t + 42, 6, "#0c0a10");
    for (let a = x + 10; a < x + w - 14; a += 13) { const k = R.p(["#c0262a", "#e8e0cc", "#2f5f9e", "#d9a52e"]); if (CEN.est === "a") { r(c, a, t + 44, 8, 11, shade(k, -0.2)); r(c, a - 1, t + 44, 10, 3, shade(k, -0.2)); } }
    concreto(c, R, x, t, 4, h); concreto(c, R, x + w - 4, t, 4, h);
  }, { mat: "parede", uso: "Encoste casas dos dois lados." });
  fach("escadaria", "Escadaria do morro", 130, [90, 220], 170, [100, 220], "#c0262a", (c, R, x, y, it) => {
    const w = it.w, h = it.h, n = Math.floor(h / 7), pal = [it.cor, "#d9a52e", "#3f74b0", "#3f7a4e", "#e0d8c4"];
    const inc = Math.min(1.1, (w * 0.22) / n);
    for (let i = 0; i < n; i++) { const m = Math.round(i * inc) + 12, yy = y - (i + 1) * 7, e = -i / n * 0.42; bloco(c, R, x, yy, m, 7, shade(COR.tijolo, e)); bloco(c, R, x + w - m, yy, m, 7, shade(COR.tijolo, e - 0.08)); }
    for (let i = 0; i < n; i++) {
      const m = Math.round(i * inc) + 12, yy = y - (i + 1) * 7, e = -i / n * 0.36, k = pal[i % 5];
      r(c, x + m, yy, w - m * 2, 3, shade("#b6b2a8", e + 0.1)); r(c, x + m, yy, w - m * 2, 1, shade("#dcd8cc", e)); r(c, x + m, yy + 3, w - m * 2, 4, shade(k, e - 0.12)); r(c, x + m, yy + 6, w - m * 2, 1, shade(k, e - 0.5));
      for (let q = x + m + (i % 2 ? 6 : 12); q < x + w - m - 2; q += 12) r(c, q, yy + 3, 1, 3, shade(k, e - 0.4));
      if (R() < 0.3) r(c, x + m + R.i(4, w - m * 2 - 14), yy, R.i(3, 9), 2, shade("#8a8478", e));
      r(c, x + m - 3, yy - 3, 4, 10, shade(COR.concreto, e)); r(c, x + m - 3, yy - 3, 4, 1, shade("#c8c4ba", e)); r(c, x + w - m - 1, yy - 3, 4, 10, shade(COR.concreto, e - 0.1));
    }
    const cx = x + (w >> 1); for (let i = 0; i < n; i += 5) r(c, cx, y - (i + 1) * 7 - 20, 2, 21, "#2f5f9e"); r(c, cx, y - n * 7 - 14, 2, n * 7 - 8, "#4a82c4"); r(c, cx + 1, y - n * 7 - 14, 1, n * 7 - 8, "#1f3f6a");
  }, { uso: "Só fundo, o jogador não sobe. A escada em que se anda é a do 2º andar." });

  // ================================================================ estrutura
  const est = (id, nome, fn, o) => peca("estrut", id, nome, fn, Object.assign({ tras: 1, mat: "parede", camada: "meio" }, o));
  est("parede-bloco", "Parede de bloco", (c, R, x, y, it) => { bloco(c, R, x, y - it.h, it.w, it.h, it.cor); }, { w: 120, wm: [30, 1000], h: 98, hm: [20, 230], cor: "#ac5a34" });
  est("parede-reboco", "Parede rebocada", (c, R, x, y, it) => { reboco(c, R, x, y - it.h, it.w, it.h, it.cor, { falhas: Math.max(1, it.w / 90 | 0) }); }, { w: 120, wm: [30, 1000], h: 98, hm: [20, 230], cor: "#c9b48a" });
  est("muro-chapisco", "Muro com caco de vidro", (c, R, x, y, it) => { const t = y - it.h; for (let i = 3; i < it.w - 3; i += R.i(4, 8)) { const a = R.i(3, 6), k = R.p(["#5a9a6a", "#8ab8c8", "#8a5a2a"]); r(c, x + i, t - 3 - a, 1, a, k); r(c, x + i + 1, t - 2 - a + 2, 1, a - 2, shade(k, -0.3)); } reboco(c, R, x, t, it.w, it.h, it.cor); P.speck(c, R, x, t, it.w, it.h, [shade(it.cor, 0.18), shade(it.cor, -0.28)], it.w * it.h / 9); concreto(c, R, x - 1, t - 3, it.w + 2, 5); for (let i = 60; i < it.w - 8; i += 70) concreto(c, R, x + i, t + 2, 7, it.h - 2); }, { w: 160, wm: [40, 1000], h: 74, hm: [40, 160], cor: "#8f8a80" });
  est("coluna", "Coluna de concreto", (c, R, x, y, it) => { concreto(c, R, x, y - it.h, 12, it.h); r(c, x - 2, y - 6, 16, 6, "#7a776f"); r(c, x - 2, y - 6, 16, 1, "#aaa69c"); }, { h: 98, hm: [30, 230] });
  est("viga", "Viga ou borda de laje", (c, R, x, y, it) => { concreto(c, R, x, y - 10, it.w, 10); }, { w: 140, wm: [30, 1000], parede: 0 });
  est("laje-ferro", "Laje com vergalhão", (c, R, x, y, it) => { laje(c, R, x + 6, y - 10, it.w - 12, {}); }, { w: 150, wm: [50, 400] });
  est("telhado-eternit", "Telhado de eternit", (c, R, x, y, it) => { eternit(c, R, x, y - 20, it.w, 14, it.cor); }, { w: 150, wm: [40, 600], cor: "#9a978f" });
  est("telhado-barro", "Telhado de barro", (c, R, x, y, it) => { telhaBarro(c, R, x, y - 32, it.w, 26, it.cor); }, { w: 150, wm: [40, 600], cor: "#a8492c" });
  est("sacada", "Sacada", (c, R, x, y, it) => { const w = it.w; concreto(c, R, x, y - 8, w, 8); r(c, x + 1, y - 38, w - 2, 2, it.cor); r(c, x + 1, y - 36, w - 2, 1, shade(it.cor, -0.5)); for (let i = 1; i < w; i += 6) { r(c, x + i, y - 36, 1, 28, it.cor); if (i + 3 < w - 1) { r(c, x + i + 2, y - 24, 2, 2, it.cor); } } r(c, x + 1, y - 13, w - 2, 1, it.cor); }, { w: 90, wm: [40, 260], cor: "#e4dfd2", mat: "metal" });
  est("janela-grade", "Janela com grade", (c, R, x, y, it) => janela(c, R, x + 6, y - it.h, it.w, it.h - 5, { grade: it.cor }), { w: 38, wm: [20, 90], h: 36, hm: [22, 60], cor: "#e4dfd2", mat: "metal", livre: 1 });
  est("janela-basculante", "Janela basculante", (c, R, x, y, it) => janela(c, R, x + 6, y - it.h, it.w, it.h - 5, { tipo: "basculante" }), { w: 24, wm: [16, 60], h: 30, hm: [20, 50], mat: "metal", livre: 1 });
  est("janela-veneziana", "Janela de madeira", (c, R, x, y, it) => janela(c, R, x + 16, y - it.h, it.w, it.h - 5, { tipo: "veneziana", caix: it.cor }), { w: 36, wm: [24, 60], h: 38, hm: [26, 56], cor: "#6e4527", mat: "madeira", livre: 1 });
  est("porta-ferro", "Porta de ferro", (c, R, x, y, it) => porta(c, R, x + 6, y, 30, 73, it.cor), { cor: "#8a8f94", mat: "metal" });
  est("porta-madeira", "Porta de madeira", (c, R, x, y, it) => porta(c, R, x + 6, y, 30, 73, it.cor, { tipo: "madeira" }), { cor: "#7a4a2a", mat: "madeira" });
  est("porta-aco", "Porta de aço de comércio", (c, R, x, y, it) => portaAco(c, R, x + 4, y - it.h, it.w, it.h, { cor: it.cor, txt: it.txt }), { w: 90, wm: [44, 220], h: 80, hm: [60, 110], cor: "#80858c", txt: "", mat: "metal" });
  est("portao-garagem", "Portão de garagem", (c, R, x, y, it) => { const w = it.w, t = y - 80, k = it.cor; r(c, x, t, w, 80, shade(k, -0.3)); for (let i = 0; i < w; i += 6) { r(c, x + i, t + 2, 5, 76, k); r(c, x + i, t + 2, 1, 76, shade(k, 0.25)); r(c, x + i + 4, t + 2, 1, 76, shade(k, -0.3)); } for (const j of [0, 24, 52, 77]) { r(c, x, t + j, w, 3, shade(k, 0.1)); r(c, x, t + j + 2, w, 1, shade(k, -0.5)); } for (let i = 0; i < w - 4; i += 6) r(c, x + i + 1, t + 5, 3, 17, "#141018"); const m = x + (w >> 1); r(c, m - 1, t, 2, 80, tinta(k)); r(c, m + 4, t + 40, 4, 6, "#d8b84a"); P.grime(c, x, y - 14, w, 14, "#5a3420", 0.6); if (CEN.est !== "a") { buraco(c, x + 3, t + 3, (w >> 1) - 8, 74); r(c, x + 3, t + 3, 5, 77, k); } }, { w: 100, wm: [60, 200], cor: "#3f7a4e", mat: "metal" });
  est("portao-social", "Portão de grade", (c, R, x, y, it) => { const t = y - 78, k = it.cor, ks = shade(k, -0.45), a = CEN.est === "a" ? 36 : 14; r(c, x, t - 2, 3, 80, k); r(c, x + 38, t - 2, 3, 80, k); r(c, x + 40, t - 2, 1, 80, ks); for (let i = 4; i < a; i += 5) { r(c, x + i, t + 2, 2, 74, k); r(c, x + i + 1, t + 2, 1, 74, ks); r(c, x + i, t - 3, 1, 4, k); } for (const j of [4, 38, 72]) { r(c, x + 3, t + j, a, 2, k); r(c, x + 3, t + j + 1, a, 1, ks); } r(c, x + 33, t + 40, 4, 6, "#d8b84a"); }, { cor: "#c9c4b8", mat: "metal" });
  est("cobogo", "Parede de cobogó", (c, R, x, y, it) => { const w = Math.floor(it.w / 12) * 12, h = Math.floor(it.h / 12) * 12; r(c, x, y - h, w, h, "#120c10"); for (let j = 0; j < h; j += 12) for (let i = 0; i < w; i += 12) { const k = shade(it.cor, R() * 0.16 - 0.1), X = x + i, Y = y - h + j; P.outline(c, X, Y, 12, 12, k); r(c, X, Y, 12, 1, shade(k, 0.25)); P.outline(c, X + 1, Y + 1, 10, 10, shade(k, -0.2)); for (let q = 0; q < 4; q++) { r(c, X + 2 + q, Y + 5 - q, 1, 2, k); r(c, X + 9 - q, Y + 5 - q, 1, 2, k); r(c, X + 2 + q, Y + 5 + q, 1, 2, shade(k, -0.15)); r(c, X + 9 - q, Y + 5 + q, 1, 2, shade(k, -0.15)); } } }, { w: 72, wm: [24, 240], h: 60, hm: [24, 120], cor: "#c06a44" });
  est("rampa", "Rampa de concreto", (c, R, x, y, it) => { const w = it.w, h = 26; for (let i = 0; i < w; i++) { const a = Math.round(h * i / w); r(c, x + i, y - a - 1, 1, a + 1, i % 23 === 0 ? "#6a675f" : "#8d8a84"); r(c, x + i, y - a - 2, 1, 2, "#c4c0b6"); } P.speck(c, R, x + w * 0.4, y - 8, w * 0.6, 8, ["#6a675f", "#a5a196"], w); }, { w: 90, wm: [50, 200], uso: "Enfeite de fundo." });
  // coberturas soltas para pôr em cima de qualquer casa
  const teto = (id, nome, fn, o) => peca("estrut", id, nome, fn, Object.assign({ mat: "metal", camada: "meio", atras: 1 }, o));
  teto("caixa-dagua-azul", "Caixa d'água com base", (c, R, x, y, it) => { concreto(c, R, x + 3, y - 12, 7, 12); concreto(c, R, x + 34, y - 12, 7, 12); concreto(c, R, x, y - 16, 44, 5); caixaAgua(c, R, x + 2, y - 16, 40, 28, it.cor); }, { cor: "#2f76b8" });
  teto("parabolica", "Antena parabólica", (c, R, x, y) => parabolica(c, x + 14, y, 14));
  teto("antena-tv", "Antena espinha de peixe", (c, R, x, y) => espinha(c, x + 10, y, 38));
  teto("varal-laje", "Varal de laje", (c, R, x, y, it) => varal(c, R, x, x + it.w - 2, y), { w: 90, wm: [40, 260], mat: "pano" });
  teto("relogio-luz", "Padrão de luz", (c, R, x, y) => { concreto(c, R, x + 2, y - 78, 14, 78); relogio(c, x + 1, y - 66); r(c, x + 6, y - 96, 3, 20, "#8a8e90"); r(c, x + 4, y - 98, 8, 4, "#5a5e60"); });
  teto("hidrometro", "Hidrômetro", (c, R, x, y) => { r(c, x, y - 22, 24, 22, "#a8a296"); r(c, x, y - 22, 24, 2, "#ccc6ba"); r(c, x + 3, y - 17, 18, 13, "#1c181c"); r(c, x + 4, y - 9, 16, 3, "#3f74b0"); P.circle(c, x + 12, y - 10, 4, "#2f5f9e"); P.circle(c, x + 12, y - 11, 2, "#dce8f0"); for (let i = 5; i < 20; i += 4) r(c, x + i, y - 17, 1, 13, "#7a7e84"); });
})();
