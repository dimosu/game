// ==== TELAS EM TODO MONITOR v29.98 ====
// 1) escala: --auto, --auto2, --auto3 e --vz contínuas, pela área do jogo (resolução / escala do Windows / janela).
// 2) ROLA: todo menu com mais coisa do que cabe ganha barra, setas ▲▼ (clicar rola, segurar continua) e roda do mouse,
//    mesmo com o ponteiro fora do painel. As setas somem no começo e no fim: esse é o limite.
// Só muda a tela de quem joga, nada vai pela rede.
window.ROLA = (() => {
  // referência: 1920 x 1080 = 1,75. Vale o lado que aperta primeiro, então ultrawide não estoura a altura.
  const LARG = 1097, ALT = 617, TETO = 4;
  function escala() {
    const w = innerWidth, h = innerHeight, cel = h <= 500 || w < 1000;
    const a = cel ? 1 : Math.max(1, Math.min(TETO, w / LARG, h / ALT)), R = document.documentElement.style;
    R.setProperty("--auto", a.toFixed(3));
    R.setProperty("--auto2", (1 + (a - 1) * 0.467).toFixed(3));
    R.setProperty("--auto3", Math.max(1, a / 1.25).toFixed(3));
    R.setProperty("--vz", Math.max(1, a / 1.35).toFixed(3));
  }
  escala();
  addEventListener("resize", escala);

  // telas que podem rolar; os três editores (mapas, armas, roupas) têm rolagem própria
  const RAIZ = ".screen,#shop,#vstScr,#armScr,#ntScr,#zhOv,#zpOv,#pfOther,#dyOv,#dsOv,#shOv,#lootFx,#perkMenu";
  const FORA = "#mzScr,#stuScr,#arEst,#hudEdit,#game";
  const MIN = 90, FOLGA = 6; // altura mínima da lista e sobra mínima para valer uma seta
  const rolaY = (e) => /auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollHeight - e.clientHeight > FOLGA;
  const rolaX = (e) => /auto|scroll/.test(getComputedStyle(e).overflowX) && e.scrollWidth - e.clientWidth > FOLGA;
  /** Listas que rolam para cima e para baixo na tela que está na frente. */
  function listas() {
    const L = [];
    for (const r of document.querySelectorAll(RAIZ)) {
      if (!r.clientHeight) continue;
      for (const e of [r, ...r.querySelectorAll("*")]) {
        if (e.scrollHeight - e.clientHeight <= FOLGA || e.clientHeight < 40 || !rolaY(e)) continue;
        const b = e.getBoundingClientRect();
        if (b.height < MIN || b.width < MIN) continue;
        const t = document.elementFromPoint(Math.min(innerWidth - 2, Math.max(1, b.left + b.width / 2)), Math.min(innerHeight - 2, Math.max(1, b.top + b.height / 2)));
        if (t && (e.contains(t) || t.classList.contains("rolaB"))) L.push([e, b]);
      }
    }
    return L;
  }

  const setas = []; // [▲, ▼] por lista, reaproveitadas
  let atuais = [];
  function seta(cima) {
    const b = document.createElement("button");
    b.type = "button"; b.tabIndex = -1; b.className = "rolaB hidden" + (cima ? " cima" : "");
    b.setAttribute("aria-label", cima ? "Subir" : "Descer");
    // animação própria: no celular o fim do toque cortava a rolagem suave do navegador
    let falta = 0, preso = 0, quadro = 0;
    const passo = () => {
      quadro = 0;
      const e = b.alvo;
      if (!e) { falta = preso = 0; return; }
      if (preso && performance.now() - preso > 300) falta = Math.max(falta, 90);
      const d = Math.min(falta, Math.max(2, falta * 0.2)), antes = e.scrollTop;
      e.scrollTop = antes + (cima ? -d : d); falta -= d;
      if (Math.abs(e.scrollTop - antes) < 0.5) falta = 0; // chegou no limite
      if (falta > 1 || preso) quadro = requestAnimationFrame(passo);
    };
    const anda = () => { if (!b.alvo) return; falta += Math.max(60, b.alvo.clientHeight * 0.6); if (!quadro) quadro = requestAnimationFrame(passo); };
    const solta = () => { preso = 0; };
    b.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); preso = performance.now(); anda(); });
    for (const ev of ["pointerup", "pointerleave", "pointercancel"]) b.addEventListener(ev, solta);
    b.addEventListener("click", (e) => { e.stopPropagation(); if (!e.detail) anda(); });
    document.body.append(b);
    return b;
  }
  function pinta() {
    for (const [e] of atuais) if (e.scrollHeight - e.clientHeight <= FOLGA) e.classList.remove("rola"); // passou a caber tudo
    atuais = S.mode === "play" && !S.shopOpen ? [] : listas();
    atuais.forEach(([e, r], i) => {
      e.classList.add("rola");
      const p = setas[i] = setas[i] || [seta(1), seta(0)], sobra = e.scrollHeight - e.clientHeight - e.scrollTop;
      // cabeçalho e botões presos no painel: a seta fica na beira do que rola, sem tampar os dois
      let topo = r.top, pe = r.bottom;
      for (const f of e.querySelectorAll("h3,.overT,.row,.lbHead,.lbFoot,.mzFoot")) {
        if (getComputedStyle(f).position !== "sticky") continue;
        const q = f.getBoundingClientRect();
        if (q.top + q.height / 2 < r.top + r.height / 2) topo = Math.max(topo, q.bottom); else pe = Math.min(pe, q.top);
      }
      p[0].classList.toggle("hidden", e.scrollTop <= FOLGA);
      p[1].classList.toggle("hidden", sobra <= FOLGA);
      for (const b of p) { b.alvo = e; b.style.left = Math.round(r.left + r.width / 2 - b.offsetWidth / 2) + "px"; }
      p[0].style.top = Math.round(Math.max(0, topo)) + "px";
      p[1].style.top = Math.round(Math.min(innerHeight, pe) - p[1].offsetHeight) + "px";
    });
    for (let i = atuais.length; i < setas.length; i++) for (const b of setas[i]) { b.classList.add("hidden"); b.alvo = null; }
  }
  let ped = 0;
  const pede = () => { if (!ped) ped = requestAnimationFrame(() => { ped = 0; try { pinta(); } catch (e) {} }); };
  document.addEventListener("scroll", pede, { capture: true, passive: true });
  addEventListener("resize", pede);
  for (const ev of ["click", "keyup"]) document.addEventListener(ev, () => { pede(); setTimeout(pede, 350); }, true);
  setInterval(() => { if (!document.hidden && !(S.mode === "play" && !S.shopOpen && !atuais.length)) pede(); }, 500);

  // roda do mouse
  document.addEventListener("wheel", (e) => {
    if (e.defaultPrevented || e.ctrlKey || !e.deltaY || S.mode === "play" && !S.shopOpen) return;
    const t = e.target;
    if (!t.closest || t.closest(FORA)) return;
    const d = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaMode === 2 ? e.deltaY * innerHeight * 0.8 : e.deltaY;
    let lado = null;
    for (let x = t; x && x !== document.body; x = x.parentElement) {
      if (rolaY(x)) return; // o navegador já rola
      if (!lado && rolaX(x)) lado = x;
    }
    // fileira que só anda para o lado: a roda anda nela
    if (lado) {
      const max = lado.scrollWidth - lado.clientWidth;
      if (d > 0 ? lado.scrollLeft < max - 2 : lado.scrollLeft > 2) { e.preventDefault(); lado.scrollBy({ left: Math.sign(d) * Math.max(Math.abs(d), lado.clientWidth * 0.4), behavior: "smooth" }); }
      return;
    }
    // ponteiro fora do painel: rola a maior lista da tela
    const L = listas().sort((a, b) => b[1].width * b[1].height - a[1].width * a[1].height)[0];
    if (L) { e.preventDefault(); L[0].scrollTop += d; }
  }, { passive: false });
  return { escala, listas, pinta };
})();
