// PORTÃO: a porta verde de correr da adega do Marcos, e a luta com o seu Ademir do lado de fora.
// Na campanha, quem entrou na adega só volta para a rua quando chega a vez do Ademir. A horda 13 acaba, a rua fica vazia, a porta destranca:
// E na porta, ela emperra e corre, passa o filme com o que ele fez (ademir.lore) e a luta é na rua, só os dois. Sem horda.
// Quem segura a horda até a pessoa sair é o MOTIVO (trecho 14 da adega). Aqui ficam só as perguntas que os outros fazem.
"use strict";
window.PORTAO = (() => {
  let run = "", filme = 0;
  const so = () => { try { return !ONL.live(); } catch (e) { return true; } };
  const vale = () => so() && !!(window.PONTE && PONTE.on) && !!(window.HIST && HIST.camp()) && !(window.ETAPA && ETAPA.on) && !S.attract && !(window.MISSOES && MISSOES.q) && M().id === "adega";
  const chefe = () => { const V = window.VILOES && VILOES.V; return !!(V && V.id === "adega" && V.z && V.z.state !== "dead" && S.zs.includes(V.z)); };
  /** a porta não abre por dentro: a missão da vez é aqui dentro */
  const preso = () => { if (!vale() || S.round > 14 || !window.MOTIVO) return false; const v = MOTIVO.vou, q = v || MOTIVO.missao(); return !!q && q.p.s !== 0; };
  /** na rua com ele: não dá para correr de volta para dentro */
  const luta = () => vale() && (chefe() || S.round === 14 && !!S.bossLvl && !S.bossSpawned && !S.buyPhase.active);
  /** onda 14 da campanha: só o Ademir */
  const semHorda = (n) => vale() && n === 14;
  /** trecho da rua onde ele luta */
  const limite = () => { const r = M().rooms[0]; return vale() ? [r.x0 + 8, r.x1 - 14] : null; };
  /** a loja não fica do lado que a pessoa não alcança */
  const fechada = (sala, n) => vale() && sala === 0 && n > 2 && n < 15;
  /** a pessoa pisou na rua: filme e, na volta, ele já está lá */
  function saiu() {
    if (!vale()) return; const k = S.runId + "|14"; if (run === k || filme) return; run = k; filme = 1;
    const luta = () => { filme = 0; if (!S.player || S.mode !== "play") return; S.player.face = -1; S.player.aim = Math.PI; S.buyPhase.t = S.buyPhase.duration; };
    luta(); // a história dele passa depois da entrada e da conversa, junto com a dos outros chefes (cinema.js)
  }
  return { preso, luta, semHorda, limite, fechada, saiu, get filme() { return !!filme; } };
})();
