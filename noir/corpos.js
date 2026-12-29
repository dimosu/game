// CORPOS: cada vilão tem o próprio corpo, desenhado em nove peças e encaixado no esqueleto do jogo.
// A peça vem reta (junta em cima, ponta embaixo); aqui ela gira junto com o osso.
"use strict";
window.CORPOS = (() => {
  const PI = Math.PI, QUEM = { adega: "ademir", lava: "moacir", quadra: "toninho", copa: "afogado", lapa: "momo", trem: "maquinista" }, SC = { ademir: 1.2, moacir: 1.26, toninho: 1, afogado: 1.1, momo: 1.24, momosolto: 1.24, dono: 1.27, maquinista: 1.2 }, LARGO = { momo: { cab: 1.05 } };
  // junta de cada peça: x e y de 0 a 1 (y de cima para baixo) e o ângulo do osso quando a peça está reta
  const J = { peito: [.46, .97, PI / 2], cabeca: [.44, .93, PI / 2], bacia: [.5, .18, -PI / 2], braco: [.5, .14, -PI / 2], ante: [.5, .08, -PI / 2], mao: [.5, .1, -PI / 2], coxa: [.5, .12, -PI / 2], canela: [.5, .08, -PI / 2], pe: [.3, .22, 0] };
  const PR = {}; const nome = (z) => { if (!z) return ""; if (z.vil === "lapa") return z.ex && z.ex.livre ? "momosolto" : "momo"; if (z.vil) return QUEM[z.vil] || ""; if (z.nome === "O MAQUINISTA") return "maquinista"; if (z.boss && !z.cap && window.HIST && HIST.camp() && M().id === "lapa") return "dono"; return ""; };
  function carrega(n) {
    if (PR[n]) return PR[n]; const G = PONTE.G, B = G.B, v = PR[n] = { n, sub: [], o: [], a: [], falta: 9, ok: 0 }; const os = B.E.marcos.os;
    for (const t in J) { const i = new Image(); i.onload = () => { const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; c.getContext("2d").drawImage(i, 0, 0); const q = B.poe3(c, i.width * J[t][0], i.height * J[t][1]); B.sobe(...q.c); os.forEach((o, k) => { if (o.t === t) { v.sub[k] = q.c; v.o[k] = q.o; v.a[k] = t === "pe" ? o.plano : J[t][2]; } }); if (!--v.falta) v.ok = 1; }; i.onerror = () => { v.erro = 1; }; i.src = "noir/pecas/etapas/cp-" + n + "-" + (t === "cabeca" ? "cab" : t) + ".png"; } return v;
  }
  /** MOACIR: a lataria é pintada junto com cada parte do corpo (moacira). Cada pneu devolvido arranca um pedaço, e aí aparece a parte sem ela (moacir) */
  const LATA = [["coxa", "canela"], ["braco", "ante"], ["peito", "cabeca"]]; // ordem em que cai: pernas, braços, peito e máscara
  function lataria(b, v) { const n = b.o.vil === "lava" && window.VILOES && VILOES.V && VILOES.V.id === "lava" ? VILOES.V.placa : 0, a = carrega("moacira"); if (!a.ok) return v; if (n >= 3) return a; const k = "_l" + n; if (v[k]) return v[k]; const os = PONTE.G.B.E.marcos.os, fora = new Set(LATA.slice(0, 3 - n).flat()), m = { n: v.n, sub: [], o: [], a: [], ok: 1 }; os.forEach((o, i) => { const q = fora.has(o.t) || !a.sub[i] ? v : a; m.sub[i] = q.sub[i]; m.o[i] = q.o[i]; m.a[i] = q.a[i]; }); return v[k] = m; }
  /** espécie do esqueleto: quem tem corpo próprio usa o do Marcos, que tem proporção de gente */
  function esp(z) { const n = nome(z); if (!n) return ""; if (!z.sc || z.vil) z.sc = SC[n]; carrega(n); return "marcos"; }
  const de = (b) => { if (!b.o) return null; if (b.cpN === undefined || b.o.vil === "lapa") b.cpN = b.esp === "marcos" ? nome(b.o) : ""; const v = b.cpN && carrega(b.cpN); return v && v.ok ? v.n === "moacir" ? lataria(b, v) : v : null; };
  function desenha(B, b, v, sub, tom) {
    const q_ = b.queimado ? .6 : 1.75, U = [q_, q_, q_], base = sub || v.sub; B.ossos(b.e3, b.A, b.P, { falta: b.falta, some: () => true, depois(i, o, p, a) { const c = base[i]; if (!c) return; const e = o.lado === "L" ? .72 : 1; B.peca(c, v.o[i], B.esc3, p[0], p[1], a - v.a[i], [U[0] * e, U[1] * e, U[2] * e]); } });
  }
  return { esp, de, desenha, nome, carrega, LATA };
})();
