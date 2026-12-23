/* ==== ROJÃO 12 TIROS v29.50 ==== arma da GELADEIRA (não está na loja nem na parede).
   - 12 rojões por pente (14 na roxa, 16 na dourada/diamante), saem em leque rápido, sobem um pouco
     balançando e estouram em fogos coloridos que machucam quem está em volta (dano em área menor que o RPG,
     sem tremedeira nem clarão de tela a cada tiro).
   - Evolui igual às outras (mesa de upgrade e aba EVOLUIR da loja): azul -> roxa -> dourada -> diamante.
     Além do dano e do pente: na DOURADA cada estouro solta 3 estrelinhas que estouram de novo; na DIAMANTE, 5.
   - Sprite desenhado por código (pixel art 40x14, contorno #050403): feixe de 12 canudos de papel vermelho
     com faixa branca e estrela dourada, coronha e cabo de madeira, pavio na traseira. */
const ROJAO = (() => {
  const ID = "rojao";
  const CFG = { r: 46, sub: 30, subFrac: 0.4, speed: 330, wob: 26, life: 1.5, self: 8 };
  WEAP[ID] = { name: "ROJÃO 12 TIROS", slot: "pri", cat: "box", price: 0, dmg: 260, rate: 0.17, mag: 12, res: 48, rel: 3.2,
    spread: 0.06, kind: "rocket", pellets: 1, proj: "fogo", shake: 2, splash: 1 };
  // ---------- sprite ----------
  const W = 40, H = 14;
  const cv = document.createElement("canvas"), cv2 = document.createElement("canvas");
  cv.width = W; cv.height = H; cv2.width = W * 2; cv2.height = H * 2;
  const g1 = cv.getContext("2d"), g2 = cv2.getContext("2d");
  const px = (x, y, w, h, c) => { g1.fillStyle = c; g1.fillRect(x, y, w, h); g2.fillStyle = c; g2.fillRect(x * 2, y * 2, w * 2, h * 2); };
  {
    const O = "#050403", R = "#c0262a", RL = "#e8473a", RD = "#7a1418", WH = "#f2ede2", WD = "#b8b0a0", GO = "#ffcf3a", GD = "#b08a1a";
    const WO = "#8a5a2a", WL = "#b07a3a", WK = "#5a3a1a", ME = "#5d6478", ML = "#9aa5b0";
    // coronha de madeira
    px(0, 4, 13, 5, O); px(1, 5, 11, 3, WO); px(1, 5, 11, 1, WL); px(1, 7, 11, 1, WK); px(0, 4, 2, 5, O); px(1, 5, 1, 3, "#2a1a10");
    // pavio enrolado saindo da traseira
    px(9, 1, 1, 3, "#d8c070"); px(10, 0, 2, 1, "#d8c070"); px(12, 1, 1, 1, "#ffcf3a");
    // feixe de canudos (3 fileiras de 4 = 12 tiros)
    px(12, 0, 27, 12, O);
    for (const [y0, base, lit, dark] of [[1, R, RL, RD], [4, R, RL, RD], [8, R, RL, RD]]) {
      px(13, y0, 25, 3, base); px(13, y0, 25, 1, lit); px(13, y0 + 2, 25, 1, dark);
    }
    px(13, 7, 25, 1, O);
    // faixas de papel branco e etiqueta com estrela
    for (const x of [17, 31]) { px(x, 1, 2, 10, WH); px(x + 1, 1, 1, 10, WD); }
    px(22, 3, 6, 6, GD); px(23, 4, 4, 4, GO); px(24, 3, 2, 6, GO); px(22, 5, 6, 2, GO); px(24, 5, 2, 2, "#fff6c0");
    // anel de metal traseiro e boca com os 12 furos
    px(13, 1, 1, 10, ME); px(14, 1, 1, 10, ML);
    px(38, 0, 2, 12, O); for (const y of [2, 5, 9]) px(39, y, 1, 1, "#3a2420");
    // cabo e gatilho
    px(15, 11, 5, 3, O); px(16, 11, 3, 2, WO); px(16, 11, 3, 1, WL); px(20, 11, 1, 2, O);
  }
  const set = new Set();
  {
    const d = g1.getImageData(0, 0, W, H).data;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (d[(j * W + i) * 4 + 3] > 40) set.add(i + "," + j);
  }
  const reg = () => { GUNS[ID] = { img: cv, hd: cv2, w: W, h: H, grip: [17, 12], fore: [27, 11], muz: [39, 5], set, name: WEAP[ID].name }; };
  reg();
  if (typeof initGuns === "function") { const ig = initGuns; initGuns = function () { const r = ig.apply(this, arguments); reg(); return r; }; }

  // ---------- projétil e estouro ----------
  const CORES = ["#ff3d8b", "#3ee6ff", "#7dff6a", "#ffcf3a", "#c070ff", "#ff7a2a"];
  const pick2 = (a) => a[(Math.random() * a.length) | 0];
  function estouro(x, y, dmg, col, r, rk, sub) {
    // fogos: anel de faíscas na cor do rojão + branco, luz colorida, som de estouro curto
    const n = sub ? 12 : 22;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.2, v = (sub ? 90 : 150) + Math.random() * 60;
      S.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, life: 0.55 + Math.random() * 0.3, max: 0.85, col: i % 3 ? col : "#fff", sz: 1, g: 160 });
    }
    S.dyn.push({ x, y, r: r * 2.2, c: col, i: 1, life: 0.25 });
    try { SFX.explode((x - S.cam.x) / VW * 2 - 1, true); } catch (e) {}
    S.cam.shake = Math.max(S.cam.shake, sub ? 1 : 2.5);
    S.dmgRk = rk;
    for (const z of S.zs) {
      if (z.state === "dead") continue;
      const d = Math.hypot(z.x - x, z.y - z.h / 2 - y);
      if (d < r) hurtZ(z, dmg * (1 - (d / r) * (1 - CONFIG.explosives.edge)), false, "boom", Math.sign(z.x - x) || 1);
    }
    S.dmgRk = void 0;
    for (const o of S.dynp) if (o.alive && Math.hypot(o.x - x, o.y - o.h / 2 - y) < r * 0.7 + o.w / 2) dynHit(o, 1, x);
    const p = S.player;
    if (!sub && p && !p.dead && Math.hypot(p.x - x, p.y - 30 - y) < r * 0.45) hurtPlayer(CFG.self, (Math.sign(p.x - x) || 1) * 90);
    // evolução: dourada solta 3 estrelinhas, diamante 5
    const ns = sub ? 0 : rk === "diamond" ? 5 : rk === "gold" ? 3 : 0;
    for (let i = 0; i < ns; i++) S.fogoSub.push({ x, y, vx: (Math.random() - 0.5) * 220, vy: -80 - Math.random() * 120, t: 0.3 + Math.random() * 0.25, dmg: dmg * CFG.subFrac, col: pick2(CORES), rk });
  }
  function update(dt) {
    if (!S.fogoSub) S.fogoSub = [];
    for (const q of S.projs) {
      if (q.k !== "fogo") continue;
      if (!q.col) { q.col = pick2(CORES); q.ph = Math.random() * 6; q.dmgF = q.dmg; q.dmg = 0; q.k = "fogo"; }
      q.ph += dt * 14;
      q.vy += (Math.sin(q.ph) * CFG.wob - 40) * dt; // balança e sobe de leve
      S.parts.push({ x: q.x, y: q.y, vx: -q.vx * 0.05 + (Math.random() - 0.5) * 20, vy: (Math.random() - 0.5) * 20, life: 0.35, max: 0.35, col: Math.random() < 0.5 ? q.col : "#ffe08a", sz: 1, g: 60 });
    }
    for (const s of S.fogoSub) {
      s.t -= dt; s.vy += 260 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      S.parts.push({ x: s.x, y: s.y, vx: 0, vy: 0, life: 0.2, max: 0.2, col: s.col, sz: 1, g: 0 });
      if (s.t <= 0) { s.dead = 1; estouro(s.x, s.y, s.dmg, s.col, CFG.sub, s.rk, 1); }
    }
    S.fogoSub = S.fogoSub.filter((s) => !s.dead);
  }
  // updateProjs trata qualquer projétil que não é "rocket" como raio de plasma; o rojão vira "rocket" só na hora de
  // andar/bater (gravidade e rastro de lá), e o estouro de RPG é trocado pelo de fogos
  if (typeof updateProjs === "function") {
    const up0 = updateProjs;
    updateProjs = function (dt) {
      update(dt);
      const meus = S.projs.filter((q) => q.k === "fogo");
      for (const q of meus) { q.k = "rocket"; q.fogo = 1; q.dmg = 0; }
      const ex0 = explode;
      explode = function (x, y, r, dmg, pd) {
        const q = meus.find((m) => m.dead && !m.boomed && Math.abs(m.x - x) < 0.01 && Math.abs(m.y - y) < 0.01);
        if (q) { q.boomed = 1; return estouro(x, y, q.dmgF, q.col, CFG.r, q.rk, 0); }
        return ex0.apply(this, arguments);
      };
      try { up0.apply(this, arguments); } finally { explode = ex0; for (const q of meus) if (!q.dead) q.k = "fogo"; }
    };
  }
  // o tiro sai com a velocidade do rojão (o jogo usa 640 pra qualquer projétil que não é "rocket")
  if (typeof fire === "function") {
    const f0 = fire;
    fire = function () {
      const n0 = S.projs.length, r = f0.apply(this, arguments);
      for (let i = n0; i < S.projs.length; i++) {
        const q = S.projs[i];
        if (q.k !== "fogo") continue;
        const a = Math.atan2(q.vy, q.vx);
        q.vx = Math.cos(a) * CFG.speed; q.vy = Math.sin(a) * CFG.speed; q.life = CFG.life;
      }
      return r;
    };
  }
  // desenho do rojão em voo: varinha + cabeça colorida brilhando
  function draw(g) {
    for (const q of S.projs) {
      if (q.k !== "fogo" || !q.col) continue;
      g.save(); g.translate(q.x, q.y); g.rotate(Math.atan2(q.vy, q.vx));
      P.r(g, -9, 0, 7, 1, "#c9a46a"); P.r(g, -3, -1, 5, 3, "#c0262a"); P.r(g, 2, -1, 2, 3, q.col); P.r(g, 3, 0, 1, 1, "#fff");
      g.restore();
    }
    for (const s of S.fogoSub || []) { P.r(g, s.x - 1, s.y - 1, 2, 2, s.col); }
  }
  return { ID, CFG, draw, estouro };
})();
window.ROJAO = ROJAO;
