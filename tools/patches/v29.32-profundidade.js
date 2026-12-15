// v29.32: profundidade 2.5D nos mapas (piloto: Adega) + grafites refeitos em pixel art.
// Referência de técnica: github.com/cobanov/pixelart-gaussiansplat (paleta por voto, rampa OKLab que guarda o matiz,
// sombra fria e luz quente, contorno tinta, grade de pixel fixa na tela). Código em v29.32-profundidade/.
// Uso: node tools/patches/v29.32-profundidade.js index.html
const fs = require('fs'), path = require('path');
const F = process.argv[2], DIR = path.join(__dirname, 'v29.32-profundidade');
let s = fs.readFileSync(F, 'utf8');
const rep = (a, b) => {
  const c = s.split(a).length - 1;
  if (c !== 1) throw new Error('count ' + c + ' ' + a.slice(0, 80));
  s = s.split(a).join(b);
};
const graf = fs.readFileSync(path.join(DIR, 'grafite.js'), 'utf8'), prof = fs.readFileSync(path.join(DIR, 'prof.js'), 'utf8');
// props do Ink Studio: os retângulos do atlas (media/ink/props.json, gerado por tools/ink/assar.py) entram no código
const inkRects = JSON.stringify(JSON.parse(fs.readFileSync(path.join(__dirname, '../../media/ink/props.json'), 'utf8')));
const eventos = fs.readFileSync(path.join(__dirname, 'v29.32-profundidade', 'eventos.js'), 'utf8');
const portas = fs.readFileSync(path.join(__dirname, 'v29.32-profundidade', 'portas.js'), 'utf8');
const gore = fs.readFileSync(path.join(__dirname, 'v29.32-profundidade', 'gore.js'), 'utf8');
const fisica = fs.readFileSync(path.join(__dirname, 'v29.32-profundidade', 'fisica.js'), 'utf8');
const tempo = fs.readFileSync(path.join(__dirname, 'v29.32-profundidade', 'tempo.js'), 'utf8');
const luz = fs.readFileSync(path.join(DIR, 'luz.js'), 'utf8');
const ink = fs.readFileSync(path.join(DIR, 'ink.js'), 'utf8').replace('__INK_RECTS__', inkRects);
// grafites: gera o atlas novo logo depois das funções do GRAF
rep('// ===== SCN (v27.3): cenário de fundo por código.', graf + '\n' + prof + '\n' + ink + '\n' + luz + '\n' + eventos + '\n' + portas + '\n' + gore + '\n' + fisica + '\n' + tempo + '\n// ===== SCN (v27.3): cenário de fundo por código.');
// montagem: depois do cenário principal pronto (antes de virar blocos)
rep('  const L = { sky: sc, near: nc, mainT: tileSplit(mc),', '  const L0 = { prof: null };\n  try {\n    PROF.build(m, L0, mc, per);\n  } catch (e) {\n    console.warn("prof", e);\n  }\n  const L = { prof: L0.prof, inkMiss: INKL.inkMiss, sky: sc, near: nc, mainT: tileSplit(mc),');
// desenho: chão em perspectiva e paredes logo depois do cenário principal; sombras antes dos personagens
rep('  drawTiles(g, L.mainT, camX);\n  decalPump(S.mode !== "play");',
  '  drawTiles(g, L.mainT, camX);\n  if (L.prof) {\n    PROF.floor(g, L, camX, oy);\n    g.setTransform(1, 0, 0, 1, -camX, oy);\n    PROF.walls(g, L, camX);\n  }\n  decalPump(S.mode !== "play");');
// sombras depois da luz (a luz soma cor e apagaria a sombra), só no piso à frente dos pés
// (e depois do reflexo do chão molhado, que copiava a tela por cima e lavava a sombra)
rep('  FXV.ground(g, m, camX);\n  g.setTransform(1, 0, 0, 1, -camX, oy);\n', '  FXV.ground(g, m, camX);\n  g.setTransform(1, 0, 0, 1, -camX, oy);\n  PROF.shadows(g);\n');
// LUZ: escuro de dentro de casa, lâmpada acesa de dia dentro, sol pelas aberturas, luz presa no cômodo
rep('  lx.fillRect(0, 0, VW, VH);\n  lx.globalCompositeOperation = "destination-out";', '  lx.fillRect(0, 0, VW, VH);\n  const luzOn = LUZ.on();\n  if (luzOn) LUZ.amb(lx, m, camX, A, dk);\n  lx.globalCompositeOperation = "destination-out";');
rep('    let i = l.i * lampK;', '    let i = l.i * (luzOn ? LUZ.lampK(l, lampK) : lampK);');
rep('  lootLights(all);\n', '  lootLights(all);\n  if (luzOn) LUZ.sol(all, m, camX);\n');
rep('    lx.drawImage(GLOW, x - l.r, l.y - l.r, l.r * 2, l.r * 2);', '    if (luzOn) LUZ.glow(lx, GLOW, l, x, l.y, l.r, camX);\n    else lx.drawImage(GLOW, x - l.r, l.y - l.r, l.r * 2, l.r * 2);');
rep('    tx.drawImage(tintGlow(l.c), x - r, l.y - r, r * 2, r * 2);', '    if (luzOn) LUZ.glow(tx, tintGlow(l.c), l, x, l.y, r, camX);\n    else tx.drawImage(tintGlow(l.c), x - r, l.y - r, r * 2, r * 2);');
rep('  PROF.shadows(g);\n', '  PROF.shadows(g);\n  LUZ.raios(g, camX);\n');
// acontecimentos raros no fundo (casa pegando fogo, tiroteio, fogos...), presos na camada mais perto da quebrada
rep('  SCN.draw(g, L, m, camX);\n  if (!drawRoomBackdrops(', '  SCN.draw(g, L, m, camX);\n  EVT.draw(g, L, m, camX);\n  if (!drawRoomBackdrops(');
// portas e portões pagos com física (Ink) nos mapas em 2.5D
rep('function drawDoor(g2, d, open) {\n', 'function drawDoor(g2, d, open) {\n  if (PORTA.draw(g2, d, open)) return;\n');
rep('function explode(x, y, r, dmg, pd = 20) {\n', 'function explode(x, y, r, dmg, pd = 20) {\n  try {\n    PORTA.boom(x, y, r);\n  } catch (e) {}\n');
// desmembramento e cabeça explodindo (GIB): decide na morte, com o quadro que está na tela
rep('  if (z.hp <= 0) {\n    killZ(z, head, src);\n    head ? SFX.head(pan) : SFX.zdie(pan);', '  if (z.hp <= 0) {\n    try {\n      GIB.morte(z, head, src, hx, hy, S.hitA, S.hitW, dmg);\n    } catch (e) {\n      console.warn("gib", e);\n    }\n    killZ(z, head, src);\n    head ? SFX.head(pan) : SFX.zdie(pan);');
rep('function drawZ0(c, z) {\n', 'function drawZ0(c, z) {\n  if (z.gib) return;\n');
rep('  drawAcc(c, z, kk, fr, true);\n  drawZimg(c, VIMG[(z.armor === 0 && ZARM[(ZV[z.v] || {}).acc] ? z.v + "~" : z.v) + ":" + kk] || IMG[kk], kk, fr, z.x, z.y, z.face, a, sc);',
  '  if (!z.semCab) drawAcc(c, z, kk, fr, true);\n  {\n    const im_ = VIMG[(z.armor === 0 && ZARM[(ZV[z.v] || {}).acc] ? z.v + "~" : z.v) + ":" + kk] || IMG[kk];\n    if (!GIB.semCabeca(c, im_, kk, fr, z, a, sc)) drawZimg(c, im_, kk, fr, z.x, z.y, z.face, a, sc);\n  }');
rep('  if (a > 0.5) drawAcc(c, z, kk, fr, false);', '  if (a > 0.5 && !z.semCab) drawAcc(c, z, kk, fr, false);');
rep('  for (const z of S.zs) if (z.state === "dead") drawZ(g, z);\n', '  for (const z of S.zs) if (z.state === "dead") drawZ(g, z);\n  GIB.draw(g);\n');
// opção no menu, acima da intensidade do sangue
rep('    <p style="margin:6px 0 8px">Intensidade do sangue</p>', '    <p style="margin:6px 0 8px">Desmembramento</p>\n    <div class="seg" id="desmSeg"><button data-v="off">Desligado</button><button data-v="on">Ligado</button></div>\n    <p class="segNote" id="desmNote"></p>\n    <p style="margin:6px 0 8px">Intensidade do sangue</p>');
rep('CONFIG.gore = SAVE.d.gore || "normal";\n', `CONFIG.gore = SAVE.d.gore || "normal";
CONFIG.desmembra = SAVE.d.desmembra || "on";
function setDesm(v) {
  CONFIG.desmembra = v;
  SAVE.d.desmembra = v;
  SAVE.save();
  for (const b of document.querySelectorAll("#desmSeg button")) b.classList.toggle("on", b.dataset.v === v);
  const n = $("desmNote");
  if (n) n.textContent = v === "on" ? "Tiro na cabeça pode explodir a cabeça; escopeta de perto, sniper, facão e explosão arrancam pedaços. Precisa do sangue ligado." : "Os zumbis morrem inteiros.";
}
for (const b of document.querySelectorAll("#desmSeg button")) b.onclick = () => {
  setDesm(b.dataset.v);
  SFX.swap();
};
setDesm(CONFIG.desmembra);
`);
// sons de longe (abafados, baixos): explosão, tiro, fogos, helicóptero
rep('    thunder() {\n', `    porta(k, pan) {
      if (k === "range") {
        tone("sawtooth", 170, 260, 0.45, 0.05, pan);
        tone("sawtooth", 240, 150, 0.35, 0.04, pan, 0.4);
      } else if (k === "bate") {
        noise(0.12, 900, 300, 1, 0.3, "lowpass", pan);
        tone("square", 120, 80, 0.08, 0.12, pan);
      } else if (k === "corre") {
        for (let i = 0; i < 9; i++) noise(0.06, 1400, 800, 2, 0.08, "bandpass", pan, i * 0.06);
      } else if (k === "enrola") {
        for (let i = 0; i < 12; i++) noise(0.04, 2200, 1500, 3, 0.07, "bandpass", pan, i * 0.045);
      }
    },
    longe(k, pan, atraso) {
      const d = atraso || 0;
      if (k === "boom") {
        noise(2.4, 260, 35, 0.5, 0.42, "lowpass", pan, d);
        tone("sine", 52, 26, 1.3, 0.3, pan, d);
      } else if (k === "tiro") {
        for (let i = 0; i < 3; i++) noise(0.05, 1500, 700, 1.4, 0.06, "bandpass", pan, d + i * 0.11);
      } else if (k === "fogo") noise(0.25, 900, 200, 0.8, 0.12, "lowpass", pan, d);
      else if (k === "heli") for (let i = 0; i < 6; i++) noise(0.05, 220, 120, 1, 0.035, "lowpass", pan, d + i * 0.09);
    },
    thunder() {\n`);
// primeiro plano do Ink (sofá de costas etc.) depois dos personagens, antes da luz
rep('  g.setTransform(1, 0, 0, 1, 0, 0);\n  lights(g, m, L, camX);', '  g.setTransform(1, 0, 0, 1, 0, oy);\n  INK.frente(g, camX);\n  g.setTransform(1, 0, 0, 1, 0, 0);\n  lights(g, m, L, camX);');
console.log('ok v29.32');
// consertos do mapa: poço da escada, props fora de perk/saída, saídas do tamanho do corpo
rep('  P.r(c, gapA, UP, 2, 10, shade(col, -0.4));\n  P.r(c, gapB - 2, UP, 2, 10, shade(col, -0.4));\n}',
  '  P.r(c, gapA, UP, 2, 10, shade(col, -0.4));\n  P.r(c, gapB - 2, UP, 2, 10, shade(col, -0.4));\n  if (typeof PROF !== "undefined") PROF.well(c, col, gapA, gapB);\n}');
rep('  m.main(mx, RNG(101 + mi), m);', '  PROF.cur = m.id;\n  const INKL = {};\n  INK.monta = m;\n  try {\n    m.main(mx, RNG(101 + mi), m);\n  } finally {\n    INK.monta = null;\n  }');
// props desenhados por código viram a versão Ink (mesmo lugar do mapa, tamanho do personagem) nos mapas já em 2.5D
const troca = (cab, cod) => rep(cab + '\n', cab + '\n  if (' + cod + ') return;\n');
troca('function poolTable(c, R, x, yb, w2 = 72) {', 'INK.troca(c, "sinuca", x + w2 / 2, yb)');
troca('function plasticChair(c, x, yBase, col = "#c0392b") {', 'INK.cadeira(c, x + 7, yBase, col)');
troca('function plasticTable(c, x, yBase, col = "#e3e0d6") {', 'INK.troca(c, "mesa-bar", x + 15, yBase)');
troca('function lowTable(c, x, yb, w2 = 34, col = "#2a2230") {', 'INK.troca(c, "mesa-baixa", x + w2 / 2, yb)');
troca('function lSofa(c, x, yb, w2, col) {', 'INK.troca(c, INK.cor(col, ["vinho", "roxo"]) === "roxo" ? "sofa.roxo" : "sofa", x + w2 / 2, yb)');
troca('function barStool(c, x, yb, col = "#c0262a") {', 'INK.troca(c, "banqueta", x + 5, yb)');
troca('function hangingBulb(c, x, yTop, len) {', 'INK.lampada(c, x, yTop, len)');
troca('function crateStack(c, R, x, yb, cols, rows, pal = ["#e8b32a", "#c0392b", "#2a7fc0", "#2f8a3a"]) {', 'INK.pilha(c, x, yb, cols, rows, pal)');
troca('function speakerStack(c, x, yb, n2 = 2, w2 = 26) {', 'INK.caixas(c, x + w2 / 2, yb, n2)');
troca('function speakerBox(c, x, y, w2, h) {', 'INK.troca(c, "caixa-som", x + w2 / 2, y + h)');
troca('function dominoTable(c, R, x, yb) {', 'INK.troca(c, "mesa-domino", x + 16, yb)');
troca('function botijao(c, x, yb) {', 'INK.troca(c, "botijao", x + 11, yb)');
troca('function wheelbarrow(c, x, yb) {', 'INK.troca(c, "carrinho", x + 16, yb)');
troca('function drum(c, x, yb, col = "#2e5a8a") {', 'INK.troca(c, "barril." + INK.cor(col, ["azul", "vermelho", "verde", "ferrugem", "amarelo"]), x + 7, yb)');
// galão e tambor explosivos: tamanho real (hitbox junto) e arte Ink
rep('tip: 0, lid: 1 });\n  });\n}', 'tip: 0, lid: 1 });\n  });\n  INK.dynFix(S.dynp);\n}');
rep('    if (o.k !== "screen") {\n      const W = Math.ceil(o.w) + 24', '    if ((o.k === "gas" || o.k === "barrel") && INK.dyn(c, o, flash)) continue;\n    if (o.k !== "screen") {\n      const W = Math.ceil(o.w) + 24');
rep('  ensurePerks(m);\n  try {\n    SCN.decay(', '  ensurePerks(m);\n  try {\n    PROF.fixMap(m);\n  } catch (e) {\n    console.warn("prof fix", e);\n  }\n  try {\n    INK.assenta(m, mx, INKL);\n  } catch (e) {\n    console.warn("ink", e);\n  }\n  try {\n    SCN.decay(');
// saídas de zumbi do tamanho do corpo na Adega: a "porta SAIDA" era uma janela de 44 px a 24 px do chão;
// agora é um vão do chão até a altura de uma porta (72 px). Janelas do andar de cima viram buraco de 66 px.
rep('const MAPS = LEVELS.map((L) => L.zones ? genLevelZ(L) : genLevel(L));', `(function () {
  const L = LEVELS.find((l) => l.id === "adega");
  for (const z of L && L.zones || []) for (const w of ZONES[z] && ZONES[z].wins || []) {
    const lk = w.look || "hole";
    if (lk === "door" || lk === "window" || lk === "ladder") {
      w.kind = "buraco";
      if (w.up) {
        w.look = "gap";
        w.h = Math.max(w.h || 0, 66);
      } else {
        w.look = "door";
        w.h = 72;
      }
    } else if (!w.h || w.h < 66) w.h = w.up ? 66 : 72;
  }
})();
const MAPS = LEVELS.map((L) => L.zones ? genLevelZ(L) : genLevel(L));`);
// props conferidos de novo no começo da partida (as perks extras entram quando o mapa é montado)
rep('function startGame() {\n  labEnd();', 'function startGame() {\n  labEnd();\n  try {\n    buildMap(S.mi);\n    PROF.fixMap(MAPS[S.mi]);\n  } catch (e) {\n    console.warn("prof fix", e);\n  }');
// FIS: zumbi ragdoll (impulso do que matou, voa/desliza, inclina no ar), galão chutável com física, explosão e chute
// empurram corpos, galões e pedaços do desmembramento
rep('    killZ(z, head, src);\n    head ? SFX.head(pan)', '    killZ(z, head, src);\n    try {\n      FIS.morte(z, head, src, dirx, dmg);\n    } catch (e) {\n      console.warn("fis", e);\n    }\n    head ? SFX.head(pan)');
rep('  if (z.state === "dead") {\n    z.deadT += dt;\n    z.vx *= 0.9;\n    phys(z, dt);\n    return;\n  }', '  if (z.state === "dead") {\n    z.deadT += dt;\n    if (!FIS.morto(z, dt)) {\n      z.vx *= 0.9;\n      phys(z, dt);\n    }\n    return;\n  }');
rep('  } else drawZ0(c, z);\n}', '  } else if (z.rag && z.rag.a) FIS.drawZ(c, z, () => drawZ0(c, z));\n  else drawZ0(c, z);\n}');
rep('  if (!tg.length) return;\n  SFX.punch();\n  S.cam.shake = Math.max(S.cam.shake, 3.5);\n  for (const z of tg) {', '  let fisK = false;\n  try {\n    fisK = FIS.chute(p);\n  } catch (e) {\n    console.warn("fis", e);\n  }\n  if (!tg.length) {\n    if (fisK) {\n      SFX.punch();\n      S.cam.shake = Math.max(S.cam.shake, 2);\n    }\n    return;\n  }\n  SFX.punch();\n  S.cam.shake = Math.max(S.cam.shake, 3.5);\n  for (const z of tg) {');
rep('    hurtZ(z, K2.dmg, false, "melee", p.face, z.x - p.face * 4, z.y - z.h * 0.45);', '    S.chuteNow = 1;\n    try {\n      hurtZ(z, K2.dmg, false, "melee", p.face, z.x - p.face * 4, z.y - z.h * 0.45);\n    } finally {\n      S.chuteNow = 0;\n    }');
rep('  if (o.k === "gas" || o.k === "barrel") {\n    o.hp -= dmg >= 999 ? 9 : 1;', '  if (o.k === "gas" || o.k === "barrel") {\n    try {\n      FIS.tiro(o, hx, dmg);\n    } catch (e) {}\n    o.hp -= dmg >= 999 ? 9 : 1;');
rep('  for (const o of S.dynp) {\n    if (o.fuse > 0) {', '  for (const o of S.dynp) {\n    try {\n      FIS.updDyn(o, dt);\n    } catch (e) {\n      console.warn("fis", e);\n    }\n    if (o.fuse > 0) {');
rep('    PORTA.boom(x, y, r);\n  } catch (e) {}\n', '    PORTA.boom(x, y, r);\n  } catch (e) {}\n  try {\n    FIS.boom(x, y, r);\n  } catch (e) {\n    console.warn("fis", e);\n  }\n');
// geladeira do fiado (sorteada a cada partida) nunca cai atrás de um prop do primeiro plano
rep('  for (const s of m.stallSpots) occ.push([s.x - 14, s.x + 158]);\n  for (const d of m.dynp) if (d.y >= G0 - 2) occ.push([d.x - 6, d.x + 24]);', '  for (const s of m.stallSpots) occ.push([s.x - 14, s.x + 158]);\n  for (const f of m.inkFrente || []) if (f.w) occ.push([f.x - f.w / 2 - 8, f.x + f.w / 2 + 8]);\n  for (const d of m.dynp) if (d.y >= G0 - 2) occ.push([d.x - 6, d.x + 24]);');
// TEMPO: clima chega/vai devagar, céu fecha antes da chuva e abre depois, nuvem passando no sol, leque de raios,
// sombra de nuvem no chão
rep('  return { st, SKY, reset, update, sky,', '  return { st, SKY, cloudSpr, tile, reset, update, sky,');
rep('    st.k += clamp(st.tk - st.k, -dt / 10, dt / 10);\n', '    {\n      const kv = TEMPO.vel();\n      st.k += clamp(st.tk - st.k, -dt / kv, dt / kv);\n    }\n    try {\n      TEMPO.upd(dt, st);\n    } catch (e) {}\n');
rep('    const s = SKY[p], a = s.rayA * (1 - st.k * (wet() ? 0.75 : st.wx === "sand" ? 0.4 : 0)) * (0.8 + 0.2 * Math.sin(S.t * 0.5));', '    const s = SKY[p], a = s.rayA * (1 - st.k * (wet() ? 0.75 : st.wx === "sand" ? 0.4 : 0)) * (0.8 + 0.2 * Math.sin(S.t * 0.5)) * TEMPO.raio();');
rep('    if (!QFX.heavyLight()) return;\n    const s = SKY[p], a', '    TEMPO.sombras(g2, m, camX);\n    if (!QFX.heavyLight()) return;\n    const s = SKY[p], a');
rep('  FXV.sky(g, camX);\n  SCN.draw(g, L, m, camX);', '  FXV.sky(g, camX);\n  TEMPO.ceu(g, camX);\n  SCN.draw(g, L, m, camX);');
// versão e cache
s = s.replace(/QZ_VERSION\s*=\s*'[^']*'/, "QZ_VERSION='29.32'");
s = s.replace(/QZ_NOTE='[^']*'/, "QZ_NOTE='Adega em 2.5D: chão em perspectiva, paredes com espessura, sombras e grafites novos'");
fs.writeFileSync(F, s);
{
  const sw = path.join(path.dirname(F), 'sw.js');
  if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[^"]*"/, 'const CACHE = "qz-v29.32"'));
}
