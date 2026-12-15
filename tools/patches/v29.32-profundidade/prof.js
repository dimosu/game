// ===== PROF (v29.32): profundidade 2.5D sem sair do pixel art.
// Técnica adaptada do pixelart-gaussiansplat (cobanov): luz "assada" uma vez por pixel na hora de montar o mapa,
// cor escolhida na paleta do próprio mapa em OKLab com multa por mudar de matiz (sombra puxa pro frio, luz pro
// quente), contorno tinta e grade de pixel fixa na tela. O que dá a profundidade:
//   1) chão em perspectiva: a faixa abaixo dos pés vira um piso que vem até a câmera. Cada linha cresce a partir do
//      centro da tela (escala 1 no pé do personagem até 1+K na borda de baixo), então as juntas do piso convergem
//      para o ponto de fuga e a parte da frente corre mais rápido que o fundo quando a câmera anda.
//   2) espessura das paredes: as paredes entre cômodos ganham a face lateral que some para o fundo, virada para o
//      centro da tela; ela muda de lado e de largura com a câmera.
//   3) soleira das portas no chão: a parede continua no piso como uma faixa que também entra em perspectiva.
//   4) sombra de contato embaixo de quem pisa no chão (jogador, parceiros e zumbis).
//   5) quina escura (oclusão) onde a parede encontra o chão.
// Cada mapa só liga quando foi revisado com o dono (PROF.ON). Os outros ficam como estavam.
const PROF = (() => {
  // v29.35: todos os mapas no jeito novo (dono 15/12: "aplique todas as alterações da Adega em todos os outros mapas")
  const ON = { adega: 1, lava: 1, quadra: 1, laje: 1, cristo: 1, lapa: 1, copa: 1 };
  const CFG = { K: 0.7, KB: 0.1, VY: 210, KW: 0, // v29.35: face da parede desligada (dono 15/12: a faixa escura ao lado da porta continuava; 0 = sem face)
    PORTA: 56, pe: 0 };
  // ---- cor: OKLab e rampa que guarda o matiz (porta de makeRamps do pixelart-gaussiansplat) ----
  const toLin = (c) => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  function oklab(r, g, b) {
    r = toLin(r); g = toLin(g); b = toLin(b);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  }
  const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const hueDir = (L) => { const c = Math.hypot(L[1], L[2]), k = 1 / (c + 0.035); return [L[1] * k, L[2] * k]; };
  function makePick(cols) {
    const labs = cols.map((c) => oklab(c[0] / 255, c[1] / 255, c[2] / 255)), dirs = labs.map(hueDir), memo = new Map();
    return function pick(t, base, pull = 0) {
      const key = ((t[0] * 63 | 0) << 18 | (t[1] * 63 | 0) << 12 | (t[2] * 63 | 0) << 6) * 64 + ((base[0] * 15 | 0) << 8 | (base[1] * 15 | 0) << 4 | base[2] * 15 | 0) + pull * 0.5;
      let r = memo.get(key);
      if (r) return r;
      const T = oklab(t[0], t[1], t[2]), B = oklab(base[0], base[1], base[2]), hb = hueDir(B);
      const sat = smooth(0.025, 0.07, Math.hypot(B[1], B[2])), lit = smooth(0.06, 0.3, T[0]), pen = 0.12 * (1 - pull) * sat * lit;
      let best = 0, bd = Infinity;
      for (let i = 0; i < labs.length; i++) {
        const L = labs[i], dl = T[0] - L[0], da = T[1] - L[1], db = T[2] - L[2], hx = dirs[i][0] - hb[0], hy = dirs[i][1] - hb[1];
        const d = 1.4 * dl * dl + da * da + db * db + pen * (hx * hx + hy * hy) + 8 * (1 - sat) * (L[1] * L[1] + L[2] * L[2]);
        if (d < bd) { bd = d; best = i; }
      }
      r = cols[best];
      memo.set(key, r);
      return r;
    };
  }
  // paleta do mapa: as cores mais usadas do cenário (5 bits por canal), sem as quase iguais
  function mapPalette(d, W, H) {
    const cnt = new Map();
    for (let y = 40; y < H; y += 2) for (let x = 0; x < W; x += 3) {
      const i = (y * W + x) * 4;
      if (d[i + 3] < 200) continue;
      const k = d[i] >> 3 << 10 | d[i + 1] >> 3 << 5 | d[i + 2] >> 3;
      cnt.set(k, (cnt.get(k) || 0) + 1);
    }
    const top = [...cnt.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => [(k >> 10 & 31) * 8 + 4, (k >> 5 & 31) * 8 + 4, (k & 31) * 8 + 4]), out = [];
    for (const c of top) {
      if (out.length >= 56) break;
      if (out.every((o) => Math.abs(o[0] - c[0]) + Math.abs(o[1] - c[1]) + Math.abs(o[2] - c[2]) > 18)) out.push(c);
    }
    // escuros frios para a sombra (o "navy" da referência) e um claro quente para a luz
    out.push([14, 14, 26], [24, 22, 40], [36, 32, 56], [255, 214, 150]);
    return out;
  }
  const hx = (c) => { const v = parseInt(c.slice(1), 16); return [(v >> 16 & 255) / 255, (v >> 8 & 255) / 255, (v & 255) / 255]; };
  // mediana simples de uma lista de cores
  function median(px) {
    if (!px.length) return [0.45, 0.43, 0.4];
    const ch = (k) => { const a = px.map((p) => p[k]).sort((x, y) => x - y); return a[a.length >> 1]; };
    return [ch(0), ch(1), ch(2)];
  }
  // ---- montagem (uma vez por mapa e período) ----
  function build(m, L, mc, per) {
    if (!ON[m.id]) return;
    const W = m.w, FH = VH - G0, t0 = performance.now();
    const all = mc.getContext("2d").getImageData(0, 0, W, VH), d = all.data;
    const pick = makePick(mapPalette(d, W, VH));
    const at = (x, y) => { const i = (y * W + x) * 4; return [d[i] / 255, d[i + 1] / 255, d[i + 2] / 255, d[i + 3]]; };
    // material do piso de cada cômodo: mediana da faixa de chão que já existe (WB..G0)
    const mats = m.rooms.map((r) => {
      const px = [];
      for (let x = r.x0 + 2; x < r.x1 - 2; x += 2) for (let y = WB + 2; y < G0 - 1; y++) { const c = at(x, y); if (c[3] > 200) px.push(c); }
      return { r, c: median(px), out: !!(r.T && r.T.out), dirt: r.T && r.T.ground === "dirt" };
    });
    const matAt = (x) => { let b = mats[0]; for (const q of mats) if (x >= q.r.x0 - 6) b = q; return b; };
    // soleiras: onde tem parede/porta entre cômodos, o piso ganha uma faixa de pedra
    const sills = m.slabs.filter((s) => s[1] + s[3] >= G0 - 2).map((s) => [s[0], s[0] + s[2]]);
    const R = RNG(3232 + W), tileRnd = new Float32Array(W + 64);
    for (let i = 0; i < tileRnd.length; i++) tileRnd[i] = R() - 0.5;
    // bandas do piso em profundidade: mais apertadas no fundo, mais largas na frente (perspectiva no eixo y)
    const band = (j) => Math.floor(4.2 * Math.pow(j / FH, 0.62));
    const lightsF = (m.lights || []).filter((l) => l.y > 120);
    const night = per === "noite", dk = night ? 1 : per === "tarde" ? 1.12 : 1.3;
    const [fc, fx] = mkCanvas(W, FH), img = fx.createImageData(W, FH), o = img.data;
    for (let j = 0; j < FH; j++) {
      const z = (j + 0.5) / FH, bj = band(j), edgeRow = j > 0 && band(j - 1) !== bj;
      for (let x = 0; x < W; x++) {
        const M = matAt(x);
        let base = M.c, joint = false, sill = false;
        for (const s of sills) if (x >= s[0] && x < s[1]) { sill = true; if (x === s[0] || x === s[1] - 1) joint = true; }
        if (sill) base = base.map((v) => Math.min(1, v * 1.25 + 0.04));
        else if (!M.dirt) {
          const tw = M.out ? 34 : 22, tx = Math.floor((x + (bj % 2) * (tw >> 1)) / tw);
          joint = edgeRow || (x + (bj % 2) * (tw >> 1)) % tw === 0;
          const v = tileRnd[(tx * 7 + bj * 13) % tileRnd.length] * (M.out ? 0.14 : 0.1);
          base = base.map((c) => c * (1 + v));
        } else {
          const v = tileRnd[(x * 3 + j * 17) % tileRnd.length];
          base = base.map((c) => c * (1 + v * 0.22));
        }
        if (joint) base = base.map((c) => c * 0.5);
        // luz chapada (o dono não gostou do degradê de frente para trás): a profundidade vem das juntas e das sombras
        let amb = dk, wr = 0, wg = 0, wb = 0;
        for (const l of lightsF) {
          const dx = (x - l.x) / (l.r * 1.3), dz = z * 1.1 + (G0 - l.y) / 260;
          const w = l.i * Math.max(0, 1 - dx * dx - dz * dz) * (night ? 0.55 : 0.25);
          if (w <= 0) continue;
          const c = hx(l.c);
          wr += c[0] * w; wg += c[1] * w; wb += c[2] * w;
        }
        const lit = Math.min(1, amb + (wr + wg + wb) / 3), tint = [0.86 + 0.18 * lit, 0.92 + 0.08 * lit, 1.1 - 0.17 * lit];
        const tg = [0, 1, 2].map((k) => Math.min(1, base[k] * amb * tint[k] + [wr, wg, wb][k] * (base[k] * 0.85 + 0.1)));
        const lum = 0.3 * wr + 0.59 * wg + 0.11 * wb, c = pick(tg, M.c, Math.min(1, Math.max(0, (lum - 0.12) / 0.5)));
        const i = (j * W + x) * 4;
        o[i] = c[0]; o[i + 1] = c[1]; o[i + 2] = c[2]; o[i + 3] = 255;
      }
    }
    fx.putImageData(img, 0, 0);
    // quina escura onde a parede encontra o chão (no cenário principal, 3 linhas)
    const mx = mc.getContext("2d");
    mx.fillStyle = "rgba(8,6,18,.38)";
    mx.fillRect(0, WB, W, 1);
    mx.fillStyle = "rgba(8,6,18,.2)";
    mx.fillRect(0, WB + 1, W, 1);
    // cor e rampa das paredes entre cômodos (face lateral): 4 tons da própria parede, do perto pro fundo
    const walls = m.slabs.filter((s) => s[3] > 40).map((s) => {
      const px = [];
      for (let x = s[0]; x < s[0] + s[2]; x++) for (let y = s[1]; y < s[1] + s[3]; y += 3) { const c = at(Math.min(W - 1, x), Math.min(VH - 1, y)); if (c[3] > 200) px.push(c); }
      const c = median(px), rampa = [1.05, 0.82, 0.62, 0.45].map((k, n) => { const lit = 1 - n / 3; return pick(c.map((v, q) => v * k * [0.86 + 0.18 * lit, 0.92 + 0.08 * lit, 1.1 - 0.17 * lit][q]), c, 0); });
      const tinta = pick(c.map((v) => v * 0.2), c, 0);
      return { x: s[0], y: s[1], w: s[2], h: s[3], id: s[4], rampa: rampa.map((q) => `rgb(${q[0]},${q[1]},${q[2]})`), tinta: `rgb(${tinta[0]},${tinta[1]},${tinta[2]})` };
    });
    L.prof = { T: tileSplit(fc), walls, FH };
    fc.width = 1;
    toBitmaps(L.prof.T);
    if (DEV && DEV.on) console.log("PROF", m.id, Math.round(performance.now() - t0) + " ms");
  }
  // ---- desenho por quadro ----
  // chão em perspectiva, em coordenadas de tela (antes das manchas e dos personagens)
  function floor(g2, L, camX, oy) {
    const P = L.prof;
    if (!P) return;
    const cx = VW / 2, step = QUAL.tier === 2 ? 2 : 1;
    g2.setTransform(1, 0, 0, 1, 0, oy);
    for (let j = 0; j < P.FH; j += step) {
      const z = (j + 0.5) / P.FH, s = 1 + CFG.K * z, x0 = camX + cx - cx / s, x1 = x0 + VW / s;
      for (const t of P.T) {
        const a = Math.max(x0, t.x), b = Math.min(x1, t.x + t.w);
        if (b <= a) continue;
        const d0 = Math.round((a - x0) * s), d1 = Math.round((b - x0) * s);
        if (d1 > d0) g2.drawImage(t.c, a - t.x, j, b - a, step, d0, G0 + j, d1 - d0, step);
      }
    }
  }
  // face lateral das paredes entre cômodos, em coordenadas do mundo (logo depois do cenário principal).
  // v29.33 (pedido do dono): a face fica PRESA na espessura da própria parede. Antes ela saía da parede para o meio
  // da tela e cobria o bar, a perk e a placa do lado (um quadrado flutuando no vão da porta). Agora a parede vira em
  // perspectiva só por cima dos próprios pixels: o lado que olha pro meio da tela fica claro e o fundo escurece.
  function walls(g2, L, camX) {
    const P = L.prof;
    if (!P) return;
    const cx = camX + VW / 2;
    for (const w of P.walls) {
      if (w.x > camX + VW + 40 || w.x + w.w < camX - 40) continue;
      if (w.id && S.opened[w.id]) continue;
      const right = w.x > cx, ex = right ? w.x : w.x + w.w, n = Math.min(w.w, Math.round(Math.abs(ex - cx) * CFG.KW));
      if (n < 1) continue;
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n, X = right ? ex + i : ex - 1 - i;
        g2.fillStyle = i === n - 1 ? w.tinta : w.rampa[Math.min(3, t * 4 | 0)];
        g2.fillRect(X, w.y, 1, w.h);
      }
      g2.fillStyle = w.tinta;
      g2.fillRect(right ? ex : ex - n, w.y, n, 1);
    }
  }
  // sombra de contato: elipse de pixel no chão, menor e mais clara quanto mais alto o corpo está
  function shadow(g2, x, y, w) {
    const gy = groundBelow(x, y - 2), up = Math.max(0, gy - y), k = Math.max(0.35, 1 - up / 90), W = Math.round(w * k);
    if (W < 4) return;
    // elipse de pixel em 5 linhas (pedido do dono: estava pequena): miolo escuro, borda mais clara
    const a = 0.82 * k, rows = [[0.62, 0.55], [0.86, 1], [1, 1], [0.9, 0.75], [0.62, 0.4]];
    for (let i = 0; i < rows.length; i++) {
      const ww = Math.round(W * rows[i][0]);
      g2.fillStyle = `rgba(4,2,12,${(a * rows[i][1]).toFixed(2)})`;
      g2.fillRect(Math.round(x - ww / 2), gy - 1 + i, ww, 1);
    }
  }
  function shadows(g2) {
    const m = MAPS[S.mi];
    if (!ON[m.id]) return;
    // sombra projetada pela luz (LUZ) antes da de contato; só quem está na tela
    if (typeof LUZ !== "undefined") {
      LUZ.prep(m);
      const cx = S.camX || 0, vis = (x) => x > cx - 80 && x < cx + VW + 80;
      for (const z of S.zs) if (z.state !== "dead" && z.state !== "out" && vis(z.x)) LUZ.proj(g2, z.x, z.y, z.boss ? 96 : 66);
      const p = S.player;
      if (p && !p.dead) LUZ.proj(g2, p.x, p.y, 62);
      for (const q of S.bots || []) if (q && q.x != null && !q.dead && vis(q.x)) LUZ.proj(g2, q.x, q.y, 62);
    }
    // v29.33: a mancha escura embaixo dos pés saiu (pedido do dono 15/12: "ficou ruim"). CFG.pe = 1 volta com ela.
    if (!CFG.pe) return;
    for (const z of S.zs) if (z.state !== "dead" && z.state !== "out") shadow(g2, z.x, z.y, z.boss ? 56 : 34);
    const p = S.player;
    if (p && !p.dead) shadow(g2, p.x, p.y, 34);
    for (const q of S.bots || []) if (q && q.x != null && !q.dead) shadow(g2, q.x, q.y, 34);
  }
  // ---- consertos do mapa (só nos mapas ligados) ----
  // garrafas e props não ficam por cima de máquina de perk, arma de parede nem saída de zumbi;
  // garrafas e props escuros do primeiro plano saem da frente das saídas e das máquinas
  // perk e arma de parede longe das portas (pedido do dono 15/12): a folha abre pro lado e a porta de aço é larga,
  // então nada que o jogador usa fica a menos de CFG.PORTA px do centro da porta. Anda só pra longe da porta, no
  // mesmo cômodo, sem encostar em outra perk, arma, saída de zumbi, escada ou porta.
  function longeDaPorta(m) {
    if (m._portaOk) return;
    m._portaOk = 1;
    const D = CFG.PORTA, portas = m.doors.map((d) => d.x);
    const bw = (b) => { try { return wallBoard(b.w).w; } catch (e) { return 64; } };
    const itens = [];
    for (const p of m.perks) if (p.y === G0) itens.push({ o: p, a: () => p.x - 2, b: () => p.x + 34, mv: (d) => { p.x += d; } });
    for (const b of m.buys) if (b.y === G0) itens.push({ o: b, a: () => b.cx - 10, b: () => b.cx - 6 + bw(b), mv: (d) => { b.x += d; b.cx += d; } });
    const outros = (it, a, b) => {
      for (const q of itens) if (q !== it && a < q.b() + 6 && b > q.a() - 6) return true;
      for (const sp of m.spawns) if (sp.y >= G0 - 4 && a < sp.x + 30 && b > sp.x - 30) return true;
      for (const r of m.rooms) if (r.stair && a < Math.max(r.stair.fx, r.stair.tx) + 10 && b > Math.min(r.stair.fx, r.stair.tx) - 10) return true;
      return portas.some((x) => a < x + D && b > x - D);
    };
    for (const it of itens) {
      const a = it.a(), b = it.b(), perto = portas.find((x) => a < x + D && b > x - D);
      if (perto == null) continue;
      const r = m.rooms.find((q) => (a + b) / 2 >= q.x0 && (a + b) / 2 < q.x1), dir = (a + b) / 2 < perto ? -1 : 1;
      for (let d = 4; d <= 200; d += 4) {
        const A = a + dir * d, B = b + dir * d;
        if (r && (dir < 0 ? A < r.x0 + 8 : B > r.x1 - 8)) break;
        if (!outros(it, A, B)) { it.mv(dir * d); break; }
      }
    }
  }
  function fixMap(m) {
    if (!ON[m.id]) return;
    longeDaPorta(m);
    const keep = [];
    for (const p of m.perks) keep.push([p.x - 14, p.x + 42, p.y]);
    for (const b of m.buys) keep.push([b.cx - 6, b.cx + 70, b.y]);
    for (const s of m.spawns) if (s.x > 0 && s.x < m.w) keep.push([s.x - 26, s.x + 26, s.y]);
    const hit = (a, b, y) => keep.some((k) => a < k[1] && b > k[0] && Math.abs(k[2] - y) < 100);
    for (const o of m.dynp) {
      const w = o.k === "bottles" ? (o.n || 3) * 7 + 4 : 30, base = o.y >= G0 - 60 ? G0 : UP, r = m.rooms.find((q) => o.x >= q.x0 && o.x < q.x1);
      if (!hit(o.x, o.x + w, base)) continue;
      let best = null;
      for (let d = 6; d < 260 && best == null; d += 6) for (const sg of [1, -1]) {
        const x = o.x + sg * d;
        if (r && (x < r.x0 + 8 || x + w > r.x1 - 8)) continue;
        if (!hit(x, x + w, base)) { best = x; break; }
      }
      if (best != null) o.x = best;
      else o.gone = 1;
    }
    m.dynp = m.dynp.filter((o) => !o.gone);
    // v29.33: garrafa perto de uma mesa Ink fica EM CIMA do tampo, centrada (antes ficava na altura da mesa velha,
    // atravessando a mesa). Só cabe o que o tampo comporta
    for (const o of m.dynp) {
      if (o.k !== "bottles" || !m.inkMesas) continue;
      const n = o.n || 3, w = n * 7 - 1, t = m.inkMesas.find((q) => o.x < q[0] + q[2] + 12 && o.x + w > q[0] - q[2] - 12 && Math.abs(o.y - q[1]) < 30);
      if (!t) continue;
      const cabe = Math.max(1, Math.floor((t[2] * 2 + 1) / 7));
      if (n > cabe) { o.n = cabe; if (o.broken) o.broken.length = cabe; }
      o.x = Math.round(t[0] - ((o.n || n) * 7 - 1) / 2);
      o.y = t[1];
    }
    // baú e banca do comerciante são desenhados na hora: não podem cair em cima de móvel do cenário
    const foot = (m.foot || []).map((f) => [f[0], f[1], G0]);
    const busy = (a, b, extra) => foot.concat(keep, extra || []).some((k) => a < k[1] + 4 && b > k[0] - 4 && Math.abs(k[2] - G0) < 100);
    const free = (x, w, r) => {
      if (!busy(x, x + w)) return x;
      for (let d = 6; d < 400; d += 6) for (const sg of [1, -1]) {
        const q = x + sg * d;
        if (r && (q < r.x0 + 10 || q + w > r.x1 - 10)) continue;
        if (!busy(q, q + w)) return q;
      }
      return x;
    };
    if (m.box && m.box.y === G0) {
      const r = m.rooms.find((q) => m.box.x >= q.x0 && m.box.x < q.x1);
      m.box.x = free(m.box.x - 4, BOX_W + 8, r) + 4;
    }
    for (const r of m.rooms) if (r.stall != null) r.stall = free(r.stall - 10, 100, r) + 10;
    m.front = (m.front || []).filter((f) => f.k !== "bottles" && !keep.some((k) => f.x > k[0] - 30 && f.x < k[1] + 30));
  }
  // vão da escada: o buraco na laje mostrava o fundo da cidade; agora é o poço da escada, escuro e com borda
  let cur = null;
  function well(c, col, a, b) {
    if (!ON[cur]) return;
    const w = b - a;
    P.r(c, a, UP, w, 10, shade(col, -0.62));
    P.r(c, a, UP, w, 1, shade(col, -0.25));
    P.r(c, a, UP + 9, w, 1, shade(col, -0.8));
    P.r(c, a, UP, 3, 10, shade(col, -0.35));
    P.r(c, b - 3, UP, 3, 10, shade(col, -0.5));
  }
  return { ON, CFG, build, floor, walls, shadows, oklab, makePick, fixMap, well, set cur(v) { cur = v; } };
})();
// os mapas já foram gerados lá em cima (MAPS): conserta já, antes de qualquer prévia do menu
for (const m of MAPS) try { PROF.fixMap(m); } catch (e) { console.warn("prof fix", e); }
