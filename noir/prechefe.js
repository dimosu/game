// PRECHEFE: a última parada antes do chefe (só na história, jogando sozinho ou com parceiros do jogo).
// Caiu o último zumbi: munição no chão e a loja aberta sem relógio. Sair da loja, ou ADIANTAR, chama o chefe: aí vem a entrada, a conversa e o filme, e a arena é montada enquanto o filme passa (ARENA.prepara).
// Quem chama é updateRounds, no index.html. Morreu e voltou: a parada acontece de novo, porque startRound zera S.preOk.
"use strict";
window.PRECHEFE = (() => {
  let on = 0, t = 0, run = 0; const sozinho = () => { try { return !ONL.live(); } catch (e) { return true; } };
  /** a parada é da partida em que abriu: saiu dela pelo menu, não sobra para a próxima (senão o relógio da partida nova nunca anda) */
  const vale = () => !!on && run === S.runId;
  /** true = o chefe espera */
  function segura(dt) {
    if (S.preOk || !window.HIST || !HIST.camp() || !sozinho() || !S.stall || !S.player || S.player.dead) return false; if (vale()) return true; if ((t += dt) < 1.1) return true; // um respiro depois do último zumbi
    on = 1; run = S.runId; t = 0; S.buyPhase.active = true; S.buyPhase.t = 0; S.buyPhase.duration = CONFIG.waves.pause; S.input.fire = false; S.stall.target = 1; const p = S.player;
    try { dropPow(p.x + (p.face || 1) * 46, p.y - 24, "max"); } catch (e) {} try { UI.toast("Última parada antes do chefe. Aqui o relógio não corre."); } catch (e) {} try { CINE.som.toca("coracao"); } catch (e) {} return true;
  }
  /** acabou a parada: a banca fecha e o chefe vem */
  function fim() { if (!vale()) return; on = 0; t = 0; S.preOk = 1; S.buyPhase.active = false; S.buyPhase.t = 0; if (S.stall) S.stall.target = 0; S.bossT = 1.4; }
  /** ADIANTAR: com a loja aberta, primeiro sai dela (e a saída chama fim) */
  function adianta() { if (S.shopOpen) exitShop(); else fim(); }
  return { segura, fim, adianta, zera: () => { on = 0; t = 0; }, get on() { return vale(); } };
})();
