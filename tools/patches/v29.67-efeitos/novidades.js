<script>
/* ==== NOVIDADES v29.71: vídeo da atualização na tela inicial e no aviso de versão nova ====
   O conteúdo é o arquivo media/novidades/atual.json {v, titulo, lista, video, capa}: para a próxima atualização basta
   trocar esse arquivo, sem mexer no jogo. O vídeo só é baixado quando a pessoa abre a janela.
   O cartão da tela inicial aparece até a pessoa abrir ou dispensar (localStorage qz_nov = versão já vista). */
(function () {
  const KEY = "qz_nov", $q = (id) => document.getElementById(id);
  let D = null, volta = null;
  const visto = () => { try { return localStorage.getItem(KEY) || ""; } catch (e) { return ""; } };
  const marca = (v) => { try { localStorage.setItem(KEY, v); } catch (e) {} };
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; };
  // só arquivos da própria pasta de novidades
  const bom = (d) => d && /^[\d.]+$/.test(d.v) && /^media\/novidades\/[\w.-]+$/.test(d.video) && /^media\/novidades\/[\w.-]+$/.test(d.capa);
  const busca = () => fetch("media/novidades/atual.json?t=" + Date.now(), { cache: "no-store" }).then((r) => r.ok ? r.json() : null).then((d) => bom(d) ? d : null).catch(() => null);
  function fecha() {
    const o = $q("novOv");
    if (!o) return;
    const v = o.querySelector("video");
    v.pause(); v.removeAttribute("src"); v.load();
    o.remove();
    try { SFX.calaMusica(0); } catch (e) {}
    if (volta && volta.isConnected) volta.focus({ preventScroll: true });
  }
  function abre(d) {
    d = d || D;
    if (!d || $q("novOv")) return;
    volta = document.activeElement;
    const ov = el("div"), box = el("div", "nvBox"), v = el("video"), lado = el("div", "nvLado"), b = el("button", "btn yo", "VOLTAR");
    ov.id = "novOv";
    ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Novidades da versão " + d.v);
    v.controls = true; v.playsInline = true; v.preload = "auto"; v.poster = d.capa; v.src = d.video;
    v.setAttribute("controlslist", "nodownload"); v.setAttribute("aria-label", d.titulo || "Vídeo da atualização");
    try { v.volume = Math.max(0, Math.min(1, SFX.volGeral())); } catch (e) {}
    lado.append(el("small", "yo", "ATUALIZAÇÃO " + d.v), el("h2", "yo", d.titulo || "NOVIDADES"));
    const ul = el("ul");
    for (const t of (Array.isArray(d.lista) ? d.lista : []).slice(0, 6)) ul.append(el("li", "", String(t)));
    lado.append(ul, b);
    box.append(v, lado); ov.append(box); document.body.append(ov);
    const erro = () => { if (!ov.isConnected || box.querySelector(".nvErro")) return; const e = el("p", "nvErro", "O vídeo não abriu. Confira a internet e tente de novo."); ul.before(e); };
    v.addEventListener("error", erro);
    b.type = "button"; b.onclick = fecha;
    ov.addEventListener("click", (e) => { if (e.target === ov) fecha(); });
    ov.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.stopPropagation(); e.preventDefault(); fecha(); } });
    try { SFX.calaMusica(1); } catch (e) {}
    v.play().catch(() => {});
    b.focus({ preventScroll: true });
    marca(d.v);
    const c = $q("novCard"); if (c) c.remove();
    const B = $q("bNov"); if (B) B.classList.remove("novo");
  }
  function cartao(d) {
    const T = $q("title");
    if (!T || $q("novCard")) return;
    const c = el("div"), a = el("button", "nvVer"), im = el("img"), tx = el("span"), x = el("button", "nvX", "×");
    c.id = "novCard"; im.src = d.capa; im.alt = ""; im.width = 960; im.height = 540;
    tx.append(el("small", "yo", "NOVIDADES " + d.v), el("b", "", d.titulo || ""), el("i", "yo", "VER O VÍDEO"));
    a.type = x.type = "button"; a.append(im, tx); a.onclick = () => abre(d);
    x.setAttribute("aria-label", "Dispensar"); x.onclick = () => { marca(d.v); c.remove(); $q("bNov").classList.remove("novo"); };
    c.append(a, x); T.append(c);
  }
  busca().then((d) => {
    D = d;
    const B = $q("bNov");
    if (!d || !B) return;
    B.classList.remove("hidden");
    B.onclick = () => abre();
    if (visto() !== d.v) { B.classList.add("novo"); cartao(d); }
  });
  // aviso de versão nova: quem ainda está na versão antiga já pode ver o vídeo da que chegou
  function aviso(v) {
    const b = $q("qzUpdNov");
    if (b) busca().then((d) => { if (d && d.v === v) { b.classList.remove("hidden"); b.onclick = () => abre(d); } });
  }
  window.NOVI = { abre, fecha, aviso, get d() { return D; } };
})();
</script>
