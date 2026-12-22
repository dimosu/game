// v29.56: criador de mapas, terceira rodada. Várias peças juntas, luz animada, ondas do mapa, interruptores, peças que
// empurram e quebram, clima, neblina e som por cômodo.
// tools/patches/v29.56-vida/vida.js é o módulo novo (MAPA.VIDA); mudancas.diff são os encaixes no jogo, no núcleo e no editor.
// Cada trecho do diff é trocado pelo texto exato, que tem que aparecer uma vez só: se a main mudou ali, o patch para e avisa.
// Uso: node tools/patches/v29.56-vida.js index.html [versão-nova]   (roda depois do v29.55-cenarios.js)
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.56', DIR = path.join(__dirname, 'v29.56-vida');
let s = fs.readFileSync(F, 'utf8');
if (s.includes('/* ==== VIDA v29.56')) throw new Error('v29.56 já aplicado');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('esperava 1 ocorrência (' + n + '): ' + a.slice(0, 200)); s = s.replace(a, () => b); };
for (const h of fs.readFileSync(path.join(DIR, 'mudancas.diff'), 'utf8').split(/^@@.*@@.*\n/m).slice(1)) {
  const L = h.replace(/\n$/, '').split('\n'), lado = (c) => L.filter((l) => l[0] === ' ' || l[0] === c).map((l) => l.slice(1)).join('\n') + '\n';
  rep(lado('-'), lado('+'));
}
rep('/* ==== CEN v29.55: biblioteca de cenários da quebrada (base) ====', fs.readFileSync(path.join(DIR, 'vida.js'), 'utf8') + '</script>\n<script>\n/* ==== CEN v29.55: biblioteca de cenários da quebrada (base) ====');
const m = s.match(/QZ_VERSION='([\d.]+)'/);
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='Criador de mapas: luz no ritmo da música, alavancas, peças que quebram, clima e ondas do seu jeito'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
