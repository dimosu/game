// v29.67: efeitos visuais em sprite (explosão, fogo, clarão, sangue, golpe, poeira, bebida, bônus, upgrade), iguais no online.
// Arte: Super Pixel Effects Gigapack, Will Tice / unTied Games. Atlas: tools/efeitos/gerar.py -> media/fx/efeitos.webp + atlas.json.
// Publicada como v29.72 (v29.69 a v29.71 entraram antes); os arquivos guardam o número antigo. Roda depois do v29.68 (estúdio de armas, no ar como v29.71).
// Uso: node tools/patches/v29.67-efeitos.js index.html [versão-nova]
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.72', DIR = path.join(__dirname, 'v29.67-efeitos');
let s = fs.readFileSync(F, 'utf8');
if (s.includes('const FXP = (')) throw new Error('v29.67 já aplicado');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('esperava 1 ocorrência (' + n + '): ' + a.slice(0, 200)); s = s.replace(a, () => b); };
const depois = (a, b) => rep(a, a + b);

// módulo
rep('function boom(x, y, r, small) {', fs.readFileSync(path.join(DIR, 'fxp.js'), 'utf8').replace('/*ATLAS*/{}', () => fs.readFileSync(path.join(DIR, 'atlas.json'), 'utf8')) + 'function boom(x, y, r, small) {');
depois('  S.booms = [];\n', '  FXP.limpa();\n');
depois('  updateSlashes(dt);\n  ambUpdate(dt);\n', '  FXP.tick(dt);\n');

// desenho: poeira antes da luz, o resto depois
depois('  drawPuffs(g);\n', '  FXP.draw(g, true);\n');
depois('  drawBooms(g);\n  drawSlashes(g);\n', '  FXP.draw(g);\n');

// explosão, fogo e clarão
depois('  S.booms.push({ x, y, r, t: 0, life: small ? 0.55 : 0.9, seed: Math.random() * 1e4 | 0, fy, small: !!small });\n', '  FXP.explosao(S.booms[S.booms.length - 1]);\n');
rep('  for (const b of S.booms) {\n    const k =', '  for (const b of S.booms) {\n    if (FXP.anel(c, b)) continue;\n    const k =');
rep('    if (!f2.c) continue;\n    for (let i = 0; i < f2.c.length; i++) {', '    if (!f2.c || FXP.on()) continue;\n    for (let i = 0; i < f2.c.length; i++) {');
rep('  if (f2.t > 0.05) return;\n  const sp = flashSpr(f2.k, f2.v);', '  if (FXP.clarao(g2, f2, x, y)) return;\n  if (f2.t > 0.05) return;\n  const sp = flashSpr(f2.k, f2.v);');

// acertos
rep('    if (src !== "block") goreHit(z, hx, hy, ang, src, head, S.hitW);', '    if (src !== "block") goreHit(z, hx, hy, ang, src, head, S.hitW);\n    FXP.acerto(z, hx, hy, ang, src, head, z.hp <= 0);');
rep('    if (stop === end && end < range) for (let k = 0; k < 4; k++)', '    if (stop === end && end < range) FXP.parede(mx + dx * end, my + dy * end, a);\n    if (stop === end && end < range) for (let k = 0; k < 4; k++)');
depois('end = Math.min(w.range || 720, wallT(mx, my, dx, dy));\n', '        if (end < (w.range || 720)) FXP.parede(mx + dx * end, my + dy * end, aa);\n');
depois('    if (z.state !== "dead") { kickKnock(z, p.face); ONL.kickOut(z, p.face); }\n', '    FXP.chute(z.x - p.face * 6, z.y - z.h * 0.45, p.face);\n');
depois('      if (Mk.arc || Mk.thrust) S.slashes.push({ x: p.x, y: p.y, f: p.face, k: p.melee, t: 0 });\n', '      FXP.corte(p, p.face, p.melee);\n');
rep('    const M_ = MELEE[s.k], k = s.t / 0.17, [sx, sy] = shoulder(p);\n', '    const M_ = MELEE[s.k], k = s.t / 0.17, [sx, sy] = shoulder(p);\n    if (!M_.thrust && FXP.on()) continue;\n');
rep('function hurtActor(a, d, kb) {\n', 'function hurtActor(a, d, kb) {\n  FXP.garra(a);\n');
rep('if (S.player && !S.player.dead) hurtPlayer(e[1], e[2]); return; }', 'if (S.player && !S.player.dead) { FXP.garra(S.player); hurtPlayer(e[1], e[2]); } return; }');
depois('    d.dps = Math.max(d.dps || 0, dmg * T.dot);\n', '    FXP.estado(z, t, T.time);\n');
depois('for (let i = 0; i < 18; i++) S.parts.push({ x, y, vx: rnd(-150, 150), vy: rnd(-170, 30), life: 0.4, max: 0.4, col: pick(["#ffe08a", "#ff8a1e", "#ff4a1e", "#fff"]), sz: 2, g: 300 });\n', '    FXP.toca("expQ", x, y, { fps: 20 });\n');
depois('        for (let i = 0; i < 10; i++) S.parts.push({ x: q.x, y: q.y, vx: rnd(-120, 120), vy: rnd(-120, 60), life: 0.4, max: 0.4, col: "#7dff6a", sz: 1, g: 200 });\n', '        FXP.raio(q.x, q.y, "#7dff6a");\n');
depois('      S.acids.push({ x: q.x, y: gy, w: 38, t: 5, tick: 0 });\n', '      FXP.acido(q.x, gy - 8);\n');
depois('    S.dyn.push({ x: o.x + 10, y: o.y - 9, r: 40, c: "#9ff4ff", i: 0.9, life: 0.12 });\n', '    FXP.raio(o.x + 10, o.y - 9, "#9ff4ff", 0.6);\n');

// movimento, compras e bônus
depois('  for (let i = 0; i < 6; i++) S.parts.push({ x: p.x - p.dodgeDir * 6, y: p.y - 1, vx: -p.dodgeDir * rnd(30, 90), vy: rnd(-30, -5), life: 0.35, max: 0.35, col: "#8a8378", sz: 1, g: 120, smoke: 1 });\n', '  if (p.onGround) FXP.pisa(p.x - p.dodgeDir * 8, p.y, p.dodgeDir);\n');
depois('  if (wasAir && p.onGround && fallV > 200) {\n    p.land = 0.09;\n', '    if (fallV > 320) FXP.pisa(p.x, p.y, p.face);\n');
depois('      addPerk(it.pk.id);\n      SFX.perk(it.pk.id);\n', '      FXP.bebida(S.player, it.pk.id);\n');
depois('      S.pap = { until: S.t + 2.2 };\n', '      FXP.evolui(p, nx_);\n');
rep('function takePow(pw) {\n', 'function takePow(pw) {\n  FXP.bonus(pw);\n');
rep('function bossDefeated(z) {\n', 'function bossDefeated(z) {\n  FXP.chefe(z);\n');
rep('  UI.toast("LEVANTOU!", "#7dff6a");\n', '  UI.toast("LEVANTOU!", "#7dff6a");\n  FXP.levanta(p);\n');
rep('  UI.toast("SEGUNDA CHANCE!", "#7dff6a");\n', '  UI.toast("SEGUNDA CHANCE!", "#7dff6a");\n  FXP.levanta(p);\n');
rep('      if (t === S.player) UI.toast(who.name + " TE LEVANTOU!", "#7dff6a");\n', '      FXP.vaiLevanta(t);\n      if (t === S.player) UI.toast(who.name + " TE LEVANTOU!", "#7dff6a");\n');
rep('if (wasDown && !(b.down > 0) && !a[12]) { b.rev = 0;', 'if (wasDown && !(b.down > 0) && !a[12]) { b.rev = 0; FXP.vaiLevanta(b);');

// portas: jeito de abrir (mão, chute, ombro, erguer) com animação do personagem
rep("      S.cam.shake = 3;\n      for (let i = 0; i < 20; i++) S.parts.push({ x: it.d.x + rnd(-30, 30), y: it.d.y - rnd(0, 60), vx: rnd(-100, 100), vy: rnd(-150, 0), life: 0.6, max: 0.6, col: \"#9a9488\", sz: 2, g: 500 });\n", "      FXP.porta(p, it.d);\n");
rep("    const d = (M().doors || []).find((x) => x.id === id);\n    if (d) {\n      S.cam.shake", "    const d = (M().doors || []).find((x) => x.id === id);\n    if (d) {\n      FXP.portaRede(d);\n      S.cam.shake");
rep("      f.ini = f.fim = f.bateu = 0;\n      return;\n    }\n", "      f.ini = f.fim = f.bateu = 0;\n      f.em = f.ladoP = 0;\n      f.modo = void 0;\n      return;\n    }\n    if (!f.ini && f.em > S.t && f.em < S.t + 1) return; // o personagem ainda está no gesto\n    const calma = f.modo !== 1 && f.modo !== 2;\n");
rep("        f.lado = p && p.x > d.x ? -1 : 1;", "        f.lado = f.ladoP || (p && p.x > d.x ? -1 : 1);");
rep("        f.v = 2;\n        som(st === \"door\" ? \"range\" : \"corre\", d);", "        f.v = calma ? 2 : 15; // chute e ombro escancaram\n        if (f.modo === void 0) som(st === \"door\" ? \"range\" : \"corre\", d);");
rep("      f.v += ((1 - f.a) * C.k - f.v * C.amort) * dt;", "      f.v += ((1 - f.a) * C.k * (f.modo === 0 ? 0.4 : 1) - f.v * C.amort) * dt;");
rep("      if (!f.ini) { f.ini = 1; som(\"enrola\", d); }\n      if (!f.fim) f.v = Math.min(C.max, f.v + C.acel * dt);", "      if (!f.ini) { f.ini = 1; som(\"enrola\", d); if (!calma) f.v = 170; }\n      if (!f.fim) f.v = Math.min(calma ? C.max : 280, f.v + C.acel * dt);");
rep("  return { CFG, draw, boom };\n})();\n\n// ===== GIB", "  /** Marca como a porta vai abrir: modo (0 mão, 1 chute, 2 ombro, 3 erguer), lado e segundos até ceder. */\n  function abre(d, modo, lado, seg) { const f = fx(d); if (f.ini) return; f.modo = modo; f.ladoP = lado; f.em = S.t + seg; }\n  return { CFG, draw, boom, abre };\n})();\n\n// ===== GIB");
rep("  Melee: { n: 5, phases:", `  /* v29.67: abrir porta com a mão, no ombro e erguer porta de aço */
  Empurra: { n: 5, fn: function(i) {
    return RIG_STAND([61, 62, 64, 65, 62][i], [100, 100, 101, 101, 100][i], [0.02, 0.08, 0.2, 0.24, 0.06][i], [67, 69, 74, 74, 68][i], 53);
  } },
  Ombro: { n: 5, fn: function(i) {
    return [
      { px: 57, py: 103, ta: -0.12, n: { x: 66, y: RIG_GA, a: 0 }, f: { x: 48, y: RIG_GA, a: 0 } },
      { px: 64, py: 102, ta: 0.42, n: { x: 76, y: 121, a: 0.1 }, f: { x: 49, y: 124, a: 0.5 } },
      { px: 67, py: 103, ta: 0.56, n: { x: 78, y: RIG_GA, a: 0 }, f: { x: 50, y: 123, a: 0.6 } },
      { px: 66, py: 102, ta: 0.38, n: { x: 78, y: RIG_GA, a: 0 }, f: { x: 52, y: 124, a: 0.4 } },
      { px: 62, py: 100, ta: 0.1, n: { x: 70, y: RIG_GA, a: 0 }, f: { x: 53, y: RIG_GA, a: 0 } }
    ][i];
  } },
  Ergue: { n: 5, fn: function(i) {
    return RIG_STAND([59, 59, 60, 61, 61][i], [106, 111, 104, 99, 99][i], [0.35, 0.55, 0.25, -0.08, 0][i], [70, 71, 70, 69, 67][i], [51, 50, 51, 52, 52][i]);
  } },
  Melee: { n: 5, phases:`);
rep("  } else if (p.kickT > 0) {\n    const ph = 1 - p.kickT / p.kickMax, B =", "  } else if (FXP.corpoPorta(p)) {\n    [a, f] = FXP.corpoPorta(p);\n  } else if (p.kickT > 0) {\n    const ph = 1 - p.kickT / p.kickMax, B =");
rep("  const relTilt = p.relT > 0 ? ANIM.tilt(p) : 0;", "  const relTilt = (p.relT > 0 ? ANIM.tilt(p) : 0) + FXP.armaPorta(p);");
rep("  if (p.relT > 0) sup = ANIM.mao(p, gp);\n", "  if (p.relT > 0) sup = ANIM.mao(p, gp);\n  sup = FXP.maoPorta(p, sup);\n");
rep("  const farH = drawArm(c, fs, off2, A, true);", "  const farH = drawArm(c, fs, FXP.maoPorta(p, off2), A, true);");
rep("* (p.kickT > 0 ? 0.35 : 1);", "* (p.kickT > 0 || p.portaT > 0 ? 0.35 : 1);");

// mais efeitos e sons do 400 Sounds Pack (Chequered Ink, CC0): tools/som/pacote400.py
rep('  UI.toast("+VIDA", "#7dff6a");\n  SFX.power();\n', '  UI.toast("+VIDA", "#7dff6a");\n  FXP.cura(p);\n');
rep("      SFX.perk();\n      UI.mission(m);", "      FXP.missao();\n      UI.mission(m);");
rep("function cutStart(z, name, sub) {\n", "function cutStart(z, name, sub) {\n  FXP.chefeVem(z);\n");
rep("    S.dyn.push({ x, y, r: r * 2.2, c: col, i: 1, life: 0.25 });\n", "    S.dyn.push({ x, y, r: r * 2.2, c: col, i: 1, life: 0.25 });\n    FXP.fogos(x, y, col, sub);\n");
rep("b.out = 0; b.x = a[1]; b.y = a[2]; puff(b); }", "b.out = 0; b.x = a[1]; b.y = a[2]; puff(b); FXP.volta(b); }");
rep("      S.box.t = 0;\n      SFX.box();\n", "      S.box.t = 0;\n      SFX.box();\n      FXP.geladeira(M().box, 0);\n");
rep('      b.rk = "blue";\n', '      b.rk = "blue";\n      FXP.geladeira(M().box, 1);\n');
rep("  S.player.lastBought = null;\n  UI.shopOpen();", "  S.player.lastBought = null;\n  FXP.som(\"k_mochila\", S.player.x, 0.8, { rev: 0 });\n  UI.shopOpen();");
rep("  S.shopOpen = false;\n  equipLastBought();\n  UI.shopExit();", "  S.shopOpen = false;\n  equipLastBought();\n  FXP.som(\"k_fecha\", S.player.x, 0.8, { rev: 0 });\n  UI.shopExit();");
rep('    if (it.k === "trava") { SFX.deny(); return; }', '    if (it.k === "trava") { SFX.deny(); FXP.som("k_trancada", it.d.x, 1); return; }');
rep('c.t === "alavanca" ? SFX.clang() : SFX.click ? SFX.click() : SFX.nail(); }', 'FXP.som(c.t === "alavanca" ? "k_alavanca" : c.t === "botao" ? "k_botao" : "k_liga", c.x, 1); if (c.t === "alavanca") SFX.clang(); }');
rep("  SFX.whoosh(false);\n  for (let i = 0; i < 6; i++)", "  SFX.whoosh(false);\n  FXP.som(\"k_pulo\", p.x, 0.35);\n  for (let i = 0; i < 6; i++)");
rep("  const LOGO = /^(passo_", "  const LOGO = /^(k_|passo_");
rep('  // zumbi arrancando tábua da barricada\n', '  // portas: o som gravado por cima do sintetizado (que fica de reserva)\n  const porta0 = SFX.porta;\n  SFX.porta = function (k, pan) { const o = { pan, cat: "porta", max: 3 }; if (k === "enrola") porta0.call(SFX, k, pan); if (!play({ range: "k_range", corre: "k_portao", bate: "k_encosta", enrola: "k_ergue" }[k], Object.assign(o, { vol: k === "bate" ? 0.6 : 0.8, gap: 0.2 }))) porta0.call(SFX, k, pan); };\n  // zumbi arrancando tábua da barricada\n');

rep("  function equip(k) {\n", "  function equip(k) {\n    if (window.SOM) SOM.play(\"k_veste\", { max: 1, vol: 0.8, rev: 0 });\n");
// rede
rep('    mz(d, solta) {', '    fx(d) { if (live()) send(-1, { k: "fx", d }); },\n    fxDireto: () => !viaRelay(),\n    mz(d, solta) {');
rep('      case "mz": try {', '      case "fx": try { FXP.rede(m.d, pup(who)); } catch (e) { console.warn("fx", e); } break;\n      case "mz": try {');

// créditos (a licença do pacote pede)
rep('<p>Desenvolvimento e visuais: <b>Amplitude Lab</b></p>', '<p>Desenvolvimento e visuais: <b>Amplitude Lab</b></p>\n      <p>Efeitos em pixel: <b>Super Pixel Effects Gigapack</b>, Will Tice / unTied Games (untiedgames.com)</p>\n      <p>Sons de porta, golpe e bônus: <b>400 Sounds Pack</b>, Chequered Ink (CC0)</p>');

// novidades: vídeo da atualização na tela inicial e no aviso de versão nova
rep('  <button id="bFeed" class="yo">FEEDBACK</button>', '  <button id="bNov" class="yo hidden" type="button">NOVIDADES</button>\n  <button id="bFeed" class="yo">FEEDBACK</button>');
rep('for (const id of ["bHelp", "bFeed", "ntBell"]) { const b = $q(id); if (b) TR.append(b); }', 'for (const id of ["bNov", "bHelp", "bFeed", "ntBell"]) { const b = $q(id); if (b) TR.append(b); }');
rep('<button id="qzUpdGo">ATUALIZAR AGORA</button>', '<button id="qzUpdNov" class="hidden" type="button">VER NOVIDADES</button><button id="qzUpdGo">ATUALIZAR AGORA</button>');
rep('    $("qzUpdGo").onclick = () => qzReload(m[1]);', '    $("qzUpdGo").onclick = () => qzReload(m[1]);\n    if (window.NOVI) NOVI.aviso(m[1]);');
rep('      if (this.want !== k || document.hidden) return 0;', '      if (this.want !== k || document.hidden || this.cala) return 0;');
rep('    duck(v, sec) {', '    // música calada enquanto o vídeo de novidades toca\n    calaMusica(v) { MUS.cala = !!v; MUS.apply(); },\n    volGeral: () => MIX.g,\n    duck(v, sec) {');
{
  const i = s.lastIndexOf('</body>'), j = s.lastIndexOf('</head>', i);
  if (i < 0 || j < 0) throw new Error('fim do index não achado');
  s = s.slice(0, j) + '<style>\n' + fs.readFileSync(path.join(DIR, 'novidades.css'), 'utf8') + '</style>\n' + s.slice(j, i) + fs.readFileSync(path.join(DIR, 'novidades.js'), 'utf8') + s.slice(i);
}

const m = s.match(/QZ_VERSION='([\d.]+)'/);
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='Efeitos e sons novos, e portas no chute, no ombro ou na mão'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
