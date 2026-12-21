// v29.46: Ralph, o cachorro parceiro, à venda na LOJA DA QUEBRADA (aba CACHORRO). Segue você, late e morde zumbi.
// Três níveis, todos mais caros que a arma mais forte (BAZUCA R$ 6.800): caramelo R$ 7.500, robô R$ 12.000 e
// turbo R$ 20.000 (mata zumbi comum numa mordida, um a cada 2 s; no chefe tira 1,5% da vida por mordida).
// Vale só para a partida. Solo, bots e online (cada um compra o seu; posição e animação vão pela rede).
// Código em tools/patches/v29.46-pet-ralph/pet.js. Arte e sons em media/pet/ (pixel art 48x32 feita por código).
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
  snd['pet_rosna_' + k] = 'media/pet/sfx-rosnado-' + k + '.mp3';
}
rep('const POWSND = {', 'const POWSND = {' + JSON.stringify(snd).slice(1, -1) + ',');

// ciclo da partida: nasce com a partida, anda no update, é desenhado logo atrás de você e dos bots
rep('  COOP.reset(attract);\n', '  COOP.reset(attract);\n  if (typeof PET !== "undefined") PET.reset();\n');
rep('    COOP.update(dt);\n', '    COOP.update(dt);\n    if (typeof PET !== "undefined") PET.update(dt);\n');
rep('  COOP.draw(g);\n  if (S.player) drawPlayer(g, S.player);', '  if (typeof PET !== "undefined") PET.draw(g);\n  COOP.draw(g);\n  if (S.player) drawPlayer(g, S.player);');

// online: mensagem "pet" (posição/animação do Ralph de cada um), em pontos diferentes dos que a v29.45 usa
rep('      case "P": if (host()) applyPeer(from, m.d); break;\n',
  '      case "P": if (host()) applyPeer(from, m.d); break;\n      case "pet": try { if (typeof PET !== "undefined") PET.netIn(who, m.d); } catch (e) {} break;\n');
rep('    over, quit, backToLobby, guestRounds, tick, begin, drawSays, toastMenu, lobbyMsg,\n',
  '    over, quit, backToLobby, guestRounds, tick, begin, drawSays, toastMenu, lobbyMsg,\n    petSend: (d) => { if (live()) send(-1, { k: "pet", d }, true); },\n');

const js = fs.readFileSync(path.join(__dirname, 'v29.46-pet-ralph', 'pet.js'), 'utf8');
const i = s.lastIndexOf('</body>');
s = s.slice(0, i) + '<script>\n' + js + '</script>\n' + s.slice(i);

const m = s.match(/QZ_VERSION='([\d.]+)'/);
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='Chegou o Ralph: compre o cachorro parceiro na loja (aba CACHORRO). O turbo mata zumbi numa mordida'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
