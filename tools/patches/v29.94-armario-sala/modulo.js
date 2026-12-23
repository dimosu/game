/* ==== v29.94: PERSONAGEM na sala online e ARMÁRIO na pausa da partida ====
   - sala: botão PERSONAGEM (ou tocar no próprio boneco) abre o vestiário e volta para a sala, sem sair dela;
     a troca vai para os outros pela mensagem "lk" (ONL.trocou). Partida começou no meio: guarda e volta sozinho.
   - pausa: botão ARMÁRIO troca skin e kit no meio da partida. No online o jogo não para (a vida aparece no topo)
     e os outros recebem a skin pela mensagem "wsk" da v29.49. Acessório continua só fora do combate (menu e loja). */
(function () {
  "use strict";
  const ARM = window.ARM;
  const css = document.createElement("style");
  css.textContent = ".lbTopo{display:flex;gap:6px}@media (max-height:430px){.lbTopo .btn{font-size:14px;padding:5px 8px}}@media (max-height:430px) and (max-width:760px){.lbHead{flex-wrap:nowrap}.lbTitle{gap:6px}.lbTitle small{display:none}.lbTopo .btn{font-size:12px;padding:5px 7px}}" +
    "#armScr.naPausa .arSeg[data-k=\"2\"]{display:none!important}" +
    "#armScr.naPausa.aoVivo .arSub{display:block;color:#ffb15a}#armScr.naPausa.aoVivo.fraco .arSub{color:#ff5a5a}" +
    "@media (max-height:500px){#armScr.naPausa.aoVivo .arSub{font-size:10px}}";
  document.head.append(css);
  // HABILIDADES: a grade cobria PRONTO e CANCELAR e o clique não pegava, a pessoa ficava presa na tela
  css.textContent += ".lkPanel.skMode .lkFoot{position:relative;z-index:3}";

  // ---------- sala: toda tela aberta a partir do PERSONAGEM volta para a sala, não para o menu ----------
  $("lbPers").onclick = () => ONL.vestiario();
  const show0 = UI.show;
  UI.show = function (id) {
    const st = ONL.st;
    if (id === "title" && st.vest && ONL.inLobby() && S.mode === "menu") {
      st.vest = 0;
      const r = show0.call(this, "lobbyScr");
      ONL.trocou();
      return r;
    }
    if (id === "title" || id === "lobbyScr") st.vest = 0;
    return show0.apply(this, arguments);
  };

  // ---------- pausa: ARMÁRIO ----------
  if (!ARM || !ARM.abrir) return;
  const naPausa = () => !!(ARM.ui && ARM.ui.on && ARM.ui.from === "pause");
  const b = document.createElement("button");
  b.className = "btn alt yo";
  b.id = "bArmP";
  b.textContent = "ARMÁRIO";
  $("bResume").after(b);
  let txt0 = null;
  function topo() {
    const R = $("armScr");
    if (!R) return;
    const on = naPausa(), vivo = on && !!ONL.live(), p = S.player, sub = R.querySelector(".arSub");
    R.classList.toggle("naPausa", on);
    R.classList.toggle("aoVivo", vivo);
    if (txt0 == null) txt0 = sub.textContent;
    const vida = p ? Math.max(0, Math.round(p.hp)) : 0;
    R.classList.toggle("fraco", vivo && !!p && (p.down > 0 || p.dead || vida < p.maxHp * 0.4));
    const t = !vivo || !p ? txt0 : "A PARTIDA CONTINUA · " + (p.dead ? "VOCÊ CAIU DE VEZ" : p.down > 0 ? "VOCÊ CAIU" : "VIDA " + vida);
    if (sub.textContent !== t) sub.textContent = t;
  }
  b.onclick = () => {
    if (S.mode !== "pause") return;
    try { SFX.swap(); } catch (e) {}
    if (ARM.ui.kits === 2) ARM.ui.kits = 0;
    ARM.abrir("pause");
    topo();
  };
  setInterval(() => { if (ARM.ui.on) topo(); }, 200);
  // o menu e a loja abrem o mesmo armário: tira as marcas da pausa na hora
  const abrir0 = ARM.abrir;
  ARM.abrir = function () { const r = abrir0.apply(this, arguments); topo(); return r; };
  // ESC, P e a bolinha do controle passam pelo VOLTAR da pausa: com o armário aberto, voltam para a pausa
  const volta0 = $("bResume").onclick;
  $("bResume").onclick = function () { if (naPausa()) return ARM.fechar(); return volta0.apply(this, arguments); };
  // M (celular do jogo) não abre por baixo do armário
  addEventListener("keydown", (e) => { if (naPausa() && (e.code === "KeyM" || e.code === "Tab")) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
})();
