// v29.59: popup de compra só abre depois de inspecionar (1º aperto mostra, 2º compra); antes fica um ícone em cima
// do objeto (arma, garrafinha, arma com "?", porta, alavanca...). E a GAMBIARRA evolui só até ROXA.
// Roda depois do v29.50-hud-compra.js (usa o BUYPOP). Código em tools/patches/v29.59-popup-clique/{inspeciona.js,inspeciona.css}.
// Uso: node tools/patches/v29.59-popup-clique.js index.html [versão-nova]
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.59';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('/* ==== INSPECIONAR v29.59')) throw new Error('v29.59-popup-clique já aplicado');
if (!s.includes('/* ==== HUD DE COMPRA v29.50')) throw new Error('precisa do v29.50-hud-compra antes');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('esperava 1 ocorrência (' + n + '): ' + a.slice(0, 70)); s = s.replace(a, b); };

// texto do popup da mesa quando a arma na mão já está na cor máxima dela (GAMBIARRA roxa)
rep('      } else {\n        o.desc = "Empunhe uma arma pra evoluir: azul',
  '      } else if (w && window.RK_TETO && RK_TETO(w)) {\n        o.desc = WEAP[w.id].name + " vai só até " + RANKS[RK_MAX[w.id]].n + ". A sua já chegou lá: essa arma não evolui mais.";\n        o.acc = RANKS[RK_MAX[w.id]].c;\n      } else {\n        o.desc = "Empunhe uma arma pra evoluir: azul');

const D = path.join(__dirname, 'v29.59-popup-clique');
const css = fs.readFileSync(path.join(D, 'inspeciona.css'), 'utf8');
const js = fs.readFileSync(path.join(D, 'inspeciona.js'), 'utf8');
const i0 = s.lastIndexOf('</head>');
s = s.slice(0, i0) + '<style id="inspCss">\n' + css + '</style>\n' + s.slice(i0);
const i = s.lastIndexOf('</body>');
s = s.slice(0, i) + '<script>\n' + js + '</script>\n' + s.slice(i);
const m = s.match(/QZ_VERSION='([\d.]+)'/);
if (!m) throw new Error('QZ_VERSION');
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='Toque no ícone em cima da máquina, arma ou porta pra ver o que é, toque de novo pra comprar; GAMBIARRA vai até ROXA'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
