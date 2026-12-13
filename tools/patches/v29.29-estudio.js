// v29.29: estúdio de pixel dentro do jogo (só admin cria e publica acessórios).
// O código fica em tools/patches/v29.29-estudio/{estudio.css,estudio.js}; este script cola os dois no index.html,
// liga o desenho livre ("px") no rig dos itens e exporta LOOK.rigDef. Regras no servidor: supabase/migrations/v29_29_estudio.sql.
// Gabaritos (camada de baixo do editor): media/estudio/*.png, os mesmos de /gabaritos-acessorios.
// Uso: node tools/patches/v29.29-estudio.js index.html [versão-nova]   (padrão 29.29)
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.29';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('/* ==== ESTUDIO v29.29')) throw new Error('v29.29-estudio já aplicado');
const one = (a, b) => {
  const n = s.split(a).length - 1;
  if (n !== 1) throw new Error('trecho aparece ' + n + 'x: ' + a.slice(0, 60));
  s = s.replace(a, b);
};
// 1) rigNew: item com desenho livre (it.px) ganha as camadas do estúdio
one('      def.layers[lay] = function (R, A, e) { rigOnTorso(R, A, h[2], nPal(R, e), h[0], h[1], grp, true); };\n    }\n    return def;\n  }',
  '      def.layers[lay] = function (R, A, e) { rigOnTorso(R, A, h[2], nPal(R, e), h[0], h[1], grp, true); };\n    }\n' +
  '    if (it.px && typeof STUDIO_RIG === "function") STUDIO_RIG(def, it, { decorTorso, decorLeg, nPal });\n    return def;\n  }');
// 2) LOOK exporta rigDef (o estúdio registra itens novos depois do carregamento)
one('  return { SPRAY, tintOk, tintPal, SLOT_NAME,', '  return { rigDef, SPRAY, tintOk, tintPal, SLOT_NAME,');
// 3) css + js
const D = path.join(__dirname, 'v29.29-estudio');
const css = fs.readFileSync(path.join(D, 'estudio.css'), 'utf8'), js = fs.readFileSync(path.join(D, 'estudio.js'), 'utf8');
const i0 = s.lastIndexOf('</head>');
s = s.slice(0, i0) + '<style id="stuCss">\n' + css + '</style>\n' + s.slice(i0);
const i = s.lastIndexOf('</body>');
s = s.slice(0, i) + '<script>\n' + js + '</script>\n' + s.slice(i);
const m = s.match(/QZ_VERSION='([\d.]+)'/);
if (!m) throw new Error('QZ_VERSION');
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
