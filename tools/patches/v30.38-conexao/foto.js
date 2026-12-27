  // Foto da partida. Quem está direto e quem está pelo servidor recebem fotos separadas, cada uma no seu ritmo: um parceiro com
  // conexão ruim não deixa mais a dos outros lenta.
  function foto(F, rel, hz) {
    F.n++;
    const c = rel ? 1 : 0, key = F.n % hz === 1, third = F.n % 3 === 0, near = [S.player];
    const a = [actorOut(S.player, 0)];
    for (const b of S.bots || []) if (!b.gone) { a.push(actorOut(b, b.slot)); if (!b.out) near.push(b); }
    // foto completa 1x por segundo; zumbi longe de todo mundo vai 1 a cada 3 fotos (só pra continuar vivo nas outras)
    const zr = [];
    for (const z of S.zs) {
      if (!z.nid) continue;
      let far = !key && !third && z.state !== "dead" && !z.boss;
      if (far) for (const q of near) if (Math.abs(q.x - z.x) < VW * 0.8) { far = false; break; }
      zr.push(far ? [z.nid] : zRow(z, key, c));
    }
    const snap = { r: S.round, tm: Math.round(now()), z: zr, a, fx: F.fx.splice(0) };
    const bs = S.bars.map((b) => b.planks), bk = bs.join(","), ok = Object.keys(S.opened);
    if (key || bk !== F.bars) { snap.b = bs; F.bars = bk; }
    if (key || ok.length !== F.opN) { snap.o = ok; F.opN = ok.length; }
    if (key && M().mesa) snap.mg = [M().mesa.x, M().mesa.room, M().box.x, S.boxRoom];
    if (key) { snap.pg = []; for (const k in st.links) snap.pg.push([+k, st.links[k].rtt || 0]); }
    if (S.beam) { const B = S.beam; snap.bm = [Math.round(B.x0), Math.round(B.y0), Math.round(B.x1), Math.round(B.y1), B.on ? 1 : 0]; }
    if (S.bmark) snap.mk = [Math.round(S.bmark.x), Math.round(S.bmark.y), Math.round(S.bmark.t * 100) / 100];
    if (S.buyPhase.active) snap.bp = [Math.round(S.buyPhase.t * 10) / 10, S.buyPhase.duration];
    return snap;
  }
  function fotos(rdt) {
    const G = [[], []], fx = [], me = myShots();
    for (const k in st.links) G[st.links[k].ok() ? 0 : 1].push(st.links[k]);
    if (me.length) fx.push([0, me]);
    for (const k in st.fxq) if (st.fxq[k].length) fx.push([+k, st.fxq[k].splice(0)]);
    st.fo = st.fo || [0, 1].map(() => ({ T: 0, n: 0, fx: [] }));
    for (let c = 0; c < 2; c++) {
      const F = st.fo[c], L = G[c], hz = c ? rtT().hz : T.snapHz;
      if (!L.length) { F.fx = []; F.n = 0; continue; }
      if (F.fx.length < 40) F.fx.push(...fx);
      if ((F.T -= rdt) > 0) continue;
      F.T = Math.max(0, F.T + 1 / hz); // guarda a sobra: em aparelho de 30 quadros o ritmo caía para 10 por segundo
      const m = { k: "S", d: foto(F, c, hz) };
      // dois convidados pelo servidor: uma mensagem só serve para os dois
      if (c && L.length > 1 && L.every((l) => l.v2) && st.rt && st.rt.ok) { m.to = -1; m.fr = 0; m._l = 1; m._aa = {}; for (const l of L) m._aa[l.slot] = [l.rs, l.qi]; st.rt.send(m); }
      else for (const l of L) l.send(m, true);
    }
  }
  // Desenho do que vem da rede. Cada foto traz a hora de quem mandou (tm); o aparelho desenha um tiquinho no passado dessa hora, sempre o
  // mesmo tanto (D), entre as duas fotos em volta. Assim quem anda reto aparece andando reto mesmo com foto chegando cedo ou tarde.
  // D = intervalo entre fotos + o quanto a rede está variando agora: em internet boa fica curto sozinho. Nunca prevê para a frente (v29.28).
  function relogio(o, t, tm) {
    const a = t - tm;
    if (o.off == null || Math.abs(a - o.off) > 3000) { o.off = a; o.j = 5; o.g = 50; o.D = 60; } // primeira foto, ou o outro ficou parado
    else {
      if (tm - o.tm < 400) o.g += (tm - o.tm - o.g) * 0.1;
      o.off = Math.min(a, o.off + 0.2); // sobe devagar: os relógios dos aparelhos não andam iguais e a rota pode mudar
      const e = a - o.off;
      o.j += (e - o.j) * (e > o.j ? 0.3 : 0.02);
    }
    o.tm = tm;
    o.D += (clamp(o.g + o.j, 35, 300) - o.D) * 0.1;
  }
  function amostra(q, tm, x, y) {
    const L = q._am || (q._am = []);
    L.push([tm, x, y]);
    if (L.length > 12) L.shift();
  }
  function onde(L, o) {
    const p = now() - o.off - o.D;
    let i = L.length - 1;
    while (i > 0 && L[i][0] > p) i--;
    const a = L[i], b = L[i + 1];
    if (!b || p <= a[0]) return [a[1], a[2]];
    if (Math.abs(b[1] - a[1]) > 140 || Math.abs(b[2] - a[2]) > 90) return [b[1], b[2]]; // teleporte, volta à vida
    const k = (p - a[0]) / (b[0] - a[0]);
    return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  }
