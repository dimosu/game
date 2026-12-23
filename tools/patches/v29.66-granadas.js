// v29.66: as cinco granadas do dono no lugar da GRANADA e do MOLOTOV antigos, com skins no ARMÁRIO e sincronizadas no online.
// Módulo GRAN em v29.66-granadas/granadas.js; atlas e SQL saem de tools/granadas/gerar.py.
// Uso: node tools/patches/v29.66-granadas.js index.html [versão-nova]   (roda depois do v29.65-adega.js)
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.66', DIR = path.join(__dirname, 'v29.66-granadas');
let s = fs.readFileSync(F, 'utf8');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('esperava 1 ocorrência (' + n + '): ' + a.slice(0, 90)); s = s.replace(a, () => b); };
// troca do começo de a até antes de z
const bloco = (a, z, b) => { const i = s.indexOf(a), f = s.indexOf(z, i); if (i < 0 || f < 0 || s.indexOf(a, i + 1) >= 0) throw new Error('bloco mudou: ' + a.slice(0, 80)); s = s.slice(0, i) + b + s.slice(f); };

// ---------- tira a arte antiga ----------
bloco(', "frag": { "grip": [5, 8]', ' };\nconst VESTS', '');
bloco('  molotov: ascii(["...yo..."', '  vest: ascii(', '');
rep('  ICONS.frag = GUNS.frag.img;\n', '');
rep('    try { if (GUNS.frag) ICONS.frag = GUNS.frag.img; } catch (e) {}\n', '');

// ---------- números ----------
bloco('  frag: { name: "GRANADA", price: 600', '};\nconst GEAR', `  // seg = queima por tantos segundos (dmg a cada meio segundo). pavio = explode depois de tantos segundos. kids/kdmg/kr = bombinhas
  frag: { name: "ABACAXI", price: 600, max: 3, dmg: 520, radius: 82, pavio: 1.6, icon: "frag", desc: "granada clássica: explode 1,6s depois de jogar" },
  molotov: { name: "MOLOTOV", price: 500, max: 2, dmg: 60, radius: 34, seg: 6, icon: "molotov", desc: "quebra no chão e pega fogo por 6s" },
  quica: { name: "QUICANTE", price: 800, max: 3, dmg: 460, radius: 66, pavio: 3.2, icon: "quica", desc: "quica no chão e na parede e explode quando encosta num zumbi" },
  termica: { name: "TÉRMICA", price: 1500, max: 2, dmg: 150, radius: 30, seg: 7, icon: "termica", desc: "gruda no zumbi ou no chão e queima muito forte num ponto só por 7s" },
  cacho: { name: "CACHO", price: 1800, max: 2, dmg: 320, radius: 60, pavio: 1.4, kids: 6, kdmg: 170, kr: 44, icon: "cacho", desc: "explode e solta 6 bombinhas que estouram em volta" }
`);
rep('nades: { frag: 0, molotov: 0 },', 'nades: { frag: 0, molotov: 0, quica: 0, termica: 0, cacho: 0 },');

// ---------- jogar, física e desenho ----------
bloco('function throwNade() {', 'function groundBelow(x, y) {', 'function throwNade() { GRAN.joga(); }\n');
bloco('  for (const q of S.nades) {\n    q.t += dt;', '  for (const f2 of S.fires) {\n    f2.t -= dt;', '  GRAN.update(dt);\n');
// fogo do parceiro (fx) só aparece: o dano é de quem jogou
rep('    if (f2.tick <= 0) {\n      f2.tick = 0.5;', '    if (f2.tick <= 0 && !f2.fx) {\n      f2.tick = 0.5;');
bloco('  for (const q of S.nades) {\n    const im = ICONS[', '  for (const f2 of S.fires) {\n    if (!f2.c) continue;', '  GRAN.draw(c);\n');

// ---------- HUD, loja, ajuda ----------
bloco('    const nk = p.nadeSel + ":" + p.nades.frag', '    const ak = Math.ceil(p.armor);', '    GRAN.hud(L);\n');
bloco('  const o = p.nadeSel === "frag" ? "molotov" : "frag";', '};\n$("pauseBtn").onclick', '  GRAN.prox();\n');
rep('h = bar("DANO", it.id === "frag" ? 1 : 0.35, it.id === "frag" ? it.dmg : it.dmg + "/s") + bar("RAIO", it.radius / 82, it.radius) +', 'const G_ = GRAN.barras(it);\n      h = bar("DANO", G_[0], G_[1]) + bar("RAIO", G_[2], G_[3]) +');
rep('rows.push(row("JOGAR", "frag", `${p.nades.frag} GRAN \\xB7 ${p.nades.molotov} MOLO`));', 'rows.push(row("JOGAR", "", GRAN.IDS.filter((k) => p.nades[k]).map((k) => `<canvas data-i="mini_${k}"></canvas>${p.nades[k]}`).join(" ") || "nada"));');
rep('joga a granada ou o molotov que voc\\xEA tem (o n\\xFAmero mostra quantas).', 'joga a granada escolhida (o n\\xFAmero mostra quantas).');
rep('quantas granadas (G) e molotovs (M). Toque pra alternar.', 'as granadas que voc\\xEA tem e quantas. Toque pra trocar (H no teclado, segurar L1 no controle).');
// controle: toque no L1 joga, segurar troca
rep('    if (down(B.L1)) i.nade = true;\n', `    if (b(B.L1)) { i.l1T = (i.l1T || 0) + dt; if (i.l1T >= 0.35 && !i.l1C) { i.l1C = 1; GRAN.prox(); } }
    else { if (i.l1T > 0 && !i.l1C) i.nade = true; i.l1T = 0; i.l1C = 0; }
`);
rep("[R_('L1'), 'GRANADA'],", "[R_('L1'), 'GRANADA (SEGURA = TROCA)'],");
rep("set('L1', pl.nadeSel === 'molotov' ? 'MOLOTOV' : 'GRANADA', nn,", "set('L1', (NADES[pl.nadeSel] || NADES.frag).name, nn,");

// ---------- online ----------
rep('      case "mz": try {', '      case "gr": try { GRAN.rede(m.d, who); } catch (e) { console.warn("granada online", e); } break;\n      case "mz": try {');
rep('    wskSend: (d) =>', '    grSend: (d) => { if (live()) send(-1, { k: "gr", d }); },\n    wskSend: (d) =>');

// ---------- ARMÁRIO: aba GRANADAS ----------
rep('b.append(c, h("b", "", (WEAP[a] || {}).name || a));', 'b.append(c, h("b", "", ARM.nome ? ARM.nome(a) : (WEAP[a] || {}).name || a));');
rep('R.querySelector(".arName b").textContent = (WEAP[a] || {}).name || a;', 'R.querySelector(".arName b").textContent = ARM.nome ? ARM.nome(a) : (WEAP[a] || {}).name || a;');
rep('<span>LOJA <b>R$" + W.price.toLocaleString("pt-BR") + "</b></span>" : "";', '<span>LOJA <b>R$" + W.price.toLocaleString("pt-BR") + "</b></span>" : ARM.infoGran ? ARM.infoGran(a) : "";');
rep('    R.querySelector(".arCoins b").textContent = (SAVE.d.coins | 0)', '    R.classList.toggle("gran", ui.cls === "granadas");\n    if (ui.cls === "granadas" && ui.kits === 2) ui.kits = 0;\n    R.querySelector(".arCoins b").textContent = (SAVE.d.coins | 0)');

// ---------- módulo ----------
const atlas = fs.readFileSync(path.join(DIR, 'atlas.json'), 'utf8').replace(/</g, '\\u003c');
const png = 'data:image/png;base64,' + fs.readFileSync(path.join(DIR, 'atlas.png')).toString('base64');
const js = fs.readFileSync(path.join(DIR, 'granadas.js'), 'utf8').replace('/*ATLAS*/null', () => atlas).replace('/*PNG*/""', () => JSON.stringify(png));
const fim = s.lastIndexOf('</script>');
s = s.slice(0, fim) + '</script>\n<script>\n' + js + s.slice(fim);
const css = s.lastIndexOf('</style>', s.indexOf('</head>'));
s = s.slice(0, css) + fs.readFileSync(path.join(DIR, 'granadas.css'), 'utf8') + s.slice(css);

const m = s.match(/QZ_VERSION='([\d.]+)'/);
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='Cinco granadas novas, com skins no ARMÁRIO'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
