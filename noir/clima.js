// CLIMA da partida no visual noir (window.CLIMA): tempo limpo, garoa, chuva, tempestade, neblina, ventania, cinzas e areia (só em Copacabana).
// Quem escolhe é a agenda do FXV (index.html): sai da semente da partida e muda com a onda, então no online todos veem o mesmo sem nada ir pela rede.
// Aqui só se desenha: as partículas e o ar. A quantidade sai de LEVE.chuva (300 no computador, 40 a 120 no celular).
"use strict";
window.CLIMA = (() => {
  const R = Math.random, rnd = (a, b) => a + (b - a) * R(), mix = (a, b, k) => a + (b - a) * k;
  // chuva: gotas (parte do limite), queda, vento e comprimento do risco. solto: folha, papel, cinza ou grão. ar: o que muda no ar da rua
  const T = {
    clear: { nome: "Limpo", ar: {} },
    garoa: { nome: "Garoa", chuva: { n: .4, v: 330, w: -18, L: 6, a: .26, s: .45 }, ar: { k: 1.12, d: 1.15, sol: .55 } },
    rain: { nome: "Chuva", chuva: { n: 1, v: 520, w: -46, L: 13, a: .34, s: .55 }, ar: { k: 1.1, sol: .35 } },
    storm: { nome: "Tempestade", chuva: { n: 1.35, v: 640, w: -190, L: 17, a: .38, s: .6 }, solto: { q: "folha", n: .05, w: -260 }, ar: { exp: .86, k: 1.3, sol: .12 } },
    nevoa: { nome: "Neblina", solto: { q: "gota", n: .12, w: -9 }, ar: { z0: .12, z1: .62, k: 1.75, d: 1.9, claro: 1.9, sol: .3 } },
    vento: { nome: "Ventania", solto: { q: "folha", n: .36, w: -230 }, ar: { d: .85, sol: .8 } },
    cinza: { nome: "Cinzas", solto: { q: "cinza", n: .55, w: -22 }, ar: { z0: .5, z1: .8, k: 1.35, d: 1.35, tinge: [3.6, 1.45, .7], sol: .4 } },
    sand: { nome: "Areia", solto: { q: "areia", n: 1, w: -330 }, ar: { z0: .3, z1: .7, k: 1.5, d: 1.3, tinge: [3.4, 1.7, .7], sol: .45 } }
  };
  const FOLHA = [[.34, .5, .15], [.66, .4, .12], [.8, .56, .18], [1, .97, .88]], C = { gotas: [], soltos: [], dentro: 0, dt: 0 };
  const FX = () => typeof FXV !== "undefined" ? FXV.st : null;
  /** clima de agora e a força dele (0 a 1). Nos trechos entre capítulos chove, como sempre; o que é coberto fica seco */
  function agora() { if (window.ETAPA && ETAPA.on) return ETAPA.seco ? ["clear", 0] : ["rain", 1]; const s = FX(); return s && T[s.wx] ? [s.wx, s.k] : ["clear", 0]; }
  /** o ar da rua com o clima por cima. Dentro de casa quase não muda */
  function ar(a, fora, dt) {
    const at = window.ARENA && ARENA.tom(); C.dentro = mix(C.dentro, fora ? 0 : 1, dt ? 1 - Math.exp(-dt * 3) : 0); const [w, f] = agora(), q = T[w].ar, k = f * (1 - .8 * C.dentro), m = (v) => v == null ? 1 : mix(1, v, k), t = q.tinge || [1, 1, 1], cl = m(q.claro);
    return { ceu: a.ceu, chao: a.chao, cor: a.cor.map((v, i) => v * m(t[i]) * cl * (at ? at[i] : 1)), z0: a.z0 * m(q.z0), z1: a.z1 * m(q.z1), k: a.k * m(q.k), d: a.d * m(q.d), exp: a.exp * m(q.exp), tom: a.tom, sol: m(q.sol) };
  }
  const solta = (q, cx, hw, novo) => { q.x = cx + (R() * 2 - 1) * hw; q.y = novo ? R() * 330 : 330 + R() * 40; q.z = -64 + R() * 220; q.g = R() * 6.28; q.r = R(); q.c = FOLHA[R() * FOLHA.length | 0]; return q; };
  /** PQ recebe as partículas do quadro; part, os respingos. livre(x, y, z) diz se ali é céu aberto */
  function cai(dt, cam, meia, PQ, part, livre, t) {
    const [w, f] = agora(), d = T[w], teto = (window.LEVE ? LEVE.chuva : 300) * f, hw = meia + 60;
    const volta = (q) => { if (q.x < cam.x - hw) q.x += hw * 2; if (q.x > cam.x + hw) q.x -= hw * 2; };
    const h = d.chuva, n = h ? Math.round(h.n * teto) : 0; if (C.gotas.length > n) C.gotas.length = n;
    for (let i = 0; i < n; i++) { let q = C.gotas[i]; if (!q || q.y < 0) { if (q && R() < .25 && livre(q.x, 1, q.z)) part.push({ x: q.x, y: 1, z: q.z, s: .5, c: [.7, .8, .95], a: .4, vx: rnd(-16, 16), vy: rnd(18, 42), g: 260, vida: .16, luz: 1 }); q = C.gotas[i] = { x: cam.x + (R() * 2 - 1) * hw, y: R() * 60 + (q ? 330 : R() * 330), z: -64 + R() * 300, v: rnd(1, 1.35) }; }
      q.y -= h.v * q.v * dt; q.x += h.w * dt; volta(q); if (livre(q.x, q.y, q.z)) PQ.push({ x: q.x, y: q.y, z: q.z, s: h.s, c: [.75, .85, 1], a: h.a, dx: -h.w / h.v * h.L, dy: h.L, luz: 1 }); }
    const o = d.solto, m = o ? Math.round(o.n * f * (window.LEVE && !LEVE.pc ? LEVE.nivel > 2 ? 120 : 170 : 300)) : 0; if (C.soltos.length > m) C.soltos.length = m; const raj = .65 + .35 * Math.sin(t * .8) * Math.sin(t * .27 + 1);
    for (let i = 0; i < m; i++) { let q = C.soltos[i]; if (!q || q.y < 0) q = C.soltos[i] = solta(q || {}, cam.x, hw, !q || o.q === "areia"); q.g += dt * (2 + q.r * 5); q.x += o.w * raj * (.6 + q.r * .7) * dt; let p;
      if (o.q === "folha") { q.y += (-26 - 20 * q.r + Math.sin(q.g) * 46) * dt; p = { s: 1.9 + q.r * 1.2, c: q.c, a: 1, dx: Math.cos(q.g) * 3.8, dy: Math.sin(q.g * 1.3) * 2.6 }; }
      else if (o.q === "cinza") { q.y -= (13 + 14 * q.r) * dt; q.x += Math.sin(q.g * .5) * 9 * dt; const br = q.r > .88; p = br ? { s: 1.2, c: [5 + 2 * Math.sin(q.g * 2), 1.7, .35], a: 1, br } : { s: .9 + q.r, c: [.26, .245, .24], a: .75, dx: Math.cos(q.g) * 1.2, dy: 0, br: 1 }; /* a cinza tem brilho próprio fraco: no escuro ainda se vê cair */ }
      else if (o.q === "areia") { q.y -= (22 + Math.sin(q.g) * 30) * dt; p = { s: .7 + q.r * .5, c: [.42, .31, .18], a: .6, dx: 5 + q.r * 9, dy: Math.sin(q.g) * 1.2, br: 1 }; }
      else { q.y -= 9 * dt; p = { s: .5, c: [.6, .7, .8], a: .22, dx: 0, dy: 0 }; }
      volta(q); if (livre(q.x, q.y, q.z)) PQ.push(Object.assign({ x: q.x, y: q.y, z: q.z, luz: p.br ? 0 : 1 }, p)); }
  }
  let rel = 0;
  /** acendeu um relâmpago agora? Só na tempestade, junto com o trovão do FXV */
  function raio() { const s = FX(), v = s && s.wx === "storm" ? s.flash : 0, foi = v > .9 && rel <= .9; rel = v; return foi; }
  return { T, agora, ar, cai, raio, C };
})();
