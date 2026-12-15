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
const anim = fs.readFileSync(path.join(__dirname, 'v29.32-profundidade', 'anim.js'), 'utf8');
const cartaz = fs.readFileSync(path.join(__dirname, 'v29.32-profundidade', 'cartaz.js'), 'utf8');
const horda = fs.readFileSync(path.join(__dirname, 'v29.32-profundidade', 'horda.js'), 'utf8');
const luz = fs.readFileSync(path.join(DIR, 'luz.js'), 'utf8');
const ink = fs.readFileSync(path.join(DIR, 'ink.js'), 'utf8').replace('__INK_RECTS__', inkRects);
// grafites: gera o atlas novo logo depois das funções do GRAF
rep('// ===== SCN (v27.3): cenário de fundo por código.', graf + '\n' + prof + '\n' + ink + '\n' + luz + '\n' + eventos + '\n' + portas + '\n' + gore + '\n' + fisica + '\n' + tempo + '\n' + anim + '\n' + cartaz + '\n' + horda + '\n// ===== SCN (v27.3): cenário de fundo por código.');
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
// ANIM: recarga por arma, 3 chutes, 3 socos, golpes alternados nas armas brancas, zumbis com ritmo/manco/tremor
rep('  p.magDrop = 0;\n  p.relSnd = 0;\n  SFX.reload();', '  p.magDrop = 0;\n  p.relSnd = 0;\n  p.relS2 = 0;\n  SFX.reload();');
rep('  const relTilt = p.relT > 0 ? Math.sin(Math.min(1, ph * 1.15) * Math.PI) * 0.6 : 0;', '  const relTilt = p.relT > 0 ? ANIM.tilt(p) : 0;');
rep('oy = (ns[1] + fs[1]) / 2 + 2 + H.oy + (p.akOff ? 3 : 0), d = H.d - p.kick + bd;', 'oy = (ns[1] + fs[1]) / 2 + 2 + H.oy + (p.akOff ? 3 : 0), d = H.d - p.kick + bd + ANIM.puxa(p);');
rep('  if (p.relT > 0) {\n    const ph = relPhase(p), belt = [p.x - p.face * 2, p.y - 30];\n    if (ph < 0.35) sup = [lerp(gp.fore[0], belt[0], ph / 0.35), lerp(gp.fore[1], belt[1], ph / 0.35)];\n    else if (ph < 0.7) sup = [lerp(belt[0], gp.mag[0], (ph - 0.35) / 0.35), lerp(belt[1], gp.mag[1], (ph - 0.35) / 0.35)];\n    else sup = [lerp(gp.mag[0], gp.fore[0], (ph - 0.7) / 0.3), lerp(gp.mag[1], gp.fore[1], (ph - 0.7) / 0.3)];\n  }', '  if (p.relT > 0) sup = ANIM.mao(p, gp);');
rep('  if (p.relT > 0 && relPhase(p) > 0.35 && relPhase(p) < 0.7 && curW(p).id !== "rocket") {\n    P.r(c, 2, 1, 3, 4, "#2a2a30");\n  }', '  if (p.relT > 0 && relPhase(p) > 0.35 && relPhase(p) < 0.7 && ANIM.cartucho(curW(p)) && WEAP[curW(p).id].kind !== "sniper") {\n    P.r(c, 2, 1, 3, 4, "#2a2a30");\n  }');
rep('  drawHand(c, farH, A, true);\n  const nearH = drawArm(c, gp.ns, gp.hand, A, false);', '  if (!ak) ANIM.item(c, p, sup);\n  drawHand(c, farH, A, true);\n  const nearH = drawArm(c, gp.ns, gp.hand, A, false);');
rep('    if (curW().id !== "rocket") S.parts.push({ x: gp.mag[0], y: gp.mag[1],', '    if (ANIM.cartucho(curW())) S.parts.push({ x: gp.mag[0], y: gp.mag[1],');
rep('    if (p.relSnd < 2 && ph > 0.86) {', '    ANIM.som(p, pan);\n    if (p.relSnd < 2 && ph > 0.86) {');
// chutes: 3 que alternam
rep('  p.kickT = p.kickMax = K2.time;\n  p.kickHit = false;', '  p.kickV = ((p.kickV | 0) + 1) % 3;\n  p.kickT = p.kickMax = K2.time;\n  p.kickHit = false;');
rep('    const ph = 1 - p.kickT / p.kickMax, B = RIG_ANIMS.Kick.bounds;\n    a = "Kick";', '    const ph = 1 - p.kickT / p.kickMax, B = RIG_ANIMS.Kick.bounds;\n    a = p.kickV && RIG_ANIMS["Kick" + (p.kickV + 1)] ? "Kick" + (p.kickV + 1) : "Kick";');
rep('  Melee: { n: 5, phases: ["anticipation", "smear", "hit", "follow", "recover"], fn: function(i) {', `  /* v29.32: pisão de frente (meia altura) */
  Kick2: { n: 5, phases: ["anticipation", "smear", "hit", "follow", "recover"], bounds: [0, 0.3, 0.42, 0.67, 0.8], fn: function(i) {
    const f = { x: 56, y: RIG_GA, a: 0 };
    return [
      { px: 61, py: 100, ta: 0.08, n: { x: 70, y: 103, a: 1.2 }, f },
      { px: 61, py: 100, ta: 0.02, n: { x: 78, y: 107, a: 0.9 }, f, smear: 1 },
      { px: 61, py: 100, ta: -0.04, n: { x: 84, y: 111, a: 0.6 }, f, smear: 2 },
      { px: 61, py: 100, ta: 0.0, n: { x: 79, y: 113, a: 0.5 }, f },
      { px: 60, py: 100, ta: -0.04, n: { x: 70, y: 119, a: 0.3 }, f }
    ][i];
  } },
  /* v29.32: chute baixo (canela), corpo inclinado pra frente */
  Kick3: { n: 5, phases: ["anticipation", "smear", "hit", "follow", "recover"], bounds: [0, 0.3, 0.42, 0.67, 0.8], fn: function(i) {
    const f = { x: 56, y: RIG_GA, a: 0 };
    return [
      { px: 61, py: 101, ta: 0.12, n: { x: 64, y: 112, a: 0.6 }, f },
      { px: 60, py: 102, ta: 0.2, n: { x: 74, y: 116, a: 0.3 }, f, smear: 1 },
      { px: 59, py: 103, ta: 0.26, n: { x: 84, y: 119, a: 0.1 }, f, smear: 2 },
      { px: 60, py: 102, ta: 0.18, n: { x: 78, y: 120, a: 0.2 }, f },
      { px: 61, py: 100, ta: 0.05, n: { x: 68, y: RIG_GA, a: 0.1 }, f }
    ][i];
  } },
  Melee: { n: 5, phases: ["anticipation", "smear", "hit", "follow", "recover"], fn: function(i) {`);
// golpes alternados
rep('  const Mw = MELEE[p.melee];\n  p.melT = p.melMax = Mw.time * (p.perks.corre ? 0.75 : 1);', '  const Mw = MELEE[p.melee];\n  p.melV = ANIM.prox(p.melee, p.melV);\n  p.melT = p.melMax = Mw.time * (p.perks.corre ? 0.75 : 1);');
rep('function meleePose(k, ph) {\n', 'function meleePose(k, ph) {\n  {\n    const q = ANIM.pose(k, ph);\n    if (q) return q;\n  }\n');
rep('  const pose = meleePose(k, ph);\n  const dir = (a) => [Math.cos(a) * f2, Math.sin(a)];', '  ANIM.v = p.melT > 0 ? p.melV | 0 : 0;\n  const pose = meleePose(k, ph);\n  const dir = (a) => [Math.cos(a) * f2, Math.sin(a)];');
rep('  const wd = dir(pose.wa), off2 = pose.two ? [hand[0] - wd[0] * 4, hand[1] - wd[1] * 4] : [fs[0] + f2 * 5, fs[1] + 3];', '  const wd = dir(pose.wa), off2 = pose.far ? [fs[0] + dir(pose.far.ad)[0] * pose.far.r, fs[1] + dir(pose.far.ad)[1] * pose.far.r + 2] : pose.two ? [hand[0] - wd[0] * 4, hand[1] - wd[1] * 4] : [fs[0] + f2 * 5, fs[1] + 3];');
// zumbis
rep('  z.at += dt * zAnimFps(z);\n', '  z.at += dt * zAnimFps(z) * ANIM.zvel(z);\n');
rep('  else fr = (z.at * (s.sub || 1) | 0) % s.n;\n  return [kk, fr, s];', '  else fr = ANIM.zfr(z, s);\n  return [kk, fr, s];');
// v29.33: corrida com variações (arrancada, tática, cansada) e estamina que rende mais
rep('const RIG_STAND = function(px, py, ta, nx, fx) {', `/* v29.33: variações de corrida. RUN2 = arrancada (passada longa, joelho alto, corpo bem pra frente),
   RUN3 = cansado (passada curta, cabeça baixa, balança mais), RUN4 = tática (quadril baixo, joelho dobrado, arma na frente) */
const RIG_RUN2 = { C: 72, B: 0.32, xc: 63, toe: 0.8, px: 60, py: 100, bob: 2, low: 0.17, lean: 0.42, leanB: 0.04, hd: -0.3,
  keys: [[0, -1, 0, 0.8], [0.28, -1.7, 15, 2], [0.52, -0.4, 15, 1.1], [0.8, 0.9, 8, 0], [1, 1, 0, -0.3]] };
const RIG_RUN3 = { C: 44, B: 0.44, xc: 63, toe: 0.45, px: 59, py: 102.5, bob: 3, low: 0.2, lean: 0.52, leanB: 0.08, hd: -0.65,
  keys: [[0, -1, 0, 0.5], [0.35, -1.3, 7, 1.2], [0.6, -0.3, 7, 0.7], [0.85, 0.8, 4, 0], [1, 1, 0, -0.2]] };
const RIG_RUN4 = { C: 58, B: 0.38, xc: 63, toe: 0.6, px: 60, py: 105, bob: 0.5, low: 0.17, lean: 0.16, leanB: 0.01, hd: 0.05,
  keys: [[0, -1.1, 0, 0.6], [0.3, -1.6, 12, 1.6], [0.55, -0.4, 12, 1], [0.8, 0.9, 6, 0], [1, 1.1, 0, -0.2]] };
const RIG_STAND = function(px, py, ta, nx, fx) {`);
rep(`  Run: { n: 12, stride: RIG_RUN.C, aim: 1, cyc: 1, fn: function(i, n) {
    return rigGait(i / n, RIG_RUN);
  } },`, `  Run: { n: 12, stride: RIG_RUN.C, aim: 1, cyc: 1, fn: function(i, n) {
    return rigGait(i / n, RIG_RUN);
  } },
  Run2: { n: 12, stride: RIG_RUN2.C, aim: 1, cyc: 1, fn: function(i, n) {
    return rigGait(i / n, RIG_RUN2);
  } },
  Run3: { n: 12, stride: RIG_RUN3.C, aim: 1, cyc: 1, fn: function(i, n) {
    return rigGait(i / n, RIG_RUN3);
  } },
  Run4: { n: 12, stride: RIG_RUN4.C, aim: 1, cyc: 1, fn: function(i, n) {
    return rigGait(i / n, RIG_RUN4);
  } },`);
rep('    const a = p.running ? "Run" : "Walk", RA = RIG_ANIMS[a];\n    setAnim(a);', '    const a = p.running ? ANIM.corre(p) : "Walk", RA = RIG_ANIMS[a];\n    setAnim(a);');
rep('  if (p.onGround && p.anim === "Run") {\n    const f2 = p.at | 0;', '  if (p.onGround && /^Run/.test(p.anim)) {\n    const f2 = p.at | 0;');
rep('      const a = b.running ? "Run" : "Walk", RA = RIG_ANIMS[a];', '      const a = b.running ? ANIM.corre(b) : "Walk", RA = RIG_ANIMS[a];');
rep('    runMult: 1.32,', '    runMult: 1.42,');
rep('    stamina: { max: 100, drain: 24, regen: 22, delay: 0.6, minToRun: 18, kickCost: 8 }', '    stamina: { max: 100, drain: 11, regen: 28, delay: 0.45, minToRun: 12, kickCost: 8 }');
// v29.35: cano encostado na parede não atira do outro lado. Se a parede está entre o corpo e a boca do cano,
// o tiro sai do ponto onde o cano entra na parede (bate nela na hora, com faísca)
rep('  const gp = gunPoints(p), [mx, my] = gp.muz, pan = (mx - S.cam.x) / VW * 2 - 1;\n  p.recA = rec1;', `  const gp = gunPoints(p);
  let [mx, my] = gp.muz;
  {
    const bx = p.x, by = gp.gy, ux = mx - bx, uy = my - by, L = Math.hypot(ux, uy);
    if (L > 0.5) {
      const t = wallT(bx, by, ux / L, uy / L);
      if (t < L) {
        const k = Math.max(0, t - 1) / L;
        mx = bx + ux * k;
        my = by + uy * k;
      }
    }
  }
  const pan = (mx - S.cam.x) / VW * 2 - 1;
  p.recA = rec1;`);
// v29.35: horda sem empurrão escada acima e no máximo 2 no mesmo espaço (HORDA, horda.js)
rep(`    const L = ONL.guest() ? [] : S.zs.filter((z) => z.state === "in" && z.onGround);
    const i0 = M().inner;
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const a = L[i], b = L[j];
      if (Math.abs(a.gy - b.gy) > 4) continue;
      const d = b.x - a.x, min = (a.w + b.w) * CONFIG.crowd.space;
      if (Math.abs(d) < min) {
        const push = (min - Math.abs(d)) / 2 * (d >= 0 ? 1 : -1) || (Math.random() < 0.5 ? -0.5 : 0.5);
        a.x = clamp(a.x - push, i0[0], i0[1]);
        b.x = clamp(b.x + push, i0[0], i0[1]);
      }
    }`, `    const L = ONL.guest() ? [] : S.zs.filter((z) => z.state === "in" && z.onGround);
    HORDA.passo(L, dt, M().inner, CONFIG.crowd.space);`);
// v29.36: nuvens lentas e sutis. Antes a posição era S.t * vel * vento: quando o vento ou a tempestade mudavam
// (rodada adiantada troca o clima), a nuvem pulava e corria proporcional ao tempo de partida. Agora a distância é
// acumulada quadro a quadro (NUV.d) com o vento suavizado, e as velocidades caíram
rep(`    const w = (AMB.wind || 1) * (st.wx === "storm" ? 1 + 2 * K : 1);
    if (QFX.parallax()) {`, `    const w = NUV.passo((AMB.wind || 1) * (st.wx === "storm" ? 1 + 0.6 * K : 1));
    if (QFX.parallax()) {`);
rep(`        tile(g2, cl, S.t * 3 * w + camX * 0.04 + 300, 34, 640);`, `        tile(g2, cl, NUV.d * 1.6 + camX * 0.04 + 300, 34, 640);`);
rep(`        tile(g2, cl, S.t * 7 * w + camX * 0.08, 2, 640);`, `        tile(g2, cl, NUV.d * 3 + camX * 0.08, 2, 640);`);
rep(`// ===== SCN (v27.3): cenário de fundo por código.`, `// v29.36: nuvem andando: distância acumulada (não salta quando o vento muda), vento suavizado em ~8 s
const NUV = { d: 0, w: 1, t: -1, de: null,
  passo(alvo) {
    if (this.de !== S) { this.de = S; this.t = S.t; this.w = alvo; }
    const dt = Math.max(0, Math.min(0.1, S.t - this.t));
    this.t = S.t;
    this.w += (alvo - this.w) * Math.min(1, dt / 8);
    this.d += dt * this.w;
    return this.w;
  }
};
// ===== SCN (v27.3): cenário de fundo por código.`);
// v29.36: móveis/objetos do cenário que não marcavam o pé (FOOT): os props Ink caíam em cima deles nos outros mapas
// (moto na frente do carro com lona). Larguras medidas desenhando cada um num canvas vazio
rep(`    car: [1, 2, () => 170]
  };`, `    car: [1, 2, () => 170],
    trashBags: [2, 3, () => 33, -2], burnedCar: [2, 3, () => 179], tireBurn: [2, 3, () => 82, -2], plantPot: [2, 3, () => 16, -1],
    grill: [1, 2, () => 30], floorFan: [1, 2, () => 21], barberChair: [1, 2, () => 20], drum: [1, 2, () => 14], lowTable: [1, 2, (a) => a[3] || 34],
    narguile: [1, 2, () => 19, 2], tarpCar: [1, 2, () => 118, 1], bambooGoal: [1, 2, () => 47]
  };`);
// v29.36: mesinha de bar da Lapa vira a mesa Ink, com as cadeiras de lado olhando pra ela
rep(`  function lpTableSet(c, x, yb, col) {
    P.r(c, x, yb - 26, 26, 3, O_);`, `  function lpTableSet(c, x, yb, col) {
    if (INK.troca(c, "mesa-bar", x + 13, yb)) {
      plasticChair(c, x - 14, yb, col);
      plasticChair(c, x + 30, yb, col);
      return;
    }
    P.r(c, x, yb - 26, 26, 3, O_);`);
// versão e cache
s = s.replace(/QZ_VERSION\s*=\s*'[^']*'/, "QZ_VERSION='29.32'");
s = s.replace(/QZ_NOTE='[^']*'/, "QZ_NOTE='Adega em 2.5D: chão em perspectiva, paredes com espessura, sombras e grafites novos'");
fs.writeFileSync(F, s);
{
  const sw = path.join(path.dirname(F), 'sw.js');
  if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[^"]*"/, 'const CACHE = "qz-v29.32"'));
}
