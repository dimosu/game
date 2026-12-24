// A DÚVIDA: "o vilão sou eu?". Todo infectado ataca, e nenhum sabe o que faz. O Marcos sabe.
// No meio de uma onda, um dos que ele matou deixa um objeto de quem era. Depois alguém diz uma coisa pequena e a luta continua.
// Dois lados, nunca resolvidos: quem fere sem consciência e quem fere sabendo, achando que faz o bem (Brito, Helena, Rafael, Marcos).
// Nenhuma fala responde se o Marcos é bom ou ruim. Ver ESTUDO-EMOCAO.md.
"use strict";
window.DUVIDA = (() => {
  const CASO = {
    lava: { 6: ["(no pescoço, um crachá do lava-rápido. na foto, a pessoa ri)", ["JUNINHO", "Duda, eles sabem o que tão fazendo?"], ["DUDA", "Não. Não tem ninguém acordado ali dentro."], ["JUNINHO", "Então a culpa é de quem?"], ["MARCOS", "Olha pra frente."]] },
    quadra: { 9: ["(no bolso, a escalação de domingo, escrita à mão)", ["LUANA", "Ele não sabia que tava mordendo."], ["MARCOS", "E daí?"], ["LUANA", "E daí nada. Tu sabia que tava atirando?"], ["MARCOS", "Sabia."]] },
    laje: { 9: ["(no bolso, uma lista: pão, leite, vela)", ["JUNINHO", "Quem sumiu com o remédio do posto deve ter um motivo bom."], ["DUDA", "Todo mundo tem um motivo bom."]] },
    cristo: { 8: ["(no pulso, uma pulseira de hospital: ALTA)", ["LUANA", "Zumbi faz sem saber. O capitão faz sabendo. Qual te dá mais medo?"], ["MARCOS", "O capitão."], ["LUANA", "É. E a gente é qual dos dois?"]] },
    copa: { 6: ["(na mão, uma concha embrulhada em papel de presente)", ["JUNINHO", "Se a cura existe... os de ontem também tinham?"], ["MARCOS", "Recarrega."]], 11: ["(no dedo, uma aliança. por dentro, uma data: mês que vem)", ["DUDA", "Quem apagou o Rio deve dormir bem."], ["MARCOS", "Por quê?"], ["DUDA", "Quem tem certeza dorme."]] },
    lapa: { 5: ["(no bolso, dois ingressos. um deles sem uso)", ["DUDA", "Do outro lado dessa rua deve ter alguém falando da gente."], ["MARCOS", "Falando o quê?"], ["DUDA", "O mesmo que a gente fala deles."]], 11: ["(na carteira, um retrato de escola. trinta crianças)", ["JUNINHO", "Quando a gente chegar nele, tu vai fazer o quê?"], ["MARCOS", "O que for necessário."], ["DUDA", "Ele deve ter dito a mesma coisa."]] }
  };
  let run = null, feito = {}, onda = 0, base = 0; const fila = [], CONTA = 5;
  const diz = (q, t) => { try { HIST.X.diz(q, t); } catch (e) {} }, online = () => typeof ONL !== "undefined" && ONL.live && ONL.live();
  /** chamado a cada passo do jogo */
  function passo() {
    if (!S.player || S.mode !== "play" || S.attract) return; if (run !== S.player) { run = S.player; fila.length = 0; feito = {}; onda = 0; } if (CINE.on || window.DESPEDIDA && DESPEDIDA.c || S.player.dead) return;
    if (S.round !== onda) { onda = S.round; base = S.stats.kills; } if (fila.length && S.t >= fila[0][0]) { const f = fila.shift(); diz(f[1], f[2]); }
    const id = M().id, q = CASO[id] && CASO[id][S.round], k = id + S.round; if (!q || feito[k] || !HIST.camp() || window.ETAPA && ETAPA.on || online() || S.buyPhase.active || S.stats.kills - base < CONTA) return;
    // o objeto é de alguém que acabou de cair pela mão do Marcos, na tela
    if (!S.zs.some((z) => z.state === "dead" && z.deadT < .3 && !z.boss && !z.vil && Math.abs(z.x - S.player.x) < VW)) return;
    feito[k] = 1; let t = S.t + 1.1; q.forEach((f, i) => { const v = i ? f : ["", f]; fila.push([t, v[0], v[1]]); t += i ? 3.5 : 4.4; });
  }
  return { passo, CASO, get fila() { return fila; } };
})();
