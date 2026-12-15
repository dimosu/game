// v29.33: props extras na Adega (poste, carro destruído, motos paradas, destruídas e tombadas) e cartazes lambe-lambe.
// O conteúdo mora nos módulos da v29.32 (tools/patches/v29.32-profundidade/ink.js e cartaz.js) e no atlas Ink;
// este patch só troca versão, nota e cache. Montagem: index da v29.30 + v29.32-profundidade.js + este.
const fs = require('fs'), path = require('path');
const F = process.argv[2] || 'index.html';
let s = fs.readFileSync(F, 'utf8');
s = s.replace(/QZ_VERSION\s*=\s*'[^']*'/, "QZ_VERSION='29.33'");
s = s.replace(/QZ_NOTE='[^']*'/, "QZ_NOTE='Adega com postes, carros e motos largados e cartazes lambe-lambe nas paredes'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[^"]*"/, 'const CACHE = "qz-v29.33"'));
