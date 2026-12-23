// ==== v29.94: MIS, o motor das missões dos capítulos 2 a 7 (os dados ficam em CAPS). ====
// O anfitrião manda: guarda o estado em `x`, decide quem pegou, segurou ou deixou cair, e manda tudo na mensagem "hi" s.
// O convidado só desenha e avisa o que está segurando ("hi" u). O HIST chama estas funções quando h.mx existe.
var MIS = (() => {
  const H = () => HIST.X;
  const cap = (id) => Object.prototype.hasOwnProperty.call(CAPS, id) ? CAPS[id] : null;
  let x = null;
  const RAIO = 34, REM = 0.4;

  // ---------- gente da história ----------
  const L = (skin, hair, hairC, body) => ({ skin, eyes: 0, hair, hairC, body: body || 0 });
  const GENTE = {
    marcos: { n: "MARCOS", look: L(4, 0, 0), eq: { chest: "jaqueta_preta", legs: "jeans_escuro", feet: "sapato_preto" } },
    duda: { n: "DUDA", look: L(3, 9, 1, 1), eq: { chest: "camisa_tatica", legs: "calca_cargo", feet: "coturno", back: "mochila_pequena" } },
    juninho: { n: "JUNINHO", look: { skin: 5, eyes: 1, hair: 1, hairC: 1, body: 0 }, eq: { hat: "bone_vermelho", chest: "camisa_time", legs: "bermuda", feet: "tenis_branco", belt: "cinto" } },
    luana: { n: "LUANA", look: { skin: 3, eyes: 0, hair: 9, hairC: 0, body: 1 }, eq: { chest: "jaqueta_jeans", legs: "jeans_claro", feet: "tenis_preto", belt: "cinto" } },
    vigia: { n: "VIGIA", look: L(5, 1, 3), eq: { chest: "camisa_social", legs: "calca_cargo", feet: "sapato_preto", hat: "bone_azul" } },
    nenem: { n: "DONA NENÉM", look: L(4, 10, 6, 1), eq: { chest: "camisa_havaiana", legs: "calca_moletom", feet: "chinelo" } },
    morador: { n: "", look: L(4, 1, 0), eq: { chest: "regata_branca", legs: "bermuda", feet: "chinelo" } },
    menino: { n: "", look: L(5, 11, 0), eq: { chest: "camiseta", legs: "bermuda", feet: "tenis" }, k: 0.78 },
    moradora: { n: "", look: L(3, 8, 1, 1), eq: { chest: "camiseta", legs: "jeans_claro", feet: "chinelo" } }
  };
  const FIGS = new Map();
  /** boneco parado ou andando, guardado por quadro (o rig é caro para refazer todo quadro) */
  function boneco(c, q, X, Y, anim, fr, face, k) {
    const G = GENTE[q];
    if (!G) return;
    const an = RIG_ANIMS[anim] ? anim : "Idle", f = (fr | 0) % RIG_ANIMS[an].n, ch = q + an + f;
    let im = FIGS.get(ch);
    if (!im) {
      const [cv, g2] = mkCanvas(140, 120);
      try { rigDrawFrame(g2, 70, 112, G.look, G.eq, an, f, 1, { aura: false }); } catch (e) { console.warn("hist boneco", q, e); }
      if (FIGS.size > 160) FIGS.clear();
      FIGS.set(ch, im = cv);
    }
    k = (k || 1) * (G.k || 1);
    c.save();
    c.imageSmoothingEnabled = false;
    c.translate(Math.round(X), Math.round(Y));
    c.fillStyle = "rgba(0,0,0,.35)"; c.fillRect(-10 * k, -1, 20 * k, 2);
    c.scale((face < 0 ? -1 : 1) * k, k);
    c.drawImage(im, -70, -112);
    c.restore();
  }
  function zumbi(c, vid, X, Y, face, anda) {
    const v = ZV[vid], b = v && v.base;
    if (!b) return;
    const kk = b + (anda ? "_Walk" : "_Idle"), s = SHEETS[kk], im = VIMG[vid + ":" + kk] || IMG[kk];
    if (!s || !im) return;
    try { drawZimg(c, im, kk, (S.t * 5 + T2() * 6 | 0) % s.n, X, Y, face, 1, v.scale || 1); } catch (e) {}
  }
  const T2 = () => CI.on ? CI.t : 0;
  /** peça do criador de mapas desenhada solta (o carro, por exemplo) */
  function peca(c, t, X, Y, op) {
    const D = MAPA.O[t];
    if (!D) return null;
    const f = MAPA.figObj(Object.assign({ k: "obj", t, x: 0, y: 0 }, D.w ? { w: D.w } : {}, D.h ? { h: D.h } : {}, D.cor ? { cor: D.cor } : {}, D.cor2 ? { cor2: D.cor2 } : {}, op));
    c.drawImage(f.c, Math.round(X + f.ox), Math.round(Y + f.oy));
    return f;
  }
  const carro = (c, X, Y) => peca(c, "carro", X, Y, { cor: "#c9302c" });

  // ---------- estado ----------
  const lugar = (q) => { const r = M().rooms[q[0]] || M().rooms[0]; return { x: r.x0 + q[1], y: q[2] == null ? G0 : q[2] }; };
  const sala = (i) => M().rooms[i] || M().rooms[0];
  const naSala = (a, L2) => L2.some((i) => { const r = sala(i); return a.x >= r.x0 && a.x < r.x1; });
  const passo = () => x && x.at ? (x.d.atos[x.k / 100 | 0] || [])[x.k % 100] || null : null;
  const slot = (a) => a === S.player ? (H().net() ? ONL.st.me : 0) : a.slot;
  const ator = (s) => s < 0 ? null : (S.players && S.players.length ? S.players : [S.player]).find((a) => a && (a === S.player || a.remote) && slot(a) === s) || null;
  function cria(id) {
    const d = cap(id);
    x = d ? { id, d, k: 0, at: 0, pts: [], its: [], hp: 0, hpM: 0, pr: 0, ex: 0, tr: 0, cd: 0, mt: 0, cx: 0, T: 0, hold: {}, dito: {}, quieto: 0, hitT: 0, npcT: {} } : null;
    pingT = 0;
    return x;
  }
  /** abre as portas até o cômodo que a missão pede: a história nunca prende quem gastou o dinheiro */
  function abrePortas(s) {
    const q = [].concat(s.pts || [], (s.itens || []).map((i) => i.slice(1)), s.areas || [], s.dest ? [s.dest] : [], s.alvo ? [s.alvo] : [], s.de ? [s.de] : [], s.ate ? [s.ate] : []);
    let a = 0;
    for (const p of q) a = Math.max(a, p[0]);
    let n = 0;
    for (const d of M().doors) if (d.x < sala(a).x0 + 20 && !S.opened[d.id]) { S.opened[d.id] = 1; n++; }
    if (n) { H().aviso("A TROPA ABRIU O CAMINHO", "#7dc8ff"); try { SFX.porta ? SFX.porta() : SFX.clang(); } catch (e) {} }
  }
  function falas(F) { for (const f of F || []) H().diz(f[0], f[1]); }
  function abre(ato, i) {
    const s = x.d.atos[ato][i];
    Object.assign(x, { k: ato * 100 + i, at: 1, T: 0, pr: 0, ex: 0, quieto: 0, hold: {}, dito: {}, lembrou: 0, cm: 0, prep: s.fala ? 1 : 0 });
    x.pts = (s.pts || []).map(() => 0);
    x.its = (s.itens || []).map((q) => { const p = lugar(q.slice(1)); return { k: q[0], x: p.x, y: p.y, c: -1, ok: 0 }; });
    x.hp = x.hpM = s.hp || 0;
    if (s.t === "empurra") x.cx = lugar(s.de).x;
    abrePortas(s);
    falas(s.fala);
    if (s.t === "defesa") { const p = lugar(s.alvo); x.gen = { x: p.x, y: p.y, gy: p.y, onGround: true, plat: null, dead: false, down: 0, gen: 1, vx: 0, vy: 0 }; }
    if (s.t === "defesa" || s.t === "zona") {
      if (S.buyPhase.active) { x.ex = 1; H().rodadaExtra(s.sub || s.obj, s.mul || 1.1); }
      else S.toSpawn += 14;
    }
    H().objetivo();
  }
  function proximo() {
    const s = passo(), ato = x.k / 100 | 0, i = x.k % 100, A = x.d.atos[ato];
    if (!s) return;
    falas(s.ok);
    if (s.av) H().aviso(s.av, "#7dff6a");
    try { SFX.perk(); } catch (e) {}
    x.its = []; x.pts = [];
    if (i + 1 < A.length) return abre(ato, i + 1);
    x.at = 0; x.k = ato * 100 + 99;
    H().objetivo();
    if (ato === 15) return acaba();
    if (S.buyPhase.active) setTimeout(() => { if (HIST.camp() && x && !x.at && S.buyPhase.active) H().solta(); }, 1400);
  }
  function acaba() {
    const h = HIST.h;
    if (h.fim) return;
    h.fase = "fim"; h.fim = 1;
    H().objetivo();
    if (H().anf()) { H().envia(0, 1); H().manda(["c"]); }
    try { SFX.perk(); } catch (e) {}
    for (const z of S.zs) if (z.state !== "dead") { z.hp = 0; killZ(z, false, "nuke"); }
    S.toSpawn = S.spawned;
    cena(() => H().venceu());
  }
  const cena = (fim) => roda(x.d.cena, fim);

  // ---------- ganchos do HIST ----------
  function pausa() {
    const s = passo();
    if (s) { if (s.t === "defesa" || (s.t === "zona" && x.pr >= 1) || s.t === "limpa") proximo(); return; }
    if (x.d.atos[S.round] && S.round < 15 && x.k < S.round * 100) abre(S.round, 0);
  }
  function ronda(n) { if (n === 15 && x.k < 1500) abre(15, 0); }
  /** a pausa entre ondas fica sem relógio enquanto a missão pede alguma coisa */
  const segura = () => !!x && (x.at === 1 || x.k === 1599);
  const viva = () => { const s = passo(); return s && s.t === "defesa" && x.hp > 0; };
  function alvo(z) { return viva() && !z.boss && !z.tec && !HIST.h.fim ? x.gen : null; }
  function hit(d) {
    const s = passo(), h = HIST.h;
    if (!viva() || h.fim) return;
    x.hp = Math.max(0, x.hp - d); x.hitT = 0.15;
    if (x.hp > 0) return;
    h.fim = -1;
    const p = lugar(s.alvo);
    try { SFX.explode(0); } catch (e) {}
    try { boom(p.x, p.y - 14, 60, true); } catch (e) {}
    H().aviso(s.caiu, "#ff5a4a");
    falas(s.falhou);
    setTimeout(() => { if (S.mode === "play") UI.over(false); }, 3200);
  }
  function morte(z) {
    const s = passo();
    HIST.h.tec = null;
    if (!s || s.t !== "foge") return;
    x.its = [{ k: s.item, x: z.x, y: H().chao(z.x, z.y), c: -1, ok: 0 }];
    try { SFX.power(); } catch (e) {}
    H().objetivo();
  }
  function chefe() { x.cm = 1; }

  // ---------- maré, luz que deixa lento e a alavanca do mapa ----------
  /** 0 = seca, 1 = cheia (sobe e desce em 3 s) */
  function mare() {
    const m = x.d.mare;
    if (!m) return 0;
    const t = x.mt % m.T, a = m.T - m.alta;
    return t < a ? Math.max(0, 1 - t / 3) * (x.mt > m.T ? 1 : 0) : Math.min(1, (t - a) / 3);
  }
  const lento = (q) => x.k >= (q.de || 0) && (!q.mare || mare() > 0.5);
  const armaOk = () => { const a = x.d.arma; return !!a && x.k >= (a.de || 0); };
  function puxa() {
    const a = x.d.arma;
    if (!armaOk() || x.cd > 0) return;
    x.tr = a.dur; x.cd = a.cd;
    som(a);
    if (a.tipo === "choque" || a.tipo === "atordoa") S.cam.shake = Math.max(S.cam.shake, 5);
    H().aviso(a.dica, a.cor);
  }
  function som(a) {
    try {
      if (a.des === "agua") SFX.hiss();
      else if (a.des === "som") { SFX.slam(); SFX.crit(); }
      else if (a.des === "sino") { SFX.clang(); setTimeout(() => SFX.clang(), 700); setTimeout(() => SFX.clang(), 1500); }
      else { SFX.power(); SFX.rush(); }
    } catch (e) {}
  }
  /** posição do bonde enquanto ele passa (da esquerda para a direita do cômodo) */
  const bondeX = () => { const a = x.d.arma, r = sala(a.salas[0]); return r.x0 - 90 + (r.x1 - r.x0 + 180) * (1 - x.tr / a.dur); };
  function zumbis(dt) {
    const a = x.d.arma, on = a && x.tr > 0, bx = on && a.tipo === "bonde" ? bondeX() : 0;
    for (const z of S.zs) {
      if (z.state !== "in" || z.boss) continue;
      for (const q of x.d.lenta || []) if (lento(q) && naSala(z, q.salas) && !(z.hurtT > 0)) z.x -= (z.vx || 0) * dt * (1 - q.k);
      if (!on || z.tec || !naSala(z, a.salas)) continue;
      const p = lugar(a.p), dir = Math.sign(z.x - p.x) || 1;
      if (a.tipo === "bonde") {
        if (Math.abs(z.x - bx) < 60 && z.y > G0 - 70 && z.bonde !== x.cdN) { z.bonde = x.cdN; hurtZ(z, Math.max(z.maxHp * 0.85, 60), false, "nuke", 1); if (z.state !== "dead") kickKnock(z, 1); }
      } else if (a.tipo === "empurra") { z.hurtT = Math.max(z.hurtT || 0, 0.12); z.kbv = dir * 150; if (z.anim !== "Hurt") { z.anim = "Hurt"; z.at = 0; } }
      else { z.hurtT = Math.max(z.hurtT || 0, 0.12); z.kbv = 0; if (z.anim !== "Hurt") { z.anim = "Hurt"; z.at = 0; } }
    }
  }

  // ---------- passo a passo (só anfitrião ou sozinho) ----------
  const quantos = (o) => Object.keys(x.hold).filter((k) => k.endsWith(":" + o) && S.t - x.hold[k] < REM).length;
  function meio(s, v) { for (const k in s.meio || {}) if (!x.dito[k] && v >= +k - 1e-6) { x.dito[k] = 1; falas(s.meio[k]); x.quieto = 0; } }
  function update(dt) {
    if (!x) return;
    x.mt += dt;
    if (x.hitT > 0) x.hitT -= dt;
    x.tr = Math.max(0, x.tr - dt); x.cd = Math.max(0, x.cd - dt);
    const s = passo(), me = S.player;
    // água da maré segura o jogador daqui (cada um cuida do seu)
    for (const q of x.d.lenta || []) if (q.mare && lento(q) && me && !me.dead && naSala(me, q.salas) && me.y > G0 - 12) me.x -= (me.vx || 0) * dt * 0.3;
    if (s && s.escondido) medidor(s, dt);
    if (H().conv()) return;
    if (x.tr > 0 && x.cd > x.d.arma.cd - 0.1) x.cdN = (x.cdN || 0) + 1;
    zumbis(dt);
    if (!s || HIST.h.fim) return;
    x.T += dt; x.quieto += dt;
    // ficou perdido: repete a dica no rádio, uma vez por passo
    if (x.quieto > 32 && !x.lembrou && s.dica) { x.lembrou = 1; H().diz("DUDA", s.dica); }
    const J = H().jogadores();
    if (s.t === "segs") {
      let n = 0;
      s.pts.forEach((q, i) => {
        if (x.pts[i] >= 1) { n++; return; }
        const c = quantos("p" + i);
        if (c) { x.pts[i] = Math.min(1, x.pts[i] + dt / (s.dur || 2.2) * (1 + (c - 1) * 0.6)); x.quieto = 0; if (Math.random() < dt * 6) faisca(lugar(q), "#ffd84a", 1); }
        else x.pts[i] = Math.max(0, x.pts[i] - dt * 0.5);
        if (x.pts[i] >= 1) { n++; faisca(lugar(q), "#7dff6a", 14); try { SFX.buy(); } catch (e) {} if (s.des === "alavanca" || s.des === "chave") try { SFX.power(); } catch (e) {} }
      });
      meio(s, n);
      if (n >= s.pts.length) proximo();
    } else if (s.t === "leva") {
      const D = lugar(s.dest);
      for (const o of x.its) {
        if (o.ok) continue;
        const a = ator(o.c);
        if (o.c >= 0) {
          if (!a || a.dead || a.out || a.down > 0) { if (a) { o.x = a.x; o.y = H().chao(a.x, a.y); } o.c = -1; continue; }
          o.x = a.x; o.y = a.y;
          if (Math.abs(a.x - D.x) < 38 && Math.abs(a.y - D.y) < 60) { o.ok = 1; o.c = -1; x.quieto = 0; faisca(D, "#7dff6a", 14); try { SFX.buy(); } catch (e) {} }
        } else for (const b of J) if (Math.abs(b.x - o.x) < 22 && Math.abs(b.y - o.y) < 40 && !x.its.some((w) => w.c === slot(b))) { o.c = slot(b); x.quieto = 0; faisca(o, "#ffd84a", 8); try { SFX.coin(); } catch (e) {} break; }
      }
      const n = x.its.filter((o) => o.ok).length;
      meio(s, n);
      if (n >= x.its.length) proximo();
    } else if (s.t === "trilha" || s.t === "foge") {
      if (s.t === "foge" && !x.its.length) return foge(s, dt);
      const o = x.its.find((w) => !w.ok);
      if (o && J.some((a) => Math.abs(a.x - o.x) < 26 && Math.abs(a.y - o.y) < 44)) { o.ok = 1; x.quieto = 0; faisca(o, "#7dff6a", 10); try { SFX.coin(); } catch (e) {} }
      const n = x.its.filter((w) => w.ok).length;
      if (s.t === "trilha") meio(s, n);
      if (n >= x.its.length) proximo();
    } else if (s.t === "defesa") {
      const f = S.toSpawn ? Math.max(0, S.spawned - S.zs.filter((z) => z.state !== "dead").length) / S.toSpawn : 0;
      x.pr = Math.max(x.pr, Math.min(1, f));
      meio(s, x.pr);
      if (!x.ex && x.pr >= 1) proximo();
    } else if (s.t === "zona") {
      const A = area(s), n = J.filter((a) => a.x >= A.x0 && a.x <= A.x1).length;
      if (x.pr < 1) {
        if (n) { x.pr = Math.min(1, x.pr + dt / s.T); x.quieto = 0; }
        // enquanto a área não fecha a horda não acaba
        if (S.toSpawn - S.spawned < 3 && !S.buyPhase.active) S.toSpawn += 3;
        if (x.pr >= 1) S.toSpawn = S.spawned;
      }
      meio(s, x.pr);
      if (x.pr >= 1 && (!x.ex || S.buyPhase.active)) proximo();
    } else if (s.t === "empurra") {
      const a = lugar(s.de).x, b = lugar(s.ate).x, n = quantos("car");
      if (n) { x.cx = Math.min(b, x.cx + s.v * (1 + (n - 1) * 0.5) * dt); x.quieto = 0; if (Math.random() < dt * 3) S.puffs.push({ x: x.cx - 46, y: G0 - 4, vx: rnd(-20, -6), vy: rnd(-12, -4), r: rnd(2, 4), t: 0, life: 0.8, d: 0.3 }); }
      x.pr = (x.cx - a) / (b - a);
      meio(s, x.pr);
      if (x.cx >= b - 1) proximo();
    } else if (s.t === "limpa") {
      if (S.buyPhase.active || (S.spawned >= S.toSpawn && !S.zs.some((z) => z.state !== "dead"))) proximo();
    } else if (s.t === "chefe") {
      if (x.cm) proximo();
    }
  }
  function foge(s, dt) {
    const h = HIST.h;
    if (h.tec && h.tec.state === "dead") h.tec = null;
    if (h.tec) { h.tec.fugT = (h.tec.fugT || 0) + dt; return; }
    let z = S.zs.find((q) => q.state === "in" && !q.boss && !q.tec && q.hp > 0 && !(q.emerge > 0));
    if (!z && x.T > 5 && (S.buyPhase.active || S.spawned >= S.toSpawn) && !S.zs.some((q) => q.state !== "dead")) z = spawnZombie({ x: lugar([1, 60]).x, y: G0 }, "in", "ze");
    if (!z) return;
    z.tec = 1; z.elite = 0; z.hp = z.maxHp = Math.max(z.maxHp, zHP(15) * 1.6);
    h.tec = z;
    H().aviso("O " + s.nome + " ESTÁ FUGINDO!", "#ffd84a");
  }
  function area(s) {
    const n = s.areas.length, i = Math.min(n - 1, Math.floor(x.pr * n + 1e-6)), a = s.areas[i], r = sala(a[0]);
    return { x0: r.x0 + a[1], x1: r.x0 + a[2] };
  }
  function faisca(p, col, n) { for (let i = 0; i < n; i++) S.parts.push({ x: p.x + rnd(-6, 6), y: p.y - 14, vx: rnd(-70, 70), vy: rnd(-120, -30), life: 0.5, max: 0.5, col, sz: 1, g: 260 }); }

  // ---------- medidor de sinal (cada aparelho calcula o do seu jogador) ----------
  let pingT = 0, forca = 0;
  function medidor(s, dt) {
    const p = S.player;
    let d = 1e9;
    s.pts.forEach((q, i) => { if (!(x.pts[i] >= 1)) { const l = lugar(q); d = Math.min(d, Math.abs(l.x - p.x) + Math.abs(l.y - p.y) * 0.6); } });
    forca = Math.max(0, Math.min(1, 1 - d / 900));
    pingT -= dt;
    if (pingT <= 0) { pingT = 1.6 - forca * 1.35; if (forca > 0.25 && d > 12) try { SFX.click(); } catch (e) {} }
  }

  // ---------- interação ----------
  function perto(p, cand, lvl) {
    const s = passo();
    if (s && s.t === "segs" && !(s.cava && mare() > 0.4)) s.pts.forEach((q, i) => {
      if (x.pts[i] >= 1) return;
      const l = lugar(q), d = Math.abs(p.x - l.x);
      if (d < (s.escondido ? 28 : RAIO) && lvl(l.y)) cand({ k: "hist", o: "p" + i }, d - 14);
    });
    if (s && s.t === "empurra" && lvl(G0) && Math.abs(p.x - x.cx) < 84) cand({ k: "hist", o: "car" }, Math.abs(p.x - x.cx) - 60);
    if (armaOk() && x.cd <= 0) { const l = lugar(x.d.arma.p), d = Math.abs(p.x - l.x); if (d < 26 && lvl(l.y)) cand({ k: "hist", o: "arm" }, d); }
  }
  function prompt(it) {
    const s = passo();
    if (it.o === "arm") return "Puxar a alavanca: <b>" + x.d.arma.nome + "</b>";
    if (it.o === "car") return "Segure a <b>AÇÃO</b> pra empurrar o carro";
    return "Segure a <b>AÇÃO</b>: " + (s && s.nome || "").toLowerCase();
  }
  function info(it) {
    const s = passo();
    if (it.o === "arm") return { icon: "crate", top: "ALAVANCA", main: x.d.arma.nome, price: null };
    if (it.o === "car") return { icon: "hammer", top: "CARRO DO JUNINHO", main: "SEGURE PRA EMPURRAR", price: null, hold: 1 };
    return { icon: "hammer", top: "SEGURE", main: s && s.nome || "", price: null, hold: 1 };
  }
  let envT = -9;
  function usa(it, held) {
    if (!held || !x) return;
    if (H().conv()) {
      if (it.o === "arm") { if (held === "edge") H().manda(["u", "arm"]); }
      else if (Math.abs(S.t - envT) > 0.12) { envT = S.t; H().manda(["u", it.o], 1); }
      return;
    }
    if (it.o === "arm") { if (held === "edge") puxa(); return; }
    x.hold["l:" + it.o] = S.t;
  }
  /** anfitrião: o convidado `a` diz que está segurando; só vale se ele estiver mesmo perto */
  function usaRem(a, o) {
    if (!x || typeof o !== "string") return;
    const s = passo(), junto = (l, d) => Math.abs(a.x - l.x) < d && Math.abs(a.y - l.y) < 60;
    if (o === "arm") { if (x.d.arma && junto(lugar(x.d.arma.p), 60)) puxa(); return; }
    if (o === "car") { if (s && s.t === "empurra" && junto({ x: x.cx, y: G0 }, 120)) x.hold[a.slot + ":car"] = S.t; return; }
    const m = /^p(\d)$/.exec(o);
    if (m && s && s.t === "segs" && s.pts[+m[1]] && !(s.cava && mare() > 0.5) && junto(lugar(s.pts[+m[1]]), 60)) x.hold[a.slot + ":" + o] = S.t;
  }

  // ---------- rede ----------
  const r1 = (v) => Math.round(v * 100) / 100;
  function estado() {
    return [x.k, x.at, x.pts.map((v) => v >= 1 ? 1 : Math.round(v * 20) / 20), x.its.map((o) => [o.k, o.c >= 0 ? 0 : Math.round(o.x), o.c >= 0 ? 0 : Math.round(o.y), o.c, o.ok]),
      Math.round(x.hp), x.hpM, r1(x.pr), x.tr > 0 ? 1 : 0, x.cd > 0 ? 1 : 0, Math.round(x.cx), HIST.h.tec && HIST.h.tec.nid || 0, HIST.h.fim, x.d.mare ? Math.floor(x.mt / 4) * 4 : 0];
  }
  function aplica(s) {
    if (!x || !Array.isArray(s)) return;
    const h = HIST.h, k0 = x.k, at0 = x.at, n = (v) => +v || 0;
    x.k = n(s[0]); x.at = s[1] ? 1 : 0;
    const p = passo();
    if (x.at && !p) { x.at = 0; return; }
    if (x.k !== k0 || x.at !== at0) { x.T = 0; x.quieto = 0; if (x.at === 0) try { SFX.perk(); } catch (e) {} }
    x.pts = (Array.isArray(s[2]) ? s[2] : []).slice(0, 9).map((v, i) => { v = n(v); if (v >= 1 && !(x.pts[i] >= 1) && p && p.pts && p.pts[i]) { faisca(lugar(p.pts[i]), "#7dff6a", 14); try { SFX.buy(); } catch (e) {} } return v; });
    x.its = (Array.isArray(s[3]) ? s[3] : []).slice(0, 9).map((o, i) => { const v = x.its[i]; if (v && o[4] && !v.ok) try { SFX.buy(); } catch (e) {} return { k: String(o[0]), x: n(o[1]), y: n(o[2]), c: n(o[3]), ok: o[4] ? 1 : 0 }; });
    if (n(s[4]) < x.hp && x.k === k0) x.hitT = 0.15;
    x.hp = n(s[4]); x.hpM = n(s[5]); x.pr = n(s[6]);
    if (s[7] && !(x.tr > 0) && x.d.arma) { x.tr = x.d.arma.dur; som(x.d.arma); }
    if (!s[7]) x.tr = 0;
    x.cd = s[8] ? Math.max(x.cd, 0.5) : 0;
    x.cx = n(s[9]); h.tecN = n(s[10]); if (!h.tecN) h.tec = null;
    h.fim = n(s[11]);
    if (x.d.mare && Math.abs(x.mt - n(s[12])) > 5) x.mt = n(s[12]);
    // rodada extra no convidado: só a tela, os zumbis vêm do anfitrião (o aviso de pausa pode chegar depois do estado, então vale a cada estado)
    if (p && x.at && (p.t === "defesa" || p.t === "zona") && S.buyPhase.active) {
      S.buyPhase.active = false; S.buyPhase.t = 0; S.inter = 0;
      if (S.shopOpen) { S.shopOpen = false; try { UI.shopClose(() => {}); } catch (e) {} }
      UI.round(S.round, "RODADA EXTRA \xB7 " + (p.sub || p.obj));
      try { SFX.round(); } catch (e) {}
    }
    H().objetivo();
  }

  // ---------- objetivo no topo ----------
  function objetivo() {
    const s = passo();
    if (!s) return "";
    let t = s.obj, v = "";
    if (s.t === "segs" && s.pts.length > 1) v = x.pts.filter((q) => q >= 1).length + "/" + s.pts.length;
    if (s.t === "leva" || s.t === "trilha") v = x.its.filter((q) => q.ok).length + "/" + x.its.length;
    if (s.t === "defesa") v = Math.ceil(x.hp / (x.hpM || 1) * 100) + "%";
    if (s.t === "zona" || s.t === "empurra") v = Math.floor(x.pr * 100) + "%";
    if (s.t === "zona" && x.pr >= 1) { t = "DERRUBE OS QUE SOBRARAM"; v = ""; }
    if (s.t === "foge" && x.its.length) t = "PEGUE A CHAVE";
    if (s.cava && mare() > 0.4) { t = "ESPERE A MARÉ BAIXAR"; }
    let b = "";
    if (s.escondido) b = `<span class="hiSin">${[0, 1, 2, 3, 4].map((i) => `<s${forca > i * 0.19 + 0.08 ? ' class="on"' : ""} style="height:${4 + i * 2}px"></s>`).join("")}</span>`;
    return t + (v ? ` <i>${v}</i>` : "") + b + (s.dica ? `<em class="hiDica">${s.dica}</em>` : "");
  }

  // ---------- desenho ----------
  const px = (c, a, b, w, h, k) => P.r(c, Math.round(a), Math.round(b), w, h, k);
  const ITEM = {
    bateriac: ["BATERIA", (c, a, b) => { px(c, a - 9, b - 12, 18, 12, "#23262e"); px(c, a - 9, b - 12, 18, 2, "#4a505c"); px(c, a - 7, b - 15, 4, 3, "#c8ccd4"); px(c, a + 3, b - 15, 4, 3, "#ff4a3a"); px(c, a - 6, b - 8, 12, 4, "#ffd84a"); }],
    bobina: ["BOBINA", (c, a, b) => { px(c, a - 6, b - 14, 12, 14, "#b5562a"); for (let i = 0; i < 5; i++) px(c, a - 6, b - 12 + i * 3, 12, 1, "#ffb070"); px(c, a - 8, b - 16, 16, 3, "#3a3f48"); px(c, a - 8, b - 2, 16, 3, "#3a3f48"); px(c, a - 1, b - 20, 2, 5, "#c8ccd4"); }],
    oleo: ["ÓLEO", (c, a, b) => { px(c, a - 7, b - 14, 14, 14, "#2f6fb0"); px(c, a - 7, b - 14, 14, 2, "#7ab8f0"); px(c, a - 4, b - 18, 6, 4, "#e8e4d8"); px(c, a - 5, b - 10, 10, 6, "#ffd84a"); px(c, a - 1, b - 9, 2, 4, "#14121d"); }],
    cabo: ["CABO", (c, a, b) => { px(c, a - 9, b - 14, 18, 14, "#14121d"); px(c, a - 7, b - 12, 14, 10, "#b0307a"); px(c, a - 7, b - 9, 14, 1, "#ff7ac8"); px(c, a - 7, b - 5, 14, 1, "#ff7ac8"); px(c, a - 3, b - 9, 6, 4, "#14121d"); px(c, a + 9, b - 3, 7, 2, "#c8ccd4"); }],
    caixa: ["CAIXA-PRETA", (c, a, b) => { px(c, a - 11, b - 12, 22, 12, "#e8641c"); px(c, a - 11, b - 12, 22, 2, "#ffa060"); px(c, a - 11, b - 5, 22, 2, "#f4f0e4"); px(c, a + 11, b - 9, 4, 6, "#9aa0aa"); px(c, a - 6, b - 15, 12, 3, "#3a3f48"); }],
    chave: ["CHAVE", (c, a, b) => { px(c, a - 5, b - 12, 6, 6, "#ffd84a"); px(c, a - 3, b - 10, 2, 2, "#3a2400"); px(c, a + 1, b - 10, 7, 2, "#ffd84a"); px(c, a + 5, b - 8, 1, 2, "#ffd84a"); px(c, a + 7, b - 8, 1, 3, "#ffd84a"); }],
    marca: ["", (c, a, b) => { for (let i = 0; i < 4; i++) { px(c, a - 18 + i * 10, b - 2 - (i % 2) * 3, 5, 2, "#8a1a1a"); px(c, a - 13 + i * 10, b - 1 - (i % 2) * 3, 2, 1, "#5a0f0f"); } }]
  };
  const maleta = (c, a, b) => { px(c, a - 10, b - 14, 20, 14, "#c8ccd4"); px(c, a - 10, b - 14, 20, 2, "#ffffff"); px(c, a - 10, b - 2, 20, 2, "#7a808c"); px(c, a - 4, b - 17, 8, 3, "#3a3f48"); px(c, a - 3, b - 10, 6, 6, "#2f8f4a"); px(c, a - 1, b - 9, 2, 4, "#fff"); px(c, a - 2, b - 8, 4, 2, "#fff"); };
  const PONTO = {
    tampa: () => {},
    chave: (c, a, b, v) => { px(c, a - 8, b - 44, 16, 22, "#3a424c"); px(c, a - 8, b - 44, 16, 2, "#6a7480"); px(c, a - 2, b - 22, 4, 22, "#2a3038"); px(c, a - 4, v >= 1 ? b - 40 : b - 33, 8, 7, v >= 1 ? "#7dff6a" : "#ff4a3a"); },
    porta: (c, a, b, v) => { px(c, a - 11, b - 44, 22, 44, "#2a3038"); px(c, a - 9, b - 42, 18, 42, v >= 1 ? "#0a0c10" : "#5a6470"); px(c, a + 4, b - 22, 3, 3, "#ffd84a"); },
    antena: (c, a, b, v) => { if (v <= 0) return; px(c, a - 1, b - 40, 2, 40, "#c8ccd4"); px(c, a - 9, b - 34, 18, 1, "#9aa0aa"); px(c, a - 6, b - 27, 12, 1, "#9aa0aa"); px(c, a - 1, b - 43, 3, 3, (S.t * 4 | 0) % 2 ? "#7dff6a" : "#1a5a2a"); },
    monte: (c, a, b, v) => { px(c, a - 18, b - 4, 36, 4, "#b89a5a"); px(c, a - 12, b - 7, 24, 3, "#d8bc78"); px(c, a - 5, b - 9, 10, 2, "#ecd698"); if (v >= 1) { px(c, a - 9, b - 5, 18, 4, "#5a4622"); } else px(c, a + 7, b - 13, 3, 7, "#9aa0aa"); },
    radio: (c, a, b, v) => { if (v > 0) { px(c, a - 10, b - 38, 20, 3, "#0a0f14"); px(c, a - 10, b - 38, Math.round(20 * v), 3, "#7dff6a"); } },
    bloqueador: (c, a, b, v) => { px(c, a - 9, b - 26, 18, 26, "#1c222a"); px(c, a - 9, b - 26, 18, 2, "#4a5562"); for (let i = 0; i < 3; i++) px(c, a - 7 + i * 6, b - 42, 2, 16, "#3a424c"); px(c, a - 5, b - 20, 10, 4, v >= 1 ? "#1a3a24" : (S.t * 5 | 0) % 2 ? "#ff4a3a" : "#7a1a14"); },
    bilhete: (c, a, b) => { px(c, a - 9, b - 62, 18, 22, "#efe6c8"); px(c, a - 9, b - 62, 18, 1, "#fff"); for (let i = 0; i < 5; i++) px(c, a - 6, b - 57 + i * 3, 9 + (i * 5) % 4, 1, "#6a5a3a"); px(c, a - 1, b - 64, 3, 3, "#c9302c"); },
    alavanca: (c, a, b, v) => { px(c, a - 9, b - 34, 18, 34, "#4a3a22"); px(c, a - 9, b - 34, 18, 2, "#8a6c3a"); px(c, a - 6, b - 30, 12, 12, "#14121d"); px(c, a - 1, v >= 1 ? b - 24 : b - 36, 3, 12, "#c8ccd4"); px(c, a - 3, v >= 1 ? b - 14 : b - 40, 7, 5, v >= 1 ? "#7dff6a" : "#ff4a3a"); },
    mensageiro: (c, a, b) => { zumbi(c, "observador", a + 46, b, -1); maleta(c, a + 22, b); }
  };
  function alavanca(c) {
    const a = x.d.arma;
    if (!armaOk()) return;
    const p = lugar(a.p), X = p.x, Y = p.y, ok = x.cd <= 0;
    px(c, X - 7, Y - 38, 14, 24, "#2a3038"); px(c, X - 7, Y - 38, 14, 2, "#5a6470"); px(c, X - 2, Y - 14, 4, 14, "#1c222a");
    px(c, X - 1, ok ? Y - 46 : Y - 26, 3, 14, "#c8ccd4"); px(c, X - 3, ok ? Y - 50 : Y - 14, 7, 6, ok ? a.cor : "#6a6470");
    if (ok && Math.abs(S.player.x - X) < 260) drawTxt(c, a.nome, X - a.nome.length * 3, Y - 60, a.cor, "#000");
    if (a.des === "sino") {
      const w = x.tr > 0 ? Math.round(Math.sin(S.t * 14) * 5) : 0;
      px(c, X - 14 + w, Y - 118, 28, 5, "#7a5a1a"); px(c, X - 10 + w, Y - 136, 20, 18, "#d8a83a"); px(c, X - 10 + w, Y - 136, 5, 18, "#ffe08a"); px(c, X - 6 + w, Y - 142, 12, 6, "#b0862a"); px(c, X - 2 + w * 2, Y - 114, 4, 5, "#5a3f10"); px(c, X - 1, Y - 160, 2, 18, "#4a3a22");
    }
  }
  function bonde(c, X, Y) {
    px(c, X - 70, Y - 74, 140, 6, "#8a6a1a"); px(c, X - 66, Y - 68, 132, 34, "#e8b830"); px(c, X - 66, Y - 68, 132, 3, "#ffe08a");
    for (let i = 0; i < 6; i++) { px(c, X - 62 + i * 21, Y - 62, 16, 22, "#1a2230"); px(c, X - 62 + i * 21, Y - 62, 16, 3, "#ffe9a0"); }
    px(c, X - 68, Y - 34, 136, 20, "#c9931e"); px(c, X - 68, Y - 26, 136, 2, "#7a5210"); px(c, X - 60, Y - 14, 120, 5, "#3a2a10");
    for (const q of [-46, -26, 26, 46]) { px(c, X + q - 7, Y - 14, 14, 14, "#1c1c22"); px(c, X + q - 3, Y - 10, 6, 6, "#7a808c"); }
    px(c, X + 68, Y - 30, 4, 6, "#fff4c0"); drawTxt(c, "SANTA TERESA", X - 34, Y - 32, "#fff4d0", "#5a3a08");
  }
  /** fora da missão (infinito, menu, fundo das cenas): só o carro parado no elevador */
  function fora(c) { if (M().id === "lava") { const p = lugar([2, 330]); if (p.x > S.cam.x - 80 && p.x < S.cam.x + VW + 80) carro(c, p.x, 268); } }
  /** atrás dos personagens */
  function draw(c) {
    if (!x || !S.player) return fora(c);
    const s = passo(), t = S.t, cx0 = S.cam.x - 80, cx1 = S.cam.x + VW + 80, ve = (a) => a > cx0 && a < cx1;
    c.save();
    // refletores acesos na quadra
    if (x.id === "quadra") {
      const on = x.k >= 799 ? [1, 1, 1] : x.k === 700 ? x.pts : [];
      [190, 670, 1150].forEach((q, i) => { if (!(on[i] >= 1)) return; const p = lugar([1, q]); if (!ve(p.x)) return; c.fillStyle = "rgba(255,250,215,.10)"; for (const k of [1, 0.6]) { c.beginPath(); c.moveTo(p.x - 14, 70); c.lineTo(p.x + 14, 70); c.lineTo(p.x + 190 * k, G0 + 20); c.lineTo(p.x - 190 * k, G0 + 20); c.fill(); } });
      const p = lugar([1, 670]); if (ve(p.x)) numeros(c, p.x, HIST.h.fim === 1 ? 3 : 2, 2);
    }
    // o carro do Juninho: no elevador, no chão e sendo empurrado
    if (x.id === "lava") {
      const p = lugar([2, 330]);
      if (x.k < 1500) { if (ve(p.x)) { carro(c, p.x, 268); if (x.k >= 1400 && x.k < 1500 && x.at && Math.random() < 0.3) S.puffs.push({ x: p.x - 50, y: 262, vx: rnd(-14, -4), vy: rnd(-16, -6), r: rnd(3, 5), t: 0, life: 1, d: 0.3 }); } }
      else if (ve(x.cx || p.x)) carro(c, x.cx || p.x, G0);
    }
    alavanca(c);
    for (const n of x.d.npcs || []) {
      if (x.k < (n.de || 0) || x.k > (n.ate == null ? 9999 : n.ate)) continue;
      const p = lugar(n.p);
      if (!ve(p.x)) continue;
      const f = n.face || (S.player.x < p.x ? -1 : 1);
      boneco(c, n.q, p.x, p.y, "Idle", t * 6, f);
      const G = GENTE[n.q]; if (G.n && Math.abs(S.player.x - p.x) < 150) drawTxt(c, G.n, p.x - G.n.length * 3, p.y - 74, "#e8e4d8", "#000");
    }
    if (s) desenhaPasso(c, s, ve);
    if (x.tr > 0 && x.d.arma.tipo === "bonde") bonde(c, bondeX(), G0 + 2);
    c.restore();
  }
  /** lugares de usar da missão (pontos, entrega, alvo da defesa e alavanca), para a mesa de upgrade não nascer em cima */
  function usar(m) {
    const d = cap(m.id), L = [], poe = (q) => q && L.push({ x: m.rooms[q[0]].x0 + q[1], y: q[2] == null ? G0 : q[2] });
    if (!d) return null;
    for (const a of Object.values(d.atos)) for (const s of a) { (s.pts || []).forEach(poe); poe(s.dest); poe(s.alvo); }
    if (d.arma) poe(d.arma.p);
    return L;
  }
  const DIG = { 2: ["111", "001", "111", "100", "111"], 3: ["111", "001", "111", "001", "111"] };
  /** os números do placar da quadra, por cima dos que já vêm desenhados na peça */
  function numeros(c, X, a, b) {
    for (const [n, dx] of [[a, -51], [b, 21]]) { px(c, X + dx, 67, 30, 27, "#0e1a14"); DIG[n].forEach((l, j) => [...l].forEach((q, i) => { if (q === "1") px(c, X + dx + 7 + i * 5, 68 + j * 5, 5, 5, "#ff5a4a"); })); }
  }
  function barra(c, X, Y, w, k, col) { px(c, X - w / 2 - 1, Y - 1, w + 2, 5, "#000"); px(c, X - w / 2, Y, Math.round(w * Math.max(0, Math.min(1, k))), 3, col || (k > 0.5 ? "#7dff6a" : k > 0.25 ? "#ffd84a" : "#ff4a3a")); }
  function desenhaPasso(c, s, ve) {
    const X = H(), t = S.t;
    let al = null;
    const mira = (p, y) => { const d = Math.abs(p.x - S.player.x) + Math.abs(p.y - S.player.y); if (!al || d < al.d) al = { x: p.x, y: y || p.y, d }; };
    if (s.t === "segs") s.pts.forEach((q, i) => {
      const p = lugar(q), v = x.pts[i] || 0, F = PONTO[s.des];
      const achou = !s.escondido || v > 0 || Math.abs(S.player.x - p.x) < 60 && Math.abs(S.player.y - p.y) < 60 || x.T > 45;
      if (ve(p.x) && F && (achou || s.cava)) F(c, p.x, p.y, v);
      if (v >= 1) return;
      if (achou && ve(p.x)) { X.seta(c, p.x, p.y - (s.des === "bilhete" ? 70 : s.des === "mensageiro" ? 78 : 50), "#ffd84a"); if (v > 0) barra(c, p.x, p.y - 80, 34, v, "#7dff6a"); }
      // o que está escondido só ganha seta depois de 45 s procurando
      if (!s.escondido || x.T > 45) mira(p);
    });
    if (s.t === "leva") {
      const D = lugar(s.dest), eu = x.its.find((o) => !o.ok && o.c >= 0 && o.c === slot(S.player));
      for (const o of x.its) {
        if (o.ok || o.c >= 0 || !ve(o.x)) { if (!o.ok && o.c < 0 && !eu) mira(o); continue; }
        solto(c, o); if (!eu) mira(o);
      }
      if (ve(D.x)) { const w = x.its.some((o) => o.c >= 0); c.globalAlpha = 0.35 + 0.2 * Math.sin(t * 5); px(c, D.x - 30, D.y - 2, 60, 3, w ? "#ffd84a" : "#7dc8ff"); c.globalAlpha = 1; if (w) { X.seta(c, D.x, D.y - 96, "#ffd84a"); drawTxt(c, s.nome, D.x - s.nome.length * 3, D.y - 128, "#ffd84a", "#000"); } }
      if (eu) al = { x: D.x, y: D.y };
    }
    if (s.t === "trilha" || s.t === "foge") {
      const o = x.its.find((w) => !w.ok);
      for (const w of x.its) if (w.ok && s.t === "trilha" && ve(w.x)) ITEM.marca[1](c, w.x, w.y);
      if (o) { if (ve(o.x)) solto(c, o); mira(o); }
      const z = HIST.h.tec;
      if (s.t === "foge" && z && z.state !== "dead") {
        const Y = z.y - z.h - 16;
        px(c, z.x - 9, z.y - z.h * 0.62, 15, 11, "#ffd84a"); drawTxt(c, "10", z.x - 6, Math.round(z.y - z.h * 0.62) + 2, "#1a5a2a", null);
        drawTxt(c, s.nome, z.x - s.nome.length * 3, Y - 8, "#ffd84a", "#000"); X.seta(c, z.x, Y - 12, "#ffd84a");
        al = { x: z.x, y: z.y };
      }
    }
    if (s.t === "defesa") {
      const p = lugar(s.alvo);
      if (ve(p.x)) {
        if (s.des === "controle") { px(c, p.x - 14, p.y - 40, 28, 40, x.hitT > 0 ? "#fff" : "#4a3a22"); px(c, p.x - 14, p.y - 40, 28, 3, "#d8a83a"); px(c, p.x - 9, p.y - 34, 18, 12, "#14121d"); px(c, p.x - 7, p.y - 31, 4 + (t * 8 % 10 | 0), 2, "#7dff6a"); px(c, p.x + 4, p.y - 18, 5, 9, "#ff4a3a"); }
        else if (x.hitT > 0) { c.globalAlpha = 0.35; px(c, p.x - 44, p.y - 92, 88, 92, "#fff"); c.globalAlpha = 1; }
        const Y = s.des === "controle" ? p.y - 54 : p.y - 118;
        drawTxt(c, s.nome, p.x - s.nome.length * 3, Y - 12, "#ff9a3c", "#000"); barra(c, p.x, Y, 60, x.hp / (x.hpM || 1));
      }
      if (s.povo) povo(c, s.povo, ve);
      al = { x: p.x, y: p.y, c: "#ff9a3c" };
    }
    if (s.t === "zona") {
      const A = area(s), ok = X.jogadores().some((a) => a.x >= A.x0 && a.x <= A.x1), col = ok ? "#7dff6a" : "#ffd84a";
      if (x.pr < 1) {
        c.globalAlpha = 0.16 + 0.06 * Math.sin(t * 4); c.fillStyle = col; c.fillRect(A.x0, G0 - 6, A.x1 - A.x0, 26); c.globalAlpha = 1;
        for (const q of [A.x0, A.x1]) { px(c, q - 1, G0 - 54, 3, 54, col); px(c, q - 5, G0 - 58, 11, 5, col); }
        const m = (A.x0 + A.x1) / 2; barra(c, m, G0 - 128, 90, x.pr, col); drawTxt(c, Math.max(0, Math.ceil(s.T * (1 - x.pr))) + "s", m - 7, G0 - 142, col, "#000");
        if (!ok) al = { x: m, y: G0, c: col };
        if (s.som) { const p = lugar(s.som); ITEM.caixa[1](c, p.x, p.y); if ((t * 3 | 0) % 2) px(c, p.x - 2, p.y - 22, 4, 4, "#ff4a3a"); }
      }
    }
    if (s.t === "empurra") { al = { x: x.cx, y: G0 }; const n = x.pr; if (ve(x.cx)) { barra(c, x.cx, G0 - 78, 70, n, "#7dff6a"); X.seta(c, x.cx, G0 - 84, "#ffd84a"); } if (Math.abs(S.player.x - x.cx) < 100) al = Object.assign(lugar(s.ate), { c: "#7dc8ff" }); }
    if (al) X.setaBorda(c, al.x, al.y, al.c || "#7dff6a");
  }
  function solto(c, o) {
    const I = ITEM[o.k]; if (!I) return;
    const Y = o.k === "marca" ? o.y : o.y - 4 - Math.abs(Math.sin(S.t * 3)) * 4;
    c.globalAlpha = 0.35 + 0.2 * Math.sin(S.t * 5); px(c, o.x - 12, o.y - 2, 24, 2, "#7dff6a"); c.globalAlpha = 1;
    I[1](c, o.x, Y);
    H().seta(c, o.x, o.y - 32, "#7dff6a");
    if (I[0]) drawTxt(c, I[0], o.x - I[0].length * 3, o.y - 64, "#7dff6a", "#000");
  }
  /** moradores correndo para o beco: quantos já passaram sai do andamento da rodada, então é igual em todos os aparelhos */
  function povo(c, q, ve) {
    const a = lugar(q.de).x, b = lugar(q.ate).x, V = 120, Q = ["morador", "moradora", "menino", "vigia", "moradora", "morador"];
    const T = (b - a) / V, foi = Math.min(q.n, Math.floor(x.pr * q.n + 0.5));
    if (x.pr < 0.98) for (let i = 0; i < 5; i++) { const u = (S.t + i * T / 5) % T, X = a + u * V; if (ve(X)) boneco(c, Q[(i + Math.floor((S.t + i * T / 5) / T)) % 6], X, G0, "Run", S.t * 14 + i * 3, 1); }
    const e = lugar(q.ate); if (ve(e.x)) drawTxt(c, foi + "/" + q.n + " A SALVO", e.x - 34, G0 - 110, "#7dff6a", "#000");
  }
  /** na frente dos personagens: peça na cabeça de quem carrega, água, luz e jato */
  function frente(c) {
    if (!x || !S.player) return;
    c.save();
    for (const o of x.its) if (!o.ok && o.c >= 0) { const a = ator(o.c), I = ITEM[o.k]; if (a && I) I[1](c, a.x, a.y - 66 + Math.sin(S.t * 8) * 1.5); }
    const m = x.d.mare, n = m ? mare() : 0;
    if (n > 0.02) for (const i of m.salas) {
      const r = sala(i), h = Math.round(22 * n), x0 = Math.max(r.x0, S.cam.x - 4), x1 = Math.min(r.x1, S.cam.x + VW + 4);
      if (x1 <= x0) continue;
      c.fillStyle = "rgba(40,110,150,.5)"; c.fillRect(x0, G0 + 6 - h, x1 - x0, h + 40);
      for (let q = Math.floor(x0 / 12) * 12; q < x1; q += 12) { const y = G0 + 6 - h + Math.round(Math.sin(S.t * 2 + q * 0.05) * 2); px(c, Math.max(q, x0), y, Math.min(12, x1 - q), 2, "#cfeef8"); if ((q / 12) % 3 === 0) px(c, Math.max(q, x0), y + 9, 8, 1, "#8fd0e8"); }
    }
    const a = x.d.arma;
    if (a && x.tr > 0) {
      const k = Math.min(1, x.tr), r = sala(a.salas[0]), p = lugar(a.p);
      if (a.des === "agua") { c.globalAlpha = 0.6 * k; for (let i = 0; i < 90; i++) { const q = r.x0 + (i * 97 + S.t * 420 * (i % 2 ? 1 : -1)) % (r.x1 - r.x0), X = q < r.x0 ? q + r.x1 - r.x0 : q, Y = 120 + (i * 53 + S.t * 520) % 200; px(c, X, Y, 2, 9, i % 3 ? "#8fdcff" : "#e8fbff"); } c.globalAlpha = 1; }
      if (a.des === "som" || a.des === "sino") { const u = (a.dur - x.tr) * 1.6 % 1; for (const d of [0, 0.33, 0.66]) { const w = (u + d) % 1; c.globalAlpha = (1 - w) * 0.55; c.strokeStyle = a.cor; c.lineWidth = 3; c.beginPath(); c.ellipse(p.x - (a.des === "som" ? 167 : 0), G0 - 60, 40 + w * 460, 20 + w * 150, 0, 0, 7); c.stroke(); } c.globalAlpha = 1; }
    }
    const s = passo();
    if (s && s.chuva) chuva(c, S.cam.x, 0.5);
    c.restore();
  }
  function chuva(c, x0, k) { c.globalAlpha = k; for (let i = 0; i < 110; i++) px(c, x0 + (i * 71 + S.t * -90 + T2() * -90) % VW + (((i * 71 + S.t * -90 + T2() * -90) % VW) < 0 ? VW : 0), (i * 131 + (S.t + T2()) * 560) % VH, 1, 9, "#a8c8e0"); c.globalAlpha = 1; }

  // ---------- cenas e quadrinhos: o mapa de verdade com os personagens em cima ----------
  const CI = { on: 0, t: 0 };
  /** fundo de um plano: o cômodo desenhado pelo jogo, uma vez só */
  function fundo(mi, q) {
    const r = MAPS[mi].rooms[q.sala], cam = Math.round(clamp(r.x0 + q.x - VW / 2, 0, MAPS[mi].w - VW));
    try { FXP.limpa(); for (const L of [SPRP, DRP]) for (const o of L) o.on = 0; S.flashes.length = 0; } catch (e) {} // efeito que ainda tocava não fica parado no fundo da cena
    return { c: MAPA.quadro(mi, cam, "noite"), cam, x0: r.x0 };
  }
  function plano(c, F, q, t, zoom) {
    const X = (v) => F.x0 + v - F.cam, fy = (q.y || G0) - 62, k = zoom || q.zoom || 1.5 + Math.min(1, t / (q.T || 10)) * 0.14;
    c.save();
    c.imageSmoothingEnabled = false;
    c.fillStyle = "#000"; c.fillRect(0, 0, VW, VH);
    const cx = clamp(X(q.x), VW / 2 / k, VW - VW / 2 / k), cy = clamp(fy, VH / 2 / k, VH - VH / 2 / k);
    c.translate(VW / 2, VH / 2); c.scale(k, k); c.translate(-cx, -cy);
    c.drawImage(F.c, 0, 0);
    if (q.carro) carro(c, X(330), 268);
    if (q.placar) { c.save(); c.translate(-F.cam, 0); placarCena(c, F, t > 6.2, t); c.restore(); }
    for (const a of q.at || []) {
      if (a.ate && t > a.ate) continue;
      const u = a.x2 == null ? 0 : clamp((t - (a.ini || 0)) / Math.max(0.5, Math.abs(a.x2 - a.x) / (a.carro ? 70 : 46)), 0, 1), px2 = a.x + (a.x2 == null ? 0 : (a.x2 - a.x) * u), anda = u > 0 && u < 1, y = a.y || G0;
      if (a.carro) { carro(c, X(px2), y); if ((t * 9 | 0) % 2) px(c, X(px2) - 56, y - 10, 5, 4, "#8a8f98"); }
      else if (a.z) zumbi(c, a.z, X(px2), y, a.face || 1, anda);
      else boneco(c, a.q, X(px2), y, anda ? "Walk" : "Idle", t * (anda ? 11 : 6), a.x2 != null && anda ? Math.sign(a.x2 - a.x) : a.face || 1);
      if (a.maleta) maleta(c, X(px2) + (a.face || 1) * 20, y);
    }
    if (q.bilhete) { px(c, X(q.x) - 9, G0 - 62, 18, 22, "#efe6c8"); for (let i = 0; i < 5; i++) px(c, X(q.x) - 6, G0 - 57 + i * 3, 10, 1, "#6a5a3a"); }
    c.restore();
    if (q.fx === "chuva") { chuva(c, 0, 0.45); c.fillStyle = "rgba(20,40,80,.22)"; c.fillRect(0, 0, VW, VH); }
    if (q.fx === "fumaca") for (let i = 0; i < 7; i++) { c.fillStyle = "rgba(190,190,200,.07)"; c.beginPath(); c.arc((i * 120 + t * 18) % (VW + 160) - 80, 250 + Math.sin(t + i) * 14, 60, 0, 7); c.fill(); }
    if (q.fx === "carnaval") for (let i = 0; i < 40; i++) px(c, (i * 83 + Math.sin(t + i) * 20 + VW) % VW, (i * 47 + t * 22) % VH, 3, 2, ["#ff5a8a", "#ffd84a", "#6ad0ff", "#7dff6a"][i % 4]);
    if (q.luz) { c.globalAlpha = 0.12 + 0.05 * Math.sin(t * 2); c.fillStyle = q.luz; c.fillRect(0, 0, VW, VH); c.globalAlpha = 1; }
  }
  function placarCena(c, F, virou, t) {
    const treme = t > 5 && t < 6.2;
    numeros(c, F.x0 + 670 + (treme ? Math.round(Math.sin(t * 60)) : 0), virou || treme && (t * 12 | 0) % 2 ? 3 : 2, 2);
  }
  /** imagem de uma página do quadrinho de abertura */
  function pagina(mi, q) {
    const [cv, c] = mkCanvas(VW, VH);
    try { plano(c, fundo(mi, q), q, 1, 1.55); } catch (e) { console.warn("hist quadrinho", e); }
    return cv.toDataURL("image/jpeg", 0.9);
  }
  function roda(R, fim) {
    const el = $("hiCena");
    if (!el) return fim();
    Object.assign(CI, { on: 1, t: 0, tt: 0, i: -1, R, fim, F: null, esc: "", last: performance.now(), pend: CI.pend || "" });
    el.classList.remove("hidden");
    el.innerHTML = `<canvas width="${VW}" height="${VH}"></canvas><div class="ceSub"></div><div class="ceEsc hidden"></div><button class="btn alt yo ceSkip">PULAR</button>`;
    try { FXP.limpa(); S.puffs.length = 0; } catch (e) {} // efeito parado no ar não entra no fundo da cena
    CI.g = el.querySelector("canvas").getContext("2d");
    el.querySelector(".ceSkip").onclick = pula;
    avanca();
    cancelAnimationFrame(CI.raf);
    CI.raf = requestAnimationFrame(passoCena);
  }
  /** próximo plano; os que têm `se` só passam se a escolha foi aquela */
  function avanca() {
    do CI.i++; while (CI.R[CI.i] && CI.R[CI.i].se && CI.R[CI.i].se !== CI.esc);
    const q = CI.R[CI.i];
    CI.t = 0; CI.F = null;
    if (!q) return acabaCena();
    if (!q.preto) try { CI.F = fundo(S.mi, q); } catch (e) { console.warn("hist cena", e); }
    CI.last = performance.now();
  }
  const falta = () => { const q = CI.R[CI.i]; return q && q.escolha && !CI.esc ? q.escolha : null; };
  function pula() {
    // pular não passa por cima da escolha: leva direto até ela
    for (let i = CI.i; i < CI.R.length; i++) if (CI.R[i].escolha && !CI.esc) { if (H().conv()) return acabaCena(); if (i !== CI.i) { CI.i = i - 1; avanca(); } CI.t = CI.R[i].T; return; }
    acabaCena();
  }
  function escolhe(k) {
    const e = falta();
    if (!e || !e.op.some((o) => o[0] === k)) { CI.pend = k; return; }
    CI.esc = k; CI.pend = "";
    if (H().anf()) H().manda(["e", k]);
    try { const D = H().D(); D.esc = D.esc || {}; D.esc[M().id] = k; SAVE.save(); SFX.swap(); } catch (er) {}
    $("hiCena").querySelector(".ceEsc").classList.add("hidden");
    avanca();
  }
  function passoCena(now) {
    if (!CI.on) return;
    const dt = Math.min(0.05, (now - CI.last) / 1000), q = CI.R[CI.i], el = $("hiCena"), sub = el.querySelector(".ceSub"), c = CI.g;
    CI.last = now; CI.t += dt;
    const t = CI.t;
    if (q.preto) {
      c.fillStyle = "#07060a"; c.fillRect(0, 0, VW, VH);
      c.globalAlpha = Math.min(1, t / 1.2); c.textAlign = "center"; c.fillStyle = "#ffd84a"; c.font = "34px Yoster, Pixelzone, monospace"; c.fillText(q.titulo[0], VW / 2, 165);
      c.fillStyle = "#e8e4d8"; c.font = "18px Yoster, Pixelzone, monospace"; c.fillText(q.titulo[1], VW / 2, 200); c.textAlign = "left"; c.globalAlpha = 1;
    } else if (CI.F) plano(c, CI.F, q, t);
    c.fillStyle = "#000"; c.fillRect(0, 0, VW, 24); c.fillRect(0, VH - 24, VW, 24);
    const ap = Math.max(0, 1 - t / 0.5); if (ap) { c.globalAlpha = ap; c.fillRect(0, 0, VW, VH); c.globalAlpha = 1; }
    const f = q.falas.find((r) => t >= r[0] && t < r[1]), s = f ? (f[2] ? `<b>${f[2]}</b>` : "") + f[3] : "";
    if (sub._s !== s) { sub._s = s; sub.innerHTML = s; if (f && f[2]) try { RADIO.sintoniza(f[2] === "RÁDIO"); setTimeout(() => RADIO.para(), 350); } catch (e) {} }
    const e = falta();
    if (t >= q.T) {
      if (e) {
        CI.t = q.T;
        if (CI.pend) escolhe(CI.pend);
        else { const b = el.querySelector(".ceEsc"); if (b.classList.contains("hidden")) {
          b.classList.remove("hidden");
          const G = H().conv();
          b.innerHTML = `<b>${e.q}</b>` + (G ? "<span>O ANFITRIÃO ESTÁ DECIDINDO...</span>" : e.op.map((o) => `<button class="btn yo" data-k="${o[0]}">${o[1]}</button>`).join(""));
          b.querySelectorAll("button").forEach((w) => w.addEventListener("click", () => escolhe(w.dataset.k)));
          const p = b.querySelector("button"); if (p) try { p.focus({ preventScroll: true }); } catch (er) {}
        } }
      } else avanca();
    }
    if (CI.on) CI.raf = requestAnimationFrame(passoCena);
  }
  function acabaCena() {
    if (!CI.on) return;
    CI.on = 0; CI.pend = ""; cancelAnimationFrame(CI.raf);
    const el = $("hiCena"); el.classList.add("hidden"); el.innerHTML = "";
    try { RADIO.para(); } catch (e) {}
    const f = CI.fim; CI.fim = null; if (f) f();
  }

  return {
    tem: (id) => !!cap(id), cria, pausa, ronda, segura, alvo, hit, morte, chefe, update, draw, fora, frente, usar, perto, prompt, info, usa, usaRem, estado, aplica, objetivo, passo, puxa, abre,
    pagina, cena, escolhe, fecha: acabaCena, get cenaOn() { return !!CI.on; }, get ci() { return CI; }, get x() { return x; }, mare: () => x ? mare() : 0,
    solta: () => { x = null; },
    /** "obs", "cap", null (sem chefe) ou undefined (o de sempre) */
    qual: (n) => { try { return x && HIST.camp() && x.d.chefes && n in x.d.chefes ? x.d.chefes[n] : undefined; } catch (e) { return undefined; } },
    quadros: (id) => cap(id) ? cap(id).quadros : null
  };
})();
