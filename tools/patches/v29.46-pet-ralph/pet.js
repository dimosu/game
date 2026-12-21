/* ==== PET RALPH v29.46 ==== cachorro parceiro comprado na LOJA DA QUEBRADA (aba CACHORRO).
   Segue você, rosna e late quando vê zumbi e morde quem chega perto. Cada versão tem latido e rosnado próprios. Três níveis, cada um mais caro que a arma mais forte (BAZUCA R$ 6.800):
     caramelo R$ 7.500  -> mordida de 25% da vida de um zumbi da onda, a cada 1,6 s
     robô     R$ 12.000 -> mordida de 50%, a cada 1,4 s
     turbo    R$ 20.000 -> mata qualquer zumbi que não seja chefe com uma mordida, um a cada 2 s
   Chefe: a mordida tira uma fração da vida máxima dele (0,5% / 0,75% / 1,5%), e o chefe continua
   valendo as regras dele (imune, colete do Capitão).
   Ele também busca o que cai no chão (grana e power-ups; arma não, porque arma é escolha sua):
     caramelo -> só o que está perto de você
     robô     -> tudo que está na tela
     turbo    -> tudo na tela e ainda traz a MUNIÇÃO CHEIA que zumbi derruba, mas só com metade
                 (soma metade da reserva de cada arma; os outros dois não pegam munição)
   Vale só para a partida em que foi comprado. Funciona no solo, com bots e no online: cada jogador compra e
   simula o próprio Ralph; a posição/animação vai pela rede (mensagem "pet", ~10 por segundo) e os outros
   desenham. Mordida de convidado passa pelo caminho normal de dano (hurtZ -> ONL.hitOut -> anfitrião).
   No online o power-up é dividido como o de qualquer jogador (ONL.powTake): munição do turbo vale a regra
   do co-op (enche para todos); a "metade" é só no solo. Folha: media/pet/pet-ralph-<skin>.png, quadro 48x32, sola na linha 29,
   virado para a direita; linhas idle, walk, run, bark, bite.
   A loja é estendida embrulhando shopItems/shopState/shopBuy em tempo de execução (como a v29.45),
   sem substituir texto no código da loja. */
const PET = (() => {
  const TIERS = {
    caramelo: { n: 1, name: "RALPH CARAMELO", price: 7500, frac: 0.25, cd: 1.6, boss: 0.005, fetch: "near",
      desc: "vira-lata caramelo de coleira. segue você, late e morde zumbi: tira 25% da vida de um zumbi da onda a cada 1,6 s. busca a grana e os power-ups perto de você" },
    robo: { n: 2, name: "RALPH ROBÔ", price: 12000, frac: 0.5, cd: 1.4, boss: 0.0075, fetch: "screen",
      desc: "carcaça de metal e olho ciano. mordida de 50% da vida de um zumbi da onda a cada 1,4 s. busca a grana e os power-ups da tela toda" },
    // cd conta da mordida: + 0,14 s do bote = um abate a cada 2,0 s
    turbo: { n: 3, name: "RALPH TURBO", price: 20000, kill: true, cd: 1.86, boss: 0.015, fetch: "screen", ammo: 0.5,
      desc: "pitbull de olho vermelho. mata qualquer zumbi comum numa mordida, um a cada 2 s; no chefe tira 1,5% da vida. busca tudo da tela e traz a munição que cair (metade da reserva)" }
  };
  const ORDER = ["caramelo", "robo", "turbo"];
  const K = {
    fw: 48, fh: 32, sole: 29, cx: 24,
    // [linha da folha, quadros, quadros por segundo]
    rows: { idle: [0, 6, 6], walk: [1, 12, 14], run: [2, 12, 18], bark: [3, 5, 10], bite: [4, 6, 14] },
    back: 26,      // distância atrás de você
    slack: 10,     // folga antes de andar
    walk: 100, run: 175, runAt: 70,
    leash: 170,    // só caça zumbi até essa distância de você
    sense: 120,    // enxerga zumbi até aqui
    biteR: 20,     // alcance da mordida
    barkCd: [2.5, 5],
    growlCd: [5, 8], // rosna quando avista zumbi, no máximo uma vez nesse intervalo
    hopMax: 34,    // degrau/escada: pula; andar diferente mais alto: some e aparece do seu lado
    fetchNear: 90, // caramelo: busca o que estiver até aqui de você
    grabR: 8       // encostou, pegou
  };
  const IMG = {};
  let pet = null;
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
  // nova partida: sem cachorro até comprar
  function reset() {
    pet = null;
    S.petTier = null;
    for (const k in REM) delete REM[k];
  }
  function spawn(s) {
    const p = S.player;
    if (!p) return;
    img(s);
    if (pet) {
      pet.s = s;
      puff(pet.x, pet.y);
      return;
    }
    pet = { s, x: p.x - p.face * K.back, y: p.y, face: p.face, anim: "idle", at: 0, act: null, actT: 0, tgt: null, hit: false, cd: 1, barkT: 0.4, growlT: 0, hop: null, lostT: 0 };
    puff(pet.x, pet.y);
  }
  function buy(s) {
    if (!TIERS[s]) return;
    S.petTier = s;
    spawn(s);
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
  // ---------- buscar o que caiu no chão ----------
  function fetchTarget(p) {
    const T = TIERS[pet.s];
    if (!T.fetch) return null;
    const x0 = S.cam.x + 4, x1 = S.cam.x + VW - 4;
    const ok = (x, gy) => Math.abs(gy - pet.y) < 14 && (T.fetch === "near" ? Math.abs(x - p.x) < K.fetchNear : x > x0 && x < x1);
    let best = null, bd = 1e9;
    const consider = (kind, ref, x) => { const d = Math.abs(x - pet.x); if (d < bd) { bd = d; best = { kind, ref, x }; } };
    if (S.cashD && !cashFull()) for (const d of S.cashD) if (d.rest && d.t > 0.3 && ok(d.x, d.gy)) consider("cash", d, d.x);
    for (const pw of S.pows) {
      if (pw.got || pw.k === "max" && !T.ammo || !POWS[pw.k]) continue;
      if (ok(pw.x, pw.y + 30)) consider("pow", pw, pw.x);
    }
    return best;
  }
  function grab(f) {
    const p = S.player;
    if (f.kind === "cash") {
      const d = f.ref, i = S.cashD ? S.cashD.indexOf(d) : -1;
      if (i < 0) return;
      S.cashD.splice(i, 1);
      const got = gainCash(d.v);
      if (got) {
        S.earned = (S.earned || 0) + got;
        ptsPop(d.x, d.y - 14, got, d.col || (got >= 100 ? "#ffd84a" : "#7dff6a"));
        UI.pop(got);
        SFX.coin(got >= 500);
      }
      return;
    }
    const pw = f.ref;
    if (pw.got) return;
    pw.got = 1;
    if (online()) {  // no online o power-up é dividido: mesmo caminho de quando o jogador encosta
      if (ONL.powTake(pw)) takePow(pw);
      return;
    }
    if (pw.k === "max") {
      // turbo traz a caixa de munição, mas só com metade: soma metade da reserva de cada arma
      const T = TIERS[pet.s];
      for (const w of p.ws) if (w) { const full = wst(w).res; w.res = Math.min(full, w.res + Math.ceil(full * T.ammo)); }
      if (!SFX.play("pw_max", { vol: 1, var: 0 })) SFX.power();
      UI.toast("RALPH TROUXE MEIA MUNI\u00C7\u00C3O", POWS.max.c);
      return;
    }
    takePow(pw);
  }
  function biteDmg(z) {
    const T = TIERS[pet.s];
    if (z.boss) return Math.max(1, Math.round((z.maxHp || z.hp) * T.boss));
    if (T.kill) return z.hp + 1;
    return Math.max(1, Math.round(zHP(Math.max(1, S.round || 1)) * T.frac));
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
      pet.cd = TIERS[pet.s].cd;
      const z = pet.tgt;
      SFX.play("pet_morde_" + pet.s, { pan: pan(pet.x), vol: 0.7, cat: "pet", max: 2 });
      if (z && z.state === "in" && z.hp > 0 && Math.abs(z.x - pet.x) < K.biteR + 10 && Math.abs(z.y - pet.y) < 16) {
        hurtZ(z, biteDmg(z), false, "pet", pet.face, z.x - pet.face * 6, z.y - 14);
      }
    }
    if (pet.actT >= R[1] / R[2]) pet.act = null;
  }
  function update(dt) {
    tickRemote(dt);
    if (!pet) return;
    const p = S.player;
    if (!p) { pet = null; return; }
    netOut(dt);
    pet.at += dt;
    pet.cd -= dt;
    pet.barkT -= dt;
    pet.growlT -= dt;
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
    let close = false, f = null;
    if (!z && !p.dead && !(p.down > 0)) {
      f = fetchTarget(p);
      if (f) {
        goal = f.x;
        run = true;
        if (Math.abs(f.x - pet.x) <= K.grabR) { grab(f); f = null; goal = p.x - p.face * K.back; run = false; }
      }
    }
    if (z) {
      // fica do lado em que já está (senão vira de um lado pro outro quando o zumbi passa por cima)
      const side = Math.sign(pet.x - z.x) || -pet.face;
      close = Math.abs(z.x - pet.x) <= K.biteR;
      goal = z.x + side * (K.biteR - 6);
      run = true;
      if (close && pet.cd <= 0) { start("bite", z); return; }
      if (pet.growlT <= 0) {  // avistou: rosna antes de latir
        pet.growlT = rnd(K.growlCd[0], K.growlCd[1]);
        pet.barkT = Math.max(pet.barkT, 1.1);
        SFX.play("pet_rosna_" + pet.s, { pan: pan(pet.x), vol: 0.6, cat: "pet", max: 2 });
        pet.gN = (pet.gN || 0) + 1;
      }
      if (!close && pet.barkT <= 0) { start("bark", z); return; }  // colado no zumbi não late: espera a mordida
    }
    const dx = goal - pet.x, ad = Math.abs(dx);
    if (!close && (ad > K.slack || (z || f) && ad > 2)) {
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
  function drawOne(c, s, x, y, face, row, f) {
    const im = img(s);
    if (!im.complete || !im.naturalWidth) return;
    c.save();
    c.translate(Math.round(x), Math.round(y) - K.sole);
    if (face < 0) c.scale(-1, 1);
    c.drawImage(im, f * K.fw, row * K.fh, K.fw, K.fh, -K.cx, 0, K.fw, K.fh);
    c.restore();
  }
  function draw(c) {
    for (const k in REM) {
      const r = REM[k];
      if (S.t - r.t > 1.5) { delete REM[k]; continue; }
      drawOne(c, r.s, r.x, r.y, r.face, r.row, r.f);
    }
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
  // ---------- online: manda o meu Ralph, recebe e desenha o dos outros ----------
  const ANIMS = ["idle", "walk", "run", "bark", "bite"];
  const REM = {};
  let netT = 0;
  function frameOf() {
    const R = K.rows[pet.act || pet.anim];
    return pet.act ? Math.min(R[1] - 1, Math.floor(pet.actT * R[2])) : Math.floor(pet.at * R[2]) % R[1];
  }
  function netOut(dt) {
    if (!online() || !ONL.petSend) return;
    netT -= dt;
    if (netT > 0) return;
    netT = 0.1;
    ONL.petSend([ORDER.indexOf(pet.s), Math.round(pet.x), Math.round(pet.y), pet.face < 0 ? -1 : 1, ANIMS.indexOf(pet.act || pet.anim), frameOf(), pet.gN || 0]);
  }
  function netIn(who, d) {
    if (!d || !online()) return;
    const s = ORDER[d[0]], a = ANIMS[d[4]] || "idle";
    if (!s) return;
    const r = REM[who] || (REM[who] = { x: d[1], y: d[2], a: "idle", gN: d[6] || 0 });
    // sons do Ralph dos outros, mais baixos
    const v = { pan: pan(d[1]), vol: 0.35, cat: "pet", max: 3 };
    if (a !== r.a && a === "bark") SFX.play("pet_late_" + s, v);
    if (a !== r.a && a === "bite") SFX.play("pet_morde_" + s, v);
    if ((d[6] || 0) > r.gN) SFX.play("pet_rosna_" + s, v);
    r.s = s; r.face = d[3]; r.a = a; r.row = K.rows[a][0]; r.f = Math.min(d[5] | 0, K.rows[a][1] - 1); r.gN = d[6] || 0;
    r.tx = d[1]; r.ty = d[2]; r.t = S.t;
    if (Math.abs(r.x - r.tx) > 120 || Math.abs(r.y - r.ty) > 40) { r.x = r.tx; r.y = r.ty; }
  }
  function tickRemote(dt) {
    for (const k in REM) {
      const r = REM[k];
      if (r.tx == null) continue;
      const q = Math.min(1, dt * 12);
      r.x += (r.tx - r.x) * q;
      r.y += (r.ty - r.y) * q;
    }
  }

  // ---------- LOJA DA QUEBRADA > CACHORRO ----------
  // ícone da loja: primeiro quadro parado de cada skin, recortado
  for (const s of ORDER) {
    const cv = document.createElement("canvas");
    cv.width = 44;
    cv.height = 30;
    ICONS["pet_" + s] = cv;
    const im = img(s);
    const paint = () => { const x = cv.getContext("2d"); x.clearRect(0, 0, 44, 30); x.drawImage(im, 2, 1, 44, 30, 0, 0, 44, 30); };
    if (im.complete && im.naturalWidth) paint(); else im.addEventListener("load", paint);
  }
  function items() {
    return ORDER.map((s) => ({ t: "pet", id: "pet_" + s, tier: s, name: TIERS[s].name, price: TIERS[s].price, icon: "pet_" + s, desc: TIERS[s].desc }));
  }
  function state(it, st) {
    const cur = S.petTier ? TIERS[S.petTier].n : 0, n = TIERS[it.tier].n;
    if (cur === n) return { price: st.price, owned: 1, label: "NO TIME", dis: true };
    if (cur > n) return { price: st.price, label: "JÁ TEM MELHOR", dis: true };
    return { price: st.price, label: cur ? "TROCAR" : "COMPRAR" };
  }
  if (!SHOP_CATS.some((c) => c.k === "pet")) SHOP_CATS.push({ k: "pet", name: "CACHORRO" });
  {
    const si0 = shopItems;
    shopItems = function (cat) { return cat === "pet" ? items() : si0.apply(this, arguments); };
    const ss0 = shopState;
    shopState = function (it) {
      const st = ss0.apply(this, arguments);
      return it && it.t === "pet" ? state(it, st) : st;
    };
    const sb0 = shopBuy;
    shopBuy = function (it) {
      const ok = sb0.apply(this, arguments);
      if (ok && it && it.t === "pet") buy(it.tier);
      return ok;
    };
  }
  return { reset, update, draw, buy, items, netIn, remote: REM, get: () => pet, tiers: TIERS, K, fetchTarget: (p) => pet && fetchTarget(p || S.player) };
})();
