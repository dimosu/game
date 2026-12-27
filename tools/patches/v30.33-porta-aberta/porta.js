// v30.33: a porta de entrada do jogo. Jogar sem conta (visita), convite de sala por link (?sala=CÓDIGO)
// e o aviso para quem abriu o jogo dentro de outro aplicativo, onde o Google não deixa entrar.
const VISITA = (() => {
  const LV = "qz_visita", LS = "qz_sala", VALE = 30 * 60e3; // o convite vale 30 minutos neste aparelho
  const le = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const poe = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };
  let visita = le(LV) === "1";
  // o código sai do endereço e fica guardado: a ida ao Google e a criação do personagem não podem perder o convite
  try {
    const q = new URLSearchParams(location.search), c = (q.get("sala") || "").trim().toUpperCase();
    if (q.has("sala")) {
      if (/^[A-Z0-9]{5}$/.test(c)) poe(LS, JSON.stringify({ c, t: Date.now() }));
      q.delete("sala");
      const r = q.toString();
      history.replaceState(null, "", location.pathname + (r ? "?" + r : "") + location.hash);
    }
  } catch (e) {}
  function sala() {
    try {
      const v = JSON.parse(le(LS) || "null");
      if (v && /^[A-Z0-9]{5}$/.test(v.c) && Date.now() - v.t < VALE && Date.now() >= v.t) return v.c;
    } catch (e) {}
    return "";
  }
  /** navegador de dentro do Instagram, TikTok, Facebook e parecidos: o Google recusa o login ali */
  const embutido = () => !window.qzDesktop && /Instagram|FBAN|FBAV|FB_IAB|musical_ly|BytedanceWebview|TikTok|trill_|Snapchat|Pinterest\/|LinkedInApp|; wv\)/i.test(navigator.userAgent);
  const base = () => location.origin + location.pathname.replace(/index\.html$/, "");
  const link = (c) => base() + (c ? "?sala=" + c : "");
  function copia(t, ok, nao) {
    try { navigator.clipboard.writeText(t).then(ok, nao); } catch (e) { nao(); }
  }
  /** chamado antes de ir para o Google. true = não adianta ir, e a tela já explica o que fazer */
  function preso() {
    if (!embutido()) return false;
    const L = link(sala()), B = $("loginFora"), and = /Android/i.test(navigator.userAgent);
    acctLoginScreen("O Google não deixa entrar por dentro deste aplicativo. Abra o jogo no " + (and ? "Chrome" : "Safari") + " e entre por lá.");
    $("bLogin").classList.add("hidden");
    B.innerHTML = "";
    const bt = (t, f, alt) => { const b = document.createElement("button"); b.type = "button"; b.className = "btn yo" + (alt ? " alt" : ""); b.textContent = t; b.onclick = f; B.append(b); };
    if (and) bt("ABRIR NO CHROME", () => { location.href = "intent://" + L.replace(/^https?:\/\//, "") + "#Intent;scheme=https;package=com.android.chrome;end"; });
    bt("COPIAR LINK", () => copia(L, () => { $("loginMsg").textContent = "Link copiado. Cole no " + (and ? "Chrome" : "Safari") + "."; }, () => { $("loginMsg").textContent = "Copie este endereço: " + L; }), and);
    B.classList.remove("hidden");
    return true;
  }
  /** entra na sala do convite, quando já há conta, personagem e a pessoa passou da entrada */
  function entra() {
    if (!sala() || !NET.logged || NET.st.offline || !SAVE.d.created) return;
    if (document.readyState !== "complete" || document.getElementById("qmEntry") || $("title").classList.contains("hidden")) { clearTimeout(entra.t); entra.t = setTimeout(entra, 150); return; }
    const c = sala();
    poe(LS, null);
    if (S.mode === "menu" && !ONL.inLobby()) ONL.joinLink(c);
  }
  const convite = (c) => "Bora segurar a quebrada comigo no Quebrada Z? É de graça e abre no navegador. Entra na minha sala: " + link(c);
  function convida(c) {
    if (!c) return;
    const zap = () => window.open("https://wa.me/?text=" + encodeURIComponent(convite(c)), "_blank", "noopener");
    if (navigator.share && matchMedia("(pointer:coarse)").matches) navigator.share({ title: "Quebrada Z", text: convite(c) }).catch((e) => { if (!e || e.name !== "AbortError") zap(); });
    else zap();
  }
  return {
    get visita() { return visita; },
    set visita(v) { visita = !!v; poe(LV, v ? "1" : null); },
    sala, preso, entra, convida, copia, link, embutido,
    /** a tela de entrar aberta por quem já está jogando sem conta */
    pede(t) { acctLoginScreen(t + " O que você já jogou aqui vai junto, se a conta for nova."); }
  };
})();
