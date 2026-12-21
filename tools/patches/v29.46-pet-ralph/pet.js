/* ==== PET RALPH v29.46 ==== cachorro parceiro: segue você, late e morde zumbi perto.
   Três skins (AJUSTES > Cachorro parceiro): caramelo, robô e turbo (pitbull). Só no solo e no co-op com bots:
   no online fica desligado (o pet não vai pela rede). Folha: media/pet/pet-ralph-<skin>.png, quadro 48x32,
   sola na linha 29, virado para a direita; linhas idle, walk, run, bark, bite. */
const PET = (() => {
  const K = {
    skins: ["caramelo", "robo", "turbo"],
    fw: 48, fh: 32, sole: 29, cx: 24,
    // [linha da folha, quadros, quadros por segundo]
    rows: { idle: [0, 6, 6], walk: [1, 12, 14], run: [2, 12, 18], bark: [3, 5, 10], bite: [4, 6, 14] },
    back: 26,      // distância atrás de você
    slack: 10,     // folga antes de andar
    walk: 100, run: 175, runAt: 70,
    leash: 170,    // só caça zumbi até essa distância de você
    sense: 120,    // enxerga zumbi até aqui
    biteR: 20,     // alcance da mordida
    biteCd: 1.6,
    dmg: { caramelo: 20, robo: 25, turbo: 30 },
    barkCd: [2.5, 5],
    hopMax: 34     // degrau/escada: pula; andar diferente mais alto: some e aparece do seu lado
  };
  const IMG = {};
  let pet = null;
  function skin() {
    const v = SAVE.d.pet;
    return v === void 0 || v === null ? "caramelo" : v;
  }
  function img(s) {
    if (!IMG[s]) {
      const i = new Image();
      i.src = "media/pet/pet-ralph-" + s + ".png";
      IMG[s] = i;
    }
    return IMG[s];
  }
  function online() {
    try { return !!(ONL && ONL.live && ONL.live()); } catch (e) { return false; }
  }
  function pan(x) { return clamp((x - S.cam.x) / VW * 2 - 1, -1, 1); }
  function puff(x, y) {
    for (let i = 0; i < 8; i++) S.parts.push({ x: x + rnd(-8, 8), y: y - rnd(2, 14), vx: rnd(-40, 40), vy: rnd(-60, -10), life: 0.45, max: 0.45, col: "#d8d0c0", sz: 2, g: 40 });
  }
  function reset(attract) {
    pet = null;
    const s = skin();
    if (attract || s === "off" || K.skins.indexOf(s) < 0 || !S.player || online()) return;
    const p = S.player;
    img(s);
    pet = { s, x: p.x - K.back, y: p.y, face: 1, anim: "idle", at: 0, act: null, actT: 0, tgt: null, hit: false, cd: 1, barkT: rnd(K.barkCd[0], K.barkCd[1]), hop: null, lostT: 0 };
  }
  function pick(p) {
    let best = null, bd = K.sense;
    for (const z of S.zs) {
      if (z.state !== "in" || z.hp <= 0) continue;
      if (Math.abs(z.y - pet.y) > 16 || Math.abs(z.x - p.x) > K.leash) continue;
      const d = Math.abs(z.x - pet.x);
      if (d < bd) { bd = d; best = z; }
    }
    return best;
  }
  function start(kind, z) {
    pet.act = kind;
    pet.actT = 0;
    pet.tgt = z || null;
    pet.hit = false;
    if (z) pet.face = Math.sign(z.x - pet.x) || pet.face;
    if (kind === "bark") {
      pet.barkT = rnd(K.barkCd[0], K.barkCd[1]);
      SFX.play("pet_late_" + pet.s, { pan: pan(pet.x), vol: 0.55, cat: "pet", max: 2 });
    }
  }
  function act(dt) {
    const R = K.rows[pet.act];
    pet.actT += dt;
    if (pet.act === "bite" && !pet.hit && pet.actT >= 2 / R[2]) {
      pet.hit = true;
      pet.cd = K.biteCd;
      const z = pet.tgt;
      SFX.play("pet_morde_" + pet.s, { pan: pan(pet.x), vol: 0.7, cat: "pet", max: 2 });
      if (z && z.state === "in" && z.hp > 0 && Math.abs(z.x - pet.x) < K.biteR + 10 && Math.abs(z.y - pet.y) < 16) {
        hurtZ(z, K.dmg[pet.s] || 20, false, "pet", pet.face, z.x - pet.face * 6, z.y - 14);
      }
    }
    if (pet.actT >= R[1] / R[2]) pet.act = null;
  }
  function update(dt) {
    if (!pet) return;
    const p = S.player;
    if (!p || online()) { pet = null; return; }
    pet.at += dt;
    pet.cd -= dt;
    pet.barkT -= dt;
    // pulo entre degraus / reaparece em outro andar
    if (pet.hop) {
      const h = pet.hop;
      h.t += dt;
      const k = Math.min(1, h.t / h.d);
      pet.x = lerp(h.x0, h.x1, k);
      pet.y = lerp(h.y0, h.y1, k) - Math.sin(k * Math.PI) * 16;
      pet.anim = "run";
      if (k >= 1) { pet.y = h.y1; pet.hop = null; }
      return;
    }
    if (p.onGround && Math.abs(p.y - pet.y) > 2) {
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
        pet.y = p.y;
        pet.act = null;
        pet.lostT = 0;
        puff(pet.x, pet.y);
      }
    } else pet.lostT = 0;
    if (pet.act) { act(dt); return; }
    let goal = p.x - p.face * K.back, run = false;
    const z = !p.dead && !(p.down > 0) ? pick(p) : null;
    let close = false;
    if (z) {
      // fica do lado em que já está (senão vira de um lado pro outro quando o zumbi passa por cima)
      const side = Math.sign(pet.x - z.x) || -pet.face;
      close = Math.abs(z.x - pet.x) <= K.biteR;
      goal = z.x + side * (K.biteR - 6);
      run = true;
      if (close && pet.cd <= 0) { start("bite", z); return; }
      if (pet.barkT <= 0) { start("bark", z); return; }
    }
    const dx = goal - pet.x, ad = Math.abs(dx);
    if (!close && (ad > K.slack || z && ad > 2)) {
      const sp = run || ad > K.runAt ? K.run : K.walk;
      pet.x += Math.sign(dx) * Math.min(sp * dt, ad);
      pet.face = Math.sign(dx) || pet.face;
      pet.anim = sp === K.run ? "run" : "walk";
    } else {
      pet.anim = "idle";
      pet.face = z ? Math.sign(z.x - pet.x) || pet.face : p.face;
    }
    const m = M();
    pet.x = clamp(pet.x, 8, m.w - 8);
  }
  function draw(c) {
    if (!pet) return;
    const im = IMG[pet.s];
    if (!im || !im.complete || !im.naturalWidth) return;
    const R = K.rows[pet.act || pet.anim];
    const f = pet.act ? Math.min(R[1] - 1, Math.floor(pet.actT * R[2])) : Math.floor(pet.at * R[2]) % R[1];
    c.save();
    c.translate(Math.round(pet.x), Math.round(pet.y) - K.sole);
    if (pet.face < 0) c.scale(-1, 1);
    c.drawImage(im, f * K.fw, R[0] * K.fh, K.fw, K.fh, -K.cx, 0, K.fw, K.fh);
    c.restore();
  }
  // AJUSTES > Cachorro parceiro
  const NOTES = {
    off: "Sem cachorro na partida.",
    caramelo: "Ralph, o vira-lata caramelo: segue você, late e morde zumbi que chega perto.",
    robo: "Ralph robô: mesma lealdade, mordida mais forte.",
    turbo: "Ralph turbo: pitbull de olho vermelho, a mordida mais forte."
  };
  function setPet(v) {
    SAVE.d.pet = v;
    SAVE.save();
    for (const b of document.querySelectorAll("#petSeg button")) b.classList.toggle("on", b.dataset.v === v);
    const n = $("petNote");
    if (n) n.textContent = NOTES[v] || "";
    if (S.mode === "play" || S.mode === "pause") reset(false);
  }
  for (const b of document.querySelectorAll("#petSeg button")) b.onclick = () => {
    setPet(b.dataset.v);
    SFX.swap();
  };
  setPet(skin());
  return { reset, update, draw, setPet, get: () => pet, K };
})();
