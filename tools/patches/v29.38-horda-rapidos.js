// v29.38: zumbi rápido/feral atravessa os lentos na horda (HORDA.atravessa). Só versão, nota e cache aqui.
// Montagem: index da v29.30 + v29.32-profundidade.js + v29.33 + v29.35 + v29.37 + este. (29.36 ficou com o PR 67.)

const fs = require('fs'), path = require('path');
const F = process.argv[2] || 'index.html';
let s = fs.readFileSync(F, 'utf8');
s = s.replace(/QZ_VERSION\s*=\s*'[^']*'/, "QZ_VERSION='29.38'");
s = s.replace(/QZ_NOTE='[^']*'/, "QZ_NOTE='Zumbis rápidos e ferais agora passam na frente dos lentos em vez de ficarem presos atrás'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[^"]*"/, 'const CACHE = "qz-v29.38"'));
