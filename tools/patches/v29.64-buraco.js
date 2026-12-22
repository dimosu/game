// v29.64: a parede chega até a beira do buraco por onde o zumbi entra.
// O degradê do céu (P.vgrad) grava pixels direto na tela e ignora o recorte, então pintava um retângulo por cima dos cantos
// da parede e os tijolos da borda ficavam soltos no ar. Agora a viela é pintada numa folha à parte e só depois recortada.
// Vale para toda saída com esse fundo (buraco no tijolo, porta de aço rasgada, grade rasgada), na campanha e no criador.
// E o modelo de saída escolhido no criador de mapas aparece sempre: antes SAI.combina trocava pelo mais parecido com a parede.
// Uso: node tools/patches/v29.64-buraco.js index.html [versão-nova]   (roda depois do v29.61-fundo.js)
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.64';
let s = fs.readFileSync(F, 'utf8');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('esperava 1 ocorrência (' + n + '): ' + a.slice(0, 90)); s = s.replace(a, () => b); };

rep(`    c.save(); c.beginPath(); caminhoClip(c, { x: b.x, y: b.y, py: b.py, h: b.h }, look || b.look); c.clip();
    viela(c, R, Math.round(b.x) + a, topoDe(b), z - a, b.h);
    c.restore();`, `    // folha à parte: o degradê da viela grava pixels direto e não respeita recorte
    const [f, x] = mkCanvas(z - a, b.h);
    viela(x, R, 0, 0, z - a, b.h);
    c.save(); c.beginPath(); caminhoClip(c, { x: b.x, y: b.y, py: b.py, h: b.h }, look || b.look); c.clip();
    c.drawImage(f, Math.round(b.x) + a, topoDe(b));
    c.restore();`);

// borda de tijolo: fiadas inteiras, com massa entre elas, presas na parede dos dois lados e em cima
rep(`      if (j % 3 === 0) {
        P.r(c, a - R.i(2, 4), y, R.i(3, 5), 2, R.p(["#9a4a32", "#b05a3a", "#7a3a2a"]));
        P.r(c, b - 1, y + 1, R.i(3, 5), 2, R.p(["#8a4030", "#9a4a32"]));
      }
`, `      if (j % 4 === 0) fiada = [R.i(3, 7), R.i(3, 7), R.p(["#9a4a32", "#a85438", "#7a3a2a"]), R.p(["#8a4030", "#9a4a32", "#74382a"])];
      const [e, d, ce, cd] = fiada, massa = j % 4 === 3;
      P.r(c, a - e, y, e, 1, massa ? "#6a5a50" : j % 4 ? ce : shade(ce, 0.18));
      P.r(c, b, y, d, 1, massa ? "#54463e" : j % 4 ? cd : shade(cd, 0.1));
      P.r(c, a - 1, y, 1, 1, "#3a1e1a");
      P.r(c, b, y, 1, 1, "#3a1e1a");
`);
rep(`  rows.forEach(([a, b], j) => {
    const y = top + j;
    if (mat === "metal") {`, `  let fiada;
  if (mat !== "metal") { // tijolos de cima, inteiros e apoiados na parede
    const [a, b] = rows[0];
    P.r(c, a - 5, top - 5, b - a + 10, 5, "#54463e");
    for (let i = a - 5; i < b + 5; i += 8) P.r(c, i, top - 4, Math.min(7, b + 5 - i), 3, R.p(["#9a4a32", "#a85438", "#7a3a2a"]));
    P.r(c, a, top - 1, b - a, 1, "#3a1e1a");
  }
  rows.forEach(([a, b], j) => {
    const y = top + j;
    if (mat === "metal") {`);

// ---------- o modelo escolhido no criador vale sempre: só o "Automática" olha a parede ----------
rep('const TIPOS = [["hole", "Combina com a parede"],', 'const TIPOS = [["hole", "Automática (combina com a parede)"],');
rep('const NOVOS = { rasgo: 1, quebrado: 1, cercado: 1, mato: 1, tapume: 1, portao: 1, beco: 1 };', 'const NOVOS = { rasgo: 1, quebrado: 1, cercado: 1, mato: 1, tapume: 1, portao: 1, beco: 1, porta: 1 };');
{
  const a = s.indexOf('  /** A saída como ela aparece: { look, vz }.'), z = s.indexOf('  /** Tem fachada, muro ou outra peça grande atrás deste ponto?', a);
  if (a < 0 || z < 0) throw new Error('combina mudou');
  s = s.slice(0, a) + `  /** A saída como ela aparece: { look, vz, ap }. O modelo escolhido nunca é trocado; só "hole" (automática) olha a parede.
      vz = dá para ver o fundo do mapa através dela. ap = não há parede que segure este modelo aqui: desenha um pedaço dela junto.
      fach = tem fachada atrás do ponto. */
  function combina(t, s, y, fach) {
    const p = s.base ? "base" : s.fora ? s.parede.tipo : "dentro", alto = y < G0, vaz = VAZADA[p] && !fach;
    if (t === "hole") {
      if (s.base) return { look: t };
      if (!vaz) return { look: s.fora ? "beco" : "gap" };
      return { look: alto ? "cercado" : p === "grade" ? "rasgo" : p === "nada" ? "cercado" : "quebrado", vz: 1 };
    }
    const l = t === "door" ? "porta" : t;
    if (!vaz) return { look: l };
    if (/^(cercado|mato|tapume|portao)$/.test(l)) return { look: l, vz: 1 };
    if (l === "rasgo") return p === "grade" && !alto ? { look: l, vz: 1 } : { look: l, ap: "grade" };
    if (l === "quebrado" && !alto && (p === "muro" || p === "tijolo")) return { look: l, vz: 1 };
    if (/^(gap|quebrado|porta|window)$/.test(l) && (alto || p !== "tijolo")) return { look: l, ap: "muro" };
    return { look: l };
  }
  /** O nome do modelo que aparece agora, para a tela do criador dizer o que a automática escolheu. */
  const nomeDe = (l) => (TIPOS.find((q) => q[0] === (l === "porta" ? "door" : l)) || ["", "Buraco"])[1];
` + s.slice(z);
}
rep('look: q.look, vz: q.vz, par, yb,', 'look: q.look, vz: q.vz, ap: q.ap, par, yb,');
rep('vz: w2.vz, par: w2.par };', 'vz: w2.vz, ap: w2.ap, par: w2.par };');
rep('const LOOK_KIND = { rasgo: "buraco",', 'const LOOK_KIND = { porta: "buraco", rasgo: "buraco",');
rep('look === "olddoor" || look === "ladder" ? 14 : look === "hole"', 'look === "olddoor" || look === "ladder" || look === "porta" ? 14 : look === "hole"');
rep('const miolo = (l) => l === "rasgo" ? l : "beco";', 'const miolo = (l) => l === "rasgo" || l === "quebrado" || l === "porta" ? l : "beco";');
rep('if (!tij && y0 + j < WB - 66) return;', 'if (!tij && b.vz && y0 + j < WB - 66) return;');
rep(`  /** Desenha uma saída nova. Devolve true quando era dela. */
  function entra(c, R, b, out) {
`, `  /** Pedaço de parede ou de grade que segura a saída onde não existe parede. */
  function apoio(c, R, b) {
    const x = Math.round(b.x), h = b.h + Math.max(0, b.y - (b.py != null ? b.py : b.y)) + 16, y = b.y - h;
    if (b.ap === "grade") { fence(c, x - 36, x + 38, b.y, h); P.r(c, x + 36, y, 3, h, "#6a7078"); return; }
    P.r(c, x - 38, y - 1, 76, h + 1, O_);
    P.bricks(c, R, x - 37, y, 74, h, "#8a4430", "#4b2c24", 10, 5);
    P.r(c, x - 39, y - 4, 78, 5, O_); P.r(c, x - 38, y - 3, 76, 3, "#8a857c"); P.r(c, x - 38, y - 3, 76, 1, "#b0aa9c");
    P.grime(c, x - 37, b.y - 22, 74, 22, "#120a08", 0.5);
  }
  /** Desenha uma saída nova. Devolve true quando era dela. */
  function entra(c, R, b, out) {
    if (b.ap) apoio(c, R, b);
`);
rep('    beco(c, R, b, x, yb, h) {\n', `    porta(c, R, b, x, yb, h) {
      for (const q of [-1, 1]) { const a = q < 0 ? x - 19 : x + 14; P.r(c, a - 1, yb - h - 6, 7, h + 6, O_); P.r(c, a, yb - h - 5, 5, h + 5, "#6b4426"); P.r(c, a, yb - h - 5, 1, h + 5, "#a06c40"); }
      P.r(c, x - 20, yb - h - 7, 40, 7, O_); P.r(c, x - 19, yb - h - 6, 38, 5, "#7a5030"); P.r(c, x - 19, yb - h - 6, 38, 1, "#a8764a");
      // a folha arrombada: presa só na dobradiça de baixo, tombada para o lado de cá
      for (let i = 0; i < 17; i++) { const q = Math.round(i * 0.5), px = x + 18 + i; P.r(c, px, yb - h + 4 + q, 1, h - 5 - q, i === 0 || i === 16 ? O_ : i % 6 === 1 ? "#4a2c18" : i % 6 === 2 ? "#9a683c" : "#7d5230"); }
      for (const j of [0.3, 0.62]) P.r(c, x + 21, Math.round(yb - h + 10 + h * j * 0.8), 11, 2, "#4a2c18");
      P.r(c, x + 31, yb - Math.round(h * 0.44), 2, 3, "#e0b84a");
      for (let k = 0; k < 5; k++) P.r(c, x + 23 + R.i(0, 7), yb - R.i(16, h - 18), R.i(1, 4), R.i(1, 3), "#1a1010"); // chutes
      for (const [a, w, d] of [[-13, 7, 1], [-9, 5, 3], [7, 6, 2]]) P.r(c, x + a, yb - d, w, 1, "#a8764a");
      P.r(c, x - 14, yb - h * 0.55 | 0, 2, 7, "#d8a868");
    },
    beco(c, R, b, x, yb, h) {
`);
rep('CLARAS = Object.assign({ hole: 1,', 'CLARAS = Object.assign({ porta: 1, hole: 1,');
// amostra na lista de peças
rep('const jan = t === "door" || t === "window", b = { x: 200, y: 320,', 'const jan = t === "window", porta = t === "door", b = { x: 200, y: 320,');
rep('    if (t === "hole") { b.look = "gap"; }\n', '    if (t === "hole") b.look = "gap";\n    if (porta) { b.look = "porta"; b.kind = "buraco"; }\n');
rep('return { TIPOS, NOVOS, doComodo,', 'return { TIPOS, NOVOS, nomeDe, doComodo,');
rep('(o.kind || (o.t === "door" || o.t === "window" ? "janela" : ""))', '(o.kind || (o.t === "window" ? "janela" : ""))');
rep('"O zumbi vem andando do fundo e entra por aqui. O jogador pode pregar tábuas. Se o tipo não combina com a parede do cômodo, o criador troca pelo mais parecido."', '"O zumbi vem andando do fundo e entra por aqui. O jogador pode pregar tábuas. " + (o.t === "hole" ? "A automática escolhe pela parede do cômodo. Agora: " + SAI.nomeDe((E.mm.rooms[E.sel.s].wins[E.j.salas[E.sel.s].itens.filter((q) => q.k === "saida").indexOf(o)] || {}).look) + "." : "O modelo que você escolher aparece em qualquer parede.")');

const m = s.match(/QZ_VERSION='([\d.]+)'/);
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='Entradas dos zumbis: borda inteira e todos os modelos valendo'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
