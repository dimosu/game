// ===== ANIM (v29.32): animações novas.
// - recarga própria por tipo de arma: pistola (pente + puxa o ferrolho), submetralhadora/fuzil (pente, tapa, alavanca),
//   escopeta (cartucho por cartucho + bombeia), sniper (abre ferrolho, pente, fecha), metralhadora (abre a tampa, troca a
//   caixa de munição, fecha), lança-foguete (pega o foguete nas costas), arma de raio (troca a célula)
// - 3 socos que alternam (direto, cruzado com a outra mão, gancho) e golpes alternados nas armas brancas
//   (faca, taco, facão, katana, machado, vergalhão), cada uma com o seu jeito
// - zumbis: cada um anda num ritmo, alguns mancam e alguns travam e tremem (o quadro desenhado é o mesmo do tiro)
// Os 3 chutes ficam no RIG_ANIMS (Kick, Kick2, Kick3), escolhidos em bodyState por p.kickV.
const ANIM = (() => {
  // quadros-chave da recarga: [fase, onde está a mão de apoio, inclinação da arma (+ = cano pra baixo), tranco na arma]
  const REC = {
    pistol: [[0, "fore", 0], [0.18, "belt", 0.5], [0.4, "mag", 0.55], [0.5, "mag", 0.5], [0.62, "slide", 0.15], [0.74, "slideB", 0.1, 3], [0.86, "fore", 0], [1, "fore", 0]],
    smg: [[0, "fore", 0], [0.12, "mag", 0.35], [0.3, "belt", 0.45], [0.52, "mag", 0.5], [0.58, "magUp", 0.42, 1.5], [0.7, "cock", 0.2], [0.8, "cockB", 0.15, 2.5], [0.92, "fore", 0.02], [1, "fore", 0]],
    rifle: [[0, "fore", 0], [0.12, "mag", 0.35], [0.3, "belt", 0.45], [0.52, "mag", 0.5], [0.58, "magUp", 0.42, 1.5], [0.7, "cock", 0.2], [0.8, "cockB", 0.15, 2.5], [0.92, "fore", 0.02], [1, "fore", 0]],
    sniper: [[0, "fore", 0], [0.12, "bolt", -0.05], [0.22, "boltB", -0.05, 2], [0.42, "belt", 0.25], [0.6, "mag", 0.3], [0.74, "boltB", 0], [0.84, "bolt", 0, 2], [1, "fore", 0]],
    shotgun: [[0, "fore", 0], [0.1, "belt", -0.25], [0.22, "port", -0.3, 1], [0.34, "belt", -0.3], [0.46, "port", -0.3, 1], [0.58, "belt", -0.3], [0.7, "port", -0.3, 1], [0.8, "fore", -0.1], [0.88, "foreB", 0, 3], [0.96, "fore", 0], [1, "fore", 0]],
    lmg: [[0, "fore", 0], [0.14, "top", 0.1], [0.24, "topUp", 0.1], [0.42, "belt", 0.15], [0.6, "mag", 0.18], [0.72, "topUp", 0.1], [0.8, "top", 0.08, 1.5], [0.9, "fore", 0], [1, "fore", 0]],
    rocket: [[0, "fore", 0], [0.2, "back", -0.2], [0.45, "back2", -0.25], [0.7, "rear", -0.15, 2], [0.85, "fore", 0], [1, "fore", 0]],
    ray: [[0, "fore", 0], [0.2, "belt", 0.3], [0.5, "rear", 0.25], [0.62, "rearIn", 0.2, 2], [0.85, "fore", 0], [1, "fore", 0]]
  };
  const ITEM = { shotgun: ["#c0262a", "#e8c25a"], ray: ["#7dff6a", "#2a5a2a"], lmg: ["#3a3a30", "#c9a24a"], rocket: null };
  const kindOf = (p) => (WEAP[curW(p).id] || {}).kind || "rifle";
  // onde fica cada ponto da arma (mundo), a partir de gunPoints
  function ponto(nome, p, gp) {
    const G = GUNS[curW(p).id], g0 = G.grip, mu = G.muz, f = p.face;
    switch (nome) {
      case "fore": return gp.fore;
      case "foreB": { const c = Math.cos(gp.a), s = Math.sin(gp.a); return [gp.fore[0] - c * 6, gp.fore[1] - s * 6]; }
      case "belt": return [p.x - f * 2, p.y - 30];
      case "mag": return gp.mag;
      case "magUp": return [gp.mag[0], gp.mag[1] - 2];
      case "slide": return gp.tr(lerp(g0[0], mu[0], 0.75), mu[1] - 2);
      case "slideB": return gp.tr(lerp(g0[0], mu[0], 0.35), mu[1] - 2);
      case "cock": return gp.tr(g0[0] + 3, g0[1] - 4);
      case "cockB": return gp.tr(g0[0] - 2, g0[1] - 4);
      case "bolt": return gp.tr(g0[0] + 3, g0[1] - 3);
      case "boltB": return gp.tr(g0[0] - 1, g0[1] - 4);
      case "port": return gp.tr(g0[0] + 7, g0[1] + 2);
      case "top": return gp.tr(g0[0] + 6, g0[1] - 5);
      case "topUp": { const q = gp.tr(g0[0] + 6, g0[1] - 5); return [q[0], q[1] - 5]; }
      case "back": return [p.x - f * 10, p.y - 58];
      case "back2": return [p.x - f * 14, p.y - 64];
      case "rear": return gp.tr(1, g0[1]);
      case "rearIn": return gp.tr(4, g0[1]);
    }
    return gp.fore;
  }
  // segmento atual da recarga: [quadro anterior, próximo, u 0..1]
  function seg(p) {
    const K = REC[kindOf(p)] || REC.rifle, ph = relPhase(p);
    let i = 0;
    while (i < K.length - 2 && ph >= K[i + 1][0]) i++;
    const a = K[i], b = K[i + 1], u = clamp((ph - a[0]) / Math.max(0.001, b[0] - a[0]), 0, 1);
    return [a, b, u];
  }
  // inclinação da arma (no lugar do relTilt antigo)
  function tilt(p) {
    if (!(p.relT > 0)) return 0;
    const [a, b, u] = seg(p);
    return lerp(a[2], b[2], ease(u));
  }
  // tranco da arma (puxar ferrolho, bombear, encaixar)
  function puxa(p) {
    if (!(p.relT > 0)) return 0;
    const [, b, u] = seg(p);
    return b[3] ? -b[3] * Math.sin(Math.PI * u) : 0;
  }
  // mão de apoio durante a recarga
  function mao(p, gp) {
    const [a, b, u] = seg(p), A = ponto(a[1], p, gp), B = ponto(b[1], p, gp), e = ease(u);
    return [lerp(A[0], B[0], e), lerp(A[1], B[1], e)];
  }
  // o que a mão leva (cartucho, pente, célula, caixa) quando sai do cinto
  function item(c, p, sup) {
    if (!(p.relT > 0)) return;
    const k = kindOf(p), [a] = seg(p);
    if (a[1] !== "belt" && !(k === "rocket" && a[1] === "back2")) return;
    const x = Math.round(sup[0]), y = Math.round(sup[1]);
    if (k === "rocket") { P.r(c, x - 2, y - 2, 5, 3, "#5a6a3a"); P.r(c, x + 3 * p.face, y - 1, 1, 1, "#c0262a"); return; }
    const I = ITEM[k];
    if (I) { P.r(c, x - 1, y - 1, 3, 2, I[0]); P.r(c, x + (p.face > 0 ? 2 : -2), y - 1, 1, 2, I[1]); return; }
    P.r(c, x - 1, y - 2, 2, 4, "#2a2a30");
  }
  // pente caindo só nas armas de pente
  const cartucho = (w) => { const k = (WEAP[w.id] || {}).kind; return k !== "shotgun" && k !== "rocket"; };
  // sons extras: um cartucho por vez na escopeta
  function som(p, pan) {
    if (!(p.relT > 0) || kindOf(p) !== "shotgun") return;
    const ph = relPhase(p);
    p.relS2 = p.relS2 || 0;
    for (const [n, t] of [[1, 0.22], [2, 0.46]]) if (p.relS2 < n && ph > t) { p.relS2 = n; SFX.reloadPart("shell", pan); }
  }
  // ---------- golpes alternados ----------
  const NV = { soco: 3, faca: 3, taco: 2, facao: 2, katana: 2, machado: 2, lanca: 2, marreta: 1 };
  let v = 0;
  function pose(k, ph) {
    if (!v) return null;
    const L = (a, b, t) => a + (b - a) * ease(clamp(t, 0, 1));
    if (k === "soco") {
      if (v === 1) {
        // cruzado: a mão de trás soca, a da frente fica na guarda
        const r = ph < 0.25 ? L(6, 3, ph / 0.25) : ph < 0.45 ? L(3, 22, (ph - 0.25) / 0.2) : L(22, 7, (ph - 0.45) / 0.55);
        return { ad: -0.55, r: 7, wa: 0, far: { ad: 0.05, r } };
      }
      // gancho de baixo pra cima
      const ad = ph < 0.3 ? L(1.3, 1.5, ph / 0.3) : ph < 0.48 ? L(1.5, -0.9, (ph - 0.3) / 0.18) : L(-0.9, 0.3, (ph - 0.48) / 0.52);
      const r = ph < 0.3 ? L(8, 7, ph / 0.3) : ph < 0.48 ? L(7, 15, (ph - 0.3) / 0.18) : L(15, 9, (ph - 0.48) / 0.52);
      return { ad, r, wa: ad };
    }
    if (k === "faca") {
      if (v === 1) {
        const ad = ph < 0.28 ? L(-1.4, -1.6, ph / 0.28) : ph < 0.48 ? L(-1.6, 0.9, (ph - 0.28) / 0.2) : L(0.9, 0.3, (ph - 0.48) / 0.52);
        return { ad, r: 14, wa: ad + 0.5 };
      }
      const ad = ph < 0.28 ? L(1.0, 1.2, ph / 0.28) : ph < 0.48 ? L(1.2, -1.0, (ph - 0.28) / 0.2) : L(-1.0, 0.2, (ph - 0.48) / 0.52);
      return { ad, r: 14, wa: ad - 0.4 };
    }
    if (k === "taco") {
      // tacada de lado (beisebol): de trás pra frente, terminando no alto
      const ad = ph < 0.35 ? L(0.4, 2.7, ph / 0.35) : ph < 0.58 ? L(2.7, 0.05, (ph - 0.35) / 0.23) : L(0.05, -0.7, (ph - 0.58) / 0.42);
      return { ad, r: 12, wa: ad + 0.6, two: 1 };
    }
    if (k === "facao") {
      const ad = ph < 0.3 ? L(0.6, 1.4, ph / 0.3) : ph < 0.5 ? L(1.4, -1.3, (ph - 0.3) / 0.2) : L(-1.3, -0.6, (ph - 0.5) / 0.5);
      return { ad, r: 14, wa: ad + 0.2 };
    }
    if (k === "katana") {
      const ad = ph < 0.28 ? L(0.6, 1.5, ph / 0.28) : ph < 0.46 ? L(1.5, -1.7, (ph - 0.28) / 0.18) : L(-1.7, -0.9, (ph - 0.46) / 0.54);
      return { ad, r: 15, wa: ad - 0.45, two: 1 };
    }
    if (k === "machado") {
      const hp = 0.52, ad = ph < hp - 0.2 ? L(0.2, 2.5, ph / (hp - 0.2)) : ph < hp + 0.04 ? L(2.5, 0.3, (ph - hp + 0.2) / 0.24) : L(0.3, 0.6, (ph - hp - 0.04) / (1 - hp - 0.04));
      return { ad, r: 11, wa: ad, two: 1 };
    }
    if (k === "lanca") {
      const r = ph < 0.3 ? L(10, 4, ph / 0.3) : ph < 0.48 ? L(4, 24, (ph - 0.3) / 0.18) : L(24, 10, (ph - 0.48) / 0.52);
      return { ad: 0.38, r, wa: 0.36, two: 1 };
    }
    return null;
  }
  const prox = (k, cur) => ((cur | 0) + 1) % (NV[k] || 1);
  // ---------- zumbis: ritmo, mancar, tremer ----------
  function zv(z) {
    if (z.anv) return z.anv;
    const h = ((z.slot | 0) * 2654435761 + (z.x | 0) * 40503 + (z.type || "").length * 977) >>> 0, r = (n) => ((h >>> n) & 1023) / 1023;
    return z.anv = { rate: 0.86 + r(0) * 0.28, manca: r(10) < 0.25, treme: r(20) < 0.15, ph: r(5) * 7 };
  }
  const zvel = (z) => (z.state === "dead" || z.boss ? 1 : zv(z).rate);
  function zfr(z, s) {
    const n = s.n, V = zv(z);
    let u = ((z.at * (s.sub || 1)) % n + n) % n / n;
    if (V.manca && !z.boss && (z.anim === "Walk" || z.anim === "Run")) u = u < 0.6 ? u / 0.6 * 0.5 : 0.5 + (u - 0.6) / 0.4 * 0.5;
    let fr = Math.min(n - 1, Math.floor(u * n));
    if (V.treme && !z.boss && ((z.at * 0.9 + V.ph) % 6) < 0.35) fr = (fr + n - 1) % n;
    return fr;
  }
  // ---- corrida variada (v29.33): cada arrancada começa normal ou tática; correndo um tempo com fôlego vira
  // arrancada; com pouca estamina o corpo cansa (passada curta, cabeça baixa). Com arma branca na mão: arrancada.
  const CORRE = { arrancada: 1.6, cansado: 0.3, volta: 0.42 };
  function corre(p) {
    const ST = CONFIG.player.stamina, k = (p.sta == null ? ST.max : p.sta) / ST.max, t = S.t || 0;
    if (!p.runIni || t - (p.runUlt || 0) > 0.3) {
      p.runIni = t;
      p.runBase = Math.random() < 0.5 ? "Run" : "Run4";
      p.runCans = 0;
    }
    p.runUlt = t;
    let me = 0;
    try { me = p === S.player && typeof melEq === "function" && melEq(p); } catch (e) {}
    if (me) return "Run2";
    if (k < CORRE.cansado) p.runCans = 1;
    else if (k > CORRE.volta) p.runCans = 0;
    if (p.runCans) return "Run3";
    if (t - p.runIni > CORRE.arrancada && k > 0.45) return "Run2";
    return p.runBase;
  }
  return {
    corre, CORRE,
    REC, tilt, puxa, mao, item, cartucho, som, pose, prox, zvel, zfr, NV,
    get v() { return v; }, set v(x) { v = x | 0; }
  };
})();
