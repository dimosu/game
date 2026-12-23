// v29.44: hub de armas no ARMÁRIO: XP e nível por arma, acessórios da folha (liberam por nível, equipados antes da partida)
// e evolução na mesa de upgrade (a arma começa azul: azul -> roxa -> dourada -> diamante).
// Código em tools/patches/v29.44-hub-armas/{hub.js,hub.css}. Roda depois do v29.43-armas.
// Uso: node tools/patches/v29.44-hub-armas.js index.html [versão-nova]
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.44';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('/* ==== HUB DE ARMAS v29.44')) throw new Error('v29.44 já aplicado');
if (!s.includes('/* ==== ARMAS v29.43')) throw new Error('precisa do v29.43-armas');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('esperava 1 ocorrência (' + n + '): ' + a.slice(0, 70)); s = s.replace(a, b); };
// mesa de upgrade em degraus
rep('return w3 ? { icon: w3.id, top: "MESA DE UPGRADE \\xB7 DOURADA \\u2192 DIAMANTE", main: "EVOLUIR " + WEAP[w3.id].name, price: CONFIG.pap.price, rk: "diamond" }',
  'return w3 ? { icon: w3.id, top: "MESA DE UPGRADE \\xB7 " + RANKS[w3.rk || "blue"].n + " \\u2192 " + RANKS[ARM.mesaProx(w3.rk)].n, main: "EVOLUIR " + WEAP[w3.id].name, price: ARM.mesaPreco(w3.rk), rk: ARM.mesaProx(w3.rk) }');
rep('    if (pay(CONFIG.pap.price)) {\n      const w3 = curW(), st2 = (w3.rk = "diamond", wst(w3));',
  '    const w3_ = curW(), nx_ = ARM.mesaProx(w3_.rk);\n    if (pay(ARM.mesaPreco(w3_.rk))) {\n      const w3 = w3_, st2 = (w3.rk = nx_, wst(w3));');
rep('UI.toast("UPGRADE! " + WEAP[w3.id].name + " DIAMANTE", RANKS.diamond.c);', 'UI.toast("UPGRADE! " + WEAP[w3.id].name + " " + RANKS[nx_].n, RANKS[nx_].c);');
// geladeira: arma sai azul (evolui na mesa)
rep('      b.rk = rollRank();', '      b.rk = "blue";');
// armário: aba ACESSÓRIOS e nível no palco
rep('<button class="arSeg" data-k="1">KITS</button>', '<button class="arSeg" data-k="1">KITS</button><button class="arSeg" data-k="2">ACESS\\xD3RIOS</button>');
rep('    if (ui.kits) kits(); else skins();', '    if (ui.kits === 2 && ARM.accUI) ARM.accUI(R.querySelector(".arSL"), ui.arma); else if (ui.kits) kits(); else skins();');
rep('R.querySelector(".arInfo").innerHTML = W ? "<span>DANO', 'R.querySelector(".arInfo").innerHTML = W ? (ARM.infoExtra ? ARM.infoExtra(a) : "") + "<span>DANO');
const D = path.join(__dirname, 'v29.44-hub-armas');
const css = fs.readFileSync(path.join(D, 'hub.css'), 'utf8'), js = fs.readFileSync(path.join(D, 'hub.js'), 'utf8');
const i0 = s.lastIndexOf('</head>');
s = s.slice(0, i0) + '<style id="hubArmCss">\n' + css + '</style>\n' + s.slice(i0);
const i = s.lastIndexOf('</body>');
s = s.slice(0, i) + '<script>\n' + js + '</script>\n' + s.slice(i);
const m = s.match(/QZ_VERSION='([\d.]+)'/);
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='Armas sobem de nível matando e liberam acessórios no ARMÁRIO; mesa de upgrade evolui azul, roxa, dourada e diamante'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
