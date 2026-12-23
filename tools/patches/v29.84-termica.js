// v29.84: a TÉRMICA explode e espalha fogo; molotov quebra no zumbi e na parede; fogo não atravessa parede.
// Troca trechos do módulo GRAN (v29.66-granadas) e de updateNades/caiFogo. Roda depois do v29.83-sampa-em-breve.js.
// Uso: node tools/patches/v29.84-termica.js index.html [versão-nova]
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.84';
let s = fs.readFileSync(F, 'utf8');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('esperava 1 ocorrência (' + n + '): ' + a.slice(0, 90)); s = s.replace(a, () => b); };
const bloco = (a, z, b) => { const i = s.indexOf(a), f = s.indexOf(z, i); if (i < 0 || f < 0 || s.indexOf(a, i + 1) >= 0) throw new Error('bloco mudou: ' + a.slice(0, 80)); s = s.slice(0, i) + b + s.slice(f); };

// ---------- números ----------
// dmg/radius = explosão. brasas = pedaços acesos que voam. arde = dano a cada meio segundo em quem pegou fogo. gruda = segundos queimando depois de sair do fogo
bloco('  termica: { name: "TÉRMICA"', '  cacho: { name: "CACHO"', '  termica: { name: "TÉRMICA", price: 1500, max: 2, dmg: 300, radius: 78, pavio: 0.6, seg: 7, poca: 84, brasas: 8, arde: 90, gruda: 4, icon: "termica", desc: "gruda, explode e espalha fogo por tudo: quem encosta no fogo continua queimando" },\n');
rep('desc: "quebra no chão e pega fogo por 6s"', 'desc: "quebra no chão, na parede ou no zumbi e pega fogo por 6s"');
rep('   MOLOTOV  quebra no chão e pega fogo', '   MOLOTOV  quebra no chão, na parede ou no zumbi e pega fogo');
rep('   TÉRMICA  gruda no zumbi ou no chão e queima forte num ponto só por 7 s', '   TÉRMICA  gruda no zumbi, na parede ou no chão, explode em 0,6 s e joga brasas que espalham fogo por 7 s; quem encosta continua queimando');
rep('nid do zumbi, skin]  térmica começou a queimar', 'nid do zumbi, skin]  térmica grudou (vai explodir)');
rep('["x", n, tipo, x, y, bombinhas, skin]', '["x", n, tipo, x, y, bombinhas ou brasas, skin]');
rep('const dano = (N) => N.seg ?', 'const dano = (N) => N.brasas ? N.dmg + "+" + N.arde * 2 + "/s" : N.seg ?');
rep('const total = (N) => N.seg ?', 'const total = (N) => N.brasas ? N.dmg + N.arde * 2 * N.seg : N.seg ?');

// ---------- estouro da térmica ----------
rep('  function solta(q, l) {\n    for (const f of l || []) S.nades.push({ k: "filha",', `  /** Pedaços acesos da térmica: [vx, vy, segundos a menos de fogo]. */
  function brasas() {
    const n = NADES.termica.brasas, l = [];
    for (let i = 0; i < n; i++) l.push([r0((i - (n - 1) / 2) * 52 + rnd(-16, 16)), r0(-rnd(130, 270)), r2(rnd(0, 1.5))]);
    return l;
  }
  /** Põe fogo no zumbi: ele queima enquanto estiver no fogo e mais um pouco depois. Só quem jogou a granada chama. */
  function pega(z) {
    const T = NADES.termica;
    if (!(z.tmFogo > S.t)) z.tmTick = 0;
    z.tmFogo = S.t + T.gruda;
    try { FXP.estado(z, "fogo", T.gruda); } catch (e) {}
  }
  function ardendo(dt) {
    for (const z of S.zs.slice()) {
      if (!(z.tmFogo > S.t) || z.state === "dead") continue;
      z.tmTick -= dt;
      if (z.tmTick <= 0) { z.tmTick = 0.5; hurtZ(z, NADES.termica.arde, false, "fire", 0); }
    }
  }
  const poca = (x, y, w, t, fx) => S.fires.push({ x, y, w, t, tick: 0, fx: fx ? 1 : 0, tm: 1 });
  function solta(q, l, k = "filha") {
    for (const f of l || []) S.nades.push({ k,`);
rep('    } else estoura(q.x, q.y - 4, N.radius, N.dmg, pd, fx);\n', `    } else estoura(q.x, q.y - 4, N.radius, N.dmg, pd, fx);
    if (q.k === "termica") {
      poca(q.x, q.y, N.poca, N.seg, fx);
      solta(q, kids = kids || brasas(), "brasa");
      try { SFX.hiss(); } catch (e) {}
      if (!fx) for (const z of S.zs) if (z.state !== "dead" && Math.hypot(z.x - q.x, z.y - z.h / 2 - q.y) < N.radius) pega(z);
    }
`);

// ---------- grudada, esperando explodir ----------
rep('if (wallT(q.x, q.y, dx, 0) <= 1) q.vx *=', 'q.bateu = wallT(q.x, q.y, dx, 0) <= 1;\n    if (q.bateu) q.vx *=');
rep('forte && q.k !== "molotov" && q.k !== "filha"', 'forte && q.k !== "molotov" && q.k !== "filha" && q.k !== "brasa"');
rep('q.arde = NADES.termica.seg; q.tick = 0; q.vx', 'q.arde = NADES.termica.pavio; q.vx');
bloco('  function queima(q, dt) {', '  function rastro(q) {', `  function queima(q, dt) {
    q.arde -= dt;
    if (q.z) {
      if (q.z.state === "dead" || S.zs.indexOf(q.z) < 0) q.z = null; // o zumbi morreu: explode onde ela estava
      else { q.x = q.z.x + q.dx; q.y = q.z.y + q.dy; }
    }
    if (q.arde <= 0) {
      if (!q.net) fim(q);
      else if (q.arde < -2) q.dead = 1; // o aviso de quem jogou não veio
      return;
    }
    S.dyn.push({ x: q.x, y: q.y - 5, r: 50 + 40 * (1 - q.arde / NADES.termica.pavio), c: "#ffe2b0", i: 0.9, life: 0 });
    for (let i = 0; i < 2; i++) S.parts.push({ x: q.x, y: q.y - 8, vx: rnd(-90, 90), vy: rnd(-170, -30), life: 0.35, max: 0.35, col: pick(["#ffffff", "#fff3c4", "#ffcf6b"]), sz: 1, g: 420 });
  }
  /** Pedaço aceso no ar: põe fogo em quem encosta e vira uma poça onde cai. */
  function brasa(q, dt) {
    const N = NADES.termica, chao = voa(q, dt);
    S.parts.push({ x: q.x, y: q.y - 2, vx: rnd(-12, 12), vy: rnd(-20, 10), life: 0.35, max: 0.35, col: pick(["#fff3c4", "#ffcf6b", "#ff8a2a"]), sz: rnd(1, 3) | 0, g: 0 });
    if (!q.net) { const z = encosta(q); if (z) pega(z); }
    if (chao || q.t > 2.5) { q.dead = 1; poca(q.x, q.y, 24, N.seg - q.fim, q.net); }
  }
`);
rep('if (q.arde > 0) { queima(q, dt); continue; }', 'if (q.arde != null) { queima(q, dt); continue; }\n      if (q.k === "brasa") { brasa(q, dt); continue; }');
rep('  function update(dt) {\n    for (const q of S.nades.slice()) {\n      if (q.dead) continue;', '  function update(dt) {\n    ardendo(dt);\n    for (const q of S.nades.slice()) {\n      if (q.dead) continue;');
rep('if (q.k === "molotov" && chao) q.quebrou = q.t;', 'if (q.k === "molotov" && (chao || q.bateu)) q.quebrou = q.t;');
rep('else if (q.k === "molotov") { if (chao) fim(q); }', 'else if (q.k === "molotov") { if (chao || q.bateu || q.t > 0.04 && encosta(q)) fim(q); }');
rep('if (z || chao) acende(q, z); }', 'if (z || chao || q.bateu) acende(q, z); }');

// ---------- desenho ----------
rep('      const im = mini(q.k, q.sk);\n      if (!im) continue;\n      c.save();', `      if (q.k === "brasa") {
        P.r(c, x - 2, y - 4, 4, 4, "#ff8a2a"); P.r(c, x - 1, y - 4, 3, 3, "#ffe9a8"); P.r(c, x, y - 3, 1, 1, "#ffffff");
        continue;
      }
      const im = mini(q.k, q.sk);
      if (!im) continue;
      c.save();`);
bloco('      if (q.arde > 0) { // miolo branco', '      } else if (q.k === "molotov") {', `      if (q.arde > 0) { // pisca em brasa, cada vez mais, até explodir
        const k = 1 - q.arde / NADES.termica.pavio, m = (im.height >> 1) - 2, r = 2 + Math.round(k * 3);
        if ((S.t * (10 + 14 * k) | 0) % 2) { P.r(c, x - r, y - m - 1, r * 2, 3, "#ffcf6b"); P.r(c, x - 1, y - m - r, 3, r * 2, "#ffcf6b"); }
        P.r(c, x - 1, y - m - 1, 3, 3, "#ffffff");
`);

// ---------- rede ----------
rep('d[5].slice(0, NADES.cacho.kids).filter(', 'd[5].slice(0, NADES[k].kids || NADES[k].brasas || 0).filter(');
rep('return { IDS, update, draw, joga,', 'return { IDS, pega, update, draw, joga,');

// ---------- poças ----------
rep('for (let i = 0, n = Math.max(1, f.w / 3 | 0); i < n; i++) f.c.push({ x: f.x - f.w / 2 + i * 3, y: f.y, vy: 0, no: 0 }); }',
  `for (let i = 0, n = Math.max(1, f.w / 3 | 0); i < n; i++) { const x = f.x - f.w / 2 + i * 3; if (Math.abs(x - f.x) > 2 && wallT(f.x, f.y - 6, x - f.x, 0) <= 1) continue; f.c.push({ x, y: f.y, vy: 0, no: 0 }); } // não atravessa parede
    if (!f.c.length) f.c.push({ x: f.x, y: f.y, vy: 0, no: 0 }); }`);
rep('    S.dyn.push({ x: f2.x, y: f2.y - 10, r: 60, c: "#ff8a2a", i: 0.55 + Math.random() * 0.25, life: 0 });',
  '    S.dyn.push({ x: f2.x, y: f2.y - 10, r: f2.tm && f2.w < 40 ? 34 : 60, c: f2.tm ? "#ffb45a" : "#ff8a2a", i: 0.55 + Math.random() * 0.25, life: 0 });\n    if (f2.tm && Math.random() < f2.w / 200) S.parts.push({ x: lb.x + 1, y: lb.y - 3, vx: rnd(-50, 50), vy: rnd(-150, -60), life: 0.4, max: 0.4, col: pick(["#ffffff", "#fff3c4"]), sz: 1, g: 420 });');
rep('if (queimaEm(f2, z.x, z.y, 0)) hurtZ(z, NADES.molotov.dmg, false, "fire", 0);', 'if (queimaEm(f2, z.x, z.y, 0)) f2.tm ? GRAN.pega(z) : hurtZ(z, NADES.molotov.dmg, false, "fire", 0);');
rep('if (p && !p.dead && queimaEm(f2, p.x, p.y, 0)) hurtPlayer(6);', 'if (p && !p.dead && queimaEm(f2, p.x, p.y, 0) && !(f2.tm && p.tmQ > S.t)) { if (f2.tm) p.tmQ = S.t + 0.45; hurtPlayer(6); } // várias poças juntas queimam como uma');

// ---------- versão ----------
const de = s.match(/const QZ_VERSION\s*=\s*['"]([\d.]+)['"]/)[1];
s = s.replace(/(const QZ_VERSION\s*=\s*)['"][\d.]+['"]/, `$1'${V}'`).replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='TÉRMICA agora explode e espalha fogo'");
fs.writeFileSync(F, s);
const W = path.join(path.dirname(path.resolve(F)), 'sw.js');
fs.writeFileSync(W, fs.readFileSync(W, 'utf8').replace(/qz-v[\d.]+/, 'qz-v' + V));
console.log('ok', de, '->', V);
