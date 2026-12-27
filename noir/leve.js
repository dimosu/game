// Peso do visual noir em cada aparelho (window.LEVE). O que custa é a placa de vídeo pintando ponto por ponto, então cada nível
// mexe na resolução do desenho, no número de luzes, nas sombras, no reflexo e no ar iluminado. O jogo, a rede e o HUD não mudam.
// Celular começa no nível 2 (só o de topo no 1), computador no 0. Se os quadros caem, desce; se sobra por um bom tempo, tenta subir uma vez só.
// AJUSTES > qualidade continua mandando: ALTA, MÉDIA e BAIXA fixam o nível, AUTO deixa por conta daqui. A mesma escolha vale sozinho e online.
"use strict";
window.LEVE = (() => {
  const N = [
    { esc: 1, som: 6, pasAr: 10, pasR: 26, ar: 2, nl: 24, nuv: 260, fo: 8, fino: 1 },
    { esc: .8, som: 4, pasAr: 6, pasR: 16, ar: 3, nl: 16, nuv: 130, fo: 4, fino: 0 },
    { esc: .62, som: 3, pasAr: 4, pasR: 18, ar: 4, nl: 13, nuv: 70, fo: 0, fino: 0 },
    { esc: .5, som: 1, pasAr: 3, pasR: 6, ar: 4, nl: 10, nuv: 40, fo: 0, fino: 0 },
    { esc: .4, som: 0, pasAr: 2, pasR: 0, ar: 4, nl: 8, nuv: 24, fo: 0, fino: 0 },
    { esc: .3, som: 0, pasAr: 2, pasR: 0, ar: 4, nl: 6, nuv: 16, fo: 0, fino: 0 }], FIM = N.length - 1; // o último é para o aparelho que não chega nem a 30 quadros no nível 4
  const pc = DEVP.kind === "pc"; // pedido do dono (24/12): no celular não tem reflexo no molhado e a chuva é rala; o computador fica completo
  N.forEach((q, i) => { q.chuva = pc ? 300 : [120, 110, 80, 60, 40, 24][i]; if (!pc) Object.assign(q, { pasR: 0, som: Math.min(q.som, 2), nl: [16, 14, 10, 8, 6, 4][i], nuv: Math.min(q.nuv, 60) }); });
  // do nível 2 para baixo o celular usa outro caminho de desenho, bem mais curto (desenhaLeve em motor.js): Android médio, iPhone, celular de entrada, MÉDIA e BAIXA.
  // Assim descer de nível só muda o tamanho da imagem, sem montar programa novo no meio da partida. ALTA e o celular de topo ficam no desenho completo. O computador nunca usa
  if (!pc) N.forEach((q, i) => { if (i > 1) q.simples = 1; });
  for (const q of N) q.simples = q.simples || 0;
  const ini = pc ? DEVP.tier ? 2 : 0 : DEVP.kind === "forte" ? 1 : DEVP.kind === "fraco" ? 3 : 2, alto = pc ? 0 : 1, CH = "qz_noir_nivel";
  let n = -1, modo = "", ema = 60, baixo = 0, bom = 0, espera = 0, antes = 0, trava = 0, teto = pc ? alto : ini; // no celular não sobe sozinho: subir refaz as telas do desenho no meio da partida, esquenta o aparelho e ele cai de novo
  // o que o aparelho aguentou fica anotado por três dias
  try { const [q, d] = (localStorage.getItem(CH) || "").split("|"); if (Date.now() - d < 2592e5) teto = Math.max(teto, Math.min(FIM, +q || 0)); } catch (e) {}
  const poe = (q) => { q = Math.max(0, Math.min(FIM, q)); if (q === n || !MOTOR) return; n = q; MOTOR.qualidade(N[n]); document.body.classList.toggle("qzLeve", !!N[n].simples); espera = 1.2; baixo = bom = 0; if (!pc && !N[n].simples) setTimeout(() => MOTOR.prepara(true), 4000); /* celular de topo: se esquentar e descer, os programas do desenho leve já estão montados */ };
  const guarda = (q) => { teto = q; try { localStorage.setItem(CH, q + "|" + Date.now()); } catch (e) {} };
  /** BAIXA no celular também desce para os níveis 4 e 5 se o aparelho não aguentar: antes ficava presa no 3, e o AUTO acabava mais leve que ela */
  const solto = () => modo === "auto" || modo === "baixa" && !pc;
  const escolha = () => { if (QUAL.mode === modo) return; modo = QUAL.mode; trava = 0; antes = 0; poe(modo === "alta" ? alto : modo === "media" ? pc ? 1 : 2 : modo === "baixa" ? pc ? 3 : Math.max(3, teto) : Math.max(ini, teto)); };
  const alvo = () => n >= 4 ? 30 : 60;
  /** chamado a cada quadro da partida, no lugar do vigia do desenho antigo */
  const vigia = (dt) => {
    if (!window.PONTE || !PONTE.pronto) return false; escolha();
    if ((espera -= dt) > 0) { ema = 0; return true; } ema = ema ? ema + (1 / dt - ema) * .05 : 1 / dt;
    if (!solto() || trava) return true;
    // desceu e nada melhorou: quem segura não é o desenho (bateria fraca prende a tela em 30). Volta a imagem boa e não mexe mais
    // no nível 4 o jogo anda a 30 de propósito, então ali não dá para comparar: sem esta conta um aparelho de 35 quadros voltava para o nível pesado e ficava preso nele
    if (antes && n >= 4) { antes = 0; bom = 0; }
    if (antes && (bom += dt) > 2) { if (ema < antes * 1.08 && ema > 28) { trava = 1; antes = 0; guarda(pc ? alto : ini); poe(modo === "baixa" ? 3 : ini); return true; } antes = 0; bom = 0; }
    if (ema < alvo() * .84) { baixo += dt; bom = antes ? bom : 0; } else { baixo = Math.max(0, baixo - dt); if (ema > alvo() * .96) bom += dt; }
    if (baixo > (pc ? 1.2 : .8) && n < FIM) { antes = ema; guarda(Math.max(teto, n + 1)); poe(n + 1); }
    else if (!antes && bom > 25 && n > teto && modo === "auto") poe(n - 1);
    return true;
  };
  escolha();
  return { vigia, escolha, poe, N, get simples() { return n >= 0 && !!N[n].simples; }, get nivel() { return n; }, get chuva() { return n < 0 ? 80 : N[n].chuva; }, pc, get fps() { return ema; } };
})();
