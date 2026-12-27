  // ---------- Realtime (reserva + avisos instantâneos da sala) ----------
  // O plano grátis do Supabase aguenta 100 mensagens por segundo no jogo todo, contando cada envio e cada recebimento, e derruba
  // todo mundo quando passa. Por isso o teto por aparelho cai com o tamanho da sala (T.rt).
  const nSala = () => Math.max(2, Math.min(3, (st.L && st.L.members.length) || (st.members || []).length || 2));
  const rtT = () => T.rt[nSala()];
  function RT(secret) {
    const o = { ws: null, ok: 0, ref: 1, topic: "realtime:qz-" + secret, hb: 0, hbW: 0, q: [], sent: [], dead: 0, vez: 0, volta: 0, tok: "", onmsg: null };
    const cru = (event, payload, topic) => { try { o.ws.send(JSON.stringify({ topic: topic || o.topic, event, payload, ref: String(o.ref++), join_ref: "1" })); return true; } catch (e) { return false; } };
    // caiu: solta o que sobrou e tenta de novo, primeiro logo e depois mais espaçado
    function cai(ws) {
      if (ws && o.ws !== ws) return;
      const v = o.ws;
      o.ws = null; o.ok = 0;
      clearInterval(o.hb); clearTimeout(o.hbW); o.hbW = 0;
      if (v) { v.onclose = v.onmessage = v.onopen = null; try { v.close(); } catch (e) {} }
      if (o.dead) return;
      clearTimeout(o.volta);
      o.volta = setTimeout(o.open, Math.min(8000, 300 * Math.pow(2, o.vez++)) + Math.random() * 300);
    }
    // batida com resposta: conexão meio morta (troca de Wi-Fi para 4G) não avisa que fechou, só para de responder
    o.confere = (prazo) => {
      if (!o.ws) { if (!o.dead) { clearTimeout(o.volta); o.vez = 0; o.open(); } return; }
      if (o.ws.readyState !== 1) return;
      const ws = o.ws;
      cru("heartbeat", {}, "phoenix");
      if (!o.hbW || prazo) { clearTimeout(o.hbW); o.hbW = setTimeout(() => cai(ws), prazo || 6000); }
      // o token vale uma hora: sem renovar, o servidor fecha o canal no meio da partida
      NET.token().then((t) => { if (t !== o.tok && o.ws === ws && o.ok) { o.tok = t; cru("access_token", { access_token: t }); } }, () => {});
    };
    o.open = () => {
      if (o.dead || o.ws || o.abre) return;
      o.abre = 1;
      NET.token().then((tok) => {
        o.abre = 0;
        if (o.dead || o.ws) return;
        const u = NET.URL.replace(/^http/, "ws") + "/realtime/v1/websocket?apikey=" + encodeURIComponent(NET.KEY) + "&vsn=1.0.0";
        let ws;
        try { ws = new WebSocket(u); } catch (e) { return cai(); }
        o.ws = ws;
        o.hbW = setTimeout(() => cai(ws), 10000); // não abriu nem entrou no canal
        ws.onopen = () => {
          o.tok = tok;
          cru("phx_join", { config: { broadcast: { self: false, ack: false }, presence: { key: "" }, private: false }, access_token: tok });
          clearInterval(o.hb);
          o.hb = setInterval(() => o.confere(), 10000);
        };
        ws.onmessage = (ev) => {
          let m;
          try { m = JSON.parse(ev.data); } catch (e) { return; }
          const p = m.payload || {};
          if (m.topic === "phoenix") { if (o.ok) { clearTimeout(o.hbW); o.hbW = 0; } return; }
          if (m.topic !== o.topic) return;
          if (m.event === "broadcast") { if (o.onmsg) o.onmsg(p.payload); }
          else if (m.event === "phx_error" || m.event === "phx_close" || (m.event === "phx_reply" && p.status === "error" && !o.ok) || (m.event === "system" && p.status === "error")) cai(ws);
          else if (m.event === "phx_reply" && p.status === "ok" && !o.ok) {
            o.ok = 1; o.vez = 0;
            clearTimeout(o.hbW); o.hbW = 0;
            const q = o.q; o.q = [];
            q.forEach(o.send);
          }
        };
        ws.onclose = () => cai(ws);
        ws.onerror = () => {};
      }, () => { o.abre = 0; cai(); });
    };
    o.send = (msg) => {
      const solta = msg.k === "S" || msg.k === "P" || msg._l;
      // mensagem numerada (_q) não entra na fila: quem mandou repete até o outro confirmar
      if (!o.ok || !o.ws || o.ws.readyState !== 1) { if (o.q.length < 30 && !solta && !msg._q && msg.k !== "ping" && msg.k !== "pong") o.q.push(msg); return false; }
      const t = now();
      while (o.sent.length && t - o.sent[0] > 1000) o.sent.shift();
      if (solta && o.sent.length >= rtT().max) return false;
      o.sent.push(t);
      return cru("broadcast", { type: "broadcast", event: "m", payload: msg });
    };
    o.close = () => { o.dead = 1; clearTimeout(o.volta); cai(); };
    o.open();
    return o;
  }

  // ---------- conexão com um parceiro (o anfitrião chama, o convidado atende) ----------
  // Dois caminhos: direto (WebRTC) e pelo servidor (Realtime). Quem escolhe é a resposta do ping que vai e volta pelo próprio caminho
  // direto: o navegador ainda diz "aberto" por muitos segundos depois que a rede morreu.
  // Mensagem que não pode se perder leva número (_q), quem mandou (_s) e o menor número ainda sem resposta (_b); o outro confirma em _a.
  // Assim ela atravessa queda, reconexão e troca de caminho sem sumir, repetir nem trocar de ordem. Só vale entre aparelhos com isto (v2).
  function Link(slot) {
    const l = { slot, pc: null, u: null, r: null, try: 0, t0: now(), rtt: 0, lastIn: now(), via: "...", sid: Math.random().toString(36).slice(2, 9),
      v2: 0, qo: 0, un: [], rs: "", qi: 0, fora: {}, bom: 0, pong: 0, rele: -1e9, ruimT: 0, pingT: 0, pingR: 0, prox: 0, falhas: 0, am: [], ice: [], sem: 0 };
    const aberto = () => !!(l.r && l.r.readyState === "open");
    l.ok = () => aberto() && !!l.bom;
    l.close = () => { const pc = l.pc; l.pc = l.u = l.r = null; l.bom = 0; try { pc && pc.close(); } catch (e) {} };
    // ping mostrado: o do meio das últimas 5 medidas, para um soluço não virar um número assustador
    function mede(ms) {
      l.am.push(ms); if (l.am.length > 5) l.am.shift();
      l.rtt = Math.max(1, Math.round(l.am.slice().sort((a, b) => a - b)[l.am.length >> 1]));
    }
    const conf = () => [l.rs, l.qi];
    function confirma(m) {
      const a = m._a;
      if (!a) return;
      l.v2 = 1;
      if (a[0] === l.sid) while (l.un.length && l.un[0]._q <= a[1]) l.un.shift();
    }
    // ping e pong respondem pelo mesmo caminho em que chegaram
    l.eco = (m, volta, direto) => {
      if (m.k !== "ping" && m.k !== "pong") return false;
      confirma(m);
      if (m.k === "ping") volta({ k: "pong", d: m.d, _a: conf() });
      else {
        if (direto) l.pong = now();
        if (direto || !l.ok()) mede(now() - m.d);
        if (S.mode === "menu") paint();
      }
      return true;
    };
    l.chega = (m, solta) => {
      confirma(m);
      const q = m._q, s = m._s, b = m._b;
      solta = solta || !!m._l;
      for (const k of ["_q", "_s", "_b", "_a", "_aa", "_l", "to", "fr"]) delete m[k];
      if (q == null) return recv(m, slot, solta);
      const pega = (n) => { const x = l.fora[n]; delete l.fora[n]; if (x) recv(x, slot); };
      if (s !== l.rs) { l.rs = s; l.qi = b - 1; l.fora = {}; }
      while (l.qi < b - 1) pega(++l.qi); // o outro desistiu das mais velhas
      if (q <= l.qi) return;
      l.fora[q] = m;
      while (l.fora[l.qi + 1]) pega(++l.qi);
    };
    function wire(ch, pc) {
      ch.onmessage = (e) => {
        if (st.links[slot] !== l) return;
        l.lastIn = now(); st.rx = (st.rx || 0) + e.data.length;
        let m; try { m = JSON.parse(e.data); } catch (x) { return; }
        if (!l.eco(m, (p) => { try { ch.send(JSON.stringify(p)); } catch (x) {} }, 1)) l.chega(m, ch.label === "u");
      };
      ch.onopen = () => { if (ch.label !== "r" || l.pc !== pc) return; l.pong = now(); l.falhas = 0; l.am = []; l.pingT = 0; muda(1); };
    }
    // trocou de caminho: o que ficou sem resposta vai de novo pelo outro
    function muda(v) {
      if (!!l.bom === !!v) return;
      l.bom = v ? 1 : 0; l.am = [];
      l.via = v ? "direto" : "servidor";
      l.repete(v ? 60 : 6); // pelo servidor vai aos poucos, por causa do teto de mensagens
      if (v && l.avisou && live()) UI.toast("CONEXÃO DIRETA VOLTOU", "#7dff6a");
      l.avisou = 0; l.ruimT = now();
      paint();
    }
    l.repete = (n) => { const t = now(); for (const m of l.un.slice(0, n)) { m._t = t; l.manda(m); } };
    function esperaIce(pc) {
      return new Promise((res) => {
        if (pc.iceGatheringState === "complete") return res();
        // com o canal da sala aberto, os endereços que demoram seguem depois (kind "ice")
        const t = setTimeout(res, st.rt && st.rt.ok ? 1200 : 2500);
        const fim = (ms) => { clearTimeout(t); setTimeout(res, ms); };
        pc.addEventListener("icegatheringstatechange", () => { if (pc.iceGatheringState === "complete") fim(0); });
        pc.addEventListener("icecandidate", (e) => { if (e.candidate && / typ srflx/.test(e.candidate.candidate)) fim(100); });
      });
    }
    function mk() {
      l.close();
      let pc;
      try { pc = new RTCPeerConnection({ iceServers: T.ice }); } catch (e) { l.sem = 1; l.via = "servidor"; return null; }
      l.pc = pc; l.t0 = now(); l.ice = []; l.disc = 0;
      pc.addEventListener("icecandidate", (e) => { if (e.candidate && pc.foi && l.pc === pc) sinalRT(slot, "ice", { id: pc.foi, c: e.candidate.toJSON() }); });
      pc.ondatachannel = (e) => { if (e.channel.label === "u") l.u = e.channel; else l.r = e.channel; wire(e.channel, pc); };
      pc.onconnectionstatechange = () => {
        if (l.pc !== pc) return;
        const c = pc.connectionState;
        l.disc = c === "disconnected" ? now() : 0;
        if (c === "failed" || c === "closed") { muda(0); l.via = "servidor"; paint(); }
      };
      return pc;
    }
    const poeIce = () => { const L = l.ice; l.ice = []; for (const c of L) l.pc.addIceCandidate(c).catch(() => {}); };
    l.call = () => {
      const pc = mk();
      if (!pc) return;
      const n = ++l.try, id = l.sid + "-" + n;
      l.id = id;
      l.u = pc.createDataChannel("u", { ordered: false, maxRetransmits: 0 });
      l.r = pc.createDataChannel("r", { ordered: true });
      wire(l.u, pc); wire(l.r, pc);
      pc.createOffer().then((o) => pc.setLocalDescription(o)).then(() => esperaIce(pc)).then(() => {
        if (l.pc !== pc) return;
        signal(slot, "offer", { n, id, sdp: pc.localDescription.sdp });
        pc.foi = id;
      }).catch(() => { l.via = "servidor"; });
    };
    l.answer = (b) => {
      if (b.id && b.id === l.id) return; // a mesma chamada chega pelo canal da sala e pelo banco
      const pc = mk();
      if (!pc) return;
      l.id = b.id;
      pc.setRemoteDescription({ type: "offer", sdp: b.sdp }).then(() => { if (l.pc === pc) { l.pode = pc; poeIce(); } return pc.createAnswer(); }).then((a) => pc.setLocalDescription(a)).then(() => esperaIce(pc)).then(() => {
        if (l.pc !== pc) return;
        signal(slot, "answer", { n: b.n, id: b.id, sdp: pc.localDescription.sdp });
        pc.foi = b.id;
      }).catch(() => { l.via = "servidor"; });
    };
    l.got = (b) => {
      const pc = l.pc;
      if (pc && b.n === l.try && (!b.id || b.id === l.id) && pc.signalingState === "have-local-offer") pc.setRemoteDescription({ type: "answer", sdp: b.sdp }).then(() => { if (l.pc === pc) { l.pode = pc; poeIce(); } }).catch(() => {});
    };
    l.gelo = (b) => { if (!l.pc || !b.c || b.id !== l.id) return; l.ice.push(b.c); if (l.pode === l.pc) poeIce(); };
    l.send = (msg, unrel) => {
      const m = Object.assign({}, msg);
      if (unrel) m._l = 1;
      else if (l.v2) {
        m._q = ++l.qo; m._s = l.sid; m._t = now();
        l.un.push(m);
        if (l.un.length > 600) l.un.shift();
      }
      return l.manda(m, unrel);
    };
    l.manda = (m, unrel) => {
      if (l.v2) { m._a = conf(); if (m._q) m._b = l.un.length ? l.un[0]._q : m._q; }
      const srv = st.rt && st.rt.ok;
      if (l.ok() || (aberto() && !srv)) {
        const ch = unrel && l.u && l.u.readyState === "open" ? l.u : l.r;
        // rede entupida: foto velha na fila só aumenta o atraso
        if (unrel && ch.bufferedAmount > 12000) return false;
        try { const j = JSON.stringify(m, (k, v) => k === "_t" ? void 0 : v); ch.send(j); st.tx = (st.tx || 0) + j.length; st.txN = (st.txN || 0) + 1; return true; } catch (e) {}
      }
      if (!st.rt) return false;
      const c = Object.assign({}, m, { to: slot, fr: st.me }); delete c._t;
      return st.rt.send(c);
    };
    // roda sempre: mede os dois caminhos, escolhe um, repete o que ficou sem resposta e refaz a conexão que caiu
    l.passo = (t) => {
      const joga = !!st.match, pc = l.pc, srv = st.rt && st.rt.ok, ouve = t - l.rele < 3000;
      if (aberto() && t > l.pingT) {
        l.pingT = t + (joga ? 500 : 1500);
        const ch = l.u && l.u.readyState === "open" ? l.u : l.r;
        try { ch.send(JSON.stringify({ k: "ping", d: t, _a: conf() })); } catch (e) {}
      }
      if (aberto()) muda(t - l.pong < (joga ? 2500 : 6000)); else if (l.bom) muda(0);
      if (!l.bom && srv && t > l.pingR) { l.pingR = t + 2000; st.rt.send({ k: "ping", d: t, _a: conf(), to: slot, fr: st.me }); }
      if (l.un.length && t - l.un[0]._t > (l.bom ? 3000 : joga ? 1500 : 3500)) l.repete(l.bom ? 60 : 6);
      if (!l.bom && joga && !l.avisou && l.pong && ouve && t - l.ruimT > 2000) { l.avisou = 1; UI.toast("CONEXÃO DIRETA CAIU · SEGUINDO PELO SERVIDOR", "#ff9a3c"); }
      if (l.bom || l.sem) return;
      if (l.via === "..." && t - l.t0 > T.dcWait) l.via = "servidor";
      const c = pc && pc.connectionState;
      // o outro lado parado (carregando a fase, aplicativo em segundo plano) não é conexão caída: só refaz se a rede disse que caiu ou se ele responde pelo servidor
      const caiu = !pc || c === "failed" || c === "closed" || (l.r && /clos/.test(l.r.readyState)) || (l.disc && t - l.disc > 2500) ||
        (aberto() ? ouve && t - l.pong > 5000 : t - l.t0 > T.dcWait);
      if (!caiu || t < l.prox) return;
      if (isHost()) { l.prox = t + T.volta[Math.min(l.falhas++, T.volta.length - 1)]; l.call(); }
      else if (pc) { l.prox = t + 5000; sinalRT(slot, "pede", {}); }
    };
    // a rede do aparelho mudou: não espera os 2,5 s para desconfiar
    l.duvida = () => { const t = now(); l.pong = Math.min(l.pong, t - 1300); l.pingT = l.pingR = l.prox = 0; l.falhas = 0; };
    return l;
  }
  // a conversa que monta a conexão vai pelo canal da sala (na hora) e pelo banco (se o canal estiver fora ou o outro estiver em versão antiga)
  function sinalRT(to, kind, b) { if (st.rt) st.rt.send({ k: "sg", kind, b, to, fr: st.me }); }
  function signal(to, kind, b) {
    sinalRT(to, kind, b);
    NET.rpc("lobby_signal", { p_lobby: st.id, p_to: to, p_kind: kind, p_body: JSON.stringify(b) }).catch(() => {});
  }
  function sinal(from, kind, b) {
    if (!b || typeof b !== "object" || (!isHost() && from !== 0)) return;
    const l = isHost() ? st.links[from] : link(0);
    if (!l) return;
    if (kind === "offer" && !isHost()) l.answer(b);
    else if (kind === "answer" && isHost()) l.got(b);
    else if (kind === "ice") l.gelo(b);
    else if (kind === "pede" && isHost() && now() - l.t0 > 4000) { l.falhas = 0; l.prox = now() + T.volta[0]; l.call(); }
  }
  function onSignals(list) {
    for (const s of list || []) {
      let b = null;
      try { b = JSON.parse(s.body); } catch (e) { continue; }
      sinal(s.from, s.kind, b);
    }
  }
  function link(slot) {
    return st.links[slot] || (st.links[slot] = Link(slot));
  }
  // o anfitrião abre conexão com cada convidado; quem refaz a que caiu é o passo() de cada uma
  function keepLinks() {
    if (!st.L) return;
    const slots = st.L.members.map((m) => m.slot).filter((s) => s !== st.me);
    // no meio da partida ninguém é solto porque o servidor o esqueceu: quem ficou 40 s sem internet pode voltar
    if (!st.match) for (const k in st.links) if (!slots.includes(+k)) { st.links[k].close(); delete st.links[k]; }
    if (!isHost()) { if (slots.includes(0)) link(0); return; }
    for (const s of slots) link(s);
  }
  function passos() {
    const t = now(), d = t - (st.passoT || t);
    st.passoT = t;
    // este aparelho ficou parado (carregando, aplicativo em segundo plano): o silêncio foi daqui, não dos outros
    if (d > 1000) {
      for (const k in st.links) { const l = st.links[k]; l.pong = Math.min(t, l.pong + d); l.lastIn = Math.min(t, l.lastIn + d); l.pingT = 0; }
      st.lastSnapAt = Math.min(t, st.lastSnapAt + d);
      for (const b of S.bots || []) if (b.remote) b.lastIn = Math.min(t, b.lastIn + d);
      if (st.rt) st.rt.confere(4000);
    }
    for (const k in st.links) st.links[k].passo(t);
  }
  function redeMudou() {
    if (!st.id && !st.match) return;
    if (st.rt) st.rt.confere(2500);
    for (const k in st.links) st.links[k].duvida();
    st.busy = 0; st.pollT = 0;
  }
  addEventListener("online", redeMudou);
  try { navigator.connection && navigator.connection.addEventListener && navigator.connection.addEventListener("change", redeMudou); } catch (e) {}
  // manda pra um parceiro (ou pra todos com to = -1). O convidado só fala com o anfitrião; o anfitrião repassa.
  function send(to, msg, unrel) {
    if (to === -1) {
      if (isHost()) { for (const k in st.links) st.links[k].send(msg, unrel); }
      else link(0).send(Object.assign({}, msg, { fw: -1 }), unrel);
      return;
    }
    if (isHost()) { const l = st.links[to]; if (l) l.send(msg, unrel); }
    else link(0).send(to === 0 ? msg : Object.assign({}, msg, { fw: to }), unrel);
  }
  function viaRelay() {
    for (const k in st.links) if (!st.links[k].ok()) return true;
    return false;
  }
  function onRT(m) {
    if (!m || m.fr == null || m.fr === st.me) return;
    if (m.to !== st.me && !(m.to === -1 && m.fr === 0)) return;
    const l = st.links[m.fr] || (isHost() || m.fr !== 0 ? null : link(0));
    if (!l) return;
    l.lastIn = l.rele = now();
    if (m.k === "sg") return sinal(m.fr, m.kind, m.b);
    if (l.eco(m, (p) => { p.to = l.slot; p.fr = st.me; if (st.rt) st.rt.send(p); }, 0)) return;
    if (m._aa) m._a = m._aa[st.me];
    l.chega(m);
  }

