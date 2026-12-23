// v29.73: GLOCK redesenhada, fuzis com a madeira da AK-74 no padrão e 9 armas novas no traço da folha.
// - Fuzis: FAL, G3, IA2, GALIL e AK CURTA. Precisão: RIFLE DE CAÇA, MOSQUETÃO, PAPO AMARELO e DRAGUNOV.
// - A arte vem do atlas (tools/armas/desenhos.py -> extra/ -> gerar.py -> media/armas/); aqui entram só os números, o som, o clarão
//   e a geladeira. ARMÁRIO, acessórios, XP, mesa de upgrade e online leem o atlas e a tabela WEAP, então valem sozinhos.
// - Preço das skins no servidor: supabase/migrations/v29_73_armas_novas.sql (aplicar ANTES de publicar).
// Uso: node tools/patches/v29.73-armas-novas.js index.html [versão-nova]   (roda depois do v29.68-estudio-armas.js)
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.73';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('name: "MOSQUET\u00c3O"')) throw new Error('v29.73-armas-novas já aplicado');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('esperava 1 ocorrência (' + n + '): ' + a.slice(0, 80)); s = s.replace(a, () => b); };

// [id, vem depois de, som do tiro, clarão, parecida até o atlas chegar, números]
const fuzil = (name, price, dmg, rate, mag, res, rel, spread, pierce, shake) => ({ name, slot: 'pri', cat: 'primary', price, dmg, rate, mag, res, rel, spread, kind: 'rifle', pellets: 1, pierce, shake });
const rifle = (name, price, dmg, rate, mag, res, rel, spread, pierce, shake, mais) => Object.assign(fuzil(name, price, dmg, rate, mag, res, rel, spread, pierce, shake), { kind: 'sniper' }, mais);
const NOVAS = [
  ['akcurta', 'tatica', 'rifle', 'rifle', 'rifle', fuzil('AK CURTA', 2200, 44, 0.09, 30, 240, 2, 0.065, 1, 2)],
  ['ia2', 'rifle', 'carbine', 'rifle', 'm4', fuzil('IA2', 2850, 55, 0.1, 30, 270, 2, 0.026, 1, 2)],
  ['galil', 'm4', 'rifle', 'rifle', 'rifle', fuzil('GALIL', 3200, 56, 0.1, 35, 280, 2.5, 0.032, 1, 2)],
  ['fal', 'aug', 'battle', 'rifle', 'scar', fuzil('FAL', 3400, 92, 0.16, 20, 180, 2.3, 0.024, 2, 3)],
  ['g3', 'fal', 'battle', 'rifle', 'scar', fuzil('G3', 3500, 80, 0.137, 20, 200, 2.4, 0.034, 2, 3)],
  ['caca', 'scar', 'sniper', 'sniper', 'awp', rifle('RIFLE DE CA\u00c7A', 2000, 260, 1, 5, 40, 2.6, 0.006, 2, 4)],
  ['mosquetao', 'caca', 'sniper', 'sniper', 'awp', rifle('MOSQUET\u00c3O', 2600, 360, 1.1, 5, 45, 2.5, 0.004, 3, 4)],
  ['papo', 'mosquetao', 'heavy', 'sniper', 'awp', rifle('PAPO AMARELO', 3000, 180, 0.55, 12, 84, 3, 0.01, 2, 3)],
  ['dragunov', 'papo', 'battle', 'sniper', 'awp', rifle('DRAGUNOV', 4300, 230, 0.42, 10, 70, 2.8, 0.005, 3, 4, { semi: 1 })]
];
for (const [id, depois, , , , W] of NOVAS) {
  const i0 = s.indexOf('const WEAP = {'), i1 = s.indexOf('\n};', i0), m = s.slice(i0, i1).match(new RegExp('\\n  ' + depois + ': \\{[^\\n]*\\n'));
  if (!m) throw new Error('WEAP ' + depois);
  const linha = '  ' + id + ': ' + JSON.stringify(W).replace(/"(\w+)":/g, '$1: ').replace(/,(?=\w)/g, ', ').replace('{', '{ ').replace(/\}$/, ' }') + ',\n';
  const p = i0 + m.index + m[0].length;
  s = s.slice(0, p) + linha + s.slice(p);
}
rep('    g36: "carbine",\n', '    g36: "carbine",\n' + NOVAS.map((n) => `    ${n[0]}: "${n[2]}",\n`).join(''));
rep('  g36: "rifle",\n', '  g36: "rifle",\n' + NOVAS.map((n) => `  ${n[0]}: "${n[3]}",\n`).join(''));
rep('g36: "m4", bazuca: "rocket" };', 'g36: "m4", bazuca: "rocket", ' + NOVAS.map((n) => `${n[0]}: "${n[4]}"`).join(', ') + ' };');
// semiautomática não puxa ferrolho a cada tiro
rep('if (W.kind === "sniper") p.boltT = 0.55;', 'if (W.kind === "sniper" && !W.semi) p.boltT = 0.55;');
rep('    if (B.splash) W.splash = B.splash;', '    if (B.splash) W.splash = B.splash;\n    if (B.semi) W.semi = B.semi;');
// geladeira: as mais fortes
rep('"g36", "mp5", "pump", "tatica", "bazuca", "rojao", "rojao"]', '"g36", "mp5", "pump", "tatica", "bazuca", "rojao", "rojao", "fal", "g3", "ia2", "galil", "mosquetao", "papo", "dragunov"]');

const m = s.match(/QZ_VERSION='([\d.]+)'/);
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='9 armas novas: FAL, G3, IA2, GALIL, AK CURTA e 4 rifles de precis\u00e3o. GLOCK com desenho novo'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
