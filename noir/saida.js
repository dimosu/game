// SAIDA: nenhum menu prende o jogador. Se o botão de voltar da tela aberta não couber na área visível (barra do navegador, entalhe, tela muito baixa),
// aparece um X fixo no canto de cima que faz a mesma coisa que ele. Tela nova com botão próprio de voltar: pôr [id da tela, seletor do botão] em TELAS.
"use strict";
window.SAIDA = (() => {
  // de cima para baixo: janela que abre por cima de outra vem antes
  const TELAS = [["phone", "#rdX"], ["zhOv", "#zhX"], ["zpOv", "#zpX"], ["pfOther", "#poX"], ["ntScr", "#ntClose"], ["esRou", ".aeX"], ["arEst", ".aeX"], ["stuScr", "#stuX"], ["shOv", ".shClose"], ["natOv", ".natX"], ["hiSegue", ".hsRel"], ["dyOv", ".dyX"], ["dsOv", ".dsX"], ["armScr", ".arBack"], ["vstScr", ".vsCancel"], ["qzPr", ".tp .vai, .tp button:last-child"], ["qzMis", ".tp button:last-child, .volta"],
    ["settings", "#bSetOk"], ["how", "#bHowOk"], ["sim", "#bSimOk"], ["pause", "#bResume"], ["rankScr", "#bRankBack"], ["friendScr", "#bFriendsBack"], ["ecoScr", "#bEcoBack"], ["feedScr", "#bFeedBack"], ["profile", "#bPfOk"], ["creator", "#lkCancel:not(.hidden), #lkOk"], ["mshop", "#bMsOk"], ["nameScr", "#bNameBack"], ["select", ".nmVolta"], ["lobbyScr", "#lbBack"]];
  const x = document.createElement("button"), st = document.createElement("style"); x.id = "qzSai"; x.type = "button"; x.textContent = "✕"; x.setAttribute("aria-label", "Voltar");
  st.textContent = "#qzSai{position:fixed;z-index:9500;top:max(8px,env(safe-area-inset-top));right:max(10px,env(safe-area-inset-right));width:48px;height:48px;display:none;place-items:center;font:400 20px/1 Jost,sans-serif;color:#f0dcae;background:#0b0c10f2;border:1px solid #c98a2e;cursor:pointer}#qzSai.on{display:grid}";
  document.head.append(st); document.body.append(x); let alvo = null, falta = 0;
  /** o botão está mesmo à vista? conta a tela e as caixas que cortam ou rolam */
  function cabe(b) {
    const r = b.getBoundingClientRect(); if (r.width < 2) return false; let t = 0, e = innerHeight, l = 0, d = innerWidth;
    for (let p = b.parentElement; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).overflowY !== "visible") { const q = p.getBoundingClientRect(); t = Math.max(t, q.top); e = Math.min(e, q.bottom); l = Math.max(l, q.left); d = Math.min(d, q.right); }
    return r.top >= t - 4 && r.bottom <= e + 4 && r.left >= l - 4 && r.right <= d + 4;
  }
  function olha() {
    if (typeof S !== "undefined" && S.mode === "play") { if (alvo) { alvo = null; x.classList.remove("on"); } return; }
    let b = null; if (!(innerHeight > innerWidth && matchMedia("(pointer:coarse)").matches)) for (const [i, q] of TELAS) { const e = document.getElementById(i); if (!e || e.classList.contains("hidden") || !e.getClientRects().length) continue; b = [...e.querySelectorAll(q)].find((k) => !k.classList.contains("hidden") && getComputedStyle(k).display !== "none") || null; break; }
    falta = b && !cabe(b) ? falta + 1 : 0; alvo = falta > 1 ? b : null; x.classList.toggle("on", !!alvo);
  }
  x.onclick = () => { const b = alvo; alvo = null; falta = 0; x.classList.remove("on"); if (b) b.click(); };
  setInterval(olha, 350); return { olha, get on() { return !!alvo; } };
})();
