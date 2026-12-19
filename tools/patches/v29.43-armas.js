// v29.43: remake visual das armas (fábrica Ink, tools/ink/armas.py -> media/armas/) + ARMÁRIO de skins no menu.
// O código fica em tools/patches/v29.43-armas/{armas.css,armas.js}; este script só cola os dois no index.html.
// Uso: node tools/patches/v29.43-armas.js index.html [versão-nova]
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.43';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('/* ==== ARMAS v29.43')) throw new Error('v29.43-armas já aplicado');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('esperava 1 ocorrência (' + n + '): ' + a.slice(0, 60)); s = s.replace(a, b); };
// ---- armas novas da folha do dono (19/12): entram na tabela WEAP perto das parecidas, então a loja já lista na ordem ----
const W = (id, o) => '  ' + id + ': ' + JSON.stringify(o).replace(/"(\w+)":/g, '$1: ') + ',\n';
const NOVAS = {
  pistol: ['quadrada', { name: 'QUADRADA', slot: 'sec', cat: 'secondary', price: 350, dmg: 44, rate: 0.2, mag: 15, res: 90, rel: 1.3, spread: 0.025, kind: 'pistol', pellets: 1, pierce: 0, shake: 1 }],
  glock: ['uspb', { name: 'USP', slot: 'sec', cat: 'secondary', price: 600, dmg: 58, rate: 0.2, mag: 12, res: 96, rel: 1.3, spread: 0.02, kind: 'pistol', pellets: 1, pierce: 0, shake: 1 }],
  smg: ['skorpion', { name: 'SKORPION', slot: 'pri', cat: 'primary', price: 900, dmg: 22, rate: 0.06, mag: 20, res: 200, rel: 1.6, spread: 0.09, kind: 'smg', pellets: 1, pierce: 0, shake: 1 }],
  uzi: ['mp5', { name: 'MP5', slot: 'pri', cat: 'primary', price: 1500, dmg: 30, rate: 0.075, mag: 30, res: 240, rel: 1.9, spread: 0.045, kind: 'smg', pellets: 1, pierce: 0, shake: 1 }],
  shotgun: ['serrada', { name: 'SHOTGUN CANO SERRADO', slot: 'pri', cat: 'primary', price: 950, dmg: 46, rate: 0.5, mag: 2, res: 36, rel: 1.9, spread: 0.24, kind: 'shotgun', pellets: 10, pierce: 0, shake: 5, range: 190 }],
  spas: ['pump', { name: 'SHOTGUN', slot: 'pri', cat: 'primary', price: 1300, dmg: 40, rate: 0.85, mag: 6, res: 42, rel: 2.4, spread: 0.14, kind: 'shotgun', pellets: 8, pierce: 0, shake: 4, range: 280 }],
  p90: ['tatica', { name: 'SHOTGUN T\u00c1TICA', slot: 'pri', cat: 'primary', price: 2100, dmg: 32, rate: 0.42, mag: 8, res: 64, rel: 2.5, spread: 0.13, kind: 'shotgun', pellets: 8, pierce: 0, shake: 4, range: 290 }],
  rifle: ['g36', { name: 'G36', slot: 'pri', cat: 'primary', price: 3000, dmg: 54, rate: 0.095, mag: 30, res: 270, rel: 2.1, spread: 0.02, kind: 'rifle', pellets: 1, pierce: 1, shake: 2 }],
  rocket: ['bazuca', { name: 'BAZUCA', slot: 'pri', cat: 'special', price: 6800, dmg: 900, rate: 1.2, mag: 1, res: 10, rel: 1.9, spread: 0.01, kind: 'rocket', pellets: 1, proj: 'rocket', shake: 7, splash: 1 }]
};
{
  const i0 = s.indexOf('const WEAP = {'), i1 = s.indexOf('\n};', i0);
  let t = s.slice(i0, i1);
  for (const k in NOVAS) {
    const re = new RegExp('\\n  ' + k + ': \\{[^\\n]*\\n');
    const m = t.match(re);
    if (!m) throw new Error('WEAP ' + k);
    t = t.replace(m[0], m[0] + W(NOVAS[k][0], NOVAS[k][1]));
  }
  t = t.replace('name: "AK-47"', 'name: "AK-74"');
  if (!t.includes('"AK-74"')) throw new Error('AK-74');
  s = s.slice(0, i0) + t + s.slice(i1);
}
// som do tiro (WSND fica dentro do áudio) e clarão da boca do cano
rep('    fiveseven: "snappy",\n', '    fiveseven: "snappy",\n    quadrada: "pistol9",\n    uspb: "pistol9",\n    skorpion: "smg",\n    mp5: "smg",\n    serrada: "shotgun",\n    pump: "shotgun",\n    tatica: "spas",\n    g36: "carbine",\n    bazuca: "rocket",\n');
rep('  fiveseven: "pistol",\n', '  fiveseven: "pistol",\n  quadrada: "pistol",\n  uspb: "pistol",\n  skorpion: "smg",\n  mp5: "smg",\n  serrada: "shotgun",\n  pump: "shotgun",\n  tatica: "shotgun",\n  g36: "rifle",\n  bazuca: "rocket",\n');
// geladeira (caixa sorteada no mapa): entram as novas mais fortes
rep('"barrett", "rocket", "ray", "deagle", "fiveseven"]', '"barrett", "rocket", "ray", "deagle", "fiveseven", "g36", "mp5", "pump", "tatica", "bazuca"]');
const D = path.join(__dirname, 'v29.43-armas');
const css = fs.readFileSync(path.join(D, 'armas.css'), 'utf8'), js = fs.readFileSync(path.join(D, 'armas.js'), 'utf8') + '\n' + fs.readFileSync(path.join(D, 'estudio-armas.js'), 'utf8');
const i0 = s.lastIndexOf('</head>');
if (i0 < 0) throw new Error('</head>');
s = s.slice(0, i0) + '<style id="armCss">\n' + css + '</style>\n' + s.slice(i0);
const i = s.lastIndexOf('</body>');
s = s.slice(0, i) + '<script>\n' + js + '</script>\n' + s.slice(i);
const m = s.match(/QZ_VERSION='([\d.]+)'/);
if (!m) throw new Error('QZ_VERSION');
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='9 armas novas, AK-74 e ARMÁRIO no menu: 6 skins pra cada arma e kits por classe'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
