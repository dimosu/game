// v29.35: zumbi desmontado pelo corpo (cabeça, tronco, braços, pernas), garrafa em cima do tampo, cadeira virada pra
// mesa, tiro não atravessa parede com o cano encostado, horda sem empurrão escada acima (no máximo 2 no mesmo espaço).
// O conteúdo mora nos módulos da v29.32 (gore.js, ink.js, prof.js, horda.js e reps do v29.32-profundidade.js);
// este patch só troca versão, nota e cache. Montagem: index da v29.30 + v29.32-profundidade.js + v29.33 + este.
// (29.34 ficou com o PR 67, loja do dia.)
const fs = require('fs'), path = require('path');
const F = process.argv[2] || 'index.html';
let s = fs.readFileSync(F, 'utf8');
s = s.replace(/QZ_VERSION\s*=\s*'[^']*'/, "QZ_VERSION='29.35'");
s = s.replace(/QZ_NOTE='[^']*'/, "QZ_NOTE='Zumbis desmontam de verdade, horda sem atropelo na escada e tiro sem atravessar parede'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[^"]*"/, 'const CACHE = "qz-v29.35"'));
