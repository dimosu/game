// v29.87: convidado não entra mais na campanha online sem o modo história.
// Quando o convidado descobre pela atualização da sala que a partida começou, antes da mensagem "go",
// o goMatch vem sem hm/hd. Agora vale a última escolha que o anfitrião mandou na sala (mensagem "hi" m).
// Uso: node tools/patches/v29.87-historia-sala.js index.html [versão-nova]   (roda depois do v29.86-mesa-solta.js)
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.87';
let s = fs.readFileSync(F, 'utf8');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('esperava 1 ocorrência (' + n + '): ' + a.slice(0, 200)); s = s.replace(a, () => b); };

rep(`  function sala(d) {
    netRun = d && (d.hm === "camp" || d.hm === "inf") ? { modo: d.hm, dif: DIF[d.hd] ? d.hd : "normal" } : null;`,
`  function sala(d) {
    netRun = d && (d.hm === "camp" || d.hm === "inf") ? { modo: d.hm, dif: DIF[d.hd] ? d.hd : "normal" } : null;
    // convidado que soube da partida pela sala, antes do "go": vale o que o anfitrião mostrou na sala
    if (!netRun && d && !d.hm && !ONL.isHost() && salaRec && salaRec.modo && CAP[d.map]) netRun = { modo: salaRec.modo, dif: salaRec.dif || "normal" };`);

const m = s.match(/QZ_VERSION='([\d.]+)'/);
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='No online o convidado sempre entra no modo história que o anfitrião escolheu'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
