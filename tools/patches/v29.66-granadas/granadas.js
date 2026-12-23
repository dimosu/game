/* ==== GRANADAS v29.66 ==== as cinco granadas do dono (arte em tools/granadas/folha) no lugar da GRANADA e do MOLOTOV antigos.
   ABACAXI  explode 1,6 s depois de jogar (mesmos números da granada antiga)
   MOLOTOV  quebra no chão e pega fogo por 6 s (mesmos números do antigo)
   QUICANTE quica no chão e na parede e explode quando encosta num zumbi (ou depois de 3,2 s)
   TÉRMICA  gruda no zumbi ou no chão e queima forte num ponto só por 7 s
   CACHO    explode e solta 6 bombinhas que estouram em volta
   Valores em NADES. Skins no ARMÁRIO, aba GRANADAS: só mudam o visual.
   Online: quem joga a granada decide tudo (dano, explosão, chamas) e avisa os outros pela mensagem "gr":
     ["t", n, tipo, x, y, vx, vy, skin]     jogou
     ["a", n, tipo, x, y, nid do zumbi, skin]  térmica começou a queimar
     ["x", n, tipo, x, y, bombinhas, skin]  explodiu / quebrou
   Nos outros aparelhos ela tem net = 1: aparece igual, mas não machuca ninguém (senão o dano contaria em dobro). */
const GRAN = window.GRAN = (() => {
  const ATLAS = /*ATLAS*/null, PNG = /*PNG*/"";
  const IDS = Object.keys(NADES), M = ATLAS.meta;
  const pan = (x) => clamp((x - S.cam.x) / VW * 2 - 1, -1, 1);
  const arm = () => window.ARM;

  // ---------- arte ----------
  const vazio = () => { const c = document.createElement("canvas"); c.width = c.height = 1; return c; };
  const MINI = {};
  for (const k of IDS) {
    if (!GUNS[k]) GUNS[k] = { img: vazio(), grip: [0, 0], muz: [0, 0], fore: null, w: 1, h: 1, set: new Set() };
    GUNS[k].name = NADES[k].name;
  }
  const mini = (k, sk) => { const A = arm(); return A && A.cut[k + "." + (sk || "padrao") + "@m"] || MINI[k + "." + (sk || "padrao")] || MINI[k + ".padrao"]; };
  /** Skin equipada desta granada. */
  const skin = (k) => { try { return arm().eq(k); } catch (e) { return "padrao"; } };
  /** Ícones da loja (tamanho da folha) e do HUD (miniatura) com a skin equipada. */
  function icones() {
    for (const k of IDS) {
      ICONS[k] = GUNS[k].img;
      const m = mini(k, skin(k));
      if (m) ICONS["mini_" + k] = m;
    }
    try { UI.last.nk = null; } catch (e) {}
  }
  let folha = null;
  function junta() {
    const A = arm();
    if (!A || !A.ok || !folha || A.gran) return;
    A.gran = 1;
    for (const k in ATLAS.q) {
      if (!A.cut[k]) A.cut[k] = recorta(k);
      if (!/@m$/.test(k)) { A.q[k] = ATLAS.q[k]; A.pts[k] = { grip: [0, 0], muz: [0, 0] }; }
    }
    A.meta.classes.granadas = M.classe;
    Object.assign(A.meta.unicas, M.unicas);
    Object.assign(A.meta.colecao, M.colecao);
    A.meta.kits[M.kit.id] = { n: M.kit.n, classe: "granadas" };
    A.aplicar();
    A.repinta && A.repinta();
  }
  function recorta(k) {
    const r = ATLAS.q[k], c = document.createElement("canvas");
    c.width = r[2]; c.height = r[3];
    c.getContext("2d").drawImage(folha, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]);
    return c;
  }
  if (arm()) {
    const A = arm(), ap0 = A.aplicar, im0 = A.img;
    A.aplicar = function () { junta(); const r = ap0.apply(this, arguments); icones(); return r; };
    // a folha das granadas já é grande: não tem versão @2
    A.img = (a, s, g) => NADES[a] ? A.cut[a + "." + (s || "padrao")] || A.cut[a + ".padrao"] : im0(a, s, g);
    A.nome = (a) => (WEAP[a] || NADES[a] || {}).name || a;
    A.infoGran = (a) => { const N = NADES[a]; return N ? "<span>DANO <b>" + dano(N) + "</b></span><span>LEVA <b>" + N.max + "</b></span><span>LOJA <b>R$" + N.price.toLocaleString("pt-BR") + "</b></span>" : ""; };
  }
  const im = new Image();
  im.onload = () => {
    folha = im;
    for (const k in ATLAS.q) if (/@m$/.test(k)) MINI[k.slice(0, -2)] = recorta(k);
    for (const k of IDS) if (GUNS[k].img.width < 2) { const c = recorta(k + ".padrao"); Object.assign(GUNS[k], { img: c, w: c.width, h: c.height }); }
    icones();
    junta();
  };
  im.src = PNG;

  // ---------- números para a loja ----------
  const dano = (N) => N.seg ? N.dmg * 2 + "/s" : N.kids ? N.dmg + "+" + N.kids + "x" + N.kdmg : String(N.dmg);
  const total = (N) => N.seg ? N.dmg * 2 * N.seg : N.dmg + (N.kids || 0) * N.kdmg;
  /** Barras da loja da partida: [dano, texto, raio, texto]. */
  const barras = (N) => [Math.sqrt(total(N) / 2100), dano(N), N.radius / 82, N.radius];

  // ---------- qual está na mão ----------
  const tem = (p) => IDS.filter((k) => p.nades[k] > 0);
  /** A granada que sai agora: a escolhida, ou a primeira que ainda tem. */
  const daVez = (p) => p.nades[p.nadeSel] > 0 ? p.nadeSel : tem(p)[0] || null;
  /** Troca para a próxima que o jogador tem. */
  function prox() {
    const p = S.player, t = p ? tem(p) : [];
    if (!t.length) return false;
    p.nadeSel = t[(t.indexOf(p.nadeSel) + 1) % t.length];
    SFX.swap();
    return true;
  }

  // ---------- jogar ----------
  let num = 0;
  const manda = (d) => { try { ONL.grSend(d); } catch (e) {} };
  const r0 = Math.round, r2 = (v) => Math.round(v * 100) / 100;
  function joga() {
    const p = S.player;
    if (!p || p.dead || p.down > 0 || p.melT > 0) return;
    const k = daVez(p);
    if (!k) { SFX.deny(); return; }
    p.nades[k]--;
    p.nadeSel = k;
    p.nadeSel = daVez(p) || k;
    const [sx, sy] = shoulder(p), a = p.aim, sp = 340;
    const q = { k, n: ++num, sk: skin(k), x: sx, y: sy, vx: Math.cos(a) * sp + p.vx * 0.5, vy: Math.sin(a) * sp - 120, t: 0, rot: 0 };
    S.nades.push(q);
    SFX.whoosh();
    manda(["t", q.n, k, r0(sx), r0(sy), r0(q.vx), r0(q.vy), q.sk]);
  }

  // ---------- estouro ----------
  // fx = granada do parceiro (só visual). leve = bombinha: sem clarão de tela e com pouca tremida (são seis seguidas)
  function estoura(x, y, r, dmg, pd, fx, leve) {
    const f0 = UI.flash, sh = S.cam.shake, o0 = S.fxOnly;
    if (fx) S.fxOnly = 1;
    if (leve) UI.flash = () => {};
    try { explode(x, y, r, dmg, pd); } finally {
      S.fxOnly = o0;
      if (leve) { UI.flash = f0; S.cam.shake = Math.max(sh, 3); }
    }
  }
  function filhas() {
    const N = NADES.cacho, l = [];
    for (let i = 0; i < N.kids; i++) l.push([r0((i - (N.kids - 1) / 2) * 62 + rnd(-14, 14)), r0(-rnd(190, 290)), r2(0.55 + i * 0.13 + rnd(0, 0.06))]);
    return l;
  }
  function solta(q, l) {
    for (const f of l || []) S.nades.push({ k: "filha", sk: q.sk, x: q.x, y: q.y - 6, vx: f[0], vy: f[1], fim: f[2], t: 0, rot: 0, net: q.net });
  }
  function fim(q, kids) {
    const N = NADES[q.k], fx = !!q.net, pd = CONFIG.explosives.frag.player;
    q.dead = 1;
    if (q.k === "molotov") {
      boom(q.x, q.y - 8, 26, 1);
      S.fires.push({ x: q.x, y: q.y, w: N.radius * 2, t: N.seg, tick: 0, fx: fx ? 1 : 0 });
      SFX.explode((q.x - S.cam.x) / VW * 2 - 1);
      try { SFX.glass(pan(q.x)); } catch (e) {}
      for (let i = 0; i < 18; i++) S.parts.push({ x: q.x, y: q.y - 3, vx: rnd(-120, 120), vy: rnd(-160, -30), life: 0.5, max: 0.5, col: pick(["#cfe8f0", "#a06b3e", "#ffcf6b"]), sz: 1, g: 600 });
    } else estoura(q.x, q.y - 4, N.radius, N.dmg, pd, fx);
    if (q.k === "cacho") solta(q, kids = kids || filhas());
    if (!fx) manda(["x", q.n, q.k, r0(q.x), r0(q.y), kids || 0, q.sk]);
  }

  // ---------- física ----------
  const encosta = (q) => S.zs.find((z) => z.state !== "dead" && !(z.emerge > 0.4) && Math.abs(z.x - q.x) < 13 && q.y > z.y - z.h - 3 && q.y < z.y + 3);
  function voa(q, dt) {
    q.vy += 700 * dt;
    q.rot += q.vx * dt * 0.08;
    const bola = q.k === "quica", dx = q.vx * dt, dy = q.vy * dt;
    if (wallT(q.x, q.y, dx, 0) <= 1) q.vx *= bola ? -0.85 : -0.45;
    else q.x += dx;
    const gy = groundBelow(q.x, q.y);
    if (q.y + dy < gy || q.vy <= 0) { q.y += dy; return false; }
    q.y = gy;
    const forte = q.vy > 90;
    if (bola) { q.vy = q.vy > 60 ? -Math.max(150, q.vy * 0.82) : 0; q.vx *= 0.94; }
    else { q.vy *= -0.35; q.vx *= 0.6; if (Math.abs(q.vy) < 30) q.vy = 0; }
    if (forte && q.k !== "molotov" && q.k !== "filha") SFX.play("granada_quica", { pan: pan(q.x), vol: bola ? 0.55 : 0.4 });
    return true;
  }
  function acende(q, z) {
    q.arde = NADES.termica.seg; q.tick = 0; q.vx = q.vy = 0; q.rot = z ? 0.6 : 1.57;
    q.z = z || null;
    if (z) { q.dx = clamp(q.x - z.x, -8, 8); q.dy = clamp(q.y - z.y, -z.h * 0.62, -10); }
    try { SFX.hiss(); } catch (e) {}
    if (!q.net) manda(["a", q.n, q.k, r0(q.x), r0(q.y), z && z.nid || 0, q.sk]);
  }
  function queima(q, dt) {
    const N = NADES.termica;
    q.arde -= dt; q.tick -= dt;
    if (q.arde <= 0) { q.dead = 1; return; }
    if (q.z) {
      if (q.z.state === "dead" || S.zs.indexOf(q.z) < 0) q.z = null; // caiu junto com o zumbi: continua queimando no chão
      else { q.x = q.z.x + q.dx; q.y = q.z.y + q.dy; }
    } else {
      const gy = groundBelow(q.x, q.y);
      if (q.y < gy) { q.vy = (q.vy || 0) + 700 * dt; q.y = Math.min(gy, q.y + q.vy * dt); } else q.vy = 0;
    }
    S.dyn.push({ x: q.x, y: q.y - 5, r: 74, c: "#ffe2b0", i: 0.8 + Math.random() * 0.12, life: 0 });
    if (Math.random() < 0.75) S.parts.push({ x: q.x, y: q.y - 5, vx: rnd(-85, 85), vy: rnd(-150, -30), life: 0.45, max: 0.45, col: pick(["#ffffff", "#fff3c4", "#ffcf6b", "#ff9a2a"]), sz: 1, g: 420 });
    if (Math.random() < 0.12) S.parts.push({ x: q.x + rnd(-3, 3), y: q.y - 12, vx: rnd(-8, 8), vy: rnd(-40, -20), life: 1, max: 1, col: "#8a8378", sz: 2, g: -20, smoke: 1 });
    if (q.tick > 0 || q.net) return;
    q.tick = 0.5;
    for (const o of S.dynp) if (o.alive && (o.k === "gas" || o.k === "barrel") && Math.abs(o.x + o.w / 2 - q.x) < o.w / 2 + 8 && q.y > o.y - o.h - 6 && q.y < o.y + 6) dynHit(o, 999, q.x);
    for (const z of S.zs.slice()) if (z.state !== "dead" && Math.abs(z.x - q.x) < N.radius && q.y > z.y - z.h - 6 && q.y < z.y + 14) hurtZ(z, N.dmg, false, "fire", 0);
    const p = S.player;
    if (p && !p.dead && !(p.down > 0) && Math.abs(p.x - q.x) < 16 && q.y > p.y - 56 && q.y < p.y + 8) hurtPlayer(6);
  }
  function rastro(q) {
    const c = M.rastro[q.k + "." + q.sk];
    if (c && !(q.arde > 0) && Math.abs(q.vx) + Math.abs(q.vy) > 60) S.parts.push({ x: q.x, y: q.y - 4, vx: rnd(-10, 10), vy: rnd(-10, 10), life: 0.35, max: 0.35, col: c, sz: 1, g: 0 });
  }
  /** Um passo de todas as granadas no ar, no chão ou queimando. */
  function update(dt) {
    for (const q of S.nades.slice()) {
      if (q.dead) continue;
      q.t += dt;
      if (q.arde > 0) { queima(q, dt); continue; }
      if (q.quebrou) { if (q.t - q.quebrou > 2) q.dead = 1; continue; } // molotov do parceiro no chão: espera o aviso dele
      rastro(q);
      const chao = voa(q, dt);
      if (q.k === "filha") {
        if (q.t >= q.fim) { q.dead = 1; const N = NADES.cacho; estoura(q.x, q.y - 4, N.kr, N.kdmg, 14, q.net, 1); }
        continue;
      }
      if (q.net) { // quem jogou é que manda explodir; se o aviso não vier, some
        if (q.k === "molotov" && chao) q.quebrou = q.t;
        if (q.t > 6) q.dead = 1;
        continue;
      }
      if (q.k === "frag") { if (q.t > NADES.frag.pavio) fim(q); }
      else if (q.k === "cacho") { if (q.t > NADES.cacho.pavio) fim(q); }
      else if (q.k === "molotov") { if (chao) fim(q); }
      else if (q.k === "quica") { if (q.t > NADES.quica.pavio || q.t > 0.06 && encosta(q)) fim(q); }
      else if (q.k === "termica") { const z = q.t > 0.04 && encosta(q); if (z || chao) acende(q, z); }
    }
    S.nades = S.nades.filter((q) => !q.dead);
  }

  // ---------- desenho ----------
  function draw(c) {
    for (const q of S.nades) {
      if (q.quebrou || q.dead) continue;
      const x = Math.round(q.x), y = Math.round(q.y);
      if (q.k === "filha") {
        P.r(c, x - 3, y - 5, 6, 5, "#050403"); P.r(c, x - 2, y - 4, 4, 3, "#616c51"); P.r(c, x - 2, y - 4, 4, 1, "#a3a478");
        if ((S.t * 12 | 0) % 2) P.r(c, x - 1, y - 7, 2, 2, "#ff4a4a");
        continue;
      }
      const im = mini(q.k, q.sk);
      if (!im) continue;
      c.save();
      c.translate(x, y - (im.height >> 1) + 2);
      c.rotate(q.rot);
      c.drawImage(im, -im.width / 2 | 0, -im.height / 2 | 0);
      c.restore();
      if (q.arde > 0) { // miolo branco e chama curta: queima num ponto só
        const f = Math.min(1, q.arde * 2), h = Math.round((11 + Math.abs(Math.sin(S.t * 9 + q.n)) * 6) * f), b = y - 4;
        for (let i = 0; i < h; i++) { // afina para cima e balança na ponta
          const v = i / h, w = Math.max(1, Math.round(5 * (1 - v * v))), o = Math.round(Math.sin(S.t * 12 + i * 0.5) * 2 * v);
          P.r(c, x - w + o, b - i, w * 2, 1, v > 0.7 ? "#ff8a2a" : "#ffb84a");
          if (v < 0.75) P.r(c, x - (w >> 1) + o, b - i, Math.max(1, w), 1, v < 0.4 ? "#ffffff" : "#ffe9a8");
        }
        P.r(c, x - 3, b, 6, 2, "#ffffff");
      } else if (q.k === "molotov") {
        const h = 3 + (S.t * 14 | 0) % 3;
        P.r(c, x - 1, y - im.height - h + 2, 3, h, "#ff8a2a"); P.r(c, x, y - im.height - h + 3, 1, h - 1, "#ffe08a");
      } else if ((q.k === "frag" || q.k === "cacho") && (S.t * 12 | 0) % 2) P.r(c, x - 1, y - im.height - 1, 2, 2, "#ff4a4a");
    }
  }

  // ---------- online ----------
  const num1 = (v, lim) => typeof v === "number" && isFinite(v) && Math.abs(v) <= lim ? v : null;
  function rede(d, who) {
    if (!Array.isArray(d) || S.mode === "menu" || !S.nades) return;
    const [t, n, k] = d;
    if (!Object.prototype.hasOwnProperty.call(NADES, k)) return;
    const x = num1(d[3], 1e5), y = num1(d[4], 1e4);
    if (x == null || y == null) return;
    const s = d[t === "t" ? 7 : 6], sk = typeof s === "string" && ATLAS.q[k + "." + s] ? s : "padrao";
    let q = S.nades.find((o) => o.net && o.who === who && o.n === n && o.k === k);
    if (t === "t") {
      const vx = num1(d[5], 3e3), vy = num1(d[6], 3e3);
      if (q || vx == null || vy == null || S.nades.length > 60) return;
      S.nades.push({ k, n, who, net: 1, sk, x, y, vx, vy, t: 0, rot: 0 });
      if (Math.abs(x - S.cam.x - VW / 2) < VW) SFX.whoosh();
      return;
    }
    if (!q) { q = { k, n, who, net: 1, sk, vx: 0, vy: 0, t: 0, rot: 0 }; S.nades.push(q); }
    q.x = x; q.y = y; q.quebrou = 0;
    if (t === "a" && k === "termica") acende(q, d[5] ? S.zs.find((z) => z.nid === d[5] && z.state !== "dead") : null);
    else if (t === "x") {
      const l = Array.isArray(d[5]) ? d[5].slice(0, NADES.cacho.kids).filter((f) => Array.isArray(f) && num1(f[0], 1e3) != null && num1(f[1], 1e3) != null && num1(f[2], 3) != null) : [];
      fim(q, l);
      S.nades = S.nades.filter((o) => !o.dead);
    }
  }

  // ---------- HUD ----------
  /** Pinta o botão de jogar e a fileira de granadas; só mexe quando algo muda. */
  function hud(L) {
    const p = S.player, sel = daVez(p) || p.nadeSel, meus = tem(p), nk = sel + IDS.map((k) => p.nades[k] + (GUNS[k].skin || "")).join();
    if (L.nk === nk) return;
    L.nk = nk;
    p.nadeSel = sel;
    const b = $("bNade"), ch = $("nadeChip");
    paintIcon(b.querySelector("canvas"), sel, 30, 30);
    b.querySelector("b").textContent = p.nades[sel];
    b.querySelector(".lb").textContent = NADES[sel].name;
    b.classList.toggle("none", !meus.length);
    ch.innerHTML = "";
    for (const k of meus.length ? meus : [sel]) {
      const s = document.createElement("span"), c = document.createElement("canvas"), t = document.createElement("b");
      s.className = "ng" + (k === sel && p.nades[k] ? " sel" : "") + (p.nades[k] ? "" : " zero");
      s.dataset.k = k;
      t.textContent = p.nades[k];
      s.append(c, t);
      ch.append(s);
      paintIcon(c, "mini_" + k, 20, 18);
    }
    ch.classList.toggle("none", !meus.length);
  }
  addEventListener("keydown", (e) => { if (e.code === "KeyH" && !e.repeat && S.mode === "play" && !S.shopOpen) prox(); });
  return { IDS, update, draw, joga, prox, rede, hud, icones, barras, skin, mini };
})();
