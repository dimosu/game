// v29.37: o jeito novo da Adega (2.5D, props Ink por cômodo, luz, portas, gore, física, clima) nos 7 mapas,
// nuvens lentas (distância acumulada), cadeira esperando a mesa, móveis do cenário marcando o pé, portas mais leves.
// O conteúdo mora nos módulos da v29.32 e reps do v29.32-profundidade.js; este patch só troca versão, nota e cache.
// Montagem: index da v29.30 + v29.32-profundidade.js + v29.33 + v29.35 + este. (29.36 ficou com o PR 67.)

const fs = require('fs'), path = require('path');
const F = process.argv[2] || 'index.html';
let s = fs.readFileSync(F, 'utf8');
s = s.replace(/QZ_VERSION\s*=\s*'[^']*'/, "QZ_VERSION='29.37'");
s = s.replace(/QZ_NOTE='[^']*'/, "QZ_NOTE='Todos os mapas no jeito novo da Adega: profundidade, luz, props, portas, desmembramento e física'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[^"]*"/, 'const CACHE = "qz-v29.37"'));
