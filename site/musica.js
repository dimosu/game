// Música de fundo da página: botão na barra, crédito no rodapé e as regras de quando ela toca.
// PARA TIRAR DO SITE: apagar a linha <script src="musica.js"> do index.html e a pasta musica/, aqui e no repositório do endereço principal.
(function () {
  "use strict";
  var FAIXA = { arquivo: "musica/se-pa.m4a", nome: "Se Pá (Versão Drum n’ Bass)", quem: "Beip, Claudinho Brasil e Triz", comeco: 8 };
  var raiz = document.documentElement, trailer = document.querySelector("#trailer-video");
  var guarda = null; try { guarda = localStorage.getItem("qz-site-musica"); } catch (e) {}
  var quer = guarda ? guarda === "1" : !(navigator.connection && navigator.connection.saveData), usada = false;

  var som = new Audio(); som.preload = "none"; som.loop = true; som.id = "musica"; som.src = FAIXA.arquivo;
  // os primeiros segundos da faixa são quase silêncio: a primeira vez entra onde já se ouve
  som.addEventListener("loadedmetadata", function () { som.currentTime = FAIXA.comeco; }, { once: true });
  document.body.appendChild(som);

  var bt = document.createElement("button"); bt.type = "button"; bt.id = "musica-botao";
  bt.innerHTML = '<span class="ondas" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="rotulo">Música</span>';
  document.querySelector("#barra").insertBefore(bt, document.querySelector("#barra .botao"));
  var cr = document.createElement("p"); cr.className = "credito"; cr.textContent = "Música da página: “" + FAIXA.nome + "”, de " + FAIXA.quem + ".";
  document.querySelector("footer").appendChild(cr);

  function mostra() { var t = !som.paused; bt.classList.toggle("toca", t); bt.setAttribute("aria-pressed", t); bt.setAttribute("aria-label", "Música"); bt.title = (t ? "Parar: " : "Tocar: ") + FAIXA.nome + ", " + FAIXA.quem; }
  // a abertura e o trailer têm som próprio; com a aba escondida a música espera
  function livre() { return !raiz.classList.contains("abrindo") && trailer.paused && !document.hidden; }
  function acerta() {
    if (quer && usada && livre()) { var p = som.play(); if (p) p.catch(function (e) { if (e.name === "NotAllowedError") usada = false; mostra(); }); }
    else som.pause();
  }
  som.addEventListener("play", mostra); som.addEventListener("pause", mostra);
  bt.addEventListener("click", function (e) {
    e.stopPropagation(); quer = som.paused; usada = true; if (quer && !trailer.paused) trailer.pause();
    try { localStorage.setItem("qz-site-musica", quer ? "1" : "0"); } catch (x) {}
    acerta();
  });
  // o navegador só deixa tocar depois de um toque da pessoa: o primeiro, em qualquer lugar da página, liga
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (usada || (a && a.getAttribute("href").charAt(0) !== "#")) return;
    usada = true; acerta();
  });
  new MutationObserver(acerta).observe(raiz, { attributes: true, attributeFilter: ["class"] });
  ["play", "pause", "ended"].forEach(function (n) { trailer.addEventListener(n, acerta); });
  document.addEventListener("visibilitychange", acerta);
  addEventListener("pagehide", function () { som.pause(); });
  if ("mediaSession" in navigator && window.MediaMetadata) som.addEventListener("play", function () { navigator.mediaSession.metadata = new MediaMetadata({ title: FAIXA.nome, artist: FAIXA.quem }); });
  mostra();
})();
