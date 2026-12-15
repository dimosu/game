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
  return { R, assenta, desenha, get ok() { return ok; }, im };
})();
