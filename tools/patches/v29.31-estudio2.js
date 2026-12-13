// v29.31: estúdio de pixel v2 (camadas, animação, zoom, seleção e Ctrl+C/V, roda de cores, gerador de paletas,
// degradê, pincel de luz e sombra, fantasma) + LOJA DO DIA (itens rotativos diários, comandados pelo admin no estúdio).
// Código em tools/patches/v29.31-estudio2/{estudio.css,estudio.js}; servidor em supabase/migrations/v29_31_loja_dia.sql.
// Troca o bloco do estúdio v29.29 (css + js) pelo novo; o gancho no rigNew e o LOOK.rigDef da v29.29 ficam.
// Uso: node tools/patches/v29.31-estudio2.js index.html [versão-nova]   (padrão 29.31)
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.31';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('/* ==== ESTUDIO v29.31')) throw new Error('v29.31-estudio2 já aplicado');
const one = (a, b) => {
  const n = s.split(a).length - 1;
  if (n !== 1) throw new Error('trecho aparece ' + n + 'x: ' + a.slice(0, 70));
  s = s.replace(a, b);
};
const cut = (start, endTag) => {
  const i = s.indexOf(start);
  if (i < 0 || s.indexOf(start, i + 1) >= 0) throw new Error('bloco: ' + start);
  const j = s.indexOf(endTag, i);
  s = s.slice(0, i) + s.slice(j + endTag.length).replace(/^\n/, '');
};
// 1) tira o estúdio v29.29 (css e js); o gancho do rig e o rigDef continuam
cut('<style id="stuCss">', '</style>');
const k = s.indexOf('/* ==== ESTUDIO v29.29');
if (k < 0) throw new Error('js v29.29 não achado');
const a0 = s.lastIndexOf('<script>', k);
if (s.slice(a0 + 8, k).trim() !== '') throw new Error('script v29.29 não começa no bloco');
s = s.slice(0, a0) + s.slice(s.indexOf('</script>', k) + 10);
// 2) peça animada: o rig sabe qual quadro do personagem está desenhando
one('function rigRender(L, E, po) {', 'let RIG_FI = 0;\nfunction rigRender(L, E, po) {');
one('const A = rigRender(C.L, C.E, p2);', 'RIG_FI = i; const A = rigRender(C.L, C.E, p2);');
one('const A = rigRender(L, E, po);', 'RIG_FI = frame | 0; const A = rigRender(L, E, po);');
// 3) LOJA do jogo: com a loja do dia ligada, só aparecem os itens sorteados hoje (preço vem do servidor)
one('    const keys = Object.keys(ITEMS).filter((k) => (sub === "all" || ITEMS[k].slot === sub) && ITEMS[k].price + (ITEMS[k].unlock ? 1 : 0) > 0);\n    keys.sort((a, b) => (ITEMS[a].unlock ? 1 : 0) - (ITEMS[b].unlock ? 1 : 0) || ITEMS[a].price - ITEMS[b].price || (ITEMS[a].rar | 0) - (ITEMS[b].rar | 0));',
  '    const SD = window.SHOPDAY && SHOPDAY.ready() ? SHOPDAY : null, IT = (k) => SD && SD.has(k) ? Object.assign({}, ITEMS[k], { price: SD.price(k), unlock: null }) : ITEMS[k];\n' +
  '    const keys = Object.keys(ITEMS).filter((k) => (sub === "all" || ITEMS[k].slot === sub) && (SD ? SD.has(k) : ITEMS[k].price + (ITEMS[k].unlock ? 1 : 0) > 0));\n' +
  '    keys.sort((a, b) => (IT(a).unlock ? 1 : 0) - (IT(b).unlock ? 1 : 0) || IT(a).price - IT(b).price || (ITEMS[a].rar | 0) - (ITEMS[b].rar | 0));');
one('    g2.append(filterBar(st, keys, draw, true));\n    draw();\n    function shopCard(k) {\n      const it = ITEMS[k], own',
  '    if (SD) g2.append(SD.banner());\n    g2.append(filterBar(st, keys, draw, true));\n    draw();\n    function shopCard(k) {\n      const it = IT(k), own');
one('BAU_INVALIDO: "Baú indisponível" };', 'BAU_INVALIDO: "Baú indisponível", FORA_DO_DIA: "Esse item saiu da loja de hoje" };');
// 4) css + js novos
const D = path.join(__dirname, 'v29.31-estudio2');
const css = fs.readFileSync(path.join(D, 'estudio.css'), 'utf8'), js = fs.readFileSync(path.join(D, 'estudio.js'), 'utf8');
const i0 = s.lastIndexOf('</head>');
s = s.slice(0, i0) + '<style id="stuCss">\n' + css + '</style>\n' + s.slice(i0);
const i = s.lastIndexOf('</body>');
s = s.slice(0, i) + '<script>\n' + js + '</script>\n' + s.slice(i);
// 5) versão
const m = s.match(/QZ_VERSION='([\d.]+)'/);
if (!m) throw new Error('QZ_VERSION');
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*';/, "const QZ_NOTE='Loja do dia: 10 peças de cada tipo que trocam toda meia-noite';");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
