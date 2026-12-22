// v29.53: criador de mapas (protótipo). Monta um mapa do zero com tudo que o jogo já tem, testa jogando, exporta em .json e
// joga na sala online. Código em tools/patches/v29.53-mapas/ (nucleo.js: formato, conferência, partida; editor.js: tela).
// Uso: node tools/patches/v29.53-mapas.js index.html [versão-nova]
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.53', DIR = path.join(__dirname, 'v29.53-mapas');
let s = fs.readFileSync(F, 'utf8');
if (s.includes('/* ==== MAPA v29.53')) throw new Error('v29.53 já aplicado');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('esperava 1 ocorrência (' + n + '): ' + a.slice(0, 70)); s = s.replace(a, () => b); };

// ---------- partida do criador não grava nada na conta ----------
rep('const SAVE = (() => {', '// v29.53: partida num mapa do criador (teste ou online) não grava save nem conta no servidor\nvar MAPA_ON = 0;\nconst SAVE = (() => {');
rep('    save() {\n      if (DEV.on) return;', '    save() {\n      if (DEV.on || MAPA_ON) return;');
rep('      if (!ref || DEV.on) return;', '      if (!ref || DEV.on || MAPA_ON) return;');
rep('      if (DEV.on || !ses || !st.profile) return;\n      rpc("start_run"', '      if (DEV.on || MAPA_ON || !ses || !st.profile) return;\n      rpc("start_run"');
rep('  resetWorld(true);\n  UI.show("title");\n}', '  resetWorld(true);\n  UI.show("title");\n  try {\n    MAPA.saiu();\n  } catch (e) {\n    console.warn("mapa", e);\n  }\n}');

// ---------- mapa do criador dentro do jogo ----------
// geladeira com lugar marcado não é sorteada
rep('  if (m.zoned) {\n    const rooms = m.rooms.map', '  if (m.boxFixo) S.boxRoom = m.boxSala;\n  else if (m.zoned) {\n    const rooms = m.rooms.map');
// a loja da quebrada para nos lugares que o autor marcou (primeiro os cômodos já abertos)
rep('  for (let i = pool.length - 1; i > 0; i--) {\n    const j = R.i(0, i);\n    [pool[i], pool[j]] = [pool[j], pool[i]];\n  }\n  const all =',
  '  if (m.criador && m.lojaSalas.length) {\n    const L = m.lojaSalas.filter((i) => !S.stall || i !== S.stall.room), ab = L.filter((i) => !m.rooms[i].req || S.opened[m.rooms[i].req]);\n    if (ab.length) pool = ab;\n    else if (L.length) pool = L;\n  }\n' +
  '  for (let i = pool.length - 1; i > 0; i--) {\n    const j = R.i(0, i);\n    [pool[i], pool[j]] = [pool[j], pool[i]];\n  }\n  const all =');
rep('      const pref = m.rooms[ri].stall != null ? xs.filter((x) => Math.abs(x - m.rooms[ri].x0 - m.rooms[ri].stall) < 40) : [];',
  '      const pref = m.rooms[ri].stall != null ? xs.filter((x) => Math.abs(x - (m.criador ? 0 : m.rooms[ri].x0) - m.rooms[ri].stall) < (m.criador ? 9 : 40)) : [];');
// fundo e enfeites de um cômodo pronto continuam os do mapa de onde ele veio
rep('  const n = r.T && r.T.name || r.t || "";\n  return ROOM_BD', '  if (r.T && r.T.bd) return r.T.bd;\n  const n = r.T && r.T.name || r.t || "";\n  return ROOM_BD');
rep('    const n = r.T && r.T.name;\n    return T[m.id + ":" + n] || (m.id === "adega" ? T[n] : null);',
  '    const n = r.T && (r.T.nomeBase != null ? r.T.nomeBase : r.T.name), de = r.T && r.T.mapaBase || m.id;\n    return T[de + ":" + n] || (de === "adega" ? T[n] : null);');
// chão em profundidade do cômodo do zero: usa a cor que o autor escolheu (a mediana do calçadão preto e branco dava verde)
rep('    const pick = makePick(mapPalette(d, W, VH));', '    const pisoC = m.rooms.filter((r) => r.T && r.T.piso).flatMap((r) => [0.35, 0.5, 0.7, 0.85, 1, 1.2].map((k) => hx(r.T.piso).map((v) => Math.min(255, Math.round(v * 255 * k)))));\n    const pick = makePick(mapPalette(d, W, VH).concat(pisoC));');
rep('      return { r, c: median(px), out:', '      return { r, c: r.T && r.T.piso ? hx(r.T.piso) : median(px), out:');
rep('  $("pfMaps").innerHTML = MAPS.map((m, i) => `', '  $("pfMaps").innerHTML = MAPS.map((m, i) => m.criador ? "" : `');

// ---------- sala online: o anfitrião escolhe um mapa dele e manda para todo mundo ----------
rep('      case "rdy": pollSoon(); break;\n', '      case "rdy": pollSoon(); break;\n' +
  '      case "map": if (!isHost() && m.src == null && from === 0) cmRecebe(m.d); break;\n' +
  '      case "mapq": if (isHost() && st.cm) send(from, { k: "map", d: st.cm }); break;\n');
rep('  // ================================================================ sala\n  function pollSoon()',
  '  // ================================================================ mapa do criador (v29.53)\n' +
  '  // o servidor só guarda o nome "cm_<resumo do conteúdo>"; o mapa em si vai do anfitrião para os outros pela conexão da sala\n' +
  '  const cmE = (id) => /^cm_/.test(id || "");\n' +
  '  const cmTem = (id) => !!st.cm && st.cmId === id;\n' +
  '  function cmRecebe(d) {\n    try { st.cm = MAPA.limpa(d); st.cmId = MAPA.idSala(st.cm); st.bgFor = ""; paint(); } catch (e) { console.warn("mapa online", e); }\n  }\n' +
  '  function cmPede() {\n    if (isHost() || now() < (st.cmT || 0)) return;\n    st.cmT = now() + 1200;\n    send(0, { k: "mapq" });\n  }\n' +
  '  function setCM(j) {\n    if (!isHost() || !st.id) return;\n    const l = MAPA.limpa(j);\n    st.cm = l; st.cmId = MAPA.idSala(l); st.bgFor = "";\n' +
  '    NET.rpc("lobby_update", { p_lobby: st.id, p_map: st.cmId, p_camp: 9 }).then(() => { send(-1, { k: "map", d: l }); send(-1, { k: "rdy" }); refresh(); }, (e) => lobbyMsg(err(e)));\n  }\n' +
  '  // ================================================================ sala\n  function pollSoon()');
rep('    st.L = null; st.id = null; st.me = -1; st.open = false; st.match = 0; st.role = null;\n  }',
  '    st.L = null; st.id = null; st.me = -1; st.open = false; st.match = 0; st.role = null;\n    st.cm = null; st.cmId = "";\n    if (S.mode === "menu") try { MAPA.saiu(); } catch (e) {}\n  }');
rep('    if (!d || (st.started[st.id] || 0) >= d.gen) return;\n    st.started[st.id] = d.gen;\n    const mi = MAPS.findIndex((m) => m.id === d.map);\n    if (mi < 0) return toastMenu("Esse mapa não existe nesta versão do jogo. Atualiza o jogo.");',
  '    if (!d || (st.started[st.id] || 0) >= d.gen) return;\n' +
  '    // mapa do criador que ainda não chegou: pede ao anfitrião e tenta de novo por até 12 s\n' +
  '    if (cmE(d.map) && !cmTem(d.map)) {\n      if (st.cmEsp === d.gen && !d.vez) return;\n      st.cmEsp = d.gen;\n      cmPede();\n      const vez = (d.vez || 0) + 1, id = st.id;\n      if (vez > 40) { st.started[st.id] = d.gen; return toastMenu("O mapa do anfitrião não chegou. Tenta entrar de novo na sala."); }\n      setTimeout(() => { if (st.id === id) goMatch(Object.assign({}, d, { vez })); }, 300);\n      return;\n    }\n' +
  '    st.started[st.id] = d.gen;\n    const mi = cmE(d.map) ? MAPA.online(st.cm) : MAPS.findIndex((m) => m.id === d.map);\n    if (mi < 0) return toastMenu(cmE(d.map) ? "Esse mapa do criador tem erro e não abre." : "Esse mapa não existe nesta versão do jogo. Atualiza o jogo.");');
rep('    curCamp = d.camp | 0;\n    S.mi = mi;', '    curCamp = cmE(d.map) ? 0 : d.camp | 0;\n    S.mi = mi;');
rep('    const mi = MAPS.findIndex((m) => m.id === L.map), m = MAPS[mi];\n    if (!m) return;\n    if (st.bgFor !== L.map) {',
  '    const cm = cmE(L.map);\n    if (cm && !cmTem(L.map)) {\n      cmPede();\n      $("lbCamp").textContent = "MAPA DO CRIADOR";\n      $("lbMap").textContent = "BAIXANDO...";\n      $("lbLore").textContent = "O mapa está vindo do anfitrião.";\n      return;\n    }\n' +
  '    let mi = -1;\n    if (!cm) mi = MAPS.findIndex((m) => m.id === L.map);\n    else if (S.mode === "menu") try { mi = MAPA.previa(st.cm); } catch (e) {}\n    const m = MAPS[mi];\n    if (!m) return;\n    if (st.bgFor !== L.map) {');
rep('    $("lbCamp").textContent = C.name;\n    $("lbMap").textContent = m.name;', '    $("lbCamp").textContent = cm ? "MAPA DO CRIADOR" : C.name;\n    $("lbMap").textContent = m.name;');
rep('    $("lbLore").textContent = (COOP.LORE && COOP.LORE[m.id]) || m.sub || "";', '    $("lbLore").textContent = cm ? (m.sub ? m.sub + " · " : "") + "Não dá moeda, XP nem recorde." : (COOP.LORE && COOP.LORE[m.id]) || m.sub || "";');
rep('      b.onclick = () => setMap(i, L.camp);\n      mb.append(b);\n    });\n    curCamp = c0;',
  '      b.onclick = () => setMap(i, cmE(L.map) ? 0 : L.camp);\n      mb.append(b);\n    });\n    curCamp = c0;\n    try { MAPA.chips(mb, cmE(L.map) ? st.cm : null, setCM); } catch (e) {}');
rep('answer, setReady, setMap, start,', 'answer, setReady, setMap, setCM, start,');

// ---------- estilo e módulos ----------
rep('/* botão no menu (só admin) */\n#stuOpen{', fs.readFileSync(path.join(DIR, 'mapas.css'), 'utf8') + '/* botão no menu (só admin) */\n#stuOpen{');
const js = fs.readFileSync(path.join(DIR, 'nucleo.js'), 'utf8') + '</script>\n<script>\n' + fs.readFileSync(path.join(DIR, 'editor.js'), 'utf8');
const i = s.lastIndexOf('</body>');
s = s.slice(0, i) + '<script>\n' + js + '</script>\n' + s.slice(i);
const m = s.match(/QZ_VERSION='([\d.]+)'/);
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='Criador de mapas (protótipo) e sala online com mapa feito nele'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
