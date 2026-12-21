/* ==== POEIRA E MUNICAO v29.47 ==== itens novos na LOJA DA QUEBRADA.
   EQUIPAMENTO > POEIRA MÁGICA (R$ 5.000): por 2 minutos você anda 5% mais rápido, o chute quase mata zumbi
   comum (95% da vida máxima; no chefe, 3x o chute normal), a recarga de qualquer arma fica instantânea e
   TODO tiro sai com a munição preparada que você tiver. Comprar de novo renova os 2 minutos.

   Aba MUNIÇÃO — munição preparada por nível. O nível dita a cadência:
     nível 1 -> 1 tiro preparado a cada 10 · nível 2 -> 1 a cada 5 · nível 3 -> intercala (um sim, um não)
     BALA EXPLOSIVA   (só escopeta)       NV1 R$ 2.500 · NV2 R$ 4.000 · NV3 R$ 6.000
       o tiro preparado estoura no acerto e acerta todo mundo em volta (40% do dano total do tiro, raio 30)
     BALA INCENDIÁRIA (qualquer arma)     NV1 R$ 2.000 · NV2 R$ 3.200 · NV3 R$ 4.800
       põe fogo: 30% do dano do tiro por segundo durante 3 s
     BALA VENENOSA    (qualquer arma)     NV1 R$ 1.800 · NV2 R$ 2.800 · NV3 R$ 4.200
       veneno: 15% do dano por segundo durante 5 s e o zumbi fica 30% mais lento
   BALA PERFURANTE (só sniper), mesma cadência; o tiro preparado atravessa SEM perder dano:
     NV1 R$ 2.000 -> 1 a cada 10, atravessa 2 · NV2 R$ 3.500 -> 1 a cada 5, atravessa 3 ·
     NV3 R$ 5.000 -> intercala, atravessa 5 (sem ela a sniper perde 40% a cada zumbi)

   MUNIÇÃO PREPARADA TEM ESTOQUE PRÓPRIO (40 de cada; perfurante 25). Cada tiro preparado gasta 1 da munição
   normal da arma E 1 do estoque preparado; recarregar uma não enche a outra. Recarregar a preparada custa
   mais que a normal (MUNIÇÃO CHEIA é R$ 600): explosiva R$ 1.800, incendiária R$ 1.500, venenosa R$ 1.200,
   perfurante R$ 1.500. Acabou o estoque: o tiro sai normal até recarregar.
   A loja é estendida embrulhando shopItems/shopState/shopBuy (como a v29.45 e a v29.46). */
const AMMO = (() => {
  const CAD = [0, 10, 5, 2];  // cadência por nível
  const CFG = {
    dust: { price: 5000, time: 120, speed: 1.05, kickFrac: 0.95, kickBoss: 3 },
    types: {
      boom: { name: "BALA EXPLOSIVA", short: "EXPLOSIVA", col: "#ff8a1e", gun: "shotgun", prices: [0, 2500, 4000, 6000], stock: 40, refill: 1800,
        what: "só escopeta: o tiro preparado estoura e acerta todo mundo em volta (40% do dano total do tiro)" },
      fogo: { name: "BALA INCENDI\u00C1RIA", short: "INCENDI\u00C1RIA", col: "#ff5a1e", gun: null, prices: [0, 2000, 3200, 4800], stock: 40, refill: 1500, dot: 0.3, time: 3,
        what: "qualquer arma: o tiro preparado põe fogo, 30% do dano por segundo durante 3 s" },
      veneno: { name: "BALA VENENOSA", short: "VENENOSA", col: "#6ad83a", gun: null, prices: [0, 1800, 2800, 4200], stock: 40, refill: 1200, dot: 0.15, time: 5, slow: 0.7,
        what: "qualquer arma: o tiro preparado envenena, 15% do dano por segundo durante 5 s, e deixa o zumbi 30% mais lento" }
    },
    boomR: 30, boomFrac: 0.4,
    perf: { name: "BALA PERFURANTE", prices: [0, 2000, 3500, 5000], n: [0, 2, 3, 5], stock: 25, refill: 1500 }
  };
  const TYPES = ["boom", "fogo", "veneno"];
  // estado da partida
  const R = { dustT: 0, lv: {}, left: {}, n: {}, now: {}, perf: 0, perfLeft: 0, perfN: 0, perfOn: false, boomDmg: 0, boomShot: -1 };
  function reset() {
    R.dustT = 0;
    for (const t of TYPES) { R.lv[t] = 0; R.left[t] = 0; R.n[t] = 0; R.now[t] = false; }
    R.perf = 0; R.perfLeft = 0; R.perfN = 0; R.perfOn = false; R.boomShot = -1;
    if (S.player) S.player.poeiraT = 0;
  }
  reset();
  const dustOn = (p) => !!p && p === S.player && R.dustT > 0;

  // ---------- poeira mágica ----------
  function kickDmg(z, base, p) {
    if (!dustOn(p)) return base;
    if (z.boss) return base * CFG.dust.kickBoss;
    return Math.max(base, (z.maxHp || z.hp) * CFG.dust.kickFrac);
  }
  // ---------- tiro: decide o que ESTE tiro leva ----------
  function shot(p, W) {
    for (const t of TYPES) R.now[t] = false;
    R.perfOn = false;
    if (p !== S.player || W.proj || W.kind === "ray") return;
    const dust = dustOn(p);
    for (const t of TYPES) {
      const T = CFG.types[t], lv = R.lv[t];
      if (!lv || T.gun && W.kind !== T.gun) continue;
      R.n[t]++;
      if (R.left[t] <= 0 || !(dust || R.n[t] % CAD[lv] === 0)) continue;
      R.now[t] = true;
      R.left[t]--;
      if (R.left[t] <= 0) UI.toast("ACABOU A " + T.short + " \u00B7 RECARREGUE NA LOJA", "#c9c2b0");
    }
    if (R.now.boom) { R.boomDmg = wst(curW()).dmg * (W.pellets || 1) * CFG.boomFrac; R.boomShot = -1; }
    if (W.kind === "sniper" && R.perf > 0) R.perfN++;
    if (W.kind === "sniper" && R.perf > 0 && R.perfLeft > 0 && (dust || R.perfN % CAD[R.perf] === 0)) {
      R.perfOn = true;
      R.perfLeft--;
      if (R.perfLeft <= 0) UI.toast("ACABOU A PERFURANTE \u00B7 RECARREGUE NA LOJA", "#c9c2b0");
    }
  }
  function pierce(base, W) {
    return R.perfOn && W.kind === "sniper" ? Math.max(base, CFG.perf.n[R.perf] - 1) : base;
  }
  function fall(W, n) {
    return R.perfOn && W.kind === "sniper" && n < CFG.perf.n[R.perf] ? 1 : 0.6;
  }
  function boom(x, y) {
    const r = CFG.boomR;
    for (const o of S.zs) {
      if (o.state === "dead" || o.hp <= 0) continue;
      const cy = o.y - (o.h || 50) * 0.5;
      if (Math.abs(o.x - x) < r + 8 && Math.abs(cy - y) < r + 20) hurtZ(o, R.boomDmg, false, "boom", Math.sign(o.x - x) || 1, o.x, cy);
    }
    for (let i = 0; i < 18; i++) S.parts.push({ x, y, vx: rnd(-150, 150), vy: rnd(-170, 30), life: 0.4, max: 0.4, col: pick(["#ffe08a", "#ff8a1e", "#ff4a1e", "#fff"]), sz: 2, g: 300 });
    S.cam.shake = Math.max(S.cam.shake, 3);
    try { SFX.explode(clamp((x - S.cam.x) / VW * 2 - 1, -1, 1), true); } catch (e) {}
  }
  function dot(z, t, dmg) {
    const T = CFG.types[t], key = t === "fogo" ? "qzFogo" : "qzVeneno";
    const d = z[key] || (z[key] = { acc: 0, tick: 0.5, pt: 0 });
    d.t = T.time;
    d.dps = Math.max(d.dps || 0, dmg * T.dot);
    if (t === "veneno" && !d.slow) { d.slow = 1; d.spd0 = z.spd; z.spd *= T.slow; }
  }
  function hit(z, dmg, x, y) {
    if (R.now.boom && R.boomShot !== S.shotN) {  // uma explosão por tiro, no primeiro chumbo que acerta
      R.boomShot = S.shotN;
      boom(x, y);
    }
    if (z.state === "dead" || z.hp <= 0) return;
    if (R.now.fogo) dot(z, "fogo", dmg);
    if (R.now.veneno) dot(z, "veneno", dmg);
  }
  function tickDots(dt) {
    for (const z of S.zs) {
      for (const key of ["qzFogo", "qzVeneno"]) {
        const d = z[key];
        if (!d) continue;
        if (z.state === "dead" || z.hp <= 0 || d.t <= 0) {
          if (d.slow && z.state !== "dead") z.spd = d.spd0;
          z[key] = null;
          continue;
        }
        const fire = key === "qzFogo";
        d.t -= dt;
        d.acc += d.dps * dt;
        d.pt -= dt;
        if (d.pt <= 0) {
          d.pt = 0.08;
          S.parts.push({ x: z.x + rnd(-6, 6), y: z.y - rnd(8, (z.h || 50) * 0.8), vx: rnd(-10, 10), vy: rnd(-60, -20), life: 0.5, max: 0.5,
            col: fire ? pick(["#ffe08a", "#ff8a1e", "#ff4a1e"]) : pick(["#6ad83a", "#a8f070", "#3a8a1e"]), sz: fire ? 2 : 1, g: -20 });
        }
        d.tick -= dt;
        if (d.tick <= 0 && d.acc >= 1) {  // agrupa o dano em pulsos de 0,5 s
          d.tick = 0.5;
          const v = d.acc;
          d.acc = 0;
          hurtZ(z, v, false, fire ? "fire" : "poison", 0, z.x, z.y - 30);
        }
      }
    }
  }
  // ---------- tempo, brilho e HUD ----------
  let hud = null, hudT = 0;
  function update(dt) {
    const p = S.player;
    if (R.dustT > 0) {
      R.dustT = Math.max(0, R.dustT - dt);
      if (p) p.poeiraT = R.dustT;
      if (p && !p.dead && Math.random() < dt * 14) S.parts.push({ x: p.x + rnd(-10, 10), y: p.y - rnd(6, 58), vx: rnd(-15, 15), vy: rnd(-40, -10), life: 0.6, max: 0.6, col: pick(["#ffffff", "#f4f0ff", "#c8e8ff"]), sz: 1, g: -10 });
      if (R.dustT <= 0) UI.toast("A POEIRA M\u00C1GICA PASSOU", "#c9c2b0");
    }
    tickDots(dt);
    hudT -= dt;
    if (hudT <= 0) { hudT = 0.25; paintHud(); }
  }
  function paintHud() {
    if (!hud) {
      hud = document.createElement("div");
      hud.id = "qzBuffs";
      document.body.appendChild(hud);
    }
    const on = S.mode === "play" || S.mode === "pause";
    const parts = [];
    if (on && R.dustT > 0) { const s = Math.ceil(R.dustT); parts.push('<b style="color:#fff">POEIRA ' + Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2) + "</b>"); }
    for (const t of TYPES) if (on && R.lv[t]) {
      const T = CFG.types[t];
      parts.push('<b style="color:' + (R.left[t] > 0 ? T.col : "#7a7486") + '">' + T.short + " NV" + R.lv[t] + " x" + R.left[t] + "</b>");
    }
    if (on && R.perf) parts.push('<b style="color:' + (R.perfLeft > 0 ? "#c9d1dc" : "#7a7486") + '">PERFURANTE NV' + R.perf + " x" + R.perfLeft + "</b>");
    hud.innerHTML = parts.join("");
    hud.style.display = parts.length ? "flex" : "none";
  }
  // ---------- ícones (pixel art) ----------
  function icon(id, draw, w, h) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const x = c.getContext("2d");
    const px = (a, b, cw, ch, col) => { x.fillStyle = col; x.fillRect(a, b, cw, ch); };
    draw(px);
    ICONS[id] = c;
  }
  // saquinho branco amarrado, com brilho
  icon("poeira", (px) => {
    const O = "#050403";
    px(7, 1, 4, 2, O); px(8, 2, 2, 1, "#d8c27a");
    px(6, 3, 6, 2, O); px(7, 3, 4, 2, "#e8e4dc");
    px(4, 5, 10, 9, O); px(5, 5, 8, 8, "#f4f0ea"); px(5, 11, 8, 2, "#d6d0c4"); px(11, 6, 1, 5, "#ffffff");
    px(6, 4, 6, 1, "#c8a24a");
    px(1, 2, 1, 1, "#c8e8ff"); px(0, 3, 3, 1, "#ffffff"); px(1, 4, 1, 1, "#c8e8ff");
    px(15, 8, 1, 1, "#c8e8ff"); px(14, 9, 3, 1, "#ffffff"); px(15, 10, 1, 1, "#c8e8ff");
    px(3, 14, 1, 1, "#ffffff"); px(13, 1, 1, 1, "#ffffff");
  }, 17, 15);
  function bullet(id, tip, band, dots) {
    icon(id, (px) => {
      const O = "#050403";
      for (let i = 0; i < 3; i++) {
        const y = 1 + i * 5;
        px(1, y, 15, 4, O);
        px(2, y + 1, 8, 2, "#c9a227"); px(2, y + 1, 8, 1, "#ffe08a");
        px(10, y + 1, 4, 2, band); px(14, y + 1, 1, 2, tip); px(15, y + 2, 1, 1, tip);
      }
      for (let i = 0; i < dots; i++) px(18, 3 + i * 4, 2, 2, "#ffe08a");
    }, 21, 16);
  }
  const TIP = { boom: ["#ff4a1e", "#ff8a1e"], fogo: ["#ffe08a", "#ff5a1e"], veneno: ["#a8f070", "#3a8a1e"] };
  for (let n = 1; n <= 3; n++) {
    for (const t of TYPES) bullet("ammo_" + t + n, TIP[t][0], TIP[t][1], n);
    bullet("ammo_perf" + n, "#ffffff", "#9aa5b0", n);
  }

  // ---------- loja ----------
  const cadTxt = (lv) => lv === 3 ? "intercala (um tiro sim, um não)" : "1 tiro a cada " + CAD[lv];
  function itemsMun() {
    const out = [];
    for (const t of TYPES) for (let n = 1; n <= 3; n++) {
      const T = CFG.types[t];
      out.push({ t: "mun", id: "ammo_" + t + n, typ: t, lv: n, name: T.name + " NV" + n, price: T.prices[n], icon: "ammo_" + t + n,
        desc: T.what + ". cadência: " + cadTxt(n) + ". estoque " + T.stock + ", recarga R$ " + T.refill + " (à parte da munição normal). com a POEIRA MÁGICA, todo tiro sai preparado" });
    }
    for (let n = 1; n <= 3; n++) {
      const P = CFG.perf;
      out.push({ t: "mun", id: "ammo_perf" + n, typ: "perf", lv: n, name: P.name + " NV" + n, price: P.prices[n], icon: "ammo_perf" + n,
        desc: "só sniper: o tiro preparado atravessa " + P.n[n] + " inimigos sem perder dano (sem ela a sniper perde 40% a cada zumbi). cadência: " + cadTxt(n) + ". estoque " + P.stock + ", recarga R$ " + P.refill + " (à parte da munição normal). com a POEIRA MÁGICA, todo tiro sai preparado" });
    }
    return out;
  }
  const DUST = { t: "dust", id: "poeira", name: "POEIRA M\u00C1GICA", price: CFG.dust.price, icon: "poeira",
    desc: "saquinho de poeira mágica: por 2 minutos anda 5% mais rápido, o chute quase mata zumbi comum, qualquer arma recarrega na hora e todo tiro sai com a sua munição preparada" };
  const lvOf = (t) => t === "perf" ? R.perf : R.lv[t];
  const leftOf = (t) => t === "perf" ? R.perfLeft : R.left[t];
  const conf = (t) => t === "perf" ? CFG.perf : CFG.types[t];
  function state(it, st) {
    if (it.t === "dust") return { price: st.price, owned: R.dustT > 0 ? 1 : 0, label: R.dustT > 0 ? "RENOVAR" : "COMPRAR" };
    const C = conf(it.typ), cur = lvOf(it.typ);
    if (cur === it.lv) {  // já tem este nível: o cartão vira a recarga da preparada (mais cara que a normal)
      const left = leftOf(it.typ);
      return left >= C.stock ? { price: C.refill, owned: 1, count: left, label: "CHEIA", dis: true }
        : { price: C.refill, owned: 1, count: left, label: "RECARREGAR" };
    }
    if (cur > it.lv) return { price: st.price, label: "J\u00C1 TEM MELHOR", dis: true };
    return { price: st.price, label: cur ? "MELHORAR" : "COMPRAR" };
  }
  function buy(it) {
    if (it.t === "dust") {
      R.dustT = CFG.dust.time;
      if (S.player) S.player.poeiraT = R.dustT;
      UI.toast("POEIRA M\u00C1GICA: 2 MINUTOS", "#ffffff");
      return;
    }
    const C = conf(it.typ), re = lvOf(it.typ) === it.lv;
    if (it.typ === "perf") { R.perf = it.lv; R.perfLeft = C.stock; if (!re) R.perfN = 0; }
    else { R.lv[it.typ] = it.lv; R.left[it.typ] = C.stock; if (!re) R.n[it.typ] = 0; }
    UI.toast((re ? "RECARREGOU " : "") + C.name + " NV" + it.lv + " x" + C.stock, it.typ === "perf" ? "#c9d1dc" : C.col);
  }
  if (!SHOP_CATS.some((c) => c.k === "mun")) SHOP_CATS.push({ k: "mun", name: "MUNI\u00C7\u00C3O" });
  {
    const si0 = shopItems;
    shopItems = function (cat) {
      if (cat === "mun") return itemsMun();
      const L = si0.apply(this, arguments);
      return cat === "gear" ? L.concat([DUST]) : L;
    };
    const ss0 = shopState;
    shopState = function (it) {
      const st = ss0.apply(this, arguments);
      return it && (it.t === "dust" || it.t === "mun") ? state(it, st) : st;
    };
    const sb0 = shopBuy;
    shopBuy = function (it) {
      const ok = sb0.apply(this, arguments);
      if (ok && it && (it.t === "dust" || it.t === "mun")) buy(it);
      return ok;
    };
  }
  return { reset, update, shot, pierce, fall, hit, kickDmg, dustOn, cfg: CFG, st: R };
})();
