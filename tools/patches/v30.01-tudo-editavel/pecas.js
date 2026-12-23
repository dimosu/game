/* ==== v30.01: cômodo pronto totalmente editável ====
   Cada desenho dos cômodos prontos vira uma peça do criador (id "z-<cômodo>-<comando>", de pecas.json) e o cômodo vira um cômodo
   livre: parede e chão originais em parede.z e chao.z, largura livre, andar, escada e luz como itens.
   Nada novo vai pela rede: o mapa (JSON) já leva tudo. */
(() => {
  const O = MAPA.O;
  const SEM_COR = /^(pracinha-10|lounge-23|ruacima-8_\d|cr_pedestal-3_\d)$/; // só preto ou véu: trocar a cor não muda nada
  for (const z in SOLTA.Z) for (const g of SOLTA.Z[z].g) {
    const [id, nome, , , , w, h, q] = g, pe = q.pe || 0;
    MAPA.def("pronto", id, nome, (c, R, x, y) => c.drawImage(SOLTA.figuras(z)[id], x, q.tp === "parede" ? y : y + pe - h),
      { zona: { z, w, h, rep: q.rep, vao: q.vao }, fixa: 1, letraFixa: 1, semCor: SEM_COR.test(id) ? 1 : 0, pisa: q.pisa, luz: q.luz && [q.luz[0] * 2, q.tp === "parede" ? q.luz[1] : q.luz[1] - h + pe].concat(q.luz.slice(2)), parede: q.tp === "parede" ? 1 : 0, atras: q.tp === "atras" ? 1 : 0 });
  }
  const tipo = (o) => O[o.t].atras ? 1 : O[o.t].parede ? 2 : 8;
  /** Troca o cômodo pronto (s.base) por um cômodo livre com a mesma cara, tudo solto. Cômodo livre volta como está. */
  function comodo(s) {
    if (!s.base) return s;
    const z = s.base, Z = ZONES[z], Q = SOLTA.Z[z], L = [];
    if (!Q) return s;
    let n = 0, ant = null;
    for (const [id, , , x, y, w, h, q] of Q.g) {
      const o = { k: "obj", t: id, x: Math.max(0, Math.min(Z.w, Math.floor(x + w / 2))), y: q.tp === "parede" ? y : Math.min(G0, y + h) };
      if (q.fg) o.pf = 1;
      if (/^[bcd]$/.test(s.est)) o.est = s.est;
      if (ant && tipo(o) < tipo(ant)) n++;
      o.z = n; L.push(ant = o);
    }
    // o que já era solto no cômodo pronto continua na frente do que era pintado
    for (const o of L) if (!(o.z -= n + 1)) delete o.z;
    const pa = Z.out ? "nada" : "reboco", c = Q.cor;
    return MAPA.limpaSala(Object.assign({}, s, { base: "", w: Z.w, fora: Z.out ? 1 : 0, parede: { tipo: pa, cor: c, z }, chao: { tipo: Z.ground === "dirt" ? "dirt" : "concrete", cor: c, z }, mov: Q.mov,
      fundo: roomBdKind({ id: MAPA.PRONTOS[z].mapa }, { T: { name: Z.name } }), itens: L.concat(Q.i, s.itens) }));
  }
  MAPA.solta = (j) => j && j.salas && j.salas.some((s) => s.base) ? MAPA.limpa(Object.assign({}, j, { salas: j.salas.map(comodo) })) : j;
  MAPA.soltaSala = comodo;
  /** O cômodo com outra largura, sempre a partir de como ele estava (s0). O que ia de ponta a ponta continua indo; ao diminuir, as
      peças se juntam para caber em vez de sumir; junto = ao aumentar, as peças se espalham também. */
  MAPA.comLargura = (s0, w, junto) => {
    const s = JSON.parse(JSON.stringify(s0)), k = w / s0.w, larg = (o) => o.k === "obj" ? O[o.t].linha ? o.w : MAPA.figObj(o).w : o.w || 24;
    const larga = (o) => larg(o) >= s0.w * 0.85, borda = Math.max(1, ...s.itens.filter((o) => !larga(o)).map((o) => Math.min(s0.w, o.x + larg(o) / 2)));
    const q = junto ? k : borda > w ? w / borda : 1;
    s.w = w;
    s.itens = s.itens.map((o) => {
      if (larga(o)) { o.x = Math.round(o.x * k); if (o.k !== "obj" || O[o.t].linha) { o.w = Math.round(o.w * k); return o; } return MAPA.comTamanho(o, larg(o) * k, null, w); }
      // andar que vai até a parede da direita continua encostando nela
      if (q === 1 && w > s0.w && o.k === "piso" && o.x + o.w / 2 >= s0.w - 4) { const a = o.x - o.w / 2; o.w = Math.round(w - a); o.x = Math.round(a + o.w / 2); return o; }
      if (q !== 1) { o.x = Math.round(o.x * q); if (/^(piso|escada|plat)$/.test(o.k)) o.w = Math.round(o.w * q); }
      return o;
    });
    return MAPA.limpaSala(s);
  };
})();
