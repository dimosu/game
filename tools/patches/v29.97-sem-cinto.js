// v29.97: o personagem não vem mais com o cinto marrom desenhado no corpo.
// O cinto só aparece quando o jogador equipa um acessório de CINTURA (cinto de utilidades, pochete, coldre).
// O item "cinto" continua em RIG_ITEMS (sem uso), só deixou de ser o padrão.
// Uso: node tools/patches/v29.97-sem-cinto.js index.html [versão-nova]   (roda depois do v29.94-armario-sala.js)
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.97';
let s = fs.readFileSync(F, 'utf8');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('esperava 1 ocorrência (' + n + '): ' + a.slice(0, 200)); s = s.replace(a, () => b); };

// visual padrão do rig
rep(`feet: "tenis", belt: "cinto", face: "oculos"`, `feet: "tenis", belt: null, face: "oculos"`);
// jogador (partida, menus, vestiário, loja, foto) e parceiros do online: tudo passa por eqItems
rep(`(o cinto padrão fica quando não há item de cintura)`, `(sem item de cintura, sem cinto: v29.97)`);
rep(`feet: null, belt: "cinto", face: null`, `feet: null, belt: null, face: null`);
// parceiros controlados pelo jogo (bots)
rep(`feet: "tenis_branco", belt: "cinto" }`, `feet: "tenis_branco" }`);
rep(`feet: "tenis_preto", belt: "cinto" }`, `feet: "tenis_preto" }`);

const m = s.match(/QZ_VERSION='([\d.]+)'/);
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='O personagem não vem mais com o cinto marrom: cinto agora só se você equipar um na CINTURA'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
