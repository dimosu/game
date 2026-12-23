/* ==== VIDA v29.56: o que se mexe num mapa do criador ====
   Luz animada (pisca, troca de cor, corre, segue a música), interruptores e alavancas, peças que o jogador empurra ou quebra,
   ondas do mapa, clima, neblina e som de cada cômodo. O núcleo (MAPA) chama MAPA.VIDA; o editor só escolhe os campos.
   Campos no arquivo: peça { anim, vel, mec }, item { k:"chave", t, alvo, porta, apagada }, porta { id, trava },
   cômodo { som, nev }, mapa { clima, neblina, ondas }.
   Online: a mensagem "mz" leva [ "c" chave, "d" dano, "q" quebrou, "s" posição ]. Luz animada, clima e neblina saem do próprio mapa. */
MAPA.VIDA = (() => {
  const O = MAPA.O;
  const ANIMS = [["", "Fixa"], ["pisca", "Pisca"], ["cores", "Troca de cor"], ["corre", "Corre"], ["musica", "No ritmo da música"]];
  const ANIMS1 = ANIMS.map((q) => q[0] === "corre" ? ["corre", "Respira"] : q);
  const MECS = [["", "Fica parada"], ["empurra", "Dá para empurrar"], ["quebra", "Quebra"], ["ambos", "Empurra e quebra"]];
  const CHAVES = [["interruptor", "Interruptor"], ["alavanca", "Alavanca"], ["botao", "Botão"]];
  const CLIMAS = [["", "Sorteado"], ["limpo", "Limpo"], ["chuva", "Chuva"], ["tempestade", "Tempestade"], ["areia", "Vento com areia"]];
  const NEVOAS = [["0", "Sem neblina"], ["1", "Fraca"], ["2", "Média"], ["3", "Forte"]];
  const SONS = [["", "Automático"], ["nada", "Silêncio"], ["interior", "Dentro de casa"], ["dia", "Rua de dia"], ["noite", "Rua de noite"], ["praia", "Praia"], ["cao", "Cachorros"], ["moto", "Motos"], ["sirene", "Sirenes"], ["fogos", "Fogos"], ["heli", "Helicóptero"]];
  const ids = (L) => L.map((q) => q[0]);
  const num = (v, a, b, d) => { v = v == null || v === "" ? NaN : +v; return isFinite(v) ? Math.round(clamp(v, a, b)) : d; };
  const parede = (D) => !!D.parede;
  /** O que essa peça aceita: nada (linha, prédio, tapete), só quebrar (parede) ou tudo. */
  const mecDe = (D) => D.linha || D.tras || D.atras || D.soChao ? [] : parede(D) ? MECS.filter((q) => q[0] === "" || q[0] === "quebra") : MECS;
  const temLuz = (o) => o.k === "luz" || o.k === "obj" && !!(O[o.t].brilho || O[o.t].luz);

  // ---------------------------------------------------------------- limpeza dos campos
  function limpaPeca(o, i) {
    if (temLuz(o) && i.anim && ids(ANIMS).indexOf(i.anim) > 0) { o.anim = i.anim; o.vel = num(i.vel, 1, 5, 3); }
    if (o.k === "obj" && i.mec && mecDe(O[o.t]).some((q) => q[0] === i.mec)) o.mec = i.mec;
    return o;
  }
  const idPorta = (v) => typeof v === "string" && /^p[a-z0-9]{1,7}$/.test(v) ? v : "";
  function limpaChave(i, x) {
    const alvo = ["luz", "tudo", "porta"].indexOf(i.alvo) >= 0 ? i.alvo : "luz", o = { k: "chave", t: ids(CHAVES).indexOf(i.t) >= 0 ? i.t : "interruptor", x, y: num(i.y, 60, G0 - 10, G0 - 44), alvo };
    if (alvo === "porta") o.porta = idPorta(i.porta); else if (i.apagada) o.apagada = 1;
    return o;
  }
  // quem aparece nas ondas; os quatro zumbis comuns andam juntos num grupo só
  const TIPOS = [["comum", "Comuns", ["civil", "ze", "ze2", "ze3"]], ["torcedor", "Torcedor"], ["corredor", "Corredor"], ["rastejante", "Rastejante"], ["cao", "Cão"], ["bombeiro", "Bombeiro"], ["pedreiro", "Pedreiro"], ["gari", "Gari"], ["vovo", "Vovó"],
    ["grita", "Gritadeira", ["grita", "grita2"]], ["cuspidor", "Cuspidor"], ["hazmat", "Hazmat"], ["motoboy", "Motoboy"], ["choque", "Choque"], ["selvagem", "Selvagem"], ["botijao", "Homem-botijão"], ["pixador", "Pixador"], ["mutante", "Mutante"], ["bruta", "Bruta"]];
  const QUEM = [["alterna", "Capitão e Observador"], ["capitao", "Só o Capitão"], ["observador", "Só o Observador"], ["nenhum", "Sem chefe no meio"]];
  const ONDA = { qtd: 100, vida: 100, vel: 100, chefe: 7, cada: 7, final: 20 };
  /** Devolve só o que foge do padrão do jogo; null = ondas iguais às da campanha. */
  function limpaOndas(w) {
    if (!w || typeof w !== "object") return null;
    const o = {}, t = {}, L = { qtd: [25, 300], vida: [25, 400], vel: [50, 180], chefe: [1, 60], cada: [0, 60], final: [0, 60] };
    for (const k in L) { const v = num(w[k], L[k][0], L[k][1], ONDA[k]); if (v !== ONDA[k]) o[k] = v; }
    if (w.tipos && typeof w.tipos === "object") for (const [k] of TIPOS) { const v = w.tipos[k]; if (v === 0 || v === 3) t[k] = v; }
    if (Object.keys(t).length) o.tipos = t;
    if (w.cedo) o.cedo = 1;
    if (ids(QUEM).indexOf(w.quem) > 0) o.quem = w.quem;
    return Object.keys(o).length ? o : null;
  }
  function limpaMapa(o, j) {
    if (ids(CLIMAS).indexOf(j.clima) > 0) o.clima = j.clima;
    const n = num(j.neblina, 0, 3, 0), w = limpaOndas(j.ondas);
    if (n) o.neblina = n;
    if (w) o.ondas = w;
    return o;
  }
  function limpaComodo(o, s) {
    if (ids(SONS).indexOf(s.som) > 0) o.som = s.som;
    if (s.nev != null && s.nev !== "") o.nev = num(s.nev, 0, 3, 0);
    return o;
  }

  // ---------------------------------------------------------------- ondas do mapa
  // os números do jogo ficam em CONFIG: o mapa troca enquanto está em cena e devolve ao sair
  let W = null, bak = null;
  function ondas(w) {
    if (bak) { Object.assign(CONFIG.boss, bak.boss); CONFIG.cap.wave = bak.cap; bak = null; }
    W = w || null;
    if (!W) return;
    bak = { boss: { wave: CONFIG.boss.wave, every: CONFIG.boss.every, final: CONFIG.boss.final }, cap: CONFIG.cap.wave };
    CONFIG.boss.final = W.final === 0 ? 9999 : W.final || ONDA.final;
  }
  const chefeEm = (n) => {
    if (n === CONFIG.boss.final) return 3;
    const a = W.chefe || ONDA.chefe, c = W.cada == null ? ONDA.cada : W.cada;
    if (W.quem === "nenhum" || n > CONFIG.boss.final || n < a || (c ? (n - a) % c : n !== a)) return 0;
    return Math.min(2, 1 + (c ? Math.round((n - a) / c) : 0));
  };
  const grupoDe = (id) => { const q = TIPOS.find((t) => (t[2] || [t[0]]).indexOf(id) >= 0); return q ? q[0] : id; };
  {
    const conta = zCount, vida = zHP, sorteia = pickVariant, nasce = spawnZombie, chefe = bossLevel, rodada = startRound;
    zCount = function (n) { return W && W.qtd ? Math.max(1, Math.round(conta(n) * W.qtd / 100)) : conta(n); };
    zHP = function (n) { return vida(n) * (W && W.vida ? W.vida / 100 : 1); };
    pickVariant = function (n) {
      const T = W && W.tipos;
      if (!T && !(W && W.cedo)) return sorteia(n);
      const de = (id) => T && T[grupoDe(id)] != null ? T[grupoDe(id)] : 1;
      if (S.special) { const L = CONFIG.waves.wildPool.filter((id) => de(id)); if (L.length) return pick(L); }
      let L = CONFIG.waves.pool.filter((q) => ZV[q[0]] && de(q[0]));
      const ja = L.filter((q) => W.cedo || n >= q[1]);
      // ninguém liberado nesta onda ainda: vem o que chega mais cedo dos que o autor deixou
      if (ja.length) L = ja; else { const m = Math.min(...L.map((q) => q[1])); L = L.filter((q) => q[1] === m); }
      const P = L.map((q) => q[2] * de(q[0]) + (q[3] || 0) * Math.max(0, n - q[1]));
      let r = Math.random() * P.reduce((a, b) => a + b, 0);
      for (let i = 0; i < L.length; i++) if ((r -= P[i]) <= 0) return L[i][0];
      return L.length ? L[0][0] : "ze";
    };
    spawnZombie = function () { const z = nasce.apply(this, arguments); if (W && W.vel && z && z.ab !== "boss") z.spd *= W.vel / 100; return z; };
    bossLevel = function (n) { return W ? chefeEm(n) : chefe(n); };
    startRound = function (n) {
      // quem é o chefe da vez: o jogo pergunta se a onda é a "do Capitão"
      if (W && chefeEm(n) && n !== CONFIG.boss.final) { const c = W.cada == null ? ONDA.cada : W.cada, i = c ? Math.round((n - (W.chefe || ONDA.chefe)) / c) : 0; CONFIG.cap.wave = W.quem === "capitao" || !W.quem && i % 2 === 0 ? n : -1; }
      return rodada.apply(this, arguments);
    };
  }

  // ---------------------------------------------------------------- luz animada
  const HZ = [0, 0.35, 0.6, 1, 1.7, 2.6]; // vezes por segundo; o máximo fica abaixo de 3 para não fazer mal a quem é sensível a luz piscando
  const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.substr(i, 2), 16)), hx = (a) => "#" + a.map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, "0")).join("");
  const ARCO = ["#ff3d3d", "#ff8a2a", "#ffd84a", "#8be04e", "#3ee6a0", "#3ee6ff", "#3e8aff", "#8a5aff", "#e04aff", "#ff3d8b"];
  /** Cor da vez: arco-íris, ou vai e volta entre as duas cores da peça. */
  function corDaVez(c, c2, n) {
    if (!c2 || c2 === c) return ARCO[((n % 10) + 10) % 10];
    const k = Math.abs(((n % 12) + 12) % 12 - 6) / 6, a = rgb(c), b = rgb(c2);
    return hx(a.map((v, i) => v + (b[i] - v) * k));
  }
  // música: a força dos graves da trilha que está tocando. Sem trilha (muda, arquivo local) vale uma batida fixa
  const NV = { t: -1, v: 0, pk: 60, lo: 40, d: null };
  function nivel(t) {
    if (NV.t === t) return NV.v;
    let v = -1;
    try {
      const T = SFX.trilhas(), ac = SFX.ctx;
      for (const k in T) if (k.indexOf("trilha") === 0 && T[k].n && T[k].lvl > 0 && !T[k].a.paused) {
        const q = T[k];
        if (!q.an) { q.an = ac.createAnalyser(); q.an.fftSize = 512; q.an.smoothingTimeConstant = 0.5; q.n.connect(q.an); NV.d = NV.d || new Uint8Array(256); }
        q.an.getByteFrequencyData(NV.d);
        const s = (NV.d[1] + NV.d[2] + NV.d[3]) / 3;
        // teto e piso acompanham a música devagar: trecho calmo e trecho cheio mexem a luz do mesmo jeito
        if (s > 8) { NV.pk = Math.max(s, NV.pk - 0.25); NV.lo = Math.min(s, NV.lo + 0.25); v = clamp((s - NV.lo) / Math.max(14, NV.pk - NV.lo), 0, 1); }
      }
    } catch (e) {}
    if (v < 0) v = Math.pow(Math.abs(Math.cos(t * Math.PI * 1.05)), 3);
    NV.t = t;
    return NV.v = Math.max(v, NV.v - 0.06);
  }
  /** Força de 0 a 1 da luz com efeito a, na velocidade v, no instante t. f = onde ela está na fila (para o efeito que corre). */
  function forca(a, v, t, f) {
    const q = t * HZ[v || 3];
    if (a === "pisca") return q % 1 < 0.55 ? 1 : 0.05;
    if (a === "corre") return 0.55 + 0.45 * Math.sin((q - f) * 6.2832);
    if (a === "musica") return 0.25 + 0.75 * nivel(t);
    return 1;
  }
  const passo = (v, t) => Math.floor(t * HZ[v || 3] * 4);
  /** Dado da luz animada guardado junto dela no mapa. */
  const an = (o, f, cor) => o.anim ? { a: o.anim, v: o.vel, f: f || 0, c: cor || o.cor, c2: o.cor2 || "" } : void 0;
  /** Uma vez por quadro: põe em cada luz do mapa a força e a cor do momento. O resto do jogo lê l.i e l.c como sempre. */
  function acende(m) {
    if (!m.vida) return;
    const E = est();
    for (const l of m.lights) {
      if (l.i0 == null) { l.i0 = l.i; l.x0 = l.x; }
      const x = l.an;
      const e = l.peca != null && E.P[l.peca]; // luz de uma peça que se mexe: vai junto e apaga quando ela quebra
      if (e) l.x = l.x0 + e.x - e.d.x;
      l.i = l.sala != null && E.off[l.sala] || e && !e.vivo ? 0 : x ? l.i0 * forca(x.a, x.v, S.t, x.f) : l.i0;
      if (x && x.a === "cores") l.c = corDaVez(x.c, x.c2, passo(x.v, S.t));
    }
  }
  const APAG = new WeakMap();
  /** A mesma figura com a luz desligada. */
  function apagada(f) {
    let c = APAG.get(f.c);
    if (!c) { let x; [c, x] = mkCanvas(f.w, f.h); x.drawImage(f.c, 0, 0); x.globalCompositeOperation = "source-atop"; x.fillStyle = "rgba(14,12,20,.74)"; x.fillRect(0, 0, f.w, f.h); APAG.set(f.c, c); }
    return c;
  }
  /** Desenha uma peça que acende, no estado do instante t. a0..a1: pedaço do mundo que aparece na tela. */
  function desenhaLuz(c, o, X, t, off, a0, a1, sobe = 0) {
    const D = O[o.t], liga = off ? 0 : 1, cr = o.anim === "cores" && liga ? corDaVez(o.cor, o.cor2, passo(o.vel, t)) : "";
    const f = MAPA.figObj(cr ? Object.assign({}, o, { cor: cr, cor2: o.cor2 || D.fraco ? corDaVez(o.cor, o.cor2, passo(o.vel, t) + 3) : void 0 }) : o);
    const x0 = Math.round(D.linha ? X + o.x - o.w / 2 + f.ox : X + o.x - f.w / 2), y0 = Math.round(MAPA.topoObj(o, f) - sobe), vira = o.vira && !D.linha;
    const bota = (img, a, b) => {
      a = Math.max(0, Math.floor(a), Math.floor(a0 - x0)); b = Math.min(f.w, Math.ceil(b), Math.ceil(a1 - x0));
      if (b <= a) return;
      if (vira) { c.save(); c.translate(x0 + f.w, y0); c.scale(-1, 1); c.drawImage(img, 0, 0); c.restore(); } else c.drawImage(img, a, 0, b - a, f.h, x0 + a, y0, b - a, f.h);
    };
    if (!liga) return bota(apagada(f), 0, f.w);
    if (!o.anim || o.anim === "cores") return bota(f.c, 0, f.w);
    if (o.anim === "pisca") return bota(forca("pisca", o.vel, t, 0) > 0.5 ? f.c : apagada(f), 0, f.w);
    bota(apagada(f), 0, f.w);
    if (D.linha && o.anim === "corre") { const P = 72, d = t * HZ[o.vel || 3] * P; for (let a = (d % P) - P; a < f.w; a += P) if (x0 + a < a1 && x0 + a + 34 > a0) bota(f.c, Math.max(0, a), a + 34); return; }
    const k = o.anim === "musica" ? nivel(t) : forca("corre", o.vel, t, 0);
    if (D.linha) { const q = (0.14 + 0.86 * k) * f.w / 2; return bota(f.c, f.w / 2 - q, f.w / 2 + q); } // a fita abre do meio para as pontas, como medidor de som
    c.globalAlpha = 0.15 + 0.85 * Math.round(k * 8) / 8; bota(f.c, 0, f.w); c.globalAlpha = 1;
  }

  // ---------------------------------------------------------------- estado da partida
  /** Estado do que se mexe. Nasce de novo a cada partida (S.mz é zerado junto com o mundo). */
  function est() {
    const m = M();
    if (!S.mz || S.mz.m !== m) {
      S.mz = { m, off: {}, ch: {}, P: (m.moveis || []).map((d, n) => ({ n, d, x: d.x, y: d.y, vx: 0, vy: 0, hp: d.hp, vivo: 1, ar: 0, env: 0 })) };
      for (const c of m.chaves || []) if (c.apagada) for (const r of salasDe(m, c)) S.mz.off[r] = 1;
    }
    return S.mz;
  }
  const salasDe = (m, c) => c.alvo === "tudo" ? m.rooms.map((r) => r.i) : [c.sala];
  const manda = (d, solta) => { try { ONL.mz && ONL.mz(d, solta); } catch (e) {} };
  const naTela = (x, f = 60) => x > S.cam.x - f && x < S.cam.x + VW + f, pan = (x) => clamp((x - S.cam.x) / VW * 2 - 1, -1, 1);

  // ---------------------------------------------------------------- interruptor, alavanca e botão
  const portaDe = (m, c) => m.doors.find((d) => d.mid && d.mid === c.porta);
  const ligada = (m, c) => c.alvo === "porta" ? !!(portaDe(m, c) && S.opened[portaDe(m, c).id]) : !est().off[c.alvo === "tudo" ? 0 : c.sala];
  function chavePerto(p, cand) {
    const m = M();
    for (const c of m.chaves || []) {
      const d = Math.abs(p.x - c.x);
      if (d > 24 || Math.abs(p.y - c.pe) > 10 || c.alvo === "porta" && (!portaDe(m, c) || ligada(m, c))) continue;
      cand({ k: "chave", c }, d);
    }
    for (const d of m.doors) if (d.trava && !S.opened[d.id] && Math.abs(p.y - d.y) < 10 && Math.abs(p.x - d.x) < 44) cand({ k: "trava", d }, Math.abs(p.x - d.x));
  }
  const nomeCh = (c) => CHAVES.find((q) => q[0] === c.t)[1].toUpperCase();
  function info(it) {
    if (it.k === "trava") return { icon: "door", top: "PASSAGEM TRANCADA", main: "ACHE A ALAVANCA", price: null };
    const m = M(), c = it.c;
    if (c.alvo === "porta") return { icon: "door", top: nomeCh(c), main: portaDe(m, c).name || "ABRIR A PORTA", price: null };
    return { icon: "hammer", top: nomeCh(c), main: (ligada(m, c) ? "APAGAR" : "ACENDER") + (c.alvo === "tudo" ? " TUDO" : " A LUZ"), price: null };
  }
  const desc = (it) => it.k === "trava" ? "Essa porta não se compra. Ela abre por um interruptor, botão ou alavanca em outro lugar do mapa." : it.c.alvo === "porta" ? "Abre uma passagem do mapa. Não custa nada." : it.c.alvo === "tudo" ? "Liga e desliga a luz do mapa inteiro." : "Liga e desliga a luz daqui.";
  const ponta = (it) => it.k === "trava" ? [it.d.x, it.d.y - (G0 - DOORTOP) - 10] : [it.c.x, it.c.y - 16];
  function usa(it) {
    if (it.k === "trava") { SFX.deny(); return; }
    const m = M(), c = it.c;
    vira(c, c.alvo === "porta" ? 1 : ligada(m, c) ? 0 : 1);
    manda(["c", c.n, ligada(m, c) ? 1 : 0]);
  }
  function vira(c, v) {
    const m = M(), E = est();
    E.ch[c.n] = S.t;
    try { if (naTela(c.x)) { c.t === "alavanca" ? SFX.clang() : SFX.click ? SFX.click() : SFX.nail(); } } catch (e) {}
    if (c.alvo === "porta") {
      const d = portaDe(m, c);
      if (!d || S.opened[d.id]) return;
      S.opened[d.id] = 1; // a rede do jogo já avisa os outros de porta aberta
      S.cam.shake = Math.max(S.cam.shake, 3);
      for (let i = 0; i < 20; i++) S.parts.push({ x: d.x + rnd(-30, 30), y: d.y - rnd(0, 60), vx: rnd(-100, 100), vy: rnd(-150, 0), life: 0.6, max: 0.6, col: "#9a9488", sz: 2, g: 500 });
      try { UI.toast("PASSAGEM ABERTA · " + (d.name || "").replace(/^ABRIR /, ""), "#8be04e"); } catch (e) {}
    } else for (const r of salasDe(m, c)) E.off[r] = v ? 0 : 1;
  }
  /** Desenho da peça: x, y = meio dela. on = acesa, porta já aberta. */
  function desenhaChave(c, t, x, y, on) {
    x = Math.round(x); y = Math.round(y);
    const lz = on ? "#7dff6a" : "#ff4a3a";
    if (t === "alavanca") {
      P.r(c, x - 6, y - 9, 12, 19, O_); P.r(c, x - 5, y - 8, 10, 17, "#c9a02a"); for (let i = 0; i < 17; i += 4) P.r(c, x - 5, y - 8 + i, 10, 2, "#2a2620");
      P.r(c, x - 3, y - 6, 6, 13, O_); P.r(c, x - 2, y - 5, 4, 11, "#4a4e56"); P.r(c, x - 2, y - 5, 1, 11, "#8a9098");
      const d = on ? 1 : -1; P.line(c, x, y, x, y + d * 11, "#b8bec6"); P.line(c, x + 1, y, x + 1, y + d * 11, "#6a7078"); P.r(c, x - 2, y + d * 12 - 2, 6, 5, O_); P.r(c, x - 1, y + d * 12 - 1, 4, 3, "#e0283a"); P.r(c, x - 1, y + d * 12 - 1, 2, 1, "#ff8a7a");
      P.r(c, x + 7, y - 2, 3, 3, O_); P.r(c, x + 8, y - 1, 1, 1, lz);
    } else if (t === "botao") {
      P.r(c, x - 7, y - 7, 14, 14, O_); P.r(c, x - 6, y - 6, 12, 12, "#c9a02a"); P.r(c, x - 6, y - 6, 12, 1, "#f0d060"); P.r(c, x - 4, y - 4, 8, 8, O_); P.r(c, x - 3, y - 3, 6, 6, on ? "#2f8a3a" : "#c0262a"); P.r(c, x - 3, y - 3, 4, 2, on ? "#7dff6a" : "#ff6a5a");
    } else {
      P.r(c, x - 5, y - 7, 10, 14, O_); P.r(c, x - 4, y - 6, 8, 12, "#e6e2d6"); P.r(c, x - 4, y - 6, 8, 1, "#fff"); P.r(c, x - 2, y - 3, 4, 7, "#8a867c"); P.r(c, x - 1, on ? y - 2 : y + 1, 2, 2, "#fff"); P.r(c, x + 2, y + 5, 1, 1, lz);
    }
  }

  // ---------------------------------------------------------------- peças que empurram e quebram
  const GV = 1000;
  const FRAGIL = /vidro|janela|espelho|garrafa|globo|tv|relogio|quadro|vaso|neon|trofeu/, FERRO = /carro|moto|metal|aco|cofre|fogao|geladeira|maquina|gerador|compressor|arquivo|armarios|hidrante|botijao|antena|bebedouro|poste|gol/;
  /** Peça pronta para se mexer. y = canto de cima, base = pé, topo = altura do tampo em relação ao pé (null: nada para em cima). */
  function movel(o, f, x, y, base, topo) {
    const w = f.w, h = f.h, m = clamp(w * f.h / 1800, 0.25, 4), q = o.mec === "quebra" || o.mec === "ambos";
    return { o, f, x, y: base, dy: y - base, w, h, m, topo, mec: o.mec || "", emp: o.mec === "empurra" || o.mec === "ambos", que: q, hp: Math.round(clamp(30 + w * f.h / 14, 40, 420)), q: o.q || 0, preso: q && O[o.t].parede && !o.fis ? 1 : 0 };
  }
  const meia = (e) => Math.max(3, e.d.w / 2 - 2);
  /** Onde a peça para se cair daqui: andar, tampo fixo ou outra peça. */
  function chaoEm(e, x) {
    const m = M(), y = e.y - 4;
    let b = G0;
    for (const p of m.plats) if (!p.st && x >= p.x1 - 2 && x <= p.x2 + 2 && p.y >= y && p.y < b) b = p.y;
    for (const t of m.tampos || []) if (x >= t[0] && x <= t[1] && t[2] >= y && t[2] < b) b = t[2];
    for (const q of est().P) if (q !== e && q.vivo && q.d.topo != null && Math.abs(q.x - x) <= q.d.w / 2 && q.y + q.d.topo >= y && q.y + q.d.topo < b) b = q.y + q.d.topo;
    return b;
  }
  /** Leva a peça dx para o lado; para na parede e empurra a que estiver encostada. Devolve quanto andou. */
  function leva(e, dx, n = 0) {
    const m = M(), h = meia(e), d = Math.sign(dx);
    let x = e.x + dx;
    for (const w of m.walls) {
      if (w.door && S.opened[w.door] || !(e.y > w.y1 + 2 && e.y - e.d.h < w.y2)) continue;
      if (d > 0 && e.x <= w.x && x > w.x - h) x = Math.max(e.x, w.x - h); else if (d < 0 && e.x > w.x && x < w.x + h) x = Math.min(e.x, w.x + h);
    }
    x = clamp(x, m.inner[0] + h, m.inner[1] - h);
    if (n < 4) for (const q of est().P) if (q !== e && q.vivo && q.d.emp && Math.abs(q.y - e.y) < 4 && (q.x - e.x) * d > 0) { const over = (x + d * h - (q.x - d * meia(q))) * d; if (over > 0 && over < 14) { const foi = Math.abs(leva(q, d * over, n + 1)); q.meu = e.meu; x -= d * (over - foi); } }
    if ((x - e.x) * d < 0) x = e.x;
    const foi = x - e.x;
    // o que está em cima vai junto
    if (foi && e.d.topo != null) for (const q of est().P) if (q !== e && q.vivo && !q.ar && Math.abs(q.y - e.y - e.d.topo) < 3 && Math.abs(q.x - e.x) <= e.d.w / 2) { q.x += foi; q.meu = e.meu; q.mexeu = S.t; }
    e.x = x;
    if (foi) { e.mexeu = S.t; est().acorda = 1; }
    return foi;
  }
  const po = (e, n = 5) => { if (naTela(e.x)) for (let i = 0; i < n; i++) S.parts.push({ x: e.x + rnd(-e.d.w / 2, e.d.w / 2), y: e.y - 1, vx: rnd(-34, 34), vy: rnd(-22, -4), life: 0.4, max: 0.4, col: "#8a8378", sz: 1, g: 90, smoke: 1 }); };
  const somDe = (e, forte) => { try { if (naTela(e.x, 200)) FRAGIL.test(e.d.o.t) && forte ? SFX.glass(pan(e.x)) : FERRO.test(e.d.o.t) ? SFX.clang() : SFX.plank(pan(e.x)); } catch (x) {} };
  function cores(d) {
    if (d.cores) return d.cores;
    const L = [];
    try { const a = d.f.c.getContext("2d").getImageData(0, 0, d.f.w, d.f.h).data, R = RNG(7); for (let i = 0; i < 400 && L.length < 14; i++) { const k = (R() * d.f.w * d.f.h | 0) * 4; if (a[k + 3] > 200 && a[k] + a[k + 1] + a[k + 2] > 90) L.push(hx([a[k], a[k + 1], a[k + 2]])); } } catch (e) {}
    return d.cores = L.length ? L : ["#7a5530", "#4a3020"];
  }
  function quebra(e, avisa) {
    if (!e.vivo) return;
    e.vivo = 0;
    est().acorda = 1;
    const d = e.d, C = cores(d), n = clamp(Math.round(d.w * d.h / 70), 10, 34), ch = chaoEm(e, e.x);
    if (naTela(e.x, 120)) {
      for (let i = 0; i < n; i++) S.parts.push({ x: e.x + rnd(-d.w / 2, d.w / 2), y: e.y + d.dy + rnd(0, d.f.h), vx: rnd(-130, 130), vy: rnd(-220, -30), life: rnd(1.2, 3), max: 3, col: C[i % C.length], sz: 1 + (Math.random() * 3 | 0), g: 760, bounce: 1, fy: ch });
      po(e, 8);
      S.cam.shake = Math.max(S.cam.shake, d.m > 1 ? 3 : 1.5);
    }
    somDe(e, 1);
    if (avisa) manda(["q", e.n]);
  }
  /** Machuca a peça. avisa: foi este jogador, os outros precisam saber. */
  function dano(e, v, avisa) {
    if (!e.vivo || !e.d.que) return;
    e.hp -= v;
    e.treme = S.t;
    if (avisa) e.env += v;
    if (naTela(e.x)) for (let i = 0; i < 3; i++) S.parts.push({ x: e.x + rnd(-e.d.w / 3, e.d.w / 3), y: e.y + e.d.dy + rnd(2, e.d.f.h - 2), vx: rnd(-60, 60), vy: rnd(-90, -10), life: 0.7, max: 0.7, col: pick(cores(e.d)), sz: 1, g: 500 });
    if (e.hp <= 0) quebra(e, avisa);
  }
  const caixa = (e) => [e.x - e.d.w / 2, e.y + e.d.dy, e.x + e.d.w / 2, e.y + e.d.dy + e.d.f.h];
  function tiro(mx, my, dx, dy, ate, v) {
    for (const e of est().P) { if (!e.vivo || !e.d.que) continue; const b = caixa(e); if (rayBox(mx, my, dx, dy, b[0], b[1], b[2], b[3]) < ate) { dano(e, v, 1); if (S.t - (e.som || 0) > 0.12) { e.som = S.t; somDe(e); } } }
  }
  const alcance = (e, p, r) => { const f = p.face, d = (e.x - p.x) * f - e.d.w / 2; return Math.abs((e.d.preso ? p.y : e.y) - p.y) < 30 && d < r && d > -e.d.w && (e.x - p.x) * f > -6; };
  function golpe(p, r, v) { let hit = 0; for (const e of est().P) if (e.vivo && e.d.que && alcance(e, p, r)) { dano(e, v, 1); hit = 1; } if (hit) { const e = est().P.find((q) => q.treme === S.t); if (e) somDe(e); } return hit; }
  function chute(p) {
    let hit = 0;
    for (const e of est().P) {
      if (!e.vivo || !(e.d.emp || e.d.que) || !alcance(e, p, CONFIG.kick.reach)) continue;
      hit = 1;
      e.meu = S.t + 1.2;
      if (e.d.emp) { e.vx = p.face * 300 / (0.55 + e.d.m); e.vy = -170 / (0.6 + e.d.m); e.ar = 1; e.chute = {}; po(e, 6); }
      if (e.d.que) dano(e, 45, 1);
      somDe(e);
    }
    return hit;
  }
  function explode(x, y, r, v) {
    if (!M().vida) return;
    for (const e of est().P) {
      if (!e.vivo) continue;
      const d = Math.hypot(e.x - x, e.y - e.d.f.h / 2 - y);
      if (d < r + e.d.w / 2 && e.d.que) { dano(e, Math.max(150, v || 0), 0); if (!e.vivo) manda(["q", e.n]); }
      if (e.vivo && e.d.emp && d < r * 1.8) { const k = 1 - d / (r * 1.8); e.vx += (Math.sign(e.x - x) || 1) * 330 * k / (0.55 + e.d.m); e.vy = -240 * k / (0.6 + e.d.m) - 40; e.ar = 1; }
    }
  }
  function anda(e, dt) {
    const d = e.d;
    if (e.ax != null) { // posição que veio do outro jogador
      const x = e.ax - e.x;
      if (Math.abs(x) > 60) e.x = e.ax; else e.x += x * Math.min(1, dt * 12);
      if (Math.abs(e.ay - e.y) > 14 && !e.ar) { e.y = e.ay; e.vy = 0; }
      if (Math.abs(x) < 0.5) e.ax = null;
      est().acorda = 1;
    }
    if (!e.ar) return;
    if (e.vx) { const q = leva(e, e.vx * dt); if (Math.abs(q) < Math.abs(e.vx * dt) * 0.4) e.vx *= -0.25; }
    e.vy = Math.min(e.vy + GV * dt, 700);
    const y = e.y + e.vy * dt, b = chaoEm(e, e.x);
    if (e.vy >= 0 && y >= b) {
      e.y = b;
      if (e.vy > 150) { po(e); somDe(e); e.vy *= -0.24; } else e.vy = 0;
      e.vx *= Math.exp(-7 * dt);
      if (!e.vy && Math.abs(e.vx) < 8) { e.vx = 0; e.ar = 0; e.chute = null; e.fim = 1; }
    } else e.y = y;
    e.mexeu = S.t;
    // peça chutada derruba zumbi: só no aparelho de quem chutou, o dano segue pelo caminho normal
    if (e.chute && Math.abs(e.vx) > 90 && e.meu > S.t) for (const z of S.zs) if (z.state === "in" && Math.abs(z.x - e.x) < d.w / 2 + 8 && Math.abs(z.y - e.y) < 34) {
      const k = z.nid || (z.mzId = z.mzId || Math.random());
      if (e.chute[k]) continue;
      e.chute[k] = 1;
      const f = Math.sign(e.vx);
      hurtZ(z, 40 + 60 * d.m, false, "melee", f);
      if (z.state !== "dead" && !z.boss) { kickKnock(z, f); ONL.kickOut(z, f); }
      e.vx *= 0.7;
    }
  }
  /** O jogador anda contra a peça: ela vai junto, mais devagar quanto mais pesada. Encostada na parede ela não prende ninguém. */
  function empurra(p, dt) {
    if (!p || p.dead || p.down > 0 || !p.onGround || Math.abs(p.vx) < 15) return;
    const f = Math.sign(p.vx);
    for (const e of est().P) {
      if (!e.vivo || !e.d.emp || e.ar || Math.abs(e.y - p.y) > 5 || (e.x - p.x) * f <= 0) continue;
      const over = (p.x + f * 7 - (e.x - f * meia(e))) * f;
      if (over <= 0 || over > 14) continue;
      e.meu = S.t + 0.5;
      const q = Math.abs(leva(e, f * Math.min(over, 120 / (0.7 + e.d.m) * dt)));
      if (q < 0.02) continue;
      p.x -= f * (over - q);
      if (S.t - (e.po || 0) > 0.22) { e.po = S.t; po(e, 2); }
    }
  }
  function tique(dt) {
    const m = M(), E = est();
    if (!E.P.length) return;
    if (S.mode === "play") empurra(S.player, dt);
    for (const e of E.P) if (e.vivo) anda(e, dt);
    if (E.acorda) { E.acorda = 0; for (const e of E.P) if (e.vivo && !e.ar && !e.d.preso && chaoEm(e, e.x) > e.y + 1) { e.ar = 1; e.vy = 0; if (e.d.q) e.d.q = 0; } }
    // rede: quem mexeu conta; o anfitrião corrige o que ninguém está empurrando
    if (S.t - (E.env || 0) < 0.12 && S.t >= (E.env || 0)) return;
    E.env = S.t;
    const L = [], F = [];
    for (const e of E.P) {
      if (e.env) { manda(["d", e.n, Math.round(e.env)]); e.env = 0; }
      if (!e.vivo) continue;
      const meu = e.meu > S.t, dono = meu || !ONL.guest() && !(e.dele > S.t);
      const q = [e.n, Math.round(e.x), Math.round(e.y), Math.round(e.vx), Math.round(e.vy)];
      if (dono && e.mexeu > S.t - 0.3) { L.push(q); e.falta = 1; } else if (dono && e.falta) { e.falta = 0; F.push(q); }
    }
    if (L.length) manda(["s", L], 1);
    if (F.length) manda(["s", F]); // parou: a última posição vai garantida
  }
  /** Mensagem do outro jogador. */
  function rede(d) {
    const m = M();
    if (!Array.isArray(d) || !m.criador || S.mode === "menu") return;
    const E = est(), e = E.P[d[1]];
    if (d[0] === "c") { const c = (m.chaves || [])[d[1]]; if (c) vira(c, d[2] ? 1 : 0); }
    else if (d[0] === "d" && e) dano(e, clamp(+d[2] || 0, 0, 5000), 0);
    else if (d[0] === "q" && e) quebra(e, 0);
    else if (d[0] === "s" && Array.isArray(d[1])) for (const q of d[1]) {
      const x = E.P[q[0]];
      if (!x || !x.vivo || x.meu > S.t || ![1, 2, 3, 4].every((i) => isFinite(q[i]))) continue;
      x.dele = S.t + 0.6;
      x.ax = clamp(+q[1], 0, m.w); x.ay = +q[2];
      if (Math.abs(q[4]) > 5 || Math.abs(q[3]) > 5) { if (!x.ar) { x.ar = 1; x.y = x.ay; } x.vx = clamp(+q[3], -900, 900); x.vy = clamp(+q[4], -900, 900); }
    }
  }

  // ---------------------------------------------------------------- desenho no jogo
  function desenha(c) {
    const m = M();
    acende(m);
    const a0 = S.cam.x - 8, a1 = S.cam.x + VW + 8, E = est();
    for (const l of m.luzes || []) if (l.x1 > a0 && l.x0 < a1) desenhaLuz(c, l.o, l.X, S.t, E.off[l.sala], a0, a1, l.o.q ? MAPA.altura0(l) : 0);
    for (const l of m.bulbos || []) if (E.off[l.sala] && l.x > a0 && l.x < a1) { P.r(c, l.x - (l.t === "fluoro" ? 15 : 3), l.y - 4, l.t === "fluoro" ? 30 : 7, l.t === "fluoro" ? 3 : 7, "#3a3832"); }
    for (const q of m.chaves || []) if (q.x > a0 && q.x < a1) desenhaChave(c, q.t, q.x, q.y, ligada(m, q));
    for (const e of E.P) {
      if (!e.vivo || e.x + e.d.w < a0 || e.x - e.d.w > a1) continue;
      const d = e.d, tr = S.t - (e.treme || -9) < 0.14 ? (S.t * 60 | 0) % 2 * 2 - 1 : 0, x = Math.round(e.x - d.w / 2) + tr, y = Math.round(e.y + d.dy - (d.q > 1 && !e.mexeu ? MAPA.altura0(d) : 0));
      if (d.luz) { desenhaLuz(c, Object.assign({}, d.o, { x: 0, y: d.o.y + e.y - d.y }), e.x + tr, S.t, E.off[d.sala], a0, a1, d.q > 1 && !e.mexeu ? MAPA.altura0(d) : 0); continue; }
      if (d.o.vira) { c.save(); c.translate(x + d.w, y); c.scale(-1, 1); c.drawImage(d.f.c, 0, 0); c.restore(); } else c.drawImage(d.f.c, x, y);
      // rachado: riscos escuros quando já apanhou bastante
      if (d.que && e.hp < d.hp * 0.55) { const R = RNG(e.n * 31 + 5), n = e.hp < d.hp * 0.25 ? 5 : 3; for (let i = 0; i < n; i++) { let u = R() * d.w * 0.8 + d.w * 0.1, v = R() * d.f.h * 0.7 + d.f.h * 0.15; for (let k = 0; k < 6; k++) { P.r(c, x + (u | 0), y + (v | 0), 1, 2, "rgba(10,8,12,.8)"); u += R() * 4 - 2; v += 2; } } }
    }
  }

  // ---------------------------------------------------------------- clima, neblina e som
  const WX = { limpo: "clear", chuva: "rain", tempestade: "storm", areia: "sand" };
  /** Agenda do clima do mapa do criador: a mesma a partida toda. null = o jogo sorteia. */
  function plano(m) { const w = m && m.criador && WX[m.criador.clima]; return w ? [null].concat(Array(119).fill(w)) : null; }
  const NEV = {}, TOM = { dia: [216, 226, 232], tarde: [226, 176, 140], noite: [120, 118, 160] };
  function nuvem(per) {
    if (NEV[per]) return NEV[per];
    const W2 = 512, H = 150, [c, x] = mkCanvas(W2, H), R = RNG(911), cor = TOM[per] || TOM.noite;
    // bolas de borda dura em poucas transparências: névoa de pixel, não borrão
    for (const [a, n, r0, r1, y0] of [[0.16, 26, 26, 46, 70], [0.2, 26, 18, 34, 90], [0.24, 24, 12, 26, 108]]) {
      const [t, q] = mkCanvas(W2, H);
      q.fillStyle = "rgb(" + cor + ")";
      for (let i = 0; i < n; i++) { const u = R() * W2, v = y0 + R() * (H - y0), r = Math.round(r0 + R() * (r1 - r0)); for (const o of [-W2, 0, W2]) for (let d = -r; d <= r; d++) { const w = Math.floor(Math.sqrt(r * r - d * d) * 1.6); q.fillRect(Math.round(u + o - w), Math.round(v + d * 0.6), w * 2, 1); } }
      x.globalAlpha = a; x.drawImage(t, 0, 0);
    }
    return NEV[per] = c;
  }
  const nevDe = (m, s) => s.nev != null ? s.nev : m.criador.neblina || 0;
  function nevoa(c, camX) {
    const m = M();
    if (!m.criador) return;
    m.rooms.forEach((r, i) => {
      const n = nevDe(m, m.criador.salas[i] || {}), a = Math.max(0, r.x0 - 6 - camX), b = Math.min(VW, r.x1 + 6 - camX);
      if (!n || b <= a) return;
      const f = nuvem(S.period || "noite");
      c.save(); c.beginPath(); c.rect(a, 0, b - a, VH); c.clip();
      for (const [v, y, k, pl] of [[7, VH - 150, 1, 1], [-11, VH - 128, 0.8, 1.25]].slice(0, QUAL.tier >= 2 ? 1 : 2)) {
        c.globalAlpha = Math.min(1, [0, 0.55, 0.95, 1.2][n] * k);
        for (let x = -((((camX * pl + S.t * v) % 512) + 512) % 512); x < b; x += 512) if (x + 512 > a) c.drawImage(f, Math.round(x), y);
      }
      if (n > 1) { c.globalAlpha = n > 2 ? 0.3 : 0.13; c.fillStyle = "rgb(" + (TOM[S.period || "noite"] || TOM.noite) + ")"; c.fillRect(a, 0, b - a, VH); }
      c.restore();
    });
  }
  /** Som do cômodo: [ambiente do SOM ou "" para o de sempre ou "nada", som de longe que se repete ou ""]. */
  function som(r) {
    const s = M().criador && r && M().criador.salas[r.i], k = s && s.som || "";
    if (!k) return null;
    return k === "nada" ? ["nada", ""] : /^(interior|dia|noite|praia)$/.test(k) ? ["amb_" + k, ""] : ["", "longe_" + k];
  }

  return { ANIMS, ANIMS1, MECS, CHAVES, CLIMAS, NEVOAS, SONS, TIPOS, QUEM, ONDA, mecDe, temLuz, limpaPeca, limpaChave, limpaMapa, limpaComodo, limpaOndas, idPorta, ondas, an, forca, corDaVez, nivel, desenhaLuz, desenhaChave, est, ligada, chavePerto, info, desc, ponta, usa, movel, tiro, golpe, chute, explode, tique, rede, desenha, plano, nevoa, som, WX };
})();
