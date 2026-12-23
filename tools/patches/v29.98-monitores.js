// v29.98: menus certos em todo formato de monitor (ultrawide, 32:9, 4K, 4:3, janela) e rolagem em todo menu.
// CSS e módulo ROLA em v29.98-monitores/. Uso: node tools/patches/v29.98-monitores.js index.html [versão-nova]
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.98', D = path.join(__dirname, 'v29.98-monitores');
let s = fs.readFileSync(F, 'utf8');
const rep = (a, b, n = 1) => {
  const k = s.split(a).length - 1;
  if (k !== n) throw new Error(`esperava ${n} ocorrência(s), achei ${k}: ${a.slice(0, 80)}`);
  s = s.split(a).join(b);
};
if (s.includes('window.ROLA =')) throw new Error('a v29.98 já está neste index.html');
const ler = (n) => fs.readFileSync(path.join(D, n), 'utf8');
rep('<div id="qzLoad"', '<style id="monCss">\n' + ler('monitores.css') + '</style>\n<div id="qzLoad"');
rep('</script>\n</body>\n</html>', '\n' + ler('rola.js') + '</script>\n</body>\n</html>');
// menu e placas do menu: em 4K paravam de crescer
rep('Math.max(0.6, Math.min(2.4, Math.min(innerWidth / 1280, innerHeight / 640)))', 'Math.max(0.6, Math.min(4, Math.min(innerWidth / 1280, innerHeight / 640)))');
rep('Math.max(0.74, Math.min(2.2, Math.min(innerWidth / 1280, innerHeight / 640) * 1.12))', 'Math.max(0.74, Math.min(3.8, Math.min(innerWidth / 1280, innerHeight / 640) * 1.12))', 2);
const de = s.match(/const QZ_VERSION\s*=\s*['"]([\d.]+)['"]/)[1];
s = s.replace(/(const QZ_VERSION\s*=\s*)['"][\d.]+['"]/, `$1'${V}'`).replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='Menus ajustados para todo monitor, do ultrawide ao 4K, e rolagem em todos os menus'");
fs.writeFileSync(F, s);
const W = path.join(path.dirname(path.resolve(F)), 'sw.js');
fs.writeFileSync(W, fs.readFileSync(W, 'utf8').replace(/qz-v[\d.]+/, 'qz-v' + V));
console.log('ok', de, '->', V);
