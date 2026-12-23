// v29.51: o que faltava aparecer no multijogador (pedido do dono 21/12).
//   - GALÃO: no online o galão chutado voa e rola igual ao solo, nos dois aparelhos.
//       * quem chuta manda o estado do galão (posição, velocidade, giro, armado) pra todo mundo (mensagem "dyn", "k");
//       * o ANFITRIÃO manda nas explosões: tiro/explosão do convidado num galão vira pedido ("h") pro anfitrião,
//         o anfitrião acende o pavio ("f") e explode ("x"); o convidado só mostra, com o dano já decidido no anfitrião
//         (S.netApply: nada de "acertei o zumbi" em dobro, nem do fogo que sobra no chão);
//       * a cada 0,3 s o anfitrião corrige a posição dos galões que estão rolando ("s"), menos o que você acabou de chutar.
//   - TIRO DO PARCEIRO: clarão de verdade na boca do cano (o mesmo do seu tiro), rastro na cor da arma
//     (roxa, dourada, diamante = laser azul), um rastro por chumbo na escopeta, cápsula caindo e fumaça;
//     RPG/bazuca/gambiarra do parceiro mostram o foguete/raio voando e a explosão (só visual: o dano é de quem atirou).
//   - AURA: o parceiro com item raro/lendário aparece com a aura roxa/dourada (e faíscas), igual a você.
//   - Skins de arma do parceiro vêm da v29.49 (PR #77, no ar): cada um vê as skins que o outro escolheu.
// Uso: node tools/patches/v29.51-multi-efeitos.js index.html sw.js
const fs = require('fs');
const F = process.argv[2], SW = process.argv[3];
let s = fs.readFileSync(F, 'utf8');
const rep = (a, b) => {
  const c = s.split(a).length - 1;
  if (c !== 1) throw new Error('count ' + c + ' ' + a.slice(0, 90));
  s = s.split(a).join(b);
};
const HAS = 'typeof ONL !== "undefined" && ONL.';

// ---------------------------------------------------------------- aura do parceiro
// AURA.drawPlayer ganha a folha de quem está sendo desenhado (bot/parceiro usam a deles; você usa a sua)
rep('  function drawPlayer(c, p, key, fr) {\n    if (!cur || !cur.aura || p.dead) return;\n    const k0 = key.split("~")[0], an = k0.slice(k0.indexOf("_b") + 2), im = cur.aura[an];',
  '  function drawPlayer(c, p, key, fr, who) {\n    const C = who === void 0 ? cur : who;\n    if (!C || !C.aura || p.dead) return;\n    const k0 = key.split("~")[0], an = k0.slice(k0.indexOf("_b") + 2), im = C.aura[an];');
rep('    if (cur.auraT === 2 && !(typeof fxReduced === "function" && fxReduced())) sparks(c, 0, 0, 1, t);',
  '    if (C.auraT === 2 && !(typeof fxReduced === "function" && fxReduced())) sparks(c, 0, 0, 1, t);');
rep('  if (!p.bot) AURA.drawPlayer(c, p, bodyKey(p), bodyFrame(p));',
  '  AURA.drawPlayer(c, p, bodyKey(p), bodyFrame(p), p.bot ? p.lk || null : void 0);');
// folhas do parceiro também montam a aura (na fila ociosa, depois do corpo)
rep('    const c = { sheets: {}, img: {}, L, E, key: "bot:" + id, pending: Object.keys(RIG_ANIMS).map((n) => [n, 0]) };',
  '    const c = { sheets: {}, img: {}, L, E, key: "bot:" + id, pending: Object.keys(RIG_ANIMS).map((n) => [n, 0]) };\n' +
  '    try { if (AURA.has(AURA.parts(E))) c.pending.push(...Object.keys(RIG_ANIMS).filter((n) => n !== "Dead").map((n) => [n, "aura"])); } catch (e) {}');

// ---------------------------------------------------------------- clarão de mais de um atirador
rep('function drawMuzzle(g2, camX, oy) {\n  const f2 = S.mfl;\n  if (!f2) return;',
  'function drawMuzzle(g2, camX, oy) {\n  if (S.mfls) for (const f of S.mfls) drawMuzzle1(g2, camX, oy, f);\n  drawMuzzle1(g2, camX, oy, S.mfl);\n}\n' +
  '// v29.51: um clarão (o seu fica em S.mfl; os dos parceiros em S.mfls)\nfunction drawMuzzle1(g2, camX, oy, f2) {\n  if (!f2) return;');
rep('  if (S.mfl) {\n    S.mfl.t += dt;\n    if (S.mfl.t > 0.08) S.mfl = null;\n  }',
  '  if (S.mfl) {\n    S.mfl.t += dt;\n    if (S.mfl.t > 0.08) S.mfl = null;\n  }\n' +
  '  if (S.mfls && S.mfls.length) {\n    for (const f of S.mfls) f.t += dt;\n    S.mfls = S.mfls.filter((f) => f.t <= 0.08);\n  }');
rep('  S.mfl = null;\n  S.sprays = [];', '  S.mfl = null;\n  S.mfls = [];\n  S.sprays = [];');

// ---------------------------------------------------------------- tiro do parceiro
rep(`  function shotFx(b, sh) {
    if (!b || b.out) return;
    const w = WEAP[sh[1]] || WEAP.pistol, a = sh[0];
    let mx = b.x + b.face * 16, my = b.y - 40;
    try { const gp = gunPoints(b); if (gp && gp.muz) { mx = gp.muz[0]; my = gp.muz[1]; } } catch (e) {}
    const dx = Math.cos(a), dy = Math.sin(a), end = Math.min(w.range || 720, wallT(mx, my, dx, dy));
    S.tracers.push({ x0: mx, y0: my, x1: mx + dx * end, y1: my + dy * end, life: 0.05, laser: 0, col: "#ffe08a" });
    S.dyn.push({ x: mx, y: my, r: 40, c: "#ffc46a", i: 1, life: 0.06 });
    b.flashT = 0.05;`,
`  function shotFx(b, sh) {
    if (!b || b.out) return;
    const id = WEAP[sh[1]] ? sh[1] : "pistol", w = WEAP[id], a = sh[0];
    let mx = b.x + b.face * 16, my = b.y - 40, hand = null;
    try { const gp = gunPoints(b); if (gp && gp.muz) { mx = gp.muz[0]; my = gp.muz[1]; hand = gp.hand; } } catch (e) {}
    const cw = (b.ws && b.ws[1]) || {}, rk = cw.id === id ? cw.rk : "white";
    // v29.51: clarão de verdade (o mesmo do seu tiro), sem apagar o seu
    try {
      const mine = S.mfl;
      muzzleFlash(id, w.kind, mx, my, a);
      if (S.mfl && S.mfl !== mine) { (S.mfls = S.mfls || []).push(S.mfl); if (S.mfls.length > 6) S.mfls.shift(); }
      S.mfl = mine;
    } catch (e) { S.dyn.push({ x: mx, y: my, r: 40, c: "#ffc46a", i: 1, life: 0.06 }); }
    if (hand && w.kind !== "rocket" && w.kind !== "ray") S.parts.push({ x: hand[0], y: hand[1] - 2, vx: -b.face * rnd(40, 80), vy: -rnd(80, 140), life: 1.2, max: 1.2, col: w.kind === "shotgun" ? "#c0262a" : "#d4a634", sz: 1, g: 600, bounce: 1, fy: groundBelow(hand[0], hand[1]) });
    if (w.proj) {
      // foguete/raio do parceiro: só aparece (o dano é decidido no aparelho de quem atirou)
      const sp = w.proj === "rocket" ? 420 : 640;
      S.projs.push({ k: w.proj, x: mx, y: my, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 2.5, hit: new Set(), dmg: 0, rk, fx: 1 });
    } else {
      const dia = rk === "diamond", col = dia ? "#7ff3ff" : rk === "gold" ? "#ffcf3a" : rk === "purple" ? "#d08aff" : w.kind === "shotgun" ? "#ffd27a" : "#fff1b8";
      const n = Math.max(1, Math.min(8, w.pellets || 1));
      for (let i = 0; i < n; i++) {
        const aa = n > 1 ? a + rnd(-w.spread, w.spread) : a, dx = Math.cos(aa), dy = Math.sin(aa), end = Math.min(w.range || 720, wallT(mx, my, dx, dy));
        S.tracers.push({ x0: mx, y0: my, x1: mx + dx * end, y1: my + dy * end, life: dia ? 0.09 : 0.05, max: dia ? 0.09 : void 0, laser: dia ? 1 : 0, col });
      }
    }
    b.flashT = 0.05;`);

// projétil só de enfeite (fx): não fere zumbi, não acende galão, e a explosão é só visual
rep('      if (z.state === "dead" || q.hit.has(z)) continue;\n      const b = zBox(z);',
  '      if (z.state === "dead" || q.hit.has(z) || (q.fx && q.k === "ray")) continue;\n      const b = zBox(z);');
rep('    for (const o of S.dynp) if (o.alive && rayBox(q.x, q.y, dx, dy, o.x, o.y - o.h, o.x + o.w, o.y) <= 1) {',
  '    for (const o of S.dynp) if (o.alive && !(q.fx && q.k === "ray") && rayBox(q.x, q.y, dx, dy, o.x, o.y - o.h, o.x + o.w, o.y) <= 1) {');
rep('        S.dmgRk = q.rk;\n        explode(q.x, q.y, CONFIG.explosives.rocket.r, q.dmg, CONFIG.explosives.rocket.player);\n        S.dmgRk = void 0;',
  '        S.dmgRk = q.rk;\n        S.fxOnly = q.fx ? 1 : 0;\n        try { explode(q.x, q.y, CONFIG.explosives.rocket.r, q.dmg, CONFIG.explosives.rocket.player); } finally { S.fxOnly = 0; }\n        S.dmgRk = void 0;');
rep('function explode(x, y, r, dmg, pd = 20) {\n  try {\n    PORTA.boom(x, y, r);\n  } catch (e) {}\n  try {\n    FIS.boom(x, y, r);\n  } catch (e) {',
  'function explode(x, y, r, dmg, pd = 20) {\n  const fo = !!S.fxOnly;\n  try {\n    if (!fo) PORTA.boom(x, y, r);\n  } catch (e) {}\n  try {\n    if (!fo) FIS.boom(x, y, r);\n  } catch (e) {');
rep('  for (const o of S.dynp) if (o.alive && Math.hypot(o.x - x, o.y - o.h / 2 - y) < r + o.w / 2) dynHit(o, 999, x);\n  const E = CONFIG.explosives;\n  for (const z of S.zs) {\n    if (z.state === "dead") continue;',
  '  if (!fo) for (const o of S.dynp) if (o.alive && Math.hypot(o.x - x, o.y - o.h / 2 - y) < r + o.w / 2) dynHit(o, 999, x);\n  const E = CONFIG.explosives;\n  if (!fo) for (const z of S.zs) {\n    if (z.state === "dead") continue;');
rep('  const p = S.player, pr2 = r * E.playerFrac;\n  if (p && !p.dead) {',
  '  const p = S.player, pr2 = r * E.playerFrac;\n  if (p && !p.dead && !fo) {');

// ---------------------------------------------------------------- galão pela rede
rep('// Só nos mapas já revisados (PROF.ON). No online os galões ficam parados (cada aparelho tem os seus).',
  '// Só nos mapas já revisados (PROF.ON). No online (v29.51) o galão voa igual: quem chuta manda o estado, o anfitrião manda nas explosões.');
rep('  const pode = () => on() && !(typeof ONL !== "undefined" && ONL.live && ONL.live());',
  '  const pode = () => on();\n  const conv = () => ' + HAS + 'guest && ONL.guest();');
// no convidado quem decide se o galão armado pegou no zumbi (e o boliche) é o anfitrião
rep('  function bateZ(o, F, e) {\n    if (!(F.armado > 0) || o.fuse > 0) return;',
  '  function bateZ(o, F, e) {\n    if (!(F.armado > 0) || o.fuse > 0 || conv()) return;');
rep('    if (Math.abs(F.vx) > 110 && F.cd <= 0) {\n      for (const z of S.zs) {',
  '    if (Math.abs(F.vx) > 110 && F.cd <= 0 && !conv()) {\n      for (const z of S.zs) {');
rep('      if (o.k === "gas") lanca(o, f);\n      else acorda(o, f * rr(95, 125), -10, f * rr(2.5, 3.5));\n      SFX.clang();',
  '      if (o.k === "gas") lanca(o, f);\n      else acorda(o, f * rr(95, 125), -10, f * rr(2.5, 3.5));\n      try { ' + HAS + 'dynKick && ONL.dynKick(o); } catch (e) {}\n      SFX.clang();');
// tiro/explosão do convidado num galão: vira pedido pro anfitrião; o anfitrião avisa quando acende o pavio
rep('  if (o.k === "gas" || o.k === "barrel") {\n    try {\n      FIS.tiro(o, hx, dmg);\n    } catch (e) {}\n    o.hp -= dmg >= 999 ? 9 : 1;\n    const E = CONFIG.explosives;\n    if (o.hp <= 0) {\n      o.fuse = dmg >= 999 ? rnd(E.chain[0], E.chain[1]) : E[o.k].fuse;',
  '  if (o.k === "gas" || o.k === "barrel") {\n    if (' + HAS + 'dynHitOut && ONL.dynHitOut(o, dmg, hx)) return;\n    try {\n      FIS.tiro(o, hx, dmg);\n    } catch (e) {}\n    o.hp -= dmg >= 999 ? 9 : 1;\n    const E = CONFIG.explosives;\n    if (o.hp <= 0) {\n      o.fuse = dmg >= 999 ? rnd(E.chain[0], E.chain[1]) : E[o.k].fuse;\n      try { ' + HAS + 'dynLit && ONL.dynLit(o); } catch (e) {}');
// pavio no fim: o convidado espera o "explodiu" do anfitrião; a explosão que veio da rede não manda dano de novo
rep('      if (o.fuse <= 0) {\n        o.alive = false;\n        o.gone = 1;\n        const E = CONFIG.explosives[o.k], n2 = Math.max(1, S.round);',
  '      if (o.fuse <= 0 && !(' + HAS + 'dynWait && ONL.dynWait(o, dt))) {\n        const na_ = S.netApply;\n        if (o.netGo) S.netApply = 1;\n        try {\n        try { ' + HAS + 'dynBlew && ONL.dynBlew(o); } catch (e) {}\n        o.alive = false;\n        o.gone = 1;\n        const E = CONFIG.explosives[o.k], n2 = Math.max(1, S.round);');
rep('        S.fires.push({ x: o.x + o.w / 2, y: o.y, w: E.fire[0], t: E.fire[1], tick: 0 });',
  '        S.fires.push({ x: o.x + o.w / 2, y: o.y, w: E.fire[0], t: E.fire[1], tick: 0, net: o.netGo ? 1 : 0 });');
{
  const a = '\n      }\n    } else if (o.leak && o.alive';
  rep(a, '\n        } finally { S.netApply = na_; }' + a);
}
// fogo que sobrou de uma explosão vinda da rede: mostra e queima você, mas não manda dano em zumbi
rep('    if (f2.tick <= 0) {\n      f2.tick = 0.5;\n      for (const o of S.dynp)',
  '    if (f2.tick <= 0) {\n      f2.tick = 0.5;\n      const na_ = S.netApply;\n      if (f2.net) S.netApply = 1;\n      try {\n      for (const o of S.dynp)');
rep('      if (p && !p.dead && Math.abs(p.x - f2.x) < f2.w / 2 && Math.abs(p.y - f2.y) < 16) hurtPlayer(6);\n    }\n  }\n  S.fires = S.fires.filter',
  '      if (p && !p.dead && Math.abs(p.x - f2.x) < f2.w / 2 && Math.abs(p.y - f2.y) < 16) hurtPlayer(6);\n      } finally { S.netApply = na_; }\n    }\n  }\n  S.fires = S.fires.filter');

// rede: mensagem "dyn"
rep('      case "wsk": try { window.ARM && ARM.netSkin && ARM.netSkin(who, m.d); } catch (e) {} break;\n',
  '      case "wsk": try { window.ARM && ARM.netSkin && ARM.netSkin(who, m.d); } catch (e) {} break;\n      case "dyn": try { dynIn(m.d, who); } catch (e) { console.warn("dyn", e); } break;\n');
rep('  // ---------- eventos (confiáveis) ----------\n',
`  // ---------- v29.51: galão e tambor pela rede ----------
  const DYK = (o) => o && (o.k === "gas" || o.k === "barrel");
  const dIdx = (o) => S.dynp.indexOf(o);
  const dAt = (i, k) => { const o = S.dynp && S.dynp[i]; return o && (!k || o.k === k) ? o : null; };
  function dynState(o) {
    const F = o.fx || {};
    return [dIdx(o), o.k, Math.round(o.x), Math.round(o.y), Math.round(F.vx || 0), Math.round(F.vy || 0), r2(F.va || 0), r2(F.a || 0), F.ar ? 1 : 0, r2(F.armado || 0)];
  }
  function dynSet(o, d) {
    const F = o.fx || (o.fx = { vx: 0, vy: 0, a: 0, va: 0, chao: 1, ar: 0, e: null, cd: 0 });
    o.x = d[2]; o.y = d[3]; F.vx = d[4]; F.vy = d[5]; F.va = d[6]; F.a = d[7]; F.ar = d[8]; F.armado = d[9]; F.chao = 0;
    if (F.e) { F.e.plat = null; F.e.gy = o.y; }
  }
  function dynKick(o) {
    if (!live() || !DYK(o)) return;
    o.kMine = now();
    send(-1, { k: "dyn", d: ["k", dynState(o)] });
  }
  // true = o convidado cuidou (pede pro anfitrião); o tranco do tiro aparece aqui na hora
  function dynHitOut(o, dmg, hx) {
    if (!guest()) return false;
    if (S.netApply || S.fxOnly) return true;
    if (o.alive && !(o.fuse > 0)) {
      try { FIS.tiro(o, hx, dmg); } catch (e) {}
      SFX.clang();
      send(0, { k: "dyn", d: ["h", dIdx(o), o.k, dmg >= 999 ? 999 : Math.round(dmg), Math.round(hx)] });
    }
    return true;
  }
  function dynLit(o) {
    if (!host()) return;
    send(-1, { k: "dyn", d: ["f", dIdx(o), o.k, r2(o.fuse)] });
  }
  // convidado: pavio acabou mas o anfitrião ainda não mandou "explodiu" -> segura (com faísca) até 3 s
  function dynWait(o, dt) {
    if (!guest() || o.netGo) return false;
    o.fuse = 0.001;
    o.netW = (o.netW || 0) + (dt || 0);
    if (o.netW > 3) { o.fuse = 0; o.netW = 0; o.hp = Math.max(1, o.hp); }
    return true;
  }
  function dynBlew(o) {
    if (!host()) return;
    send(-1, { k: "dyn", d: ["x", dIdx(o), o.k, Math.round(o.x), Math.round(o.y)] });
  }
  function dynIn(d, who) {
    if (!d || !S.dynp || S.mode === "menu") return;
    const t = d[0];
    if (t === "k") {
      const o = dAt(d[1][0], d[1][1]);
      if (!o || !o.alive) return;
      dynSet(o, d[1]);
      o.kMine = 0;
      try { if (Math.abs(o.x - S.cam.x - VW / 2) < VW) SFX.clang(); } catch (e) {}
    } else if (t === "h") {
      if (!host()) return;
      const o = dAt(d[1], d[2]);
      if (o) dynHit(o, +d[3] || 1, +d[4] || o.x);
    } else if (t === "f") {
      const o = dAt(d[1], d[2]);
      if (!o || !o.alive || host()) return;
      if (!(o.fuse > 0)) { o.fuse = Math.max(0.05, +d[3] || 0.5); o.hp = 0; try { SFX.hiss(); } catch (e) {} }
    } else if (t === "x") {
      const o = dAt(d[1], d[2]);
      if (!o || !o.alive || host()) return;
      o.x = d[3]; o.y = d[4]; o.netGo = 1; o.fuse = 1e-6;
    } else if (t === "s") {
      if (host()) return;
      for (const q of d[1] || []) {
        const o = dAt(q[0], q[1]);
        if (!o || !o.alive || (o.kMine && now() - o.kMine < 1500)) continue;
        if (Math.abs(o.x - q[2]) > 28 || Math.abs(o.y - q[3]) > 20 || !o.fx || o.fx.chao) dynSet(o, q);
        else { o.x += (q[2] - o.x) * 0.5; o.y += (q[3] - o.y) * 0.5; const F = o.fx; F.vx = q[4]; F.vy = q[5]; F.va = q[6]; F.ar = q[8]; F.armado = q[9]; }
      }
    }
  }
  // anfitrião: galão rolando vai corrigido pros convidados 3x por segundo
  function dynSync() {
    if (!host() || !S.dynp || now() - (st.dynAt || 0) < 300) return;
    st.dynAt = now();
    const L = [];
    for (const o of S.dynp) if (o.alive && DYK(o) && o.fx && !o.fx.chao) L.push(dynState(o));
    if (L.length) send(-1, { k: "dyn", d: ["s", L] }, true);
  }

  // ---------- eventos (confiáveis) ----------
`);
// sincroniza junto com o resto, a cada quadro (ONL.tick)
rep('    wskSend: (d) => { if (live()) send(-1, { k: "wsk", d }); },',
  '    wskSend: (d) => { if (live()) send(-1, { k: "wsk", d }); },\n    dynKick, dynHitOut, dynLit, dynWait, dynBlew, dynSync,');

rep('      // sem notícia de um convidado: avisa; muito tempo: tira da partida\n',
  '      try { dynSync(); } catch (e) {}\n      // sem notícia de um convidado: avisa; muito tempo: tira da partida\n');

// versão
s = s.replace(/const QZ_VERSION='[^']*';/, "const QZ_VERSION='29.51';");
s = s.replace(/const QZ_NOTE='[^']*';/, "const QZ_NOTE='Multijogador: galão chutado voa nos dois aparelhos, tiro com clarão e cor da arma do parceiro, aura do parceiro';");
fs.writeFileSync(F, s);
if (SW) {
  let w = fs.readFileSync(SW, 'utf8');
  w = w.replace(/const CACHE = "qz-v[^"]*";/, 'const CACHE = "qz-v29.51";');
  fs.writeFileSync(SW, w);
}
console.log('ok v29.51 multi efeitos');
