// v29.67: efeitos visuais em sprite (explosão, fogo, clarão, sangue, golpe, poeira, bebida, bônus, upgrade), iguais no online.
// Arte: Super Pixel Effects Gigapack, Will Tice / unTied Games. Atlas: tools/efeitos/gerar.py -> media/fx/efeitos.webp + atlas.json.
// Uso: node tools/patches/v29.67-efeitos.js index.html [versão-nova]
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.67', DIR = path.join(__dirname, 'v29.67-efeitos');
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

// rede
rep('    mz(d, solta) {', '    fx(d) { if (live()) send(-1, { k: "fx", d }); },\n    fxDireto: () => !viaRelay(),\n    mz(d, solta) {');
rep('      case "mz": try {', '      case "fx": try { FXP.rede(m.d, pup(who)); } catch (e) { console.warn("fx", e); } break;\n      case "mz": try {');

// créditos (a licença do pacote pede)
rep('<p>Desenvolvimento e visuais: <b>Amplitude Lab</b></p>', '<p>Desenvolvimento e visuais: <b>Amplitude Lab</b></p>\n      <p>Efeitos em pixel: <b>Super Pixel Effects Gigapack</b>, Will Tice / unTied Games (untiedgames.com)</p>');

const m = s.match(/QZ_VERSION='([\d.]+)'/);
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='Efeitos novos: explosão, fogo, tiro, sangue, golpe e bônus'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
