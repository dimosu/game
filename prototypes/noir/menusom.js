// SOM DO MENU: a guerra lá embaixo, bem baixa, atrás da música. Helicóptero (o mesmo da imagem), tiroteio e explosões longe.
// Sorteados na hora, então o fundo nunca se repete igual. A música é audio/menu.ogg, tocada por LACO (emenda exata, sem buraco).
"use strict";
window.MENUSOM = (() => {
  const VOL = { longe_guerra_heli: .15, longe_guerra_tiros: .095, longe_guerra_bum: .16 }, R = Math.random, rnd = (a, b) => a + R() * (b - a);
  let G = null, vivo = 0, prox = {}; const log = [];
  const noMenu = () => typeof S !== "undefined" && S.mode === "menu" && !document.hidden && !(window.CINE && CINE.on) && SFX.musState.want === "amb";
  function toca(k, de, ate) {
    const ac = SFX.ctx, L = SOM.buf[k]; if (!L) { SOM.load(k); return 0; }
    const b = L[R() * L.length | 0], s = ac.createBufferSource(), g = ac.createGain(), p = ac.createStereoPanner(), t = ac.currentTime; s.buffer = b; s.playbackRate.value = rnd(.92, 1.05); g.gain.value = VOL[k] * rnd(.7, 1);
    p.pan.setValueAtTime(de, t); p.pan.linearRampToValueAtTime(ate, t + b.duration); s.connect(g); g.connect(p); p.connect(G); s.start(); log.push(k); if (log.length > 30) log.shift(); return b.duration;
  }
  const PLANO = { longe_guerra_heli: [3, () => rnd(14, 30)], longe_guerra_tiros: [8, () => rnd(7, 18)], longe_guerra_bum: [15, () => rnd(16, 38)] }; // [primeira vez, espera depois de acabar]
  setInterval(() => {
    try {
      const ac = SFX.ctx, bus = SFX.buses; if (!ac || !bus || !bus.fx || !window.SOM || !SOM.on || !SOM.idx) return;
      if (!G) { G = ac.createGain(); G.gain.value = 0; G.connect(bus.fx); }
      const v = noMenu(); if (v !== vivo) { vivo = v; G.gain.setTargetAtTime(v ? 1 : 0, ac.currentTime, v ? 1.2 : .25); if (v) for (const k in PLANO) prox[k] = Math.max(prox[k] || 0, ac.currentTime + PLANO[k][0]); }
      if (!v || ac.state !== "running") return;
      for (const k in PLANO) if (ac.currentTime >= prox[k]) { const l = R() < .5 ? -1 : 1, d = k === "longe_guerra_heli" ? toca(k, -.7 * l, .7 * l) : (() => { const x = rnd(-.8, .8); return toca(k, x, x); })(); prox[k] = ac.currentTime + (d ? d + PLANO[k][1]() : .5); }
    } catch (e) {}
  }, 300);
  return { log, get vivo() { return vivo; }, get no() { return G; } };
})();
