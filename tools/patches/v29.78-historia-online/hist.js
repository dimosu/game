// =====================================================================
//  v29.72 MODO HISTÓRIA (HIST): CAMPANHA e INFINITO
//  CAMPANHA: cada mapa é um capítulo com três fases do rádio (estrutura do dono, 23/12):
//   1) depois do 1º chefe (onda 7) a pausa não tem tempo: uma seta leva até a ANTENA; pegar inicia a onda 8
//   2) o 2º chefe (onda 14) solta a CHAVE do gerador; ligar o gerador abre a RODADA EXTRA em que os zumbis
//      atacam o gerador (ele carrega a bateria do rádio). Gerador destruído = capítulo perdido, recomeça do zero
//   3) na onda 15 o TÉCNICO apagado foge com a PLACA DE MEMÓRIA; pegar a placa e instalar no RÁDIO vence o capítulo
//      (no capítulo 1, a instalação abre a cena da transmissão do Instituto Butantan)
//  INFINITO: o jogo de sempre, sem o limite da onda 20, com dificuldade escolhida antes da partida e que sobe com as ondas.
//  Só vale fora do online (no online a partida segue como antes). Mapas do infinito: só os vencidos na campanha.
//  Desenhos das peças são provisórios (pixel feito aqui), até chegarem os assets do dono.
// =====================================================================
// ---------- som do radinho (walkie-talkie): chiado sintonizando, voz no rádio, câmbio. Tudo sintetizado, no volume de efeitos ----------
var RADIO = (() => {
  let ruido = null, chiado = null;
  const ctx = () => { try { const c = SFX.ctx; return c && c.state !== "closed" ? c : null; } catch (e) { return null; } };
  const saida = () => { try { return SFX.buses.fx; } catch (e) { return null; } };
  function buf(c) {
    if (ruido && ruido.sampleRate === c.sampleRate) return ruido;
    const n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    return (ruido = b);
  }
  // ruído passando por um filtro; f0 -> f1 em dur segundos
  function chia(c, t, dur, f0, f1, q, vol, tipo) {
    const o = saida(); if (!o) return;
    const s = c.createBufferSource(); s.buffer = buf(c); s.loop = true; s.loopStart = Math.random();
    const f = c.createBiquadFilter(); f.type = tipo || "bandpass"; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.setValueAtTime(vol, t + dur * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(o); s.start(t); s.stop(t + dur + 0.05);
  }
  function bip(c, t, fq, dur, vol, tipo) {
    const o = saida(); if (!o) return;
    const s = c.createOscillator(); s.type = tipo || "square"; s.frequency.setValueAtTime(fq, t);
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.005); g.gain.setValueAtTime(vol, t + dur - 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(g); g.connect(o); s.start(t); s.stop(t + dur + 0.02);
  }
  /** começo da fala: aperta o botão (clique), procura o canal (chiado com assobio que varia) e abre o som */
  function sintoniza(longe) {
    const c = ctx(); if (!c) return;
    para();
    const t = c.currentTime + 0.01;
    bip(c, t, 2600, 0.025, 0.05);
    chia(c, t + 0.02, 0.48, 3200, 700, 1.4, longe ? 0.2 : 0.14);
    chia(c, t + 0.1, 0.32, 900, 2400, 6, 0.08);
    // assobio de sintonia (sobe e desce)
    const o = saida();
    if (o) {
      const s = c.createOscillator(); s.type = "sine";
      s.frequency.setValueAtTime(1900, t + 0.05); s.frequency.exponentialRampToValueAtTime(520, t + 0.28); s.frequency.exponentialRampToValueAtTime(1100, t + 0.42);
      const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.035, t + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.46);
      s.connect(g); g.connect(o); s.start(t); s.stop(t + 0.5);
    }
    // chiado de fundo enquanto a pessoa fala (mais forte quando vem de longe)
    if (o) {
      const s = c.createBufferSource(); s.buffer = buf(c); s.loop = true;
      const f = c.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 2200; f.Q.value = 0.7;
      const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(longe ? 0.045 : 0.028, t + 0.5);
      s.connect(f); f.connect(g); g.connect(o); s.start(t);
      chiado = { s, g };
    }
  }
  /** cada letra que aparece: um pedacinho de "voz" abafada de rádio (só nas vogais, pra soar como fala) */
  let ultima = 0;
  function voz(ch) {
    const c = ctx(); if (!c || !ch || !/[aeiouáéíóúãõâêôà]/i.test(ch)) return;
    const t = c.currentTime;
    if (t - ultima < 0.055) return;
    ultima = t;
    const o = saida(); if (!o) return;
    const s = c.createOscillator(); s.type = "sawtooth"; s.frequency.setValueAtTime(130 + Math.random() * 70, t);
    const f = c.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 900 + Math.random() * 700; f.Q.value = 2.2;
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.03, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    s.connect(f); f.connect(g); g.connect(o); s.start(t); s.stop(t + 0.09);
  }
  /** fim da fala: "câmbio" (bipe duplo) e o rabo do chiado */
  function cala() {
    const c = ctx(); if (!c) return;
    const t = c.currentTime + 0.05;
    bip(c, t, 1400, 0.06, 0.035, "sine"); bip(c, t + 0.08, 1000, 0.07, 0.035, "sine");
    chia(c, t + 0.15, 0.18, 2800, 1800, 1, 0.1);
    if (chiado) { try { chiado.g.gain.setTargetAtTime(0.0001, t + 0.15, 0.05); chiado.s.stop(t + 0.5); } catch (e) {} chiado = null; }
  }
  function para() {
    if (!chiado) return;
    try { const c = ctx(); chiado.g.gain.setTargetAtTime(0.0001, c.currentTime, 0.03); chiado.s.stop(c.currentTime + 0.2); } catch (e) {}
    chiado = null;
  }
  return { sintoniza, voz, cala, para };
})();

var HIST = (() => {
  // ---------- capítulos ----------
  const CAP = {
    adega: { n: 1, t: "A NOITE QUE A LAJE ACORDOU", sin: "Dois anos depois do Apagão. A adega do Marcos guarda o estoque da favela da Laje, e no fundo dela um rádio que ele monta escondido. Hoje a horda invade. Segura a adega e faz esse rádio falar." },
    lava: { n: 2, t: "MOTOR E CORAGEM", sin: "Pra chegar na Lapa precisa de um carro, e o único que anda é o do Juninho. A oficina virou trincheira." },
    quadra: { n: 3, t: "O ÚLTIMO JOGO", sin: "O placar ainda marca 2 x 2, a final do dia do Apagão. A torcida nunca foi embora. A Luana está presa na cabine." },
    laje: { n: 4, t: "O PAREDÃO", sin: "A transmissão chamou a horda pra dentro da Laje. O Marcos volta pra casa pra segurar os 37." },
    cristo: { n: 5, t: "ONDE A CIDADE REZAVA", sin: "Do alto do Corcovado dá pra achar o sinal do helicóptero que caiu com a amostra. O Capitão Caveira chegou primeiro." },
    copa: { n: 6, t: "O QUE A MARÉ DEVOLVE", sin: "Os destroços do helicóptero estão na areia. A maleta não. Alguém andou ferido até a Lapa." },
    lapa: { n: 7, t: "O MENSAGEIRO", sin: "O bonde parou lotado em cima dos Arcos. No fim da escadaria, alguém espera com a maleta no colo." }
  };
  // falas do capítulo 1 (as outras quebradas usam as genéricas até ganharem roteiro)
  const FALA = {
    adega: {
      1: [["DUDA", "Marcos! O vigia da laje sumiu e tem barulho na rua. Segura a adega que eu seguro o posto!"]],
      3: [["MARCOS", "Se esse rádio funcionar, a gente descobre se sobrou alguém lá fora."]],
      5: [["DUDA", "O povo tá perguntando se vale a pena gastar bala por um rádio. Eu falei que vale."]],
      7: [["DUDA", "Marcos... aquilo não é um apagado qualquer. É o Capitão Caveira."]],
      antena: [["MARCOS", "A antena do rádio voou pra laje do quintal na invasão. Sem ela não pega nada."]],
      antenaOk: [["MARCOS", "Antena na mão. Agora aguenta, que eles vêm com tudo."]],
      10: [["DUDA", "Trinta e sete. Contei de novo. Ninguém da Laje caiu hoje."]],
      14: [["MARCOS", "O Observador... ele fica só olhando. Parece que sabe o que a gente tá fazendo."]],
      chave: [["MARCOS", "Ele tava com a chave do gerador do baile! Com ela eu carrego a bateria do rádio."]],
      gerador: [["DUDA", "O barulho do gerador vai chamar todos eles! Não deixa ele parar, Marcos!"]],
      bateria: [["MARCOS", "Bateria carregada. Falta só a placa de memória."]],
      15: [["DUDA", "Marcos, o Seu Jorge, técnico da rádio comunitária... ele apagou, mas tá com a placa no bolso! Ele tá fugindo!"]],
      placa: [["MARCOS", "A placa! Agora é levar pro rádio, no bar."]]
    },
    geral: {
      1: [["MARCOS", "Mais uma quebrada no caminho até a Lapa. Fica esperto."]],
      antena: [["MARCOS", "Preciso de uma antena pra manter o sinal. A seta mostra onde está."]],
      antenaOk: [["MARCOS", "Antena na mão. Bora."]],
      chave: [["MARCOS", "A chave do gerador! Liga ele pra carregar a bateria do rádio."]],
      gerador: [["DUDA", "O gerador chama a horda. Protege ele!"]],
      bateria: [["MARCOS", "Bateria carregada. Agora a placa de memória."]],
      15: [["DUDA", "Tem um técnico apagado fugindo com uma placa! Pega ele!"]],
      placa: [["MARCOS", "Placa na mão. Pro rádio!"]]
    }
  };
  const OBJ = {
    antena: "PEGUE A ANTENA DO RÁDIO",
    entregaA: "LEVE A ANTENA ATÉ O RÁDIO",
    bateria: "PEGUE A BATERIA NO GERADOR",
    entregaB: "LEVE A BATERIA ATÉ O RÁDIO",
    chave: "PEGUE A CHAVE DO GERADOR",
    gerador: "LIGUE O GERADOR",
    defesa: "DEFENDA O GERADOR",
    tecnico: "PEGUE A PLACA COM O TÉCNICO",
    placa: "PEGUE A PLACA DE MEMÓRIA",
    instalar: "INSTALE A PLACA NO RÁDIO"
  };
  const DIF = {
    facil: { n: "FÁCIL", hp: 0.75, count: 0.8, atk: 0.75, d: "Horda menor e mais fraca." },
    normal: { n: "NORMAL", hp: 1, count: 1, atk: 1, d: "Vida e horda de sempre." },
    dificil: { n: "DIFÍCIL", hp: 1.3, count: 1.2, atk: 1.15, d: "Zumbis +30% de vida e horda +20%." },
    pesadelo: { n: "PESADELO", hp: 1.7, count: 1.4, atk: 1.3, d: "Zumbis +70% de vida, horda +40%, batem mais forte." }
  };
  // sobe sozinha depois da onda 20: +4% de vida por onda além dela
  const RAMPA = 0.04;
  const INST_T = 2.6, GEN_HP = 1600;

  let modoRun = null, finalBak = null, h = null;
  const sel = { modo: null, dif: null };
  const D = () => SAVE.d.hist || (SAVE.d.hist = { cap: {}, modo: {}, dif: "normal" });
  const off = () => !!(S.attract || S.lab);
  // ---------- online: o anfitrião manda; os convidados mostram o que ele manda ----------
  const net = () => typeof ONL !== "undefined" && ONL.live();
  const conv = () => net() && ONL.guest();
  const anf = () => net() && ONL.host();
  const limpa = (t) => String(t == null ? "" : t).replace(/[<>&"]/g, "").slice(0, 200);
  let netRun = null; // escolha do anfitrião que veio no "go": { modo, dif }
  const salaSel = { map: null, modo: null, dif: null, envT: 0, env: "" }; // escolha do anfitrião na sala
  let salaRec = null; // o que o convidado recebeu do anfitrião na sala
  function manda(d, solta) { try { ONL.hiSend(d, solta); } catch (e) {} }
  function aviso(t, c) { UI.toast(t, c); if (anf()) manda(["t", t, c]); }

  /** mapa liberado no INFINITO: vencido na campanha (ou aberto pelas regras antigas) */
  function infOk(m) {
    if (!m) return false;
    const d = SAVE.d;
    return !!(DEV.on || mapWon(m.id) || d.legacy && d.legacy[m.id]);
  }
  function modoDe(m) {
    const q = D().modo[m.id];
    if (q === "inf" && infOk(m)) return "inf";
    if (q === "camp") return "camp";
    return infOk(m) && D().cap[m.id] ? "inf" : "camp";
  }
  const modo = () => modoRun;
  const camp = () => modoRun === "camp" && !!h;
  function dif(k) {
    if (!modoRun) return 1;
    const q = DIF[net() && netRun ? netRun.dif : D().dif] || DIF.normal, v = q[k] || 1;
    if (k === "hp" && modoRun === "inf" && S.round > 20) return v * (1 + RAMPA * (S.round - 20));
    return v;
  }

  // ---------- lugares do capítulo no mapa ----------
  function sala(m, nome) {
    const r = (m.rooms || []).find((q) => q.T && q.T.name === nome);
    return r || null;
  }
  /** onde o dono pôs RÁDIO, ANTENA e GERADOR no criador de mapas (aba HISTÓRIA). Só vale o que estiver no mapa. */
  function marcados(m) {
    const o = {}, J = m.criador, R = m.rooms || [];
    if (!J || !Array.isArray(J.salas)) return o;
    J.salas.forEach((s, i) => {
      const r = R[i];
      if (!r || !s || !Array.isArray(s.itens)) return;
      for (const q of s.itens) {
        const k = q && q.k === "obj" && MARCA[q.t];
        if (k && !o[k]) o[k] = { x: Math.round(r.x0 + q.x), y: Math.round(q.y) };
      }
    });
    return o;
  }
  function lugares(m) {
    return Object.assign(lugaresBase(m), marcados(m));
  }
  function lugaresBase(m) {
    const R = m.rooms || [], r0 = R[0] || { x0: 0, x1: m.w }, rN = R[Math.min(R.length - 1, 1)] || r0, rG = R[Math.min(R.length - 1, 2)] || rN;
    if (m.id === "adega" && m.criador) {
      const bar = sala(m, "BAR") || rN, q = sala(m, "QUINTAL") || rG;
      return { radio: { x: bar.x0 + 440, y: G0 }, antena: { x: q.x0 + 140, y: 196 }, gerador: { x: q.x0 + 556, y: G0 } };
    }
    // genérico (provisório até o dono marcar no criador): rádio no 1º cômodo, antena na plataforma mais alta, gerador no 3º cômodo
    let alto = null;
    for (const pl of m.plats || []) if (pl !== m.floor && !pl.st && pl.x2 - pl.x1 > 50 && pl.y < G0 - 40 && (!alto || pl.y < alto.y)) alto = pl;
    const meio = (r) => Math.round((r.x0 + r.x1) / 2);
    return {
      radio: { x: meio(r0) - 40, y: G0 },
      antena: alto ? { x: Math.round((alto.x1 + alto.x2) / 2), y: alto.y } : { x: meio(rN) + 60, y: G0 },
      gerador: { x: meio(rG) + 30, y: G0 }
    };
  }

  // ---------- falas do rádio (balão no HUD) ----------
  const fila = [];
  const SINT = 0.5; // tempo do chiado sintonizando antes da fala
  const COR = { MARCOS: "#7dff6a", DUDA: "#ff8ad0", "RÁDIO": "#ff9a3c", "DR. OTÁVIO": "#7ad8ff" };
  let falaT = 0, falaOn = null;
  function fala(chave) {
    const m = M(), F = FALA[m.id] && FALA[m.id][chave] || FALA.geral[chave];
    if (F) for (const f of F) fila.push(f);
    if (F && anf()) manda(["f", chave]);
  }
  function diz(quem, txt) { fila.push([limpa(quem), limpa(txt)]); if (anf()) manda(["d", quem, txt]); }
  function falaTick(dt) {
    const el = $("hiRadio");
    if (!el) return;
    if (falaOn) {
      falaT -= dt;
      const t = falaOn.d - falaT, n = Math.max(0, Math.min(falaOn[1].length, Math.floor((t - SINT) * 45)));
      if (t >= SINT && el.classList.contains("sint")) el.classList.remove("sint");
      if (n !== falaOn.n) { falaOn.n = n; el.querySelector(".hrTx").textContent = falaOn[1].slice(0, n); if (n < falaOn[1].length) RADIO.voz(falaOn[1][n - 1]); }
      if (n >= falaOn[1].length && !falaOn.ok) { falaOn.ok = 1; RADIO.cala(); el.classList.add("fim"); }
      if (falaT <= 0) { falaOn = null; el.classList.add("hidden"); RADIO.para(); }
      return;
    }
    if (!fila.length) return;
    falaOn = fila.shift();
    falaOn.n = -1;
    falaOn.d = falaT = SINT + 2.2 + falaOn[1].length / 22;
    const q = falaOn[0], cor = COR[q] || "#7dff6a";
    el.innerHTML = `<div class="hrWt"><i></i></div><div class="hrBox"><div class="hrTop"><span>CANAL 7 \xB7 LAJE</span><em><s></s><s></s><s></s><s></s></em></div><b style="color:${cor}">${q}</b><p class="hrTx"></p><div class="hrSt"></div></div>`;
    el.className = "sint" + (q === "RÁDIO" || q === "DR. OTÁVIO" ? " longe" : "");
    el.style.setProperty("--hc", cor);
    RADIO.sintoniza(q === "RÁDIO" || q === "DR. OTÁVIO");
  }
  function objetivo() {
    const el = $("hiObj");
    if (!el) return;
    const t = camp() ? OBJ[h.fase] : "";
    let s = t ? t : "";
    if (t && h.fase === "defesa" && h.gen) s += ` <i>${Math.max(0, Math.ceil(h.gen.hp / h.gen.max * 100))}%</i>`;
    if (el._s !== s) { el._s = s; el.innerHTML = s ? `<small>CAPÍTULO ${(CAP[M().id] || {}).n || ""}</small>${s}` : ""; el.classList.toggle("hidden", !s); }
  }

  // ---------- início, rodadas e pausas ----------
  function start() {
    sai();
    h = null;
    fila.length = 0; falaOn = null; RADIO.para();
    const el = $("hiRadio");
    if (el) el.classList.add("hidden");
    if (off()) { modoRun = null; objetivo(); return; }
    const m = M();
    if (net()) {
      // online: vale o que o anfitrião escolheu na sala (mapa do criador ou anfitrião com versão antiga = jogo de sempre)
      modoRun = netRun && netRun.modo || null;
      if (!modoRun) { objetivo(); return; }
    } else {
      modoRun = sel.modo || modoDe(m);
      if (modoRun === "inf" && !infOk(m)) modoRun = "camp";
    }
    if (modoRun === "inf") {
      finalBak = CONFIG.boss.final;
      CONFIG.boss.final = 9999;
    } else {
      h = { fase: "ondas", got: {}, itens: [], L: lugares(m), gen: null, tec: null, inst: 0, fim: 0 };
      estS = ""; remH = -9;
      if (!conv()) setTimeout(() => { if (camp()) fala(1); }, 1200);
    }
    objetivo();
  }
  function sai() {
    if (finalBak != null) { CONFIG.boss.final = finalBak; finalBak = null; }
  }
  function ronda(n) {
    if (!camp() || conv()) return;
    if (FALA[M().id] && FALA[M().id][n] && n !== 1) fala(n);
    if (n === 15 && !h.got.placa) { h.fase = "tecnico"; if (!(FALA[M().id] && FALA[M().id][15])) fala(15); }
    objetivo();
  }
  /** chamado quando a pausa entre ondas começa */
  function pausa() {
    if (!camp() || conv()) return;
    if (S.round === 7 && !h.got.antena && h.fase === "ondas") {
      h.fase = "antena";
      h.itens.push({ k: "antena", x: h.L.antena.x, y: h.L.antena.y, t: 0 });
      fala("antena");
    } else if (h.fase === "defesa") {
      h.fase = "bateria";
      h.gen.on = 0;
      h.itens.push({ k: "bateria", x: h.L.gerador.x + 22, y: h.L.gerador.y, t: 0 });
      try { SFX.perk(); } catch (e) {}
      aviso("BATERIA CARREGADA: LEVE ATÉ O RÁDIO", "#7dff6a");
    }
    objetivo();
  }
  /** a pausa fica parada (sem relógio, sem adiantar) enquanto a fase pede uma ação */
  const segura = () => camp() && ["antena", "entregaA", "chave", "gerador", "bateria", "entregaB", "placa", "instalar"].includes(h.fase);
  let libera = 0;
  function avisa() {
    try { SFX.deny(); } catch (e) {}
    UI.toast(OBJ[h.fase] || "", "#ffd84a");
  }
  function solta() {
    libera = 1;
    S.buyPhase.t = Math.max(S.buyPhase.t, (S.buyPhase.duration || 0) - 0.01); // online: não espera o voto da tropa
    try { skipPause(); } finally { libera = 0; }
  }

  // ---------- chefes e zumbis especiais ----------
  /** chefe vencido. Na campanha a partida não acaba nem libera mapa por chefe: devolve true pra pular isso */
  function chefe(z) {
    if (modoRun === "inf") return false;
    if (!camp()) return false;
    if (conv()) return true;
    if (S.round >= 14 && !h.got.chave && h.fase === "ondas") {
      h.fase = "chave";
      h.itens.push({ k: "chave", x: z.x, y: chao(z.x, z.y), t: 0 });
      setTimeout(() => { if (camp()) fala("chave"); }, 900);
      objetivo();
    }
    return true;
  }
  function chao(x, y) {
    try { return groundBelow(x, y - 4); } catch (e) { return y; }
  }
  function morte(z) {
    if (!camp() || conv() || z.state === "dead") return;
    if (z.tec) {
      h.tec = null;
      h.itens.push({ k: "placa", x: z.x, y: chao(z.x, z.y), t: 0 });
      h.fase = "placa";
      objetivo();
      try { SFX.power(); } catch (e) {}
    }
  }
  /** o técnico foge do jogador; quando encurralado treme e pode ser pego */
  function tec(z, dt) {
    const m = M(), I = m.inner || [0, m.w];
    let p = S.player, bd = 1e9;
    for (const a of jogadores()) { const d = Math.abs(a.x - z.x) + Math.abs(a.y - z.y) * 2; if (d < bd) { bd = d; p = a; } }
    if (!p || z.hurtT > 0) return false;
    const dx = z.x - p.x, perto = Math.abs(dx) < 300 && Math.abs(p.y - z.y) < 90;
    let dir = perto ? Math.sign(dx) || 1 : (Math.sin(S.t * 0.7 + z.x * 0.01) > 0 ? 1 : -1);
    const enc = (dir < 0 && z.x < I[0] + 30) || (dir > 0 && z.x > I[1] - 30);
    if (enc) dir = 0;
    const v = perto ? 158 : 50;
    z.vx = dir * v;
    if (dir) z.face = dir;
    z.anim = dir ? (perto ? "Run" : "Walk") : "Idle";
    z.swing = 0;
    phys(z, dt);
    if (z.state === "in") z.x = clamp(z.x, I[0], I[1]);
    return true;
  }
  /** alvo do zumbi na rodada do gerador */
  function alvo(z) {
    if (!camp() || h.fase !== "defesa" || !h.gen || z.boss || z.tec) return null;
    return h.genA;
  }
  function genHit(d) {
    if (!camp() || conv() || !h.gen || h.fim) return;
    h.gen.hp -= d;
    h.gen.hitT = 0.15;
    if (h.gen.hp <= 0) {
      h.gen.hp = 0;
      h.fim = -1;
      try { SFX.explode(0); } catch (e) {}
      try { boom(h.gen.x, h.gen.y - 14, 60, true); } catch (e) {}
      aviso("O GERADOR CAIU", "#ff5a4a");
      diz("DUDA", "O gerador! Perdemos a bateria... a gente tem que começar tudo de novo.");
      setTimeout(() => { if (S.mode === "play") UI.over(false); }, 2600);
    }
  }
  function rodadaExtra() {
    S.buyPhase.active = false;
    S.buyPhase.t = 0;
    S.inter = 0;
    S.wait = 0;
    if (S.shopOpen) { S.shopOpen = false; try { UI.shopClose(() => {}); } catch (e) {} }
    if (S.stall) S.stall.target = 0;
    S.bossLvl = 0; S.boss = null; S.bossSpawned = 0; S.special = null;
    S.toSpawn = Math.round(zCount(14) * 1.15);
    S.spawned = 0; S.spawnT = 1.2; S.roundKills = 0; S.roundMinHp = 1;
    UI.round(S.round, "RODADA EXTRA \xB7 DEFENDA O GERADOR");
    try { SFX.round(); } catch (e) {}
  }

  // ---------- interação (perto de peça, gerador ou rádio) ----------
  function perto(p, cand, lvl) {
    if (!camp() || h.fim) return;
    const L = h.L;
    if (h.fase === "gerador" && lvl(L.gerador.y)) {
      const d = Math.abs(p.x - L.gerador.x);
      if (d < 40) cand({ k: "hist", o: "gerador" }, d - 10);
    }
    if (h.fase === "instalar" && lvl(L.radio.y)) {
      const d = Math.abs(p.x - L.radio.x);
      if (d < 40) cand({ k: "hist", o: "radio" }, d - 10);
    }
  }
  function prompt(it) {
    return it.o === "gerador" ? "Ligar o <b>GERADOR</b> com a chave" : "Segure a <b>AÇÃO</b> pra instalar a placa no rádio";
  }
  function info(it) {
    if (it.o === "gerador") return { icon: "crate", top: "GERADOR DO BAILE", main: "LIGAR COM A CHAVE", price: null };
    return { icon: "hammer", top: "RÁDIO DO MARCOS", main: "SEGURE PRA INSTALAR A PLACA", price: null, hold: 1 };
  }
  function usa(it, held, dt) {
    if (conv()) {
      if (it.o === "gerador") { if (held === "edge") { manda(["u", "g"]); try { SFX.click(); } catch (e) {} } }
      else if (held && S.t - envU > 0.12) { envU = S.t; manda(["u", "r"], 1); }
      return;
    }
    if (it.o === "gerador") {
      if (held !== "edge") return;
      h.fase = "defesa";
      const L = h.L.gerador;
      h.gen = { x: L.x, y: L.y, hp: GEN_HP, max: GEN_HP, on: 1, hitT: 0 };
      h.genA = { x: L.x, y: L.y, gy: L.y, onGround: true, plat: null, dead: false, down: 0, gen: 1, vx: 0, vy: 0 };
      try { SFX.power(); } catch (e) {}
      fala("gerador");
      objetivo();
      rodadaExtra();
      return;
    }
    if (it.o === "radio") {
      if (!held) { if (S.t - remH > 0.35) h.inst = Math.max(0, h.inst - dt * 2); return; }
      h.inst += dt;
      if (Math.random() < dt * 6) S.parts.push({ x: h.L.radio.x + rnd(-8, 8), y: h.L.radio.y - 22, vx: rnd(-30, 30), vy: rnd(-60, -10), life: 0.3, max: 0.3, col: "#ffd84a", sz: 1, g: 200 });
      if (h.inst >= INST_T) instalou();
    }
  }
  function pegou(o) {
    o.got = 1;
    try { SFX.buy(); } catch (e) {}
    for (let i = 0; i < 12; i++) S.parts.push({ x: o.x, y: o.y - 10, vx: rnd(-70, 70), vy: rnd(-120, -30), life: 0.5, max: 0.5, col: "#7dff6a", sz: 1, g: 260 });
    if (o.k === "antena") {
      h.fase = "entregaA";
      aviso("LEVE A ANTENA ATÉ O RÁDIO", "#ffd84a");
    } else if (o.k === "bateria") {
      h.fase = "entregaB";
      aviso("LEVE A BATERIA ATÉ O RÁDIO", "#ffd84a");
    } else if (o.k === "chave") {
      h.got.chave = 1; h.fase = "gerador";
      aviso("CHAVE DO GERADOR", "#ffd84a");
    } else if (o.k === "placa") {
      h.got.placa = 1; h.fase = "instalar";
      fala("placa");
      aviso("PLACA DE MEMÓRIA", "#7dff6a");
    }
    objetivo();
  }

  /** a peça chegou no rádio: só agora a onda seguinte começa */
  function entregou() {
    try { SFX.buy(); } catch (e) {}
    const R = h.L.radio;
    for (let i = 0; i < 14; i++) S.parts.push({ x: R.x, y: R.y - 24, vx: rnd(-70, 70), vy: rnd(-120, -30), life: 0.5, max: 0.5, col: "#7dff6a", sz: 1, g: 260 });
    if (h.fase === "entregaA") { h.got.antena = 1; fala("antenaOk"); aviso("ANTENA NO RÁDIO", "#7dff6a"); }
    else { h.got.bateria = 1; fala("bateria"); aviso("BATERIA NO RÁDIO", "#7dff6a"); }
    h.fase = "ondas";
    objetivo();
    setTimeout(() => { if (camp() && S.buyPhase.active) solta(); }, 900);
  }
  function update(dt) {
    falaTick(dt);
    if (!camp() || S.mode !== "play") return;
    for (const o of h.itens) o.t += dt;
    if (conv()) {
      if (h.tecN && (!h.tec || h.tec.state === "dead")) h.tec = S.zs.find((z) => z.nid === h.tecN && z.state !== "dead") || null;
      if (h.gen && h.gen.hitT > 0) h.gen.hitT -= dt;
      return;
    }
    const J = jogadores();
    for (const o of h.itens) {
      if (o.got) continue;
      for (const a of J) if (Math.abs(a.x - o.x) < 20 && Math.abs(a.y - o.y) < 34) { pegou(o); break; }
    }
    h.itens = h.itens.filter((o) => !o.got);
    if (h.fase === "entregaA" || h.fase === "entregaB") {
      const R = h.L.radio;
      if (J.some((a) => Math.abs(a.x - R.x) < 28 && Math.abs(a.y - R.y) < 40)) entregou();
    }
    if (h.gen && h.gen.hitT > 0) h.gen.hitT -= dt;
    if (h.fase === "defesa") objetivo();
    // técnico: o primeiro apagado que entra na onda 15
    if (h.fase === "tecnico" && !h.tec) {
      const z = S.zs.find((q) => q.state === "in" && !q.boss && !q.tec && q.hp > 0);
      if (z) {
        z.tec = 1; z.v = z.v; z.hp = z.maxHp = Math.max(z.maxHp, zHP(15) * 1.6); z.elite = 0;
        h.tec = z;
        aviso("O TÉCNICO ESTÁ FUGINDO!", "#ffd84a");
      }
    }
    if (h.tec && h.tec.state === "dead") h.tec = null;
    // parceiro segurando AÇÃO no rádio (chega a cada ~0,12 s)
    if (h.fase === "instalar" && S.t - remH < 0.35) { h.inst += dt; if (h.inst >= INST_T) instalou(); }
    if (anf()) envia(dt);
  }

  // ---------- desenho no mundo (peças provisórias em pixel) ----------
  function seta(c, x, y, col) {
    const b = Math.round(Math.sin(S.t * 6) * 3);
    for (let i = 0; i < 6; i++) P.r(c, x - i, y - 14 + b + i, i * 2 + 1, 1, col);
    P.r(c, x - 2, y - 22 + b, 5, 8, col);
  }
  function setaBorda(c, x, y, col) {
    const L = S.cam.x + 26, R = S.cam.x + VW - 26;
    if (x > L - 20 && x < R + 20) return;
    const ex = clamp(x, L, R), d = x < L ? -1 : 1, yy = clamp(y - 40, 70, G0 - 30) + Math.round(Math.sin(S.t * 6) * 2);
    for (let i = 0; i < 9; i++) P.r(c, ex + d * (8 - i) - (d < 0 ? 0 : 0), yy - i, 1, i * 2 + 1, col);
    P.r(c, ex - d * 10 - 4, yy + 1, 8, 5, col);
    drawTxt(c, Math.round(Math.abs(x - ex) / 30) + " m", ex - 10 - d * 4, yy + 14, col, "#000");
  }
  // placa de memória = arte do dono (placa de vídeo 35x31); sem a imagem, o desenho de antes
  const PLACA = new Image();
  PLACA.src = "__PLACA__";
  function placa(c, x, y, k) {
    k = k || 1;
    if (PLACA.complete && PLACA.naturalWidth) {
      const w = Math.round(PLACA.naturalWidth * k), a = Math.round(PLACA.naturalHeight * k), s0 = c.imageSmoothingEnabled;
      c.imageSmoothingEnabled = false; c.drawImage(PLACA, Math.round(x - w / 2), Math.round(y - a), w, a); c.imageSmoothingEnabled = s0;
      return;
    }
    P.r(c, x - 7, y - 9, 14, 9, "#1f7a3a"); P.r(c, x - 7, y - 9, 14, 1, "#3ac46a");
    P.r(c, x - 4, y - 7, 4, 3, "#111"); P.r(c, x + 1, y - 7, 4, 3, "#111");
  }
  function desenhaPeca(c, o) {
    const x = Math.round(o.x), y = Math.round(o.y - 6 - Math.abs(Math.sin(o.t * 3)) * 4);
    c.globalAlpha = 0.35 + 0.2 * Math.sin(o.t * 5);
    P.r(c, x - 10, Math.round(o.y) - 2, 20, 2, "#7dff6a");
    c.globalAlpha = 1;
    if (o.k === "antena") {
      P.r(c, x - 1, y - 22, 2, 22, "#c8ccd4"); P.r(c, x, y - 22, 1, 22, "#ffffff");
      P.r(c, x - 7, y - 18, 14, 1, "#9aa0aa"); P.r(c, x - 5, y - 12, 10, 1, "#9aa0aa"); P.r(c, x - 3, y - 6, 6, 1, "#9aa0aa");
      P.r(c, x - 1, y - 25, 3, 3, (S.t * 4 | 0) % 2 ? "#ff4a3a" : "#7a1a14");
      P.r(c, x - 4, y, 9, 3, "#3a3f48");
    } else if (o.k === "chave") {
      P.r(c, x - 5, y - 8, 6, 6, "#ffd84a"); P.r(c, x - 3, y - 6, 2, 2, "#3a2400");
      P.r(c, x + 1, y - 6, 7, 2, "#ffd84a"); P.r(c, x + 5, y - 4, 1, 2, "#ffd84a"); P.r(c, x + 7, y - 4, 1, 3, "#ffd84a");
    } else if (o.k === "bateria") {
      P.r(c, x - 7, y - 12, 14, 12, "#3a3f48"); P.r(c, x - 7, y - 12, 14, 1, "#5a606a");
      P.r(c, x - 5, y - 14, 3, 2, "#c8ccd4"); P.r(c, x + 2, y - 14, 3, 2, "#ff4a3a");
      P.r(c, x - 4, y - 8, 8, 3, (S.t * 3 | 0) % 2 ? "#7dff6a" : "#2a7a3a");
    } else if (o.k === "placa") placa(c, x, y);
    drawTxt(c, o.k === "antena" ? "ANTENA" : o.k === "chave" ? "CHAVE" : o.k === "bateria" ? "BATERIA" : "PLACA", x - 14, y - 36, "#7dff6a", "#000");
    seta(c, x, y - 30, "#7dff6a");
  }
  function desenhaRadio(c) {
    const L = h.L.radio, x = Math.round(L.x), y = Math.round(L.y);
    P.r(c, x - 18, y - 16, 36, 3, "#6b4426"); P.r(c, x - 16, y - 13, 2, 13, "#4a2e18"); P.r(c, x + 14, y - 13, 2, 13, "#4a2e18");
    P.r(c, x - 12, y - 28, 24, 12, "#2a2e36"); P.r(c, x - 12, y - 28, 24, 1, "#4a5060");
    P.r(c, x - 9, y - 25, 10, 6, h.got.placa && h.inst ? "#7dff6a" : "#1a3a24");
    P.r(c, x + 4, y - 25, 3, 3, "#c8ccd4"); P.r(c, x + 4, y - 20, 3, 2, "#c8ccd4");
    if (h.got.antena) { P.r(c, x + 8, y - 48, 1, 20, "#c8ccd4"); P.r(c, x + 7, y - 50, 3, 2, (S.t * 3 | 0) % 2 ? "#ff4a3a" : "#7a1a14"); }
    if (h.got.bateria) { P.r(c, x - 26, y - 10, 9, 10, "#3a3f48"); P.r(c, x - 24, y - 8, 5, 2, "#7dff6a"); }
    if (h.fase === "instalar" || h.fase === "entregaA" || h.fase === "entregaB") {
      seta(c, x, y - 52, "#ffd84a");
      drawTxt(c, "RÁDIO", x - 12, y - 70, "#ffd84a", "#000");
      if (h.inst > 0) { P.r(c, x - 16, y - 34, 32, 3, "#000"); P.r(c, x - 16, y - 34, Math.round(32 * Math.min(1, h.inst / INST_T)), 3, "#7dff6a"); }
    }
  }
  function desenhaGerador(c) {
    const L = h.L.gerador, x = Math.round(L.x), y = Math.round(L.y), g = h.gen, on = g && g.on;
    const tr = on ? Math.round(Math.sin(S.t * 40)) : 0;
    P.r(c, x - 16 + tr, y - 20, 32, 20, g && g.hitT > 0 ? "#ffffff" : "#c8a020"); P.r(c, x - 16 + tr, y - 20, 32, 2, "#ffe070");
    P.r(c, x - 12 + tr, y - 16, 12, 10, "#3a3a3a"); P.r(c, x + 4 + tr, y - 15, 8, 3, "#5a5a5a"); P.r(c, x + 4 + tr, y - 10, 8, 3, "#5a5a5a");
    P.r(c, x - 18, y - 2, 36, 2, "#222");
    if (on && Math.random() < 0.3) S.puffs.push({ x: x + 12, y: y - 22, vx: rnd(-6, 6), vy: rnd(-30, -16), r: rnd(3, 5), t: 0, life: 1, d: 0.3 });
    if (h.fase === "gerador") { seta(c, x, y - 30, "#ffd84a"); drawTxt(c, "GERADOR", x - 18, y - 48, "#ffd84a", "#000"); }
    if (g && g.on) {
      const k = g.hp / g.max;
      P.r(c, x - 20, y - 30, 40, 5, "#000");
      P.r(c, x - 19, y - 29, Math.round(38 * k), 3, k > 0.5 ? "#7dff6a" : k > 0.25 ? "#ffd84a" : "#ff4a3a");
    }
  }
  function draw(c) {
    if (!camp()) return;
    desenhaRadio(c);
    if (h.fase === "gerador" || h.gen) desenhaGerador(c);
    for (const o of h.itens) if (!o.got) desenhaPeca(c, o);
    if (h.tec && h.tec.state !== "dead") {
      const z = h.tec, x = Math.round(z.x), y = Math.round(z.y - z.h - 16);
      placa(c, x, y + 6, 0.5);
      drawTxt(c, "TÉCNICO", x - 16, y - 12, "#ffd84a", "#000");
    }
    // seta na borda da tela até o próximo alvo
    let alvo2 = null;
    const it = h.itens.find((o) => !o.got);
    if (it) alvo2 = it;
    else if (h.fase === "gerador") alvo2 = h.L.gerador;
    else if (h.fase === "instalar" || h.fase === "entregaA" || h.fase === "entregaB") alvo2 = h.L.radio;
    else if (h.fase === "tecnico" && h.tec) alvo2 = h.tec;
    else if (h.fase === "defesa" && h.gen) alvo2 = h.gen;
    if (alvo2) setaBorda(c, alvo2.x, alvo2.y, h.fase === "defesa" ? "#ff9a3c" : "#7dff6a");
  }

  // ---------- fim do capítulo ----------
  function instalou() {
    if (conv()) return;
    h.fase = "fim"; h.fim = 1; h.inst = 0;
    objetivo();
    if (anf()) { envia(0, 1); manda(["c"]); }
    try { SFX.perk(); } catch (e) {}
    for (const z of S.zs) if (z.state !== "dead") { z.hp = 0; killZ(z, false, "nuke"); }
    S.toSpawn = S.spawned;
    if (M().id === "adega") CENA.butantan(() => venceu());
    else {
      diz("RÁDIO", "...kssshh... sinal mais forte... a amostra segue na Lapa...");
      setTimeout(venceu, 2500);
    }
  }
  function venceu() {
    const m = M();
    D().cap[m.id] = 1;
    try { SAVE.save(); } catch (e) {}
    S.won = 1;
    S.winT = 2.2;
    UI.toast("CAPÍTULO " + ((CAP[m.id] || {}).n || "") + " COMPLETO", "#7dff6a");
  }
  /** relatório: depois do capítulo 1 vencido avisa o que liberou */
  function fim(win) {
    const m = M();
    if (CENA.on) CENA.fecha();
    if (modoRun === "camp" && win) {
      D().cap[m.id] = 1;
      try { SAVE.save(); } catch (e) {}
      setTimeout(() => {
        const ord = campMaps(curCamp), k = ord.indexOf(S.mi), nx = ord[k + 1] != null ? MAPS[ord[k + 1]] : null;
        UI.toast((nx ? "CAPÍTULO " + (k + 2) + " LIBERADO \xB7 " : "") + "INFINITO: " + m.name, "#7dff6a");
      }, 600);
    }
    objetivo();
    const el = $("hiRadio");
    if (el) el.classList.add("hidden");
    RADIO.para();
    sai();
    modoRun = null;
  }

  // ---------- online ----------
  let estS = "", estT = 0, estK = 0, remH = -9, envU = -9;
  /** quem pode pegar peça: o jogador daqui e os parceiros de verdade (bot não pega) */
  function jogadores() {
    const L = S.players && S.players.length ? S.players : [S.player];
    return L.filter((a) => a && !a.dead && !a.out && !(a.down > 0) && (a === S.player || a.remote));
  }
  function estado() {
    return [h.fase, Object.keys(h.got).join(","), h.itens.filter((o) => !o.got).map((o) => [o.k, Math.round(o.x), Math.round(o.y)]),
      h.gen ? [Math.max(0, Math.round(h.gen.hp)), h.gen.max, h.gen.on ? 1 : 0] : 0, h.tec && h.tec.nid || 0, Math.round(h.inst * 10) / 10, h.fim];
  }
  /** anfitrião: manda o estado do capítulo quando muda (no máximo ~8 por segundo) e a cada 2 s de garantia */
  function envia(dt, ja) {
    estT -= dt; estK -= dt;
    if (!ja && estT > 0) return;
    estT = 0.12;
    const s = estado(), j = JSON.stringify(s);
    if (!ja && j === estS && estK > 0) return;
    estS = j; estK = 2;
    manda(["s", s]);
  }
  /** convidado: aplica o estado que o anfitrião mandou */
  function aplica(s) {
    if (!camp() || !Array.isArray(s)) return;
    const f0 = h.fase, n0 = h.itens.length;
    h.fase = OBJ[s[0]] != null || s[0] === "ondas" || s[0] === "fim" ? s[0] : h.fase;
    h.got = {};
    for (const k of String(s[1] || "").split(",")) if (/^(antena|chave|placa|bateria)$/.test(k)) h.got[k] = 1;
    const old = h.itens;
    h.itens = (Array.isArray(s[2]) ? s[2] : []).slice(0, 6).filter((q) => /^(antena|chave|placa|bateria)$/.test(q[0])).map((q) => {
      const o = old.find((p) => p.k === q[0]);
      return { k: q[0], x: +q[1] || 0, y: +q[2] || G0, t: o ? o.t : 0 };
    });
    if (h.itens.length < n0) { try { SFX.buy(); } catch (e) {} }
    if (Array.isArray(s[3])) {
      const L = h.L.gerador;
      h.gen = h.gen || { x: L.x, y: L.y, hp: GEN_HP, max: GEN_HP, on: 0, hitT: 0 };
      if (+s[3][0] < h.gen.hp) h.gen.hitT = 0.15;
      h.gen.hp = +s[3][0] || 0; h.gen.max = +s[3][1] || GEN_HP; h.gen.on = s[3][2] ? 1 : 0;
    } else h.gen = null;
    h.tecN = s[4] | 0;
    if (!h.tecN) h.tec = null;
    h.inst = +s[5] || 0; h.fim = s[6] | 0;
    if (f0 !== h.fase && h.fase === "defesa") {
      // rodada extra no convidado: só a tela (os zumbis vêm do anfitrião)
      S.buyPhase.active = false; S.buyPhase.t = 0; S.inter = 0;
      if (S.shopOpen) { S.shopOpen = false; try { UI.shopClose(() => {}); } catch (e) {} }
      UI.round(S.round, "RODADA EXTRA \xB7 DEFENDA O GERADOR");
      try { SFX.round(); SFX.power(); } catch (e) {}
    }
    objetivo();
  }
  /** anfitrião: o convidado apertou o gerador ("g") ou está segurando no rádio ("r") */
  function usaRem(o, who) {
    const a = (S.players || []).find((q) => q.remote && q.slot === who);
    if (!a || a.dead || a.down > 0) return;
    if (o === "g" && h.fase === "gerador" && Math.abs(a.x - h.L.gerador.x) < 60) usa({ k: "hist", o: "gerador" }, "edge", 0);
    if (o === "r" && h.fase === "instalar" && Math.abs(a.x - h.L.radio.x) < 60) remH = S.t;
  }
  /** mensagens "hi" da rede */
  function rede(d, who) {
    if (!Array.isArray(d)) return;
    const t = d[0];
    if (t === "m") { if (!ONL.isHost()) { salaRec = { modo: d[1] === "inf" ? "inf" : d[1] === "camp" ? "camp" : null, dif: DIF[d[2]] ? d[2] : "normal" }; salaPinta(); } return; }
    if (t === "q") { if (!ONL.isHost()) HQ.rede(d[1] | 0); return; }
    if (t === "u") { if (anf() && camp()) usaRem(d[1], who); return; }
    if (!conv()) return;
    if (t === "s") aplica(d[1]);
    else if (t === "f") { if (camp() && typeof d[1] !== "object") { const k = d[1]; const F = FALA[M().id] && FALA[M().id][k] || FALA.geral[k]; if (F) for (const f of F) fila.push(f); } }
    else if (t === "d") fila.push([limpa(d[1]), limpa(d[2])]);
    else if (t === "t") UI.toast(limpa(d[1]), /^#[0-9a-f]{3,6}$/i.test(d[2]) ? d[2] : "#ffd84a");
    else if (t === "c" && camp()) { h.fase = "fim"; h.fim = 1; objetivo(); if (M().id === "adega") CENA.butantan(() => {}); }
  }
  /** sala: o anfitrião escolhe CAMPANHA ou INFINITO (e a dificuldade); o convidado vê */
  function salaPinta(L, host) {
    const box = $("hiSala");
    if (!box) return;
    if (L === undefined) { L = ONL.st.L; host = ONL.isHost(); }
    const m = L && MAPS.find((q) => q.id === L.map);
    if (!m || !CAP[m.id]) { box.classList.add("hidden"); box.innerHTML = ""; return; }
    box.classList.remove("hidden");
    const c = CAP[m.id];
    if (host) {
      if (salaSel.map !== m.id) { salaSel.map = m.id; salaSel.modo = modoDe(m); salaSel.dif = D().dif || "normal"; }
      if (salaSel.modo === "inf" && !infOk(m)) salaSel.modo = "camp";
      const ok = infOk(m), k = salaSel.modo + "|" + salaSel.dif + "|" + m.id + "|" + ok;
      if (box._k !== k) {
        box._k = k;
        box.innerHTML = `<div class="lbRow"><span class="mzK">MODO</span><div class="lbChips hiSM">
          <button class="lbChip${salaSel.modo === "camp" ? " sel" : ""}" data-m="camp">CAMPANHA \xB7 CAP. ${c.n}</button>
          <button class="lbChip${salaSel.modo === "inf" ? " sel" : ""}${ok ? "" : " lock"}" data-m="inf" ${ok ? "" : "disabled"}>${ok ? "INFINITO" : "🔒 INFINITO"}</button></div></div>` +
          `<div class="lbRow"><span class="mzK">DIFICULDADE</span><div class="lbChips hiSM">` + Object.keys(DIF).map((q) => `<button class="lbChip${salaSel.dif === q ? " sel" : ""}" data-d="${q}">${DIF[q].n}</button>`).join("") + `</div></div>` +
          `<p class="lbNote">${DIF[salaSel.dif].d} ${salaSel.modo === "camp" ? "Capítulo da história, com o rádio do Marcos." : "Sem limite de onda."}${ok ? "" : " Vença este capítulo pra liberar o infinito."}</p>`;
        box.querySelectorAll("[data-m]").forEach((b) => b.onclick = () => { if (b.disabled) return; salaSel.modo = b.dataset.m; D().modo[m.id] = salaSel.modo; try { SAVE.save(); SFX.swap(); } catch (e) {} salaPinta(); });
        box.querySelectorAll("[data-d]").forEach((b) => b.onclick = () => { salaSel.dif = D().dif = b.dataset.d; try { SAVE.save(); SFX.swap(); } catch (e) {} salaPinta(); });
      }
      const t = performance.now();
      if (salaSel.env !== k || t - salaSel.envT > 3000) { salaSel.env = k; salaSel.envT = t; manda(["m", salaSel.modo, salaSel.dif]); }
    } else {
      const r = salaRec, k = r ? r.modo + "|" + r.dif + "|" + m.id : "?|" + m.id;
      if (box._k === k) return;
      box._k = k;
      box.innerHTML = `<div class="lbRow"><span class="mzK">MODO</span><b class="hiSV">${!r ? "..." : r.modo === "inf" ? "INFINITO \xB7 " + DIF[r.dif].n : r.modo === "camp" ? "CAMPANHA \xB7 CAP. " + c.n + " \xB7 " + DIF[r.dif].n : "O DE SEMPRE"}</b></div><p class="lbNote">O anfitrião escolhe o modo.</p>`;
    }
  }
  /** anfitrião: o que vai junto no "go" */
  function go(map) {
    if (/^cm_/.test(map || "")) return {};
    const m = MAPS.find((q) => q.id === map);
    if (!m || !CAP[m.id]) return {};
    let modo = salaSel.map === m.id && salaSel.modo || modoDe(m);
    if (modo === "inf" && !infOk(m)) modo = "camp";
    return { hm: modo, hd: salaSel.map === m.id && salaSel.dif || D().dif || "normal" };
  }
  /** todos: guarda a escolha que veio no "go" */
  function sala(d) {
    netRun = d && (d.hm === "camp" || d.hm === "inf") ? { modo: d.hm, dif: DIF[d.hd] ? d.hd : "normal" } : null;
    HQ.rede(null);
  }
  /** online: quadrinho do capítulo 1 antes da contagem, o anfitrião passa as páginas para todos */
  function antesOn(d, seguir) {
    if (!netRun || netRun.modo !== "camp" || !d || d.map !== "adega") return false;
    const i = MAPS.findIndex((q) => q.id === d.map);
    if (i < 0) return false;
    HQ.abre(MAPS[i], seguir, ONL.isHost() ? "anf" : "conv");
    return true;
  }

  // ---------- painel do mapa: CAMPANHA / INFINITO e dificuldade ----------
  function painel(m) {
    const box = $("hiModo");
    if (!box) return;
    if (!m || (typeof ONL !== "undefined" && ONL.live())) { box.classList.add("hidden"); return; }
    box.classList.remove("hidden");
    sel.modo = modoDe(m);
    sel.dif = D().dif || "normal";
    const c = CAP[m.id] || { n: "?" };
    const pinta = () => {
      const ok = infOk(m);
      box.innerHTML = `<div class="mzRow"><span class="mzK">MODO</span><div class="mzBots">
        <button role="radio" data-m="camp" aria-checked="${sel.modo === "camp"}">CAMPANHA \xB7 CAP. ${c.n}${D().cap[m.id] ? " ✔" : ""}</button>
        <button role="radio" data-m="inf" aria-checked="${sel.modo === "inf"}" ${ok ? "" : "disabled"}>${ok ? "INFINITO" : "🔒 INFINITO"}</button></div></div>` +
        `<div class="mzRow"><span class="mzK">DIFICULDADE</span><div class="mzBots hiDif">` + Object.keys(DIF).map((k) => `<button role="radio" data-d="${k}" aria-checked="${sel.dif === k}">${DIF[k].n}</button>`).join("") + `</div></div>` +
        `<div class="mzDiff hiDD">${DIF[sel.dif].d}${sel.modo === "inf" ? " Sem limite de onda: depois da 20 fica mais difícil a cada onda." : ok ? "" : " Vença este capítulo na campanha pra liberar o modo infinito deste mapa."}</div>`;
      box.querySelectorAll("[data-m]").forEach((b) => b.onclick = () => {
        if (b.disabled) return;
        sel.modo = b.dataset.m; D().modo[m.id] = sel.modo;
        try { SAVE.save(); } catch (e) {}
        try { SFX.swap(); } catch (e) {}
        pinta();
      });
      box.querySelectorAll("[data-d]").forEach((b) => b.onclick = () => {
        sel.dif = D().dif = b.dataset.d;
        try { SAVE.save(); } catch (e) {}
        try { SFX.swap(); } catch (e) {}
        pinta();
      });
      $("mzSub").textContent = sel.modo === "camp" ? "CAPÍTULO " + c.n + " \xB7 " + (c.t || "") : m.sub || "";
      $("mzLore").textContent = sel.modo === "camp" && c.sin ? c.sin : (COOP.LORE && COOP.LORE[m.id]) || m.sub || "";
    };
    pinta();
  }
  /** antes de começar: o capítulo 1 abre com o quadrinho. Devolve true se cuidou de seguir */
  function antes(seguir) {
    if (typeof ONL !== "undefined" && ONL.live()) return false;
    const m = MAPS[S.mi];
    if (!m || (sel.modo || modoDe(m)) !== "camp" || m.id !== "adega") return false;
    HQ.abre(m, seguir);
    return true;
  }
  function cardTag(m) {
    if (!m || !CAP[m.id]) return "";
    return `<span class="hiCap">CAP. ${CAP[m.id].n}${D().cap[m.id] ? " ✔" : ""}</span>`;
  }

  // ---------- peças do criador de mapas (aba HISTÓRIA): marcam o lugar; na partida o desenho é o do capítulo ----------
  const MARCA = { "hist-radio": "radio", "hist-antena": "antena", "hist-gerador": "gerador" };
  try {
    if (window.MAPA && MAPA.def && MAPA.CATS) {
      MAPA.CATS.push(["historia", "HISTÓRIA"]);
      const tag = (c, x, y, cor) => { P.r(c, x - 15, y + 3, 30, 3, cor); P.r(c, x - 1, y + 1, 2, 2, cor); };
      MAPA.def("historia", "hist-radio", "Rádio do Marcos (história)", (c, R, x, y) => {
        P.r(c, x - 18, y - 16, 36, 3, "#6b4426"); P.r(c, x - 16, y - 13, 2, 13, "#4a2e18"); P.r(c, x + 14, y - 13, 2, 13, "#4a2e18");
        P.r(c, x - 12, y - 28, 24, 12, "#2a2e36"); P.r(c, x - 12, y - 28, 24, 1, "#4a5060");
        P.r(c, x - 9, y - 25, 10, 6, "#1a3a24"); P.r(c, x + 4, y - 25, 3, 3, "#c8ccd4"); P.r(c, x + 4, y - 20, 3, 2, "#c8ccd4");
        P.r(c, x + 8, y - 48, 1, 20, "#c8ccd4"); P.r(c, x + 7, y - 50, 3, 2, "#ff4a3a");
        tag(c, x, y, "#7dff6a");
      }, { marca: 1 });
      MAPA.def("historia", "hist-antena", "Antena (história)", (c, R, x, y) => {
        P.r(c, x - 1, y - 25, 2, 22, "#c8ccd4"); P.r(c, x, y - 25, 1, 22, "#ffffff");
        P.r(c, x - 7, y - 21, 14, 1, "#9aa0aa"); P.r(c, x - 5, y - 15, 10, 1, "#9aa0aa"); P.r(c, x - 3, y - 9, 6, 1, "#9aa0aa");
        P.r(c, x - 1, y - 28, 3, 3, "#ff4a3a"); P.r(c, x - 4, y - 3, 9, 3, "#3a3f48");
        tag(c, x, y, "#7dff6a");
      }, { marca: 1 });
      MAPA.def("historia", "hist-gerador", "Gerador (história)", (c, R, x, y) => {
        P.r(c, x - 16, y - 20, 32, 20, "#c8a020"); P.r(c, x - 16, y - 20, 32, 2, "#ffe070");
        P.r(c, x - 12, y - 16, 12, 10, "#3a3a3a"); P.r(c, x + 4, y - 15, 8, 3, "#5a5a5a"); P.r(c, x + 4, y - 10, 8, 3, "#5a5a5a");
        P.r(c, x - 18, y - 2, 36, 2, "#222");
        tag(c, x, y, "#ffd84a");
      }, { marca: 1 });
    }
  } catch (e) { console.warn("HIST criador", e); }

  return { start, sai, ronda, pausa, segura, get libera() { return libera; }, avisa, chefe, morte, tec, alvo, genHit, perto, prompt, info, usa, update, draw, fim, painel, antes, dif, modo, camp, infOk, cardTag, CAP, DIF, get h() { return h; }, get cena() { return CENA.on; },
    rede, salaPinta, go, sala, antesOn, get netRun() { return netRun; } };
})();

// ---------- quadrinho de abertura do capítulo 1 (provisório: cena do mapa + texto) ----------
var HQ = (() => {
  const Q = {
    adega: [
      { t: "Dois anos depois do Apagão, a favela da Laje ainda resiste. Trinta e sete moradores. Tudo contado, tudo racionado.", ox: 0.1 },
      { t: "No fundo da adega, o Marcos passa as madrugadas montando um rádio com peças que ninguém sabe que ele tirou do estoque.", ox: 0.45 },
      { t: "Até que a Duda bate na porta: \"Marcos! O vigia da laje sumiu... e tem barulho na rua.\"", ox: 0.8 }
    ]
  };
  let vivo = null, pend = null;
  /** online: o anfitrião mandou ir para a página i (-1 = fechar) */
  function rede(i) {
    if (i == null) { pend = null; return; }
    if (vivo) vivo(i); else pend = i;
  }
  function abre(m, seguir, rd) {
    const L = Q[m.id], el = $("hiHq");
    if (!L || !el) return seguir();
    let i = 0, url = "", feito = 0, tmo = 0;
    try { url = scenePreview(S.mi, 960, 540).toDataURL("image/jpeg", 0.85); } catch (e) {}
    const fecha = () => {
      if (feito) return;
      feito = 1; vivo = null; clearTimeout(tmo);
      if (rd === "anf") { try { ONL.hiSend(["q", -1]); } catch (e) {} }
      el.classList.add("hidden"); el.innerHTML = ""; seguir();
    };
    if (rd === "conv") {
      vivo = (k) => { if (k < 0 || k >= L.length) fecha(); else { i = k; pinta(); } };
      tmo = setTimeout(fecha, 60000); // se o aviso do anfitrião se perder, não prende o convidado
    }
    const pinta = () => {
      const q = L[i];
      el.innerHTML = `<div class="hqBox"><div class="hqTop"><small>CAPÍTULO ${HIST.CAP[m.id].n}</small><b>${HIST.CAP[m.id].t}</b></div>
        <div class="hqQ" style="background-image:url(${url});background-position:${Math.round(q.ox * 100)}% 60%"><div class="hqTx">${q.t}</div></div>
        <div class="hqFoot"><span>${i + 1}/${L.length}</span>${rd === "conv" ? `<span class="hqEsp">O ANFITRIÃO PASSA A HISTÓRIA</span>` : `<button class="btn alt yo hqSkip">PULAR</button><button class="btn yo hqGo">${i < L.length - 1 ? "CONTINUA" : "BORA"}</button>`}</div></div>`;
      if (rd === "conv") return;
      el.querySelector(".hqSkip").onclick = (e) => { e.stopPropagation(); fecha(); };
      el.querySelector(".hqGo").onclick = (e) => { e.stopPropagation(); try { SFX.swap(); } catch (er) {} if (++i >= L.length) fecha(); else { if (rd === "anf") { try { ONL.hiSend(["q", i]); } catch (er) {} } pinta(); } };
    };
    el.classList.remove("hidden");
    pinta();
    if (rd === "conv" && pend != null) { const k = pend; pend = null; vivo(k); }
    setTimeout(() => { try { el.querySelector(".hqGo").focus({ preventScroll: true }); } catch (e) {} }, 60);
  }
  return { abre, rede };
})();

// ---------- cena do capítulo 1: transmissão do Instituto Butantan (pixel desenhado em código, provisório) ----------
var CENA = (() => {
  const W = 320, H = 180;
  let on = 0, t = 0, cb = null, cv = null, g = null, raf = 0, last = 0, parts = [];
  // [início, fim, quem, texto]
  const ROT = [
    [0.5, 4.2, "RÁDIO", "...kssshh... aqui é o Instituto Butantan, em São Paulo. Alguém na escuta?"],
    [4.4, 7.4, "MARCOS", "Aqui é o Marcos, da favela da Laje, no Rio. A gente tá vivo!"],
    [7.6, 11.8, "DR. OTÁVIO", "Graças a Deus... Escuta: a cura existe. A gente conseguiu."],
    [12.0, 16.4, "DR. OTÁVIO", "Mandamos uma amostra de helicóptero pro Rio. Ele caiu perto dos Arcos da Lapa."],
    [16.6, 19.6, "DR. OTÁVIO", "Se vocês acharem a maleta, tragam pra São Paulo. É a nossa única..."],
    [19.8, 21.4, "", "(BOOOM)"],
    [21.6, 24.4, "DR. OTÁVIO", "Não, não, não... eles entraram! Fechem a porta!"],
    [24.6, 28.0, "RÁDIO", "...kssssshhhhhh... SINAL PERDIDO"],
    [28.4, 32.6, "DUDA", "Marcos... Arcos da Lapa. Então a gente vai buscar."]
  ];
  const FIM = 33.2, BOOM = 19.9;
  const looks = { otavio: { look: { skin: 2, eyes: 0, hair: 3, hairC: 3, body: 0 }, eq: { chest: "regata_branca", legs: "jeans_claro", feet: "tenis_branco" } } };
  function butantan(fim) {
    const el = $("hiCena");
    if (!el) return fim();
    cb = fim; on = 1; t = 0; parts = []; last = performance.now();
    el.classList.remove("hidden");
    el.innerHTML = `<canvas width="${W}" height="${H}"></canvas><div class="ceSub"></div><button class="btn alt yo ceSkip">PULAR</button>`;
    cv = el.querySelector("canvas"); g = cv.getContext("2d"); g.imageSmoothingEnabled = false;
    el.querySelector(".ceSkip").onclick = () => acaba();
    try { SFX.hiss(); } catch (e) {}
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(passo);
  }
  function acaba() {
    if (!on) return;
    on = 0;
    cancelAnimationFrame(raf);
    const el = $("hiCena");
    el.classList.add("hidden"); el.innerHTML = "";
    const f = cb; cb = null;
    if (f) f();
  }
  function px(x, y, w, h, c) { g.fillStyle = c; g.fillRect(x | 0, y | 0, w | 0, h | 0); }
  function cenario(sh) {
    // laboratório: parede azulada, azulejo, bancada, monitores verdes, frascos, porta de vidro ao fundo
    px(0, 0, W, H, "#1c2733");
    for (let y = 0; y < 120; y += 12) for (let x = (y / 12) % 2 ? 0 : 8; x < W; x += 16) px(x + sh, y, 15, 11, "#223040");
    px(0, 120, W, 60, "#141a22");
    for (let x = 0; x < W; x += 20) px(x + sh, 120, 1, 60, "#1b222c");
    px(0, 119, W, 2, "#3a4a5a");
    // janela de vidro com a placa do instituto
    px(206 + sh, 22, 96, 62, "#0e1620"); px(206 + sh, 22, 96, 2, "#5a6a7a"); px(206 + sh, 82, 96, 2, "#5a6a7a"); px(253 + sh, 22, 2, 62, "#5a6a7a");
    px(214 + sh, 30, 30, 4, "#2a3a4a"); px(262 + sh, 40, 30, 4, "#2a3a4a");
    px(40 + sh, 14, 120, 14, "#0a0f14"); g.fillStyle = "#7dc8ff"; g.font = "8px monospace"; g.fillText("INSTITUTO BUTANTAN", 46 + sh, 24);
    // bancada com monitores e rádio
    px(20 + sh, 96, 170, 8, "#5a6470"); px(24 + sh, 104, 4, 16, "#3a424c"); px(182 + sh, 104, 4, 16, "#3a424c");
    for (let i = 0; i < 3; i++) {
      const x = 30 + i * 44 + sh;
      px(x, 66, 36, 26, "#0a0f14"); px(x + 2, 68, 32, 22, "#0d2a18");
      for (let k = 0; k < 4; k++) px(x + 4, 71 + k * 5, 8 + ((t * 9 + i * 7 + k * 3) % 20), 2, "#3ac46a");
      px(x + 15, 92, 6, 4, "#2a3038");
    }
    // frascos
    for (let i = 0; i < 5; i++) { px(160 + i * 6 + sh, 84, 4, 12, ["#ff4a3a", "#7dff6a", "#7dc8ff", "#ffd84a", "#c86aff"][i]); px(160 + i * 6 + sh, 82, 4, 2, "#ddd"); }
    // microfone
    px(118 + sh, 86, 2, 10, "#888"); px(116 + sh, 82, 6, 5, "#333");
  }
  function passo(now) {
    if (!on) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
    const boom = t > BOOM, k = boom ? Math.max(0, 1 - (t - BOOM) / 1.2) : 0;
    const sh = boom && t < BOOM + 1.6 ? Math.round((Math.random() - 0.5) * 6 * (k + 0.3)) : 0;
    cenario(sh);
    // o doutor: sentado ao microfone, levanta na explosão e sai correndo pela direita
    const O = looks.otavio;
    let x = 108, anim = "Idle", fr = (t * 6 | 0) % 6, face = 1;
    if (t > BOOM + 0.6) { const r = t - (BOOM + 0.6); anim = "Run"; fr = (t * 14 | 0) % 12; x = 108 + r * 95; }
    else if (boom) { anim = "Idle"; face = -1; }
    if (x < W + 30) {
      g.save();
      if (face < 0) { g.translate(x * 2, 0); g.scale(-1, 1); }
      try { rigDrawFrame(g, x, 142, O.look, O.eq, anim, fr, 1, { aura: false }); } catch (e) {}
      g.restore();
    }
    // explosão pela porta de vidro
    if (t > BOOM && t < BOOM + 0.25) { try { SFX.explode(0); } catch (e) {} }
    if (boom && parts.length < 140 && t < BOOM + 1) for (let i = 0; i < 8; i++) parts.push({ x: 254 + (Math.random() - 0.5) * 30, y: 54 + (Math.random() - 0.5) * 30, vx: (Math.random() - 0.7) * 160, vy: (Math.random() - 0.6) * 120, l: 0.6 + Math.random() * 0.9, c: Math.random() < 0.5 ? "#ffd84a" : Math.random() < 0.5 ? "#ff7a2a" : "#5a5a5a" });
    for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 40 * dt; p.l -= dt; if (p.l > 0) px(p.x, p.y, 3, 3, p.c); }
    parts = parts.filter((p) => p.l > 0);
    if (boom) { g.globalAlpha = Math.min(0.85, k); px(0, 0, W, H, "#fff1c8"); g.globalAlpha = 1; }
    if (t > BOOM + 0.4) { g.globalAlpha = 0.35; px(206, 22, 96, 62, "#ff7a2a"); g.globalAlpha = 1; }
    // chiado do rádio: a tela vira estática no fim
    if (t > 24.6) {
      const n = Math.min(1, (t - 24.6) / 1.2);
      for (let i = 0; i < 900 * n; i++) px(Math.random() * W, Math.random() * H, 2, 1, Math.random() < 0.5 ? "#ddd" : "#222");
      if (t > 25.6) { g.fillStyle = "rgba(0,0,0," + Math.min(0.85, (t - 25.6) / 2) + ")"; g.fillRect(0, 0, W, H); }
      if (t > 25.2 && t < 28.2) { g.fillStyle = "#ff4a3a"; g.font = "10px monospace"; g.fillText("SINAL PERDIDO", 120, 94); }
    }
    // moldura de "transmissão"
    g.fillStyle = "#ff4a3a"; if ((t * 2 | 0) % 2 && t < 24.6) g.fillRect(8, 8, 5, 5);
    g.fillStyle = "#ddd"; g.font = "7px monospace"; if (t < 24.6) g.fillText("AO VIVO · SÃO PAULO", 16, 13);
    const L = ROT.find((r) => t >= r[0] && t < r[1]);
    const sub = $("hiCena").querySelector(".ceSub");
    const s = L ? (L[2] ? `<b>${L[2]}</b>` : "") + L[3] : "";
    if (sub._s !== s) { sub._s = s; sub.innerHTML = s; }
    if (t >= FIM) return acaba();
    raf = requestAnimationFrame(passo);
  }
  return { butantan, fecha: () => { if (on) acaba(); }, get on() { return on; } };
})();
