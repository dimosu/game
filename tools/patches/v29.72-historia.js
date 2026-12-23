// v29.72: MODO HISTÓRIA. CAMPANHA (capítulos com antena, gerador e técnico; capítulo 1 com quadrinho e a cena do Instituto Butantan)
// e INFINITO (o jogo de sempre sem o limite da onda 20, com dificuldade escolhida). Módulo em tools/patches/v29.72-historia/ (HIST, HQ, CENA).
// Uso: node tools/patches/v29.72-historia.js index.html [versão-nova]   (roda depois do v29.68-estudio-armas.js)
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.72', DIR = path.join(__dirname, 'v29.72-historia');
let s = fs.readFileSync(F, 'utf8');
if (s.includes('var HIST = (')) throw new Error('v29.72 já aplicado');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('esperava 1 ocorrência (' + n + '): ' + a.slice(0, 200)); s = s.replace(a, () => b); };
const repTodos = (a, b, n0) => { const n = s.split(a).length - 1; if (n !== n0) throw new Error('esperava ' + n0 + ' ocorrências (' + n + '): ' + a.slice(0, 200)); s = s.split(a).join(b); };

// ---------- CSS e HTML ----------
rep('</head>', '<style>\n' + fs.readFileSync(path.join(DIR, 'hist.css'), 'utf8') + '</style>\n</head>');
rep('<div id="tutTip" class="hidden"></div>', '<div id="tutTip" class="hidden"></div>\n<div id="hiObj" class="hidden"></div><div id="hiRadio" class="hidden"></div><div id="hiHq" class="hidden"></div><div id="hiCena" class="hidden"></div>');
rep('<div class="mzDiff" id="mzDiff"></div>', '<div class="mzDiff" id="mzDiff"></div>\n      <div id="hiModo" class="hidden"></div>');

// ---------- menu: painel do mapa, quadrinho antes, selo de capítulo no cartão ----------
rep('    $("mzLore").textContent = LORE[m.id] || m.sub || "";\n    paintBots();', '    $("mzLore").textContent = LORE[m.id] || m.sub || "";\n    paintBots();\n    if (window.HIST) HIST.painel(m);');
rep('  COOP.prepare();\n  roulette();\n};', '  COOP.prepare();\n  if (window.HIST && HIST.antes(roulette)) return;\n  roulette();\n};');
rep(`(mapWon(m.id) ? '<span class="won">✔ VENCIDA</span>' : ""));`, `(mapWon(m.id) ? '<span class="won">✔ VENCIDA</span>' : "") + (window.HIST ? HIST.cardTag(m) : ""));`);

// ---------- partida: início, saída, rodadas, pausas ----------
rep('  S.mode = "play";\n  resetWorld(false);\n', '  S.mode = "play";\n  resetWorld(false);\n  try { if (window.HIST) HIST.start(); } catch (e) { console.warn("hist", e); }\n');
rep('function toMenu() {\n  ONL.quit();', 'function toMenu() {\n  try { if (window.HIST) HIST.sai(); } catch (e) {}\n  ONL.quit();');
// no modo história (campanha e infinito) chegar na onda 14 não libera mais o mapa seguinte: só vencer o capítulo
rep('  if (n2 >= CONFIG.boss.unlock && !attractMode()) unlockMap();', '  if (n2 >= CONFIG.boss.unlock && !attractMode() && !(window.HIST && HIST.modo())) unlockMap();');
rep('  UI.round(n2, S.bossLvl ? n2 >= CONFIG.boss.final ?', '  if (window.HIST) HIST.ronda(n2);\n  UI.round(n2, S.bossLvl ? n2 >= CONFIG.boss.final ?');
repTodos('    if (!(window.ARM && ARM.segura && ARM.segura())) S.buyPhase.t += dt;', '    if (!(window.ARM && ARM.segura && ARM.segura()) && !(window.HIST && HIST.segura())) S.buyPhase.t += dt;', 1);
rep('function skipPause() {\n  if (!S.buyPhase.active || S.wait) return;', 'function skipPause() {\n  if (!S.buyPhase.active || S.wait) return;\n  if (window.HIST && HIST.segura() && !HIST.libera) { HIST.avisa(); return; }');
rep('  UI.pauseStart();\n  ONL.paused();\n}', '  UI.pauseStart();\n  ONL.paused();\n  if (window.HIST) HIST.pausa();\n}');
rep('    updateStall(dt);\n    if (S.fx.insta > 0) {', '    updateStall(dt);\n    if (window.HIST) HIST.update(dt);\n    if (S.fx.insta > 0) {');
// durante a cena do capítulo o mundo para
rep('function update(dt) {\n  if (DEV.on) devTick();', 'function update(dt) {\n  if (window.HIST && HIST.cena) return;\n  if (DEV.on) devTick();');

// ---------- chefes: na campanha não acabam a partida nem liberam mapa; o 2º solta a chave do gerador ----------
rep('  S.boss = null;\n  if (S.round >= B.unlock && !S.attract) unlockMap();\n  if (S.round >= B.final) gameWon(z);', '  S.boss = null;\n  if (window.HIST && HIST.chefe(z)) return;\n  if (S.round >= B.unlock && !S.attract && !(window.HIST && HIST.modo())) unlockMap();\n  if (S.round >= B.final) gameWon(z);');
rep('  S.boss = null;\n  if (S.round >= CONFIG.boss.final) gameWon(z);\n}\nfunction drawCapFx(c) {', '  S.boss = null;\n  if (window.HIST && HIST.chefe(z)) return;\n  if (S.round >= CONFIG.boss.final) gameWon(z);\n}\nfunction drawCapFx(c) {');

// ---------- zumbis: alvo gerador, técnico que foge, placa ao morrer, dificuldade do infinito ----------
rep('function zTarget(z) {\n  const L = S.players;', 'function zTarget(z) {\n  if (window.HIST && HIST.camp()) { const g = HIST.alvo(z); if (g) return g; }\n  const L = S.players;');
rep('function hurtActor(a, d, kb) {\n', 'function hurtActor(a, d, kb) {\n  if (a && a.gen) return HIST.genHit(d);\n');
{
  const i = s.indexOf('function updateZ(z, dt) {'), j = s.indexOf('  zBleedTick(z, dt);\n', i);
  if (i < 0 || j < 0 || j - i > 3000) throw new Error('updateZ mudou');
  s = s.slice(0, j) + '  zBleedTick(z, dt);\n  if (z.tec && window.HIST && HIST.tec(z, dt)) return;\n' + s.slice(j + '  zBleedTick(z, dt);\n'.length);
}
rep('function killZ(z, head, src) {\n', 'function killZ(z, head, src) {\n  if (window.HIST && z.tec) HIST.morte(z);\n');
rep('  if (v.ab === "regen") z.elite = z.elite || 2;\n  z.maxHp = z.hp;', '  if (v.ab === "regen") z.elite = z.elite || 2;\n  if (window.HIST && HIST.modo() === "inf") { z.hp *= HIST.dif("hp"); z.atk = Math.round((z.atk || 25) * HIST.dif("atk")); }\n  z.maxHp = z.hp;');
rep('  return Math.round(v * (periodCfg().zMult || 1) * COOP.mul("count"));', '  return Math.round(v * (periodCfg().zMult || 1) * COOP.mul("count") * (window.HIST ? HIST.dif("count") : 1));');

// ---------- interação: gerador e rádio ----------
rep('  return best;\n}\nfunction promptFor(it) {\n  const p = S.player;\n  if (!it) return "";', '  if (window.HIST && HIST.camp()) HIST.perto(p, cand, lvl);\n  return best;\n}\nfunction promptFor(it) {\n  const p = S.player;\n  if (!it) return "";\n  if (it.k === "hist") return HIST.prompt(it);');
rep('function actInfo(it) {\n  const p = S.player;\n  if (!it) return null;', 'function actInfo(it) {\n  const p = S.player;\n  if (!it) return null;\n  if (it.k === "hist") return HIST.info(it);');
rep('function doInteract(it, held, dt) {\n  const p = S.player;\n  if (!it) return;', 'function doInteract(it, held, dt) {\n  const p = S.player;\n  if (!it) return;\n  if (it.k === "hist") return HIST.usa(it, held, dt);');

// gerador e rádio são passos da missão: um aperto só, sem o popup de inspecionar da v29.59
rep('  const DIRETO = { item: 1, shop: 1, bar: 1, revive: 1 };', '  const DIRETO = { item: 1, shop: 1, bar: 1, revive: 1, hist: 1 };');

// ---------- desenho no mundo ----------
rep('  drawPap(g);\n  drawBox(g);\n', '  drawPap(g);\n  drawBox(g);\n  if (window.HIST) HIST.draw(g);\n');

// ---------- fim da partida: capítulo vencido conta só aqui; servidor recebe "won" falso (ele só aceita vitória na onda 20) ----------
rep('    S.mode = "over";\n    ONL.over(win);', '    S.mode = "over";\n    ONL.over(win);\n    const hiModo = window.HIST ? HIST.modo() : null;\n    try { if (window.HIST) HIST.fim(win); } catch (e) {}');
rep('won: win, heads: S.stats.head', 'won: win && hiModo !== "camp", heads: S.stats.head');

// ---------- dica do tutorial ----------
rep('Na onda 7 vem o primeiro chefe, e chegar na onda 14 libera o próximo mapa."', 'Na onda 7 vem o primeiro chefe. Na CAMPANHA, consertar o rádio vence o capítulo e libera o próximo mapa e o modo INFINITO deste."');

// ---------- módulo (depois de todos os outros, antes das fases do criador) ----------
const mod = fs.readFileSync(path.join(DIR, 'hist.js'), 'utf8');
rep('/* ==== v29.65: fases da campanha feitas no criador de mapas', '/* ==== v29.72: modo história ==== */\n' + mod + '\n/* ==== v29.65: fases da campanha feitas no criador de mapas');

const m = s.match(/QZ_VERSION='([\d.]+)'/);
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='Modo história: campanha com o rádio do Marcos e modo infinito sem limite'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
