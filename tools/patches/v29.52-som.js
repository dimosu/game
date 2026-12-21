// v29.52: imersão sonora. Banco de efeitos novo (media/sfx/), passos por chão, passos de zumbi, eco de sala/rua,
// ambiente, perks com assinatura própria, dano por tipo de zumbi, zumbido de explosão. Músicas não mudam.
// Código em tools/patches/v29.52-som/som.js. Lista dos sons: tools/som/sons.json (tools/som/sons.py).
// Uso: node tools/patches/v29.52-som.js index.html [versão-nova]
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.52';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('/* ==== SOM v29.52')) throw new Error('v29.52 já aplicado');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('esperava 1 ocorrência (' + n + '): ' + a.slice(0, 70)); s = s.replace(a, b); };
// SFX: expõe contexto, barramentos, perfil de tiro da arma e o "abaixa a música"
rep('    toggle(v) {\n      enabled = v;\n    },',
  '    toggle(v) {\n      enabled = v;\n    },\n' +
  '    // v29.52: o módulo SOM usa o mesmo contexto e os mesmos barramentos (volumes de efeitos/vozes valem para ele)\n' +
  '    get ctx() {\n      return ac;\n    },\n' +
  '    get buses() {\n      return { fx: fxG, z: zG, master };\n    },\n' +
  '    prof(id) {\n      const k = WSND[id] || "pistol9";\n      return PROF[k] || k === "rocket" || k === "ray" ? k : "pistol9";\n    },\n' +
  '    // abaixa a música para v (0..1) e volta em sec segundos (estouro de explosão)\n' +
  '    duck(v, sec) {\n      MUS.duck = Math.min(MUS.duck || 1, v);\n      MUS.apply();\n      clearTimeout(MUS.duckT);\n      MUS.duckT = setTimeout(() => {\n        MUS.duck = 1;\n        MUS.apply();\n      }, (sec || 1.5) * 1e3);\n    },');
rep('      return T.base * mv * MIX.g * (tr && typeof S !== "undefined" && S.mode === "pause" ? 0.5 : 1);',
  '      return T.base * mv * MIX.g * (tr && typeof S !== "undefined" && S.mode === "pause" ? 0.5 : 1) * (tr ? this.duck || 1 : 1);');
// perk comprado: toca a assinatura do perk; arma pega do chão tem som próprio
rep('      addPerk(it.pk.id);\n      SFX.perk();', '      addPerk(it.pk.id);\n      SFX.perk(it.pk.id);');
rep('  if (S.stats) S.stats.picked++;\n  SFX.perk();', '  if (S.stats) S.stats.picked++;\n  SFX.perk("arma");');
// zumbi arrancando tábua: madeira rachando + socos na barricada
rep('          SFX.plank((b.x - S.cam.x) / VW * 2 - 1);', '          SFX.tabua ? SFX.tabua((b.x - S.cam.x) / VW * 2 - 1) : SFX.plank((b.x - S.cam.x) / VW * 2 - 1);');
// todo zumbi geme quando leva tiro (antes só a bruta e o brutão)
rep('    SFX.zs(zSnd(z), "dano", clamp((z.x - S.cam.x) / VW * 2 - 1, -1, 1), Math.max(0.5, zNear(z)));\n  }',
  '    SFX.zs(zSnd(z), "dano", clamp((z.x - S.cam.x) / VW * 2 - 1, -1, 1), Math.max(0.5, zNear(z)));\n' +
  '  } else if (z.hp > 0 && SFX.zdano && S.t - (z.danoT || -9) > 0.9 && Math.random() < 0.55) {\n' +
  '    z.danoT = S.t;\n' +
  '    SFX.zdano(zSnd(z), clamp((z.x - S.cam.x) / VW * 2 - 1, -1, 1), Math.max(0.3, zNear(z)));\n  }');
const js = fs.readFileSync(path.join(__dirname, 'v29.52-som', 'som.js'), 'utf8');
const i = s.lastIndexOf('</body>');
s = s.slice(0, i) + '<script>\n' + js + '</script>\n' + s.slice(i);
const m = s.match(/QZ_VERSION='([\d.]+)'/);
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='Som novo: passos por chão, zumbis com passos e gemidos próprios, armas, perks, eco de sala e rua e ambiente'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
