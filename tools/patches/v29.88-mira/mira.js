/* ==== MIRA v29.88: o cursor do mouse vira uma mira ====
   É o cursor do próprio navegador com outro desenho (CSS cursor), então anda junto com o mouse, sem atraso.
   - menus: mira redonda; em cima de botão ela fecha e fica amarela;
   - partida: cruz clara; vermelha em cima de zumbi, amarela na cabeça; abre no tiro e mostra um X quando acerta;
   - campos de texto, criador de mapas e estúdios ficam com o cursor normal; com o controle a mira some da partida.
   Nada vai pela rede: é o ponteiro de quem joga. */
window.MIRA = (() => {
  const N = 15, MEIO = 7; // 15x15 com o centro num pixel; cada pixel vira 2 (30 px na tela: acima de 32 o Chrome troca pelo cursor comum na beira da janela)
  const COR = { normal: "#fff6e0", alvo: "#ff3b30", cabeca: "#ffd84a", ponto: "#ff3b30", borda: "#0c0a11" };
  const TIRO = 90, ACERTO = 130; // ms com a mira aberta e com o X de acerto
  const SVA = "stuOn mzOn aeOn".split(" ").map((c) => "body." + c).join(","); // telas de desenho: cursor normal

  // ---------- desenho ----------
  /** Hastes nos quatro lados, de a até b pixels do centro. */
  const hastes = (a, b) => { const L = []; for (let d = a; d <= b; d++) L.push([d, 0], [-d, 0], [0, d], [0, -d]); return L; };
  const xis = () => { const L = []; for (const d of [3, 4, 5]) L.push([d, d], [-d, d], [d, -d], [-d, -d]); return L; };
  const aro = (r) => { const L = []; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (Math.round(Math.hypot(x, y)) === r && x && y) L.push([x, y]); return L; };
  /** Monta o valor de `cursor`: partes = [[pontos, cor]...], reserva = cursor comum se a imagem falhar. */
  function faz(partes, reserva) {
    const url = (k) => {
      const c = document.createElement("canvas"); c.width = c.height = N * k;
      const x = c.getContext("2d"), p = (q, e) => x.fillRect((MEIO + q[0] - e) * k, (MEIO + q[1] - e) * k, (1 + 2 * e) * k, (1 + 2 * e) * k);
      x.fillStyle = COR.borda; for (const [L] of partes) for (const q of L) p(q, 1);
      for (const [L, cor] of partes) { x.fillStyle = cor; for (const q of L) p(q, 0); }
      return `url(${c.toDataURL()})`;
    };
    const u = url(2), fim = ` ${N} ${N},${reserva}`;
    // tela de alta densidade usa a versão com o dobro de pixels, para não borrar
    for (const f of ["image-set", "-webkit-image-set"]) { const v = `${f}(${u} 1x,${url(4)} 2x)${fim}`; if (window.CSS && CSS.supports("cursor", v)) return v; }
    return u + fim;
  }
  const PT = [[[0, 0]], COR.ponto], CUR = {};
  for (const k of ["normal", "alvo", "cabeca"]) {
    const cor = COR[k], pt = k === "normal" ? PT : [[[0, 0]], cor];
    CUR[k] = faz([[hastes(3, 5), cor], pt], "crosshair");
    CUR[k + "Tiro"] = faz([[hastes(5, 6), cor], pt], "crosshair");
    CUR[k + "Acerto"] = faz([[hastes(5, 6), cor], [xis(), "#ffffff"], pt], "crosshair");
  }
  const MENU = faz([[aro(4), COR.normal], [hastes(4, 6), COR.normal], PT], "default");
  const BOTAO = faz([[aro(3), COR.cabeca], [hastes(3, 5), COR.cabeca], [[[0, 0]], COR.normal]], "pointer");

  // ---------- menus ----------
  const st = document.createElement("style");
  st.textContent = `body{--miN:${MENU};--miP:${BOTAO};cursor:var(--miN)}
${SVA}{--miN:default;--miP:pointer;cursor:auto}
:where(input[type=range],input[type=checkbox],input[type=radio],input[type=color],select,summary){cursor:var(--miP)}
body.gpOn #game{cursor:none!important}`;
  document.head.append(st);
  /** As telas já dizem onde é clicável (cursor:pointer) no CSS delas; aqui esse valor passa a apontar para a mira. */
  function troca(regras) {
    for (const r of regras) {
      if (r.style) {
        const c = r.style.cursor, v = c === "pointer" ? "var(--miP,pointer)" : c === "default" ? "var(--miN,default)" : "";
        if (v) r.style.setProperty("cursor", v, r.style.getPropertyPriority("cursor"));
      }
      if (r.cssRules && r.cssRules.length) troca(r.cssRules);
    }
  }
  const feitas = new WeakSet();
  function folhas() {
    for (const f of document.styleSheets) {
      if (feitas.has(f)) continue;
      try { const R = f.cssRules; feitas.add(f); troca(R); } catch (e) {} // folha de outro site não deixa ler
    }
  }
  folhas();
  addEventListener("load", folhas);
  new MutationObserver(folhas).observe(document.head, { childList: true });

  // ---------- partida ----------
  let ultimo = "", tiros = 0, acertos = 0, tTiro = -1e9, tAcerto = -1e9;
  /** O que está embaixo da mira: "normal", "alvo" (corpo de zumbi) ou "cabeca". */
  function alvo() {
    const x = S.input.mx + S.cam.x, y = S.input.my, em = (b) => x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3];
    let r = "normal";
    for (const z of S.zs) {
      if (z.state === "dead" || z.emerge > 0.4 || Math.abs(z.x - x) > 90) continue;
      if (em(zHead(z))) return "cabeca";
      if (em(zBox(z))) r = "alvo";
    }
    return r;
  }
  function estado(t) {
    if (S.mode !== "play" || S.shopOpen || !S.player || S.player.dead) return "";
    const s = S.shotN | 0, a = (S.stats && S.stats.hitShots) | 0;
    if (s > tiros) tTiro = t;
    if (a > acertos) tAcerto = t;
    tiros = s; acertos = a;
    return alvo() + (t - tAcerto < ACERTO ? "Acerto" : t - tTiro < TIRO ? "Tiro" : "");
  }
  function quadro(t) {
    requestAnimationFrame(quadro);
    if (S.input.touch) return; // dedo ou controle: não tem ponteiro
    let e = "";
    try { e = estado(t); } catch (x) {}
    if (e === ultimo) return;
    ultimo = e;
    cv.style.cursor = e ? CUR[e] : "";
  }
  requestAnimationFrame(quadro);
  return { CUR, MENU, BOTAO, alvo, estado: () => ultimo };
})();
