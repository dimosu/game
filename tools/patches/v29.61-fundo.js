// v29.61: criador de mapas, profundidade e simetria. A peça anda pelo chão em perspectiva (campo pf): à frente da linha dos pés
// ela fica na frente do personagem, na linha fica atrás. Simetria ao montar, cópia espelhada, alinhar e espelhar o cômodo.
// tools/patches/v29.61-fundo/mudancas.diff são as trocas; cada trecho é trocado pelo texto exato, que tem que aparecer uma vez só.
// Uso: node tools/patches/v29.61-fundo.js index.html [versão-nova]   (roda depois do v29.57-lotes.js, publicado na v29.60)
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.61', DIR = path.join(__dirname, 'v29.61-fundo');
let s = fs.readFileSync(F, 'utf8');
if (s.includes('drawFrentes')) throw new Error('v29.61 já aplicado');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('esperava 1 ocorrência (' + n + '): ' + a.slice(0, 200)); s = s.replace(a, () => b); };
for (const h of fs.readFileSync(path.join(DIR, 'mudancas.diff'), 'utf8').split(/^@@.*@@.*\n/m).slice(1)) {
  const L = h.replace(/\n$/, '').split('\n'), lado = (c) => L.filter((l) => l[0] === ' ' || l[0] === c).map((l) => l.slice(1)).join('\n') + '\n';
  rep(lado('-'), lado('+'));
}
const m = s.match(/QZ_VERSION='([\d.]+)'/);
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='Criador de mapas: peças na frente ou atrás do personagem e montagem com simetria'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
