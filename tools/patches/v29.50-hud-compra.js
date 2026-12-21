// v29.50: HUD de compra em popup que sai do objeto + miniaturas iguais na loja da partida + ROJÃO 12 TIROS na geladeira.
// O código fica em tools/patches/v29.50-hud-compra/{popup.css,popup.js,rojao.js}; este script cola os três no index.html
// e faz os ganchos de texto (pool da geladeira, som e clarão do tiro, desenho do projétil).
// Uso: node tools/patches/v29.50-hud-compra.js index.html [versão-nova]
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.50';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('/* ==== HUD DE COMPRA v29.50')) throw new Error('v29.50-hud-compra já aplicado');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('esperava 1 ocorrência (' + n + '): ' + a.slice(0, 70)); s = s.replace(a, b); };

// geladeira: o rojão entra no sorteio
rep('"g36", "mp5", "pump", "tatica", "bazuca"].filter((x) => !own.includes(x));',
  '"g36", "mp5", "pump", "tatica", "bazuca", "rojao", "rojao"].filter((x) => !own.includes(x));');
// som do tiro (WSND) e clarão da boca (MF_KIND): mesmo do RPG
rep('    bazuca: "rocket",\n', '    bazuca: "rocket",\n    rojao: "rocket",\n');
rep('\n  bazuca: "rocket",\n', '\n  bazuca: "rocket",\n  rojao: "rocket",\n');
// desenho dos projéteis: o rojão tem o dele (sem isso caía no desenho do raio verde da GAMBIARRA)
rep('  for (const q of S.projs) {\n    if (q.k === "rocket") {\n      g.save();',
  '  if (window.ROJAO) ROJAO.draw(g);\n  for (const q of S.projs) {\n    if (q.k === "fogo") continue;\n    if (q.k === "rocket") {\n      g.save();');

const D = path.join(__dirname, 'v29.50-hud-compra');
const css = fs.readFileSync(path.join(D, 'popup.css'), 'utf8');
const js = fs.readFileSync(path.join(D, 'rojao.js'), 'utf8') + '\n' + fs.readFileSync(path.join(D, 'popup.js'), 'utf8');
const i0 = s.lastIndexOf('</head>');
if (i0 < 0) throw new Error('</head>');
s = s.slice(0, i0) + '<style id="hudCompraCss">\n' + css + '</style>\n' + s.slice(i0);
const i = s.lastIndexOf('</body>');
s = s.slice(0, i) + '<script>\n' + js + '</script>\n' + s.slice(i);
const m = s.match(/QZ_VERSION='([\d.]+)'/);
if (!m) throw new Error('QZ_VERSION');
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='Compra nova: o aviso sai da máquina, da arma e da porta e explica tudo; ROJÃO 12 TIROS na geladeira'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
