// v29.74: criador de mapas (sem música, cor em toda peça, grafites refeitos e 86 peças novas).
// tinta.js = troca de cor (TINTA); grafite.js = grafites (GRA), com o atlas de tools/grafite/atlas.json; pecas.js = peças novas; militar.js = aba MILITAR.
// mudancas.diff são as trocas no index: cada trecho é trocado pelo texto exato, que tem que aparecer uma vez só.
// Uso: node tools/patches/v29.74-cores.js index.html [versão-nova]   (roda depois dos patches da v29.78)
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.79', DIR = path.join(__dirname, 'v29.74-cores');
let s = fs.readFileSync(F, 'utf8');
if (s.includes('const TINTA = ')) throw new Error('v29.74 já aplicado');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('esperava 1 ocorrência (' + n + '): ' + a.slice(0, 200)); s = s.replace(a, () => b); };
const le = (n) => fs.readFileSync(path.join(DIR, n), 'utf8');
for (const h of le('mudancas.diff').split(/^@@.*@@.*\n/m).slice(1)) {
  const L = h.replace(/\n$/, '').split('\n'), lado = (c) => L.filter((l) => l[0] === ' ' || l[0] === c).map((l) => l.slice(1)).join('\n') + '\n';
  rep(lado('-'), lado('+'));
}
const atlas = fs.readFileSync(path.join(__dirname, '..', 'grafite', 'atlas.json'), 'utf8').trim();
rep('/*TINTA*/', le('tinta.js'));
rep('/*MODULOS*/', le('grafite.js').replace('/*ATLAS*/null', () => atlas) + le('pecas.js') + le('militar.js'));
const m = s.match(/QZ_VERSION='([\d.]+)'/);
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='Criador de mapas: cor em toda peça, grafites novos e mais 86 peças'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
