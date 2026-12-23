// ===== GIB (v29.32): desmembramento, cabeça explodindo e sangue escorrendo na parede.
// Os pedaços saem do PRÓPRIO quadro do zumbi naquele instante (mesma arte, mesma roupa), cortados em partes com a
// borda do corte em vermelho, e voam com física (gravidade, giro, quique, sangrando até parar no chão).
// - cabeça: tiro na cabeça que mata (todo tiro na cabeça é crítico) explode a cabeça; o corpo cai sem ela e jorra do pescoço
// - corte: escopeta de perto, sniper, facão/taco/faca e às vezes rifle: tronco voa, pernas caem
// - explosão: o corpo vira 5 a 8 pedaços
// Opção no menu (Desmembramento: ligado/desligado), acima da intensidade do sangue. Sangue desligado = sem pedaços.
const GIB = (() => {
  const CFG = {
    max: 48, // pedaços ao mesmo tempo
    vida: 9, // segundos no chão antes de sumir
    cabeca: { sniper: 1, shotgun: 1, rifle: 0.8, lmg: 0.7, pistol: 0.45, smg: 0.35, ray: 0.5, rocket: 1 },
    corte: { shotgun: [0.65, 90], sniper: [0.5, 9e9], rifle: [0.12, 9e9], lmg: [0.15, 9e9] },
    melee: { facao: 0.45, taco: 0.25, faca: 0.15 }
  };
  let lista = [], de = null, ult = -1;
  const on = () => CONFIG.desmembra !== "off" && CONFIG.gore !== "off" && MAPS[S.mi] && PROF.ON[MAPS[S.mi].id];
  const SANG = ["#8a0a0e", "#b01014", "#6a0608"];
  // quadro atual do zumbi num canvas próprio, já virado pro lado que ele olha
  function quadro(z) {
    const [kk, fr, s] = zFrame(z), f2 = s.f, img = VIMG[(z.armor === 0 && ZARM[(ZV[z.v] || {}).acc] ? z.v + "~" : z.v) + ":" + kk] || IMG[kk];
    if (!img) return null;
    const [cv, x] = mkCanvas(f2, f2);
    if (z.face < 0) { x.translate(f2, 0); x.scale(-1, 1); }
    x.drawImage(img, fr * f2, 0, f2, f2, 0, 0, f2, f2);
    x.setTransform(1, 0, 0, 1, 0, 0);
    // cabeça deste quadro (centro), em coordenadas do canvas já virado
    const q = ZHEAD.q[kk], tam = ZHEAD.tam[z.type] || [14, 14];
    let hc = null;
    if (q && q.length >= fr * 2 + 2) {
      const hx = q[fr * 2] + tam[0] / 2, hy = q[fr * 2 + 1] + tam[1] / 2; // q = canto de cima da cabeça
      hc = [z.face < 0 ? f2 - hx : hx, hy, tam[0], tam[1]];
    }
    // canto do canvas no mundo (pé = z.x, z.y; âncora s.ax), escala do zumbi
    const sc = z.sc || 1, ox = z.face < 0 ? z.x - (f2 - s.ax) * sc : z.x - s.ax * sc, oy = z.y - f2 * sc;
    return { cv, x, f2, hc, sc, ox, oy };
  }
  // v29.33: separa o quadro em partes do corpo pelos pixels (cabeça pela caixa do ZHEAD; quadril a ~56% da altura;
  // tronco = faixa da cintura subindo; o que sai dela acima do quadril é braço; abaixo, duas pernas pelo meio delas).
  // Bordas com ruído de 1 px para o rasgo não sair reto. Devolve [{id, b:[x0,y0,x1,y1], dentro, cx}]
  function anatomia(Q) {
    const f2 = Q.f2, m = Q.m, [bx0, by0, bx1, by1] = Q.bb, H = by1 - by0, hc = Q.hc;
    const ru = (X, Y) => ((((X * 73856093) ^ (Y * 19349663)) >>> 0) % 3) - 1;
    const naCab = (X, Y) => hc && Math.abs(X - hc[0]) <= hc[2] / 2 + (ru(X, Y) > 0 ? 1 : 0) && Math.abs(Y - hc[1]) <= hc[3] / 2;
    const deitado = (bx1 - bx0) > H * 1.25;
    const lab = new Int8Array(f2 * f2).fill(-1);
    if (deitado) {
      // corpo no chão: corta no comprimento (cabeça, peito, quadril, pernas)
      const L = bx1 - bx0;
      for (let Y = by0; Y < by1; Y++) for (let X = bx0; X < bx1; X++) {
        if (!m[Y * f2 + X]) continue;
        if (naCab(X, Y)) { lab[Y * f2 + X] = 0; continue; }
        const t = (X - bx0 + ru(X, Y)) / L;
        lab[Y * f2 + X] = t < 0.36 ? 1 : t < 0.62 ? 2 : 4;
      }
    } else {
      const yq = by0 + Math.round(H * 0.56);
      // cintura: trecho opaco mais largo na linha um pouco acima do quadril
      const yc = Math.max(by0, yq - 2);
      let a0 = -1, a1 = -1, run0 = -1;
      for (let X = bx0; X <= bx1; X++) {
        const o = X < bx1 && m[yc * f2 + X];
        if (o && run0 < 0) run0 = X;
        if (!o && run0 >= 0) { if (X - run0 > a1 - a0) { a0 = run0; a1 = X; } run0 = -1; }
      }
      if (a0 < 0) { a0 = bx0; a1 = bx1; }
      const t0 = a0 - 1, t1 = a1 + 1;
      // meio das pernas: média dos pixels abaixo do quadril
      let sx = 0, n = 0;
      for (let Y = yq; Y < by1; Y++) for (let X = bx0; X < bx1; X++) if (m[Y * f2 + X]) { sx += X; n++; }
      const ml = n ? sx / n : (a0 + a1) / 2;
      for (let Y = by0; Y < by1; Y++) for (let X = bx0; X < bx1; X++) {
        if (!m[Y * f2 + X]) continue;
        const k = Y * f2 + X;
        if (naCab(X, Y)) lab[k] = 0;
        else if (Y < yq + ru(X, Y)) lab[k] = X < t0 + ru(Y, X) ? 2 : X > t1 + ru(Y, X) ? 3 : 1;
        else lab[k] = X < ml + ru(X, Y) * 0.6 ? 4 : 5;
      }
    }
    const NOME = ["cabeca", "tronco", "braco", "braco", "perna", "perna"], out = [];
    for (let id = 0; id < 6; id++) {
      let x0 = f2, y0 = f2, x1 = -1, y1 = -1, n = 0, sx = 0;
      for (let Y = by0; Y < by1; Y++) for (let X = bx0; X < bx1; X++) if (lab[Y * f2 + X] === id) {
        n++; sx += X;
        if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
      }
      if (n < 6) continue;
      out.push({ id: NOME[id], b: [x0, y0, x1, y1], cx: sx / n, dentro: (X, Y) => lab[Y * f2 + X] === id });
    }
    return out;
  }
  // recorta uma região do quadro (máscara por função), pinta de vermelho a borda do corte e cria o pedaço
  function pedaco(Q, x0, y0, x1, y1, dentro, z, vx, vy, va) {
    x0 = Math.max(0, x0 | 0); y0 = Math.max(0, y0 | 0); x1 = Math.min(Q.f2, x1 | 0); y1 = Math.min(Q.f2, y1 | 0);
    const w = x1 - x0, h = y1 - y0;
    if (w < 2 || h < 2) return;
    const src = Q.x.getImageData(x0, y0, w, h), d = src.data;
    let n = 0;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = (j * w + i) * 4;
      if (!d[k + 3]) continue;
      if (dentro && !dentro(x0 + i, y0 + j)) { d[k + 3] = 0; continue; }
      n++;
    }
    if (n < 6) return;
    // borda do corte: pixel aberto cujo vizinho (dentro do quadro original) ficou de fora do pedaço
    const out = new Uint8ClampedArray(d);
    const has = (i, j) => i >= 0 && j >= 0 && i < w && j < h && d[(j * w + i) * 4 + 3] > 0;
    const origHas = (X, Y) => X >= 0 && Y >= 0 && X < Q.f2 && Y < Q.f2 && Q.m[Y * Q.f2 + X];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      if (!has(i, j)) continue;
      let corte = false;
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!has(i + a, j + b) && origHas(x0 + i + a, y0 + j + b)) corte = true;
      if (!corte) continue;
      const k = (j * w + i) * 4, c = SANG[(i + j) % 3];
      out[k] = parseInt(c.slice(1, 3), 16); out[k + 1] = parseInt(c.slice(3, 5), 16); out[k + 2] = parseInt(c.slice(5, 7), 16); out[k + 3] = 255;
    }
    // v29.33: buraco fechado dentro do pedaço (vão entre braço e barriga, corte que deixou vazado) vira carne,
    // e a borda do corte ganha uma segunda linha de entranhas por dentro
    {
      const fora = new Uint8Array(w * h), fila = [];
      const vazio = (i, j) => !out[(j * w + i) * 4 + 3];
      for (let i = 0; i < w; i++) for (const j of [0, h - 1]) if (vazio(i, j) && !fora[j * w + i]) { fora[j * w + i] = 1; fila.push(j * w + i); }
      for (let j = 0; j < h; j++) for (const i of [0, w - 1]) if (vazio(i, j) && !fora[j * w + i]) { fora[j * w + i] = 1; fila.push(j * w + i); }
      while (fila.length) {
        const q = fila.pop(), i = q % w, j = (q / w) | 0;
        for (const [a2, b2] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const I = i + a2, J = j + b2;
          if (I < 0 || J < 0 || I >= w || J >= h) continue;
          const k2 = J * w + I;
          if (!fora[k2] && vazio(I, J)) { fora[k2] = 1; fila.push(k2); }
        }
      }
      const pinta = (i, j, c) => { const k = (j * w + i) * 4; out[k] = parseInt(c.slice(1, 3), 16); out[k + 1] = parseInt(c.slice(3, 5), 16); out[k + 2] = parseInt(c.slice(5, 7), 16); out[k + 3] = 255; };
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (vazio(i, j) && !fora[j * w + i]) pinta(i, j, carneDe(i, j));
      // segunda linha do corte: pixel aberto vizinho de um pixel de corte (já vermelho), pinta como entranha
      const corte = [];
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        if (!has(i, j)) continue;
        for (const [a2, b2] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!has(i + a2, j + b2) && origHas(x0 + i + a2, y0 + j + b2)) { corte.push([i, j]); break; }
      }
      for (const [i, j] of corte) for (const [a2, b2] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const I = i + a2, J = j + b2;
        if (I >= 0 && J >= 0 && I < w && J < h && has(I, J) && Math.random() < 0.7) pinta(I, J, carneDe(I, J));
      }
    }
    const [cv, cx] = mkCanvas(w, h);
    cx.putImageData(new ImageData(out, w, h), 0, 0);
    const sc = Q.sc;
    add({ cv, w: w * sc, h: h * sc, x: Q.ox + (x0 + w / 2) * sc, y: Q.oy + (y0 + h / 2) * sc, vx, vy, a: 0, va, fy: z.gy || G0, t: 0, chao: 0, sang: 1.2 + Math.random(), pinga: 0 });
  }
  function mascara(Q) {
    const d = Q.x.getImageData(0, 0, Q.f2, Q.f2).data, m = new Uint8Array(Q.f2 * Q.f2);
    let x0 = Q.f2, y0 = Q.f2, x1 = 0, y1 = 0;
    for (let i = 0; i < m.length; i++) if (d[i * 4 + 3] > 0) {
      m[i] = 1;
      const X = i % Q.f2, Y = (i / Q.f2) | 0;
      if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
    }
    Q.m = m;
    Q.bb = [x0, y0, x1 + 1, y1 + 1];
  }
  function add(p) {
    if (de !== S) { lista = []; de = S; }
    lista.push(p);
    if (lista.length > CFG.max) lista.splice(0, lista.length - CFG.max);
  }
  const rr = (a, b) => a + Math.random() * (b - a);
  // decide o que acontece na morte (chamado antes do killZ, com o quadro que está na tela)
  function morte(z, head, src, hx, hy, ang, kind, dmg) {
    if (!on() || z.boss || z.lab) return;
    const p = S.player, dist = p ? Math.abs(z.x - p.x) : 999, dir = Math.cos(ang == null ? (z.x > (p ? p.x : 0) ? 0 : Math.PI) : ang) >= 0 ? 1 : -1;
    let modo = null;
    if (src === "boom") modo = "explode";
    else if (head && src === "gun" && Math.random() < (CFG.cabeca[kind] || 0.4)) modo = "cabeca";
    else if (src === "gun" && CFG.corte[kind] && dist < CFG.corte[kind][1] && Math.random() < CFG.corte[kind][0]) modo = "corte";
    else if (src === "melee" && p && Math.random() < (CFG.melee[p.melee] || 0)) modo = "corte";
    if (!modo) return;
    const Q = quadro(z);
    if (!Q) return;
    mascara(Q);
    const [bx0, by0, bx1, by1] = Q.bb, H = by1 - by0;
    if (modo === "cabeca" && Q.hc) {
      cabeca(z, Q, hx, hy, dir);
      return;
    }
    if (modo === "corte") {
      const yc = by0 + Math.round(H * rr(0.48, 0.6));
      // as duas metades levam o impulso do golpe (o mesmo do ragdoll): a de cima voa mais, a de baixo tomba e desliza
      let F = null;
      try { F = FIS.forca(z, head, src, dir); } catch (e) {}
      if (!F) F = [dir * rr(80, 130), -rr(90, 140)];
      // linha do corte irregular (rasgado), não reta
      const ph = Math.random() * 9, ycX = (X) => yc + Math.round(Math.sin(X * 0.9 + ph) * 1.2 + ((X * 7 + 3) % 5 === 0 ? 1 : 0));
      pedaco(Q, bx0, by0, bx1, yc + 3, (X, Y) => Y < ycX(X), z, F[0] * rr(1.05, 1.35) + dir * 30, Math.min(-120, F[1] * rr(1.1, 1.4) - 70), dir * rr(6, 11));
      pedaco(Q, bx0, yc - 3, bx1, by1, (X, Y) => Y >= ycX(X), z, F[0] * rr(0.55, 0.8), Math.min(-40, F[1] * rr(0.45, 0.7)), dir * rr(2.5, 5));
      jorro(Q.ox + (bx0 + bx1) / 2 * Q.sc, Q.oy + yc * Q.sc, dir, 18);
      z.gib = 1;
      return;
    }
    // explosão (v29.33): desmonta pelo corpo de verdade (cabeça, tronco, braços, pernas), com bordas irregulares;
    // antes era uma grade 2 x 3 de retângulos, que voava como quadrado
    const P = anatomia(Q);
    for (const pt of P) {
      // a cabeça não voa inteira (virava um quadrado voando): estoura em lascas, osso e miolo
      if (pt.id === "cabeca" && Q.hc) {
        cabeca(z, Q, Q.ox + Q.hc[0] * Q.sc, Q.oy + Q.hc[1] * Q.sc, dir);
        continue;
      }
      const lado = pt.cx < (bx0 + bx1) / 2 ? -1 : 1, sobe = pt.id === "cabeca" ? rr(260, 360) : pt.id === "tronco" ? rr(140, 240) : pt.id === "braco" ? rr(180, 300) : rr(90, 190);
      const vx = pt.id === "cabeca" ? rr(-80, 80) : lado * (pt.id === "braco" ? rr(110, 200) : pt.id === "perna" ? rr(40, 120) : rr(20, 80)) + rr(-25, 25);
      pedaco(Q, pt.b[0], pt.b[1], pt.b[2] + 1, pt.b[3] + 1, pt.dentro, z, vx, -sobe, lado * rr(4, 14));
    }
    jorro(z.x, z.y - H * 0.5 * Q.sc, 0, 30);
    z.gib = 1;
  }
  // cabeça explode: lascas da própria cabeça + osso e miolo, coroa de sangue, e o pescoço jorrando por um tempo
  function cabeca(z, Q, hx, hy, dir) {
    const [cx, cy, tw, th] = Q.hc, d = Q.x.getImageData(Math.max(0, cx - tw / 2 | 0), Math.max(0, cy - th / 2 | 0), tw, th).data;
    for (let k = 0; k < 14; k++) {
      const i = (Math.random() * tw) | 0, j = (Math.random() * th) | 0, o = (j * tw + i) * 4;
      if (!d[o + 3]) continue;
      const s = 1 + (Math.random() < 0.4 ? 1 : 0), [cv, x] = mkCanvas(s, s);
      x.fillStyle = `rgb(${d[o]},${d[o + 1]},${d[o + 2]})`;
      x.fillRect(0, 0, s, s);
      add({ cv, w: s, h: s, x: Q.ox + cx * Q.sc, y: Q.oy + cy * Q.sc, vx: dir * rr(40, 200) + rr(-60, 60), vy: -rr(120, 300), a: 0, va: rr(-20, 20), fy: z.gy || G0, t: 0, chao: 0, sang: 0.3, pinga: 0, mini: 1 });
    }
    for (let k = 0; k < 8; k++) {
      const [cv, x] = mkCanvas(2, 2);
      x.fillStyle = k % 2 ? "#e8e0c8" : "#d86a7a";
      x.fillRect(0, 0, 2, k % 3 ? 1 : 2);
      add({ cv, w: 2, h: 2, x: hx, y: hy, vx: dir * rr(60, 220) + rr(-40, 40), vy: -rr(80, 260), a: 0, va: rr(-20, 20), fy: z.gy || G0, t: 0, chao: 0, sang: 0.2, pinga: 0, mini: 1 });
    }
    if (typeof spray === "function") {
      spray(hx, hy, -Math.PI / 2, ["crown"], "L", false, { z });
    }
    if (typeof drops === "function") drops(hx, hy, -Math.PI / 2, 16, 1.1, z.gy || G0, [100, 300]);
    S.cam.shake = Math.max(S.cam.shake, 2.5);
    z.semCab = { cx, cy, tw, th, t: S.t };
  }
  function jorro(x, y, dir, n) {
    if (typeof drops === "function") drops(x, y, dir ? (dir > 0 ? -0.5 : Math.PI + 0.5) : -Math.PI / 2, n, 1.2, G0, [80, 260]);
    if (typeof spray === "function") spray(x, y, -Math.PI / 2 + dir * 0.4, ["burst"], "S", false, {});
  }
  // desenha o zumbi sem cabeça (pescoço cortado), em vez do quadro normal; true = já desenhou
  let TMP = null;
  function semCabeca(c, img, kk, fr, z, a, sc) {
    if (!z.semCab) return false;
    const s = SHEETS[kk], f2 = s.f, q = ZHEAD.q[kk], tam = ZHEAD.tam[z.type] || [14, 14];
    if (!TMP || TMP[0].width < f2) TMP = mkCanvas(f2, f2);
    const [cv, x] = TMP;
    x.clearRect(0, 0, cv.width, cv.height);
    x.drawImage(img, fr * f2, 0, f2, f2, 0, 0, f2, f2);
    if (q && q.length >= fr * 2 + 2) {
      const w = tam[0] + 2, h = tam[1] + 1, hx = q[fr * 2] + tam[0] / 2, hy = q[fr * 2 + 1] + tam[1] / 2;
      const rx = Math.round(hx - w / 2), ry = Math.round(hy - h / 2) - 1, P = pescoco(x, kk, fr, rx, ry, w, h, f2);
      if (P.meio) {
        // v29.33: neste quadro (caindo de costas) a caixa da cabeça cai no meio do corpo: não abre buraco,
        // só marca uma ferida (antes ficava um buraco vazio na barriga)
        x.globalCompositeOperation = "source-atop";
        for (const [i, j, c] of P.ferida) { x.fillStyle = c; x.fillRect(i, j, 1, 1); }
        x.globalCompositeOperation = "source-over";
        return desenhaSem(c, cv, z, s, f2, a, sc);
      }
      x.clearRect(rx, ry, w, h);
      // o que ficou vazado no meio do corpo vira carne e sangue (pedido do dono 15/12)
      for (const [i, j, c] of P.carne) { x.fillStyle = c; x.fillRect(i, j, 1, 1); }
      // toco do pescoço
      x.globalCompositeOperation = "source-atop";
      x.fillStyle = "#7a0606";
      x.fillRect(Math.round(hx - w / 2), Math.round(hy + h / 2) - 1, w, 2);
      x.fillStyle = "#c00c0c";
      x.fillRect(Math.round(hx - 2), Math.round(hy + h / 2) - 1, 4, 1);
      x.globalCompositeOperation = "source-over";
      // pescoço jorrando nos primeiros segundos
      if (z.state !== "dead" || S.t - z.semCab.t < 1.6) {
        const wx = z.x + z.face * (hx - s.ax) * sc, wy = z.y - (f2 - hy - h / 2) * sc;
        if (Math.random() < 0.6 && typeof drop === "function") drop(wx, wy, rr(-30, 30) + z.face * 20, -rr(60, 160), Math.random() < 0.3 ? 2 : 1, DROPCOL[(Math.random() * 3) | 0], z.gy || G0, 0);
      }
    }
    return desenhaSem(c, cv, z, s, f2, a, sc);
  }
  function desenhaSem(c, cv, z, s, f2, a, sc) {
    c.save();
    if (a < 1) c.globalAlpha = a;
    c.translate(Math.round(z.x), Math.round(z.y));
    if (z.face < 0) c.scale(-1, 1);
    if (sc !== 1) c.scale(sc, sc);
    c.drawImage(cv, 0, 0, f2, f2, -s.ax, -f2, f2, f2);
    c.restore();
    return true;
  }
  // entranhas: vermelho escuro, sangue vivo e um rosa de tripa, em pixel
  const CARNE = ["#5a0610", "#7a0a12", "#a0141c", "#c83a4a", "#e07888"];
  const carneDe = (i, j) => {
    const h = ((i * 73856093) ^ (j * 19349663)) >>> 0, r = (h % 97) / 97;
    return r < 0.1 ? CARNE[4] : r < 0.22 ? CARNE[3] : r < 0.55 ? CARNE[2] : r < 0.85 ? CARNE[1] : CARNE[0];
  };
  // por quadro (guardado): a caixa da cabeça está no topo do corpo (abre o pescoço) ou no meio (caindo de costas)?
  // E quais pixels do buraco ficam por dentro do corpo (com corpo dos dois lados): esses viram carne.
  const PESC = new Map();
  function pescoco(x, kk, fr, rx, ry, w, h, f2) {
    const k = kk + ":" + fr;
    if (PESC.has(k)) return PESC.get(k);
    const X0 = Math.max(0, rx - 3), Y0 = Math.max(0, ry - 3), W = Math.min(f2, rx + w + 3) - X0, H = Math.min(f2, ry + h + 3) - Y0;
    const d = x.getImageData(X0, Y0, W, H).data, op = (i, j) => i >= X0 && j >= Y0 && i < X0 + W && j < Y0 + H && d[((j - Y0) * W + (i - X0)) * 4 + 3] > 40;
    let acima = 0;
    for (let i = rx; i < rx + w; i++) if (op(i, ry - 2) || op(i, ry - 3)) acima++;
    // corpo dos dois lados da caixa em muitas linhas = caixa no meio do corpo (zumbi deitado)
    let lados = 0;
    for (let j = ry; j < ry + h; j++) {
      let e = 0, dd = 0;
      for (let i = rx - 3; i < rx; i++) if (op(i, j)) e = 1;
      for (let i = rx + w; i < rx + w + 3; i++) if (op(i, j)) dd = 1;
      if (e && dd) lados++;
    }
    const r = { meio: acima > w * 0.35 || lados > h * 0.4, carne: [], ferida: [] };
    if (r.meio) {
      // ferida pequena e irregular (3 a 5 px), não um bloco
      const cx = Math.round(rx + w / 2), cy = Math.round(ry + h / 2);
      for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [1, 1], [0, -1], [2, 1], [-1, 1]]) if (op(cx + i, cy + j)) r.ferida.push([cx + i, cy + j, i === 0 && j === 0 ? CARNE[3] : carneDe(cx + i, cy + j)]);
    } else {
      for (let j = ry; j < ry + h; j++) {
        let esq = -1, dir = -1;
        for (let i = rx - 3; i < rx; i++) if (op(i, j)) esq = i;
        for (let i = rx + w + 2; i >= rx + w; i--) if (op(i, j)) dir = i;
        const baixo = op(rx + (w >> 1), ry + h) || op(rx + (w >> 1), ry + h + 1);
        for (let i = rx; i < rx + w; i++) if (op(i, j) && ((esq >= 0 && dir >= 0) || (baixo && j >= ry + h - 3))) r.carne.push([i, j, carneDe(i, j)]);
      }
    }
    PESC.set(k, r);
    return r;
  }
  // física e desenho dos pedaços (depois dos corpos, antes dos vivos)
  function draw(g2) {
    if (de !== S) { lista = []; de = S; }
    if (!lista.length) { ult = S.t; return; }
    const dt = clamp(S.t - (ult < 0 ? S.t : ult), 0, 0.05);
    ult = S.t;
    for (const p of lista) {
      p.t += dt;
      if (!p.chao) {
        p.vy += 980 * dt;
        const px0 = p.x;
        p.x += p.vx * dt;
        // parede (porta fechada também): o pedaço bate e volta
        for (const w2 of M().walls) {
          if (w2.door && S.opened[w2.door]) continue;
          if (p.y < w2.y1 || p.y > w2.y2) continue;
          if ((px0 <= w2.x && p.x > w2.x) || (px0 >= w2.x && p.x < w2.x)) { p.x = px0; p.vx *= -0.35; p.va *= -0.5; }
        }
        p.y += p.vy * dt;
        p.a += p.va * dt;
        // sangra enquanto voa
        p.pinga -= dt;
        if (p.sang > 0 && p.pinga <= 0 && typeof drop === "function") {
          p.pinga = 0.035;
          p.sang -= 0.035;
          drop(p.x, p.y, p.vx * 0.15 + rr(-10, 10), p.vy * 0.15, 1, DROPCOL[(Math.random() * 3) | 0], p.fy, 0);
        }
        const r = Math.max(1, Math.min(p.w, p.h) / 2);
        if (p.y + r >= p.fy) {
          p.y = p.fy - r;
          if (!p.bateu && !p.mini && typeof decal === "function") {
            p.bateu = 1;
            decal(p.x - p.w / 2, p.fy - 1, p.w, 1, DROPCOL[2]);
            decal(p.x - 2, p.fy - 2, 4, 1, DROPCOL[0]);
          }
          if (Math.abs(p.vy) < 60) {
            p.chao = 1;
            // assenta deitado: pedaço comprido fica de lado (90 graus), largo fica reto; ninguém fica em pé
            const alto = p.h > p.w * 1.15, base = alto ? Math.PI / 2 : 0, q = base + Math.round((p.a - base) / Math.PI) * Math.PI;
            p.a = q;
            p.y = p.fy - (alto ? p.w : p.h) / 2 + 1;
          } else {
            p.vy = -p.vy * 0.32;
            p.vx *= 0.6;
            p.va *= 0.5;
          }
        }
      }
      const al = clamp((CFG.vida - p.t) / 1, 0, 1);
      if (al <= 0) continue;
      if (p.x < S.camX - 60 || p.x > S.camX + VW + 60) continue;
      g2.save();
      g2.globalAlpha = al;
      g2.translate(Math.round(p.x), Math.round(p.y));
      if (p.a) g2.rotate(p.a);
      g2.drawImage(p.cv, Math.round(-p.w / 2), Math.round(-p.h / 2), p.w, p.h);
      g2.restore();
    }
    lista = lista.filter((p) => p.t < CFG.vida);
  }
  // explosão, chute e galão rolando levantam os pedaços do chão de novo; dir 0 = pra longe do ponto. true = mexeu em algum
  function empurra(x, y, r, forca, dir) {
    if (de !== S) return false;
    let n = 0;
    for (const p of lista) {
      const d = Math.hypot(p.x - x, p.y - y);
      if (d > r || p.t > CFG.vida - 1) continue;
      const k = 1 - d / r, dd = dir || Math.sign(p.x - x) || 1, m = p.mini ? 1.2 : 1;
      p.chao = 0;
      p.vx = dd * forca * (0.5 + 0.5 * k) * rr(0.7, 1.2) * m;
      p.vy = -forca * (0.4 + 0.6 * k) * rr(0.6, 1) * m;
      p.va = dd * rr(5, 14);
      if (p.sang <= 0) p.sang = 0.15;
      n++;
    }
    return n > 0;
  }
  return { CFG, anatomia, quadro, mascara, morte, draw, semCabeca, empurra, get lista() { return lista; } };
})();
