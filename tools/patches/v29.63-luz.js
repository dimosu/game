// v29.63: criador de mapas (tamanho de qualquer peça, camadas com lista, fio único ou duplo, peça virada, arrasto certo e hub de iluminação) e fogo que cai no chão.
// luzes.js é o módulo MAPA.LUZES (tipos de luz, escuro do cômodo, climas prontos e a luz ao vivo na tela do criador).
// tools/patches/v29.63-luz/mudancas.diff são as trocas; cada trecho é trocado pelo texto exato, que tem que aparecer uma vez só.
// Uso: node tools/patches/v29.63-luz.js index.html [versão-nova]   (roda depois do v29.61-fundo.js e da v29.62)
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.63', DIR = path.join(__dirname, 'v29.63-luz');
let s = fs.readFileSync(F, 'utf8');
if (s.includes('MAPA.LUZES')) throw new Error('v29.63 já aplicado');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('esperava 1 ocorrência (' + n + '): ' + a.slice(0, 200)); s = s.replace(a, () => b); };
for (const h of fs.readFileSync(path.join(DIR, 'mudancas.diff'), 'utf8').split(/^@@.*@@.*\n/m).slice(1)) {
  const L = h.replace(/\n$/, '').split('\n'), lado = (c) => L.filter((l) => l[0] === ' ' || l[0] === c).map((l) => l.slice(1)).join('\n') + '\n';
  rep(lado('-'), lado('+'));
}
rep('MAPA.VIDA = (() => {', fs.readFileSync(path.join(DIR, 'luzes.js'), 'utf8') + 'MAPA.VIDA = (() => {');
const m = s.match(/QZ_VERSION='([\d.]+)'/);
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='Criador de mapas: hub de iluminação, camadas e peças de qualquer tamanho'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
