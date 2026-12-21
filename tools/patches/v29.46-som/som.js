/* ==== SOM v29.46: imersão sonora ====
   Banco de efeitos novo em media/sfx/ (gerado no ComfyUI, tratado por tools/som/processar.py; lista em tools/som/sons.json).
   - Passos do jogador por chão do cômodo (concreto, azulejo, madeira, terra, areia, metal, poça na chuva), pouso e roupa.
   - Passos de zumbi por tipo (arrasta, corre, pesado, cão, rasteja), com distância, lado e parede no meio (abafa).
   - Tiros, recarga, cápsula, impactos, corpo caindo, desmonte, explosões, mordida, barricada e dano por tipo de zumbi.
   - Perks: lata abrindo, gole e a assinatura de cada perk.
   - Espaço: eco de sala dentro de casa e de rua fora, troca suave; ambiente de fundo dia/noite/praia/interior e sons distantes.
   - Corpo: coração com pouca vida, zumbido no ouvido perto de explosão (abafa o resto) e música abaixa no estouro.
   Tudo cai no som antigo quando o arquivo ainda não carregou. As músicas não mudam. */
(function () {
  if (typeof SFX === "undefined") return;
  const O = {}; // métodos originais
  for (const k of ["shot", "reloadPart", "reload", "empty", "swap", "casing", "ric", "hit", "head", "zdie", "melee", "punch", "explode", "perk", "buy", "deny", "hurt", "glass", "nail"]) O[k] = SFX[k];
  const SOM = (window.SOM = {
    on: 0, idx: null, buf: {}, pend: {}, last: {}, vc: {}, log: [],
    // volume por categoria (multiplica o barramento de efeitos / vozes do jogo)
    VOL: { passo: 0.32, zpasso: 0.42, tiro: 0.9, rel: 0.6, cartucho: 0.32, imp: 0.75, expl: 1, perk: 0.7, ui: 0.5, zgolpe: 0.75, zvoz: 0.8, corpo: 0.55, amb: 0.55, longe: 0.4 },
    // eco: quanto de cada categoria vai para a sala/rua
    REV: { passo: 0.12, zpasso: 0.18, tiro: 0.55, rel: 0.05, cartucho: 0.12, imp: 0.2, expl: 0.6, perk: 0.04, ui: 0, zgolpe: 0.25, zvoz: 0.3, corpo: 0, amb: 0, longe: 0.25 }
  });
  const CAT = {}; // chave -> categoria
  const pre = (k, c) => { CAT[k] = c; };
  ["passo_concreto", "passo_azulejo", "passo_madeira", "passo_terra", "passo_areia", "passo_metal", "passo_agua", "pouso_duro", "pouso_terra", "roupa"].forEach((k) => pre(k, "passo"));
  ["zpasso_arrasta", "zpasso_corre", "zpasso_pesado", "zpasso_cao", "zpasso_rasteja"].forEach((k) => pre(k, "zpasso"));
  ["imp_carne", "imp_cabeca", "imp_parede", "imp_metal", "corpo_cai", "desmonta", "soco", "faca", "taco", "chute", "vidro"].forEach((k) => pre(k, "imp"));
  ["rel_magOut", "rel_magIn", "rel_rack", "rel_shell", "rel_pump", "rel_dry", "troca_arma", "pega_arma", "granada_pino", "granada_quica"].forEach((k) => pre(k, "rel"));
  ["expl_grande", "expl_pequena"].forEach((k) => pre(k, "expl"));
  ["compra", "nega"].forEach((k) => pre(k, "ui"));
  ["z_mordida", "z_garra", "z_barricada", "z_tabua"].forEach((k) => pre(k, "zgolpe"));
  ["coracao", "cansado", "zumbido", "dor"].forEach((k) => pre(k, "corpo"));
  pre("cartucho", "cartucho");
  const catOf = (k) => CAT[k] || (k.indexOf("tiro_") === 0 ? "tiro" : k.indexOf("perk_") === 0 ? "perk" : k.indexOf("zdano_") === 0 || k.indexOf("zvoz_") === 0 ? "zvoz" : k.indexOf("amb_") === 0 ? "amb" : k.indexOf("longe_") === 0 ? "longe" : "imp");
  // o que carrega logo ao entrar na partida (o resto carrega no primeiro uso)
  const LOGO = /^(passo_|pouso_|roupa|zpasso_|tiro_|rel_|cartucho|imp_|corpo_cai|desmonta|expl_|compra|nega|z_|coracao|zumbido|dor|cansado|perk_|pega_arma|troca_arma|soco|faca|taco|chute|zdano_)/;
  let ac = null, bus = null, rvRoom = null, rvStreet = null, rvRoomG = null, rvStreetG = null, rvIn = null, ambG = null, earLP = null, sfxIn = null, zIn = null;

  // ---------- carga ----------
  function mkIR(sec, decay, tone, early) {
    const n = Math.ceil(ac.sampleRate * sec), b = ac.createBuffer(2, n, ac.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < n; i++) {
        const t = i / n, w = Math.random() * 2 - 1;
        lp += (w - lp) * tone;
        d[i] = lp * Math.pow(1 - t, decay);
      }
      for (const [t, v] of early) { const i = Math.floor(t * ac.sampleRate) + ch * 37; if (i < n) d[i] += v * (ch ? 0.8 : 1); }
    }
    return b;
  }
  function start() {
    ac = SFX.ctx;
    bus = SFX.buses;
    if (!ac || !bus || !bus.fx) return;
    SOM.on = 1;
    try {
      // tudo do módulo passa por um passa-baixa de "ouvido" (zumbido de explosão abafa o mundo)
      earLP = ac.createBiquadFilter(); earLP.type = "lowpass"; earLP.frequency.value = 20000; earLP.Q.value = 0.5;
      sfxIn = ac.createGain(); sfxIn.connect(earLP); earLP.connect(bus.fx);
      zIn = ac.createGain(); const zLP = ac.createBiquadFilter(); zLP.type = "lowpass"; zLP.frequency.value = 20000; zIn.connect(zLP); zLP.connect(bus.z || bus.fx); SOM.zLP = zLP;
      rvIn = ac.createGain();
      rvRoom = ac.createConvolver(); rvRoom.buffer = mkIR(0.75, 3.2, 0.45, [[0.011, 0.5], [0.019, 0.35], [0.031, 0.25]]);
      rvStreet = ac.createConvolver(); rvStreet.buffer = mkIR(1.6, 4.5, 0.22, [[0.09, 0.45], [0.17, 0.3], [0.29, 0.18]]);
      rvRoomG = ac.createGain(); rvStreetG = ac.createGain(); rvRoomG.gain.value = 0; rvStreetG.gain.value = 0.5;
      rvIn.connect(rvRoom); rvIn.connect(rvStreet); rvRoom.connect(rvRoomG); rvStreet.connect(rvStreetG); rvRoomG.connect(earLP); rvStreetG.connect(earLP);
      ambG = ac.createGain(); ambG.gain.value = 0; ambG.connect(earLP);
    } catch (e) { SOM.on = 0; return; }
    fetch("media/sfx/index.json").then((r) => (r.ok ? r.json() : null)).then((j) => {
      SOM.idx = j || {};
      for (const k in SOM.idx) if (LOGO.test(k)) load(k);
      // vozes novas (torcedor, gari) entram no sistema de vozes do jogo, que já cuida de distância e limite
      for (const t of ["torcedor", "gari"]) {
        const ph = ["respirar", "ataque", "morte"], ok = ph.every((f) => SOM.idx["zvoz_" + t + "_" + f]);
        if (!ok || typeof ZSND === "undefined" || typeof ZV_SND === "undefined") continue;
        for (const f of ph) ZSND[t + "." + f] = Array.from({ length: SOM.idx["zvoz_" + t + "_" + f] }, (_, i) => "media/sfx/zvoz_" + t + "_" + f + "_" + i + ".mp3");
        ZV_SND[t] = t;
      }
    }).catch(() => { SOM.idx = {}; });
  }
  function load(k) {
    if (!SOM.idx || !SOM.idx[k] || SOM.buf[k] || SOM.pend[k]) return;
    SOM.pend[k] = 1;
    const L = [], n = SOM.idx[k];
    let left = n;
    for (let i = 0; i < n; i++) {
      fetch("media/sfx/" + k + "_" + i + ".mp3").then((r) => (r.ok ? r.arrayBuffer() : Promise.reject())).then((ab) => new Promise((ok, no) => {
        const p = ac.decodeAudioData(ab, ok, no);
        if (p && p.catch) p.catch(no);
      })).then((b) => { L.push(b); }).catch(() => {}).then(() => { if (--left === 0 && L.length) SOM.buf[k] = L; });
    }
  }
  SOM.load = load;
  SOM.has = (k) => !!SOM.buf[k];

  // ---------- tocar ----------
  // o = { pan, vol, rate, var, max, gap, rev, occ (0..1 abafado), z (vai no barramento de vozes), delay }
  function play(k, o) {
    o = o || {};
    if (!SOM.on) return false;
    const L = SOM.buf[k];
    if (!L) { load(k); return false; }
    const now = ac.currentTime, cat = o.cat || k, V = SOM.vc[cat] || (SOM.vc[cat] = []), max = o.max || 4;
    while (V.length && V[0].end < now) V.shift();
    if (o.gap && V.length && now - V[V.length - 1].t0 < o.gap) return true;
    if (V.length >= max) { const v = V.shift(); try { v.g.gain.setTargetAtTime(0, now, 0.015); v.s.stop(now + 0.08); } catch (e) {} }
    // não repete o mesmo arquivo duas vezes seguidas
    let i = (Math.random() * L.length) | 0;
    if (L.length > 1 && i === SOM.last[k]) i = (i + 1) % L.length;
    SOM.last[k] = i;
    const b = L[i], s = ac.createBufferSource(), g = ac.createGain(), C = catOf(k);
    s.buffer = b;
    s.playbackRate.value = (o.rate || 1) * (1 + (Math.random() * 2 - 1) * (o.var != null ? o.var : 0.05));
    g.gain.value = (o.vol != null ? o.vol : 1) * (SOM.VOL[C] != null ? SOM.VOL[C] : 0.7);
    let n = s;
    if (o.occ > 0) { const f = ac.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 6000 * Math.pow(0.12, o.occ); n.connect(f); n = f; }
    n.connect(g);
    let out = g;
    if (ac.createStereoPanner && o.pan != null && isFinite(o.pan)) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, o.pan)); g.connect(p); out = p; }
    out.connect(o.z ? zIn : sfxIn);
    const rv = (o.rev != null ? o.rev : SOM.REV[C] || 0) * (o.vol != null ? Math.min(1, o.vol) : 1);
    if (rv > 0.01) { const sg = ac.createGain(); sg.gain.value = rv; out.connect(sg); sg.connect(rvIn); }
    const t0 = now + (o.delay || 0);
    s.start(t0);
    V.push({ s, g, t0, end: t0 + b.duration / s.playbackRate.value });
    SOM.log.push(k); if (SOM.log.length > 60) SOM.log.shift();
    return true;
  }
  SOM.play = play;

  // ---------- trocas dos sons antigos (com o antigo de reserva) ----------
  const live = () => typeof S !== "undefined" && (S.mode === "play" || S.mode === "pause");
  SFX.shot = function (id, pan) {
    const k = "tiro_" + (SFX.prof ? SFX.prof(id) : "pistol9"), W = (typeof WEAP !== "undefined" && WEAP[id]) || {}, fast = (W.rate || 1) < 0.12;
    if (play(k, { pan, cat: "tiro", max: fast ? 6 : 4, vol: fast ? 0.8 : 1, var: 0.04 })) return;
    O.shot.call(SFX, id, pan);
  };
  const REL = { magOut: "rel_magOut", magIn: "rel_magIn", rack: "rel_rack", shell: "rel_shell", pump: "rel_pump" };
  SFX.reloadPart = function (part, pan) { if (!play(REL[part] || "rel_" + part, { pan, cat: "rel", max: 3 })) O.reloadPart.call(SFX, part, pan); };
  SFX.reload = function () { if (!play("rel_magOut", { cat: "rel", max: 3 })) O.reload.call(SFX); };
  SFX.empty = function () { if (!play("rel_dry", { cat: "dry", max: 1, gap: 0.12 })) O.empty.call(SFX); };
  SFX.swap = function () { if (!live() || !play("troca_arma", { cat: "ui", max: 1, gap: 0.08, vol: 0.8 })) O.swap.call(SFX); };
  SFX.casing = function (pan) { if (!play("cartucho", { pan, cat: "casing", max: 3, gap: 0.06, var: 0.12 })) O.casing.call(SFX, pan); };
  SFX.ric = function (pan) { if (!play(Math.random() < 0.6 ? "imp_parede" : "imp_metal", { pan, cat: "ric", max: 2, gap: 0.15, vol: 0.6 })) O.ric.call(SFX, pan); };
  SFX.hit = function (pan) { if (!play("imp_carne", { pan, cat: "hit", max: 3, gap: 0.03, var: 0.1 })) O.hit.call(SFX, pan); };
  SFX.head = function (pan) {
    if (!play("imp_cabeca", { pan, cat: "head", max: 2, vol: 1 })) return O.head.call(SFX, pan);
    play("corpo_cai", { pan, cat: "fall", max: 3, delay: 0.35 + Math.random() * 0.2, vol: 0.8 });
  };
  SFX.zdie = function (pan) {
    if (!play("corpo_cai", { pan, cat: "fall", max: 3, delay: 0.25 + Math.random() * 0.2 })) return O.zdie.call(SFX, pan);
    play("imp_carne", { pan, cat: "hit", max: 3, vol: 0.8 });
  };
  SFX.melee = function (kind, pan) { if (!play(kind === "blade" ? "faca" : "taco", { pan, cat: "mel", max: 3 })) O.melee.call(SFX, kind, pan); };
  SFX.punch = function (pan) { if (!play(Math.random() < 0.5 ? "chute" : "soco", { pan, cat: "mel", max: 3 })) O.punch.call(SFX, pan); };
  SFX.glass = function (pan) { if (!play("vidro", { pan, cat: "glass", max: 2, gap: 0.1 })) O.glass.call(SFX, pan); };
  SFX.explode = function (pan, small) {
    if (!play(small ? "expl_pequena" : "expl_grande", { pan, cat: "boom", max: 3, var: 0.06 })) O.explode.call(SFX, pan, small);
    // perto do jogador: zumbido no ouvido e o mundo abafa um pouco; a música abaixa no estouro
    const near = pan == null ? 1 : 1 - Math.min(1, Math.abs(pan));
    if (SFX.duck) SFX.duck(small ? 0.7 : 0.45, small ? 1.2 : 2.4);
    if (!small && near > 0.6) ear(near);
  };
  SFX.buy = function () { if (!play("compra", { cat: "ui", max: 2, gap: 0.1 })) O.buy.call(SFX); };
  SFX.deny = function () { if (!play("nega", { cat: "deny", max: 1, gap: 0.15 })) O.deny.call(SFX); };
  SFX.hurt = function () {
    if (!play("z_mordida", { cat: "hurt", max: 2, gap: 0.1 })) return O.hurt.call(SFX);
    play("dor", { cat: "hurt2", max: 1, vol: 0.7 });
  };
  SFX.nail = function () { if (!play("z_tabua", { cat: "nail", max: 1, vol: 0.45, rate: 1.25 })) O.nail.call(SFX); else O.nail.call(SFX); };
  // zumbi arrancando tábua da barricada
  SFX.tabua = function (pan) { if (!play("z_tabua", { pan, cat: "tabua", max: 2, gap: 0.1 })) SFX.plank(pan); play("z_barricada", { pan, cat: "bar", max: 2, vol: 0.8, delay: 0.05 }); };
  // perks: lata, gole e a assinatura do perk; "arma" = pegou arma do chão
  SFX.perk = function (id) {
    if (id === "arma") { if (!play("pega_arma", { cat: "pick", max: 1 })) O.perk.call(SFX); return; }
    if (!id || !play("perk_abre", { cat: "perk", max: 1 })) return O.perk.call(SFX);
    play("perk_gole", { cat: "perk2", max: 1, delay: 0.45 });
    if (!play("perk_" + id, { cat: "perk3", max: 1, delay: 1.25 })) O.perk.call(SFX);
  };
  SFX.zdano = function (kind, pan, near) { return play("zdano_" + kind, { pan, cat: "zdano", max: 3, gap: 0.12, z: 1, vol: 0.15 + 0.85 * near }); };

  // ---------- ouvido (explosão perto) ----------
  let earT = 0;
  function ear(k) {
    if (!SOM.on) return;
    const now = ac.currentTime;
    earT = now + 2.2 * k;
    try {
      earLP.frequency.cancelScheduledValues(now);
      earLP.frequency.setValueAtTime(900, now + 0.05);
      earLP.frequency.setTargetAtTime(20000, now + 0.6, 0.9);
    } catch (e) {}
    play("zumbido", { cat: "ear", max: 1, vol: 0.35 * k, rev: 0 });
  }

  // ---------- chão ----------
  // tema do cômodo -> chão (o que não está aqui: dentro = azulejo, fora = concreto)
  const CHAO = {
    sala: "madeira", lounge: "madeira", casafundos: "madeira", sede: "madeira", casalaje: "madeira", cr_capela: "madeira", lp_sobrado: "madeira", igreja: "madeira",
    quintal: "terra", quintal2: "terra", barraca: "terra", campinho: "terra", cr_trilha: "terra", beco: "terra",
    cp_volei: "areia", cp_praia: "areia",
    oficina: "concreto", estoque: "concreto", deposito: "concreto", box: "concreto", baile: "concreto",
    adega: "azulejo", mercado: "azulejo", barbearia: "azulejo", lan: "azulejo", lanchonete: "azulejo", recepcao: "azulejo", vestiario: "azulejo", bardatia: "azulejo", cr_estacao: "azulejo", cp_hotel: "azulejo", lp_boteco: "azulejo", lp_escadaria: "azulejo"
  };
  function room(x) {
    try { const m = M(); return m.rooms.find((r) => x >= r.x0 && x < r.x1) || null; } catch (e) { return null; }
  }
  function chao(ent) {
    const r = room(ent.x), out = !r || (r.T && r.T.out);
    if (ent.plat && !ent.plat.st && !(ent.plat.ow === 0)) { if (ent.plat.metal || ent.plat.k === "andaime") return "metal"; }
    let c = (r && CHAO[r.t]) || (out ? "concreto" : "azulejo");
    // chuva molha o chão de fora (e o lava-rápido é sempre molhado)
    const wx = typeof FXV !== "undefined" && FXV.st ? FXV.st : null;
    if ((out && wx && (wx.wx === "rain" || wx.wx === "storm") && wx.k > 0.35 && c !== "areia") || (r && (r.t === "rualava" || r.t === "patio")) && Math.random() < 0.6) c = "agua";
    return c;
  }
  SOM.chao = chao;

  // ---------- passos ----------
  const PS = { d: 0, air: 0, vy: 0, rT: 0 };
  function stepPlayer(dt) {
    const p = S.player;
    if (!p || p.dead || p.down > 0 || p.out) return;
    const vx = Math.abs(p.vx || 0);
    if (p.onGround) {
      if (PS.air && PS.vy > 200) {
        const c = chao(p);
        play(c === "terra" || c === "areia" ? "pouso_terra" : "pouso_duro", { cat: "pouso", max: 1, vol: Math.min(1, PS.vy / 420) });
        play("passo_" + c, { cat: "passo", max: 3, vol: 0.6, delay: 0.05 });
      }
      PS.air = 0;
      if (vx > 18 && !(p.dodgeT > 0)) {
        const run = !!p.running, stride = run ? 46 : 34;
        PS.d += vx * dt;
        if (PS.d >= stride) {
          PS.d = 0;
          const c = chao(p);
          play("passo_" + c, { cat: "passo", max: 3, vol: run ? 1 : 0.7, var: 0.07, pan: 0 });
          if (run && Math.random() < 0.35) play("roupa", { cat: "roupa", max: 1, vol: 0.5, var: 0.1 });
        }
      } else PS.d = 26;
    } else { PS.air = 1; PS.vy = p.vy || 0; }
  }
  function zKind(z) {
    if (z.ab === "dog") return "cao";
    if (z.ab === "crawl" || (typeof zSnd === "function" && zSnd(z) === "rastejante")) return "rasteja";
    if (z.ab === "brute" || z.boss || z.sc > 1.25 || (typeof zBig === "function" && zBig(z))) return "pesado";
    if (z.run) return "corre";
    return "arrasta";
  }
  const ZSTRIDE = { cao: 30, rasteja: 40, pesado: 60, corre: 44, arrasta: 34 };
  function stepZombies(dt) {
    const p = S.player, cx = S.cam.x + VW / 2;
    if (!p) return;
    const pr = room(p.x);
    let n = 0;
    for (const z of S.zs) {
      if (z.state === "dead" || z.dead) { z._sx = null; continue; }
      if (z._sx == null) { z._sx = z.x; z._sd = Math.random() * 20; continue; }
      const dx = Math.abs(z.x - z._sx);
      z._sx = z.x;
      if (!z.onGround || dx > 40) continue;
      const dist = Math.abs(z.x - p.x);
      if (dist > VW * 0.9) continue;
      const k = zKind(z);
      z._sd += dx;
      if (z._sd < ZSTRIDE[k]) continue;
      z._sd = 0;
      if (++n > 6) continue;
      const near = Math.max(0, 1 - dist / (VW * 0.9)), zr = room(z.x);
      let occ = 0;
      if (zr !== pr) { occ = 0.45; try { if (typeof wallBetween === "function" && wallBetween(z.x, p.x, z.y, z.thruDoors)) occ = 0.8; } catch (e) {} }
      const big = k === "pesado";
      play("zpasso_" + k, { cat: "zpasso", max: big ? 3 : 5, gap: big ? 0 : 0.04, pan: (z.x - cx) / VW * 2, vol: (big ? 0.3 : 0.12) + (big ? 0.7 : 0.88) * near * near, occ, var: 0.08 });
      if (big && near > 0.55 && S.cam) S.cam.shake = Math.max(S.cam.shake || 0, 1.2 * near);
    }
  }

  // ---------- espaço, ambiente, corpo ----------
  const AMB = { k: null, src: null, g: null, t: 0, longe: 0 };
  function ambKey() {
    const p = S.player, r = p && room(p.x), out = !r || (r.T && r.T.out);
    if (!out) return "amb_interior";
    try { if (M().id === "copa" && r && /cp_(orla|praia|volei|calcadao)/.test(r.t)) return "amb_praia"; } catch (e) {}
    return S.period === "noite" ? "amb_noite" : "amb_dia";
  }
  function ambSet(k) {
    if (AMB.k === k) return;
    const L = SOM.buf[k];
    if (!L) { load(k); return; }
    const now = ac.currentTime;
    if (AMB.src) { const o = AMB; try { o.g.gain.setTargetAtTime(0, now, 0.8); o.src.stop(now + 4); } catch (e) {} }
    const s = ac.createBufferSource(), g = ac.createGain();
    s.buffer = L[0]; s.loop = true; g.gain.value = 0; g.gain.setTargetAtTime(1, now, 1.2);
    s.connect(g); g.connect(ambG);
    s.start(now, Math.random() * L[0].duration);
    AMB.k = k; AMB.src = s; AMB.g = g;
  }
  function ambStop() {
    if (!AMB.src) return;
    try { AMB.g.gain.setTargetAtTime(0, ac.currentTime, 0.4); AMB.src.stop(ac.currentTime + 2); } catch (e) {}
    AMB.src = null; AMB.k = null;
  }
  let inT = 0, hb = 0, br = 0;
  function tick(dt) {
    if (!SOM.on || !SOM.idx) return;
    const now = ac.currentTime, mx = (SFX.mix || {});
    const playing = typeof S !== "undefined" && S.mode === "play" && S.player;
    // ambiente segue o volume "ambiente" do jogo
    try { ambG.gain.setTargetAtTime(playing ? SOM.VOL.amb * (mx.a != null ? mx.a : 0.8) : 0, now, 0.5); } catch (e) {}
    if (!playing) { if (typeof S === "undefined" || S.mode !== "pause") ambStop(); return; }
    const p = S.player;
    // sala ou rua: o eco cruza em ~0,4 s
    const r = room(p.x), inside = !!(r && r.T && !r.T.out);
    inT += ((inside ? 1 : 0) - inT) * Math.min(1, dt * 3);
    try { rvRoomG.gain.setTargetAtTime(0.55 * inT, now, 0.1); rvStreetG.gain.setTargetAtTime(0.42 * (1 - inT), now, 0.1); } catch (e) {}
    ambSet(ambKey());
    // som distante de vez em quando (só fora de casa)
    AMB.longe -= dt;
    if (AMB.longe <= 0) {
      AMB.longe = 14 + Math.random() * 22;
      if (!inside) {
        const L = S.period === "noite" ? ["longe_cao", "longe_sirene", "longe_fogos", "longe_heli", "longe_moto"] : ["longe_moto", "longe_cao", "longe_heli"];
        play(L[(Math.random() * L.length) | 0], { cat: "longe", max: 1, pan: Math.random() * 1.6 - 0.8, vol: 0.6 + Math.random() * 0.4 });
      }
    }
    stepPlayer(dt);
    stepZombies(dt);
    // coração com pouca vida (abaixo de 30%) e respiração cansada sem fôlego
    const mh = p.maxHp || p.hpMax || 150, low = p.hp > 0 && p.hp / mh < 0.3;
    hb -= dt;
    if (low && hb <= 0) { hb = 0.75 + (p.hp / mh) * 1.5; play("coracao", { cat: "hb", max: 1, vol: 0.9, var: 0 }); }
    br -= dt;
    if (p.exh && br <= 0) { br = 2.6; play("cansado", { cat: "br", max: 1, vol: 0.55 }); }
    // vozes de zumbi abafam um pouco dentro de casa quando o zumbi está do outro lado da parede: feito por passo; aqui só o ouvido
  }
  SOM.tick = tick;

  // laço próprio (leve): só trabalha durante a partida
  let lt = 0;
  function loop(t) {
    requestAnimationFrame(loop);
    if (!SOM.on) { if (SFX.ctx) start(); lt = t; return; }
    const dt = Math.min(0.05, Math.max(0, (t - lt) / 1000));
    lt = t;
    try { tick(dt); } catch (e) { SOM.err = String(e && e.message || e); }
  }
  requestAnimationFrame(loop);
})();
