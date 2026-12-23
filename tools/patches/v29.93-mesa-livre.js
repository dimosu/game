// v29.93: a mesa de upgrade nunca fica na frente de saída de zumbi, perk, geladeira, arma da parede, loja, porta, interruptor,
// rádio, antena ou gerador. A regra lê o mapa montado (m.openings, m.spawns, m.perks...), então vale sozinha em mapa novo.
// Antes escapavam a passagem de beco (zumbi sai sem barricada), o ponto onde o zumbi cai do teto, a placa de arma alta e o interruptor.
// Uso: node tools/patches/v29.93-mesa-livre.js index.html [versão-nova]   (roda depois do v29.88-mira.js)
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.93';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('function mesaFolga(')) throw new Error('v29.93-mesa-livre já aplicado');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('esperava 1 ocorrência (' + n + '): ' + a.slice(0, 200)); s = s.replace(a, () => b); };

rep('/** Mesa de upgrade: uma por mapa. Fica onde o autor marcou ou num lugar sorteado pela semente da partida, longe da geladeira. */\n', `/** Tudo que o jogador usa ou por onde zumbi entra no piso de altura y: [{ x: meio, w: meia largura do desenho, a: alcance do botão, n: nome }]. */
function usaveis(m, y) {
  const L = [], no = (v) => Math.abs(v - y) < 10, poe = (x, w, a, n) => L.push({ x, w, a, n });
  for (const o of m.openings || []) if (o.kind !== "escada" && (no(o.y + o.h) || o.y < y && o.y + o.h > y - 80)) poe(o.x + o.w / 2, o.w / 2 + 8, 34, "uma saída de zumbi");
  for (const q of m.spawns) { const b = q.b != null && m.barricades[q.b]; if (no(q.y)) poe(b ? b.x + b.dir * 24 : q.x, 28, 34, "uma saída de zumbi"); }
  for (const p of m.perks) if (no(p.y)) poe(p.x + 14, 18, 30, "um perk");
  for (const b of m.buys) if (no(b.y) || b.cy < y && b.cy > y - 150) { const G = GUNSPR[b.w] || GUNS[b.w]; poe(b.x, G.w * (G.w > 28 ? 1 : 2) / 2 + 8, 26, "uma arma da parede"); }
  if (m.criador) for (const q of m.stallSpots || []) if (no(q.y == null ? G0 : q.y)) poe(q.x + 40, 44, 44, "um lugar da loja");
  for (const d of m.doors) if (no(d.y == null ? G0 : d.y)) poe(d.x, 14, 44, "uma porta");
  for (const c of m.chaves || []) if (no(c.pe)) poe(c.x, 10, 24, "um interruptor");
  if (m.box && no(m.box.y) && (m.boxFixo || S.boxRoom != null)) poe(m.box.x + BOX_W / 2, BOX_W / 2, 30, "a geladeira");
  if (window.HIST && HIST.CAP[m.id]) for (const q of Object.values(HIST.lugares(m))) if (no(q.y)) poe(q.x, 18, 40, "uma peça da história");
  return L;
}
/** Espaço que sobra entre a mesa em x e a coisa mais perto dela (negativo = na frente). botao = 1: os dois botões de usar também não se cruzam. */
function mesaFolga(L, x, botao) {
  let f = 1e9, n = "";
  for (const q of L) { const d = Math.abs(x + MESA_W / 2 - q.x) - Math.max(MESA_W / 2 + q.w + 8, botao ? 34 + q.a : 0); if (d < f) { f = d; n = q.n; } }
  return { f, n };
}
/** Mesa de upgrade: uma por mapa. Fica onde o autor marcou ou num lugar sorteado pela semente da partida, nunca na frente de outra coisa. */
`);
rep('  if (m.mesaFixo) return;\n  const R = RNG((S.matchSeed ^ 0x6d657361) >>> 0)', `  // lugar marcado em cima de outra coisa não vale: aí o jogo sorteia
  if (m.mesaFixo && mesaFolga(usaveis(m, m.mesa.y), m.mesa.x).f >= 0) return;
  m.mesaFixo = 0; m.mesa = null;
  const R = RNG((S.matchSeed ^ 0x6d657361) >>> 0), usa = usaveis(m, G0)`);
rep(`  const L = m.rooms.map((r) => {
    const xs = freeFloorSlots(m, r.i, MESA_W, gel, 1).filter((x) => boxReachable(m, r.i, x, MESA_W)), min = Math.min(...xs.map(tapa));
    return { i: r.i, xs: xs.filter((x) => tapa(x) <= min + 20) };
  }).filter((q) => q.xs.length);`, `  const L = m.rooms.map((r) => {
    let xs = freeFloorSlots(m, r.i, MESA_W, gel, 1).filter((x) => boxReachable(m, r.i, x, MESA_W) && mesaFolga(usa, x).f >= 0);
    const lon = xs.filter((x) => mesaFolga(usa, x, 1).f >= 0); // de preferência sem cruzar os botões
    if (lon.length) xs = lon;
    const min = Math.min(...xs.map(tapa));
    return { i: r.i, xs: xs.filter((x) => tapa(x) <= min + 20) };
  }).filter((q) => q.xs.length);`);
rep(` : { x: Math.round(m.start[0] + 60), y: G0, room: roomIdx(m, m.start[0]) };
}`, ` : mesaApertada(m, usa);
}
/** Mapa sem lugar bom: o ponto do chão mais longe de tudo, mesmo tapando móvel. */
function mesaApertada(m, usa) {
  let b = null, bf = -1e9;
  for (const r of m.rooms) for (let x = r.x0 + 12; x + MESA_W < r.x1 - 8; x += 4) {
    if (!boxReachable(m, r.i, x, MESA_W)) continue;
    const f = mesaFolga(usa, x).f;
    if (f > bf) { bf = f; b = { x, y: G0, room: r.i }; }
  }
  return b || { x: Math.round(m.start[0] + 60), y: G0, room: roomIdx(m, m.start[0]) };
}`);
// fora do mapa feito no criador a loja escolhe o chão dela na hora (stallSlots) e já foge da mesa: não precisa guardar lugar
rep('  for (const s of m.stallSpots) occ.push([s.x - 14, s.x + 96]);\n  if (r.stall != null) occ', '  if (!soFrente || m.criador) for (const s of m.stallSpots) occ.push([s.x - 14, s.x + 96]);\n  if (r.stall != null && (!soFrente || m.criador)) occ');
// a geladeira sorteada respeita a mesa de lugar marcado com a mesma distância
rep('occ.push([m.mesa.x - 6, m.mesa.x + MESA_W + 6]);', 'occ.push([m.mesa.x - 20, m.mesa.x + MESA_W + 20]);');
// criador: avisa quando o lugar marcado não vale, e quando não sobra lugar para o sorteio
rep('    if (!m.mesaFixo && !m.rooms.some((r) => freeFloorSlots(m, r.i, MESA_W, m.boxFixo && m.box.y === G0 ? [[m.box.x - 10, m.box.x + BOX_W + 10]] : [], 1).length))', `    if (m.mesaFixo) { const g = m.box; if (!m.boxFixo) m.box = null; const q = mesaFolga(usaveis(m, m.mesa.y), m.mesa.x); m.box = g; if (q.f < 0) A(m.mesa.room, j.salas[m.mesa.room].itens.findIndex((o) => o.k === "mesa"), j.salas[m.mesa.room].nome + ": a mesa de upgrade está na frente ou colada em " + q.n + ". Na partida o jogo vai pôr ela em outro lugar."); }
    if (!m.mesaFixo && !m.rooms.some((r) => freeFloorSlots(m, r.i, MESA_W, m.boxFixo && m.box.y === G0 ? [[m.box.x - 10, m.box.x + BOX_W + 10]] : [], 1).some((x) => mesaFolga(usaveis(m, G0).filter((q) => m.boxFixo || q.n !== "a geladeira"), x).f >= 0)))`);

const m = s.match(/QZ_VERSION='([\d.]+)'/);
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='A mesa de upgrade nunca mais aparece na frente de saída de zumbi, perk ou outra coisa de usar'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
