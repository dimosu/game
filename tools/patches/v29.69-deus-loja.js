// v29.69: VAI FALAR COM DEUS igual às outras armas.
// - Na LOJA DA QUEBRADA ela fica apagada e com o preço vermelho enquanto o jogador não tem o dinheiro (antes ficava acesa,
//   porque o "SÓ COM R$..." marca o botão como travado e o cartão só apagava com o botão livre).
// - Desenho refeito no traço da folha de armas (loja, mão, chão e parceiro no online). Giro e calor do cano continuam.
// Só visual: preço, dano, giro, calor e sons do v29.48 não mudam.
// Uso: node tools/patches/v29.69-deus-loja.js index.html [versão-nova]
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.69';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('// ---------- sprite (v29.69)')) throw new Error('v29.69-deus-loja já aplicado');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('esperava 1 ocorrência (' + n + '): ' + a.slice(0, 70)); s = s.replace(a, () => b); };

rep('(p.cash < st.price && !st.dis ? " poor" : "")', '(p.cash < st.price && (!st.dis || st.semGrana) ? " poor" : "")');
rep('st.label = "S\\u00D3 COM R$" + max; st.dis = true; }', 'st.label = "S\\u00D3 COM R$" + max; st.dis = true; st.semGrana = 1; }');

const a = s.indexOf('  // ---------- sprite ----------\n  const W = 46, H = 15'), fim = 'muz: [45, 6], set, name: WEAP[ID].name };\n', b = s.indexOf(fim, a);
if (a < 0 || b < 0) throw new Error('sprite do v29.48 não encontrado');
s = s.slice(0, a) + fs.readFileSync(path.join(__dirname, 'v29.69-deus-loja', 'sprite.js'), 'utf8') + s.slice(b + fim.length);
rep('Sprite desenhado por código (pixel art 46x15, contorno #050403)', 'Sprite desenhado por código (pixel art 66x20, cores da folha de armas)');

const m = s.match(/QZ_VERSION='([\d.]+)'/);
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='VAI FALAR COM DEUS com desenho novo, no estilo das outras armas'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
