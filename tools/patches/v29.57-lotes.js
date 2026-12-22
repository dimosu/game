// v29.60 (feita como v29.57; os arquivos guardam o número antigo): todos os lotes que faltavam da biblioteca de cenários, no criador de mapas (só admin).
// Fundos por cômodo com janela própria, interiores, adega, fluxo, esporte, peças que se mexem e os Setores 02, 03 e 04.
// Peças, fundos e setores entram só em mapa do criador. O zumbi que vem andando do fundo vale também para os 7 mapas da campanha.
// Código em tools/patches/v29.57-lotes/ (fundo.js: fundos e céu; fundo-tela.js: a janela FUNDO; pecas-*.js: as peças; setores2.js: setores;
// saidas.js: por onde e como o zumbi chega; texto.js: placa que cresce com a escrita; base2.js: pincéis e peças que se mexem).
// Uso: node tools/patches/v29.57-lotes.js index.html [versão-nova]   (roda depois do v29.59-popup-clique.js)
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.60', DIR = path.join(__dirname, 'v29.57-lotes');
let s = fs.readFileSync(F, 'utf8');
if (s.includes('/* ==== FUNDO v29.57')) throw new Error('v29.57 já aplicado');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('esperava 1 ocorrência (' + n + '): ' + a.slice(0, 90)); s = s.replace(a, () => b); };
const ler = (f) => fs.readFileSync(path.join(DIR, f), 'utf8');

// ---------- fundos: os pincéis da cidade do jogo ficam à disposição do módulo ----------
rep('  return { KINDS, PAL, has, draw, fx, build, decay };', '  return { KINDS, PAL, has, draw, fx, build, decay, K: { css, mix, mul, disc, hcol, tree, house, sobrado, tower, brick, vine, far, mid, serra } };');
rep('  SCN.draw(g, L, m, camX);\n  EVT.draw(', '  if (m.fds) FUNDO.draw(g, L, m, camX); else SCN.draw(g, L, m, camX);\n  EVT.draw(');
rep('    if (!heavy || p === "noite" || K < 0.99) {\n      const b = bodySpr(p);', '    if (!M().semAstro && (!heavy || p === "noite" || K < 0.99)) {\n      const b = bodySpr(p);');
// formato: fd no cômodo e ceu no mapa (sem os campos = como era)
rep('    if (/^[abcd]$/.test(s.est)) o.est = s.est;\n', '    if (/^[abcd]$/.test(s.est)) o.est = s.est;\n    const fd = FUNDO.limpa(s.fd);\n    if (fd) o.fd = fd;\n');
rep('      qzmapa: VERSAO, id: /^m[a-z0-9]{4,20}$/', '      ...(FUNDO.CEUS.some((c) => c[0] && c[0] === j.ceu) ? { ceu: j.ceu } : null),\n      qzmapa: VERSAO, id: /^m[a-z0-9]{4,20}$/');
rep('skyDraw: lv.skyDraw, zones: chs', 'skyDraw: j.ceu ? (x, p, w, h, R) => FUNDO.ceu(j.ceu, x, p, w, h, R) : lv.skyDraw, zones: chs');
rep('    m.criador = autor;\n', '    m.criador = autor;\n    m.fds = FUNDO.grupos(m.rooms, autor.salas);\n    m.semAstro = FUNDO.semAstro(autor.ceu);\n');

// ---------- editor: a janela FUNDO, o fundo na tela do criador e o céu ----------
rep('      B.append(campo("Fundo", escolha(MAPA.FUNDOS, s.fundo, (v) => set(() => { s.fundo = v; }))));\n    }', '    }\n    if (MAPA.ehFora(s)) B.append(campo("Fundo", botao(s.fd ? "MEXER NO FUNDO" : "ESCOLHER FUNDO", () => FUNDO.tela.abre(i), "go")));');
const VV = /campo\("Céu e luz", escolha\(VS,/.test(s) ? 'VS' : 'V'; // a v29.56 mudou o nome da lista
rep('    B.append(campo("Céu e luz", escolha(' + VV + ', j.visual, set("visual"))));', '    B.append(campo("Luz de", escolha(' + VV + ', j.visual, set("visual"))), campo("Céu", escolha(FUNDO.CEUS, j.ceu || "", set("ceu"))));');
rep('ceu = ARTIMG[E.j.periodo];', 'ceu = FUNDO.folhaCeu(E.j) || ARTIMG[E.j.periodo];');
rep('    // pontas da rua\n    cx.drawImage(folhaPonta(0)', '    // fundo de cada cômodo, parado, do jeito que aparece com a câmera no meio dele\n    for (const G of m.fds || []) { if (px(G.x1) < 0 || px(G.x0) > W) continue; cx.save(); cx.beginPath(); cx.rect(px(G.x0), y0, (G.x1 - G.x0) * z, VH * z); cx.clip(); cx.translate(0, y0); cx.scale(z, z); FUNDO.faixa(cx, G, E.cam.x, W / z, Math.max(0, G.x0 - E.cam.x), Math.min(W / z, G.x1 - E.cam.x), E.j.periodo, 3.4, 1, 1); cx.restore(); }\n    // pontas da rua\n    cx.drawImage(folhaPonta(0)');
rep('  MAPA.editor = { E, abre,', '  MAPA.editor = { api: { h, botao, campo, escolha, regua, corI, muda, refaz, foto, diz, desfaz, refazer, folha: (i) => folhaSala(E.mm, i, chaveSala(E.j.salas[i], i, E.mm)) }, guarda, E, abre,');
rep('  function salaNova(fora) {', '  const ehFora = (s) => !!(s.base ? ZONES[s.base].out : s.fora);\n  function salaNova(fora) {');
rep('  return { ID, LIM, PULO, VIS, FUNDOS,', '  return { ehFora, ID, LIM, PULO, VIS, FUNDOS,');

// ---------- saídas de zumbi: vêm andando do fundo e combinam com a parede (vale para a campanha também) ----------
rep('const LOOK_KIND = { hole: "buraco",', '/** Segundos que o zumbi leva do fundo do mapa até a saída. */\nconst CHEGA = 1.5;\nconst LOOK_KIND = { rasgo: "buraco", quebrado: "buraco", cercado: "buraco", mato: "buraco", tapume: "buraco", portao: "buraco", beco: "buraco", hole: "buraco",');
rep('  const wallA = out ? "#2a3048" : "#4a3a32", wallB = out ? "#141a2c" : "#221a18";\n', '');
{ // o miolo do buraco (parede chapada) vira a viela em perspectiva
  const a = s.indexOf('  rows.forEach(([a, b], j) => {\n    const y = top + j, wv = b - a;\n    P.r(c, a, y, wv, 1, mix(wallA'), z = s.indexOf('  rows.forEach(([a, b], j) => {\n    const y = top + j;\n    if (mat === "metal")', a);
  if (a < 0 || z < 0) throw new Error('tornHole mudou');
  s = s.slice(0, a) + '  SAI.dentro(c, R, { x, y: yb, h, look: mat === "metal" ? "shutter" : "gap" });\n' + s.slice(z);
}
rep('  if (look === "hole") return hole(c, R, x, yb, 24, h, out);', '  if (SAI.entra(c, R, b, out)) return;\n  if (look === "hole") { hole(c, R, x, yb, 24, h, out); return SAI.dentro(c, R, b); }');
rep('    P.r(c, x - 14, top, 28, b.h, "#07080e");\n    for (let k = 0; k < 4; k++) P.r(c, x - 12 + R.i(0, 22), top + R.i(2, b.h / 2), 1, 1, "#9aa3d8");\n', '    SAI.dentro(c, R, b);\n');
rep('look: w2.look || "hole", sign: w2.sign, kind };', 'look: w2.look || "hole", sign: w2.sign, kind, vz: w2.vz, par: w2.par };');
rep('kind: o.k === "roof" ? "laje" : "vao", barr: false, spawn: 1, room: r.i });', 'kind: o.k === "roof" ? "laje" : "vao", barr: false, spawn: 1, room: r.i, vz: o.vz, livre: o.livre, esc: o.esc });');
// quanto tempo leva: igual para todos, e só quando dá para ver a saída (fora da tela o zumbi já nasce nela)
rep('      z.y = sp.y;\n      z.emerge = 0.8;', '      z.y = sp.y;\n      z.emerge = CHEGA;');
rep('    if (onScreen(z.x, z.y, 0)) z.emerge = 0.6;', '    if (onScreen(z.x, z.y)) z.emerge = CHEGA;');
rep('        if (!sp.open && onScreen(z.x, z.y, 0)) z.emerge = 0.6;', '        if (!sp.open && onScreen(z.x, z.y)) z.emerge = CHEGA;');
rep('d.emerge = 0.8 + k * 0.2;', 'd.emerge = CHEGA + 0.3 + k * 0.3;\n          else if (z.emerge > 0) d.emerge = z.emerge + 0.3 + k * 0.3;');
rep('          z.emerge = 0.8;\n        }\n      }\n      S.spawned++;', '          z.emerge = CHEGA;\n        }\n      }\n      S.spawned++;');
for (const [a, b, n] of [['    if (!sp.open && onScreen(o.x, o.y, 0)) o.emerge = 0.6;', '    if (!sp.open && onScreen(o.x, o.y)) o.emerge = CHEGA;', 2], ['    if (sp.open === "alley") o.emerge = 0.8;', '    if (sp.open === "alley") o.emerge = CHEGA;', 2]]) {
  if (s.split(a).length - 1 !== n) throw new Error('reforço do chefe mudou: ' + a);
  s = s.split(a).join(b);
}
rep('    z.emerge -= dt;\n    z.vx = 0;\n    z.anim = "Idle";', '    z.emerge -= dt;\n    z.vx = 0;\n    z.anim = z.state === "dead" ? z.anim : "Walk";');
rep('function drawZ(c, z) {\n  var _a;\n', 'function drawZ(c, z) {\n  var _a;\n  if (SAI.z(c, z)) return;\n');
rep('(z.state === "dead" ? clamp((4.5 - z.deadT) / 1, 0, 1) : inWin ? 0.72 : 1)', '(z.state === "dead" ? clamp((4.5 - z.deadT) / 1, 0, 1) : 1)');
rep('const inWin = z.state === "out" && S.bars[z.bar] && S.bars[z.bar].dir === 0, a = (', 'const a = (');
rep('  if (!drawRoomBackdrops(g, L, camX)) g.drawImage(L.near, Math.round(camX * NEARP), 0, VW, VH, 0, 0, VW, VH);\n  g.setTransform(1, 0, 0, 1, -camX, oy);\n', '  if (!drawRoomBackdrops(g, L, camX)) g.drawImage(L.near, Math.round(camX * NEARP), 0, VW, VH, 0, 0, VW, VH);\n  g.setTransform(1, 0, 0, 1, -camX, oy);\n  SAI.antes(g);\n');
// sombra e luz de cima não valem para quem ainda está lá no fundo
rep('for (const z of S.zs) if (z.state !== "dead" && z.state !== "out" && vis(z.x)) LUZ.proj(', 'for (const z of S.zs) if (z.state !== "dead" && z.state !== "out" && !(z.emerge > 0) && vis(z.x)) LUZ.proj(');
rep('for (const z of S.zs) if (z.state !== "dead" && z.state !== "out") shadow(', 'for (const z of S.zs) if (z.state !== "dead" && z.state !== "out" && !(z.emerge > 0)) shadow(');
rep('    if (z.state === "dead" || !z._fk) continue;\n    const a = m.ambZ', '    if (z.state === "dead" || !z._fk || z.emerge > 0) continue;\n    const a = m.ambZ');
// campanha: onde a parede é grade, alambrado ou cerca, a saída também é
rep('wins: [{ x: 540, look: "gap", h: 60 }]', 'wins: [{ x: 540, look: "portao", h: 64 }]');
rep('wins: [{ x: 200, look: "gap", h: 70 }, { x: 700, look: "gap", h: 70 }]', 'wins: [{ x: 200, look: "rasgo", h: 70 }, { x: 700, look: "rasgo", h: 70 }]');
rep('wins: [{ x: 400, look: "gap", h: 56 }]', 'wins: [{ x: 400, look: "cercado", h: 60 }]');
// criador
rep('const SAIDAS = [["hole", "Buraco na parede"], ["door", "Porta arrombada"], ["window", "Janela quebrada"], ["shutter", "Porta de aço rasgada"], ["gap", "Vão"]];', 'const SAIDAS = SAI.TIPOS;');
{
  const a = s.indexOf('      T.wins = I("saida").map('), z = s.indexOf('      T.dyn = I("expl").map(', a);
  if (a < 0 || z < 0) throw new Error('compila mudou');
  s = s.slice(0, a) + '      SAI.doComodo(T, s, I("saida"), I("teto"), (o) => assenta(s, o));\n' + s.slice(z);
}
rep('    const X = r.x0, w = r.w, p = s.parede;\n    if (s.fora) {\n', '    const X = r.x0, w = r.w, p = s.parede;\n    if (s.fora) {\n      c.save(); SAI.fura(c, r.T.sai, p.tipo, X, w);\n');
rep('tank: R() < 0.4 ? 20 : 0, reb: R() < 0.4 }); x += q; }\n      }\n', 'tank: R() < 0.4 ? 20 : 0, reb: R() < 0.4 }); x += q; }\n      }\n      c.restore();\n');
rep('      T.pecas = (c, X) => {\n', '      T.pecas = (c, X) => {\n        for (const q of T.becos) entry(c, RNG(q.x + 9), Object.assign({}, q, { x: X + q.x, y: q.yb }), T.out);\n');
// peça que se mexe: na partida sai do desenho parado e é redesenhada todo quadro; na tela do editor fica parada
rep('          if (o.k === "obj") {\n            if (!o.q) penduraObj(c, o, X, s);', '          if (o.k === "obj" && O[o.t].vivo && !tela) {\n            if (!o.q) penduraObj(c, o, X, s);\n          } else if (o.k === "obj") {\n            if (!o.q) penduraObj(c, o, X, s);');
rep('    m.soltos = [];\n', '    m.soltos = [];\n    if (!tela) m.vivos = m.rooms.flatMap((r, i) => j.salas[i].itens.filter((o) => o.k === "obj" && O[o.t].vivo).map((o) => { const f = figObj(o); return { x: r.x0 + o.x - f.w / 2 - f.ox, y: O[o.t].parede ? o.y - f.oy : o.y, w: o.w || O[o.t].lg || 30, it: o, fn: O[o.t].vivo }; }));\n');
rep('  if (m.criador) MAPA.drawSoltos(g);\n', '  if (m.criador) { MAPA.drawSoltos(g); CEN.anda(g); }\n');

rep('      for (const [e, n] of CEN.ESTADOS) gs.append(botao("SETOR 01 · " + n.toUpperCase(), () => { fechaJ(); if (carrega(CEN.mapa(e), 1)) diz("Setor 01, rua residencial. Tudo solto: mude o que quiser."); }));\n      c.append(gs);', '      gs.remove();\n      for (const q of CEN.MAPAS) { const l = h("div", "mzLinha mzSetor"); l.append(h("b", "", q.nome)); for (const [e, n] of CEN.ESTADOS) l.append(botao(n.toUpperCase(), () => { fechaJ(); if (carrega(q.mapa(e), 1)) diz(q.nome + ". Tudo solto: mude o que quiser."); })); c.append(l); }');
rep('if (o.k === "obj" && o.q) solta(', 'if (o.k === "obj" && o.q && !O[o.t].vivo) solta(');

// ---------- texto que sempre cabe ----------
rep('  function figObj(it) {\n    const D = O[it.t], W = (it.w || 260) + 160,', '  function figObj(it) {\n    const D = O[it.t], w1 = TXT.cresce(it, D);\n    if (w1 !== it.w) it = Object.assign({}, it, { w: w1 });\n    const W = Math.max(it.w || 260, it.txt ? it.txt.length * 13 : 0) + 160,');
rep('        if (D.cor2 && /^#[0-9a-f]{6}$/i.test(i.cor2)) o.cor2 = i.cor2.toLowerCase();', '        if (D.cor2 && /^#[0-9a-f]{6}$/i.test(i.cor2)) o.cor2 = i.cor2.toLowerCase(); else if (typeof D.cor2 === "string") o.cor2 = D.cor2;');
rep('o.txt = txt(i.txt, 40, D.txt)', 'o.txt = txt(i.txt, D.max || 40, D.txt)');
rep('texto(o.txt, 40, ', 'texto(o.txt, D.max || 40, ');
rep('const k = grande && textW(s, 2) <= w ? 2 : 1, tw = textW(s, k), x = Math.round(cx - tw / 2);', 'const k = grande && textW(s, 2) <= w ? 2 : 1, tw = textW(s, k), x = Math.round(cx - tw / 2);\n    if (tw > w) { TXT.cabe(c, s, cx, y, w, cor, som); return 1; }');
rep('{ const tw = textW(o.txt); if (tw < w - 4) T(c, o.txt, x + (w - tw >> 1), y + (fh >> 1) - 4, o.ctxt || "#c0262a"); }', 'letra(c, o.txt, x + w / 2, y + (fh >> 1) - 4, w - 4, o.ctxt || "#c0262a");');
{ // peças de tamanho fixo: passam a crescer com a escrita (textos antigos ficam iguais)
  const troca = (id, f) => { const a = s.indexOf('("' + id + '", "'), z = s.indexOf('\n', a), l = s.slice(a, z), n = f(l); if (a < 0 || n === l) throw new Error('peça mudou: ' + id); s = s.slice(0, a) + n + s.slice(z); };
  troca('mural-morro', (l) => l.replace('const w = 130, h', 'const w = Math.max(130, textW(it.txt) + 14), h').replace('k < 40', 'k < w * 0.31'));
  troca('barraca-lanche', (l) => l.replace('const w = 110;', 'const w = Math.max(110, textW(it.txt) + 14);'));
  troca('escudo-time', (l) => l.replace('it.txt.slice(0, 5)', 'it.txt').replace('txt: "UNIAO"', 'max: 16, txt: "UNIAO"'));
  troca('expositora', (l) => l.replace('txt: ', 'max: 18, txt: '));
  troca('freezer-horizontal', (l) => l.replace('txt: ', 'max: 28, txt: '));
  troca('cavalete', (l) => l.replace(/\(c, R, x, y, it\) => \{.*\}, \{ txt/, '(c, R, x, y, it) => { const L = it.txt.split(" ").filter(Boolean), w = Math.max(37, ...L.map((q) => textW(q) + 8)), h = Math.max(40, L.length * 10 + 10); r(c, x + 3, y - h - 10, 3, h + 10, "#6e4527"); r(c, x + w - 6, y - h - 10, 3, h + 10, "#4a2e1a"); caixa(c, x, y - h - 12, w, h, "#6e4527"); r(c, x + 3, y - h - 9, w - 6, h - 6, "#1c2420"); L.forEach((q, i) => letra(c, q, x + (w >> 1), y - h - 5 + i * 10, w - 6, ["#ffd23a", "#f4efe0", "#ff7a8a"][i % 3])); }, { txt'));
  troca('cartaz-baile', (l) => l.replace('=> { r(c, x, y, 40, 56, "#17121e"); for (let j = 0; j < 30; j++) r(c, x + 1, y + 1 + j, 38, 1,', '=> { const w = Math.max(40, textW(it.txt) + 6); r(c, x, y, w, 56, "#17121e"); for (let j = 0; j < 30; j++) r(c, x + 1, y + 1 + j, w - 2, 1,').replace('for (let i = 0; i < 7; i++)', 'r(c, x + 1, y + 36, w - 2, 10, "#c0262a"); x += w - 40 >> 1; for (let i = 0; i < 7; i++)').replace('it.txt.slice(0, 6), x + 20, y + 5, 40', 'it.txt, x + 20, y + 5, w'));
}
rep('else if (o.k === "saida") { const jan = o.t === "door" || o.t === "window"; P.r(c, 176, 236, 48, 84, "#a8824a"); entry(c, RR, { x: 200, y: 320, h: jan ? 44 : 66, py: jan ? 296 : 320, look: o.t, kind: LOOK_KIND[o.t] }, false); }', 'else if (o.k === "saida") SAI.icone(c, RR, o.t);');
rep('"O zumbi entra por aqui. O jogador pode pregar tábuas."', '"O zumbi vem andando do fundo e entra por aqui. O jogador pode pregar tábuas. Se o tipo não combina com a parede do cômodo, o criador troca pelo mais parecido."');

rep('const ch = "base|" + JSON.stringify([semPecas(s), ', 'const ch = "base|" + JSON.stringify([m.rooms[i].T.sai, semPecas(s), ');

// ---------- módulos ----------
{ // as saídas entram antes do jogo, que já desenha mapa ao abrir
  const z = s.lastIndexOf('<script>', s.indexOf('const LOOK_KIND = {'));
  s = s.slice(0, z) + '<script>\n' + ler('saidas.js') + '</script>\n' + s.slice(z);
}
rep('/* ==== CEN v29.55: biblioteca de cenários da quebrada (base) ====', ler('texto.js') + '</script>\n<script>\n/* ==== CEN v29.55: biblioteca de cenários da quebrada (base) ====');
rep('/* ==== CRIADOR DE MAPAS v29.54: tela do editor ====', ['base2.js', 'pecas-casa.js', 'pecas-adega.js', 'pecas-fluxo.js', 'pecas-esporte.js', 'pecas-vivas.js', 'fundo.js', 'setores2.js'].map(ler).join('') + '</script>\n<script>\n/* ==== CRIADOR DE MAPAS v29.54: tela do editor ====');

// a janela entra logo depois da tela do editor
const fimEd = s.indexOf('</script>', s.indexOf('/* ==== CRIADOR DE MAPAS v29.54: tela do editor ===='));
s = s.slice(0, fimEd) + '</script>\n<script>\n' + ler('fundo-tela.js') + s.slice(fimEd);
rep('/* botão no menu */\n#mzOpen{', ler('fundo.css') + '/* botão no menu */\n#mzOpen{');

const m = s.match(/QZ_VERSION='([\d.]+)'/);
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='Criador de mapas: fundos, interiores, adega, fluxo e esporte'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
