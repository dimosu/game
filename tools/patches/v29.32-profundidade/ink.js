// ===== INK (v29.32): props esculpidos no Ink Studio (tools/ink, MIT) e acabados no estilo pixelart-gaussiansplat.
// O atlas media/ink/props.png sai de `python3 tools/ink/assar.py`. Aqui eles são assentados no chão de trás de cada
// cômodo (no canvas principal, então a luz do mapa já pega neles), sem cobrir perk, saída, escada, porta, baú ou banca.
const INK = (() => {
  const R = __INK_RECTS__; // id: [x, y, w, h, pivôX, pivôY]
  const im = new Image();
  let ok = 0;
  im.onload = () => {
    ok = 1;
    for (const k in LAYERS) if (LAYERS[k] && LAYERS[k].inkMiss) delete LAYERS[k];
  };
  im.src = "media/ink/props.png";
  // o que cada cômodo ganha (nome do cômodo = ZONES[*].name), na ordem de prioridade
  const SALAS = {
    AVENIDA: ["tambor", "planta", "tambor"],
    PRACINHA: ["planta", "samambaia", "banqueta"],
    ADEGA: ["engradado", "banqueta", "banqueta", "engradado", "galao"],
    LOUNGE: ["sofa", "mesinha", "samambaia", "banqueta", "planta"],
    ESTOQUE: ["engradado", "tambor", "engradado", "galao"],
    QUINTAL: ["samambaia", "planta", "tambor"]
  };
  const BASE = G0 - 3; // chão de trás: atrás dos pés dos personagens
  // primeiro plano: props no chão da FRENTE (entre a câmera e a ação), em fração da largura do cômodo e linha do piso.
  // Ficam translúcidos quando alguém passa atrás. É o que dá a sensação de ambiente em perspectiva.
  const FRENTE = { LOUNGE: [["sofa-costas", 0.55, 20], ["planta", 0.08, 26]] };
  function ocupado(m) {
    const o = [], add = (a, b) => o.push([a, b]);
    for (const p of m.perks) if (p.y === G0) add(p.x - 16, p.x + 48);
    for (const b of m.buys) if (b.y === G0) add(b.cx - 30, b.cx + 74);
    for (const s of m.spawns) if (s.y >= G0 - 4) add(s.x - 34, s.x + 34);
    for (const op of m.openings) if (op.y + op.h > G0 - 8) add(op.x - 8, op.x + op.w + 8);
    for (const d of m.doors) add(d.x - 36, d.x + 36);
    for (const p of m.plats) if (p.st) add(Math.min(p.x1, p.x2) - 10, Math.max(p.x1, p.x2) + 10);
    for (const r of m.rooms) {
      if (r.stair) add(Math.min(r.stair.fx, r.stair.tx) - 12, Math.max(r.stair.fx, r.stair.tx) + 12);
      if (r.stall != null) add(r.stall - 14, r.stall + 116);
      add(r.x0 - 10, r.x0 + 14);
      add(r.x1 - 14, r.x1 + 10);
    }
    for (const f of m.foot || []) add(f[0] - 4, f[1] + 4);
    if (m.box && m.box.y === G0) add(m.box.x - 10, m.box.x + BOX_W + 10);
    for (const d of m.dynp) if (d.y >= G0 - 2) add(d.x - 6, d.x + 40);
    for (const w of m.walls) if (!w.door && w.y2 >= G0 - 10) add(w.x - 6, w.x + 6);
    for (const f of m.front || []) add(f.x - 22, f.x + 22);
    return o;
  }
  function assenta(m, mx, L) {
    if (!PROF.ON[m.id]) return;
    if (!ok) {
      L.inkMiss = 1;
      return;
    }
    const occ = ocupado(m), rng = RNG(m.seed * 31 + 5), postos = [];
    for (const r of m.rooms) {
      const lista = SALAS[r.T && r.T.name] || [];
      for (const id of lista) {
        const q = R[id];
        if (!q) continue;
        const w = q[2], a0 = r.x0 + 16, a1 = r.x1 - 16 - w;
        if (a1 <= a0) continue;
        const ini = a0 + Math.floor(rng() * (a1 - a0));
        let x = null;
        for (let d = 0; d <= a1 - a0 && x == null; d += 6) for (const sg of [1, -1]) {
          let c = ini + sg * d;
          if (c < a0 || c > a1) continue;
          if (!occ.some((k) => c - 4 < k[1] && c + w + 4 > k[0])) { x = c; break; }
        }
        if (x == null) continue;
        occ.push([x - 4, x + w + 4]);
        postos.push([id, x + q[4]]);
      }
    }
    postos.sort((a, b) => R[a[0]][3] - R[b[0]][3]);
    for (const [id, cx] of postos) {
      try {
        LUZ.assada(mx, m, cx, BASE, R[id][3], Math.round(R[id][2] * 0.8));
      } catch (e) {}
      desenha(mx, id, cx, BASE);
    }
    m.inkProps = postos;
    // primeiro plano (não cobre perk, arma de parede, baú, saída de zumbi nem porta)
    m.inkFrente = [];
    // no primeiro plano só importa não tapar o que o jogador precisa ver: perk, arma de parede, baú, saída e porta
    const occF = [];
    for (const p of m.perks) if (p.y === G0) occF.push([p.x - 10, p.x + 44]);
    for (const b of m.buys) if (b.y === G0) occF.push([b.cx - 24, b.cx + 70]);
    for (const sp of m.spawns) if (sp.y >= G0 - 4) occF.push([sp.x - 30, sp.x + 30]);
    for (const op of m.openings) if (op.y + op.h > G0 - 8) occF.push([op.x - 6, op.x + op.w + 6]);
    for (const d of m.doors) occF.push([d.x - 30, d.x + 30]);
    if (m.box && m.box.y === G0) occF.push([m.box.x - 8, m.box.x + BOX_W + 8]);
    for (const r of m.rooms) for (const [id, f, j] of FRENTE[r.T && r.T.name] || []) {
      const q = R[id];
      if (!q) continue;
      const w = q[2] * 1.3, a0 = r.x0 + 20, a1 = r.x1 - 20 - w;
      let best = null;
      for (let d = 0; d < a1 - a0 && best == null; d += 6) for (const sg of [1, -1]) {
        const c = a0 + (a1 - a0) * f + sg * d;
        if (c < a0 || c > a1) continue;
        if (!occF.some((k) => c < k[1] && c + w > k[0])) { best = c; break; }
      }
      if (best != null) occF.push([best, best + w]);
      if (best != null) m.inkFrente.push({ id, x: best + w / 2, j });
    }
    for (const [id, cx] of postos) (m.foot = m.foot || []).push([cx - R[id][4], cx - R[id][4] + R[id][2]]);
  }
  // sombra de contato (elipse de pixel, sem borrar) e o prop com o pé em y
  function desenha(c, id, cx, y, flip) {
    const q = R[id];
    if (!q || !ok) return;
    const w = q[2], sw = Math.round(w * 0.92);
    c.fillStyle = "rgba(6,4,12,0.55)";
    c.fillRect(Math.round(cx - sw / 2) + 2, y, sw - 4, 1);
    c.fillStyle = "rgba(6,4,12,0.35)";
    c.fillRect(Math.round(cx - sw / 2), y + 1, sw, 1);
    c.fillRect(Math.round(cx - sw / 2) + 3, y + 2, sw - 6, 1);
    const dx = Math.round(cx - q[4]), dy = Math.round(y - q[5]);
    if (flip) {
      c.save();
      c.translate(dx + w, dy);
      c.scale(-1, 1);
      c.drawImage(im, q[0], q[1], w, q[3], 0, 0, w, q[3]);
      c.restore();
    } else c.drawImage(im, q[0], q[1], w, q[3], dx, dy, w, q[3]);
  }
  // desenha o primeiro plano (tela, depois dos personagens e antes da luz): escala igual à do piso naquela linha
  function frente(g2, camX) {
    const m = MAPS[S.mi];
    if (!ok || !m.inkFrente || !m.inkFrente.length || !PROF.ON[m.id]) return;
    const FH = VH - G0;
    for (const p of m.inkFrente) {
      const q = R[p.id], z = (p.j + 0.5) / FH, s = 1 + PROF.CFG.K * z, X = VW / 2 + (p.x - camX - VW / 2) * s, Y = G0 + p.j;
      const w = q[2] * s, h = q[3] * s;
      if (X + w / 2 < 0 || X - w / 2 > VW) continue;
      // alguém atrás? fica translúcido para não esconder zumbi
      const a = X - w / 2, b = X + w / 2, tela = (x) => VW / 2 + (x - camX - VW / 2);
      let atras = S.player && !S.player.dead && tela(S.player.x) > a - 6 && tela(S.player.x) < b + 6;
      if (!atras) for (const z2 of S.zs) if (z2.state !== "dead" && tela(z2.x) > a - 4 && tela(z2.x) < b + 4) { atras = true; break; }
      p.al = (p.al == null ? 1 : p.al) + ((atras ? 0.38 : 1) - (p.al == null ? 1 : p.al)) * 0.18;
      g2.globalAlpha = p.al * 0.5;
      g2.fillStyle = "#06040c";
      g2.fillRect(Math.round(a + 3), Math.round(Y), Math.round(w - 6), 2);
      g2.globalAlpha = p.al;
      g2.drawImage(im, q[0], q[1], q[2], q[3], Math.round(X - q[4] * s), Math.round(Y - q[5] * s), Math.round(w), Math.round(h));
    }
    g2.globalAlpha = 1;
  }
  return { R, assenta, desenha, frente, get ok() { return ok; }, im };
})();
