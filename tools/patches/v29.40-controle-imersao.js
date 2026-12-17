// v29.40: controle mais imersivo — vibração por evento, HUD com os botões do controle, ícones PlayStation/Xbox.
// O código fica em tools/patches/v29.40-controle-imersao/{imersao.css,imersao.js}; este script só cola os dois no index.html,
// depois do controle da v29.22 (precisa dele). Uso: node tools/patches/v29.40-controle-imersao.js index.html [versão-nova]
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.40';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('/* ==== CONTROLE IMERSÃO v29.40')) throw new Error('v29.40-controle-imersao já aplicado');
if (!s.includes('/* ==== CONTROLE v29.22: joga com controle')) throw new Error('precisa do controle v29.22');
const D = path.join(__dirname, 'v29.40-controle-imersao');
const css = fs.readFileSync(path.join(D, 'imersao.css'), 'utf8'), js = fs.readFileSync(path.join(D, 'imersao.js'), 'utf8');
const i0 = s.lastIndexOf('</head>');
if (i0 < 0) throw new Error('</head>');
s = s.slice(0, i0) + '<style id="gpImCss">\n' + css + '</style>\n' + s.slice(i0);
const i = s.lastIndexOf('</body>');
s = s.slice(0, i) + '<script>\n' + js + '</script>\n' + s.slice(i);
const m = s.match(/QZ_VERSION='([\d.]+)'/);
if (!m) throw new Error('QZ_VERSION');
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='Controle mais imersivo: cada tiro, explosão e golpe treme diferente, e os botões do controle aparecem na tela'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
