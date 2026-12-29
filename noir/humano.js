// O MARCOS É GENTE. Medo, remorso e tristeza aparecem no corpo antes de aparecer na fala.
//   medo: cercado, ferido ou diante de um chefe, a arma treme na mão e o coração se ouve. Só no desenho: a bala vai para onde o jogador mira.
//   depois da onda: se a pessoa fica parada, ele abaixa a arma e olha o chão. Se quase morreu, agacha para respirar. Qualquer tecla desfaz.
//   ferido de verdade: uma vez por capítulo alguém percebe no rádio, e ele desconversa. Ele não conta para ninguém vivo.
//   só confessa para quem está morrendo (despedidas.js, respeito.js). A primeira vez que conta para alguém é para o irmão, no fim.
// Nunca tira o controle, nunca muda o dano e nunca vira pose de herói. As conversas da pausa ficam em roteiro.js (pensa).
"use strict";
window.HUMANO = (() => {
  const MEDO = {
    adega: [["DUDA", "Sua respiração tá alta. Você tá bem?"], ["MARCOS", "Tô de boa."]],
    lava: [["JUNINHO", "Marcão? Fala alguma coisa!"], ["MARCOS", "Alguma coisa."]],
    quadra: [["LUANA", "Isso é sangue teu?"], ["MARCOS", "É tinta."]],
    laje: [["DONA NENÉM", "Marquinho, tu tá mancando."], ["MARCOS", "É o sapato, Dona Neném."]],
    cristo: [["DUDA", "De zero a dez, quanto você aguenta?"], ["MARCOS", "Onze."], ["DUDA", "Mentira."], ["MARCOS", "Dez."]],
    copa: [["JUNINHO", "Tu tá tremendo?"], ["MARCOS", "É o vento."]],
    lapa: [["DUDA", "Se você tiver com medo, você fala."], ["MARCOS", "Se eu tiver, eu falo."]] };
  const cl = (v, a, b) => v < a ? a : v > b ? b : v, sen = Math.sin; let run = null, disse = {}, medo = 0, bate = 0, quieto = 0, pior = 1, x0 = 0, n0 = 0, a0 = 0, pos = 0; const fila = [];
  const vale = () => S.player && S.mode === "play" && !S.attract && window.HIST && HIST.camp() && !(window.ETAPA && ETAPA.on);
  function passo(dt) {
    if (!vale()) { medo = 0; return; } const p = S.player; if (run !== p) { run = p; disse = {}; medo = 0; pior = 1; fila.length = 0; }
    if (CINE.on || p.dead || window.DESPEDIDA && DESPEDIDA.c) { quieto = 0; return; } if (fila.length && S.t >= fila[0][0]) { const f = fila.shift(); try { HIST.X.diz(f[1], f[2]); } catch (e) {} }
    const v = cl(p.hp / (p.maxHp || 100), 0, 1); let perto = 0, vivos = 0; for (const z of S.zs) if (z.state !== "dead") { vivos++; if (Math.abs(z.x - p.x) < 130 && z.state === "in") perto += z.boss || z.vil ? 3 : 1; }
    const alvo = cl((perto - 2) / 5, 0, .6) + (v < .5 ? (.5 - v) * 1.3 : 0); medo += (cl(alvo, 0, 1) - medo) * (1 - Math.exp(-dt * (alvo > medo ? 2.2 : .5))); if (vivos) pior = Math.min(pior, v);
    if (medo > .42 && (bate -= dt) <= 0) { bate = 1.25 - medo * .55; CINE.som.toca("coracao"); }
    if (v < .3 && v > 0 && vivos && !disse[M().id] && MEDO[M().id]) { disse[M().id] = 1; let t = S.t + .6; for (const f of MEDO[M().id]) { fila.push([t, f[0], f[1]]); t += 3; } }
    // a pausa: o corpo cobra
    if (S.buyPhase.active && n0 !== S.round) { n0 = S.round; pos = 1; quieto = 0; } if (!S.buyPhase.active && vivos) { pos = 0; if (n0 !== S.round) pior = v; }
    const mexeu = Math.abs(p.x - x0) > .4 || Math.abs(p.vx) > 4 || Math.abs((p.aim || 0) - a0) > .02 || p.fireT > 0 || p.relT > 0 || p.swapT > 0 || !p.onGround || S.shopOpen; x0 = p.x; a0 = p.aim || 0; quieto = mexeu || !pos || vivos ? 0 : quieto + dt;
    const g = p.ges && p.ges.gente === 1; if (p.ges && p.ges.gente === 2) return; if (quieto > 2.2) { if (!g) p.ges = { k: S.round % 2 ? "chao" : "nuca", gente: 1 }; if (pior < .45 && quieto > 3) { p.agacha = 1; p._folego = 1; } } else { if (g) p.ges = null; if (p._folego) { p.agacha = 0; p._folego = 0; } }
  }
  /** tremor da mão, em radianos, só no desenho */
  const treme = (t) => medo < .12 ? 0 : (sen(t * 31) * .6 + sen(t * 47.3 + 1) * .4) * .045 * medo;
  return { passo, treme, get medo() { return medo; }, get quieto() { return quieto; } };
})();
