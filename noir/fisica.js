// FISICA: liga a queda de corpo da Jolt (noir/tombo.js) à partida e espalha os empurrões: explosão, chute e pisada mexem em corpo, pedaço solto,
// planta, bicho e fumaça ao mesmo tempo. window.FISICA. É só desenho: cada aparelho faz a sua conta, nada vai pela rede e nenhum dano muda.
"use strict";
window.FISICA = (() => {
  const K = 90 / 62, G0 = 322, cl = (v, a, b) => v < a ? a : v > b ? b : v, R = Math.random, X = { on: true, ondas: [] };
  let pediu = 0, mapa = null, chave = "", cenario = null;
  const G = () => PONTE.G, etapa = () => window.ETAPA && ETAPA.on || window.CASAS && CASAS.at || window.PALCO && PALCO.P.g.length;
  /** pisos, escadas e paredes fechadas do mapa de agora, em pontos do desenho. Casa, van e etapa a pé têm só o chão */
  function cena() {
    const m = M(), e = etapa(); let n = 0; for (const k in S.opened) if (S.opened[k]) n++; const c = m.id + "|" + S.mi + "|" + n + "|" + (e ? 1 : 0); if (c === chave && m === mapa) return cenario; chave = c; mapa = m; const Y = (y) => (G0 - y) * K;
    return cenario = { k: c + "|" + m.w, plats: e ? [] : platsAt().map((p) => [p.x1 * K, Y(surfY(p, p.x1)), p.x2 * K, Y(surfY(p, p.x2))]), walls: e ? [] : (m.walls || []).filter((w) => !w.door || !S.opened[w.door]).map((w) => [w.x * K, Y(w.y2), Y(w.y1)]) };
  }
  /** só baixa a biblioteca (400 KB) com a partida já rodando. Celular de entrada fica com a queda de sempre */
  function liga() {
    if (pediu || !window.TOMBO || !PONTE.pronto) return; pediu = 1; const fraco = DEVP.kind === "fraco"; if (fraco || !X.on || typeof WebAssembly === "undefined") return; TOMBO.cena = cena;
    setTimeout(() => TOMBO.carrega(G().B.Queda), 1500);
  }
  const corpos = (f) => { const g = G(); for (const b of g.Z) if (b.morto != null && b.q) f(b.q, b); for (const p of g.CB.pedacos) if (p.cena === g.cena) f(p.q, null, p); };
  /** onda que sai de um ponto (em pontos do desenho): corpo voa, pedaço rola, zumbi vivo cambaleia, mato deita, bicho foge */
  X.sopro = (x, y, r, f) => {
    corpos((q, b) => { const c = q.centro(), px = q.x0 + q.dir * c[0], py = (q.base || 0) + c[1], dx = px - x, dy = py - y + 14, d = Math.hypot(dx, dy); if (d > r) return; const k = f * (1 - d / r) ** .7, i = q.inds[R() * q.inds.length | 0]; q.impulso(i, px, py - (q.base || 0), (dx / (d || 1)) * k + (R() - .5) * k * .3, Math.abs(dy / (d || 1)) * k * .4 + k * .75); q.dorme = 0; });
    for (const b of G().Z) if (b.morto == null && !b.chefe) { const dx = b.x - x, d = Math.hypot(dx, (b.y || 0) + 40 - y); if (d < r * 1.5) { const k = (1 - d / r / 1.5) * f / 26 * -b.d * Math.sign(dx || 1), v = b.vel, e = b.e3; v[e.raiz] = cl(v[e.raiz] + k, -16, 16); if (e.id.cabeca != null) v[e.id.cabeca] -= k * .8; for (const n of ["bracoP", "bracoL"]) if (e.id[n] != null) v[e.id[n]] += k * 1.4; } }
    X.ondas.push({ x, y, r: r * 2.4, f, t: 0 }); if (window.NATUREZA) NATUREZA.susto(x, y, r * 4);
  };
  /** chute: empurra o que estiver no chão na frente do pé */
  X.chute = (x, y, d) => corpos((q) => { const c = q.centro(), px = q.x0 + q.dir * c[0], py = (q.base || 0) + c[1], dx = (px - x) * d; if (dx < -14 || dx > 58 || Math.abs(py - y) > 46) return; const leve = q.inds.length < 6, i = q.inds[R() * q.inds.length | 0]; q.impulso(i, px, py - (q.base || 0) - 3, d * (leve ? 210 : 120), leve ? 130 : 55); q.dorme = 0; });
  /** cada pessoa na tela: chute, passo que esbarra em pedaço solto, poeira de queda */
  const PE = new WeakMap();
  X.pessoa = (p, dt) => {
    let s = PE.get(p); if (!s) PE.set(p, s = { ch: 0, y: p.y, vy: 0, x: p.x, passo: 0 }); if (!(dt > 0)) return; const x = p.x * K, y = (G0 - p.y) * K, vx = (p.x - s.x) / dt, vy = (p.y - s.y) / dt, d = p.face < 0 ? -1 : 1;
    if (p.kickT > 0) { if (!s.ch && 1 - p.kickT / (p.kickMax || .4) >= CONFIG.kick.hit) { s.ch = 1; X.chute(x + d * 16, y, d); if (window.EFEITOS) EFEITOS.poeira(x + d * 24, y, d, 1); } } else s.ch = 0;
    if (s.vy > 260 && vy < 60 && Math.abs(vx) < 900) { if (window.EFEITOS) { EFEITOS.poeira(x, y, 1, s.vy / 420); EFEITOS.poeira(x, y, -1, s.vy / 420); } if (window.NATUREZA) NATUREZA.susto(x, y, 90); }
    if (Math.abs(vx) > 70 && Math.abs(vx) < 700 && Math.abs(vy) < 40) { for (const q of G().CB.pedacos) { const o = q.q; if (!o || o.inds.length > 3 || (q.toque || 0) > PONTE.G.tempo) continue; const c = o.centro(), px = o.x0 + o.dir * c[0]; if (Math.abs(px - x) < 11 && Math.abs((o.base || 0) + c[1] - y) < 16) { q.toque = PONTE.G.tempo + .5; o.impulso(o.inds[0], px, c[1] - 2, Math.sign(vx) * Math.min(120, Math.abs(vx) * .6), 34); o.dorme = 0; } }
      s.passo += Math.abs(vx) * dt; if (s.passo > (p.running ? 46 : 40)) { s.passo = 0; if (window.EFEITOS) EFEITOS.passo(x, y, Math.sign(vx), Math.abs(vx)); } }
    s.x = p.x; s.y = p.y; s.vy = vy;
  };
  X.quadro = (dt) => { liga(); const T = window.TOMBO; if (T) { const n = LEVE.nivel; T.hz = LEVE.pc && n < 2 ? 118 : 60; T.max = LEVE.pc ? [46, 34, 22, 14, 10, 6][n] : [24, 18, 12, 6, 0, 0][n]; } for (const o of X.ondas) o.t += dt; X.ondas = X.ondas.filter((o) => o.t < .7); };
  return X;
})();
