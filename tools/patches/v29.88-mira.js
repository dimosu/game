// v29.88: o cursor do mouse vira uma mira, nos menus e na partida (módulo MIRA em v29.88-mira/mira.js).
// Roda depois do v29.86-mesa-solta.js. Uso: node tools/patches/v29.88-mira.js index.html [versão-nova]
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.88';
let s = fs.readFileSync(F, 'utf8');
const rep = (a, b) => {
  const n = s.split(a).length - 1;
  if (n !== 1) throw new Error(`esperava 1 ocorrência, achei ${n}: ${a.slice(0, 80)}`);
  s = s.replace(a, () => b);
};
if (s.includes('window.MIRA =')) throw new Error('a mira já está neste index.html');
rep('c.style.cursor = "pointer";', 'c.style.cursor = "var(--miP,pointer)";');
rep('</script>\n</body>\n</html>', '\n' + fs.readFileSync(path.join(__dirname, 'v29.88-mira/mira.js'), 'utf8') + '</script>\n</body>\n</html>');
const de = s.match(/const QZ_VERSION\s*=\s*['"]([\d.]+)['"]/)[1];
s = s.replace(/(const QZ_VERSION\s*=\s*)['"][\d.]+['"]/, `$1'${V}'`).replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='No PC, o cursor do mouse virou uma mira que acende em cima do zumbi'");
fs.writeFileSync(F, s);
const W = path.join(path.dirname(path.resolve(F)), 'sw.js');
fs.writeFileSync(W, fs.readFileSync(W, 'utf8').replace(/qz-v[\d.]+/, 'qz-v' + V));
console.log('ok', de, '->', V);
