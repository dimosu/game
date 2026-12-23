// v29.54: criador de mapas, segunda rodada. Andares e escadas soltos, chão com textura em perspectiva, fios e LEDs livres,
// mapa bem mais comprido. A escada de concreto da campanha também muda (mesmo material do andar).
// Troca os blocos da v29.53 pelos de tools/patches/v29.54-mapas/ (escada.js, nucleo.js, editor.js, mapas.css).
// Uso: node tools/patches/v29.54-mapas.js index.html [versão-nova]
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.54', DIR = path.join(__dirname, 'v29.54-mapas');
const le = (n) => fs.readFileSync(path.join(DIR, n), 'utf8');
let s = fs.readFileSync(F, 'utf8');
if (s.includes('/* ==== MAPA v29.54')) throw new Error('v29.54 já aplicado');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('esperava 1 ocorrência (' + n + '): ' + a.slice(0, 90)); s = s.replace(a, () => b); };
/** Troca tudo de a (inclusive) até b (fora). */
const troca = (a, b, novo) => { if (s.split(a).length !== 2) throw new Error('bloco: ' + a); const i = s.indexOf(a), k = s.indexOf(b, i); if (k < 0) throw new Error('fim do bloco: ' + b); s = s.slice(0, i) + novo + s.slice(k); };

// ---------- módulos do criador ----------
troca('/* ==== CRIADOR DE MAPAS v29.53 ==== */', '/* botão no menu (só admin) */\n#stuOpen{', le('mapas.css'));
{
  const a = '/* ==== MAPA v29.53: criador de mapas (núcleo) ====', i = s.indexOf(a), e = s.indexOf('/* ==== CRIADOR DE MAPAS v29.53: tela do editor ====', i), k = s.indexOf('</script>', e);
  if (i < 0 || e < 0 || k < 0 || s.split(a).length !== 2) throw new Error('blocos do criador v29.53');
  s = s.slice(0, i) + le('nucleo.js') + '</script>\n<script>\n' + le('editor.js') + s.slice(k);
}

// ---------- escada do mesmo material do andar (campanha e criador) ----------
rep('function drawStair(c, R, r, style = "concrete") {\n  const s = r.stair, { tx: tx2, fx, dir, n: n2, run } = s, rh = (G0 - UP) / n2, tw = run / n2;\n',
  le('escada.js') + 'function drawStair(c, R, r, style = "concrete") {\n  const s = r.stair, { tx: tx2, fx, dir, n: n2, run } = s, rh = (G0 - UP) / n2, tw = run / n2;\n' +
  '  // sorteio próprio: não mexe nos enfeites que o cômodo sorteia depois\n  if (style === "concrete") return ANDAR.escada(c, RNG(Math.round(fx)), { fx, tx: tx2, yb: G0, yt: UP, n: n2 }, { mat: "laje", cor: ANDAR.COR.laje, grade: "ferro" });\n');
troca('  if (style === "concrete") {\n    for (let k = 0; k < n2; k++) {\n      const y = Math.round(G0 - (k + 1) * rh), xa', '    const L = Math.hypot(run, G0 - UP);', '  {\n');

// ---------- degradê dentro de uma folha deslocada (o editor desenha cada cômodo na sua) ----------
// o degradê grava pixel direto e ignorava o deslocamento: o vão escuro da saída de zumbi aparecia longe dela
rep('  vgrad(c, x, y, w2, h, stops, seedOff = 0) {\n', '  vgrad(c, x, y, w2, h, stops, seedOff = 0) {\n    if (P.desloca) { const q = P.desvio(c, x, y, w2, h, stops, 0); if (!q) return; [x, y] = q; }\n');
rep('  hgrad(c, x, y, w2, h, stops) {\n', '  desloca: 0,\n  desvio(c, x, y, w2, h, stops, deitado) {\n    const M = c.getTransform();\n    if (M.a === 1 && M.d === 1) return [Math.round(x + M.e), Math.round(y + M.f)];\n' +
  '    const g = c.createLinearGradient(x, y, deitado ? x + w2 : x, deitado ? y : y + h);\n    stops.forEach((k, i) => g.addColorStop(i / Math.max(1, stops.length - 1), k));\n    c.fillStyle = g; c.fillRect(x, y, w2, h);\n    return null;\n  },\n' +
  '  hgrad(c, x, y, w2, h, stops) {\n    if (P.desloca) { const q = P.desvio(c, x, y, w2, h, stops, 1); if (!q) return; [x, y] = q; }\n');

// ---------- saída de zumbi em qualquer altura ----------
rep('base = w2.up ? UP : G0, win = kind', 'base = w2.yb != null ? w2.yb : w2.up ? UP : G0, win = kind');
rep('m.spawns.push({ x: X + o.x, y: o.up ? UP : G0, open: o.k, req: r.req });\n      m.openings.push({ x: X + o.x - 20, y: (o.up ? UP : G0) - 70,',
  'const yo = o.yb != null ? o.yb : o.up ? UP : G0;\n      m.spawns.push({ x: X + o.x, y: yo, open: o.k, req: r.req });\n      m.openings.push({ x: X + o.x - 20, y: yo - 70,');

// ---------- zumbi: "2º andar" deixou de ser uma altura só ----------
rep('&& (p.gy > UP + 20 || z.y <= UP + 4)) {', '&& (M().criador ? !(z.plat && z.plat.st) : p.gy > UP + 20 || z.y <= UP + 4)) {');
rep('const st = navNext(z, p) || navNext(z, {', 'const st = navNext(z, p) || navNext(z, M().criador ? { plat: platOf(p.x, p.gy) || M().plats[0], x: p.x, gy: p.gy } : {');
rep('(Math.abs(p.x - z.x) < 24 || z.y <= UP + 4)) z.dropT', '(Math.abs(p.x - z.x) < 24 || z.y <= UP + 4 || M().criador)) z.dropT');

// ---------- escadas soltas ocupam o chão ----------
const escs = 'for (const st of (r.escs || []).concat(r.stair || [])) if (st.yb == null || st.yb === G0) ';
rep('  if (r.stair) {\n    const st = r.stair;\n    occ.push([Math.min(st.fx, st.tx) - 6, Math.max(st.fx, st.tx) + 6]);\n  }', '  ' + escs + 'occ.push([Math.min(st.fx, st.tx) - 6, Math.max(st.fx, st.tx) + 6]);');
rep('  if (r.stair) {\n    const st = r.stair;\n    occ.push([Math.min(st.fx, st.tx) - 10, Math.max(st.fx, st.tx) + 10]);\n  }', '  ' + escs + 'occ.push([Math.min(st.fx, st.tx) - 10, Math.max(st.fx, st.tx) + 10]);');

// ---------- luz: a laje de qualquer andar tapa a luz ----------
rep('up: r.up, topo: r.T && r.T.openAbove || 0 }', 'up: r.up, andares: r.andares || [], topo: r.T && r.T.openAbove || 0 }');
rep('      else u = UP + 1;\n    }\n    return [a, b, t, u];', '      else u = UP + 1;\n    }\n    for (const q of r.andares) if (l.x >= q.x0 - 4 && l.x <= q.x1 + 4) { if (l.y > q.y + 4) t = Math.max(t, q.y + 9); else u = Math.min(u, q.y + 1); }\n    return [a, b, t, u];');
rep('(s.up && baixo !== l.y > UP + 4 && l.x >= s.up.x0 && l.x <= s.up.x1)) continue;', '(s.up && baixo !== l.y > UP + 4 && l.x >= s.up.x0 && l.x <= s.up.x1) || s.andares.some((q) => y > q.y + 4 !== l.y > q.y + 4 && l.x >= q.x0 && l.x <= q.x1)) continue;');
rep('      const piso = o.y < UP ? UP : G0;\n', '      const piso = mapa.criador ? MAPA.pisoAbaixo(mapa, x, o.y + o.h) : o.y < UP ? UP : G0;\n');
rep('ybot = Math.min(o.y < UP ? UP : G0, o.y + o.h + 150);', 'ybot = Math.min(mapa.criador ? MAPA.pisoAbaixo(mapa, o.x + o.w / 2, o.y + o.h) : o.y < UP ? UP : G0, o.y + o.h + 150);');

// ---------- física do começo da partida: peça solta do criador cai do lugar onde o autor pôs ----------
rep('function resetWorld(attract) {\n', 'function resetWorld(attract) {\n  S.queda0 = null;\n');
rep('  for (const p of m.perks) perkMachine(mx, R, p.x, p.y, p.id);\n  const candles', '  for (const p of m.perks) if (!p.solto) perkMachine(mx, R, p.x, p.y, p.id);\n  const candles');
rep('  drawWallGuns(g);\n  drawStallWorld(g);\n', '  if (m.criador) MAPA.drawSoltos(g);\n  drawWallGuns(g);\n  drawStallWorld(g);\n');
rep('function explode(x, y, r, dmg, pd = 20) {\n', 'function explode(x, y, r, dmg, pd = 20) {\n  if (M().criador) MAPA.sacode(x, y, r);\n');
rep('function drawBox(c) {\n  const m = M(), b = m.box, st = S.box;\n', 'function drawBox(c) {\n  const m = M(), st = S.box, b = m.box.q ? { x: m.box.x, y: m.box.y - Math.round(MAPA.altura0(m.box)) } : m.box;\n');
rep('function drawDynp(c) {\n  for (const o of S.dynp) {\n    if (o.gone) continue;\n', 'function drawDynp(c) {\n  for (let o of S.dynp) {\n    if (o.gone) continue;\n    // ainda caindo: desenha mais alto, o resto do jogo já conta com ela no chão\n    if (o.q > 1) { const a = MAPA.altura0(o); if (a > 0.5) o = Object.assign({}, o, { y: o.y - a }); }\n');
rep('    g2.drawImage(f2.img, sx, f2.top ? 0 : f2.full ? 0 : VH - f2.img.height + (f2.dy || 0));\n', '    g2.drawImage(f2.img, sx, (f2.top ? 0 : f2.full ? 0 : VH - f2.img.height + (f2.dy || 0)) - (f2.sobe || f2.q ? Math.round((f2.sobe || 0) + MAPA.altura0(f2)) : 0));\n');

// ---------- loja em qualquer andar ----------
rep('  if (m.criador && m.lojaSalas.length) {\n', '  if (m.criador && m.stallSpots.length) {\n    // a loja só para onde o autor marcou\n    const aqui = S.stall, L = m.stallSpots.filter((q) => !aqui || q.x !== aqui.x || q.y !== aqui.y), ab = L.filter((q) => !m.rooms[q.room].req || S.opened[m.rooms[q.room].req]), q = R.p(ab.length ? ab : L.length ? L : m.stallSpots);\n    return { room: q.room, x: q.x, y: q.y, q: aqui ? 0 : q.q, open: 0, target: 0, pw: q.pw };\n  }\n  if (m.criador && m.lojaSalas.length) {\n');
const loja = (nome, fim) => { const a = s.indexOf(nome), b = s.indexOf(fim, a); if (a < 0 || b < 0) throw new Error('loja: ' + nome); s = s.slice(0, a) + s.slice(a, b).replace('  if (!st) return;\n', '  if (!st) return;\n  const CH = (st.y || G0) - (st.q ? Math.round(MAPA.altura0(st)) : 0);\n').replace(/\bG0\b(?!\) -)/g, 'CH') + s.slice(b); };
loja('function drawPap(c) {', 'let STALL_IMG = null;');
loja('function drawStallWorld(c) {', 'function openShop() {');
s = s.split('if (S.stall && lvl(G0)) {').join('if (S.stall && lvl(S.stall.y || G0)) {');
rep('return [papX() + 28, G0 - 58]', 'return [papX() + 28, (S.stall.y || G0) - 58]');
rep('return [S.stall.x + 40, G0 - 96]', 'return [S.stall.x + 40, (S.stall.y || G0) - 96]');

// ---------- minimapas ----------
rep('        if (r.up) px(sx(r.up.x0), sy(UP), sx(r.up.x1) - sx(r.up.x0), 1);\n', '        if (r.up) px(sx(r.up.x0), sy(UP), sx(r.up.x1) - sx(r.up.x0), 1);\n        for (const q of r.andares || []) px(sx(q.x0), sy(q.y), Math.max(1, sx(q.x1) - sx(q.x0)), 1);\n');
rep('      const nm = r.T.name.length * 6 > b - a - 6 ?', '      for (const q of r.andares || []) px(sx(q.x0), sy(q.y), Math.max(1, sx(q.x1) - sx(q.x0)), 2, open ? HI : MID);\n      for (const q of r.escs || []) for (let k = 0; k < 8; k++) px(sx(lerp(q.fx, q.tx, k / 8)), Math.round(lerp(sy(q.yb), sy(q.yt), k / 8)), 3, 1, open ? HI : MID);\n      const nm = r.T.name.length * 6 > b - a - 6 ?');

// ---------- chão com a textura do autor, em perspectiva ----------
rep('flatMap((r) => [0.35, 0.5, 0.7, 0.85, 1, 1.2].map((k) => hx(r.T.piso).map((v) => Math.min(255, Math.round(v * 255 * k)))));',
  'flatMap((r) => [r.T.piso, r.T.piso2 || r.T.piso].flatMap((q) => [0.35, 0.5, 0.7, 0.85, 1, 1.2].map((k) => hx(q).map((v) => Math.min(255, Math.round(v * 255 * k))))));');
rep('dirt: r.T && r.T.ground === "dirt" };\n    });', 'dirt: r.T && r.T.ground === "dirt", tex: r.T && r.T.tex };\n    });');
rep('    for (let j = 0; j < FH; j++) {\n      const z = (j + 0.5) / FH, bj = band(j), edgeRow',
  '    // o que não muda de linha para linha sai de dentro do laço: mapa comprido com muita luz demorava demais\n    const colM = Array(W), colS = new Uint8Array(W), colL = Array(W), NL = [];\n    for (let x = 0; x < W; x++) { colM[x] = matAt(x); colL[x] = NL; }\n' +
  '    for (const s of sills) for (let x = Math.max(0, s[0]); x < Math.min(W, s[1]); x++) colS[x] = x === s[0] || x === s[1] - 1 ? 2 : Math.max(1, colS[x]);\n' +
  '    for (const l of lightsF) { const q = l.r * 1.3, cl = hx(l.c); for (let x = Math.max(0, Math.ceil(l.x - q)); x < Math.min(W, l.x + q); x++) { if (colL[x] === NL) colL[x] = []; colL[x].push([l, cl]); } }\n' +
  '    for (let j = 0; j < FH; j++) {\n      const z = (j + 0.5) / FH, bj = band(j), edgeRow');
rep('        const M = matAt(x);\n', '        const M = colM[x];\n');
rep('        let base = M.c, joint = false, sill = false;\n        for (const s of sills) if (x >= s[0] && x < s[1]) { sill = true; if (x === s[0] || x === s[1] - 1) joint = true; }\n', '        let base = M.c, joint = colS[x] === 2, sill = colS[x] > 0, ref = M.c;\n');
rep('        else if (!M.dirt) {\n          const tw', '        else if (M.tex) ref = base = M.tex(x - M.r.x0, j, FH).map((v) => Math.min(1, v));\n        else if (!M.dirt) {\n          const tw');
rep('        for (const l of lightsF) {\n          const dx = (x - l.x)', '        for (const [l, c] of colL[x]) {\n          const dx = (x - l.x)');
rep('          if (w <= 0) continue;\n          const c = hx(l.c);\n          wr +=', '          if (w <= 0) continue;\n          wr +=');
rep('c = pick(tg, M.c, Math.min(1,', 'c = pick(tg, ref, Math.min(1,');
// entre dois cômodos de rua o chão continua com a textura do da esquerda
rep('    ground(c, R, gx, gx + W, a.T.ground || "wave");\n', '    if (a.T.tex) c.drawImage(MAPA.folhaChao(a.T.tex, a.w, a.w + W, WB - G0, 0), gx, WB);\n    else ground(c, R, gx, gx + W, a.T.ground || "wave");\n');
// no criador nada sai do lugar em que o autor pôs
rep('    if (!ON[m.id]) return;\n    longeDaPorta(m);', '    if (!ON[m.id] || m.criador) return;\n    longeDaPorta(m);');

// ---------- sala online: mapa grande vai em pedaços ----------
rep('case "map": if (!isHost() && m.src == null && from === 0) cmRecebe(m.d); break;', 'case "map": if (!isHost() && m.src == null && from === 0) cmRecebe(m); break;');
rep('case "mapq": if (isHost() && st.cm) send(from, { k: "map", d: st.cm }); break;', 'case "mapq": if (isHost() && st.cm) cmManda(from); break;');
troca('  function cmRecebe(d) {', '  function cmPede() {',
  '  // uma mensagem só não passa de uns 16 mil caracteres em todo navegador: corta em pedaços e o convidado junta\n' +
  '  const CMN = 9000;\n' +
  '  function cmManda(to) {\n    const id = st.cmId, d = JSON.stringify(st.cm), n = Math.ceil(d.length / CMN), passo = viaRelay() ? 120 : 15, E = st.cmE = st.cmE && st.cmE.id === id ? st.cmE : { id, t: {} };\n' +
  '    if (now() < Math.max(E.t[to] || 0, E.t[-1] || 0)) return; // ainda está mandando para ele\n    E.t[to] = now() + n * passo + 400;\n' +
  '    for (let i = 0; i < n; i++) setTimeout(() => { if (st.cmId === id) send(to, { k: "map", id, i, n, p: d.substr(i * CMN, CMN) }); }, i * passo);\n  }\n' +
  '  function cmRecebe(m) {\n    if (typeof m.p !== "string" || m.p.length > CMN || !(m.n > 0 && m.n <= 120) || !(m.i >= 0 && m.i < m.n) || cmTem(m.id)) return;\n' +
  '    let q = st.cmP;\n    if (!q || q.id !== m.id || q.n !== m.n) q = st.cmP = { id: m.id, n: m.n, L: [], q: 0 };\n    if (q.L[m.i] == null) { q.L[m.i] = m.p; q.q++; st.cmV = now(); }\n    st.cmT = now() + 2500; // está chegando: não pede de novo\n' +
  '    if (q.q < q.n) return;\n    st.cmP = null;\n    try { st.cm = MAPA.limpa(JSON.parse(q.L.join(""))); st.cmId = MAPA.idSala(st.cm); st.bgFor = ""; paint(); } catch (e) { console.warn("mapa online", e); }\n  }\n');
rep('.then(() => { send(-1, { k: "map", d: l }); send(-1, { k: "rdy" });', '.then(() => { cmManda(-1); send(-1, { k: "rdy" });');
rep('      if (vez > 40) {', '      if (vez > 40 && now() - (st.cmV || 0) > 6000) {');

const m = s.match(/QZ_VERSION='([\d.]+)'/);
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='Escada nova nos mapas e criador de mapas bem mais livre'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
