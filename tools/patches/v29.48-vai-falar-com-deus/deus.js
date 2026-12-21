/* ==== VAI FALAR COM DEUS v29.48 ==== super metralhadora giratória (aba ESPECIAIS da LOJA DA QUEBRADA).
   - A arma mais cara do jogo: custa a carteira cheia (cashMax(), hoje R$ 35.000). Só compra quem estiver com o
     dinheiro no máximo.
   - Sem recarga: 750 balas num pente só; atira até acabar. A munição se recompra na loja por R$ 8.000 fixos
     (não sobe a cada compra, para nunca passar do teto da carteira).
   - Segura o gatilho: o cano gira 2 s (acelerando) e só então começa a disparar (~28 tiros/s).
   - Esquenta a cada tiro: a ponta do cano vai ficando vermelha, o vermelho sobe até o cano inteiro e sai fumaça.
     Superaqueceu (cerca de 5 s seguidos): trava, solta vapor e só volta quando esfriar.
   - Sprite desenhado por código (pixel art 46x15, contorno #050403) num canvas que é redesenhado a cada quadro
     com o giro e o calor; sons do Stable Audio 3 em media/deus/: motor do cano em loop (o tom sobe e desce com
     o giro), disparo em loop contínuo (WebAudio, sem emenda), chiado de metal quente que cresce com o calor,
     motor parando (superaquecimento ou munição acabou) e vapor do superaquecimento. */
const DEUS = (() => {
  const ID = "deus";
  // ammo: recarga das 750 balas com preço fixo (a loja sobe 30% a cada recompra e passaria do teto da carteira)
  const CFG = { ammo: 8000, spinUp: 2, spinDown: 1.4, heatShot: 1 / 140, cool: 0.22, coolLock: 0.3, unlock: 0.2, loopVol: 0.85, motorVol: 0.3, heatVol: 0.4 };
  WEAP[ID] = { name: "VAI FALAR COM DEUS", slot: "pri", cat: "special", price: 35000, dmg: 62, rate: 0.035, mag: 750, res: 0, rel: 0.1,
    spread: 0.075, kind: "lmg", pellets: 1, pierce: 1, shake: 2 };

  // ---------- sprite ----------
  const W = 46, H = 15, BX0 = 25, BX1 = 43;  // corpo do cano
  const cv = document.createElement("canvas"), cv2 = document.createElement("canvas");
  cv.width = W; cv.height = H; cv2.width = W * 2; cv2.height = H * 2;
  const g1 = cv.getContext("2d"), g2 = cv2.getContext("2d");
  const set = new Set();
  function px(x, y, w, h, col) {
    g1.fillStyle = col; g1.fillRect(x, y, w, h);
    g2.fillStyle = col; g2.fillRect(x * 2, y * 2, w * 2, h * 2);
  }
  const mix = (a, b, t) => {
    const p = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const A = p(a), B = p(b);
    return "rgb(" + A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",") + ")";
  };
  function paint(phase, heat) {
    g1.clearRect(0, 0, W, H); g2.clearRect(0, 0, W * 2, H * 2);
    const O = "#050403", M = "#3a3f4a", ML = "#5d6478", MD = "#23262f", ST = "#9aa5b0", SL = "#c9d1dc", SD = "#2a2e36";
    // alça de cima
    px(8, 0, 11, 3, O); px(9, 1, 9, 1, ML); px(10, 1, 7, 1, ML);
    // empunhadura traseira (alça em D)
    px(0, 4, 5, 8, O); px(1, 5, 1, 6, MD); px(2, 5, 2, 1, M); px(2, 10, 2, 1, M);
    // corpo / motor
    px(4, 3, 18, 8, O); px(5, 4, 16, 6, M); px(5, 4, 16, 1, ML); px(5, 9, 16, 1, MD);
    px(7, 6, 1, 1, SL); px(12, 6, 1, 1, SL); px(17, 6, 1, 1, SL);
    // caixa de munição e cinta
    px(9, 10, 10, 5, O); px(10, 11, 8, 3, "#4a5a2a"); px(10, 11, 8, 1, "#6a7a3a"); px(13, 12, 2, 1, "#c9a227");
    // colar na frente do corpo
    px(21, 2, 4, 10, O); px(22, 3, 2, 8, SD); px(22, 3, 2, 1, ST);
    // feixe de canos (cilindro) com 3 tubos visíveis que "rolam" com o giro
    px(BX0, 3, BX1 - BX0 + 2, 8, O);
    const rows = [4, 5, 6, 7, 8, 9];
    const L = Math.round(heat * (BX1 - BX0 + 1));
    for (let x = BX0; x <= BX1; x++) {
      const hot = x >= BX1 + 1 - L;
      const k = hot ? (x - (BX1 + 1 - L)) / Math.max(1, L) : 0;  // 0 = começo do vermelho, 1 = ponta
      for (let i = 0; i < rows.length; i++) {
        const on = (i + phase) % 3 === 0;  // o brilho dos tubos "rola" conforme gira
        let col = on ? ST : i % 3 === 1 ? M : SD;
        if (hot) col = on ? mix("#8e1611", heat > 0.95 ? "#ffe08a" : "#ff5a1e", 0.35 + k * 0.65) : mix("#4a0c08", "#c0262a", 0.2 + k * 0.8);
        px(x, rows[i], 1, 1, col);
      }
    }
    // anéis de fixação com o parafuso que roda
    for (const rx of [31, 38]) {
      const hot = rx >= BX1 + 1 - L;
      px(rx, 3, 1, 8, hot ? (heat > 0.95 ? "#ff8a3c" : "#c0262a") : SL);
      px(rx, 4 + (phase * 2) % 6, 1, 1, O);
    }
    // boca
    px(BX1 + 1, 3, 2, 8, O); px(BX1 + 1, 4, 1, 6, heat > 0.8 ? "#ff5a1e" : SD);
    px(BX1 + 1, 5 + phase % 3, 1, 1, "#050403");
  }
  paint(0, 0);
  {
    const d = g1.getImageData(0, 0, W, H).data;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (d[(j * W + i) * 4 + 3] > 40) set.add(i + "," + j);
  }
  GUNS[ID] = { img: cv, hd: cv2, w: W, h: H, grip: [12, 10], fore: [28, 10], muz: [45, 6], set, name: WEAP[ID].name };

  // ---------- som: duas camadas em loop (motor e disparo) ----------
  // Cada arquivo tem o mesmo trecho de 2 s três vezes, emendado sem costura; o loop toca só a cópia do meio
  // (loopStart/loopEnd), assim o silêncio que o mp3 põe no começo e no fim nunca entra. Contexto de áudio próprio,
  // volume = Geral x Efeitos do mixer dos AJUSTES.
  //  - motor: toca enquanto o cano gira; o tom (playbackRate) e o volume seguem a velocidade do giro, então ele
  //    sobe nos 2 s de aceleração, fica por baixo dos tiros e desce quando solta o gatilho.
  //  - disparo: liga junto com o primeiro tiro e corta quando para de atirar.
  //  - calor: chiado de metal quente que cresce com o calor do cano (a partir de 25%) e some quando esfria.
  //  Superaquecer ou acabar a munição faz o motor desacelerar mesmo com o gatilho apertado, com o som de parada.
  const AU = { ac: null, layers: {} };
  function mixVol() {
    const m = (SAVE.d && SAVE.d.mix) || {};
    return ((m.g == null ? 100 : m.g) / 100) * ((m.e == null ? 100 : m.e) / 100);
  }
  function audioInit() {
    if (AU.ac || typeof AudioContext === "undefined" && typeof webkitAudioContext === "undefined") return;
    AU.ac = new (window.AudioContext || window.webkitAudioContext)();
    for (const k of ["motor", "tiro", "calor"]) {
      const g = AU.ac.createGain();
      g.gain.value = 0;
      if (k === "calor") {  // tira o excesso de agudo do chiado
        const f = AU.ac.createBiquadFilter();
        f.type = "lowpass";
        f.frequency.value = 6500;
        g.connect(f);
        f.connect(AU.ac.destination);
      } else g.connect(AU.ac.destination);
      const L = AU.layers[k] = { buf: null, src: null, gain: g };
      fetch("media/deus/sfx-deus-" + k + "-loop.mp3").then((r) => r.arrayBuffer())
        .then((ab) => AU.ac.decodeAudioData(ab, (b) => { L.buf = b; }, () => {})).catch(() => {});
    }
  }
  // liga/desliga uma camada e ajusta volume e tom (rate)
  function layer(k, on, vol, rate) {
    const L = AU.layers[k];
    if (!L || !L.buf) return;
    const ac = AU.ac, now = ac.currentTime;
    if (on) {
      if (ac.state === "suspended") ac.resume();
      if (!L.src) {
        const s = ac.createBufferSource(), d = L.buf.duration / 3;
        s.buffer = L.buf;
        s.loop = true;
        s.loopStart = d;
        s.loopEnd = 2 * d;
        s.connect(L.gain);
        s.start(now, d);
        L.src = s;
      }
      if (rate) L.src.playbackRate.setTargetAtTime(rate, now, 0.04);
      L.gain.gain.setTargetAtTime(vol * mixVol(), now, k === "tiro" ? 0.015 : 0.05);
    } else if (L.src) {
      const s = L.src;
      L.src = null;
      L.gain.gain.setTargetAtTime(0, now, 0.03);
      try { s.stop(now + 0.25); } catch (e) {}
    }
  }
  function sound() {
    if (!AU.ac) return;
    const play = S.mode === "play", k = R.spin / CFG.spinUp;  // 0 parado .. 1 rodando no máximo
    layer("motor", play && R.spin > 0.02, CFG.motorVol * Math.min(1, k * 1.6), 0.45 + 0.55 * k);
    layer("tiro", play && S.t - R.lastShot < 0.1, CFG.loopVol);
    const h = (R.heat - 0.25) / 0.75;
    layer("calor", play && h > 0, CFG.heatVol * Math.min(1, h));
  }
  // pausa, menu ou fim de partida: corta os loops mesmo sem passar pelo update da partida
  setInterval(() => { if (S.mode !== "play") { layer("motor", false); layer("tiro", false); layer("calor", false); } }, 120);

  // ---------- giro, tiro e calor ----------
  const R = { spin: 0, rot: 0, heat: 0, lock: false, held: -9, lastShot: -9, wasHeld: false, clickT: -9, smokeT: 0, ph: -1, hv: -1 };
  function reset() { R.spin = 0; R.rot = 0; R.heat = 0; R.lock = false; R.held = -9; R.lastShot = -9; R.wasHeld = false; R.empty = false; try { layer("motor", false); layer("tiro", false); layer("calor", false); } catch (e) {} }
  const mine = (p) => !!p && p === S.player && curW(p) && curW(p).id === ID;
  const pan = (x) => clamp((x - S.cam.x) / VW * 2 - 1, -1, 1);
  // chamado no começo de fire(): true = ainda não atira (girando ou travada)
  function gate(p) {
    R.held = S.t;
    audioInit();  // o primeiro toque no gatilho já prepara o áudio (o navegador exige um gesto)
    if (R.lock) {
      if (S.t - R.clickT > 0.7) { R.clickT = S.t; SFX.empty(); }
      return true;
    }
    return R.spin < CFG.spinUp;
  }
  // um tiro saiu
  function shot(p) {
    R.lastShot = S.t;
    R.heat = Math.min(1, R.heat + CFG.heatShot);
    if (R.heat >= 1 && !R.lock) {
      R.lock = true;
      UI.toast("SUPERAQUECEU! ESPERA ESFRIAR", "#ff5a1e");
      SFX.play("deus_vapor", { pan: pan(p.x), vol: 0.9, cat: "deus_v", max: 1 });
      SFX.play("deus_para", { pan: pan(p.x), vol: 0.8, cat: "deus_p", max: 1 });  // motor parando
    }
  }
  function update(dt) {
    const p = S.player;
    const held = mine(p) && !p.dead && S.t - R.held < 0.1;
    const firing = S.t - R.lastShot < 0.1;
    // giro
    // sem munição: o motor para mesmo com o gatilho apertado (com o som de parada uma vez)
    const empty = mine(p) && curW(p).mag <= 0;
    if (empty && held && !R.empty && R.spin > 1) SFX.play("deus_para", { pan: pan(p.x), vol: 0.8, cat: "deus_p", max: 1 });
    R.empty = empty && held;
    if (held && !R.lock && !empty) R.spin = Math.min(CFG.spinUp, R.spin + dt);
    else R.spin = Math.max(0, R.spin - dt * CFG.spinUp / CFG.spinDown);
    R.wasHeld = held && !R.lock;
    R.rot += dt * 26 * (R.spin / CFG.spinUp) * (R.spin / CFG.spinUp);
    // motor (tom segue o giro) e disparo contínuo
    sound();
    // calor
    if (!firing) R.heat = Math.max(0, R.heat - dt * (R.lock ? CFG.coolLock : CFG.cool));
    if (R.lock && R.heat <= CFG.unlock) { R.lock = false; UI.toast("VAI FALAR COM DEUS ESFRIOU", "#c9d1dc"); }
    // fumaça da ponta
    if (mine(p) && (R.heat > 0.55 || R.lock)) {
      R.smokeT -= dt;
      if (R.smokeT <= 0) {
        R.smokeT = R.lock ? 0.03 : 0.12 / R.heat;
        try {
          const gp = gunPoints(p);
          S.parts.push({ x: gp.muz[0] + rnd(-1, 1), y: gp.muz[1] + rnd(-1, 1), vx: rnd(-8, 8) + p.face * 6, vy: rnd(-40, -18), life: 0.9, max: 0.9, col: pick(["#9a9488", "#b8b2a6", "#d8d2c6"]), sz: R.lock ? 2 : 1, g: -25, smoke: 1 });
        } catch (e) {}
      }
    }
    // redesenha o sprite só quando muda o quadro do giro ou o calor
    const ph = Math.floor(R.rot) % 6, hv = Math.round(R.heat * 40);
    if (ph !== R.ph || hv !== R.hv) { R.ph = ph; R.hv = hv; paint(ph, R.heat); }
  }
  // ---------- loja: preço = carteira cheia ----------
  {
    const ss0 = shopState;
    shopState = function (it) {
      const st = ss0.apply(this, arguments);
      if (!it || it.id !== ID) return st;
      if (st.owned) { st.price = CFG.ammo; return st; }
      const max = cashMax(), p = S.player;
      st.price = max;
      if (!p || p.cash < max) { st.label = "S\u00D3 COM R$" + max; st.dis = true; }
      return st;
    };
  }
  return { reset, update, gate, shot, st: R, cfg: CFG, paint, audio: AU };
})();
