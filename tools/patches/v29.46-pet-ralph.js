// v29.46: Ralph, o cachorro parceiro. Segue você, late e morde zumbi que chega perto (dano baixo, abate conta como seu).
// Três skins em AJUSTES > Cachorro parceiro: caramelo (padrão), robô, turbo (pitbull) e "sem cachorro".
// Solo e co-op com bots; no online o pet fica desligado (não vai pela rede).
// Código em tools/patches/v29.46-pet-ralph/pet.js. Arte e sons em media/pet/ (gerados por código, pixel art 48x32).
// Uso: node tools/patches/v29.46-pet-ralph.js index.html [versão-nova]
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.46';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('/* ==== PET RALPH v29.46')) throw new Error('v29.46 já aplicado');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('esperava 1 ocorrência (' + n + '): ' + a.slice(0, 70)); s = s.replace(a, b); };

// sons do pet entram junto com os de power-up (mesmo carregamento e mesmo volume de efeitos)
const snd = {};
for (const k of ['caramelo', 'robo', 'turbo']) {
  snd['pet_late_' + k] = 'media/pet/sfx-latido-' + k + '.mp3';
  snd['pet_morde_' + k] = 'media/pet/sfx-mordida-' + k + '.mp3';
}
rep('const POWSND = {', 'const POWSND = {' + JSON.stringify(snd).slice(1, -1) + ',');

// ciclo da partida: nasce com a partida, anda no update, é desenhado logo atrás de você e dos bots
rep('  COOP.reset(attract);\n', '  COOP.reset(attract);\n  if (typeof PET !== "undefined") PET.reset(attract);\n');
rep('    COOP.update(dt);\n', '    COOP.update(dt);\n    if (typeof PET !== "undefined") PET.update(dt);\n');
rep('  COOP.draw(g);\n  if (S.player) drawPlayer(g, S.player);', '  if (typeof PET !== "undefined") PET.draw(g);\n  COOP.draw(g);\n  if (S.player) drawPlayer(g, S.player);');

// AJUSTES: escolha do cachorro
rep('<p class="segNote" id="qualNote"></p>',
  '<p class="segNote" id="qualNote"></p>\n    <p style="margin:6px 0 8px">Cachorro parceiro</p>\n    <div class="seg" id="petSeg"><button data-v="off">Sem cachorro</button><button data-v="caramelo">Caramelo</button><button data-v="robo">Robô</button><button data-v="turbo">Turbo</button></div>\n    <p class="segNote" id="petNote"></p>');

const js = fs.readFileSync(path.join(__dirname, 'v29.46-pet-ralph', 'pet.js'), 'utf8');
const i = s.lastIndexOf('</body>');
s = s.slice(0, i) + '<script>\n' + js + '</script>\n' + s.slice(i);

const m = s.match(/QZ_VERSION='([\d.]+)'/);
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='Chegou o Ralph: cachorro parceiro que segue você, late e morde zumbi. Escolha caramelo, robô ou turbo em AJUSTES'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
