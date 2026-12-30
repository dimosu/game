// MENUS NOIR: monta a tela principal e a escolha do capítulo no visual novo e marca as outras telas para menus.css.
// Os botões são os mesmos do jogo (mesmos ids e ações): aqui eles só mudam de lugar e de roupa.
"use strict";
window.NMENU = (() => {
  const $ = (id) => document.getElementById(id), CAPA = (id) => window.QZMENU && QZMENU.capa(id) || "noir/cenas/p04_adega.webp";
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };

  // ---------- fundo: uma cena da história atrás do menu ----------
  const F = el("div", "off"); F.id = "nmFundo"; F.setAttribute("aria-hidden", "true"); F.append(el("i"), el("i")); $("title").before(F);
  let qual = 0, cena = "";
  function fundo(u) { if (u === cena) return; cena = u; const im = new Image(); im.onload = () => { if (u !== cena) return; const a = F.children[qual ^= 1], b = F.children[qual ^ 1]; a.style.backgroundImage = `url(${u})`; a.classList.add("on"); b.classList.remove("on"); }; im.src = u; }
  const TELAS = [...document.querySelectorAll(".screen")].filter((e) => !/^(pause|over|settings|how|sim)$/.test(e.id)); for (const e of TELAS) e.classList.add("nm");
  const MENU = new Set([...TELAS.map((e) => e.id), "settings", "how"]);
  function vivo() { const t = [...document.querySelectorAll(".screen:not(.hidden)")].some((e) => MENU.has(e.id)) && S.mode !== "play" && S.mode !== "pause"; F.classList.toggle("off", !t); }
  // janelas criadas pelos outros módulos na hora em que abrem
  const JAN = ["vstScr", "armScr", "dyOv", "dsOv", "shOv", "ntScr", "zhOv", "zpOv", "pfOther", "onInv", "onToast", "lbCount", "chestFx", "a2hs"], CX = ".zhBox,.zpBox,.poCard,.dyBox,.dsBox,.shBox,#onInv,#a2hs";
  function marca() { for (const i of JAN) { const e = $(i); if (e && !e.classList.contains("nm")) e.classList.add("nm", "nmR"); } document.querySelectorAll(CX).forEach((e) => e.classList.add("nmCx")); }
  new MutationObserver(marca).observe(document.body, { childList: true }); marca();

  // ---------- tela de entrada ----------
  { const E = $("qmEntry"); if (E) { E.style.backgroundImage = "url(noir/cenas/p01_morro.webp)"; E.append(el("div", "nmMarca", "Quebrada Z")); } }

  // ---------- menu principal ----------
  const T = $("title"), M = T.querySelector(".tMenu"), R = T.querySelector(".tRow"); document.body.classList.add("nmOn");
  T.prepend(el("div", "nmMarca", "Quebrada Z<small>Hell de Janeiro</small>"));
  const lado = el("div", "nmLado"); T.append(lado); for (const s of [".tMarcus", ".tChips", ".qmTopR"]) { const e = T.querySelector(s); if (e) lado.append(e); }
  const pe = el("div", "nmPe", "<p></p><div class='nmDia'></div>"); T.append(pe);
  const txt = (b, t) => { const n = [...b.childNodes].find((q) => q.nodeType === 3 && q.data.trim()); if (n) n.data = t; else b.append(t); };
  function arruma() {
    // em cima, o que se usa sempre; embaixo da linha, o resto. Botão que outro módulo criar depois entra sozinho na linha de baixo
    const cima = ["bPlay", "bOnline", "bMissoes", "bPersona", "bChar", "bMShop", "bEco"]; let ant = null; for (const id of cima) { const b = $(id); if (!b) continue; if (b.parentNode !== M || ant && ant.nextElementSibling !== b) { if (ant) ant.after(b); else M.prepend(b); } ant = b; }
    for (const id of ["mzOpen", "stuOpen", "spOpen"]) { const b = $(id); if (b && b.parentNode !== R) R.append(b); }
    const d = pe.lastChild; for (const id of ["dyPlaca", "dsPlaca"]) { const b = $(id); if (b && b.parentNode !== d) d.append(b); }
  }
  txt($("bOnline"), "SALA ONLINE"); if ($("bPersona")) { $("bPersona").textContent = "PERSONAGEM"; $("bPersona").style.marginTop = ""; } txt($("bChar"), "VESTIÁRIO"); if ($("bMissoes")) $("bMissoes").textContent = "MINIGAMES"; arruma();
  new MutationObserver(arruma).observe(T, { childList: true }); new MutationObserver(arruma).observe(R, { childList: true });

  // ---------- capítulos ----------
  const Z = $("mapZoom"), P = Z.querySelector(".mzPanel"), topo = el("div", "nmTopo", "<p>Hell de Janeiro</p>"), volta = el("button", "nmVolta", "<kbd>Esc</kbd>Voltar"), rua = el("div"); rua.id = "nmRua"; volta.type = "button"; topo.append(volta); P.before(topo); P.after(Z.querySelector(".mzFoot"), rua); $("mzHora").closest(".mzRow").classList.add("nmHora");
  const som = () => { try { SFX.swap(); } catch (e) {} };
  volta.onclick = () => { som(); COOP.closeMap(true); show0("title"); confere(); };
  $("mzGo").textContent = "COMEÇAR";
  const feito = (m) => !!(SAVE.d.hist && SAVE.d.hist.cap && SAVE.d.hist.cap[m.id]) || mapWon(m.id);
  function pintaRua(i) {
    rua.innerHTML = ""; let n = 0; MAPS.forEach((m, k) => {
      if (k > 6) return; const ok = feito(m), ab = unlocked(k), rec = SAVE.d.best && SAVE.d.best[m.id], b = el("button", (ok ? "ok" : ab ? "ab" : "") + (k === i ? " sel" : "")); if (ok) n = k + 1; const w = rec && (rec.wave || rec.round || (typeof rec === "number" ? rec : 0));
      b.type = "button"; b.append(el("b"), el("small")); b.children[0].textContent = m.name; b.children[1].textContent = ok ? "Vencido" + (w ? ", onda " + w : "") : ab ? "Aberto" : "Fechado"; b.onclick = () => { som(); escolhe(k); }; b.setAttribute("aria-current", k === i ? "step" : "false"); rua.append(b); });
    const s = el("button", "breve", "<b>Sampa Apagão</b><small>Campanha 2, em breve</small>"); s.type = "button"; s.disabled = true; rua.append(s); rua.style.setProperty("--feito", n / 8 * 100 + "%");
  }
  function escolhe(i, foco) {
    const m = MAPS[i], ab = unlocked(i); Z.classList.toggle("fechado", !ab); $("mzGo").disabled = !ab;
    if (ab) COOP.openMap(i, null); else { Z.classList.remove("hidden"); Z.classList.add("in", "live"); $("mzName").textContent = m.name; $("mzSub").textContent = "Capítulo " + (i + 1); $("mzLore").textContent = "Fechado. Vença " + MAPS[i - 1].name + " na campanha para abrir este capítulo."; }
    $("mzImg").style.backgroundImage = `url(${CAPA(m.id)})`; pintaRua(i); if (foco) { const b = rua.children[i]; b && b.focus({ preventScroll: true }); }
  }
  /** abre no capítulo da vez: o primeiro aberto que ainda não foi vencido */
  function capitulos() { try { buildSelect(); } catch (e) {} show0("select"); let i = MAPS.findIndex((m, k) => k < 7 && unlocked(k) && !feito(m)); if (i < 0) i = Math.min(6, S.mi || 0); escolhe(i); vivo(); }
  addEventListener("keydown", (e) => {
    if ($("select").classList.contains("hidden") || document.querySelector("#qzMis.on") || window.PROVADOR && PROVADOR.on) return; if (e.code === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); return volta.click(); }
    const k = [...rua.children].indexOf(document.activeElement); if (k >= 0 && (e.code === "ArrowRight" || e.code === "ArrowLeft")) { e.preventDefault(); e.stopImmediatePropagation(); escolhe(Math.max(0, Math.min(6, k + (e.code === "ArrowRight" ? 1 : -1))), 1); }
  }, true);

  // ---------- liga ----------
  const show0 = UI.show.bind(UI); let ir = 0;
  UI.show = (id) => { if (id === "select" && !ir) { ir = 1; try { capitulos(); } finally { ir = 0; } return; } show0(id); confere(); };
  $("bPlay").onclick = () => { try { SFX.init(); SFX.resume(); } catch (e) {} som(); capitulos(); };
  function confere() { vivo(); if (!T.classList.contains("hidden")) { const v = MAPS.filter((m, k) => k < 7 && unlocked(k)).pop() || MAPS[0]; fundo(v.id === "adega" ? "noir/cenas/p04_adega.webp" : CAPA(v.id)); const b = +($("tBest") || {}).textContent || 0; pe.firstChild.textContent = b ? "Recorde: onda " + b : ""; } }
  for (const e of document.querySelectorAll(".screen")) new MutationObserver(vivo).observe(e, { attributes: true, attributeFilter: ["class"] });
  setInterval(confere, 2000); confere(); fundo("noir/cenas/p04_adega.webp");
  return { capitulos, escolhe, fundo };
})();
