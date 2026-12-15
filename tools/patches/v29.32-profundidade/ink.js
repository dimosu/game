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
  const BASE = G0 - 1; // pé no chão, logo atrás da linha dos pés dos personagens (com G0 - 3 parecia flutuar)
  // primeiro plano: props no chão da FRENTE (entre a câmera e a ação), em fração da largura do cômodo e linha do piso.
  // Ficam translúcidos quando alguém passa atrás. É o que dá a sensação de ambiente em perspectiva.
  // [variante, fração do cômodo]. A variante .p1/.p2 já vem do Ink na escala daquela linha do piso (sem esticar pixel).
  const ESC = { p1: 1.25, p2: 1.45 };
  const FRENTE = {
    AVENIDA: [["galao.p2", 0.2], ["tambor.p1", 0.55], ["planta.p1", 0.85]],
    PRACINHA: [["samambaia.p1", 0.15], ["mesinha.p2", 0.5], ["banqueta.p1", 0.8]],
    ADEGA: [["engradado.p2", 0.3], ["galao.p1", 0.75]],
    LOUNGE: [["sofa-costas.p1", 0.55], ["samambaia.p2", 0.08], ["mesinha.p1", 0.85]],
    ESTOQUE: [["engradado.p1", 0.2], ["tambor.p1", 0.5], ["galao.p2", 0.8]],
    QUINTAL: [["samambaia.p2", 0.25], ["planta.p2", 0.6], ["galao.p1", 0.9]]
  };
  const linha = (id) => {
    const s = ESC[id.split(".")[1]] || 1;
    return Math.round(((s - 1) / PROF.CFG.K) * (VH - G0) - 0.5);
  };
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
        // varia o lado: metade olha pra esquerda (variante .e), se existir e couber no mesmo lugar
        const ide = R[id + ".e"] && rng() < 0.5 && R[id + ".e"][2] <= w + 4 ? id + ".e" : id;
        postos.push([ide, x + q[4]]);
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
    for (const r of m.rooms) for (const [id, f] of FRENTE[r.T && r.T.name] || []) {
      const q = R[id], j = linha(id);
      if (!q) continue;
      const w = q[2], a0 = r.x0 + 20, a1 = r.x1 - 20 - w;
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
  // sombra de contato: o prop assenta numa mancha escura um pouco maior que ele (oclusão), 4 linhas
  function sombraPe(c, cx, y, w) {
    const rows = [[0.96, 0.5], [1.06, 0.62], [1, 0.42], [0.82, 0.22]];
    for (let i = 0; i < rows.length; i++) {
      const ww = Math.round(w * rows[i][0]);
      c.fillStyle = `rgba(6,4,12,${rows[i][1]})`;
      c.fillRect(Math.round(cx - ww / 2), y - 1 + i, ww, 1);
    }
  }
  // sombra de contato (elipse de pixel, sem borrar) e o prop com o pé em y
  function desenha(c, id, cx, y, flip) {
    const q = R[id];
    if (!q || !ok) return;
    const w = q[2];
    sombraPe(c, cx, y, w);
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
      const w = q[2], h = q[3];
      if (X + w / 2 < 0 || X - w / 2 > VW) continue;
      // alguém atrás (o desenho cobre o corpo dele na tela)? fica translúcido para mostrar o personagem
      const a = X - w / 2, b = X + w / 2, top = Y - h, tela = (x) => VW / 2 + (x - camX - VW / 2);
      const cobre = (x, y) => tela(x) > a - 4 && tela(x) < b + 4 && y > top + 6;
      let atras = S.player && !S.player.dead && cobre(S.player.x, S.player.y);
      if (!atras) for (const z2 of S.zs) if (z2.state !== "dead" && cobre(z2.x, z2.y)) { atras = true; break; }
      if (!atras) for (const q2 of S.bots || []) if (q2 && !q2.dead && cobre(q2.x, q2.y)) { atras = true; break; }
      p.al = (p.al == null ? 1 : p.al) + ((atras ? 0.35 : 1) - (p.al == null ? 1 : p.al)) * 0.2;
      g2.globalAlpha = p.al;
      sombraPe(g2, X, Y, w);
      g2.drawImage(im, q[0], q[1], w, h, Math.round(X - q[4]), Math.round(Y - q[5]), w, h);
    }
    g2.globalAlpha = 1;
  }
  return { R, assenta, desenha, frente, get ok() { return ok; }, im };
})();
