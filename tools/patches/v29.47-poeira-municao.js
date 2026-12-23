// v29.47: POEIRA MÁGICA e munição preparada na LOJA DA QUEBRADA.
// Poeira (EQUIPAMENTO, R$ 5.000, 2 min): +5% de velocidade, chute quase mata zumbi comum, recarga instantânea
// e todo tiro sai com a munição preparada que você tiver.
// Aba MUNIÇÃO: bala explosiva (só escopeta), incendiária e venenosa em 3 níveis de cadência (1 a cada 10 / 1 a cada 5 /
// intercala) e bala perfurante de sniper na mesma cadência (o tiro preparado atravessa 2/3/5 sem perder dano). Preparada tem estoque próprio e recarga
// à parte, mais cara que a munição normal.
// Código em tools/patches/v29.47-poeira-municao/municao.js. Roda depois da v29.46 (pet Ralph).
// Uso: node tools/patches/v29.47-poeira-municao.js index.html [versão-nova]
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.47';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('/* ==== POEIRA E MUNICAO v29.47')) throw new Error('v29.47 já aplicado');
if (!s.includes('/* ==== PET RALPH v29.46')) throw new Error('precisa da v29.46-pet-ralph');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('esperava 1 ocorrência (' + n + '): ' + a.slice(0, 70)); s = s.replace(a, b); };
const A = 'typeof AMMO !== "undefined"';

// poeira: +5% de velocidade
rep('(p.perks.corre ? 1.15 : 1)', '(p.perks.corre ? 1.15 : 1) * (p.poeiraT > 0 ? 1.05 : 1)');
// poeira: chute quase mata zumbi comum
rep('      hurtZ(z, K2.dmg, false, "melee", p.face, z.x - p.face * 4, z.y - z.h * 0.45);',
  '      hurtZ(z, ' + A + ' ? AMMO.kickDmg(z, K2.dmg, p) : K2.dmg, false, "melee", p.face, z.x - p.face * 4, z.y - z.h * 0.45);');
// poeira: recarga instantânea
rep('  p.relMax = p.relT;', '  if (' + A + ' && AMMO.dustOn(p)) p.relT = 0.01;\n  p.relMax = p.relT;');
// munição: conta o tiro, perfuração da sniper, efeito no acerto
rep('  SFX.shot(w2.id, pan);', '  if (' + A + ') AMMO.shot(p, W);\n  SFX.shot(w2.id, pan);');
rep('    let pierce = st.pierce, mul = 1, stop = end;', '    let pierce = ' + A + ' ? AMMO.pierce(st.pierce, W) : st.pierce, mul = 1, stop = end, hitN = 0;');
rep('      stop = t;\n', '      stop = t;\n      if (' + A + ') AMMO.hit(z, dmg, mx + dx * ht, hy);\n');
rep('      mul *= 0.6;', '      mul *= ' + A + ' ? AMMO.fall(W, ++hitN) : 0.6;');
// ciclo da partida
rep('  COOP.reset(attract);\n', '  COOP.reset(attract);\n  if (' + A + ') AMMO.reset();\n');
rep('    COOP.update(dt);\n', '    COOP.update(dt);\n    if (' + A + ') AMMO.update(dt);\n');

// HUD dos efeitos (poeira e carga de munição)
const css = '#qzBuffs{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 54px);transform:translateX(-50%);display:none;gap:10px;z-index:30;pointer-events:none;font:12px Pixelzone,monospace;letter-spacing:1px}#qzBuffs b{background:rgba(13,11,20,.78);border:1px solid #2d2a3c;padding:2px 7px;text-shadow:1px 1px 0 #000}';
const i0 = s.lastIndexOf('</head>');
s = s.slice(0, i0) + '<style id="qzBuffsCss">' + css + '</style>\n' + s.slice(i0);
const js = fs.readFileSync(path.join(__dirname, 'v29.47-poeira-municao', 'municao.js'), 'utf8');
const i = s.lastIndexOf('</body>');
s = s.slice(0, i) + '<script>\n' + js + '</script>\n' + s.slice(i);

const m = s.match(/QZ_VERSION='([\d.]+)'/);
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='Na loja: POEIRA MÁGICA e aba MUNIÇÃO com bala explosiva de escopeta, incendiária, venenosa e perfurante de sniper, em 3 níveis'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
