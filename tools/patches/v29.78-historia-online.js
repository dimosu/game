// v29.78: MODO HISTÓRIA NO ONLINE. O anfitrião escolhe CAMPANHA ou INFINITO (e a dificuldade) na sala; na partida ele manda o estado
// do capítulo (peças, gerador, técnico, rádio) e os convidados mostram. Convidado também pega peça, liga o gerador e instala a placa.
// Quadrinho do capítulo 1 e cena do Instituto Butantan nos dois aparelhos. Infinito sem o limite da onda 20 também no online.
// Troca o módulo HIST da v29.72 pelo de tools/patches/v29.78-historia-online/hist.js. Mensagem nova na rede: "hi".
// Uso: node tools/patches/v29.78-historia-online.js index.html [versão-nova]   (roda depois do v29.72-historia.js)
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.78', DIR = path.join(__dirname, 'v29.78-historia-online');
let s = fs.readFileSync(F, 'utf8');
if (s.includes('HIST.rede(m.d, who)')) throw new Error('v29.78 já aplicado');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('esperava 1 ocorrência (' + n + '): ' + a.slice(0, 200)); s = s.replace(a, () => b); };

// módulo novo no lugar do da v29.72
rep(fs.readFileSync(path.join(__dirname, 'v29.72-historia', 'hist.js'), 'utf8'), fs.readFileSync(path.join(DIR, 'hist.js'), 'utf8')
  .replace('__PLACA__', () => 'data:image/png;base64,' + fs.readFileSync(path.join(DIR, 'placa.png')).toString('base64')));
// criador de mapas: as peças da aba HISTÓRIA só marcam lugar; na partida não entram no cenário pintado (o capítulo desenha o dele)
rep('    if (!tela) j = Object.assign({}, j, { salas: j.salas.map(assentada) });', '    if (!tela) j = Object.assign({}, j, { salas: j.salas.map(assentada).map((s) => Object.assign({}, s, { itens: s.itens.filter((o) => !(o.k === "obj" && O[o.t] && O[o.t].marca)) })) });');
rep('</head>', '<style>\n' + fs.readFileSync(path.join(DIR, 'online.css'), 'utf8') + '</style>\n</head>');
// dificuldade também na campanha (antes só no infinito)
rep('  if (window.HIST && HIST.modo() === "inf") { z.hp *= HIST.dif("hp");', '  if (window.HIST && HIST.modo()) { z.hp *= HIST.dif("hp");');

// sala: linha do MODO embaixo da escolha de fase
rep('<div class="lbRow"><span class="mzK">FASE</span><div id="lbMaps" class="lbChips"></div></div></div>', '<div class="lbRow"><span class="mzK">FASE</span><div id="lbMaps" class="lbChips"></div></div></div>\n        <div id="hiSala" class="hidden"></div>');
rep('    if (!L) { $("lbSlots").innerHTML = \'<p class="lbWait">Abrindo a sala...</p>\'; return; }\n    paintMap();', '    if (!L) { $("lbSlots").innerHTML = \'<p class="lbWait">Abrindo a sala...</p>\'; return; }\n    paintMap();\n    try { if (window.HIST) HIST.salaPinta(L, isHost()); } catch (e) {}');

// rede: mensagem "hi" e o que vai junto no "go"
rep('      case "mz": try { MAPA.VIDA.rede(m.d, who); } catch (e) { console.warn("mapa online", e); } break;', '      case "mz": try { MAPA.VIDA.rede(m.d, who); } catch (e) { console.warn("mapa online", e); } break;\n      case "hi": try { if (window.HIST) HIST.rede(m.d, who); } catch (e) { console.warn("historia online", e); } break;');
rep('      const d = { seed, map: st.L.map, camp: st.L.camp, gen };', '      const d = { seed, map: st.L.map, camp: st.L.camp, gen };\n      try { if (window.HIST) Object.assign(d, HIST.go(st.L.map)); } catch (e) {}');
// "go": guarda a escolha e, no capítulo 1, passa o quadrinho antes da contagem
rep('    S.mi = mi;\n    countdown(() => {', '    S.mi = mi;\n    try { if (window.HIST) HIST.sala(d); } catch (e) {}\n    const vai = () => countdown(() => {');
rep('      roulette();\n    });\n  }\n  function countdown(done) {', '      roulette();\n    });\n    if (!(window.HIST && HIST.antesOn(d, vai))) vai();\n  }\n  function countdown(done) {');
rep('    wskSend: (d) => { if (live()) send(-1, { k: "wsk", d }); },', '    wskSend: (d) => { if (live()) send(-1, { k: "wsk", d }); },\n    hiSend: (d, solta) => { if (st.id) send(-1, { k: "hi", d }, solta); },');

const m = s.match(/QZ_VERSION='([\d.]+)'/);
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='Modo história no online, dificuldade na campanha e rádio novo nas falas'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
