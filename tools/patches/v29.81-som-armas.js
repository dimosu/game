// v29.81: tiro e recarga gravados no lugar dos feitos por código (que chiavam).
// O jogo já lê media/sfx/{tiro_,arma_}*.mp3 pelo index.json (v29.78); os arquivos saem de tools/som/armas.py.
// Aqui só sobe a versão, para o aparelho dos jogadores buscar o banco novo. Roda depois do v29.67-efeitos.js.
// Uso: node tools/patches/v29.81-som-armas.js index.html [versão-nova]
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.81';
let s = fs.readFileSync(F, 'utf8');
if (!s.includes('banco(k, L)')) throw new Error('falta o v29.67-efeitos.js (SFX.banco)');
const de = s.match(/const QZ_VERSION\s*=\s*['"]([\d.]+)['"]/)[1];
s = s.replace(/(const QZ_VERSION\s*=\s*)['"][\d.]+['"]/, `$1'${V}'`).replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='Som de tiro e recarga novo, sem chiado'");
fs.writeFileSync(F, s);
const W = path.join(path.dirname(path.resolve(F)), 'sw.js');
fs.writeFileSync(W, fs.readFileSync(W, 'utf8').replace(/qz-v[\d.]+/, 'qz-v' + V));
console.log('ok', de, '->', V);
