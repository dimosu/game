/* ==== FUNDO v29.57: a janela que mexe só no fundo do cômodo ====
   Nada aqui toca em parede, chão, peça ou zumbi: só no campo fd do cômodo e no céu do mapa. */
(() => {
  const ED = MAPA.editor, E = ED.E, { h, botao, campo, escolha, regua, corI, muda, refaz, foto, diz, folha, desfaz, refazer } = ED.api, clone = (q) => JSON.parse(JSON.stringify(q));
  const Q = { on: 0, sala: 0, aba: "prontos", cam: 0, frente: 1, sel: -1, raiz: null, cv: null, painel: null, raf: 0, t0: 0, vw: 640 };
  const MINI = new Map();
  let fila = [], anda = 0;
  /** Miniaturas uma a uma, para a janela abrir na hora. */
  function mini(cv, fd) {
    const ch = E.j.periodo + JSON.stringify(fd), pinta = (f) => { const x = cv.getContext("2d"); cv.width = f.width; cv.height = f.height; x.drawImage(f, 0, 0); };
    if (MINI.has(ch)) return pinta(MINI.get(ch));
    fila.push(() => { if (!cv.isConnected) return; const f = FUNDO.previa(fd, E.j.periodo); MINI.set(ch, f); pinta(f); });
    if (!anda) { anda = 1; const vai = () => { const q = fila.shift(); if (!q || !Q.on) { anda = 0; fila = []; return; } try { q(); } catch (e) { console.warn("fundo mini", e); } setTimeout(vai, 0); }; setTimeout(vai, 0); }
  }
  const sala = () => E.j.salas[Q.sala], fora = (s) => MAPA.ehFora(s);
  /** Paisagem em que este cômodo está: ele e os vizinhos de fundo igual. */
  function grupo() { const G = (E.mm.fds || []).find((g) => Q.sala >= g.a && Q.sala <= g.b); if (G) return G; const r = E.mm.rooms[Q.sala]; return { a: Q.sala, b: Q.sala, x0: r.x0, x1: r.x1, fd: null }; }
  const base = () => clone(sala().fd || Object.assign({ s: 1 + (Math.random() * 9999 | 0) }, FUNDO.PRONTOS[0].fd));
  /** Troca o fundo do grupo inteiro. sem = não guarda no desfazer (arrasto e barra). */
  function troca(fn, sem) {
    const G = grupo(), f = base(), n = fn(f) || f, faz = () => { for (let i = G.a; i <= G.b; i++) E.j.salas[i].fd = FUNDO.limpa(n); };
    if (sem) { faz(); refaz(); } else muda(faz);
  }
  const vivo = (fn) => (v) => troca((f) => { fn(f, v); }, 1);

  function abre(i) {
    if (!fora(E.j.salas[i])) return diz("Cômodo fechado não mostra o fundo. Escolha uma rua, um quintal ou outro lugar aberto.", 1);
    fecha(1);
    Object.assign(Q, { on: 1, sala: i, sel: -1, t0: performance.now(), aba: sala_(i).fd ? Q.aba : "prontos" });
    const raiz = Q.raiz = h("div"), t = h("div", "mzTop"), c = h("div", "fdCorpo"), tela = h("div", "fdTela"), lado = h("div", "fdLado"), ab = h("div", "fdAbas"), pn = Q.painel = h("div", "fdPainel"), cv = Q.cv = h("canvas");
    raiz.id = "fdScr";
    const fr = botao("", () => { Q.frente = (Q.frente + 2) % 3; rotulo(); }), rotulo = () => { fr.textContent = ["SÓ O FUNDO", "RUA NA FRENTE", "RUA CLARINHA"][Q.frente]; };
    rotulo(); fr.title = "Mostra ou esconde a rua, só para enxergar melhor o fundo"; fr.id = "fdFrente";
    const nome = h("span", "fdNome", "FUNDO: " + E.j.salas[i].nome.toUpperCase()), ok = botao("PRONTO", () => fecha(), "go"); ok.id = "fdOk";
    t.append(nome, botao("↶", () => { desfaz(); pinta(); }), botao("↷", () => { refazer(); pinta(); }), fr, ok);
    for (const [k, n] of [["prontos", "PRONTOS"], ["longe", "LONGE"], ["meio", "MEIO"], ["perto", "PERTO"], ["pecas", "PEÇAS"], ["ceu", "CÉU"], ["ajuste", "AJUSTES"]]) { const b = botao(n, () => { Q.aba = k; pinta(); }); b.dataset.k = k; ab.append(b); }
    tela.append(cv); lado.append(ab, pn); c.append(tela, lado); raiz.append(t, c); document.getElementById("mzScr").append(raiz);
    const r = E.mm.rooms[i]; Q.vw = 640; Q.cam = (r.x0 + r.x1) / 2;
    cv.addEventListener("pointerdown", baixa); cv.addEventListener("pointermove", mexe); cv.addEventListener("pointerup", solta); cv.addEventListener("pointercancel", solta);
    pinta(); quadro();
  }
  const sala_ = (i) => E.j.salas[i];
  function fecha(q) { if (!Q.on) return; Q.on = 0; fila = []; cancelAnimationFrame(Q.raf); if (Q.raiz) Q.raiz.remove(); Q.raiz = null; ED.pinta(1); if (!q) ED.guarda(); }

  // ---------------------------------------------------------------- painel
  function pinta() {
    if (!Q.on) return;
    if (Q.sala >= E.j.salas.length) return fecha();
    const P = Q.painel, G = grupo(), fd = sala().fd, y = P.dataset.k === Q.aba ? P.scrollTop : 0;
    for (const b of Q.raiz.querySelectorAll(".fdAbas button")) b.classList.toggle("on", b.dataset.k === Q.aba);
    P.innerHTML = ""; P.dataset.k = Q.aba;
    if (G.b > G.a) P.append(h("p", "mzNota", "Este fundo vale para " + (G.b - G.a + 1) + " cômodos seguidos."));
    if (!fd && Q.aba !== "prontos" && Q.aba !== "ceu") P.append(h("p", "mzNota", "Este cômodo usa o fundo do mapa. Mexer aqui cria um fundo só dele."));
    const grade = (L) => { const g = h("div", "fdGrade"); for (const [n, f, on, fn] of L) { const b = h("button", "mzPeca" + (on ? " on" : "")), c = h("canvas"); b.type = "button"; b.title = n; c.width = 200; c.height = 112; b.append(c, h("span", "", n)); b.onclick = () => { try { SFX.click && SFX.click(); } catch (e) {} fn(); }; g.append(b); mini2.push([c, f]); } P.append(g); }, mini2 = [];
    if (Q.aba === "prontos") {
      P.append(linha(botao("SORTEAR", () => { const p = (L) => L[Math.random() * L.length | 0][0]; troca((f) => ({ longe: p(FUNDO.LONGE.slice(1)), meio: p(FUNDO.MEIO), perto: p(FUNDO.PERTO), s: 1 + (Math.random() * 9999 | 0), est: f.est })); pinta(); }, "go"), botao("OUTRA VERSÃO", outra)));
      grade(FUNDO.PRONTOS.map((p) => [p.nome, p.fd, fd && ["longe", "meio", "perto"].every((k) => p.fd[k] === fd[k]) && (p.fd.est || "") === (fd.est || ""), () => { troca((f) => Object.assign({ s: f.s }, clone(p.fd))); Q.sel = -1; pinta(); }]));
    } else if (FUNDO.NOMES.indexOf(Q.aba) >= 0) {
      const n = FUNDO.NOMES.indexOf(Q.aba);
      if (fd) P.append(campo("Subir", regua(fd.dy ? fd.dy[n] : 0, -60, 90, 1, vivo((f, v) => { f.dy = f.dy || [0, 0, 0]; f.dy[n] = v; }))));
      grade(FUNDO.PLANOS[n].map(([k, nome]) => [nome, Object.assign({ longe: "nada", meio: "nada", perto: "nada" }, { [Q.aba]: k }), fd && fd[Q.aba] === k, () => { troca((f) => { f[Q.aba] = k; }); pinta(); }]));
    } else if (Q.aba === "pecas") {
      const i = fd && fd.itens && fd.itens[Q.sel];
      if (i) {
        const D = FUNDO.I[i.t], m = (fn, sem) => troca((f) => { fn(f.itens[Q.sel], f); }, sem), c = h("div", "fdItem");
        c.append(h("b", "", D.nome), campo("Fica", escolha([["0", "Longe"], ["1", "No meio"], ["2", "Perto"]], String(i.n), (v) => { m((q) => { q.n = +v; }); })), campo("Tamanho", escolha(FUNDO.TAMS.map((t) => [String(t[0]), t[1]]), String(i.k || 1), (v) => { m((q) => { q.k = +v; }); })), campo("Altura", regua(322 - i.y, 2, 302, 1, (v) => m((q) => { q.y = 322 - v; }, 1))));
        c.append(linha(botao("VIRAR", () => m((q) => { q.vira = q.vira ? 0 : 1; })), botao("OUTRA VERSÃO", () => m((q) => { q.s = 1 + (Math.random() * 9998 | 0); })), botao("DUPLICAR", () => { if (fd.itens.length >= FUNDO.LIM.itens) return; m((q, f) => { f.itens.push(Object.assign({}, q, { x: q.x + 40 })); }); Q.sel = sala().fd.itens.length - 1; pinta(); }), botao("APAGAR", () => { m((q, f) => { f.itens.splice(Q.sel, 1); }); Q.sel = -1; pinta(); }, "bad")));
        P.append(c);
      } else P.append(h("p", "mzNota", "Toque numa peça para pôr no fundo. Depois arraste ela na tela."));
      grade(Object.values(FUNDO.I).map((D) => [D.nome, { longe: "nada", meio: "nada", perto: "nada", nevoa: 0, itens: [{ t: D.id, x: 0, y: 236, k: D.h > 100 ? 1 : 1.5, n: 1 }] }, 0, () => {
        const nn = fd && fd.itens ? fd.itens.length : 0; if (nn >= FUNDO.LIM.itens) return diz("Este fundo já tem o máximo de peças.", 1);
        troca((f) => { const g = grupo(), p = FUNDO.passo(g.x1 - g.x0, 1); f.itens = (f.itens || []).concat({ t: D.id, x: Math.round((Q.cam - (g.x0 + g.x1) / 2) * p), y: D.y, n: 1, s: 1 + (Math.random() * 9998 | 0) }); }); Q.sel = nn; pinta(); P.scrollTop = 0;
      }]));
    } else if (Q.aba === "ceu") {
      P.append(h("p", "mzNota", "O céu vale para o mapa inteiro."));
      const g = h("div", "fdGrade");
      for (const [k, n] of FUNDO.CEUS) { const b = h("button", "mzPeca" + ((E.j.ceu || "") === k ? " on" : "")), c = h("canvas"); b.type = "button"; c.width = 200; c.height = 112; const s = FUNDO.folhaCeu({ ceu: k, periodo: E.j.periodo }) || ARTIMG[E.j.periodo]; c.getContext("2d").drawImage(s, 0, 0, s.width, s.height * 0.8, 0, 0, 200, 112); b.append(c, h("span", "", n)); b.onclick = () => { muda(() => { if (k) E.j.ceu = k; else delete E.j.ceu; }); pinta(); }; g.append(b); }
      P.append(g);
    } else {
      const f = fd || {};
      P.append(campo("Estado", escolha(CEN.ESTADOS, f.est || "a", (v) => { troca((q) => { q.est = v; }); pinta(); })), campo("Névoa", regua(f.nevoa == null ? 30 : f.nevoa, 0, 100, 1, vivo((q, v) => { q.nevoa = v; }))));
      P.append(campo("Cor por cima", corI(f.cor || "#c0262a", (v) => { troca((q) => { q.cor = v; q.forca = q.forca || 25; }); pinta(); })), campo("Força da cor", regua(f.cor ? f.forca : 0, 0, 80, 1, vivo((q, v) => { q.cor = q.cor || "#c0262a"; q.forca = v; if (!v) delete q.cor; }))));
      P.append(linha(botao("OUTRA VERSÃO", outra), botao("USAR EM TODO O MAPA", () => { const f0 = base(); let n = 0; muda(() => { for (const s of E.j.salas) if (fora(s)) { s.fd = FUNDO.limpa(f0); n++; } }); diz("Fundo usado em " + n + (n > 1 ? " cômodos abertos." : " cômodo aberto.")); pinta(); })));
      if (G.b > G.a) P.append(botao("SEPARAR ESTE CÔMODO DOS VIZINHOS", () => { muda(() => { const q = clone(sala().fd); q.s = 1 + (Math.random() * 9998 | 0); sala().fd = FUNDO.limpa(q); }); pinta(); }));
      if (fd) P.append(botao("VOLTAR AO FUNDO DO MAPA", () => { muda(() => { for (let i = G.a; i <= G.b; i++) delete E.j.salas[i].fd; }); Q.sel = -1; pinta(); }, "bad"));
    }
    for (const [c, f] of mini2) mini(c, f);
    P.scrollTop = y;
  }
  const linha = (...b) => { const l = h("div", "mzLinha"); l.append(...b); return l; };
  function outra() { troca((f) => { f.s = 1 + (Math.random() * 99998 | 0); }); pinta(); }

  // ---------------------------------------------------------------- tela: passeia pelo fundo como a câmera do jogo
  const [low, lx] = mkCanvas(FUNDO.REF, VH);
  let ult = 0;
  function quadro(t) {
    if (!Q.on) return;
    Q.raf = requestAnimationFrame(quadro);
    if (t && t - ult < 45) return;
    ult = t || 0;
    const cv = Q.cv, b = cv.parentElement.getBoundingClientRect(), D = Math.min(2, window.devicePixelRatio || 1), W = Math.max(50, Math.round(b.width * D)), H = Math.max(50, Math.round(b.height * D));
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const G = grupo(), vw = Q.vw = clamp(Math.round(W / H * VH), 200, FUNDO.REF), cam = Math.round(Q.cam - vw / 2), z = Math.min(W / vw, H / VH), x = cv.getContext("2d"), tt = (performance.now() - Q.t0) / 1000;
    lx.setTransform(1, 0, 0, 1, 0, 0); lx.globalAlpha = 1; lx.fillStyle = "#07060a"; lx.fillRect(0, 0, vw, VH);
    const s = FUNDO.folhaCeu(E.j) || ARTIMG[E.j.periodo]; lx.imageSmoothingEnabled = true; if (s && s.width) lx.drawImage(s, 0, 0, s.width, s.height, 0, -40, 900, 506); lx.imageSmoothingEnabled = false;
    if (G.fd) FUNDO.faixa(lx, G, cam, vw, 0, vw, E.j.periodo, tt, 1);
    if (Q.frente) { lx.globalAlpha = Q.frente === 2 ? 0.3 : 1; E.mm.rooms.forEach((r, i) => { if (r.x1 + 60 < cam || r.x0 - 60 > cam + vw) return; const f = folha(i); lx.drawImage(f, Math.round(r.x0 - 60 - cam), 0); }); lx.fillStyle = "#4a4640"; lx.fillRect(0, G0, vw, VH - G0); lx.globalAlpha = 1; }
    const i = G.fd && G.fd.itens && G.fd.itens[Q.sel];
    if (i && Q.aba === "pecas") { const q = FUNDO.caixa(G, i, cam, vw); lx.strokeStyle = (tt * 3 | 0) % 2 ? "#ffd84a" : "#fff"; lx.strokeRect(Math.round(q[0]) + 0.5, Math.round(q[1]) + 0.5, Math.round(q[2]), Math.round(q[3])); }
    x.imageSmoothingEnabled = false; x.fillStyle = "#07060a"; x.fillRect(0, 0, W, H); Q.z = z; Q.ox = (W - vw * z) / 2; Q.oy = (H - VH * z) / 2; x.drawImage(low, 0, 0, vw, VH, Q.ox, Q.oy, vw * z, VH * z);
  }
  let mao = null;
  const ponto = (e) => { const b = Q.cv.getBoundingClientRect(); return { x: ((e.clientX - b.left) * Q.cv.width / b.width - Q.ox) / Q.z, y: ((e.clientY - b.top) * Q.cv.height / b.height - Q.oy) / Q.z }; };
  function baixa(e) {
    const p = ponto(e), G = grupo(), L = G.fd && G.fd.itens || [], cam = Q.cam - Q.vw / 2;
    try { Q.cv.setPointerCapture(e.pointerId); } catch (x) {}
    let a = -1; for (let k = 2; k >= 0 && a < 0; k--) for (let i = L.length - 1; i >= 0; i--) { if (L[i].n !== k) continue; const q = FUNDO.caixa(G, L[i], cam, Q.vw); if (p.x >= q[0] - 4 && p.x <= q[0] + q[2] + 4 && p.y >= q[1] - 4 && p.y <= q[1] + q[3] + 4) { a = i; break; } }
    if (a >= 0) { if (Q.sel !== a || Q.aba !== "pecas") { Q.sel = a; Q.aba = "pecas"; pinta(); } mao = { i: a, x: L[a].x - p.x, y: L[a].y - p.y, foto: 0 }; } else mao = { cam: Q.cam, x: p.x };
  }
  function mexe(e) {
    if (!mao) return;
    const p = ponto(e), G = grupo();
    if (mao.i == null) { Q.cam = clamp(mao.cam - (p.x - mao.x) * 1.6, G.x0, G.x1); return; }
    if (!mao.foto) { mao.foto = 1; foto(); }
    troca((f) => { const q = f.itens[mao.i]; q.x = Math.round(p.x + mao.x); q.y = Math.round(p.y + mao.y); }, 1);
  }
  function solta() { if (mao && mao.foto) pinta(); mao = null; }
  FUNDO.tela = { Q, abre, fecha, pinta };
})();
