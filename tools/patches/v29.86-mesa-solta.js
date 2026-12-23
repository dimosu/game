// v29.86: a mesa de upgrade saiu do lado da loja. Agora é uma por mapa, sozinha, em lugar sorteado a cada partida como a
// geladeira do fiado, e fica no mesmo lugar a partida inteira. No criador de mapas ela pode ter lugar marcado (item k:"mesa").
// Online: o lugar sai da semente da sala e o anfitrião confirma o dele (e o da geladeira) na foto completa ("mg").
// Uso: node tools/patches/v29.86-mesa-solta.js index.html [versão-nova]   (roda depois do v29.78-historia-online.js, da v29.85)
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.86';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('function sorteiaMesa(')) throw new Error('v29.86-mesa-solta já aplicado');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('esperava 1 ocorrência (' + n + '): ' + a.slice(0, 120)); s = s.replace(a, () => b); };

// ---------- lugar: sorteio, chão livre e loja ----------
rep('function freeFloorSlots(m, room) {', `/** Chão livre do cômodo para uma peça de largura larg (geladeira ou mesa de upgrade). evita = [[x0, x1], ...] a mais.
    soFrente = 1: móvel pintado no fundo não conta, só o que fica no mesmo plano (a loja também para na frente deles). */
function freeFloorSlots(m, room, larg = BOX_W, evita = [], soFrente = 0) {`);
rep('occ = [[r.x0, r.x0 + 24], [r.x1 - 30, r.x1]];', 'occ = [[r.x0, r.x0 + 24], [r.x1 - 30, r.x1]].concat(evita);');
rep('for (const f2 of m.foot || []) occ.push(', 'if (!soFrente) for (const f2 of m.foot || []) occ.push(');
rep('for (const s of m.stallSpots) occ.push([s.x - 14, s.x + 158]);', `for (const s of m.stallSpots) occ.push([s.x - 14, s.x + 96]);
  if (r.stall != null) occ.push([r.stall - 14, r.stall + 96]);
  if (soFrente) for (const f of m.frentes || []) if (f.h > 64 && f.o.pf > 3 && f.x > r.x0 && f.x < r.x1) occ.push([f.x - f.w / 2 - 6, f.x + f.w / 2 + 6]); // peça alta do criador na frente do personagem esconderia a mesa; a baixa só conta em tapa()
  if (m.mesaFixo && m.mesa.y === G0) occ.push([m.mesa.x - 6, m.mesa.x + MESA_W + 6]);
  if (window.HIST) for (const q of Object.values(HIST.lugares(m))) if (q.y === G0) occ.push([q.x - 30, q.x + 30]);`);
rep('x < b && x + BOX_W + 6 > a)) out.push(x);', 'x < b && x + larg + 6 > a)) out.push(x);');
rep(`        S.boxRoom = ri;
        break;
      }
    }
  }
}
function boxReachable(m, ri, x) {`, `        S.boxRoom = ri;
        break;
      }
    }
  }
  sorteiaMesa(m);
}
/** Mesa de upgrade: uma por mapa. Fica onde o autor marcou ou num lugar sorteado pela semente da partida, longe da geladeira. */
function sorteiaMesa(m) {
  if (m.mesaFixo) return;
  const R = RNG((S.matchSeed ^ 0x6d657361) >>> 0), gel = m.box.y === G0 ? [[m.box.x - 10, m.box.x + BOX_W + 10]] : [];
  // quanto a mesa taparia dos móveis do fundo: em cada cômodo valem os lugares que tapam menos
  const cobre = (x, a, b) => Math.max(0, Math.min(b, x + MESA_W) - Math.max(a, x));
  const tapa = (x) => (m.foot || []).reduce((n, f) => n + cobre(x, f[0], f[1]), 0) + (m.frentes || []).reduce((n, f) => n + (f.h > 24 && f.o.pf > 3 ? cobre(x, f.x - f.w / 2, f.x + f.w / 2) : 0), 0);
  const L = m.rooms.map((r) => {
    const xs = freeFloorSlots(m, r.i, MESA_W, gel, 1).filter((x) => boxReachable(m, r.i, x, MESA_W)), min = Math.min(...xs.map(tapa));
    return { i: r.i, xs: xs.filter((x) => tapa(x) <= min + 20) };
  }).filter((q) => q.xs.length);
  const outra = L.filter((q) => q.i !== S.boxRoom), q = L.length ? R.p(outra.length > 2 ? outra : L) : null;
  m.mesa = q ? { x: q.xs[R.i(0, q.xs.length - 1)], y: G0, room: q.i } : { x: Math.round(m.start[0] + 60), y: G0, room: roomIdx(m, m.start[0]) };
}
function boxReachable(m, ri, x, larg = BOX_W) {`);
rep('x > r.x0 + 8 && x + BOX_W < r.x1 - 8 && !m.walls.some((w2) => !w2.door && w2.x > x - 4 && w2.x < x + BOX_W + 4', 'x > r.x0 + 8 && x + larg < r.x1 - 8 && !m.walls.some((w2) => !w2.door && w2.x > x - 4 && w2.x < x + larg + 4');
rep('const BOX_PRICE = CONFIG.boxPrice, BOX_W = 38, BOX_H = 74;', 'const BOX_PRICE = CONFIG.boxPrice, BOX_W = 38, BOX_H = 74, MESA_W = 56;');
rep('function stallSlots(m, ri, gd, wide) {', 'function stallSlots(m, ri, gd) {');
rep('  occ.push([m.box.x - 8, m.box.x + BOX_W + 8]);\n  const gates', '  occ.push([m.box.x - 8, m.box.x + BOX_W + 8]);\n  if (m.mesa && m.mesa.y === G0) occ.push([m.mesa.x - 8, m.mesa.x + MESA_W + 8]);\n  const gates');
rep('x < r.x1 - (wide ? 154 : 96); x += 8) {\n    const a = x - 10, b = x + (wide ? 150 : 90);', 'x < r.x1 - 96; x += 8) {\n    const a = x - 10, b = x + 90;');
rep('q: aqui ? 0 : q.q, open: 0, target: 0, pw: q.pw };', 'q: aqui ? 0 : q.q, open: 0, target: 0 };');
rep('for (const wide of [1, 0]) for (const [gd, P_] of', 'for (const [gd, P_] of');
rep('const xs = stallSlots(m, ri, gd, wide);', 'const xs = stallSlots(m, ri, gd);');
rep('open: 0, target: 0, pw: wide };', 'open: 0, target: 0 };');

// ---------- desenho, aperto, popup e mapas ----------
rep(`// v26.6: mesa de upgrade ao lado da loja — fica sempre disponível, mesmo com a loja fechada
function papX() {
  const st = S.stall, m = M();
  if (!st) return 0;
  return st.pw === 0 && st.x - 60 > m.inner[0] + 8 ? st.x - 60 : st.x + 100;
}`, `// v29.86: a mesa de upgrade fica sozinha no mapa (m.mesa), disponível a partida inteira
function papX() {
  const q = M().mesa;
  return q ? q.x : 0;
}`);
rep('function drawPap(c) {\n  const st = S.stall;\n  if (!st) return;', 'function drawPap(c) {\n  const st = M().mesa;\n  if (!st) return;');
rep(`  if (S.stall && lvl(S.stall.y || G0)) {
    const dd = Math.abs(p.x - (papX() + 28));`, `  if (m.mesa && lvl(m.mesa.y)) {
    const dd = Math.abs(p.x - (papX() + 28));`);
rep('if (k === "pap") return [papX() + 28, (S.stall.y || G0) - 58];', 'if (k === "pap") return [papX() + 28, m.mesa.y - 84];');
rep(`    if (S.stall) {
      const X2 = sx(S.stall.x + 40);`, `    if (m.mesa) { const X2 = sx(m.mesa.x + 28), Y = sy(m.mesa.y); px(X2, Y - 6, 1, 5); px(X2 - 1, Y - 5, 3, 1); }
    if (S.stall) {
      const X2 = sx(S.stall.x + 40);`);
rep(`        T(x, "?", X - 2, Y + 2, "#b22a20");
      }
    }`, `        T(x, "?", X - 2, Y + 2, "#b22a20");
      }
    }
    if (m.mesa) {
      const X = sx(m.mesa.x + 28);
      if (X > 0 && X < W) {
        const Y = sy(G0) - 14;
        px(X - 4, Y, 9, 11, "#2fb8cc");
        for (let i = 0; i < 3; i++) px(X - i, Y + 2 + i, i * 2 + 1, 1, "#fff");
        px(X, Y + 5, 1, 4, "#fff");
      }
    }`);
rep('às vezes atrás de uma porta.</p></div><div><h4>PERKS</h4>', 'às vezes atrás de uma porta.</p></div><div><h4>MESA DE UPGRADE</h4><p>Sobe a cor da arma que está na mão: azul, roxa, dourada, diamante. Tem uma por mapa, em um lugar sorteado a cada partida.</p></div><div><h4>PERKS</h4>');
// cartaz e prop do cenário não cobrem a mesa se o cenário for refeito no meio da partida
rep('    if (m.box && m.box.y === G0) add(m.box.x - 10, m.box.x + BOX_W + 10);', '    if (m.box && m.box.y === G0) add(m.box.x - 10, m.box.x + BOX_W + 10);\n    if (m.mesa && m.mesa.y === G0) add(m.mesa.x - 10, m.mesa.x + MESA_W + 10);');
rep('    if (m.box && m.box.y === G0) occF.push([m.box.x - 8, m.box.x + BOX_W + 8]);', '    if (m.box && m.box.y === G0) occF.push([m.box.x - 8, m.box.x + BOX_W + 8]);\n    if (m.mesa && m.mesa.y === G0) occF.push([m.mesa.x - 8, m.mesa.x + MESA_W + 8]);');
rep('    if (m.box && m.box.y === G0) ocup.push([m.box.x - 4, m.box.x + BOX_W + 4]);', '    if (m.box && m.box.y === G0) ocup.push([m.box.x - 4, m.box.x + BOX_W + 4]);\n    if (m.mesa && m.mesa.y === G0) ocup.push([m.mesa.x - 4, m.mesa.x + MESA_W + 4]);');
rep('    if (m.box && m.box.y === G0) add(m.box.x - 6, m.box.x + BOX_W + 6);', '    if (m.box && m.box.y === G0) add(m.box.x - 6, m.box.x + BOX_W + 6);\n    if (m.mesa && m.mesa.y === G0) add(m.mesa.x - 6, m.mesa.x + MESA_W + 6);');
// v29.85 tinha duas funções "sala" no HIST e a segunda ganhava: procurar o BAR/QUINTAL da Adega apagava a escolha de modo e
// dificuldade que veio do anfitrião (e a mesa procura esses lugares antes de a história começar)
rep('  function sala(m, nome) {', '  function comodo(m, nome) {');
rep('const bar = sala(m, "BAR") || rN, q = sala(m, "QUINTAL") || rG;', 'const bar = comodo(m, "BAR") || rN, q = comodo(m, "QUINTAL") || rG;');
rep('infOk, cardTag, CAP, DIF, get h()', 'infOk, cardTag, CAP, DIF, lugares, get h()');

// ---------- online ----------
rep('if (key) { snap.pg = [];', 'if (key && M().mesa) snap.mg = [M().mesa.x, M().mesa.room, M().box.x, S.boxRoom];\n        if (key) { snap.pg = [];');
rep('    if (d.o) for (const id of d.o) if (!S.opened[id]) openDoor(id);', `    if (d.o) for (const id of d.o) if (!S.opened[id]) openDoor(id);
    // mesa e geladeira sorteadas: valem as do anfitrião, se o cenário deste aparelho deu outro chão livre
    if (d.mg) {
      const m = M(), [mx, mr, bx, br] = d.mg, vale = (x, r) => Number.isFinite(x) && m.rooms[r];
      if (m.mesa && !m.mesaFixo && vale(mx, mr)) { m.mesa.x = mx; m.mesa.room = mr; }
      if (!m.boxFixo && m.box.x !== bx && S.box.state === "idle" && vale(bx, br)) { m.box = { x: bx, y: G0 }; S.boxRoom = br; }
    }`);
// a mesa acende também para quem vê o parceiro evoluir a arma
rep('if (Object.prototype.hasOwnProperty.call(RANKS, p)) vaiEvolui(a, p); }', 'if (Object.prototype.hasOwnProperty.call(RANKS, p)) { vaiEvolui(a, p); S.pap = { until: S.t + 2.2 }; } }');

// ---------- criador de mapas: peça "Mesa de upgrade" (uma só; sem ela o jogo sorteia) ----------
rep('/^(perk|loja|geladeira|expl|frente)$/.test(o.k) ? 1 : 0;', '/^(perk|loja|geladeira|mesa|expl|frente)$/.test(o.k) ? 1 : 0;\n  /** Peça que só existe uma vez no mapa: pôr outra tira a primeira. */\n  const unico = (o) => o.k === "geladeira" || o.k === "mesa";');
rep('      case "geladeira": return { k: "geladeira", x, y: num(i.y, 60, G0, G0) };', '      case "geladeira": return { k: "geladeira", x, y: num(i.y, 60, G0, G0) };\n      case "mesa": return { k: "mesa", x, y: num(i.y, 60, G0, G0) };');
rep('q: o.q || 0, pw: papLado(s, o) });', 'q: o.q || 0 });');
rep('  /** De que lado da loja a mesa de upgrade cabe pisando no mesmo andar: 1 direita, 0 esquerda. */\n', '');
s = s.replace(/  function papLado\(s, o\) \{.*\}\n/, '');
if (s.includes('papLado')) throw new Error('papLado sobrou');
rep('caixa = { x: X + o.x - BOX_W / 2, y, q: o.q || 0, room: i };', 'caixa = { x: X + o.x - BOX_W / 2, y, q: o.q || 0, room: i };\n        else if (o.k === "mesa" && !m.mesaFixo) { m.mesa = { x: X + o.x - MESA_W / 2, y, q: o.q || 0, room: i }; m.mesaFixo = 1; }');
rep('o.k === "geladeira" ? BOX_W / 2 : o.k === "arma" ? 50', 'o.k === "geladeira" ? BOX_W / 2 : o.k === "mesa" ? MESA_W / 2 : o.k === "arma" ? 50');
rep('    if (total("geladeira") > 1) A(-1, -1, "Só a primeira geladeira vale.");', '    if (total("geladeira") > 1) A(-1, -1, "Só a primeira geladeira vale.");\n    if (total("mesa") > 1) A(-1, -1, "Só a primeira mesa de upgrade vale.");');
rep('nm = "a geladeira"; }', 'nm = "a geladeira"; }\n        else if (o.k === "mesa") { mw = MESA_W / 2; nm = "a mesa de upgrade"; }');
rep('Tire móveis ou marque o lugar dela.");\n', 'Tire móveis ou marque o lugar dela.");\n    if (!m.mesaFixo && !m.rooms.some((r) => freeFloorSlots(m, r.i, MESA_W, m.boxFixo && m.box.y === G0 ? [[m.box.x - 10, m.box.x + BOX_W + 10]] : [], 1).length)) E(-1, -1, "Não sobrou chão livre para a mesa de upgrade. Tire móveis ou marque o lugar dela.");\n');
rep('stallSlots(m, r.i, 0, 0).length', 'stallSlots(m, r.i, 0).length');
rep('S.stall = { room: l.room, x: l.x, y: l.y, open: 1, target: 1, pw: l.pw };', 'S.stall = { room: l.room, x: l.x, y: l.y, open: 1, target: 1 };');
rep('pisos, assenta, pisoAbaixo, escadas, tetoEm, altura, cai,', 'pisos, assenta, pisoAbaixo, escadas, tetoEm, altura, cai, unico,');
rep('if (m.boxFixo && m.boxSala === i) seguro(c, () => drawBox0(c, m.box, { state: "static", t: 0 }));', 'if (m.boxFixo && m.boxSala === i) seguro(c, () => drawBox0(c, m.box, { state: "static", t: 0 }));\n    if (m.mesaFixo && m.mesa.room === i) seguro(c, () => c.drawImage(cached("papTbl", 56, 70, papBase), Math.round(m.mesa.x), m.mesa.y - 68));');
rep('      case "geladeira": return [X - BOX_W / 2, y - BOX_H, BOX_W, BOX_H];', '      case "geladeira": return [X - BOX_W / 2, y - BOX_H, BOX_W, BOX_H];\n      case "mesa": return [X - MESA_W / 2, y - 68, MESA_W, 68];');
rep('i, m.boxFixo ? m.boxSala : -1]);', 'i, m.boxFixo ? m.boxSala : -1, m.mesaFixo ? m.mesa.room : -1]);');
rep('      else if (o.k === "geladeira") drawBox0(cx, { x: r.x0 + o.x - BOX_W / 2, y: o.y }, { state: "static", t: 0 });', '      else if (o.k === "geladeira") drawBox0(cx, { x: r.x0 + o.x - BOX_W / 2, y: o.y }, { state: "static", t: 0 });\n      else if (o.k === "mesa") cx.drawImage(cached("papTbl", 56, 70, papBase), Math.round(r.x0 + o.x - MESA_W / 2), o.y - 68);');
rep('if (o.k === "geladeira") for (const q of E.j.salas) q.itens = q.itens.filter((k) => k.k !== "geladeira");', 'if (MAPA.unico(o)) for (const q of E.j.salas) q.itens = q.itens.filter((k) => k.k !== o.k);');
rep('if (E.sim && o.k !== "geladeira" && ', 'if (E.sim && !MAPA.unico(o) && ');
rep('geladeira: "Geladeira do fiado", saida:', 'geladeira: "Geladeira do fiado", mesa: "Mesa de upgrade", saida:');
rep('    if (L.some((o) => o.k === "geladeira")) for (const q of E.j.salas) if (q !== s) q.itens = q.itens.filter((k) => k.k !== "geladeira");\n    const N = clone(L).filter((o) => o.k !== "geladeira" || !s.itens.some((q) => q.k === "geladeira"));',
  '    for (const o of L) if (MAPA.unico(o)) for (const q of E.j.salas) if (q !== s) q.itens = q.itens.filter((k) => k.k !== o.k);\n    const N = clone(L).filter((o) => !MAPA.unico(o) || !s.itens.some((q) => q.k === o.k));');
rep('[{ k: "geladeira" }, "Geladeira do fiado"],\n', '[{ k: "geladeira" }, "Geladeira do fiado"], [{ k: "mesa" }, "Mesa de upgrade"],\n');
rep('        else if (o.k === "geladeira") drawBox0(c, { x: 181, y: 320 }, { state: "static", t: 0 });', '        else if (o.k === "geladeira") drawBox0(c, { x: 181, y: 320 }, { state: "static", t: 0 });\n        else if (o.k === "mesa") c.drawImage(cached("papTbl", 56, 70, papBase), 172, 252);');
rep('Fica sempre aqui. Sem ela no mapa, o jogo sorteia um lugar a cada partida."));', 'Fica sempre aqui. Sem ela no mapa, o jogo sorteia um lugar a cada partida."));\n    if (o.k === "mesa") B.append(h("p", "mzNota", "Evolui a cor da arma. Só tem uma por mapa e ela fica sempre aqui. Sem ela no mapa, o jogo sorteia um lugar a cada partida."));');
rep('  const unico = (o) => o.k === "geladeira";\n', '  const unico = MAPA.unico;\n');
rep('lado = (o) => o.k === "geladeira" || Math.abs(o.x - m) <= 3', 'lado = (o) => unico(o) || Math.abs(o.x - m) <= 3');

const m = s.match(/QZ_VERSION='([\d.]+)'/);
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='A mesa de upgrade saiu da loja: agora é uma por mapa, em lugar sorteado'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
