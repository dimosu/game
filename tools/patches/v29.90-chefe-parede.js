// v29.90: chefes (Observador e Capitão Caveira) e o Ralph não ficam mais presos nem passam por parede ou porta fechada.
// Chefe: parede entre ele e o alvo por meio segundo = some na fumaça e reaparece do lado do alvo, no mesmo piso.
// O lugar de nascer e de reaparecer também passou a respeitar parede (antes podia cair do outro lado dela).
// Ralph: para na parede, não caça nem busca nada do outro lado e aparece perto do dono se uma parede separar os dois.
// Uso: node tools/patches/v29.90-chefe-parede.js index.html [versão-nova]   (roda depois do patch da v29.88)
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.90';
let s = fs.readFileSync(F, 'utf8');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('esperava 1 ocorrência (' + n + '): ' + a.slice(0, 200)); s = s.replace(a, () => b); };

// ---------- lugar livre perto de alguém e teleporte do chefe ----------
rep(`function bossLevel(n2) {`, `/** Lugar livre perto de p: mesmo piso (ou degrau vizinho), com chão, sem parede nem porta fechada no meio.
    Tenta a distância pedida do lado preferido, depois do outro, e vai chegando perto. */
function lugarPerto(p, lado, dist, meia) {
  const I = M().inner, y = p.gy != null ? p.gy : p.y;
  for (let d = dist; d >= 14; d -= 8) for (const k of [lado, -lado]) {
    const x = p.x + k * d;
    if (x < I[0] + meia || x > I[1] - meia || wallBetween(p.x, x + k * meia, y)) continue;
    let q = null, bd = 28;
    for (const pl of platsAt()) {
      if (x < pl.x1 || x > pl.x2) continue;
      const sy = surfY(pl, x), dy = Math.abs(sy - y);
      if (dy < bd && !wallBetween(p.x, x + k * meia, sy)) { bd = dy; q = { x, y: sy, plat: pl }; }
    }
    if (q) return q;
  }
  return { x: p.x, y, plat: platOf(p.x, y) };
}
function poeNo(z, q) {
  z.x = q.x;
  z.y = z.gy = q.y;
  z.plat = q.plat || null;
  z.vy = 0;
}
// estados em que o chefe está andando ou parado: dali ele pode sumir. Golpe já começado termina antes.
const CHEFE_LIVRE = { enter: 1, stalk: 1, recover: 1, dash: 1, charge: 1, sweep: 1, reload: 1 };
/** parede ou porta fechada entre o chefe e o alvo: conta o tempo em z.wallT e, passado meio segundo, teleporta */
function chefeParede(z, p, dt) {
  const y = p.gy != null ? p.gy : p.y;
  if (z.bs === "vanish" || z.bs === "smoke" || !(wallBetween(z.x, p.x, z.y) || wallBetween(z.x, p.x, y))) {
    z.wallT = 0;
    return;
  }
  z.wallT = (z.wallT || 0) + dt;
  if (z.wallT < 0.5 || !CHEFE_LIVRE[z.bs] || !z.cap && z.bs === "enter") return;
  z.wallT = 0;
  z.offF = 0;
  if (z.cap) capStart(z, "smoke");
  else {
    bossGo(z, "vanish", 1.6);
    SFX.summon((z.x - S.cam.x) / VW * 2 - 1);
  }
}
function bossLevel(n2) {`);

// ---------- Observador ----------
rep(`  z.x = x;
  z.y = z.gy = (_b = p.gy) != null ? _b : G0;
  z.plat = p.plat || null;
  z.boss = 1;
  z.lvl = lvl;`, `  poeNo(z, lugarPerto(p, x < p.x ? -1 : 1, 300, 20));
  z.boss = 1;
  z.lvl = lvl;`);
rep(`  z.bt -= dt;
  if (z.tell > 0) z.tell -= dt;
  switch (z.bs) {
    case "enter":
      z.emerge =`, `  z.bt -= dt;
  if (z.tell > 0) z.tell -= dt;
  chefeParede(z, p, dt);
  switch (z.bs) {
    case "enter":
      z.emerge =`);
rep(`      if (adx < 62 && same) {`, `      if (adx < 62 && same && !z.wallT) {`);
rep(`      if (z.bt <= 0) bossChoose(z);`, `      if (z.bt <= 0 && !z.wallT) bossChoose(z);`);
rep(`if (adx < 46 && Math.abs(p.y - z.y) < 36) hurtActor(p, bossDmg("claw")`, `if (adx < 46 && Math.abs(p.y - z.y) < 36 && !z.wallT) hurtActor(p, bossDmg("claw")`);
rep(`        const tx2 = clamp(p.x - (p.face || 1) * 130, m.inner[0] + 30, m.inner[1] - 30);
        z.x = tx2;
        z.y = z.gy = (_a = p.gy) != null ? _a : p.y;
        z.plat = p.plat || null;
        z.vy = 0;
        S.bmark = { x: tx2, y: z.y, t: 0.6 };`, `        poeNo(z, lugarPerto(p, -(p.face || 1), 130, 20));
        S.bmark = { x: z.x, y: z.y, t: 0.6 };`);

// ---------- Capitão Caveira ----------
rep(`  z.x = x;
  z.y = z.gy = (_b = p.gy) != null ? _b : G0;
  z.plat = p.plat || null;
  z.boss = 1;
  z.cap = 1;
  z.thruDoors = 1;`, `  poeNo(z, lugarPerto(p, side, VW / 2 + 80, 24));
  if (onScreen(z.x, z.y)) z.emerge = 0.8;
  z.boss = 1;
  z.cap = 1;`);
rep(`  z.bt -= dt;
  if (z.tell > 0) z.tell -= dt;
  switch (z.bs) {
    case "enter":
      z.face =`, `  z.bt -= dt;
  if (z.tell > 0) z.tell -= dt;
  chefeParede(z, p, dt);
  switch (z.bs) {
    case "enter":
      z.face =`);
rep(`      if (adx < 66 && same) {`, `      if (adx < 66 && same && !z.wallT) {`);
rep(`      if (z.bt <= 0) capChoose(z);`, `      if (z.bt <= 0 && !z.wallT) capChoose(z);`);
rep(`if (adx < 78 && Math.abs(p.y - z.y) < 40) hurtActor`, `if (adx < 78 && Math.abs(p.y - z.y) < 40 && !z.wallT) hurtActor`);
rep(`        const tx2 = clamp(p.x - (p.face || 1) * 150, m.inner[0] + 30, m.inner[1] - 30);
        z.x = tx2;
        z.y = z.gy = (_b = p.gy) != null ? _b : p.y;
        z.plat = p.plat || null;
        z.vy = 0;
        S.bmark = { x: tx2, y: z.y, t: 0.5 };`, `        poeNo(z, lugarPerto(p, -(p.face || 1), 150, 24));
        S.bmark = { x: z.x, y: z.y, t: 0.5 };`);
rep(`  if (z.emerge > 0 && z.bs !== "smoke") z.emerge = 0;`, `  if (z.emerge > 0 && z.bs !== "smoke") z.emerge = z.bs === "enter" ? Math.max(0, z.emerge - dt) : 0;`);
rep(`    // shoulder charge: red line on the floor, then he runs through you, the horde and any door`, `    // shoulder charge: red line on the floor, then he runs through you and the horde (closed doors and walls stop him)`);

// ---------- convidado: a fumaça do sumiço também aparece para ele ----------
rep(`    if (z.boss && !z.seen && onScreen(z.x, z.y, -20)) { z.seen = 1; UI.bossShow(z); }
  }`, `    if (z.boss && !z.seen && onScreen(z.x, z.y, -20)) { z.seen = 1; UI.bossShow(z); }
    if (z.boss && (z.bs === "vanish" || z.bs === "smoke") && z.emerge > 0 && z.emerge < 0.8 && Math.random() < 0.7) S.parts.push({ x: z.x + rnd(-14, 14), y: z.y - rnd(0, 64), vx: rnd(-20, 20), vy: rnd(-40, -10), life: 0.7, max: 0.7, col: pick(z.cap ? ["#8a8a84", "#a8a8a0", "#6a6a66"] : ["#2a0a3a", "#5a1a7a", "#3a1a4a"]), sz: 3, g: -20, smoke: 1 });
  }`);

// ---------- Ralph ----------
rep(`      if (Math.abs(z.y - pet.y) > 16 || Math.abs(z.x - p.x) > K.leash) continue;`, `      if (Math.abs(z.y - pet.y) > 16 || Math.abs(z.x - p.x) > K.leash || wallBetween(pet.x, z.x, pet.y)) continue;`);
rep(`    const ok = (x, gy) => Math.abs(gy - pet.y) < 14 && (`, `    const ok = (x, gy) => Math.abs(gy - pet.y) < 14 && !wallBetween(pet.x, x, pet.y) && (`);
rep(`Math.abs(z.x - pet.x) < K.biteR + 10 && Math.abs(z.y - pet.y) < 16) {`, `Math.abs(z.x - pet.x) < K.biteR + 10 && Math.abs(z.y - pet.y) < 16 && !wallBetween(pet.x, z.x, pet.y)) {`);
rep(`    if (p.onGround && Math.abs(p.y - pet.y) > 2) {
      const dy = p.y - pet.y;
      if (Math.abs(dy) <= K.hopMax && Math.abs(p.x - pet.x) < 90) {
        pet.act = null;
        pet.hop = { t: 0, d: 0.3, x0: pet.x, y0: pet.y, x1: p.x - p.face * K.back * 0.6, y1: p.y };
        return;
      }
      pet.lostT += dt;
      if (pet.lostT > 0.8) {
        puff(pet.x, pet.y);
        pet.x = p.x - p.face * K.back;
        pet.y = p.y;`, `    // parede ou porta fechada entre ele e você: não atravessa, some e aparece do seu lado
    const muro = wallBetween(pet.x, p.x, pet.y) || p.onGround && wallBetween(pet.x, p.x, p.y);
    if (muro || p.onGround && Math.abs(p.y - pet.y) > 2) {
      const dy = p.y - pet.y;
      if (!muro && Math.abs(dy) <= K.hopMax && Math.abs(p.x - pet.x) < 90) {
        pet.act = null;
        const q = lugarPerto(p, -p.face, K.back * 0.6, 10);
        pet.hop = { t: 0, d: 0.3, x0: pet.x, y0: pet.y, x1: q.x, y1: p.y };
        return;
      }
      pet.lostT += dt;
      if (pet.lostT > (muro ? 0.5 : 0.8) && p.onGround) {
        puff(pet.x, pet.y);
        pet.x = lugarPerto(p, -p.face, K.back, 10).x;
        pet.y = p.y;`);
rep(`      const sp = run || ad > K.runAt ? K.run : K.walk;
      pet.x += Math.sign(dx) * Math.min(sp * dt, ad);
      pet.face = Math.sign(dx) || pet.face;
      pet.anim = sp === K.run ? "run" : "walk";`, `      const sp = run || ad > K.runAt ? K.run : K.walk, dir = Math.sign(dx), nx = pet.x + dir * Math.min(sp * dt, ad);
      const bate = wallBetween(pet.x, nx + dir * 14, pet.y);  // focinho na parede: para
      if (!bate) pet.x = nx;
      pet.face = bate && !z && !f ? p.face : dir || pet.face;
      pet.anim = bate ? "idle" : sp === K.run ? "run" : "walk";`);
rep(`    if (Math.abs(r.x - r.tx) > 120 || Math.abs(r.y - r.ty) > 40) { r.x = r.tx; r.y = r.ty; }`, `    // longe demais ou com parede no caminho: aparece lá, em vez de deslizar através dela
    const muro = wallBetween(r.x, r.tx, r.ty);
    if (muro || Math.abs(r.x - r.tx) > 120 || Math.abs(r.y - r.ty) > 40) {
      if (muro) { puff(r.x, r.y); puff(r.tx, r.ty); }
      r.x = r.tx; r.y = r.ty;
    }`);

const m = s.match(/QZ_VERSION='([\d.]+)'/);
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='Chefes e o Ralph não ficam mais presos na parede: eles se teletransportam para o seu lado'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
