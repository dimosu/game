// v29.48: VAI FALAR COM DEUS, a super metralhadora giratória (LOJA DA QUEBRADA > ESPECIAIS).
// A arma mais cara do jogo: custa a carteira cheia (cashMax). Sem recarga: 750 balas até acabar. Gira 2 s antes de
// disparar, esquenta (ponta do cano vai avermelhando até o cano todo, sai fumaça) e trava se superaquecer até esfriar.
// Sprite por código com cano girando; sons do Stable Audio 3 em media/deus/.
// Código em tools/patches/v29.48-vai-falar-com-deus/deus.js. Roda depois da v29.47.
// Uso: node tools/patches/v29.48-vai-falar-com-deus.js index.html [versão-nova]
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.48';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('/* ==== VAI FALAR COM DEUS v29.48')) throw new Error('v29.48 já aplicado');
if (!s.includes('/* ==== POEIRA E MUNICAO v29.47')) throw new Error('precisa da v29.47-poeira-municao');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('esperava 1 ocorrência (' + n + '): ' + a.slice(0, 70)); s = s.replace(a, b); };
const D = 'typeof DEUS !== "undefined"';

// sons (mesmo carregamento e volume dos efeitos)
const snd = {};
for (const k of ['gira', 'tiro', 'para', 'vapor']) snd['deus_' + k] = 'media/deus/sfx-deus-' + k + '.mp3';
rep('const POWSND = {', 'const POWSND = {' + JSON.stringify(snd).slice(1, -1) + ',');
// gatilho: gira antes de atirar / travada quando superaquece; sem coronhada com ela na mão
rep('  const w2 = curW(), W = WEAP[w2.id], st = wst(w2), dm = p.akOff || akimbo(p) ? CONFIG.dupla.dmgMul : 1;\n',
  '  const w2 = curW(), W = WEAP[w2.id], st = wst(w2), dm = p.akOff || akimbo(p) ? CONFIG.dupla.dmgMul : 1;\n  if (w2.id === "deus" && ' + D + ' && DEUS.gate(p)) return;\n');
rep('  if (!p.akOff && buttTarget(p)) {', '  if (!p.akOff && w2.id !== "deus" && buttTarget(p)) {');
// o som dela é o loop próprio, não o tiro avulso
rep('  SFX.shot(w2.id, pan);', '  if (w2.id === "deus" && ' + D + ') DEUS.shot(p); else SFX.shot(w2.id, pan);');
// ciclo da partida
rep('  COOP.reset(attract);\n', '  COOP.reset(attract);\n  if (' + D + ') DEUS.reset();\n');
rep('    COOP.update(dt);\n', '    COOP.update(dt);\n    if (' + D + ') DEUS.update(dt);\n');

const js = fs.readFileSync(path.join(__dirname, 'v29.48-vai-falar-com-deus', 'deus.js'), 'utf8');
const i = s.lastIndexOf('</body>');
s = s.slice(0, i) + '<script>\n' + js + '</script>\n' + s.slice(i);

const m = s.match(/QZ_VERSION='([\d.]+)'/);
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='Chegou a VAI FALAR COM DEUS: metralhadora giratória na loja (ESPECIAIS), só com a carteira cheia. Gira, dispara sem recarregar e esquenta'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
