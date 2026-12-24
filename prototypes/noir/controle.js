// CONTROLE NAS CENAS: o controle já joga a partida (GPAD, no index.html). Aqui ele também passa fala, pula cena, volta do checkpoint
// e responde às reações rápidas. Cada botão vira a tecla que a cena espera, então cena nova não precisa saber de controle.
"use strict";
(() => {
  // tecla: [botão no padrão "standard", desenho]. O mesmo botão nunca serve a duas teclas da mesma reação
  const MAPA = { KeyE: [2, "□"], KeyR: [3, "△"], KeyF: [3, "△"], KeyA: [14, "◀"], KeyD: [15, "▶"], Space: [0, "✕"] };
  const LETRA = { E: "KeyE", R: "KeyR", A: "KeyA", D: "KeyD", "ESPAÇO": "Space" }, ant = [];
  const tem = (id) => { const e = document.getElementById(id); return !!(e && e.classList.contains("on")); };
  const manda = (t, code) => document.body.dispatchEvent(new KeyboardEvent(t, { code, key: code === "Space" ? " " : code === "Escape" ? "Escape" : code.slice(3).toLowerCase(), bubbles: true, cancelable: true }));
  /** o que a tela espera agora: botão -> tecla */
  function pede() {
    if (tem("fQte")) return { 2: "KeyE", 3: "KeyR", 0: "Space", 1: "KeyX" };
    if (tem("qte")) return { 2: "KeyE", 14: "KeyA", 15: "KeyD", 0: "Space" };
    if (window.CINE && CINE.on) return { 0: "KeyE", 2: "KeyE", 9: "Escape" };
    if (tem("ckMorte")) return { 0: "KeyE", 2: "KeyE" };
    if (window.RESPEITO && RESPEITO.perto && RESPEITO.perto()) return { 3: "KeyF" };
    return null;
  }
  const troca = (e) => { const c = e && LETRA[e.textContent]; if (c) e.textContent = MAPA[c][1]; };
  function passo() {
    requestAnimationFrame(passo); if (!window.GPAD || !GPAD.pads) return; let P; try { P = [...navigator.getGamepads()].filter(Boolean); } catch (e) { return; } const p = P.find((q) => q.index === GPAD.lastPad) || P[0]; if (!p) return;
    if (GPAD.on) { if (tem("fQte")) troca(document.querySelector("#fQte span")); if (tem("qte")) troca(document.querySelector("#qte b")); }
    const m = pede(); p.buttons.forEach((b, i) => { const v = b.pressed || b.value > .35; if (v && !ant[i]) { const c = m && m[i]; ant[i] = c || 1; if (c) manda("keydown", c); } else if (!v && ant[i]) { if (ant[i] !== 1) manda("keyup", ant[i]); ant[i] = 0; } });
  }
  requestAnimationFrame(passo); window.CONTROLE = { pede, MAPA };
})();
