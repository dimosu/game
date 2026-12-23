/* ==== EFEITOS EM SPRITE v29.67 (FXP) ====
   Arte: Super Pixel Effects Gigapack - Will Tice / unTied Games, recortada e recolorida por tools/efeitos/gerar.py.
   Enquanto o atlas não carrega (ou se falhar), FXP.on() é falso e o jogo desenha os efeitos antigos.
   Rede: o que o parceiro não teria como ver (acerto, golpe, bebida, arma evoluída, poeira...) vai na mensagem "fx".
   Explosão, fogo e clarão já chegam ao outro aparelho pelos caminhos deles e só ganham o desenho novo. */
const FXP = (() => {
  const A = /*ATLAS*/{};
  const MAX = [70, 45, 24], PASSO = Math.PI / 8;
  const im = new Image();
  let pronto = false, L = [], fila = [], filaT = 0, dor = 0, sangueT = 0, critT = 0, agenda = [];
  const cores = {};
  im.onload = () => { pronto = true; };
  im.src = "media/fx/efeitos.webp";

  const on = () => pronto;
  const leve = () => typeof QUAL !== "undefined" && QUAL.tier >= 2;
  const perto = (x) => x > S.cam.x - 160 && x < S.cam.x + VW + 160;

  /** Quadros de uma animação tingidos de uma cor (só para as que saem cinza do gerador). */
  function tinta(nome, col) {
    const k = nome + col;
    if (cores[k]) return cores[k];
    const Q = A[nome].q, w = Q.reduce((n, q) => n + q[2] + 1, 0), h = Math.max(1, ...Q.map((q) => q[3])), [c, x] = mkCanvas(w, h), q2 = [];
    let px = 0;
    for (const q of Q) {
      if (q[2]) x.drawImage(im, q[0], q[1], q[2], q[3], px, 0, q[2], q[3]);
      q2.push([px, 0, q[2], q[3], q[4], q[5]]);
      px += q[2] + 1;
    }
    const d = x.getImageData(0, 0, w, h), p = d.data, n = parseInt(col.slice(1), 16), R = n >> 16, G = n >> 8 & 255, B = n & 255;
    // cinza médio vira a cor cheia; branco continua branco
    for (let i = 0; i < p.length; i += 4) if (p[i + 3]) {
      const v = p[i] / 255, m = Math.min(1, v / 0.78), b = Math.max(0, (v - 0.78) / 0.22);
      p[i] = R * m + (255 - R * m) * b; p[i + 1] = G * m + (255 - G * m) * b; p[i + 2] = B * m + (255 - B * m) * b;
    }
    x.putImageData(d, 0, 0);
    return cores[k] = { im: c, q: q2 };
  }

  /** Som do banco (media/sfx/k_*.mp3, tools/som/pacote400.py) no lugar x da rua: mais baixo e para o lado conforme a distância. */
  function som(k, x, vol = 1, o) {
    if (typeof SOM === "undefined" || !S.player || !S.cam) return;
    const v = vol * Math.max(0, 1 - Math.abs(x - S.player.x) / (VW * 0.95));
    if (v > 0.02) SOM.play(k, Object.assign({ vol: v, pan: clamp((x - S.cam.x) / VW * 2 - 1, -1, 1), max: 3, gap: 0.04 }, o));
  }
  const depois = (seg, fn) => agenda.push({ t: S.t + seg, fn });

  /** Desenha o quadro i com a âncora em x, y. ang em radianos (direção do efeito), esp espelha, s escala. */
  function quadro(c, nome, i, x, y, ang, s, esp, col) {
    const T = col ? tinta(nome, col) : null, q = (T ? T.q : A[nome].q)[i];
    if (!q || !q[2]) return;
    const src = T ? T.im : im;
    x = Math.round(x); y = Math.round(y);
    if (!ang && s === 1 && !esp) { c.drawImage(src, q[0], q[1], q[2], q[3], x + q[4], y + q[5], q[2], q[3]); return; }
    c.save();
    c.translate(x, y);
    if (ang) c.rotate(ang);
    c.scale(esp ? -s : s, s);
    c.drawImage(src, q[0], q[1], q[2], q[3], q[4], q[5], q[2], q[3]);
    c.restore();
  }

  /** Toca uma animação uma vez. o: dir (radianos), s (escala), esp, col, fps, em (ator que ela segue), atraso, chao (desenha antes da luz). */
  function toca(nome, x, y, o = {}) {
    if (!pronto || !S.cam || !perto(x)) return null;
    let ang = 0, esp = !!o.esp;
    if (o.dir !== void 0) {
      let d = o.dir;
      // para a esquerda espelha, assim o que pinga continua pingando para baixo
      if (Math.cos(d) < -0.01) { d = Math.PI - d; esp = true; }
      ang = Math.round((d - A[nome].a * Math.PI / 180) / PASSO) * PASSO;
      if (esp) ang = -ang;
    }
    const e = { n: nome, x, y, ang, s: o.s || 1, esp, col: o.col || null, fps: o.fps || 20, t0: S.t + (o.atraso || 0), em: o.em || null, chao: !!o.chao };
    if (e.em) { e.x = x - e.em.x; e.y = y - e.em.y; }
    L.push(e);
    const m = MAX[typeof QUAL !== "undefined" ? QUAL.tier : 0] || 24;
    if (L.length > m) L.splice(0, L.length - m);
    return e;
  }

  function draw(c, chao) {
    if (!pronto) return;
    if (!chao) { for (const f of S.fires) if (f.c) labaredas(c, f); estados(c); }
    let velho = false;
    for (const e of L) {
      const i = Math.floor((S.t - e.t0) * e.fps);
      if (i >= A[e.n].q.length || S.t < e.t0 - 1) { e.fim = velho = true; continue; }
      if (i < 0 || e.chao !== !!chao) continue;
      quadro(c, e.n, i, e.em ? e.em.x + e.x : e.x, e.em ? e.em.y + e.y : e.y, e.ang, e.s, e.esp, e.col);
    }
    if (velho) L = L.filter((e) => !e.fim);
  }

  // ---------- zumbi pegando fogo ou envenenado (munição preparada) ----------
  function estados(c) {
    for (const z of S.zs) {
      if (z.state === "dead" || z.state === "out") continue;
      const f = z.fxFogo > S.t, v = z.fxVeneno > S.t;
      if (!f && !v || !perto(z.x)) continue;
      const k = (z.nid || 0) * 3, h = z.h || 50;
      if (f) {
        quadro(c, "fogoA", (S.t * 14 + k | 0) % A.fogoA.q.length, z.x - 5, z.y - h * 0.3, 0, 0.6, false);
        quadro(c, "fogoB", (S.t * 14 + k + 2 | 0) % A.fogoB.q.length, z.x + 6, z.y - h * 0.5, 0, 0.5, true);
      }
      if (v) quadro(c, "veneno", (S.t * 14 + k | 0) % A.veneno.q.length, z.x, z.y - h * 0.6, 0, 1, false);
    }
  }
  function poeEstado(z, tipo, seg) { som(tipo === "fogo" ? "k_acende" : "k_bolha", z.x, 0.4, { max: 2, gap: 0.25 }); z[tipo === "fogo" ? "fxFogo" : "fxVeneno"] = S.t + Math.min(8, seg); }
  function estado(z, tipo, seg) {
    const novo = !(z[tipo === "fogo" ? "fxFogo" : "fxVeneno"] > S.t + seg - 1);
    if (!novo) return;
    poeEstado(z, tipo, seg);
    if (z.nid) manda("e", z.nid, tipo === "fogo" ? 0 : 1, seg);
  }

  // ---------- explosão, fogo e clarão ----------
  /** Escolhe os sprites de uma explosão recém-criada (b = item de S.booms). */
  function explosao(b) {
    if (!pronto) return;
    const chao = b.fy - b.y < Math.max(26, b.r * 0.5), y = chao ? b.fy + 1 : b.y, esp = b.seed & 1;
    b.sp = 1;
    if (b.small) { toca(chao ? "expP" : "expQ", b.x, y, { fps: 20, esp }); return; }
    if (b.r < 38) { toca(chao ? "expP" : "expQ", b.x, y, { fps: 20, esp }); return; }
    const nome = b.r > 100 ? "expG" : chao ? (b.seed & 2 ? "expA" : "expB") : (b.seed & 2 ? "expC" : "expD");
    toca(nome, b.x, y, { fps: 18, esp });
    // enche as beiradas até perto do raio de verdade
    if (b.r >= 60 && !leve()) for (const d of [-1, 1]) toca(chao ? "expP" : "expQ", b.x + d * b.r * 0.55, chao ? y : y + d * b.r * 0.2, { fps: 20, esp: d < 0, atraso: 0.07 + (b.seed % 5) * 0.012 });
  }
  /** Anel de choque; a bola de fogo já é sprite. Devolve false se esta explosão usa o desenho antigo. */
  function anel(c, b) {
    if (!b.sp) return false;
    const k = Math.floor(b.t / b.life * 14) / 14;
    if (b.small || k < 0.05 || k > 0.36 || fxReduced()) return true;
    c.globalAlpha = 0.8 * (1 - k / 0.4);
    const rr = Math.round(b.r * (0.35 + k * 2));
    for (let a = 0; a < 60; a++) {
      const t = a / 60 * Math.PI * 2, y = b.y + Math.sin(t) * rr * 0.85;
      if (y < b.fy) P.r(c, b.x + Math.cos(t) * rr, y, 2, 2, "#fff6d8");
    }
    c.globalAlpha = 1;
    return true;
  }
  /** Labaredas de uma poça de fogo, desenhadas depois da luz para brilhar no escuro: f.c são as colunas de 3 px que já caíram até o piso. */
  function labaredas(c, f) {
    if (!perto(f.x)) return;
    const n = f.c.length, some = Math.min(1, f.t * 1.4), passo = leve() ? 6 : 4;
    for (let j = 0, i = Math.min(2, n - 1); i < n; i += passo, j++) {
      const q = f.c[i], nome = j & 1 ? "fogoB" : "fogoA", beira = Math.min(i, n - 1 - i) < 3;
      const s = (beira ? 0.45 : j % 3 === 1 ? 0.8 : 0.6) * (0.35 + 0.65 * some);
      quadro(c, nome, (S.t * 14 + j * 3 | 0) % A[nome].q.length, q.x + 1, q.y + 1, 0, s, j % 4 > 1);
    }
  }
  const CLAR = { pistol: ["clarP", 1], smg: ["clarP", 1], magnum: ["clarM", 0.8], rifle: ["clarG", 0.8], lmg: ["clarG", 0.9], shotgun: ["clarM", 1.1], sniper: ["clarG", 1.15], rocket: ["clarM", 1] };
  /** Clarão na boca do cano. Silenciada e GAMBIARRA ficam com o desenho delas. */
  function clarao(c, f, x, y) {
    const T = CLAR[f.k];
    if (!pronto || !T) return false;
    const i = 1 + Math.floor(f.t / 0.02);
    if (i < A[T[0]].q.length) quadro(c, T[0], i, x, y, f.a, T[1] * f.s, false);
    return true;
  }

  // ---------- acertos ----------
  function vaiSangue(x, y, ang, modo) {
    // modo: 0 tiro, 1 cabeça, 2 golpe, 3 morte, 4 morte na cabeça
    if (CONFIG.gore === "off") { toca("parede", x, y, { dir: ang + Math.PI, fps: 26 }); return; }
    if (modo >= 3) som("k_gosma", x, 0.45, { gap: 0.08 });
    else if (modo === 2) som("k_osso", x, 0.35, { gap: 0.1 });
    if (modo >= 3) { toca("morte", x, y, { fps: 20, s: modo === 4 ? 1.25 : 1, esp: Math.cos(ang) < 0 }); toca("sangueC", x, y, { dir: ang, fps: 20 }); }
    else if (modo === 2) toca("sangueB", x, y, { dir: ang - 0.35 * Math.sign(Math.cos(ang) || 1), fps: 22 });
    else toca(modo ? "sangueC" : pick(["sangueA", "sangueD", "sangueE"]), x, y, { dir: ang, fps: 24 });
    if ((modo === 1 || modo === 4) && !fxReduced() && S.t - critT > 0.1) { critT = S.t; toca("critico", x, y, { fps: 28, s: 0.75 }); }
  }
  /** Zumbi atingido neste aparelho. O que vem do parceiro (S.netApply) chega pela mensagem "fx". */
  function acerto(z, x, y, ang, src, head, kill) {
    if (!pronto || S.netApply || S.attract || src === "block" || src === "fire" || src === "poison") return;
    const t = S.t, vale = kill || src === "melee";
    if (!vale && (t - (z.fxHit || -9) < 0.07 || t - sangueT < 0.02)) return;
    z.fxHit = sangueT = t;
    const modo = kill ? head ? 4 : 3 : src === "melee" ? 2 : head ? 1 : 0;
    vaiSangue(x, y, ang, modo);
    manda("h", x, y, ang, modo);
  }
  function parede(x, y, ang) { if (!leve() || Math.random() < 0.4) toca("parede", x, y, { dir: ang + Math.PI, fps: 28, s: 0.8 }); }
  function vaiChute(x, y, f) { toca("chute", x, y, { dir: f > 0 ? 0 : Math.PI, fps: 22 }); }
  function chute(x, y, f) { vaiChute(x, y, f); manda("k", x, y, f); }
  function vaiCorte(a, f, k) {
    const M_ = MELEE[k];
    if (!M_ || !M_.arc) return;
    som("k_corta", a.x, 0.5);
    toca("corte", a.x + f * 12, a.y - 38, { em: a, esp: f < 0, fps: 34, s: clamp(M_.reach / 58, 0.7, 1.2), col: SLASH_COL[k] || "#f4f0e4" });
  }
  function corte(p, f, k) { vaiCorte(p, f, k); manda("s", f, k); }
  /** Arranhão no ator atingido pelo zumbi (jogador, bot ou parceiro). */
  function garra(a) {
    if (!a || a.iT > 0 || a.dead || a.out || a.down > 0 || S.t < dor && a === S.player) return;
    if (a === S.player) dor = S.t + 0.25;
    som("k_arranha", a.x, 0.6);
    toca("garra", a.x, a.y - 36, { em: a, fps: 20, s: 0.6, esp: Math.random() < 0.5 });
  }

  // ---------- movimento, compras e bônus ----------
  function poeira(x, y, f) { toca("poeira", x, y, { chao: 1, fps: 30, esp: f < 0 }); }
  function pisa(x, y, f) { poeira(x, y, f || 1); manda("d", x, y, f || 1); }
  const SELO = { jug: "escudo", acai: "espada", speed: "relogio", tap: "relogio", corre: "relogio" }; // figura que sobe da cabeça
  function vaiBebida(a, k) {
    const col = PERKS[k].glow;
    if (SELO[k]) toca(SELO[k], a.x, a.y - 92, { em: a, fps: SELO[k] === "relogio" ? 13 : 16, atraso: 0.25 });
    toca("luz", a.x, a.y - 34, { em: a, fps: 18, col, s: 0.8 });
    toca("brilho", a.x, a.y - 34, { em: a, fps: 14, col, atraso: 0.12 });
  }
  function bebida(p, k) { if (!PERKS[k]) return; vaiBebida(p, k); manda("p", k); }
  function vaiEvolui(a, rk) {
    const col = RANKS[rk].c;
    som("k_evolui", a.x, 0.8);
    toca("raioG", a.x, a.y - 36, { em: a, fps: 16, col });
    toca("brilho", a.x, a.y - 36, { em: a, fps: 14, col, atraso: 0.2 });
  }
  function evolui(p, rk) { if (!RANKS[rk]) return; vaiEvolui(p, rk); manda("u", rk); }
  function vaiLevanta(a) { som("k_levanta", a.x, 0.7, { max: 1 }); toca("cura", a.x, a.y - 40, { em: a, fps: 16 }); }
  function levanta(p) { vaiLevanta(p); manda("r"); }
  /** Bônus pego no chão: roda nos dois aparelhos, não precisa de rede. */
  function bonus(pw) {
    if (!isFinite(pw.x)) return;
    const y = pw.y - 4;
    if (pw.k === "nuke") {
      if (!fxReduced()) toca("luz", pw.x, y, { fps: 14, col: "#ff9a3c", s: 2 });
      toca("expG", pw.x, groundBelow(pw.x, pw.y - 4) + 1, { fps: 16 });
      return;
    }
    if (pw.k === "dbl") { toca("moedas", pw.x, y, { fps: 22 }); som("k_moedas", pw.x, 0.8); }
    if (pw.k === "insta") toca("espada", pw.x, y - 40, { fps: 14 });
    toca("luz", pw.x, y, { fps: 18, col: POWS[pw.k].c, s: 0.8 });
    toca("brilho", pw.x, y, { fps: 15, col: POWS[pw.k].c, atraso: 0.1 });
  }
  function chefe(z) {
    const y = z.y - (z.h || 80) * 0.5;
    if (!fxReduced()) toca("luz", z.x, y, { fps: 12, col: "#ffd84a", s: 2 });
    for (let i = 0; i < 4; i++) toca(i & 1 ? "expC" : "expD", z.x + rnd(-30, 30), y + rnd(-30, 26), { fps: 18, atraso: i * 0.16 });
    toca("caveira", z.x, y - 20, { fps: 9, s: 1.5, atraso: 0.6 });
    // fogos da quebrada em cima do chefe
    ["#ffd84a", "#7dff6a", "#6ac8ff", "#ff6ab8", "#ffa060"].forEach((col, i) => toca(i & 1 ? "fogos" : "fogosB", z.x + (i - 2) * 46, y - 70 - (i * 37) % 50, { fps: 15, col, s: 1.3, atraso: 0.9 + i * 0.22 }));
    depois(0.9, () => som("k_vitoria", S.player.x, 0.6, { max: 1, rev: 0 }));
  }
  /** Chefe chegando (cutStart, nos dois aparelhos). */
  function chefeVem(z) { som("k_susto", S.player ? S.player.x : z.x, 0.8, { max: 1 }); toca("aviso", z.x, z.y - (z.h || 80) - 34, { fps: 12, atraso: 0.3 }); }
  /** Estouro do ROJÃO: chuva de fogos na cor dele. */
  function fogos(x, y, col, sub) { toca(sub ? "fogos" : Math.random() < 0.5 ? "fogos" : "fogosB", x, y, { fps: 20, col, s: sub ? 0.7 : 1.2 }); }
  function vaiCura(a) { som("k_coracao", a.x, 0.8); toca("coracao", a.x, a.y - 78, { em: a, fps: 20 }); toca("cura", a.x, a.y - 40, { em: a, fps: 20 }); }
  function cura(p) { vaiCura(p); manda("c"); }
  function missao() { const p = S.player; som("k_missao", p.x, 0.8, { max: 1, rev: 0 }); toca("certo", p.x, p.y - 88, { em: p, fps: 14 }); }
  /** Parceiro que tinha caído de vez voltou para a partida. */
  function volta(a) { toca("volta", a.x, a.y - 36, { fps: 14 }); }
  function geladeira(b, pronta) { if (pronta) toca("estrelas", b.x + 19, b.y - 46, { fps: 14 }); else som("k_gelo", b.x, 0.9); }

  // ---------- portas: jeito de abrir, animação do personagem, som e efeito ----------
  // 0 mão (calmaria), 1 chute (zumbi por perto), 2 ombro (chegou correndo), 3 ergue a porta de aço
  const PORTAS = [{ t: 0.62, abre: 0.24, perto: 20 }, { t: 0.46, abre: 0.17, perto: 27 }, { t: 0.46, abre: 0.17, perto: 13 }, { t: 0.85, abre: 0.24, perto: 18 }];
  const POSE = ["Empurra", null, "Ombro", "Ergue"];
  const madeira = (d) => d.style === "door", aco = (d) => !d.style || d.style === "shutter";
  /** Que jeito combina com o momento: a mesma porta pode ser aberta na calma ou arrombada no aperto. */
  function jeito(p, d) {
    if (S.zs.some((z) => z.state === "in" && Math.abs(z.x - p.x) < 300 && Math.abs(z.y - p.y) < 90)) return 1;
    if (aco(d)) return 3;
    return p.running && Math.abs(p.vx) > 60 ? 2 : 0;
  }
  function porta(p, d) {
    const m = jeito(p, d), f = p.x <= d.x ? 1 : -1;
    vaiPorta(p, d, m, f);
    manda("o", d.id, m, f);
  }
  function vaiPorta(a, d, m, f) {
    const T = PORTAS[m];
    Object.assign(a, { portaT: T.t, portaMax: T.t, portaM: m, portaF: f, portaX: d.x });
    if (m === 1) { a.kickV = 1; a.kickT = a.kickMax = T.t; a.kickHit = true; som("k_pulo", a.x, 0.5); }
    else if (m !== 2) { som("k_tranca", d.x, 0.8); if (m === 0 && !madeira(d)) som("k_chaves", d.x, 0.6); }
    PORTA.abre(d, m, f, T.abre);
    depois(T.abre, () => abriu(d, m, f));
  }
  /** O instante em que a porta cede. */
  function abriu(d, m, f) {
    const y = d.y - 38, x = d.x - f * 3, md = madeira(d), forte = m === 1 || m === 2;
    if (S.cam) S.cam.shake = Math.max(S.cam.shake, forte ? 4.5 : 1.5);
    if (m === 0) { if (md) som("k_range", d.x, 0.8); poeira(d.x, d.y, f); }
    else if (m === 3) {
      for (const q of [-1, 1]) toca("faisca", d.x + q * 14, d.y - 68, { fps: 18, s: 0.5, atraso: 0.12 + (q > 0 ? 0.1 : 0) });
      poeira(d.x - 8, d.y, -1); poeira(d.x + 8, d.y, 1);
    } else {
      // ferro: a pancada nova por baixo do som de sempre do portão e da porta que enrola (PORTA toca)
      som(md ? "porta_madeira_chute" : m === 1 ? "porta_lata_chute" : "porta_lata_ombro", d.x, md ? 0.8 : 0.6, { cat: "pancada", max: 1 });
      if (md) som("k_lasca", d.x, 0.7, { delay: 0.03 });
      toca("impacto", m === 1 ? x : d.x + f * 5, m === 1 ? y + 14 : y - 8, { fps: 28, s: 0.42 });
      if (md) toca("fumo", d.x + f * 12, d.y - 16, { fps: 20, s: 0.55, atraso: 0.04, chao: 1 });
      else for (let i = 0; i < 2; i++) toca("faisca", d.x + f * 4, y + 12 - i * 26, { fps: 20, s: 0.8, atraso: i * 0.05 });
      poeira(d.x + f * 14, d.y, f);
      if (m === 2) toca("fumo", d.x + f * 30, d.y - 40, { fps: 18, s: 0.45, atraso: 0.1, chao: 1 });
    }
    // lascas de madeira, ferrugem ou pó, voando para o lado em que a porta abriu
    const c0 = d.col || "#6b4426", cor = md ? [c0, shade(c0, 0.3), shade(c0, -0.25), "#d8a868"] : forte ? ["#ffcf6b", "#a8501a", "#8a8f98"] : ["#9a9488", "#6e665c"], n = leve() ? 10 : forte ? 34 : 10;
    for (let i = 0; i < n; i++) S.parts.push({ x: d.x + rnd(-4, 4), y: d.y - rnd(4, 68), vx: forte ? f * rnd(30, 230) : rnd(-40, 40), vy: forte ? rnd(-170, 20) : rnd(-30, 10), life: 0.7, max: 0.7, col: pick(cor), sz: forte && i % 3 ? 2 : 1, g: 500 });
  }
  const fase = (p) => 1 - p.portaT / p.portaMax;
  /** Animação do corpo enquanto abre a porta: [nome, quadro], ou null (o chute usa a animação de chute). */
  function corpoPorta(p) { const n = p.portaT > 0 && POSE[p.portaM]; return n ? [n, clamp(fase(p) * 5 | 0, 0, 4)] : null; }
  /** Mão livre indo até a maçaneta, ou erguendo a porta de aço. sup = onde a mão estaria. */
  function maoPorta(p, sup) {
    const m = p.portaM;
    if (!(p.portaT > 0) || m !== 0 && m !== 3) return sup;
    const k = fase(p), v = k < 0.25 ? ease(k / 0.25) : k > 0.8 ? ease((1 - k) / 0.2) : 1, f = p.portaF;
    const x = m ? p.portaX - f * 3 : p.portaX - f * 4 + f * 12 * ease((k - 0.35) / 0.3), y = m ? p.y - 10 - 62 * ease((k - 0.28) / 0.4) : p.y - 37;
    return [lerp(sup[0], x, v), lerp(sup[1], y, v)];
  }
  /** Quanto a arma abaixa (radianos) para a mão livre trabalhar. */
  function armaPorta(p) { return p.portaT > 0 && (p.portaM === 0 || p.portaM === 3) ? 0.95 * Math.sin(Math.min(1, fase(p) * 1.15) * Math.PI) : 0; }
  function andaPortas(dt) {
    for (const p of [S.player].concat(S.bots || [])) {
      if (!p || !(p.portaT > 0)) continue;
      p.portaT -= dt;
      if (p.dead || p.down > 0 || p.out || p.dodgeT > 0) { p.portaT = 0; continue; }
      if (p !== S.player) continue;
      // vira para a porta e dá o passo que falta até ela (o parceiro recebe isso pela posição normal)
      const f = p.portaF, falta = (p.portaX - f * PORTAS[p.portaM].perto - p.x) * f;
      p.face = f; p.aim = f > 0 ? 0 : Math.PI;
      if (p.onGround && falta > 0 && falta < 60) p.x += f * Math.min(falta, 190 * dt);
    }
  }
  const pendente = {}; // jeito que chegou antes do aviso de porta aberta
  /** Porta aberta por outro jogador: espera um instante para o jeito dela chegar. */
  function portaRede(d) { const q = pendente[d.id]; delete pendente[d.id]; if (q && S.t - q.t < 1 && q.a && !q.a.out) vaiPorta(q.a, d, q.m, q.f); else PORTA.abre(d, void 0, 0, 0.35); }
  const raio = (x, y, col, s) => toca("raioP", x, y, { fps: 20, col, s: s || 1 });
  const acido = (x, y) => { som("k_acido", x, 0.6); toca("acido", x, y, { fps: 18 }); };

  // ---------- rede ----------
  const r0 = Math.round, MAXF = 10;
  function manda(...m) {
    if (S.netApply || S.byBot || !ONL.live()) return;
    if (fila.length >= MAXF) { if (m[0] === "h" || m[0] === "d") return; const i = fila.findIndex((q) => q[0] === "h" || q[0] === "d"); if (i >= 0) fila.splice(i, 1); }
    fila.push(m.map((v) => typeof v === "number" ? r0(v * 100) / 100 : v));
  }
  /** Chamado a cada quadro da partida: junta os efeitos e manda uns 10 pacotes por segundo (4 pelo servidor). */
  function tick(dt) {
    andaPortas(dt);
    if (agenda.length) { const L0 = agenda.filter((q) => q.t <= S.t); if (L0.length) { agenda = agenda.filter((q) => q.t > S.t); for (const q of L0) q.fn(); } }
    filaT -= dt;
    if (!fila.length || filaT > 0) return;
    filaT = ONL.fxDireto() ? 0.1 : 0.25;
    ONL.fx(fila);
    fila = [];
  }
  function rede(d, a) {
    if (!pronto || !Array.isArray(d) || S.mode === "menu") return;
    const num = (v) => typeof v === "number" && isFinite(v);
    for (const m of d.slice(0, MAXF + 6)) {
      if (!Array.isArray(m)) continue;
      const [k, p, q, r, s] = m, f = p < 0 ? -1 : 1;
      if (k === "h") { if (num(p) && num(q) && num(r) && s >= 0 && s <= 4) vaiSangue(p, q, r, s); }
      else if (k === "k") { if (num(p) && num(q)) vaiChute(p, q, r < 0 ? -1 : 1); }
      else if (k === "d") { if (num(p) && num(q)) poeira(p, q, r); }
      else if (k === "e") { const z = S.zs.find((o) => o.nid === p); if (z && num(r)) poeEstado(z, q ? "veneno" : "fogo", r); }
      else if (!a || a.out) continue;
      else if (k === "s") { if (Object.prototype.hasOwnProperty.call(MELEE, q)) vaiCorte(a, f, q); }
      else if (k === "p") { if (Object.prototype.hasOwnProperty.call(PERKS, p)) vaiBebida(a, p); }
      else if (k === "u") { if (Object.prototype.hasOwnProperty.call(RANKS, p)) vaiEvolui(a, p); }
      else if (k === "r") vaiLevanta(a);
      else if (k === "c") vaiCura(a);
      else if (k === "o") {
        const d = (M().doors || []).find((o) => o.id === p);
        if (!d || !PORTAS[q]) continue;
        if (S.opened[d.id]) vaiPorta(a, d, q, r < 0 ? -1 : 1); else pendente[d.id] = { a, m: q, f: r < 0 ? -1 : 1, t: S.t };
      }
    }
  }
  function limpa() { L = []; fila = []; agenda = []; for (const k in pendente) delete pendente[k]; filaT = dor = sangueT = critT = 0; }
  return { on, toca, draw, explosao, anel, clarao, acerto, parede, chute, corte, garra, pisa, bebida, evolui, levanta, vaiLevanta, bonus, chefe, raio, acido, estado, som, chefeVem, fogos, cura, missao, volta, geladeira, porta, portaRede, corpoPorta, maoPorta, armaPorta, tick, rede, limpa, lista: () => L, ANIMS: A };
})();
window.FXP = FXP;
