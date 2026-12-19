// v29.42: remake visual das armas (fábrica Ink, tools/ink/armas.py -> media/armas/) + ARMÁRIO de skins no menu.
// O código fica em tools/patches/v29.42-armas/{armas.css,armas.js}; este script só cola os dois no index.html.
// Uso: node tools/patches/v29.42-armas.js index.html [versão-nova]
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.42';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('/* ==== ARMAS v29.42')) throw new Error('v29.42-armas já aplicado');
const D = path.join(__dirname, 'v29.42-armas');
const css = fs.readFileSync(path.join(D, 'armas.css'), 'utf8'), js = fs.readFileSync(path.join(D, 'armas.js'), 'utf8');
const i0 = s.lastIndexOf('</head>');
if (i0 < 0) throw new Error('</head>');
s = s.slice(0, i0) + '<style id="armCss">\n' + css + '</style>\n' + s.slice(i0);
const i = s.lastIndexOf('</body>');
s = s.slice(0, i) + '<script>\n' + js + '</script>\n' + s.slice(i);
const m = s.match(/QZ_VERSION='([\d.]+)'/);
if (!m) throw new Error('QZ_VERSION');
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='Armas com visual novo e ARMÁRIO no menu: skin única pra cada arma e kits por classe'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
