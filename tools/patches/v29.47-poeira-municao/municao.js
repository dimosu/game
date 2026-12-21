/* ==== POEIRA E MUNICAO v29.47 ==== itens novos na LOJA DA QUEBRADA.
   EQUIPAMENTO > POEIRA MÁGICA (R$ 5.000): por 2 minutos você anda 5% mais rápido, o chute quase mata zumbi
   comum (95% da vida máxima; no chefe, 3x o chute normal) e a recarga de qualquer arma fica instantânea.
   Comprar de novo renova os 2 minutos.
   Aba MUNIÇÃO (carga que vale para qualquer arma de fogo, uma por vez; comprar outra troca):
     BALA EXPLOSIVA   R$ 3.500, 60 tiros: estoura no acerto e acerta quem está em volta (35% do dano, raio 26)
     BALA INCENDIÁRIA R$ 3.000, 90 tiros: põe fogo, 30% do dano do tiro por segundo durante 3 s
     BALA VENENOSA    R$ 2.500, 90 tiros: envenena, 15% do dano por segundo durante 5 s e deixa 30% mais lento
   BALA PERFURANTE (só sniper), vale a partida toda: a bala atravessa SEM perder dano
     nível 1 R$ 2.000 -> 2 inimigos, nível 2 R$ 3.500 -> 3, nível 3 R$ 5.000 -> 5
   (sem ela a sniper já atravessa, mas perde 40% do dano a cada zumbi atravessado)
   A loja é estendida embrulhando shopItems/shopState/shopBuy (como a v29.45 e a v29.46). */
const AMMO = (() => {
  const CFG = {
    dust: { price: 5000, time: 120, speed: 1.05, kickFrac: 0.95, kickBoss: 3 },
    elem: {
      explosiva: { name: "BALA EXPLOSIVA", price: 3500, shots: 60, col: "#ff8a1e", r: 26, splash: 0.35,
        desc: "60 tiros que estouram no acerto: acerta também quem está em volta (35% do dano)" },
      incendiaria: { name: "BALA INCENDI\u00C1RIA", price: 3000, shots: 90, col: "#ff5a1e", dot: 0.3, time: 3,
        desc: "90 tiros que põem fogo: o zumbi queima 30% do dano do tiro por segundo durante 3 s" },
      venenosa: { name: "BALA VENENOSA", price: 2500, shots: 90, col: "#6ad83a", dot: 0.15, time: 5, slow: 0.7,
        desc: "90 tiros com veneno: 15% do dano por segundo durante 5 s e o zumbi fica 30% mais lento" }
    },
    perf: [
      null,
      { name: "BALA PERFURANTE NV1", price: 2000, n: 2 },
      { name: "BALA PERFURANTE NV2", price: 3500, n: 3 },
      { name: "BALA PERFURANTE NV3", price: 5000, n: 5 }
    ]
  };
  const ELEM = ["explosiva", "incendiaria", "venenosa"];
  // estado da partida
  const R = { dustT: 0, kind: null, left: 0, perf: 0, shotOn: false, boomShot: -1 };
  function reset() {
    R.dustT = 0; R.kind = null; R.left = 0; R.perf = 0; R.shotOn = false; R.boomShot = -1;
    if (S.player) S.player.poeiraT = 0;
  }
  const dustOn = (p) => !!p && p === S.player && R.dustT > 0;

  // ---------- poeira mágica ----------
  function kickDmg(z, base, p) {
    if (!dustOn(p)) return base;
    if (z.boss) return base * CFG.dust.kickBoss;
    return Math.max(base, (z.maxHp || z.hp) * CFG.dust.kickFrac);
  }
  // ---------- tiro ----------
  function shot(p, W) {
    R.shotOn = false;
    if (p !== S.player || !R.kind || R.left <= 0 || W.proj || W.kind === "ray") return;
    R.left--;
    R.shotOn = true;
    if (R.left <= 0) { UI.toast("ACABOU A " + CFG.elem[R.kind].name, "#c9c2b0"); R.kind = null; }
  }
  function pierce(base, W) {
    const L = CFG.perf[R.perf];
    return L && W.kind === "sniper" ? Math.max(base, L.n - 1) : base;
  }
  function fall(W, n) {
    const L = CFG.perf[R.perf];
    return L && W.kind === "sniper" && n < L.n ? 1 : 0.6;
  }
  function hit(z, dmg, x, y) {
    if (!R.shotOn) return;
    const k = R.kind || R.lastKind;
    const E = CFG.elem[k];
    if (!E) return;
    if (k === "explosiva") {
      if (R.boomShot === S.shotN) return;  // uma explosão por tiro (escopeta não vira bomba)
      R.boomShot = S.shotN;
      for (const o of S.zs) {
        if (o === z || o.state === "dead" || o.hp <= 0) continue;
        if (Math.hypot(o.x - x, o.y - 30 - y) < E.r + 10) hurtZ(o, dmg * E.splash, false, "boom", Math.sign(o.x - x) || 1, o.x, o.y - 30);
      }
      for (let i = 0; i < 12; i++) S.parts.push({ x, y, vx: rnd(-120, 120), vy: rnd(-140, 30), life: 0.35, max: 0.35, col: pick(["#ffe08a", "#ff8a1e", "#ff4a1e", "#fff"]), sz: 2, g: 300 });
      S.cam.shake = Math.max(S.cam.shake, 2);
      try { SFX.explode(clamp((x - S.cam.x) / VW * 2 - 1, -1, 1), true); } catch (e) {}
      return;
    }
    // fogo e veneno: dano por segundo (renova se acertar de novo)
    const d = z.qzDot || (z.qzDot = {});
    d.k = k; d.t = E.time; d.dps = Math.max(d.k === k ? d.dps || 0 : 0, dmg * E.dot);
    if (k === "venenosa" && !d.slow) { d.slow = 1; d.spd0 = z.spd; z.spd *= E.slow; }
  }
  function tickDots(dt) {
    for (const z of S.zs) {
      const d = z.qzDot;
      if (!d) continue;
      if (z.state === "dead" || z.hp <= 0 || d.t <= 0) {
        if (d.slow && z.state !== "dead") z.spd = d.spd0;
        z.qzDot = null;
        continue;
      }
      d.t -= dt;
      d.acc = (d.acc || 0) + d.dps * dt;
      d.pt = (d.pt || 0) - dt;
      if (d.pt <= 0) {
        d.pt = 0.08;
        const fire = d.k === "incendiaria";
        S.parts.push({ x: z.x + rnd(-6, 6), y: z.y - rnd(8, (z.h || 50) * 0.8), vx: rnd(-10, 10), vy: rnd(-60, -20), life: 0.5, max: 0.5,
          col: fire ? pick(["#ffe08a", "#ff8a1e", "#ff4a1e"]) : pick(["#6ad83a", "#a8f070", "#3a8a1e"]), sz: fire ? 2 : 1, g: -20 });
      }
      if (d.acc >= 1 && (d.tick = (d.tick || 0) - dt) <= 0) {  // agrupa o dano em pulsos de 0,5 s
        d.tick = 0.5;
        const v = d.acc;
        d.acc = 0;
        hurtZ(z, v, false, d.k === "incendiaria" ? "fire" : "poison", 0, z.x, z.y - 30);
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
    if (on && R.kind) parts.push('<b style="color:' + CFG.elem[R.kind].col + '">' + CFG.elem[R.kind].name.replace("BALA ", "") + " x" + R.left + "</b>");
    if (on && R.perf) parts.push('<b style="color:#c9d1dc">PERFURANTE NV' + R.perf + "</b>");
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
    }, dots ? 21 : 17, 16);
  }
  bullet("ammo_explosiva", "#ff4a1e", "#ff8a1e", 0);
  bullet("ammo_incendiaria", "#ffe08a", "#ff5a1e", 0);
  bullet("ammo_venenosa", "#a8f070", "#3a8a1e", 0);
  for (let n = 1; n <= 3; n++) bullet("ammo_perf" + n, "#ffffff", "#9aa5b0", n);

  // ---------- loja ----------
  function itemsMun() {
    const out = ELEM.map((k) => ({ t: "mun", id: "ammo_" + k, k, name: CFG.elem[k].name, price: CFG.elem[k].price, icon: "ammo_" + k, desc: CFG.elem[k].desc }));
    for (let n = 1; n <= 3; n++) {
      const L = CFG.perf[n];
      out.push({ t: "mun", id: "ammo_perf" + n, perf: n, name: L.name, price: L.price, icon: "ammo_perf" + n,
        desc: "só sniper, vale a partida toda: a bala atravessa " + L.n + " inimigos sem perder dano (sem ela a sniper perde 40% a cada zumbi)" });
    }
    return out;
  }
  const DUST = { t: "dust", id: "poeira", name: "POEIRA M\u00C1GICA", price: CFG.dust.price, icon: "poeira",
    desc: "saquinho de poeira mágica: por 2 minutos anda 5% mais rápido, o chute quase mata zumbi comum e qualquer arma recarrega na hora" };
  function state(it, st) {
    if (it.t === "dust") return { price: st.price, owned: R.dustT > 0 ? 1 : 0, label: R.dustT > 0 ? "RENOVAR" : "COMPRAR" };
    if (it.perf) {
      if (R.perf === it.perf) return { price: st.price, owned: 1, label: "CARREGADA", dis: true };
      if (R.perf > it.perf) return { price: st.price, label: "J\u00C1 TEM MELHOR", dis: true };
      return { price: st.price, label: "COMPRAR" };
    }
    if (R.kind === it.k) return { price: st.price, owned: 1, count: R.left, label: "RECARREGAR" };
    return { price: st.price, label: R.kind ? "TROCAR" : "COMPRAR" };
  }
  function buy(it) {
    if (it.t === "dust") {
      R.dustT = CFG.dust.time;
      if (S.player) S.player.poeiraT = R.dustT;
      UI.toast("POEIRA M\u00C1GICA: 2 MINUTOS", "#ffffff");
      return;
    }
    if (it.perf) { R.perf = it.perf; UI.toast(it.name + " CARREGADA", "#c9d1dc"); return; }
    R.kind = it.k;
    R.lastKind = it.k;
    R.left = CFG.elem[it.k].shots;
    UI.toast(it.name + " x" + R.left, CFG.elem[it.k].col);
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
