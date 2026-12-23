// v29.89: botão para fechar o jogo no app de PC (módulo em v29.89-sair-pc/sair.js).
// Roda depois do v29.90-chefe-parede.js. Uso: node tools/patches/v29.89-sair-pc.js index.html [versão-nova]
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.91';
let s = fs.readFileSync(F, 'utf8');
const rep = (a, b) => {
  const n = s.split(a).length - 1;
  if (n !== 1) throw new Error(`esperava 1 ocorrência, achei ${n}: ${a.slice(0, 80)}`);
  s = s.replace(a, () => b);
};
if (s.includes('window.QZ_SAIR =')) throw new Error('o botão de sair já está neste index.html');
rep('</script>\n</body>\n</html>', '\n' + fs.readFileSync(path.join(__dirname, 'v29.89-sair-pc/sair.js'), 'utf8') + '</script>\n</body>\n</html>');
const de = s.match(/const QZ_VERSION\s*=\s*['"]([\d.]+)['"]/)[1];
s = s.replace(/(const QZ_VERSION\s*=\s*)['"][\d.]+['"]/, `$1'${V}'`).replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='No app de PC, o menu tem SAIR DO JOGO e a pausa tem FECHAR JOGO'");
fs.writeFileSync(F, s);
const W = path.join(path.dirname(path.resolve(F)), 'sw.js');
fs.writeFileSync(W, fs.readFileSync(W, 'utf8').replace(/qz-v[\d.]+/, 'qz-v' + V));
console.log('ok', de, '->', V);
