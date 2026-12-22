/* ==== SAÍDAS DE ZUMBI v29.57 ==== o zumbi vem andando do fundo do mapa em toda saída, e a saída combina com a parede do cômodo.
   Nada disto vai pela rede: os dois aparelhos desenham a partir de state, emerge, bar, x e y, que já iam. */
window.SAI = (() => {
  // aparência -> nome no criador. "hole" é a automática: olha a parede e escolhe
  const TIPOS = [["hole", "Combina com a parede"], ["rasgo", "Grade rasgada"], ["quebrado", "Muro quebrado"], ["cercado", "Cercado de tábua"], ["mato", "Moita"], ["tapume", "Tapume de zinco"], ["portao", "Portão arrombado"], ["beco", "Beco"], ["door", "Porta arrombada"], ["window", "Janela quebrada"], ["shutter", "Porta de aço rasgada"], ["gap", "Buraco no tijolo"]];
  const NOVOS = { rasgo: 1, quebrado: 1, cercado: 1, mato: 1, tapume: 1, portao: 1, beco: 1 };
  const VAZADA = { grade: 1, nada: 1, muro: 1, tijolo: 1 }; // paredes de rua por onde dá para ver o fundo do mapa
  const RISO = 28, LADO = 74;

  // ---------------------------------------------------------------- qual saída combina com esta parede
  /** A saída como ela aparece: { look, vz }. vz = dá para ver o fundo do mapa através dela. fach = tem fachada atrás do ponto. */
  function combina(t, s, y, fach) {
    if (s.base) return { look: NOVOS[t] ? "beco" : t };
    const p = s.fora ? s.parede.tipo : "dentro", alto = y < G0, vaz = VAZADA[p] && !fach;
    let l = t;
    if (vaz) {
      const auto = alto ? "cercado" : p === "grade" ? "rasgo" : p === "nada" ? "cercado" : "quebrado";
      if (alto) l = /^(mato|portao|tapume|cercado|door|window)$/.test(l) ? l : auto;
      else if (l === "hole" || l === "gap" || l === "beco" || l === "rasgo" && p !== "grade" || l === "quebrado" && !/^(muro|tijolo)$/.test(p)) l = auto;
      else if (p === "grade" && /^(door|window|shutter)$/.test(l)) l = auto;
      return { look: l, vz: NOVOS[l] ? 1 : 0 };
    }
    if (/^(rasgo|quebrado|cercado|mato|tapume)$/.test(l)) l = "hole";
    if (l === "hole") l = s.fora ? "beco" : "gap";
    return { look: l };
  }
  /** Tem fachada, muro ou outra peça grande atrás deste ponto? Então não dá para ver o fundo por ali. */
  function fachada(s, x, y) {
    return s.itens.some((o) => {
      if (o.k !== "obj") return false;
      const D = MAPA.O[o.t];
      if (!D || !(D.tras || D.atras) || D.linha) return false;
      const f = MAPA.figObj(o);
      return f.h > 58 && Math.abs(o.x - x) < f.w / 2 && Math.abs(o.y - y) < 12;
    });
  }
  /** Saídas e passagens de um cômodo do criador, já com a aparência certa. y(o) = onde o item pisa. */
  function doComodo(T, s, saidas, tetos, y) {
    const par = s.fora && !s.base ? s.parede.tipo : "";
    T.wins = saidas.map((o) => { const yb = y(o), q = combina(o.t, s, yb, fachada(s, o.x, yb)); return { x: o.x, look: q.look, vz: q.vz, par, yb, up: yb < G0 ? 1 : 0, h: o.h || (yb < G0 ? 58 : 66), sign: o.placa || void 0, kind: o.kind || void 0 }; });
    T.becos = [];
    T.open = tetos.map((o) => {
      const yb = y(o), q = { x: o.x, k: o.t, yb, up: yb < G0 ? 1 : 0 };
      if (o.t !== "alley" || s.base) return q;
      const cam = caminho(s, o.x), l = cam ? null : combina("hole", s, yb, fachada(s, o.x, yb));
      if (cam) q.esc = cam.t === "escadaria" ? 1 : 0;
      else if (par === "nada" && l.vz) q.livre = 1;
      else { q.vz = l.vz; T.becos.push({ x: o.x, look: l.look, vz: l.vz, par, yb, h: 68 }); }
      return q;
    });
    T.sai = T.wins.concat(T.becos);
  }
  /** Peça que já é um caminho para o fundo (beco, escadaria): não precisa de abertura desenhada. */
  const caminho = (s, x) => s.itens.find((o) => o.k === "obj" && /^(beco|escadaria)$/.test(o.t) && Math.abs(o.x - x) < 40);

  // ---------------------------------------------------------------- formas
  /** Linhas da abertura, de cima para baixo: [de, até], medidas do meio dela. */
  function linhas(look, h, chave) {
    const o = [];
    if (look === "shutter" || look === "gap" || look === "rasgo" || look === "fechado") {
      const w = look === "shutter" ? 30 : look === "gap" ? 32 : 34;
      for (let j = 0; j < h; j++) { const t = j / (h - 1), prof = Math.sqrt(Math.max(0.08, 1 - Math.pow((t - 0.55) / 0.62, 2))), e = Math.round(Math.sin(j * 0.45 + chave) * 1.2), hw = Math.max(4, Math.round(w / 2 * prof + Math.sin(j * 0.9 + chave * 0.1) * 0.8)); o.push([-hw + e, hw + e]); }
      return o;
    }
    if (look === "quebrado") { for (let j = 0; j < h; j++) { const t = j / (h - 1), q = Math.round((1 - t) * 11 + ((j >> 2) * 7 + chave) % 4); o.push([-15 - q, 15 + ((j >> 2) * 5 + chave) % 4 + Math.round((1 - t) * 8)]); } return o; }
    const m = look === "door" || look === "window" || look === "olddoor" || look === "ladder" ? 14 : look === "hole" ? 12 : 16;
    for (let j = 0; j < h; j++) o.push([-m, m]);
    return o;
  }
  const topoDe = (b) => (b.py != null ? b.py : b.y) - b.h;
  function caminhoClip(c, b, look) {
    const L = b._ln || (b._ln = linhas(look || b.look || "hole", b.h, Math.round(b.x))), y = topoDe(b);
    L.forEach(([a, z], j) => c.rect(Math.round(b.x) + a, y + j, z - a, 1));
  }
  /** Recorta do que vier depois (a grade, o muro) as aberturas do cômodo. Quem chama dá save e restore. */
  function fura(c, sai, par, X, w) {
    const L = (sai || []).filter((q) => q.vz && q.yb === G0 && q.look !== "cercado");
    if (!L.length) return;
    c.beginPath(); c.rect(X - 40, 0, w + 80, VH);
    for (const q of L) caminhoClip(c, { x: X + q.x, y: G0, h: q.h }, q.look === "rasgo" || q.look === "mato" ? "rasgo" : q.look === "quebrado" ? par === "tijolo" ? "fechado" : "quebrado" : "portao");
    c.clip("evenodd");
  }

  // ---------------------------------------------------------------- o que se vê lá dentro
  const COR = {
    dia: { ceu: ["#7fa9c4", "#b9cdd2"], casa: ["#a9695a", "#c2a06a", "#7f93a8"], a: "#75675d", b: "#5f544d", chao: "#8d877c", jan: "#3a4654" },
    tarde: { ceu: ["#a8505a", "#f0a860"], casa: ["#6a3438", "#7a4a34", "#54344a"], a: "#5a3c3a", b: "#472e30", chao: "#7a5846", jan: "#ffc36a" },
    noite: { ceu: ["#10182e", "#2a2a4c"], casa: ["#2b2536", "#24283a", "#332a38"], a: "#302c3a", b: "#23202c", chao: "#3a3842", jan: "#e8b04a" }
  };
  /** Viela em perspectiva, do tamanho da abertura: chão subindo, duas paredes fechando e a quebrada no fim. */
  function viela(c, R, x0, y0, w, h) {
    const K = COR[DRAW_PERIOD] || COR.noite, fw = Math.max(8, Math.round(w * 0.42)), n = (w - fw) / 2, fy = Math.round(y0 + h * 0.6), ty = Math.round(y0 + h * 0.2);
    P.vgrad(c, x0, y0, w, h, K.ceu);
    if (DRAW_PERIOD === "noite") for (let k = 0; k < 3; k++) P.r(c, x0 + R.i(2, w - 3), y0 + R.i(1, Math.max(2, h * 0.2)), 1, 1, "#9aa3d8");
    for (let x = x0 + (n | 0) - 1; x < x0 + w - n + 1;) { const q = R.i(4, 7), t = R.i(6, 12); P.r(c, x, fy - t, q, t, R.p(K.casa)); P.r(c, x + 1, fy - t + 2, 1, 2, K.jan); x += q; }
    for (let y = fy; y < y0 + h; y++) { const t = (y - fy) / Math.max(1, y0 + h - fy); P.r(c, x0 + Math.floor(n * (1 - t)), y, Math.ceil(fw + 2 * n * t) + 1, 1, shade(K.chao, -0.28 + t * 0.2 - ((y - fy) % 7 === 3 ? 0.1 : 0))); }
    for (let i = 0; i < n; i++) for (const L of [0, 1]) {
      const t = i / n, x = L ? x0 + w - 1 - i : x0 + i, a = Math.round(lerp(y0, ty, t)), b = Math.round(lerp(y0 + h, fy, t)), k = L ? K.b : K.a;
      P.r(c, x, a, 1, b - a, shade(k, -0.3 + t * 0.3));
      for (let q = 1; q < 6; q++) P.r(c, x, Math.round(lerp(a, b, q / 6)), 1, 1, shade(k, -0.45 + t * 0.3));
      if (i % 5 === 2) P.r(c, x, Math.round(lerp(a, b, 0.42)), 1, Math.max(2, Math.round((b - a) * 0.13)), i % 2 ? K.jan : shade(k, -0.6));
    }
    P.r(c, x0, y0, w, 2, "rgba(0,0,0,.45)"); P.r(c, x0, y0, 2, h, "rgba(0,0,0,.4)"); P.r(c, x0 + w - 2, y0, 2, h, "rgba(0,0,0,.4)");
  }
  function dentro(c, R, b, look) {
    const L = linhas(look || b.look, b.h, Math.round(b.x)), a = Math.min(...L.map((q) => q[0])), z = Math.max(...L.map((q) => q[1]));
    c.save(); c.beginPath(); caminhoClip(c, { x: b.x, y: b.y, py: b.py, h: b.h }, look || b.look); c.clip();
    viela(c, R, Math.round(b.x) + a, topoDe(b), z - a, b.h);
    c.restore();
  }

  // ---------------------------------------------------------------- a moldura de cada uma
  const folhas = (c, R, x, y, w, h, n) => { for (let k = 0; k < n; k++) { const q = R(), a = R() * 6.28, r = Math.sqrt(R()), px = Math.round(x + Math.cos(a) * r * w / 2), py = Math.round(y - h / 2 + Math.sin(a) * r * h / 2); P.r(c, px, py, 3, 2, q < 0.4 ? "#1f3d1c" : q < 0.75 ? "#2f5a26" : "#4a7d34"); if (q > 0.9) P.r(c, px, py, 2, 1, "#6a9e48"); } };
  const trapo = (c, x, y, h, cor) => { for (let j = 0; j < h; j++) P.r(c, x + Math.round(Math.sin(j * 0.7)), y + j, Math.max(1, 5 - j / h * 3 | 0), 1, j % 4 === 3 ? shade(cor, -0.25) : cor); };
  const entulho = (c, R, x, yb, w, cores) => { for (let k = 0; k < 12; k++) { const rh = R.i(1, 4); P.r(c, x + R.i(-w, w - 4), yb - rh, R.i(2, 6), rh, R.p(cores)); } };
  const DES = {
    rasgo(c, R, b, x, yb, h) {
      const L = linhas("rasgo", h, x), y0 = yb - h;
      // a tela cortada: fio solto na beira e uma aba dobrada para o lado
      L.forEach(([a, z], j) => { P.r(c, x + a - 1, y0 + j, 1, 1, j % 2 ? "#c2c9d0" : "#7a828a"); P.r(c, x + z, y0 + j, 1, 1, j % 2 ? "#8a929a" : "#5a626a"); if (j % 5 === 2) { P.r(c, x + a, y0 + j, R.i(2, 4), 1, "#aab2ba"); P.r(c, x + z - 3, y0 + j + 1, 3, 1, "#8a929a"); } });
      for (let j = 6; j < h - 4; j++) { const [, z] = L[j], q = Math.round(13 * Math.sin(j / h * 3.1)); for (let i = 0; i < q; i++) if ((i + j) % 3 === 0 || (i - j + 90) % 3 === 0) P.r(c, x + z + i, y0 + j + (i >> 2), 1, 1, i === q - 1 ? "#d5dbe0" : "#98a0a8"); }
      P.line(c, x - 22, y0 - 6, x - 20, yb, "#6a7078"); P.line(c, x - 21, y0 - 6, x - 19, yb, "#9aa2aa"); // mourão empenado
      trapo(c, x + L[14][1] - 2, y0 + 12, 13, "#8a2a24");
      grass(c, R, x - 16, yb); grass(c, R, x + 17, yb);
    },
    quebrado(c, R, b, x, yb, h) {
      const tij = b.par === "tijolo", L = linhas(tij ? "fechado" : "quebrado", h, x), y0 = yb - h, cor = ["#9a4a32", "#b05a3a", "#7a3a2a"];
      L.forEach(([a, z], j) => { if (!tij && y0 + j < WB - 66) return; if (j % 4 < 3) { P.r(c, x + a - 4, y0 + j, 5, 1, cor[(j >> 2) % 3]); P.r(c, x + z - 1, y0 + j, 5, 1, cor[(j >> 2) + 1 & 1 ? 2 : 0]); } else { P.r(c, x + a - 4, y0 + j, 4, 1, "#a8a296"); P.r(c, x + z, y0 + j, 4, 1, "#7a756c"); } });
      for (const q of [-1, 1]) { const px = q < 0 ? x + L[h >> 1][0] : x + L[h >> 1][1]; P.line(c, px, y0 + h * 0.4, px - q * 6, y0 + h * 0.4 - 5, "#5a3a2a"); }
      entulho(c, R, x, yb, 24, ["#9a4a32", "#8a857c", "#b05a3a", "#6a655c"]);
    },
    cercado(c, R, b, x, yb, h) {
      for (const q of [-1, 1]) { const px = x + q * 17 - 2; P.r(c, px - 1, yb - h - 5, 6, h + 5, O_); P.r(c, px, yb - h - 4, 4, h + 4, "#7a5230"); P.r(c, px, yb - h - 4, 1, h + 4, "#a8764a"); for (let j = 0; j < 5; j++) P.r(c, px + 1, yb - h + R.i(2, h - 6), 1, R.i(3, 7), "#5a3a20"); }
      for (const q of [-1, 1]) for (const j of [0.3, 0.66]) { const a = x + q * 19, y = Math.round(yb - h * j); P.r(c, q < 0 ? a - 15 : a, y - 1, 15, 6, O_); P.r(c, q < 0 ? a - 15 : a, y, 15, 4, "#8a6038"); P.r(c, q < 0 ? a - 15 : a, y, 15, 1, "#b08450"); }
      for (const q of [-1, 1]) P.r(c, x + q * 32 - 1, yb - Math.round(h * 0.8), 3, Math.round(h * 0.8), "#6a4628");
      trapo(c, x + 19, yb - h - 2, 12, "#c9a227");
      grass(c, R, x - 24, yb); grass(c, R, x + 24, yb);
    },
    mato(c, R, b, x, yb, h) {
      for (const q of [-1, 1]) { folhas(c, R, x + q * 29, yb, 32, h * 0.92, 260); folhas(c, R, x + q * 20, yb, 16, h * 0.5, 80); folhas(c, R, x + q * 42, yb, 26, h * 0.5, 110); }
      for (let k = 0; k < 9; k++) { const px = x - 15 + k * 4 + R.i(-1, 1), q = R.i(3, 8); P.r(c, px, yb - q, 1, q, k % 2 ? "#2f5a26" : "#4a7d34"); }
    },
    tapume(c, R, b, x, yb, h) {
      const cor = b.up ? "#7a6a5a" : "#6f8794";
      for (const [a, w, dy] of [[-52, 18, 3], [-34, 18, 0], [16, 18, 1], [34, 18, 5]]) { const H = h + 8 - dy; P.r(c, x + a - 1, yb - H - 1, w + 2, H + 1, O_); for (let i = 0; i < w; i++) P.r(c, x + a + i, yb - H, 1, H, shade(cor, [0.14, 0.02, -0.16, -0.05][i % 4] + (a + 90) % 7 * 0.012)); for (let k = 0; k < 7; k++) P.r(c, x + a + R.i(0, w - 3), yb - R.i(2, 16), R.i(2, 4), R.i(1, 4), R.p(["#7a4a2a", "#8a5a32"])); P.r(c, x + a + 2, yb - H + 5, 1, 1, "#e0e4ea"); }
      // a folha que arrancaram, caída de lado
      for (let j = 0; j < h - 6; j++) P.r(c, x + 13 + Math.round(j * 0.12), yb - h + 6 + j, 6, 1, shade(cor, j % 4 < 2 ? 0.1 : -0.14));
      P.r(c, x - 34, yb - Math.round(h * 0.7), 18, 7, "#c9a227"); for (let i = 0; i < 18; i += 6) P.r(c, x - 34 + i, yb - Math.round(h * 0.7), 3, 7, "#1a1612");
    },
    portao(c, R, b, x, yb, h) {
      const f = (px, w) => { P.r(c, px - 1, yb - h - 6, w + 2, h + 6, O_); P.r(c, px, yb - h - 5, w, h + 5, "#4a4e56"); P.r(c, px, yb - h - 5, 1, h + 5, "#7a828c"); };
      f(x - 20, 4); f(x + 16, 4); P.r(c, x - 21, yb - h - 8, 42, 4, O_); P.r(c, x - 20, yb - h - 7, 40, 2, "#6a7078");
      // folha empenada, aberta para o lado de cá
      for (let i = 0; i < 15; i++) { const q = Math.round(i * 0.3), px = x + 20 + i; if (i % 4 === 0 || i === 14) { P.r(c, px, yb - h + q, 2, h - q - 1, "#2e3138"); P.r(c, px, yb - h + q, 1, h - q - 1, "#7a5a44"); } for (const j of [0.02, 0.5, 0.94]) P.r(c, px, Math.round(yb - h + q + (h - q) * j), 1, 3, "#5a5048"); }
      P.r(c, x - 16, yb - Math.round(h * 0.5), 2, 5, "#c9a227"); P.line(c, x - 15, yb - h * 0.44, x - 13, yb - h * 0.24, "#8a8f9c");
    },
    beco(c, R, b, x, yb, h) {
      for (const q of [-1, 1]) { const a = q < 0 ? x - 21 : x + 16; P.r(c, a, yb - h - 6, 5, h + 6, "#5a544c"); P.r(c, a, yb - h - 6, 1, h + 6, "#8a8478"); for (let k = 0; k < 6; k++) P.r(c, a + R.i(0, 2), yb - R.i(4, h), 3, 3, "#8a4632"); }
      P.r(c, x - 21, yb - h - 6, 42, 6, "#6a645a"); P.r(c, x - 21, yb - h - 6, 42, 1, "#9a9488"); P.r(c, x - 16, yb - h, 32, 2, "rgba(0,0,0,.5)");
      P.r(c, x + 6, yb - 7, 7, 7, "#1c2026"); P.r(c, x + 7, yb - 8, 4, 1, "#343a44"); entulho(c, R, x - 6, yb, 9, ["#8a857c", "#6a655c", "#c9c2b0"]);
    }
  };
  const miolo = (l) => l === "rasgo" ? l : "beco"; // forma da abertura quando não dá para ver o fundo do mapa por ela
  /** Desenha uma saída nova. Devolve true quando era dela. */
  function entra(c, R, b, out) {
    if (!NOVOS[b.look]) return false;
    if (!b.vz) dentro(c, R, b, miolo(b.look));
    DES[b.look](c, R, b, Math.round(b.x), b.y, b.h);
    if (b.sign) { P.r(c, b.x - 12, b.y - b.h - 18, 24, 9, "#2a8a3a"); T_(c, b.sign, b.x - 11, b.y - b.h - 17); }
    return true;
  }
  const T_ = (c, t, x, y) => T(c, t, Math.round(x), Math.round(y), "#fff");

  // ---------------------------------------------------------------- o zumbi chegando
  let FL = null;
  const nevoa = () => S.period === "dia" ? "150,170,186" : S.period === "tarde" ? "150,84,72" : "14,16,34";
  const ESCURO = "6,6,14", CLARAS = Object.assign({ hole: 1, gap: 1, shutter: 1, door: 1, window: 1, cr_vao: 1 }, NOVOS); // o resto é buraco escuro (toca, alçapão, cabine)
  /** Zumbi a caminho: q de 0 (lá no fundo) a 1 (na saída). Menor, mais alto na tela e com a cor do fundo; nunca transparente. */
  function longe(c, z, q, sobe, dx, cor) {
    if (q <= 0) return;
    const s = 1 / (1 + 1.7 * (1 - q)), k = z.sc || 1, H = Math.ceil(136 * k), W = Math.ceil(150 * k);
    if (!FL || FL[0].width < W || FL[0].height < H + 8) FL = mkCanvas(Math.max(W, FL ? FL[0].width : 0), Math.max(H + 8, FL ? FL[0].height : 0));
    const [f, x] = FL, em = z.emerge, gy = z.gy;
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; x.clearRect(0, 0, f.width, f.height);
    x.setTransform(1, 0, 0, 1, Math.round(W / 2) - Math.round(z.x), H - Math.round(z.y));
    z.emerge = 0; z.gy = z.y;
    try { drawZ0(x, z); } finally { z.emerge = em; z.gy = gy; }
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "source-atop"; x.fillStyle = "rgba(" + cor + "," + (Math.round((1 - q) * 6) / 6 * 0.62).toFixed(2) + ")"; x.fillRect(0, 0, W, H + 8);
    const w = Math.round(W * s), h = Math.round((H + 8) * s);
    c.drawImage(f, 0, 0, W, H + 8, Math.round(z.x + dx * (1 - s) - w / 2), Math.round(z.y - sobe * (1 - s) / 0.63 - H * s), w, h);
  }
  const abre = (z) => { const m = M(); return m.openings && m.openings.find((o) => o.spawn && o.kind === "vao" && Math.abs(o.x + o.w / 2 - z.x) < 34 && Math.abs(o.y + o.h - z.y) < 14); };
  const lado = (z) => ((Math.round(z.x) + (z.nid || 0) * 7 + Math.round((z.slot || 0) * 13)) & 1 ? 1 : -1);
  /** Desenha quem está na saída ou chegando nela. antes = passada de trás da parede. Devolve true se já cuidou do zumbi. */
  function z(c, o, antes) {
    if (o.boss || o.gib || o.state === "dead" || o.rag && o.rag.a) return false;
    const q = o.emerge > 0 ? clamp(1 - o.emerge / CHEGA, 0, 1) : 1;
    if (o.state === "out") {
      const b = S.bars[o.bar];
      if (!b) return false;
      if (b.dir !== 0) { if (q >= 1) return false; if (!antes) longe(c, o, q, RISO, -b.dir * LADO, nevoa()); return true; }
      if (b.vz) { if (antes) q < 1 ? longe(c, o, q, RISO, lado(o) * LADO, nevoa()) : drawZ0(c, o); return true; }
      if (antes) return true;
      c.save(); c.beginPath(); caminhoClip(c, b, NOVOS[b.look] ? miolo(b.look) : b.look); c.clip();
      q < 1 ? longe(c, o, q, b.py !== b.y ? 12 : b.h * 0.4, 0, CLARAS[b.look] ? nevoa() : ESCURO) : drawZ0(c, o);
      c.restore();
      return true;
    }
    if (q >= 1 || o.dropIn) return false;
    const a = abre(o), atras = a && a.vz && q < 0.86;
    if (!!antes !== !!atras) return true;
    if (atras) { longe(c, o, q, RISO, lado(o) * LADO, nevoa()); return true; }
    if (!a) { longe(c, o, q, RISO, 0, nevoa()); return true; }
    c.save();
    if (q < 0.8 && !a.livre && !a.vz) { c.beginPath(); c.rect(a.x, a.y - (a.esc ? 60 : 4), a.w, a.h + 6 + (a.esc ? 60 : 0)); c.clip(); }
    longe(c, o, q, a.esc ? 84 : RISO, a.livre || a.vz ? lado(o) * LADO : 0, S.period === "dia" && !a.livre && !a.vz ? "40,46,60" : nevoa());
    c.restore();
    return true;
  }
  const antes = (c) => { for (const o of S.zs) if (o.state === "out" ? S.bars[o.bar] && S.bars[o.bar].vz : o.emerge > 0) z(c, o, 1); };
  /** Amostra para a lista de peças do criador. */
  function icone(c, R, t) {
    const jan = t === "door" || t === "window", b = { x: 200, y: 320, h: jan ? 44 : 66, py: jan ? 296 : 320, look: t, kind: LOOK_KIND[t] };
    if (t === "rasgo" || t === "quebrado") { P.vgrad(c, 156, 236, 88, 84, ["#8fb0c4", "#c8b89a"]); c.save(); c.translate(0, -2); fura(c, [{ x: 200, yb: G0, h: 66, look: t, vz: 1 }], "muro", 0, 400); t === "rasgo" ? fence(c, 156, 244, 322, 84) : muro(c, R, 156, 258, 88, 64); c.restore(); }
    else if (!NOVOS[t]) P.r(c, 176, 236, 48, 84, "#a8824a");
    else if (t !== "beco" && t !== "portao") P.vgrad(c, 156, 244, 88, 76, ["#8fb0c4", "#c8b89a"]);
    b.vz = NOVOS[t] && t !== "beco" && t !== "portao" ? 1 : 0;
    if (t === "hole") { b.look = "gap"; }
    entry(c, R, b, false);
  }
  return { TIPOS, NOVOS, doComodo, viela, combina, fachada, caminho, fura, dentro, entra, z, antes, icone, linhas };
})();
