// v29.32: profundidade 2.5D nos mapas (piloto: Adega) + grafites refeitos em pixel art.
// Referência de técnica: github.com/cobanov/pixelart-gaussiansplat (paleta por voto, rampa OKLab que guarda o matiz,
// sombra fria e luz quente, contorno tinta, grade de pixel fixa na tela). Código em v29.32-profundidade/.
// Uso: node tools/patches/v29.32-profundidade.js index.html
const fs = require('fs'), path = require('path');
const F = process.argv[2], DIR = path.join(__dirname, 'v29.32-profundidade');
let s = fs.readFileSync(F, 'utf8');
const rep = (a, b) => {
  const c = s.split(a).length - 1;
  if (c !== 1) throw new Error('count ' + c + ' ' + a.slice(0, 80));
  s = s.split(a).join(b);
};
const graf = fs.readFileSync(path.join(DIR, 'grafite.js'), 'utf8'), prof = fs.readFileSync(path.join(DIR, 'prof.js'), 'utf8');
// grafites: gera o atlas novo logo depois das funções do GRAF
rep('// ===== SCN (v27.3): cenário de fundo por código.', graf + '\n' + prof + '\n// ===== SCN (v27.3): cenário de fundo por código.');
// montagem: depois do cenário principal pronto (antes de virar blocos)
rep('  const L = { sky: sc, near: nc, mainT: tileSplit(mc),', '  const L0 = { prof: null };\n  try {\n    PROF.build(m, L0, mc, per);\n  } catch (e) {\n    console.warn("prof", e);\n  }\n  const L = { prof: L0.prof, sky: sc, near: nc, mainT: tileSplit(mc),');
// desenho: chão em perspectiva e paredes logo depois do cenário principal; sombras antes dos personagens
rep('  drawTiles(g, L.mainT, camX);\n  decalPump(S.mode !== "play");',
  '  drawTiles(g, L.mainT, camX);\n  if (L.prof) {\n    PROF.floor(g, L, camX, oy);\n    g.setTransform(1, 0, 0, 1, -camX, oy);\n    PROF.walls(g, L, camX);\n  }\n  decalPump(S.mode !== "play");');
// sombras depois da luz (a luz soma cor e apagaria a sombra), só no piso à frente dos pés
rep('  lights(g, m, L, camX);\n  drawCandles(g, camX);', '  lights(g, m, L, camX);\n  drawCandles(g, camX);\n  g.setTransform(1, 0, 0, 1, -camX, oy);\n  PROF.shadows(g);\n  g.setTransform(1, 0, 0, 1, 0, 0);');
fs.writeFileSync(F, s);
console.log('ok v29.32');
// versão e cache
s = fs.readFileSync(F, 'utf8');
s = s.replace(/QZ_VERSION\s*=\s*'[^']*'/, "QZ_VERSION='29.32'");
s = s.replace(/QZ_NOTE='[^']*'/, "QZ_NOTE='Adega em 2.5D: chão em perspectiva, paredes com espessura, sombras e grafites novos'");
fs.writeFileSync(F, s);
{
  const sw = path.join(path.dirname(F), 'sw.js');
  if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[^"]*"/, 'const CACHE = "qz-v29.32"'));
}
