// ===== LUZ (v29.32): luz e sombra de verdade, barata (só retângulos e o mesmo brilho de sempre, recortado).
// 1. Parede segura luz: cada lâmpada fica presa no próprio cômodo (até a porta abrir) e a laje separa andar de cima e de baixo.
// 2. Interior escuro de dia: lá fora é sol, dentro da adega a luz é das lâmpadas (que ficam acesas de dia).
// 3. Sol entrando pelas aberturas: mancha de luz e feixe inclinado conforme a hora (alto de dia, baixo e laranja à tarde).
// 4. Sombra projetada: cada personagem joga sombra no chão para o lado oposto da lâmpada mais forte (comprimento pela
//    altura da lâmpada) e, ao ar livre, para o lado oposto do sol (curta de dia, comprida à tarde, fraca da lua à noite).
// Só nos mapas ligados em PROF.ON. Qualidade baixa: sem feixe e sem sombra de lâmpada (fica a do sol).
const LUZ = (() => {
  const CFG = {
    dentro: { dia: 0.48, tarde: 0.36, noite: 0 }, // escuro a mais dentro de casa
    lampDentro: 0.9, // lâmpada de dentro acesa de dia
    // sol: cor e força da luz que entra pelas aberturas, inclinação do feixe; sombra ao ar livre: linhas para a frente,
    // deslocamento para o lado por linha e força
    sol: { dia: { c: "#fff1d0", i: 0.75, r: 64, incl: 0.35, rows: 9, slope: 0.7, a: 0.72 }, tarde: { c: "#ffb056", i: 0.66, r: 76, incl: 0.95, rows: 15, slope: 2.8, a: 0.8 }, noite: { rows: 8, slope: 0.9, a: 0.34, incl: 0.5 } },
    sombra: 0.95 // força da sombra de lâmpada
  };
  let mapa = null, salas = [], lamps = [];
  // por onde o sol entra: janela e buraco para fora (porta entre cômodos, portão e vão de escada não)
  const SOL_K = (o) => o.kind !== "escada" && o.kind !== "porta" && o.kind !== "portao";
  const on = () => {
    const m = MAPS[S.mi];
    return !!(m && PROF.ON[m.id]);
  };
  const per = () => S.period || "noite";
  function prep(m) {
    if (mapa === m) return;
    mapa = m;
    salas = m.rooms.map((r) => ({ i: r.i, x0: r.x0, x1: r.x1, out: !!(r.T && r.T.out), up: r.up, topo: r.T && r.T.openAbove || 0 }));
    lamps = salas.map(() => []);
    for (const l of m.lights) {
      const k = salaI(l.x);
      if (k >= 0) lamps[k].push(l);
    }
  }
  function salaI(x) {
    for (let k = 0; k < salas.length; k++) if (x >= salas[k].x0 - 6 && x < salas[k].x1 + 6) return k;
    return -1;
  }
  const aberta = (xw) => {
    for (const d of mapa.doors) if (Math.abs(d.x - xw) < 16) return !!S.opened[d.id];
    return false;
  };
  // retângulo (mundo) onde a luz pode chegar
  function lim(l) {
    const k = salaI(l.x);
    if (k < 0) return null;
    const r = salas[k];
    let a = r.x0 - 6, b = r.x1 + 6, t = -1e9, u = 1e9;
    if (k === 0 || aberta(r.x0 - 6)) a = -1e9;
    if (k === salas.length - 1 || aberta(r.x1 + 6)) b = 1e9;
    if (r.up && l.x >= r.up.x0 - 4 && l.x <= r.up.x1 + 4) {
      if (l.y > UP + 4) t = UP + 9;
      else u = UP + 1;
    }
    return [a, b, t, u];
  }
  // desenha um brilho (img quadrada) centrado em (x tela, y) com raio r, recortado pelo cômodo da luz l
  function glow(c, img, l, x, y, r, camX) {
    if (!mapa) return c.drawImage(img, x - r, y - r, r * 2, r * 2);
    const L = lim(l);
    const dx = x - r, dy = y - r, d = r * 2;
    if (!L) return c.drawImage(img, dx, dy, d, d);
    const x0 = Math.max(dx, L[0] - camX), x1 = Math.min(dx + d, L[1] - camX), y0 = Math.max(dy, L[2]), y1 = Math.min(dy + d, L[3]);
    if (x1 - x0 < 1 || y1 - y0 < 1) return;
    const s = img.width / d;
    c.drawImage(img, (x0 - dx) * s, (y0 - dy) * s, (x1 - x0) * s, (y1 - y0) * s, x0, y0, x1 - x0, y1 - y0);
  }
  // intensidade da lâmpada: dentro de casa ela fica acesa de dia
  function lampK(l, k) {
    if (!on()) return k;
    prep(MAPS[S.mi]);
    const s = salas[salaI(l.x)];
    return s && !s.out ? Math.max(k, CFG.lampDentro) : k;
  }
  // escuro a mais dentro de casa (vai no mapa de luz, antes de recortar as luzes)
  function amb(c, m, camX, A, dk) {
    if (!on()) return;
    prep(m);
    const e = CFG.dentro[per()] || 0;
    if (e <= 0) return;
    c.fillStyle = `rgba(${A[0]},${A[1]},${A[2]},${Math.min(0.92, e)})`;
    for (const s of salas) {
      if (s.out) continue;
      const x0 = Math.max(0, s.x0 - 6 - camX), x1 = Math.min(VW, s.x1 + 6 - camX);
      if (x1 > x0) c.fillRect(x0, s.topo, x1 - x0, VH - s.topo);
    }
  }
  // o sol que entra pelas aberturas dos cômodos fechados
  function sol(all, m, camX) {
    if (!on()) return;
    const P = per(), C = CFG.sol[P];
    if (P === "noite" || !C) return;
    const sv = TEMPO.sol(); // chuva, céu fechado e nuvem passando apagam o sol da janela
    if (sv < 0.04) return;
    for (const o of m.openings) {
      if (!SOL_K(o)) continue;
      const k = salaI(o.x + o.w / 2);
      if (k < 0 || salas[k].out) continue;
      const x = o.x + o.w / 2;
      if (x - camX < -C.r || x - camX > VW + C.r) continue;
      all.push({ x: x + C.incl * 18, y: o.y + o.h * 0.6, r: C.r, c: C.c, i: C.i * sv });
      const piso = o.y < UP ? UP : G0;
      all.push({ x: x + C.incl * Math.max(0, piso - o.y - o.h), y: piso - 6, r: C.r * 0.7, c: C.c, i: C.i * 0.55 * sv });
    }
  }
  // feixes de sol (depois da luz, somando cor), em degraus de pixel
  function raios(g2, camX) {
    if (!on() || QUAL.tier >= 2) return;
    const P = per(), C = CFG.sol[P];
    if (P === "noite" || !C) return;
    const m = mapa, sv = TEMPO.sol() * (1 + 0.6 * TEMPO.depois());
    if (sv < 0.04) return;
    g2.globalCompositeOperation = "lighter";
    g2.fillStyle = C.c;
    const tw = 0.5 + 0.5 * Math.sin(S.t * 0.7);
    for (const o of m.openings) {
      if (!SOL_K(o)) continue;
      const k = salaI(o.x + o.w / 2);
      if (k < 0 || salas[k].out) continue;
      const s = salas[k];
      if (o.x + o.w + C.incl * 200 < camX || o.x > camX + VW) continue;
      const ytop = o.y + 2, ybot = Math.min(o.y < UP ? UP : G0, o.y + o.h + 150); // feixe de cima para na laje
      // três faixas: borda fraca, miolo mais forte (degraus, sem degradê)
      for (const [enc, al] of [[0, 0.07], [Math.max(2, o.w * 0.22), 0.07 + 0.03 * tw]]) {
        g2.globalAlpha = Math.min(0.2, al * sv);
        for (let y = ytop; y < ybot; y += 2) {
          const off = (y - ytop) * C.incl, a = Math.max(s.x0, o.x + enc + off), b = Math.min(s.x1, o.x + o.w - enc + off);
          if (b > a) g2.fillRect(Math.round(a), y, Math.round(b - a), 2);
        }
      }
    }
    // poeira no feixe
    g2.globalAlpha = 0.5 * Math.min(1, sv);
    for (const o of m.openings) {
      if (!SOL_K(o) || o.x > camX + VW || o.x + o.w + 200 < camX) continue;
      const k = salaI(o.x + o.w / 2);
      if (k < 0 || salas[k].out) continue;
      for (let j = 0; j < 5; j++) {
        const f = (S.t * (0.04 + j * 0.013) + j * 0.37) % 1, y = o.y + 6 + f * (o.h + 60), x = o.x + 4 + ((j * 53) % Math.max(4, o.w - 8)) + (y - o.y) * C.incl + Math.sin(S.t + j) * 3;
        g2.fillRect(Math.round(x), Math.round(y), 1, 1);
      }
    }
    g2.globalAlpha = 1;
    g2.globalCompositeOperation = "source-over";
  }
  // sombra no chão da frente: a lâmpada fica na parede do fundo, então a sombra vem para a frente (para baixo na tela)
  // e escorrega para o lado oposto da luz. Linha a linha, cada vez mais estreita, força em 3 degraus (pixel, sem degradê).
  function chao(g2, x, y, rows, slope, a, w0) {
    if (rows < 2 || a < 0.03) return;
    let band = -1;
    for (let j = 0; j < rows; j++) {
      const t = j / rows, b = t < 0.4 ? 0 : t < 0.75 ? 1 : 2;
      if (b !== band) {
        band = b;
        g2.globalAlpha = a * [1, 0.6, 0.3][b];
      }
      const w = Math.max(3, Math.round(w0 * (1 - t * 0.55))), cx = x + slope * j;
      g2.fillRect(Math.round(cx - w / 2), y + j, w, 1);
    }
  }
  // as duas lâmpadas que mais pesam num ponto do chão (mesmo cômodo, mesmo andar)
  function fortes(k, x, y) {
    const s = salas[k], baixo = y > UP + 4, lk = periodCfg().lamps;
    let b1 = null, b2 = null;
    for (const l of lamps[k]) {
      if (l.y > y - 12 || (s.up && baixo !== l.y > UP + 4 && l.x >= s.up.x0 && l.x <= s.up.x1)) continue;
      const R = Math.max(120, l.r * 1.6), dx = Math.abs(x - l.x);
      if (dx > R) continue;
      const w = l.i * lampK(l, lk) * (1 - dx / R) * (l.neon ? 0.5 : 1);
      if (!b1 || w > b1.w) { b2 = b1; b1 = { l, w }; } else if (!b2 || w > b2.w) b2 = { l, w };
    }
    return [b1, b2];
  }
  // sombra de um objeto parado, assada no cenário quando o mapa é montado (de graça no jogo)
  function assada(c, m, x, y, h, w0) {
    if (!PROF.ON[m.id]) return;
    prep(m);
    const k = salaI(x);
    if (k < 0) return;
    c.fillStyle = "#06040c";
    const [b] = fortes(k, x, y);
    if (b && b.w >= 0.06) {
      const dx = x - b.l.x, hl = Math.max(30, y - b.l.y);
      chao(c, x, y + 1, Math.round(Math.min(18, Math.max(4, (h * 22) / hl))), Math.max(-2.2, Math.min(2.2, (dx / hl) * 1.6)), Math.min(0.6, b.w * 1.8), w0);
    }
    const C = CFG.sol[per()];
    if (salas[k].out && C) chao(c, x, y + 1, Math.round(C.rows * h / 62), C.slope, C.a * 0.8, w0);
    c.globalAlpha = 1;
  }
  // sombra projetada de um personagem de altura h com o pé em (x, y)
  function proj(g2, x, y, h) {
    const k = salaI(x);
    if (k < 0) return;
    const s = salas[k], P = per(), baixo = y > UP + 4, w0 = h > 80 ? 36 : 24;
    g2.fillStyle = "#06040c";
    if (QUAL.tier < 2) {
      const [b1, b2] = fortes(k, x, y);
      for (const b of [b1, QUAL.tier > 0 ? null : b2]) {
        if (!b || b.w < 0.06) continue;
        const dx = x - b.l.x, hl = Math.max(30, y - b.l.y), rows = Math.round(Math.min(30, Math.max(9, (h * 30) / hl))), slope = Math.max(-2.2, Math.min(2.2, (dx / hl) * 1.6));
        chao(g2, x, y + 1, rows, slope, Math.min(0.8, b.w * 2.2 * CFG.sombra * (b === b1 ? 1 : 0.6)), w0);
      }
    }
    if (s.out || (!baixo && s.topo)) {
      const C = CFG.sol[P];
      if (C) chao(g2, x, y + 1, Math.round(C.rows * h / 62), C.slope, C.a, w0);
    }
    g2.globalAlpha = 1;
  }
  return { CFG, on, prep, lim, glow, lampK, amb, sol, raios, proj, assada };
})();
