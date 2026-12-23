/** Cômodo pronto desmontado em peças. O desenho original de cada cômodo (ZONES.x.draw) passa por SOLTA.marca antes de cada comando;
    aqui o mesmo desenho roda de novo e só os comandos escolhidos vão para a folha, então o carro, a placa e o muro viram figuras separadas. */
const SOLTA = window.SOLTA = (() => {
  const M = 80; // sobra dos dois lados do cômodo, para o que passa da parede
  let ativo = null;
  /** Chamada antes de cada comando do draw; volta = 1 no começo de cada volta de um for. Fora do criador devolve o próprio canvas. */
  function marca(c, n, volta) {
    if (!ativo) return c;
    if (!volta) return ativo.troca("" + n);
    const k = ativo.voltas[n] = (ativo.voltas[n] == null ? -1 : ativo.voltas[n]) + 1;
    return ativo.troca(n + "." + k);
  }
  const R1 = {};
  /** O cômodo sozinho, com andar e escada resolvidos como no mapa dele. */
  function comodo(z) {
    if (R1[z]) return R1[z];
    const L = LEVELS.find((q) => (q.zones || []).includes(z)), m = genLevelZ(Object.assign({}, L, { zones: [z], start: 0, merchant: [], doors: [], npcs: [], ends: [() => {}, () => {}] }));
    return R1[z] = { m, r: m.rooms[0], s: L.seed * 7 + L.zones.indexOf(z) * 131, s2: L.seed * 3 + L.zones.indexOf(z) };
  }
  /** Roda o desenho do cômodo, sempre com o mesmo sorteio (grafite inclusive); troca(chave) diz em que folha o próximo comando sai. */
  function roda(z, parte, troca) {
    const q = comodo(z), foot = FOOT, monta = INK.monta, desl = P.desloca, uso = GRAF.use;
    let ant = null;
    // a folha troca no meio do desenho: a cor escolhida num comando vale para o seguinte
    const passa = (k) => { const x = troca(k); if (ant && x !== ant) { x.fillStyle = ant.fillStyle; x.strokeStyle = ant.strokeStyle; x.lineWidth = ant.lineWidth; } return ant = x; };
    P.desloca = 1; GRAF.use = GRAF.r.map(() => 0); FOOT = null; INK.monta = { id: "criador", rooms: [] };
    ativo = { troca: passa, voltas: {} };
    try { ZONES[z][parte](passa("0"), RNG(parte === "fg" ? q.s2 : q.s), q.r, q.m); } finally { ativo = null; P.desloca = desl; GRAF.use = uso; FOOT = foot; INK.monta = monta; }
  }
  /** Folha do tamanho do cômodo, com x = 0 no começo dele. */
  function folha(z) {
    const q = comodo(z), [c, x] = mkCanvas(q.r.w + M * 2, VH);
    x.imageSmoothingEnabled = false; x.translate(M - q.r.x0, 0);
    return [c, x];
  }
  let NADA = null;
  /** Só os comandos da lista, numa folha: a parte "fg" é o que fica na frente do personagem. */
  function pinta(z, parte, L) {
    const [c, x] = folha(z), tem = new Set(L), ok = (k) => tem.has(k) || tem.has(k.split(".")[0] + "*");
    if (!NADA) NADA = mkCanvas(1, 1)[1];
    roda(z, parte, (k) => { if (ok(k)) return x; NADA.setTransform(1, 0, 0, 1, 9, 9); return NADA; });
    return c;
  }
  /** Desenha f de X até X + w repetindo no espelho: a emenda nunca aparece. */
  function repete(c, f, X, w, y = 0, h = f.height) {
    for (let x = 0, n = 0; x < w; x += f.width, n++) {
      const q = Math.min(f.width, w - x);
      if (n % 2) { c.save(); c.translate(X + x + q, y); c.scale(-1, 1); c.drawImage(f, f.width - q, 0, q, f.height, 0, 0, q, h); c.restore(); } else c.drawImage(f, 0, 0, q, f.height, X + x, y, q, h);
    }
  }
  const GUARDA = new Map();
  const guarda = (k, fn) => {
    k += "|" + DRAW_PERIOD + "|" + (INK.ok ? 1 : 0) + (GRAF.im.complete ? 1 : 0);
    let v = GUARDA.get(k);
    if (!v) { if (GUARDA.size > 24) GUARDA.delete(GUARDA.keys().next().value); GUARDA.set(k, v = fn()); }
    return v;
  };
  /** A parede (e a tira de chão atrás da linha dos pés) do cômodo pronto, sem peça nenhuma. */
  const fundo = (z) => guarda("f" + z, () => { const w = ZONES[z].w, [c, x] = mkCanvas(w, VH); x.drawImage(pinta(z, "draw", SOLTA.Z[z].b), -M, 0); return c; });
  /** Todas as peças do cômodo de uma vez: { id: folha do tamanho dela }. O desenho roda uma vez só para cada parte. */
  const figuras = (z) => guarda("p" + z, () => {
    const q = comodo(z), F = {}, foi = [ESCRITA, LEGIVEL];
    if (!NADA) NADA = mkCanvas(1, 1)[1];
    ESCRITA = null; LEGIVEL = 0;
    try {
      for (const parte of ["draw", "fg"]) {
        const de = {};
        for (const g of SOLTA.Z[z].g) if ((g[7].fg ? "fg" : "draw") === parte) { const [c, x] = mkCanvas(g[5], g[6]); x.imageSmoothingEnabled = false; x.translate(-g[3] - q.r.x0, -g[4]); F[g[0]] = c; for (const k of g[2]) de[k] = x; }
        if (Object.keys(de).length) roda(z, parte, (k) => de[k] || de[k.split(".")[0] + "*"] || (NADA.setTransform(1, 0, 0, 1, 9, 9), NADA));
      }
    } finally { ESCRITA = foi[0]; LEGIVEL = foi[1]; }
    return F;
  });
  return { M, Z: {}, marca, comodo, roda, folha, fundo, figuras, repete };
})();
