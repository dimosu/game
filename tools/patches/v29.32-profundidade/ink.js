// ===== INK (v29.32): props esculpidos no Ink Studio (tools/ink, MIT) e acabados no estilo pixelart-gaussiansplat.
// O atlas media/ink/props.png sai de `python3 tools/ink/assar.py`. Aqui eles são assentados no chão de trás de cada
// cômodo (no canvas principal, então a luz do mapa já pega neles), sem cobrir perk, saída, escada, porta, baú ou banca.
const INK = (() => {
  const R = __INK_RECTS__; // id: [x, y, w, h, pivôX, pivôY]
  const im = new Image();
  let ok = 0;
  im.onload = () => {
    ok = 1;
    for (const k in LAYERS) if (LAYERS[k] && LAYERS[k].inkMiss) delete LAYERS[k];
  };
  im.src = "media/ink/props.png";
  // Extras por cômodo, além dos props que o próprio mapa já desenha (esses viram Ink pelo INK.troca, no mesmo lugar).
  // Pouca coisa e com sentido (pedido do dono): cada prop tem um canto preferido [id, fração do cômodo] e só anda
  // dali para achar chão livre. Lixo, garrafa vazia e sangue são o normal do apocalipse; o resto fica onde uma cidade deixaria.
  const SALAS = {
    AVENIDA: [["saco-lixo", 0.04], ["poste", 0.3], ["garrafas-chao", 0.4], ["moto", 0.75], ["saco-lixo.e", 0.96]],
    PRACINHA: [["samambaia", 0.06], ["poste", 0.35], ["garrafas-chao.e", 0.55], ["moto-tombada.dest", 0.9]],
    ADEGA: [["engradado", 0.03], ["garrafas-chao", 0.45]],
    LOUNGE: [["sofa.roxo.lado", 0.03], ["samambaia", 0.12], ["planta", 0.97]],
    ESTOQUE: [["engradado.e", 0.04], ["tambor", 0.1], ["pneu", 0.95]],
    QUINTAL: [["pneu", 0.08], ["saco-lixo.e", 0.6], ["moto.dest", 0.8], ["planta", 0.96]]
  };
  // v29.35: os outros mapas (chave "mapa:CÔMODO"), mesma regra da Adega: pouco, no canto certo, nada no caminho
  Object.assign(SALAS, {
    "lava:RUA": [["saco-lixo", 0.04], ["poste", 0.32], ["garrafas-chao", 0.5], ["moto", 0.82]],
    "lava:PATIO": [["pneu", 0.05], ["saco-lixo.e", 0.6], ["tambor", 0.92]],
    "lava:BOX DE LAVAGEM": [["pneu", 0.03], ["tambor.e", 0.96]],
    "lava:RECEPCAO": [["planta", 0.03], ["samambaia", 0.95]],
    "lava:DEPOSITO": [["engradado", 0.04], ["tambor", 0.12], ["caixa.amarelo", 0.9]],
    "lava:CASA DOS FUNDOS": [["planta", 0.97]],
    "lava:QUINTAL": [["pneu", 0.08], ["saco-lixo.e", 0.55], ["moto.dest", 0.84], ["planta", 0.97]],
    "quadra:RUA DE CIMA": [["saco-lixo", 0.04], ["poste", 0.3], ["moto", 0.7], ["garrafas-chao.e", 0.92]],
    "quadra:BARRACAS": [["engradado", 0.05], ["garrafas-chao", 0.5], ["saco-lixo.e", 0.94]],
    "quadra:QUADRA": [["garrafas-chao.e", 0.04], ["saco-lixo", 0.97]],
    "quadra:VESTIARIO": [["caixa.azul", 0.04], ["galao.e", 0.95]],
    "quadra:SEDE": [["planta", 0.03], ["engradado.e", 0.96]],
    "quadra:CAMPINHO": [["pneu", 0.06], ["poste", 0.4], ["moto-tombada.dest", 0.88]],
    "laje:ENTRADA": [["saco-lixo", 0.04], ["poste", 0.35], ["moto", 0.78]],
    "laje:RUA DO BAILE": [["engradado", 0.05], ["garrafas-chao", 0.45], ["poste", 0.62], ["saco-lixo.e", 0.95]],
    "laje:PISTA DO BAILE": [["garrafas-chao.e", 0.04], ["engradado.e", 0.96]],
    "laje:BAR DA TIA": [["engradado", 0.03], ["garrafas-chao", 0.9]],
    "laje:CASA DA LAJE": [["planta", 0.04], ["samambaia", 0.95]],
    "laje:VIELA": [["saco-lixo", 0.06], ["moto-tombada.dest", 0.5], ["garrafas-chao.e", 0.94]],
    "cristo:ESTACAO DO TREM": [["saco-lixo", 0.05], ["poste", 0.4], ["garrafas-chao", 0.9]],
    "cristo:TRILHA DA MATA": [["samambaia", 0.05], ["samambaia", 0.45], ["planta", 0.95]],
    "cristo:MIRANTE": [["poste", 0.2], ["saco-lixo.e", 0.85]],
    "cristo:PEDESTAL": [["samambaia", 0.04], ["garrafas-chao.e", 0.96]],
    "cristo:CAPELA": [["planta", 0.03], ["samambaia", 0.97]],
    "cristo:ESCADARIA": [["saco-lixo", 0.05], ["garrafas-chao", 0.9]],
    "lapa:RUA DA LAPA": [["saco-lixo", 0.04], ["poste", 0.3], ["moto", 0.75], ["garrafas-chao.e", 0.95]],
    "lapa:ARCOS DA LAPA": [["garrafas-chao", 0.15], ["poste", 0.5], ["moto-tombada.dest", 0.85]],
    "lapa:ESCADARIA": [["saco-lixo.e", 0.06], ["garrafas-chao", 0.92]],
    "lapa:BOTECO": [["engradado", 0.03], ["garrafas-chao", 0.94]],
    "lapa:SOBRADO": [["planta", 0.04], ["samambaia", 0.95]],
    "lapa:VIELA": [["saco-lixo", 0.05], ["moto.dest", 0.55], ["pneu", 0.95]],
    "copa:HOTEL DA ORLA": [["planta", 0.03], ["samambaia", 0.97]],
    "copa:CALCADAO": [["saco-lixo", 0.04], ["poste", 0.3], ["moto", 0.72], ["garrafas-chao.e", 0.95]],
    "copa:ORLA": [["poste", 0.2], ["garrafas-chao", 0.6], ["saco-lixo.e", 0.95]],
    "copa:QUADRA DE VOLEI": [["garrafas-chao.e", 0.05], ["saco-lixo", 0.95]],
    "copa:PRAIA": [["garrafas-chao", 0.3], ["saco-lixo.e", 0.8]],
    "copa:POSTO SALVA-VIDAS": [["galao", 0.05], ["pneu", 0.94]]
  });
  // prop cujo pé não fica no meio do desenho (poste: o braço vai pro lado): [x do pé no desenho, largura da sombra]
  const PE = { poste: [6, 14] };
  const BASE = G0 - 1; // pé no chão, logo atrás da linha dos pés dos personagens (com G0 - 3 parecia flutuar)
  // primeiro plano: só o que é baixo (lixo, garrafa, pneu) e o que tem lugar certo (carro parado na rua, sofá de costas
  // no lounge). Fica translúcido quando alguém passa atrás. [variante, fração do cômodo]
  const ESC = { p1: 1.05, p2: 1.1 };
  const FRENTE = {
    AVENIDA: [["carro.rua", 0.12], ["moto-velha.p1", 0.45], ["garrafas-chao.p1", 0.62], ["saco-lixo.p1", 0.9]],
    PRACINHA: [["moto-tombada.p1", 0.25], ["garrafas-chao.p1", 0.7]],
    ADEGA: [["garrafas-chao.p1", 0.55]],
    LOUNGE: [["garrafas-chao.p1", 0.35]],
    ESTOQUE: [["pneu.p1", 0.3]],
    QUINTAL: [["saco-lixo.p1", 0.22], ["carro-dest.rua", 0.5], ["pneu.p1", 0.85]]
  };
  Object.assign(FRENTE, {
    "lava:RUA": [["moto-velha.p1", 0.15], ["garrafas-chao.p1", 0.62], ["saco-lixo.p1", 0.9]],
    "lava:PATIO": [["pneu.p1", 0.3], ["garrafas-chao.p1", 0.75]],
    "lava:BOX DE LAVAGEM": [["pneu.p1", 0.72]],
    "lava:DEPOSITO": [["engradado.p1", 0.4]],
    "lava:QUINTAL": [["saco-lixo.p1", 0.2], ["moto-tombada.p1", 0.7]],
    "quadra:RUA DE CIMA": [["carro.rua", 0.2], ["garrafas-chao.p1", 0.7]],
    "quadra:BARRACAS": [["saco-lixo.p1", 0.3], ["garrafas-chao.p1", 0.8]],
    "quadra:CAMPINHO": [["pneu.p1", 0.25], ["carro-dest.rua", 0.6]],
    "laje:ENTRADA": [["carro.rua", 0.2], ["saco-lixo.p1", 0.85]],
    "laje:RUA DO BAILE": [["garrafas-chao.p1", 0.3], ["moto-velha.p1", 0.8]],
    "laje:PISTA DO BAILE": [["garrafas-chao.p1", 0.5]],
    "laje:VIELA": [["saco-lixo.p1", 0.3], ["pneu.p1", 0.8]],
    "cristo:ESTACAO DO TREM": [["saco-lixo.p1", 0.25], ["garrafas-chao.p1", 0.7]],
    "cristo:MIRANTE": [["moto-tombada.p1", 0.6]],
    "cristo:ESCADARIA": [["garrafas-chao.p1", 0.5]],
    "lapa:RUA DA LAPA": [["carro.rua", 0.2], ["garrafas-chao.p1", 0.65], ["saco-lixo.p1", 0.9]],
    "lapa:ARCOS DA LAPA": [["moto-velha.p1", 0.35], ["garrafas-chao.p1", 0.7]],
    "lapa:BOTECO": [["garrafas-chao.p1", 0.5]],
    "lapa:VIELA": [["saco-lixo.p1", 0.4]],
    "copa:CALCADAO": [["carro.rua", 0.2], ["saco-lixo.p1", 0.75]],
    "copa:ORLA": [["moto-tombada.p1", 0.4], ["garrafas-chao.p1", 0.8]],
    "copa:PRAIA": [["garrafas-chao.p1", 0.5]]
  });
  // manchas de sangue velhas (quantas por cômodo, atrás e na frente)
  const SANGUE = { AVENIDA: [2, 1], PRACINHA: [1, 1], ADEGA: [1, 0], LOUNGE: [1, 0], ESTOQUE: [2, 1], QUINTAL: [2, 1] };
  // outros mapas: rua/quintal [2, 1], dentro [1, 0] (daSala cai aqui pelo T.out quando o cômodo não tem linha própria)
  const SANGUE_FORA = [2, 1], SANGUE_DENTRO = [1, 0];
  // tabelas por cômodo: chave "mapa:CÔMODO"; sem mapa = Adega (nomes como QUINTAL e VIELA se repetem entre mapas)
  const daSala = (T, m, r) => {
    const n = r.T && r.T.name;
    return T[m.id + ":" + n] || (m.id === "adega" ? T[n] : null);
  };
  const linha = (id) => {
    // .rua: carro estacionado no meio da rua (pedido do dono 15/12), no meio do chão da frente
    if (/\.rua$/.test(id)) return Math.round((VH - G0) * 0.5);
    const s = ESC[id.split(".")[1]] || 1;
    return Math.round(((s - 1) / PROF.CFG.K) * (VH - G0) - 0.5);
  };
  function ocupado(m) {
    const o = [], add = (a, b) => o.push([a, b]);
    for (const p of m.perks) if (p.y === G0) add(p.x - 16, p.x + 48);
    for (const b of m.buys) if (b.y === G0) add(b.cx - 30, b.cx + 74);
    for (const s of m.spawns) if (s.y >= G0 - 4) add(s.x - 34, s.x + 34);
    for (const op of m.openings) if (op.y + op.h > G0 - 8) add(op.x - 8, op.x + op.w + 8);
    for (const d of m.doors) add(d.x - 36, d.x + 36);
    for (const p of m.plats) if (p.st) add(Math.min(p.x1, p.x2) - 10, Math.max(p.x1, p.x2) + 10);
    for (const r of m.rooms) {
      if (r.stair) add(Math.min(r.stair.fx, r.stair.tx) - 12, Math.max(r.stair.fx, r.stair.tx) + 12);
      if (r.stall != null) add(r.stall - 14, r.stall + 116);
      add(r.x0 - 10, r.x0 + 14);
      add(r.x1 - 14, r.x1 + 10);
    }
    for (const f of m.foot || []) add(f[0] - 4, f[1] + 4);
    if (m.box && m.box.y === G0) add(m.box.x - 10, m.box.x + BOX_W + 10);
    for (const d of m.dynp) if (d.y >= G0 - 2) add(d.x - 6, d.x + 40);
    for (const w of m.walls) if (!w.door && w.y2 >= G0 - 10) add(w.x - 6, w.x + 6);
    for (const f of m.front || []) add(f.x - 22, f.x + 22);
    return o;
  }
  function assenta(m, mx, L) {
    if (!PROF.ON[m.id]) return;
    if (!ok) {
      L.inkMiss = 1;
      return;
    }
    // cadeiras que esperaram a mesa: agora todas as mesas do mapa já foram desenhadas
    if (m._cad) {
      const ms = mesasDe === m ? mesas : [];
      for (const [cx, y, cor_] of m._cad) {
        const mesa = ms.find((q) => q[1] === y && Math.abs(q[0] - cx) < 50);
        const prev = INK.monta;
        INK.monta = m;
        try { poeCadeira(mx, cx, y, cor_, mesa); } finally { INK.monta = prev; }
      }
      m._cad = null;
    }
    const occ = ocupado(m), rng = RNG(m.seed * 31 + 5), postos = [];
    for (const r of m.rooms) {
      const lista = daSala(SALAS, m, r) || [];
      for (const [id, f] of lista) {
        const q = R[id];
        if (!q) continue;
        const w = q[2], a0 = r.x0 + 16, a1 = r.x1 - 16 - w;
        if (a1 <= a0) continue;
        const ini = Math.round(a0 + (a1 - a0) * f);
        let x = null;
        for (let d = 0; d <= a1 - a0 && x == null; d += 6) for (const sg of [1, -1]) {
          let c = ini + sg * d;
          if (c < a0 || c > a1) continue;
          if (occ.some((k) => c - 4 < k[1] && c + w + 4 > k[0])) continue;
          // poste: o pé tem que cair em parede lisa ou céu (não em cima de balanço, banca, placa desenhada no cenário)
          if (PE[id] && !CARTAZ.lisa(mx, c + PE[id][0] - 5, G0 - 80, 10, 70, 1, 0.14)) continue;
          x = c;
          break;
        }
        if (x == null) continue;
        occ.push([x - 4, x + w + 4]);
        // varia o lado: metade olha pra esquerda (variante .e), se existir e couber no mesmo lugar
        const ide = R[id + ".e"] && rng() < 0.5 && R[id + ".e"][2] <= w + 4 ? id + ".e" : id;
        // prop de lado (sofá .lado) olha pra dentro do cômodo: na metade direita vira
        postos.push([ide, x + q[4], /\.lado$/.test(id) && x + w / 2 > (r.x0 + r.x1) / 2]);
      }
    }
    postos.sort((a, b) => R[a[0]][3] - R[b[0]][3]);
    // cartazes lambe-lambe na parede (antes dos props: o que está no chão fica na frente do papel)
    try {
      m.cartazes = CARTAZ.cola(mx, m);
    } catch (e) {
      console.warn("cartaz", e);
    }
    for (const [id, cx, flip] of postos) {
      const pe = PE[id];
      try {
        LUZ.assada(mx, m, pe ? cx - R[id][4] + pe[0] : cx, BASE, R[id][3], pe ? pe[1] : Math.round(R[id][2] * 0.8));
      } catch (e) {}
      desenha(mx, id, cx, BASE, flip);
    }
    m.inkProps = postos;
    // primeiro plano (não cobre perk, arma de parede, baú, saída de zumbi nem porta)
    m.inkFrente = [];
    // no primeiro plano só importa não tapar o que o jogador precisa ver: perk, arma de parede, baú, saída e porta
    const occF = [];
    // perk (geladeira colorida), arma de parede e loja (barraca) ficam sempre livres na frente, com folga
    for (const p of m.perks) if (p.y === G0) occF.push([p.x - 26, p.x + 54]);
    for (const b of m.buys) if (b.y === G0) {
      const G = GUNSPR[b.w], hw = G ? Math.round(G.w * (G.w > 28 ? 1 : 2) / 2) + 16 : 40;
      occF.push([b.x - hw, b.x + hw], [b.cx - 24, b.cx + 70]);
    }
    for (const sp of m.stallSpots || []) occF.push([sp.x - 20, sp.x + 164]);
    for (const n of m.npcs || []) if (n.y === G0) occF.push([n.x - 24, n.x + 24]);
    for (const sp of m.spawns) if (sp.y >= G0 - 4) occF.push([sp.x - 30, sp.x + 30]);
    for (const op of m.openings) if (op.y + op.h > G0 - 8) occF.push([op.x - 6, op.x + op.w + 6]);
    for (const d of m.doors) occF.push([d.x - 30, d.x + 30]);
    if (m.box && m.box.y === G0) occF.push([m.box.x - 8, m.box.x + BOX_W + 8]);
    // v29.36: carro e coisa grande do cenário (no chão de trás) não ganham prop na frente tapando (moto em cima do carro)
    for (const f of m.foot || []) if (f[1] - f[0] > 90 || /car/i.test(f[2] || "")) occF.push([f[0] - 6, f[1] + 6]);
    const nDyn = occF.length, nD = m.dynp.filter((d) => d.y >= G0 - 2).length;
    for (const d of m.dynp) if (d.y >= G0 - 2) occF.push([d.x - 8, d.x + 30]); // galão/tambor explosivo sempre à vista
    for (const r of m.rooms) for (const [id, f] of daSala(FRENTE, m, r) || []) {
      const q = R[id], j = linha(id);
      if (!q) continue;
      // carro no meio da rua: o galão que estiver atrás dele muda de lugar (abaixo), então não conta como ocupado
      const rua = /\.rua$/.test(id), lista = rua ? occF.filter((k, i) => i < nDyn || i >= nDyn + nD) : occF;
      const w = q[2], a0 = r.x0 + 20, a1 = r.x1 - 20 - w;
      let best = null;
      for (let d = 0; d < a1 - a0 && best == null; d += 6) for (const sg of [1, -1]) {
        const c = Math.round(a0 + (a1 - a0) * f + sg * d);
        if (c < a0 || c > a1) continue;
        if (!lista.some((k) => c < k[1] && c + w > k[0])) { best = c; break; }
      }
      if (best == null) continue;
      occF.push([best, best + w]);
      m.inkFrente.push({ id, x: best + w / 2, j, w });
      if (rua) for (const o of m.dynp) {
        if (o.y < G0 - 2 || o.x + 30 <= best || o.x - 8 >= best + w) continue;
        // galão atrás do carro: vai pro lado livre mais perto, no mesmo cômodo
        for (let d = 0; d < 300; d += 4) {
          const xs = [best - 32 - d, best + w + 10 + d].filter((x) => x > r.x0 + 12 && x + 24 < r.x1 - 12 && !occF.some((k, i) => (i < nDyn || i >= nDyn + nD) && x - 8 < k[1] && x + 30 > k[0]));
          if (xs.length) { o.x = xs[0]; break; }
        }
      }
    }
    for (const [id, cx] of postos) (m.foot = m.foot || []).push([cx - R[id][4], cx - R[id][4] + R[id][2]]);
    // sangue velho: no chão de trás vai assado no cenário; no da frente entra na lista do primeiro plano
    const rs = RNG(m.seed * 17 + 3);
    for (const r of m.rooms) {
      const [nt, nf] = daSala(SANGUE, m, r) || (m.id === "adega" ? [0, 0] : r.T && r.T.out ? SANGUE_FORA : SANGUE_DENTRO);
      for (let i = 0; i < nt; i++) {
        const x = r.x0 + 30 + rs() * (r.x1 - r.x0 - 60), mc = mancha(rs, 0);
        mx.drawImage(mc, Math.round(x - mc.width / 2), G0 - mc.height + 1);
      }
      for (let i = 0; i < nf; i++) {
        const x = r.x0 + 30 + rs() * (r.x1 - r.x0 - 60);
        m.inkFrente.push({ mancha: mancha(rs, 1), x, j: 3 + Math.floor(rs() * 22) });
      }
    }
    m.inkFrente.sort((a, b) => a.j - b.j);
  }
  // mancha de sangue seca no chão (pixel, sem borrar): poça achatada pela perspectiva, às vezes com rastro arrastado
  function mancha(rng, frente) {
    const w = 14 + Math.floor(rng() * (frente ? 22 : 14)), h = frente ? 5 + Math.floor(rng() * 3) : 4;
    const rastro = rng() < 0.4 ? 10 + Math.floor(rng() * 18) : 0, cv = document.createElement("canvas");
    cv.width = w + rastro;
    cv.height = h;
    const c = cv.getContext("2d"), cols = ["#3a080c", "#52101a", "#6a1418"], cx = rastro ? rastro + w / 2 : w / 2;
    for (let y = 0; y < h; y++) {
      const t = (y + 0.5) / h * 2 - 1, half = Math.sqrt(1 - t * t) * w / 2;
      for (let x = Math.round(cx - half); x < Math.round(cx + half); x++) {
        if (rng() < 0.12) continue;
        const borda = Math.abs(x - cx) > half - 2 || y === 0 || y === h - 1;
        c.fillStyle = borda ? cols[0] : cols[1 + (rng() < 0.3 ? 1 : 0)];
        c.fillRect(x, y, 1, 1);
      }
    }
    if (rastro) for (let x = 0; x < rastro; x++) {
      const yy = Math.floor(h / 2) + (rng() < 0.3 ? 1 : 0);
      if (rng() < 0.25) continue;
      c.fillStyle = x < rastro * 0.4 ? cols[0] : cols[1];
      c.fillRect(x, yy, 1, 1 + (rng() < 0.4 ? 1 : 0));
    }
    return cv;
  }
  // ---- props do próprio mapa trocados pela versão Ink (quando o mapa já está em 2.5D) ----
  const pode = () => ok && INK.monta && PROF.ON[INK.monta.id];
  // mesas desenhadas neste mapa (as cadeiras de plástico olham pra mesa mais perto, de lado, uma de frente pra outra)
  let mesas = [], mesasDe = null;
  function troca(c, id, cx, y) {
    if (!pode() || !R[id]) return false;
    if (mesasDe !== INK.monta) { mesas = []; mesasDe = INK.monta; }
    if (id === "mesa-bar" || id === "mesa-baixa" || id === "mesa-domino" || /^mesinha/.test(id)) mesas.push([cx, y]);
    // v29.33: tampo de cada mesa (onde garrafa fica em pé): a garrafa do mapa sobe pra ele (PROF.fixMap)
    if (TAMPO[id]) {
      const L = INK.monta.inkMesas || (INK.monta.inkMesas = []), q = [Math.round(cx), y - TAMPO[id][0], TAMPO[id][1]];
      if (!L.some((k) => k[0] === q[0] && k[1] === q[1])) L.push(q);
    }
    desenha(c, id, Math.round(cx), y);
    return true;
  }
  // tampo: [altura do pé da garrafa acima do chão, meia-largura útil] medido no atlas (mesa-bar: tampo nas linhas 6-14)
  const TAMPO = { "mesa-bar": [22, 10], "mesa-baixa": [10, 12] };
  function cadeira(c, cx, y, col) {
    if (!pode()) return false;
    if (mesasDe !== INK.monta) { mesas = []; mesasDe = INK.monta; }
    const cor_ = cor(col, ["vermelho", "azul", "branco", "amarelo", "verde"]), mesa = mesas.find((q) => q[1] === y && Math.abs(q[0] - cx) < 50);
    // v29.36: mesa ainda não desenhada (o mapa desenhou a cadeira antes da mesa): espera o fim do mapa (assenta)
    if (!mesa) {
      if (!R["cadeira." + cor_]) return false;
      (INK.monta._cad || (INK.monta._cad = [])).push([cx, y, cor_]);
      return true;
    }
    return poeCadeira(c, cx, y, cor_, mesa);
  }
  function poeCadeira(c, cx, y, cor_, mesa) {
    if (!mesa) return troca(c, "cadeira." + cor_, cx, y); // sem mesa perto: de frente
    const id = "cadeira." + cor_ + ".lado";
    if (!R[id]) return troca(c, "cadeira." + cor_, cx, y);
    desenha(c, id, Math.round(cx), y, mesa[0] > cx); // o desenho (.lado) olha pra esquerda: à esquerda da mesa vira pra olhar pra ela
    return true;
  }
  // cor do jogo (hex) -> nome da rampa mais parecida
  const REF = { vermelho: [176, 36, 42], azul: [42, 90, 168], branco: [232, 228, 216], amarelo: [224, 168, 32], verde: [58, 154, 72], ferrugem: [106, 52, 24], roxo: [70, 34, 106], vinho: [108, 22, 52], madeira: [122, 74, 38], lata: [90, 90, 102] };
  function cor(hex, nomes) {
    const v = parseInt(String(hex || "#888").slice(1, 7), 16), r = v >> 16 & 255, g = v >> 8 & 255, b = v & 255;
    let best = nomes[0], bd = 1e9;
    for (const n of nomes) {
      const q = REF[n], d = (q[0] - r) ** 2 + (q[1] - g) ** 2 + (q[2] - b) ** 2;
      if (d < bd) { bd = d; best = n; }
    }
    return best;
  }
  function lampada(c, x, yTop, len) {
    if (!pode() || !R.luminaria) return false;
    const q = R.luminaria;
    c.fillStyle = "#141018";
    c.fillRect(x, yTop, 1, len + 1);
    c.drawImage(im, q[0], q[1], q[2], q[3], Math.round(x - q[4]), yTop + len, q[2], q[3]);
    return true;
  }
  function pilha(c, x, yb, cols, rows, pal) {
    if (!pode() || !R["caixa.amarelo"]) return false;
    for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) {
      const col = pal[(i + r * 3 + (x >> 3)) % pal.length], id = "caixa." + cor(col, ["amarelo", "vermelho", "azul", "verde"]), q = R[id];
      const cx = x + 8 + i * 15 + (r % 2 ? 2 : 0), y = yb - r * 10;
      if (!r) sombraPe(c, cx, yb, q[2]);
      c.drawImage(im, q[0], q[1], q[2], q[3], Math.round(cx - q[4]), Math.round(y - q[5]), q[2], q[3]);
    }
    return true;
  }
  function caixas(c, cx, yb, n) {
    if (!pode() || !R["caixa-som"]) return false;
    const q = R["caixa-som"];
    for (let k = 0; k < n; k++) {
      if (!k) sombraPe(c, cx, yb, q[2]);
      c.drawImage(im, q[0], q[1], q[2], q[3], Math.round(cx - q[4]), Math.round(yb - k * (q[3] - 5) - q[5]), q[2], q[3]);
    }
    return true;
  }
  // galão e tambor explosivos: tamanho real (a hitbox acompanha) e arte Ink
  const DYNK = { gas: () => "galao", barrel: (o) => "barril." + cor(o.col || "#c0262a", ["azul", "vermelho", "verde", "ferrugem", "amarelo"]) };
  function dynFix(lista) {
    const m = MAPS[S.mi];
    if (!m || !PROF.ON[m.id] || !ok) return;
    for (const o of lista) {
      const f = DYNK[o.k];
      if (!f || !R[f(o)]) continue;
      const q = R[f(o)];
      o.w = q[2] - 2;
      o.h = q[3] - 2;
    }
  }
  function dyn(c, o, flash) {
    const m = MAPS[S.mi], f = DYNK[o.k];
    if (!ok || !f || !PROF.ON[m.id]) return false;
    const id = f(o), q = R[id];
    if (!q) return false;
    if (o.w !== q[2] - 2) dynFix([o]);
    const cx = Math.round(o.x + o.w / 2), F = o.fx;
    // galão girando/rolando (física do FIS): gira em volta do centro e encosta no chão pela quina mais baixa
    if (F && (F.a || F.ar)) {
      const a = F.a, hw = q[2] / 2, hh = q[3] / 2, ca = Math.abs(Math.cos(a)), sa = Math.abs(Math.sin(a)), cy = o.y - (ca * hh + sa * hw);
      if (!F.ar) sombraPe(c, cx, Math.round(o.y), Math.round(ca * q[2] + sa * q[3]));
      c.save();
      c.translate(cx, Math.round(cy));
      c.rotate(a);
      c.drawImage(im, q[0], q[1], q[2], q[3], -Math.round(hw), -Math.round(hh), q[2], q[3]);
      if (flash) {
        c.globalCompositeOperation = "lighter";
        c.globalAlpha = 0.55;
        c.drawImage(im, q[0], q[1], q[2], q[3], -Math.round(hw), -Math.round(hh), q[2], q[3]);
      }
      c.restore();
      return true;
    }
    desenha(c, id, cx, Math.round(o.y));
    if (flash) {
      c.save();
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = 0.55;
      c.drawImage(im, q[0], q[1], q[2], q[3], Math.round(cx - q[4]), Math.round(o.y - q[5]), q[2], q[3]);
      c.restore();
    }
    return true;
  }
  // sombra de contato: o prop assenta numa mancha escura um pouco maior que ele (oclusão), 4 linhas
  const SEM_SOMBRA = /^(carro|moto)/;
  function sombraPe(c, cx, y, w) {
    const rows = [[0.96, 0.5], [1.06, 0.62], [1, 0.42], [0.82, 0.22]];
    for (let i = 0; i < rows.length; i++) {
      const ww = Math.round(w * rows[i][0]);
      c.fillStyle = `rgba(6,4,12,${rows[i][1]})`;
      c.fillRect(Math.round(cx - ww / 2), y - 1 + i, ww, 1);
    }
  }
  // sombra de contato (elipse de pixel, sem borrar) e o prop com o pé em y
  function desenha(c, id, cx, y, flip) {
    const q = R[id];
    if (!q || !ok) return;
    const w = q[2], pe = PE[id];
    const dx = Math.round(cx - q[4]), dy = Math.round(y - q[5]);
    if (pe) sombraPe(c, flip ? dx + w - pe[0] : dx + pe[0], y, pe[1]);
    else if (!SEM_SOMBRA.test(id)) sombraPe(c, cx, y, w);
    if (flip) {
      c.save();
      c.translate(dx + w, dy);
      c.scale(-1, 1);
      c.drawImage(im, q[0], q[1], w, q[3], 0, 0, w, q[3]);
      c.restore();
    } else c.drawImage(im, q[0], q[1], w, q[3], dx, dy, w, q[3]);
  }
  // desenha o primeiro plano (tela, depois dos personagens e antes da luz): escala igual à do piso naquela linha
  function frente(g2, camX) {
    const m = MAPS[S.mi];
    if (!ok || !m.inkFrente || !m.inkFrente.length || !PROF.ON[m.id]) return;
    const FH = VH - G0;
    for (const p of m.inkFrente) {
      if (p.mancha) {
        const X = VW / 2 + (p.x - camX - VW / 2) * (1 + PROF.CFG.K * (p.j + 0.5) / FH), cv = p.mancha;
        if (X + cv.width > 0 && X - cv.width < VW) g2.drawImage(cv, Math.round(X - cv.width / 2), G0 + p.j);
        continue;
      }
      const q = R[p.id], z = (p.j + 0.5) / FH, s = 1 + PROF.CFG.K * z, X = VW / 2 + (p.x - camX - VW / 2) * s, Y = G0 + p.j;
      const w = q[2], h = q[3];
      if (X + w / 2 < 0 || X - w / 2 > VW) continue;
      // alguém atrás (o desenho cobre o corpo dele na tela)? fica translúcido para mostrar o personagem
      const a = X - w / 2, b = X + w / 2, top = Y - h, tela = (x) => VW / 2 + (x - camX - VW / 2);
      const cobre = (x, y) => tela(x) > a - 4 && tela(x) < b + 4 && y > top + 6;
      let atras = S.player && !S.player.dead && cobre(S.player.x, S.player.y);
      if (!atras) for (const z2 of S.zs) if (z2.state !== "dead" && cobre(z2.x, z2.y)) { atras = true; break; }
      if (!atras) for (const q2 of S.bots || []) if (q2 && !q2.dead && cobre(q2.x, q2.y)) { atras = true; break; }
      p.al = (p.al == null ? 1 : p.al) + ((atras ? 0.35 : 1) - (p.al == null ? 1 : p.al)) * 0.2;
      g2.globalAlpha = p.al;
      // v29.35: carro e moto sem a mancha de sombra embaixo (dono 15/12: ficava uma sombra transparente)
      if (!SEM_SOMBRA.test(p.id)) sombraPe(g2, X, Y, w);
      g2.drawImage(im, q[0], q[1], w, h, Math.round(X - q[4]), Math.round(Y - q[5]), w, h);
    }
    g2.globalAlpha = 1;
  }
  return { SALAS, FRENTE, SANGUE, daSala, R, assenta, desenha, frente, troca, cadeira, cor, lampada, pilha, caixas, dynFix, dyn, monta: null, get ok() { return ok; }, im };
})();
