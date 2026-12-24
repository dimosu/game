// FORÇA: quanto vale um soco e um tiro contra cada tipo de zumbi. A vida do zumbi cresce com a onda e o dano da arma não,
// então cada golpe tira no mínimo uma fração da vida total. Zumbi comum cai rápido, o especial aguenta o dobro, o bruto e o de elite aguentam bem mais.
// Chefe não entra aqui. No PESADELO a fração cai a menos da metade: aí sim um pente some num zumbi só.
"use strict";
window.PESO_GOLPE = (() => {
  const GOLPE = { soco: .34, faca: .5, taco: .6, facao: .75, lanca: .75, machado: 1, katana: 1, marreta: 1.2, coronha: .4, chute: .2 };
  const dif = () => { try { const v = HIST.modo() ? HIST.dif("hp") : 1; /* fácil .75, normal 1, difícil 1.3, pesadelo 1.7 */ return v < .9 ? 1.3 : v < 1.2 ? 1 : v < 1.6 ? .72 : .4; } catch (e) { return 1; } };
  /** 1 = comum, 0.5 = especial, 0.22 = bruto ou elite, 0 = chefe */
  const tipo = (z) => z.boss || z.vil || z.cap || z.nome || !(z.maxHp > 0) ? 0 : z.ab === "brute" || z.elite ? .22 : z.ab && !/^(runner|crawl|dog|leap)$/.test(z.ab) || z.armor === 1 ? .5 : 1;
  const golpe = (z, d, k) => Math.max(d, (z.maxHp || 0) * (GOLPE[k] || .34) * tipo(z) * dif());
  /** st = arma com o nível aplicado; q = perda por atravessar corpos ou pela distância */
  function tiro(z, d, head, st, W, q) { const n = W.pellets || 1, t = st.dmg * n, f = head ? Math.min(1.1, .3 + t * .0045) : Math.min(.6, .08 + t * .0017); return Math.max(d, (z.maxHp || 0) * f / n * q * tipo(z) * dif()); }
  /** golpe que pega de verdade corta o ataque de quem apanhou */
  function tonteia(z, t) { if (tipo(z) < .5 || z.state === "dead") return; z.swing = 0; z.atkT = Math.max(z.atkT || 0, t + .2); z.hurtT = Math.max(z.hurtT || 0, t); z.anim = "Hurt"; z.at = 0; }
  return { golpe, tiro, tonteia, tipo, dif };
})();
