// v30.53: Rei Momo da história volta a poder ser vencido. Aqui só a versão; a correção está em noir/arena.js e noir/viloes.js.
// Uso: node tools/patches/v30.53-rei-momo.js index.html [30.XX] && node tools/noir/monta.js
const fs = require('fs'), F = process.argv[2] || 'index.html', V = process.argv[3] || '30.53'; let s = fs.readFileSync(F, 'utf8');
s = s.replace(/const QZ_VERSION='[^']+'/, () => "const QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE="(?:[^"\\]|\\.)*"/, () => 'const QZ_NOTE=' + JSON.stringify('Corrigido: na história, duas antenas do Rei Momo ficavam fora do lugar da luta e ele não podia ser vencido.'));
fs.writeFileSync(F, s); console.log('v' + V + ' ok');
