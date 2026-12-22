// v29.62: letra do ícone de inspecionar e da tecla no popup mais leve e legível (o "E" virava borrão preto).
// Uso: node tools/patches/v29.62-letra-popup.js index.html [versão-nova]
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.62';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('id="letraPopCss"')) throw new Error('v29.62-letra-popup já aplicado');
if (!s.includes('/* ==== INSPECIONAR v29.59')) throw new Error('precisa do v29.59-popup-clique antes');
const css = fs.readFileSync(path.join(__dirname, 'v29.62-letra-popup', 'letra.css'), 'utf8');
const i0 = s.lastIndexOf('</head>');
s = s.slice(0, i0) + '<style id="letraPopCss">\n' + css + '</style>\n' + s.slice(i0);
const m = s.match(/QZ_VERSION='([\d.]+)'/);
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='Letra do ícone e do popup de compra mais fácil de ler'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
