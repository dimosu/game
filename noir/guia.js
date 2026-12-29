// GUIA: o jogador sempre sabe para onde ir e o que fazer. Um só lugar decide o alvo da seta da borda, da marca no cenário e das linhas de desafio.
// Ordem: lugar marcado no mapa (noir/radio.js), missão da história, loja na pausa (até entrar nela), últimos zumbis da onda, desafios com lugar certo. Porta fechada no caminho vira o alvo.
window.GUIA = (() => {
  const NOME = { melee: ["MATE {n} NO CORPO A CORPO", "arma 3 na mão, de perto"], head: ["{n} ABATES NA CABEÇA", "mire na cabeça"], plank: ["PREGUE {n} TÁBUAS", "conserte janelas e grades quebradas"], door: ["ABRA {n} PORTAS", "junte grana e libere a passagem"], boom: ["{n} ABATES COM EXPLOSÃO", "granada ou tiro no galão vermelho"], special: ["MATE {n} ESPECIAIS", "os zumbis diferentes dos comuns"], clean: ["{n} ONDA SEM CAIR DE 50% DE VIDA", "não deixe a vida passar da metade"], streak: ["{n} ABATES NUMA ONDA SÓ", "não pare de matar"], box: ["USE A GELADEIRA {n}X", "ela solta uma arma surpresa"] };
  const real = (v) => "R$ " + String(v).replace(/\B(?=(\d{3})+$)/g, "."), p_ = () => S.player, perto = (l) => { const p = p_(); return l.reduce((a, b) => !a || Math.abs(b.x - p.x) < Math.abs(a.x - p.x) ? b : a, null); };
  const etapa = () => window.ETAPA && ETAPA.on;
  let viuLoja = -1;
  const noMeio = (x) => { const p = p_(), m = M(); return perto((m.doors || []).filter((d) => !S.opened[d.id] && d.x > Math.min(p.x, x) + 2 && d.x < Math.max(p.x, x) - 2)); };
  /** se há porta fechada no caminho, o próximo passo é ela */
  const via = (g) => { if (!g) return null; const at = window.PONTE && PONTE.atalho && PONTE.atalho(g.x); if (at && at.sai && window.PORTAO && PORTAO.preso()) return null; if (at) return S.opened[at.d.id] ? { ...g, x: at.x, y: G0, t: at.sai ? "SAIA PELA PORTA" : "ENTRE PELA PORTA", fim: g.t, alto: 118 } : { x: at.x, y: G0, t: "ABRA A PORTA · " + real(at.d.price), porta: at.d, fim: g.t, alto: 118 }; const d = noMeio(g.x); return d ? { x: d.x, y: d.y, t: "ABRA A PORTA · " + real(d.price), porta: d, fim: g.t, alto: 118 } : g; };
  function historia() {
    if (etapa()) { if (window.CINE && (CINE.filmeOn || CINE.on)) return null; let l = null; try { l = ETAPA.alvo && ETAPA.alvo(); } catch (e) {} const g = l && l.length ? perto(l.map((q) => ({ x: q[0], t: "POR AQUI" }))) : null; return g && { ...g, etapa: 1 }; }
    const v = window.MOTIVO && MOTIVO.alvo(); if (v) return via({ ...v, vai: 1 }); const g = window.NHUD && NHUD.alvo ? NHUD.alvo() : null; return g ? via({ ...g, main: 1 }) : null;
  }
  /** lugar de cada desafio. null = desafio que se cumpre em qualquer lugar */
  function lugar(a) {
    const m = M(), p = p_(); if (!a || a.done || !p) return null;
    if (a.k === "box") return m.box && m.box.x != null ? via({ x: m.box.x + BOX_W / 2, y: m.box.y, t: S.box && S.box.state === "ready" ? "PEGUE A ARMA" : "GELADEIRA · " + real(BOX_PRICE), alto: 122 }) : null;
    if (a.k === "door") { const d = perto((m.doors || []).filter((d) => !S.opened[d.id] && !noMeio(d.x))); const f = d && window.PONTE && PONTE.semPorta && PONTE.semPorta(d) && PONTE.atalho(d.x + 40); return d && { x: f ? f.x : d.x, y: d.y, t: "PORTA · " + real(d.price), porta: d, alto: 118 }; }
    if (a.k === "plank") { const b = perto((S.bars || []).filter((b) => opened(b.req) && b.planks < b.max && !noMeio(b.x))); return b && { x: b.x, y: b.y, t: "JANELA QUEBRADA", alto: 112 }; }
    return null;
  }
  /** linha do desafio no canto: texto, como se faz e a direção */
  function linha(a) {
    const N = NOME[a.k]; if (!N) return { t: a.t, d: "", s: "" }; const g = lugar(a), p = p_(), custo = g && (g.porta ? g.porta.price : a.k === "box" && S.box.state !== "ready" ? BOX_PRICE : 0); let d = a.done ? "" : N[1], s = "";
    if (g && g.porta && a.k === "box") d = "fica atrás da porta de " + real(g.porta.price); else if (a.k === "box") d = N[1] + " por " + real(BOX_PRICE); if (custo > p.cash) d += " · faltam " + real(custo - p.cash); if (a.k === "plank" && !g) d = "tudo inteiro agora: volte quando quebrarem";
    if (g) { const x = g.x - p.x, k = Math.round(Math.abs(x) / 34); s = k < 2 ? "AQUI" : x < 0 ? "◄ " + k + " m" : k + " m ►"; } return { t: N[0].replace("{n}", a.n), d, s };
  }
  function ultimos() { if (S.buyPhase.active || S.wait || S.spawned < S.toSpawn) return null; const v = S.zs.filter((z) => z.state !== "dead" && z.state !== "out"); if (!v.length || v.length > 4) return null; const z = perto(v); return { x: z.x, y: z.y, t: v.length > 1 ? "ÚLTIMOS ZUMBIS" : "ÚLTIMO ZUMBI", zumbi: 1 }; }
  function alvo() {
    const p = p_(); if (!p || p.dead || typeof M !== "function") return null; if (S.shopOpen) { viuLoja = S.round; return null; }
    const mk = window.RADINHO && RADINHO.alvo(); if (mk) return via(mk); // o lugar que a pessoa marcou no mapa vem antes de tudo
    const c = window.LENTE && LENTE.z && LENTE.n > 0 && LENTE.camera(); if (c) return { ...c, t: "QUEBRE A CÂMERA" }; const V = window.VILOES && VILOES.V, an = V && V.id === "lapa" && V.z.state !== "dead" && VILOES.antena(); if (an) return { x: an.x, y: an.gy, t: "DERRUBE A ANTENA", alto: 112 }; const h = historia(); if (etapa()) return h; const pz = S.buyPhase.active && !S.wait; if (h && window.MOTIVO && MOTIVO.vou) return h; if (pz && S.stall && viuLoja !== S.round && (!h || S.buyPhase.t > 0)) return via({ x: S.stall.x + 40, y: S.stall.y, t: "LOJA", loja: 1 }); if (h) return h; const u = ultimos(); if (u) return u;
    for (const a of S.missions || []) { const g = lugar(a); if (g) return g; } return null;
  }
  let seta = null;
  /** marca no cenário: a mesma seta das missões, em cima do alvo, com um brilho no chão */
  function desenha(PL, LZ, tempo) {
    if (etapa() || S.shopOpen || !p_() || p_().dead) return; const g = alvo(), K = 90 / 62; if (!seta) { const c = document.createElement("canvas"); c.width = 13; c.height = 10; const x = c.getContext("2d"); x.fillStyle = "#fff"; for (let i = 0; i < 6; i++) { x.fillRect(i, i, 2, 3); x.fillRect(11 - i, i, 2, 3); } seta = MOTOR.textura(c); }
    const poe = (gx, gy, alto, c) => { const x = gx * K, y = Math.max(0, (322 - (gy == null ? 322 : gy)) * K) + alto; PL.push({ tex: seta, o: [x - 6.5, y + Math.sin(tempo * 4) * 3, 20], u: [13, 0, 0], w: [0, 10, 0], cor: [...c, .22], rug: 1 }); LZ.push({ x, y: y - 14, z: 26, r: 46, c, i: .34 + .12 * Math.sin(tempo * 4), limpo: 1 }); };
    if (window.RADINHO) RADINHO.desenha(poe); if (!g || g.zumbi || g.loja || g.main && !g.porta) return; poe(g.x, g.y, g.alto || 110, [1, .82, .45]);
  }
  return { alvo, lugar, linha, desenha, real };
})();
