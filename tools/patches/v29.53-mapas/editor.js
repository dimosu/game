/* ==== CRIADOR DE MAPAS v29.53: tela do editor ====
   Abre pelo botão CRIADOR DE MAPAS do menu ou pelo endereço com ?mapas, só para quem MAPA.ACESSO.pode() (hoje: admin).
   Os mapas ficam só no aparelho. Usa o MAPA (nucleo.js) para tudo que é regra. */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id), h = MAPA.el, O = MAPA.O;
  const sfx = (n) => { try { SFX[n] && SFX[n](); } catch (e) {} };
  const E = { on: 0, j: null, mm: null, sel: null, sala: 0, aba: "salas", painel: "comodo", mao: null, cam: { x: 0, z: 1 }, hist: [], fut: [], erros: [], jogo: 0, arr: null, pend: 0 };
  const AC = MAPA.ACESSO;
  const CEL = matchMedia("(max-height:600px),(max-width:980px)");
  let raiz = null, cv = null, cx = null, sujo = 1, raf = 0, guardaT = 0, errT = 0, W = 0, H = 0, DPR = 1;

  // ---------------------------------------------------------------- estado
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const sala = () => E.j.salas[E.sala];
  const item = () => E.sel && E.sel.k === "item" ? E.j.salas[E.sel.s].itens[E.sel.i] : null;
  function foto() { E.hist.push(JSON.stringify(E.j)); if (E.hist.length > 80) E.hist.shift(); E.fut = []; }
  /** Refaz o mapa depois de mexer em E.j. */
  function refaz(leve) {
    try { E.mm = MAPA.compila(E.j); } catch (e) { console.warn("mapa", e); diz("Isso não deu certo: " + e.message, 1); }
    E.jogo = 0;
    sujo = 1;
    clearTimeout(guardaT);
    E.pend = 1;
    guardaT = setTimeout(guarda, 500);
    clearTimeout(errT);
    errT = setTimeout(checa, leve ? 350 : 60);
  }
  /** Grava já o que estiver esperando. Toda saída do mapa atual passa por aqui. Falso se o aparelho não tem espaço. */
  function guarda() {
    clearTimeout(guardaT);
    if (!E.j || !E.pend) return true;
    if (!MAPA.GUARDA.grava(E.j)) { diz("Sem espaço neste aparelho para guardar. Exporte o arquivo.", 1); return false; }
    E.pend = 0;
    return true;
  }
  function checa() { if (!E.on) return; E.erros = MAPA.confere(E.j); pintaErros(); }
  function muda(fn) { foto(); fn(); refaz(); pinta(); }
  function volta(de, para) {
    if (!de.length) return;
    para.push(JSON.stringify(E.j));
    E.j = JSON.parse(de.pop());
    E.sala = Math.min(E.sala, E.j.salas.length - 1);
    E.sel = null;
    refaz(); pinta();
  }
  const desfaz = () => volta(E.hist, E.fut), refazer = () => volta(E.fut, E.hist);
  let dizT = 0;
  function diz(t, ruim) { const m = $("mzMsg"); if (!m) return; m.textContent = t; m.className = ruim ? "bad" : ""; clearTimeout(dizT); dizT = setTimeout(() => { m.textContent = ""; }, 5000); }
  function carrega(j, novo, sem) {
    if (!sem && !guarda()) return false; // sem espaço: não larga um mapa que só existe na tela
    E.j = j; E.hist = []; E.fut = []; E.sel = null; E.sala = j.inicio; E.mao = null;
    refaz(); pinta(); verSala(E.sala, 1);
    E.pend = novo ? 1 : 0; // abrir um mapa que já está guardado não muda nada nele
    if (novo) guarda(); else clearTimeout(guardaT);
    return true;
  }

  // ---------------------------------------------------------------- desenho do mapa
  const COM = new Map(); // cômodos prontos desenhados
  let comInk = 0;
  const seguro = (c, fn) => { c.save(); try { fn(); } catch (e) { console.warn("mapa: desenho", e); } c.restore(); };
  const PAD = 60;
  /** Desenha o cômodo i do mapa m (já compilado) numa folha própria, com tudo menos o que está sendo arrastado. */
  function folhaSala(m, i, chave) {
    if (comInk !== (INK.ok ? 1 : 0)) { COM.clear(); comInk = INK.ok ? 1 : 0; }
    let f = COM.get(chave);
    if (f) { COM.delete(chave); COM.set(chave, f); return f; }
    const r = m.rooms[i], T = r.T, [c0, c] = mkCanvas(r.w + PAD * 2, VH), foi = [FOOT, INK.monta, DRAW_PERIOD];
    c.imageSmoothingEnabled = false;
    c.translate(PAD - r.x0, 0);
    FOOT = null; INK.monta = m; DRAW_PERIOD = m.criador.periodo;
    const RR = RNG(m.seed * 7 + i * 131);
    seguro(c, () => T.draw(c, RR, r, m));
    if (!T.out && (T.roofY == null || T.roofY === CEIL)) seguro(c, () => roofLine(c, RR, r.x0, r.x1));
    for (const b of r.wins) seguro(c, () => entry(c, RR, b, T.out));
    const R = RNG(55);
    for (const b of m.buys) if (b.room === i) seguro(c, () => chalkGun(c, R, b.w, b.cx, b.cy, b.price));
    for (const p of m.perks) if (p.room === i) seguro(c, () => perkMachine(c, R, p.x, p.y, p.id));
    if (m.boxFixo && m.boxSala === i) seguro(c, () => drawBox0(c, m.box, { state: "static", t: 0 }));
    for (const d of m.dynp) if (d.x >= r.x0 - 20 && d.x < r.x1) seguro(c, () => drawDynp0(c, Object.assign({ broken: Array(d.n || 0).fill(0), hp: 1 }, d)));
    if (T.fg) seguro(c, () => T.fg(c, RNG(m.seed * 3 + i), r, m));
    for (const s of m.stallSpots) if (s.room === i) seguro(c, () => { c.globalAlpha = 0.9; stallBase(c, RNG(77), s.x, G0); stallTop(c, s.x, G0, 0, 1); });
    for (const q of T.front || []) seguro(c, () => { const o = frente(q.k); c.globalAlpha = 0.85; c.drawImage(o.img, Math.round(r.x0 + q.x - (o.ox || 0)), o.top ? 0 : VH - o.img.height + (o.full ? 0 : Math.round(o.img.height * 0.2))); });
    FOOT = foi[0]; INK.monta = foi[1]; DRAW_PERIOD = foi[2];
    f = c0;
    COM.set(chave, f);
    if (COM.size > 40) COM.delete(COM.keys().next().value);
    return f;
  }
  const FR = {};
  const frente = (k) => FR[k] || (FR[k] = FRONT[k](RNG(300)));
  const semItem = (s, n) => Object.assign({}, s, { itens: s.itens.filter((_, i) => i !== n) });

  /** Retângulo (em coordenadas do mapa) de um item. */
  function caixa(i, n) {
    const s = E.j.salas[i], o = s.itens[n], r = E.mm.rooms[i], X = r.x0 + o.x, cima = o.up && r.up && X >= r.up.x0 && X <= r.up.x1, y = cima ? UP : G0;
    switch (o.k) {
      case "obj": { const f = MAPA.figObj(o); return [Math.round(X - f.w / 2), MAPA.topoObj(o, f), f.w, f.h]; }
      case "plat": return [X - o.w / 2, o.y, o.w, Math.max(12, MAPA.peDaPlat(s, o) - o.y)];
      case "luz": return [X - 14, o.y - 16, 28, 24];
      case "saida": { const jan = (o.kind || (o.t === "door" || o.t === "window" ? "janela" : "")) === "janela", hh = jan ? 44 : o.h || (cima ? 58 : 66); return [X - 17, y - hh - (jan ? 24 : 0), 34, hh]; }
      case "teto": return [X - 20, y - 70, 40, 70];
      case "perk": return [X - 16, y - 78, 32, 78];
      case "arma": { const b = E.mm.buys.find((q) => q.room === i && q.item === n), G = MAPA.larguraArma(b ? b.w : "shotgun"); return [X - G.w * G.sc / 2 - 9, (b ? b.cy : 200) - 9, G.w * G.sc + 18, G.h * G.sc + 32]; }
      case "loja": return [X - 46, G0 - 88, 92, 88];
      case "geladeira": return [X - BOX_W / 2, G0 - BOX_H, BOX_W, BOX_H];
      case "expl": { const w = o.t === "bottles" ? o.n * 7 : o.t === "barrel" ? 30 : 22; return [X - w / 2 - 3, o.y - (o.t === "barrel" ? 40 : 30), w + 6, o.t === "barrel" ? 40 : 30]; }
      case "frente": { const f = frente(o.t); return [X - (f.ox || 0), f.top ? 0 : VH - f.img.height * 0.8, f.img.width, f.img.height * 0.8]; }
    }
    return [X - 10, G0 - 20, 20, 20];
  }
  const px = (x) => (x - E.cam.x) * E.cam.z, topo = () => Math.round((H - VH * E.cam.z) / 2), py = (y) => topo() + y * E.cam.z;
  const mundo = (e) => { const b = cv.getBoundingClientRect(), x = (e.clientX - b.left) * W / b.width, y = (e.clientY - b.top) * H / b.height; return { x: x / E.cam.z + E.cam.x, y: (y - topo()) / E.cam.z, px: x, py: y, dentro: e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom }; };
  function limita() {
    const m = E.mm, vw = W / E.cam.z;
    E.cam.z = clamp(E.cam.z, zMin(), 3 * DPR);
    E.cam.x = vw > m.w + 80 ? (m.w - vw) / 2 : clamp(E.cam.x, -40, m.w - vw + 40);
  }
  const zMin = () => Math.min(H / VH, W / (E.mm.w + 80)) * 0.98;
  function verTudo() { mede(); E.cam.z = zMin(); limita(); sujo = 1; }
  function verSala(i, perto) {
    mede();
    const r = E.mm.rooms[i];
    if (!r) return;
    if (perto) E.cam.z = Math.min(H / VH, W / (r.w + 60));
    E.cam.x = (r.x0 + r.x1) / 2 - W / E.cam.z / 2;
    limita(); sujo = 1;
  }
  function mede() {
    const b = cv.parentElement.getBoundingClientRect();
    DPR = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(50, Math.round(b.width * DPR)), hh = Math.max(50, Math.round(b.height * DPR));
    if (w !== W || hh !== H) { W = cv.width = w; H = cv.height = hh; sujo = 1; }
  }
  function etiqueta(t, x, y, bg, cor) {
    const f = Math.round(11 * DPR);
    cx.font = f + "px Pixelzone, monospace";
    const w = cx.measureText(t).width + 8 * DPR;
    cx.fillStyle = bg; cx.fillRect(x - w / 2, y - f, w, f + 5 * DPR);
    cx.fillStyle = cor; cx.textAlign = "center"; cx.fillText(t, x, y + 1 * DPR); cx.textAlign = "left";
  }
  function quadro() {
    raf = 0;
    if (!E.on || !E.mm) return;
    mede();
    if (sujo) { sujo = 0; try { desenha(); } catch (e) { console.warn("mapa: tela", e); } }
    raf = requestAnimationFrame(quadro);
  }
  function desenha() {
    const m = E.mm, z = E.cam.z, y0 = topo();
    cx.setTransform(1, 0, 0, 1, 0, 0);
    cx.imageSmoothingEnabled = z < 1;
    cx.fillStyle = "#07060a"; cx.fillRect(0, 0, W, H);
    if (E.jogo) {
      // visão do jogo: o render de verdade, com luz e fundo
      const vw = W / z, c0 = Math.floor(E.cam.x);
      for (let x = Math.max(0, c0); x < Math.min(m.w, c0 + vw); x += VW) { const q = MAPA.quadro(E.mi, Math.min(x, Math.max(0, m.w - VW)), E.j.periodo), a = Math.min(x, Math.max(0, m.w - VW)); cx.drawImage(q, px(a), y0, VW * z, VH * z); }
      return;
    }
    const a0 = px(-80), a1 = px(m.w + 80), ceu = ARTIMG[E.j.periodo];
    cx.save();
    cx.beginPath(); cx.rect(a0, y0, a1 - a0, VH * z); cx.clip();
    if (ceu && ceu.width) { const q = VH * z / ceu.height * 1.0, w = ceu.width * q; for (let x = a0; x < a1; x += w) cx.drawImage(ceu, x, y0, w, VH * z); } else { cx.fillStyle = "#1a2140"; cx.fillRect(a0, y0, a1 - a0, VH * z); }
    cx.fillStyle = "#1b1519"; cx.fillRect(a0, py(G0), a1 - a0, (VH - G0) * z); // debaixo do chão (o jogo desenha o piso em profundidade)
    // pontas da rua
    cx.drawImage(folhaPonta(0), px(-80), y0, 270 * z, VH * z);
    cx.drawImage(folhaPonta(1), px(m.rooms[m.rooms.length - 1].x1), y0, 270 * z, VH * z);
    m.rooms.forEach((r, i) => {
      if (px(r.x1 + PAD) < 0 || px(r.x0 - PAD) > W) return;
      const arr = E.arr && E.arr.k === "item" && E.arr.s === i, s = arr ? E.arr.sem : E.j.salas[i], mm = arr ? E.arr.mm : m;
      const f = folhaSala(mm, i, chaveSala(s, i, mm));
      cx.drawImage(f, px(r.x0 - PAD), y0, f.width * z, VH * z);
    });
    m.doors.forEach((d, i) => { const f = folhaPorta(i); cx.drawImage(f, px(d.x - 50), y0, 100 * z, VH * z); });
    if (E.arr && E.arr.k === "item") { const s = E.j.salas[E.arr.s]; if (s.itens[E.arr.i]) soUm(E.arr.s, E.arr.i); }
    cx.restore();
    marcas();
  }
  const chaveSala = (s, i, m) => JSON.stringify([s, E.j.periodo, E.j.semente, i === E.j.inicio ? 1 : 0, m.perks.filter((p) => p.room === i).map((p) => p.id), m.buys.filter((b) => b.room === i).map((b) => b.w), i, m.boxFixo ? m.boxSala : -1]);
  function folhaPonta(l) {
    const id = E.j.pontas[l], ch = "ponta|" + l + "|" + id + "|" + E.j.semente + "|" + E.j.periodo;
    let f = COM.get(ch);
    if (f) return f;
    const [c0, c] = mkCanvas(270, VH), L = LEVELS.find((q) => q.id === id), foi = [INK.monta, FOOT, DRAW_PERIOD];
    INK.monta = E.mm; FOOT = null; DRAW_PERIOD = E.j.periodo;
    seguro(c, () => { if (l) L.ends[1](c, RNG(E.j.semente + 2), 0, 270); else L.ends[0](c, RNG(E.j.semente + 1), 0, 270); });
    INK.monta = foi[0]; FOOT = foi[1]; DRAW_PERIOD = foi[2];
    COM.set(ch, c0);
    return c0;
  }
  function folhaPorta(i) {
    const m = E.mm, a = m.rooms[i], b = m.rooms[i + 1], d = m.doors[i], q = E.j.salas, ch = "porta|" + i + JSON.stringify([E.j.portas[i], q[i].base, q[i].chao, q[i].fora, q[i + 1].base, q[i + 1].fora]);
    let f = COM.get(ch);
    if (f) return f;
    const [c0, c] = mkCanvas(100, VH);
    c.translate(50 - d.x, 0);
    seguro(c, () => passage(c, RNG(9 + i), a.x1, a, b));
    seguro(c, () => drawDoor(c, Object.assign({}, d), false));
    seguro(c, () => passageFg(c, RNG(9 + i), a.x1, a, b));
    COM.set(ch, c0);
    return c0;
  }
  /** Desenha só um item (o que está na mão), por cima do resto. */
  function soUm(i, n) {
    const s = E.j.salas[i], o = s.itens[n], r = E.mm.rooms[i], z = E.cam.z;
    cx.save();
    cx.translate(px(0), topo()); cx.scale(z, z);
    cx.imageSmoothingEnabled = z < 1;
    const m = E.mm, R = RNG(55), foi = [FOOT, INK.monta];
    FOOT = null; INK.monta = m;
    seguro(cx, () => {
      if (o.k === "obj") MAPA.poeObj(cx, o, r.x0);
      else if (o.k === "plat") MAPA.poePlat(cx, Object.assign({ _pe: MAPA.peDaPlat(s, o) }, o), r.x0, RNG(3));
      else if (o.k === "luz") MAPA.poeLuz(cx, o, r.x0, s.fora ? Math.max(40, o.y - 24) : CEIL + 12);
      else if (o.k === "saida") { const q = r.wins[s.itens.slice(0, n).filter((t) => t.k === "saida").length]; if (q) entry(cx, R, q, r.T.out); }
      else if (o.k === "perk") { const p = m.perks.find((q) => q.room === i && q.item === n); if (p) perkMachine(cx, R, p.x, p.y, p.id); }
      else if (o.k === "arma") { const b = m.buys.find((q) => q.room === i && q.item === n); if (b) chalkGun(cx, R, b.w, b.cx, b.cy, b.price); }
      else if (o.k === "loja") { stallBase(cx, RNG(77), r.x0 + o.x - 42, G0); stallTop(cx, r.x0 + o.x - 42, G0, 0, 1); }
      else if (o.k === "geladeira") drawBox0(cx, { x: r.x0 + o.x - BOX_W / 2, y: G0 }, { state: "static", t: 0 });
      else if (o.k === "expl") { const d = r.T.dyn[s.itens.slice(0, n).filter((t) => t.k === "expl").length]; if (d) drawDynp0(cx, Object.assign({ broken: Array(d.n || 0).fill(0), hp: 1 }, d, { x: r.x0 + d.x })); }
      else if (o.k === "frente") { const f = frente(o.t); cx.globalAlpha = 0.85; cx.drawImage(f.img, r.x0 + o.x - (f.ox || 0), f.top ? 0 : VH - f.img.height + (f.full ? 0 : Math.round(f.img.height * 0.2))); }
    });
    FOOT = foi[0]; INK.monta = foi[1];
    cx.restore();
  }
  function moldura(b, cor, traco) {
    cx.strokeStyle = cor; cx.lineWidth = 2 * DPR; cx.setLineDash(traco ? [6 * DPR, 4 * DPR] : []);
    cx.strokeRect(px(b[0]) - 2, py(b[1]) - 2, b[2] * E.cam.z + 4, b[3] * E.cam.z + 4);
    cx.setLineDash([]);
  }
  // o que só o autor vê: nomes, começo, saídas de zumbi, seleção, problemas
  function marcas() {
    const m = E.mm, z = E.cam.z;
    m.rooms.forEach((r, i) => {
      const s = E.j.salas[i], at = i === E.sala;
      if (at) { cx.fillStyle = "#ffd84a"; cx.fillRect(px(r.x0), py(VH) - 3 * DPR, r.w * z, 3 * DPR); }
      if (r.w * z > 60) etiqueta((i + 1) + " " + s.nome.toUpperCase(), px((r.x0 + r.x1) / 2), Math.max(16 * DPR, py(0) + 16 * DPR), at ? "#ffd84a" : "rgba(12,10,17,.8)", at ? "#0b0910" : "#f3ead8");
      s.itens.forEach((o, n) => {
        if (o.k !== "saida" && o.k !== "teto" && o.k !== "luz") return;
        const b = caixa(i, n), X = px(b[0] + b[2] / 2);
        if (o.k === "luz") { if (o.t === "brilho") { cx.strokeStyle = o.cor; cx.lineWidth = 2 * DPR; cx.beginPath(); cx.arc(X, py(o.y), 6 * DPR, 0, 7); cx.stroke(); } return; }
        if (o.k === "teto") moldura(b, "#ff5a4a", 1);
        const Y = py(b[1]) - 5 * DPR;
        cx.fillStyle = "#e0283a"; cx.strokeStyle = "#0b0910"; cx.lineWidth = DPR;
        cx.beginPath(); cx.moveTo(X - 6 * DPR, Y - 8 * DPR); cx.lineTo(X + 6 * DPR, Y - 8 * DPR); cx.lineTo(X, Y); cx.closePath(); cx.fill(); cx.stroke();
        if (z > 0.9 * DPR) etiqueta(o.k === "teto" ? (o.t === "roof" ? "PULA DO TETO" : "VEM DO BECO") : "ZUMBI", X, Y - 12 * DPR, "rgba(60,8,14,.9)", "#ffb0a8");
      });
      if (z > 0.7 * DPR) {
        for (const p of m.perks) if (p.room === i && !s.itens[p.item].t) etiqueta("SORTEADO", px(p.x + 14), py(p.y - 82), "rgba(12,10,17,.8)", "#8fd8ff");
        for (const b of m.buys) if (b.room === i && !s.itens[b.item].t && i !== E.j.inicio) etiqueta("SORTEADA", px(b.x), py(b.cy - 12), "rgba(12,10,17,.8)", "#8fd8ff");
        for (const q of m.stallSpots) if (q.room === i) etiqueta("LOJA", px(q.x + 42), py(G0 - 92), "rgba(12,10,17,.8)", "#8be04e");
      }
    });
    etiqueta("COMEÇO", px(m.start[0]), py(G0 + 16), "#8be04e", "#0b0910");
    const bon = m.start[0]; // tamanho do jogador, para dar noção de escala
    cx.strokeStyle = "#8be04e"; cx.lineWidth = DPR; cx.strokeRect(px(bon - 9), py(G0 - 62), 18 * z, 62 * z);
    for (const e of E.erros) if (e.item >= 0 && E.j.salas[e.sala] && E.j.salas[e.sala].itens[e.item]) moldura(caixa(e.sala, e.item), e.nivel === "erro" ? "#e0283a" : "#ff9a3a", 1);
    if (!E.arr && E.sel && E.sel.k === "porta" && m.doors[E.sel.i]) moldura([m.doors[E.sel.i].x - 16, DOORTOP - 6, 32, G0 - DOORTOP + 8], "#ffd84a");
    if (item()) moldura(caixa(E.sel.s, E.sel.i), "#ffd84a");
    const r = m.rooms[E.sala];
    if (r && !sala().base && !E.arr) { const X = px(r.x1), Y = py(180); cx.fillStyle = "#ffd84a"; cx.fillRect(X - 4 * DPR, Y - 18 * DPR, 8 * DPR, 36 * DPR); cx.fillStyle = "#0b0910"; cx.fillRect(X - 1 * DPR, Y - 10 * DPR, 2 * DPR, 20 * DPR); }
    if (E.mao && E.pt && E.pt.dentro) { // sombra da peça na mão
      const f = miniItem(E.mao), k = z;
      cx.globalAlpha = 0.75;
      cx.imageSmoothingEnabled = false;
      const D = E.mao.k === "obj" ? O[E.mao.t] : null, w = f.width * k, hh = f.height * k, cimaY = D && D.parede || E.mao.k === "arma" || E.mao.k === "luz" || E.mao.k === "plat";
      if (E.mao.sala == null) cx.drawImage(f, E.pt.px - w / 2, cimaY ? E.pt.py - 6 : E.pt.py - hh, w, hh);
      cx.globalAlpha = 1;
    }
  }

  // ---------------------------------------------------------------- pôr, pegar e arrastar
  const salaEm = (x) => { const L = E.mm.rooms; for (const r of L) if (x < r.x1 + 6) return r.i; return L.length - 1; };
  /** Encaixa o item no lugar que faz sentido perto de (x, y) do cômodo: chão, tampo, andar de cima ou parede. */
  function encaixa(o, s, x, y) {
    const D = o.k === "obj" ? O[o.t] : null, a = MAPA.areaCima(s), meia = o.k === "obj" ? Math.min(s.w / 2, MAPA.figObj(o).w / 2) : o.k === "plat" ? o.w / 2 : o.k === "loja" ? 46 : 16;
    o.x = Math.round(clamp(x, Math.min(meia, s.w / 2), Math.max(s.w - meia, s.w / 2)) / 2) * 2;
    if (o.k === "saida" || o.k === "perk" || o.k === "arma" || o.k === "teto") { o.up = a && o.x >= a[0] && o.x <= a[1] && y < UP + 6 ? 1 : 0; if (o.k === "arma") delete o.cy; }
    else if (o.k === "plat") o.y = Math.round(clamp(y, 100, G0 - 16) / 2) * 2;
    else if (o.k === "luz") o.y = Math.round(clamp(y, 70, G0 - 10) / 2) * 2;
    else if (D && D.parede) o.y = Math.round(clamp(y, 50, G0 - 20) / 2) * 2;
    else if (D && D.soChao) o.y = G0;
    else if (D && D.tras) o.y = y < UP + 20 && a && o.x >= a[0] && o.x <= a[1] ? UP : s.fora ? WB : G0;
    else if (D || o.k === "expl") { const L = MAPA.pisos(s, o.x, o); o.y = L.reduce((p, q) => Math.abs(q - y) < Math.abs(p - y) ? q : p, L[0]); }
    return o;
  }
  function poe(t, p) {
    const i = salaEm(p.x), r = E.mm.rooms[i], s = E.j.salas[i];
    if (s.itens.length >= MAPA.LIM.itens) return diz("Este cômodo já está cheio (" + MAPA.LIM.itens + " peças).", 1);
    const o = MAPA.limpaItem(Object.assign({ x: 0 }, t, { s: 1 + (Math.random() * 9999 | 0) }), s.w);
    muda(() => {
      if (o.k === "geladeira") for (const q of E.j.salas) q.itens = q.itens.filter((k) => k.k !== "geladeira");
      const D = o.k === "obj" && O[o.t];
      s.itens.push(encaixa(o, s, p.x - r.x0, D && D.parede ? p.y - 4 : p.y));
      E.sala = i;
      E.sel = { k: "item", s: i, i: s.itens.length - 1 };
      E.painel = "peca";
    });
    diz("");
    sfx("swap");
  }
  function acha(p) {
    const i = salaEm(p.x), s = E.j.salas[i], folga = 3 * DPR / E.cam.z, d = E.mm.doors.findIndex((q) => Math.abs(q.x - p.x) < 14 && p.y > DOORTOP - 8 && p.y < G0 + 4);
    let ach = null;
    s.itens.forEach((o, n) => {
      const b = caixa(i, n);
      if (p.x < b[0] - folga || p.x > b[0] + b[2] + folga || p.y < b[1] - folga || p.y > b[1] + b[3] + folga) return;
      // coisa grande de trás (muro, casinha) só é pega quando não tem outra na frente
      const area = b[2] * b[3] + (o.k === "obj" && O[o.t].tras ? 1e6 : 0);
      if (!ach || area < ach.a) ach = { n, a: area };
    });
    if (d >= 0 && (!ach || ach.a > 3000)) return { k: "porta", i: d };
    return ach ? { k: "item", s: i, i: ach.n } : { k: "sala", i };
  }
  const dedos = new Map();
  let pinca = null;
  function baixa(e) {
    if (e.button === 2) return;
    e.preventDefault();
    try { cv.setPointerCapture(e.pointerId); } catch (x) {}
    if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
    dedos.set(e.pointerId, e);
    const p = mundo(e);
    if (dedos.size === 2) { largaSem(); const [a, b] = [...dedos.values()]; pinca = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), z: E.cam.z, x: (mundo(a).x + mundo(b).x) / 2 }; return; }
    if (E.jogo) { E.arr = { k: "cam", x: p.px, c: E.cam.x }; return; }
    if (E.mao) { E.pt = p; E.arr = { k: "mao" }; sujo = 1; return; }
    const r = E.mm.rooms[E.sala];
    if (r && !sala().base && Math.abs(p.px - px(r.x1)) < 14 * DPR && Math.abs(p.py - py(180)) < 26 * DPR) { E.arr = { k: "larg", w: sala().w, x: p.x, antes: JSON.stringify(E.j) }; return; }
    const a = acha(p);
    if (a.k === "item") {
      const o = E.j.salas[a.s].itens[a.i], b = caixa(a.s, a.i), D = o.k === "obj" && O[o.t];
      E.sel = a; E.sala = a.s; E.painel = "peca";
      const base = o.k === "plat" || o.k === "luz" || D ? o.y : o.k === "expl" ? o.y : o.up ? UP : G0;
      E.arr = { k: "pre", s: a.s, i: a.i, dx: p.x - (E.mm.rooms[a.s].x0 + o.x), dy: p.y - base, px: p.px, py: p.py, b };
    } else {
      E.sel = a.k === "porta" ? a : null;
      E.painel = a.k === "porta" ? "peca" : "comodo";
      if (a.k === "sala") E.sala = a.i;
      raiz.classList.toggle("comProp", a.k === "porta");
      E.arr = { k: "cam", x: p.px, c: E.cam.x };
    }
    pinta(1);
    sujo = 1;
  }
  function largaSem() { if (E.arr && E.arr.antes) { E.j = JSON.parse(E.arr.antes); refaz(); } E.arr = null; }
  function mexe(e) {
    if (!E.on) return;
    const p = mundo(e);
    if (dedos.has(e.pointerId)) dedos.set(e.pointerId, e);
    if (pinca && dedos.size === 2) {
      const [a, b] = [...dedos.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      E.cam.z = pinca.z * d / Math.max(20, pinca.d); limita();
      E.cam.x = pinca.x - (mundo(a).px + mundo(b).px) / 2 / E.cam.z; limita();
      sujo = 1;
      return;
    }
    if (E.mao) { E.pt = p; sujo = 1; }
    const a = E.arr;
    if (!a) return;
    if (a.k === "cam") { E.cam.x = a.c - (p.px - a.x) / E.cam.z; limita(); sujo = 1; return; }
    if (a.k === "larg") {
      const s = sala(), w = clamp(Math.round((a.w + p.x - a.x) / 10) * 10, MAPA.LIM.wMin, MAPA.LIM.wMax);
      if (w !== s.w) { s.w = w; E.j.salas[E.sala] = MAPA.limpaSala(s); refaz(1); }
      return;
    }
    if (a.k === "pre") {
      if (Math.hypot(p.px - a.px, p.py - a.py) < 5 * DPR) return;
      a.k = "item"; a.antes = JSON.stringify(E.j);
      comeca(a);
    }
    if (a.k === "item") {
      const i = salaEm(p.x - a.dx), o = E.j.salas[a.s].itens[a.i];
      if (i !== a.s && E.j.salas[i].itens.length < MAPA.LIM.itens) { // passou para o cômodo do lado
        E.j.salas[a.s].itens.splice(a.i, 1);
        E.j.salas[i].itens.push(o);
        a.s = i; a.i = E.j.salas[i].itens.length - 1;
        E.sel = { k: "item", s: i, i: a.i }; E.sala = i;
        comeca(a);
      }
      encaixa(o, E.j.salas[a.s], p.x - a.dx - E.mm.rooms[a.s].x0, p.y - a.dy);
      refaz(1);
    }
  }
  function comeca(a) {
    const j = Object.assign({}, E.j, { salas: E.j.salas.map((s, i) => i === a.s ? semItem(s, a.i) : s) });
    a.sem = j.salas[a.s];
    a.mm = MAPA.compila(j);
  }
  function solta(e) {
    dedos.delete(e.pointerId);
    if (pinca) { if (!dedos.size) pinca = null; E.arr = null; return; }
    const a = E.arr, p = mundo(e);
    E.arr = null;
    if (E.mao && (a && a.k === "mao" || E.maoArr)) {
      const foi = E.maoArr;
      E.maoArr = 0;
      if (p.dentro) { const t = E.mao; if (!e.shiftKey) E.mao = null; if (t.sala != null) poeSala(t.sala, salaEm(p.x) + 1); else poe(t, p); }
      else if (foi === 2) E.mao = null; // arrastou e soltou fora
      pinta(); sujo = 1;
      return;
    }
    // no celular os ajustes abrem num toque parado; arrastar não tapa o mapa
    if (a && a.k === "pre") raiz.classList.add("comProp");
    if (a && a.antes && a.antes !== JSON.stringify(E.j)) { E.hist.push(a.antes); E.fut = []; refaz(); pinta(); }
    sujo = 1;
  }
  function roda(e) {
    e.preventDefault();
    const p = mundo(e);
    if (e.ctrlKey || e.metaKey) { const z = E.cam.z; E.cam.z = z * Math.exp(-e.deltaY * 0.004); limita(); E.cam.x = p.x - p.px / E.cam.z; }
    else E.cam.x += (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * DPR / E.cam.z;
    limita(); sujo = 1;
  }
  function zoom(f) { const c = E.cam.x + W / E.cam.z / 2; E.cam.z *= f; limita(); E.cam.x = c - W / E.cam.z / 2; limita(); sujo = 1; }

  // ---------------------------------------------------------------- cômodos
  function poeSala(q, em) {
    if (E.j.salas.length >= MAPA.LIM.salas) return diz("O limite é de " + MAPA.LIM.salas + " cômodos.", 1);
    const s = q === "dentro" ? MAPA.salaNova(0) : q === "rua" ? MAPA.salaNova(1) : typeof q === "string" ? MAPA.limpaSala({ base: q, itens: MAPA.itensDe(q) }) : MAPA.limpaSala(clone(q));
    muda(() => {
      E.j.salas.splice(em, 0, s);
      const pt = { tipo: s.fora ? "gate" : "shutter", cor: "#7a4a2a", placa: "", preco: 0 };
      E.j.portas.splice(Math.min(em, E.j.portas.length), 0, pt);
      E.j.portas.length = E.j.salas.length - 1;
      if (E.j.inicio >= em) E.j.inicio++;
      E.sala = em; E.sel = null; E.painel = "comodo";
    });
    verSala(em, 1);
    sfx("swap");
  }
  function tiraSala(i) {
    if (E.j.salas.length < 2) return diz("O mapa precisa de pelo menos um cômodo.", 1);
    muda(() => {
      E.j.salas.splice(i, 1);
      E.j.portas.splice(Math.min(i, E.j.portas.length - 1), 1);
      if (E.j.inicio > i || E.j.inicio >= E.j.salas.length) E.j.inicio = Math.max(0, E.j.inicio - 1);
      E.sala = Math.min(i, E.j.salas.length - 1); E.sel = null;
    });
    limita();
  }
  function moveSala(i, d) {
    const k = i + d;
    if (k < 0 || k >= E.j.salas.length) return;
    muda(() => {
      const L = E.j.salas, ini = L[E.j.inicio];
      [L[i], L[k]] = [L[k], L[i]];
      E.j.inicio = L.indexOf(ini); E.sala = k; E.sel = null;
    });
    verSala(k);
  }
  function apaga() {
    if (!item()) return;
    muda(() => { E.j.salas[E.sel.s].itens.splice(E.sel.i, 1); E.sel = null; E.painel = "comodo"; });
  }
  function duplica() {
    const o = item();
    if (!o) return;
    const s = E.j.salas[E.sel.s];
    if (s.itens.length >= MAPA.LIM.itens) return diz("Este cômodo já está cheio.", 1);
    muda(() => { const c = clone(o), b = caixa(E.sel.s, E.sel.i); c.x = clamp(o.x + Math.round(b[2]) + 6, 0, s.w); s.itens.push(c); E.sel = { k: "item", s: E.sel.s, i: s.itens.length - 1 }; });
  }

  // ---------------------------------------------------------------- paleta
  const JOGO = [
    [{ k: "perk", t: "" }, "Máquina de perk"], [{ k: "arma", t: "" }, "Arma de parede"], [{ k: "loja" }, "Lugar da loja"], [{ k: "geladeira" }, "Geladeira do fiado"],
    ...MAPA.SAIDAS.map((q) => [{ k: "saida", t: q[0] }, "Zumbi: " + q[1].toLowerCase()]), [{ k: "teto", t: "roof" }, "Zumbi pula do teto"], [{ k: "teto", t: "alley" }, "Zumbi vem do beco"],
    ...MAPA.EXPL.map((q) => [{ k: "expl", t: q[0] }, q[1]]), ...MAPA.PLATS.map((q) => [{ k: "plat", t: q[0], y: G0 - 50 }, "Plataforma: " + q[1].toLowerCase()]),
    [{ k: "luz", t: "lampada" }, "Lâmpada"], [{ k: "luz", t: "fluoro" }, "Luz branca"], [{ k: "luz", t: "brilho", cor: "#ff3d8b", r: 80 }, "Brilho colorido"]
  ];
  const MINI = new Map();
  /** Figura pequena da peça, para a paleta e para a mão. */
  function miniItem(t) {
    if (t.sala != null) return mkCanvas(8, 8)[0];
    const ch = JSON.stringify(t) + (INK.ok ? 1 : 0);
    let f = MINI.get(ch);
    if (f) return f;
    const o = MAPA.limpaItem(Object.assign({ x: 100 }, t), 400), RR = RNG(55);
    if (o.k === "obj") f = MAPA.figObj(o).c;
    else f = MAPA.recorta("mini|" + ch, 420, VH + 40, 200, 320, (c) => {
      const foi = INK.monta; INK.monta = E.mm;
      try {
        if (o.k === "perk") perkMachine(c, RR, 186, 320, o.t || "jug");
        else if (o.k === "arma") { const id = o.t || "rifle", G = MAPA.larguraArma(id); chalkGun(c, RR, id, 200 - G.w * G.sc / 2, 200, MAPA.precoArma(id)); }
        else if (o.k === "loja") { stallBase(c, RNG(77), 158, 320); stallTop(c, 158, 320, 0, 1); }
        else if (o.k === "geladeira") drawBox0(c, { x: 181, y: 320 }, { state: "static", t: 0 });
        else if (o.k === "saida") { const jan = o.t === "door" || o.t === "window"; P.r(c, 176, 236, 48, 84, "#a8824a"); entry(c, RR, { x: 200, y: 320, h: jan ? 44 : 66, py: jan ? 296 : 320, look: o.t, kind: LOOK_KIND[o.t] }, false); }
        else if (o.k === "teto") { P.r(c, 180, 250, 40, 70, "#1a1620"); P.r(c, 180, 250, 40, 2, "#ff5a4a"); for (let i = 0; i < 12; i++) P.r(c, 200 - i, 290 - i, i * 2 + 1, 1, "#e0283a"); }
        else if (o.k === "expl") drawDynp0(c, { k: o.t, x: 190, y: 320, n: 3, broken: [0, 0, 0], cols: ["#2e6b2f", "#7a4a12", "#c9a227"], col: o.cor || "#c0262a", hp: 1 });
        else if (o.k === "plat") MAPA.poePlat(c, { t: o.t, x: 200, y: 280, w: 70, _pe: 320 }, 0, RR);
        else if (o.k === "luz") { if (o.t === "brilho") { c.fillStyle = o.cor; c.globalAlpha = 0.4; c.beginPath(); c.arc(200, 280, 16, 0, 7); c.fill(); c.globalAlpha = 1; c.beginPath(); c.arc(200, 280, 7, 0, 7); c.fill(); } else MAPA.poeLuz(c, Object.assign({}, o, { x: 200, y: 280 }), 0, 262); }
        else if (o.k === "frente") c.drawImage(clareia(frente(o.t).img), 200, 0);
      } finally { INK.monta = foi; }
    }).c;
    MINI.set(ch, f);
    return f;
  }
  // as peças da frente são quase pretas no jogo: na paleta ganham um tom mais claro para dar para ver
  function clareia(img) { const [c, x] = mkCanvas(img.width, img.height); x.drawImage(img, 0, 0); x.globalCompositeOperation = "source-atop"; x.fillStyle = "rgba(170,150,190,.55)"; x.fillRect(0, 0, c.width, c.height); return c; }
  function cartao(t, nome, desenho, cls) {
    const b = h("button", "mzPeca" + (cls ? " " + cls : "")), c = h("canvas");
    b.type = "button"; b.title = nome;
    b.append(c, h("span", "", nome));
    c.width = 96; c.height = 64;
    fila.push(() => { const f = desenho(), g = c.getContext("2d"), k = Math.min(92 / f.width, 60 / f.height, 2), w = f.width * k, hh = f.height * k; g.imageSmoothingEnabled = k < 1; g.drawImage(f, (96 - w) / 2, (64 - hh) / 2, w, hh); });
    if (E.mao && JSON.stringify(E.mao) === JSON.stringify(t)) b.classList.add("on");
    let ini = null;
    b.onpointerdown = (e) => { ini = [e.clientX, e.clientY, e.pointerId]; };
    b.onpointermove = (e) => {
      // arrastar da paleta direto para o mapa (no celular, para o lado; para cima e para baixo rola a lista)
      if (!ini || E.maoArr || Math.hypot(e.clientX - ini[0], e.clientY - ini[1]) < 10 || Math.abs(e.clientX - ini[0]) < Math.abs(e.clientY - ini[1]) && e.pointerType === "touch") return;
      E.mao = t; E.maoArr = 2; E.sel = null;
      try { cv.setPointerCapture(ini[2]); } catch (x) {}
    };
    b.onclick = () => {
      ini = null;
      if (t.sala != null) return poeSala(t.sala, E.sala + 1);
      E.mao = E.mao && JSON.stringify(E.mao) === JSON.stringify(t) ? null : t; E.maoArr = 0; E.sel = null;
      if (E.mao) { diz("Agora toque no mapa onde quer pôr: " + nome + "."); if (CEL.matches) raiz.classList.remove("comProp"); }
      sujo = 1; pintaPaleta(1);
    };
    b.onpointerup = b.onpointercancel = () => { ini = null; };
    return b;
  }
  let fila = [], filaR = 0;
  function andaFila() { cancelAnimationFrame(filaR); const passo = () => { const t = performance.now(); while (fila.length && performance.now() - t < 14) { try { fila.shift()(); } catch (e) { console.warn("mapa: miniatura", e); } } if (fila.length) filaR = requestAnimationFrame(passo); }; passo(); }
  const ABAS = [["salas", "CÔMODOS"]].concat(MAPA.CATS);
  let abaFeita = "";
  function pintaPaleta(soMarca) {
    const ab = $("mzAbas"), L = $("mzLista");
    if (!soMarca || !ab.children.length) {
      ab.innerHTML = "";
      for (const [id, nome] of ABAS) { const b = h("button", E.aba === id ? "on" : "", nome); b.type = "button"; b.onclick = () => { E.aba = id; E.mao = null; sfx("click"); pintaPaleta(); }; ab.append(b); }
    }
    const topoL = abaFeita === E.aba ? L.scrollTop : 0;
    abaFeita = E.aba; fila = []; L.innerHTML = "";
    const grade = (t) => { if (t) L.append(h("h4", "", t)); const g = h("div", "mzGrade"); L.append(g); return g; };
    if (E.aba === "salas") {
      const a = grade("DO ZERO");
      a.append(cartao({ sala: "dentro" }, "Sala vazia", () => miniSala("dentro"), "larga"), cartao({ sala: "rua" }, "Rua vazia", () => miniSala("rua"), "larga"));
      L.append(h("p", "mzNota", "Prontos: toque para pôr depois do cômodo atual."));
      for (const v of MAPA.VIS) { const g = grade(v.nome); for (const q of Object.values(MAPA.PRONTOS)) if (q.mapa === v.id) g.append(cartao({ sala: q.z }, q.nome, () => miniSala(q.z), "larga")); }
    } else if (E.aba === "jogo") { const g = grade(); for (const [t, n] of JOGO) g.append(cartao(t, n, () => miniItem(t))); }
    else if (E.aba === "frente") { L.append(h("p", "mzNota", "Fica na frente do jogador, bem na borda de baixo da tela. Escuro de propósito.")); const g = grade(); for (const [k, n] of MAPA.FRENTES) g.append(cartao({ k: "frente", t: k }, n, () => miniItem({ k: "frente", t: k }))); }
    else { const g = grade(); for (const D of Object.values(O)) if (D.cat === E.aba) g.append(cartao({ k: "obj", t: D.id }, D.nome, () => miniItem({ k: "obj", t: D.id }))); }
    L.scrollTop = topoL;
    andaFila();
  }
  const MSALA = {};
  function miniSala(q) {
    if (MSALA[q]) return MSALA[q];
    const s = q === "dentro" ? MAPA.salaNova(0) : q === "rua" ? MAPA.salaNova(1) : MAPA.limpaSala({ base: q, itens: MAPA.itensDe(q) });
    const m = MAPA.compila(MAPA.limpa({ qzmapa: 1, visual: q in MAPA.PRONTOS ? MAPA.PRONTOS[q].mapa : "adega", salas: [s] })), f = folhaSala(m, 0, "mini|" + q);
    COM.delete("mini|" + q);
    const hh = 128, k = hh / VH, [c, x] = mkCanvas(Math.round(s.w * k), hh);
    x.fillStyle = "#26304e"; x.fillRect(0, 0, c.width, hh);
    x.drawImage(f, PAD, 0, s.w, VH, 0, 0, c.width, hh);
    return (MSALA[q] = c);
  }

  // ---------------------------------------------------------------- painel da direita
  const campo = (nome, el) => { const l = h("label", "mzCampo"); l.append(h("span", "", nome), el); return l; };
  function escolha(L, v, fn) { const s = h("select"); for (const [a, b] of L) { const o = h("option", "", b); o.value = a; s.append(o); } s.value = v; s.onchange = () => fn(s.value); return s; }
  function texto(v, n, fn) { const i = h("input"); i.type = "text"; i.maxLength = n; i.value = v; i.onchange = () => fn(i.value); i.onkeydown = (e) => { if (e.key === "Enter") i.blur(); }; return i; }
  function corI(v, fn) { const i = h("input"); i.type = "color"; i.value = v; i.onchange = () => fn(i.value); return i; }
  function regua(v, a, b, p, fn, un) {
    const d = h("div", "mzRegua"), i = h("input"), t = h("b", "", v + (un || ""));
    i.type = "range"; i.min = a; i.max = b; i.step = p; i.value = v;
    let antes = null;
    i.oninput = () => { if (!antes) antes = JSON.stringify(E.j); t.textContent = i.value + (un || ""); fn(+i.value); refaz(1); };
    i.onchange = () => { if (antes) { E.hist.push(antes); E.fut = []; antes = null; } refaz(); pinta(); };
    d.append(i, t);
    return d;
  }
  function numero(v, a, b, dica, fn) { const i = h("input"); i.type = "number"; i.min = a; i.max = b; i.step = 100; i.placeholder = dica; i.value = v || ""; i.onchange = () => fn(clamp(Math.round(+i.value || 0), a, b)); i.onkeydown = (e) => { if (e.key === "Enter") i.blur(); }; return i; }
  const botao = (t, fn, cls) => { const b = h("button", cls || "", t); b.type = "button"; b.onclick = () => { sfx("click"); fn(); }; return b; };
  const liga = (t, v, fn) => { const b = botao((v ? "SIM" : "NÃO"), () => fn(!v), v ? "on" : ""); return campo(t, b); };
  function pinta(leve) {
    if (!E.on) return;
    if (!leve) pintaPaleta(1);
    pintaFita(); pintaPainel();
    $("mzNome").textContent = E.j.nome;
    $("mzDes").disabled = !E.hist.length; $("mzRef").disabled = !E.fut.length;
    $("mzVer").classList.toggle("on", !!E.jogo);
    sujo = 1;
  }
  function pintaPainel() {
    const T = $("mzPAbas"), B = $("mzProp"), n = E.erros.length;
    T.innerHTML = ""; B.innerHTML = "";
    if (E.painel === "peca" && !item() && !(E.sel && E.sel.k === "porta")) E.painel = "comodo";
    const abas = [["comodo", "CÔMODO"], ["mapa", "MAPA"], ["erros", n ? "AVISOS " + n : "AVISOS"]];
    if (E.painel === "peca" || E.sel) abas.unshift(["peca", E.sel && E.sel.k === "porta" ? "PORTA" : "PEÇA"]);
    for (const [k, t] of abas) { const b = botao(t, () => { E.painel = k; pintaPainel(); }, (E.painel === k ? "on" : "") + (k === "erros" && E.erros.some((e) => e.nivel === "erro") ? " bad" : "")); T.append(b); }
    ({ peca: E.sel && E.sel.k === "porta" ? pPorta : pPeca, comodo: pComodo, mapa: pMapa, erros: pErros })[E.painel](B);
  }
  function pPeca(B) {
    const o = item();
    if (!o) return;
    const set = (k) => (v) => muda(() => { o[k] = v; const s = E.j.salas[E.sel.s]; s.itens[E.sel.i] = MAPA.limpaItem(o, s.w) || o; });
    const vivo = (k) => (v) => { item()[k] = v; };
    const NM = { perk: "Máquina de perk", arma: "Arma de parede", loja: "Lugar da loja", geladeira: "Geladeira do fiado", saida: "Saída de zumbi", teto: "Saída de zumbi", expl: "Coisa que quebra ou explode", plat: "Plataforma", luz: "Luz", frente: "Enfeite na frente" };
    B.append(h("h3", "", o.k === "obj" ? O[o.t].nome : NM[o.k]));
    if (o.k === "perk") { B.append(campo("Qual", escolha([["", "Sorteado"]].concat(Object.keys(PERKS).map((k) => [k, PERKS[k].name])), o.t, set("t")))); B.append(h("p", "mzNota", o.t ? PERKS[o.t].desc : "O jogo escolhe um perk que ainda não está no mapa.")); }
    if (o.k === "arma") {
      B.append(campo("Qual", escolha([["", E.sel.s === E.j.inicio ? "Doze (padrão do começo)" : "Sorteada pela distância"]].concat(MAPA.armas().map((k) => [k, WEAP[k].name])), o.t, set("t"))));
      B.append(campo("Preço", numero(o.preco, 0, 30000, "R$ " + MAPA.precoArma(o.t || "shotgun"), set("preco"))));
    }
    if (o.k === "loja") B.append(h("p", "mzNota", "A LOJA DA QUEBRADA para aqui. Ela muda de lugar durante a partida, então ponha uma em mais de um cômodo."));
    if (o.k === "geladeira") B.append(h("p", "mzNota", "Fica sempre aqui. Sem ela no mapa, o jogo sorteia um lugar a cada partida."));
    if (o.k === "saida") { if (o.t !== "ladder") B.append(campo("Tipo", escolha(MAPA.SAIDAS, o.t, set("t")))); B.append(campo("Placa", texto(o.placa, 6, set("placa")))); B.append(h("p", "mzNota", "O zumbi entra por aqui. O jogador pode pregar tábuas.")); }
    if (o.k === "teto") { B.append(campo("Tipo", escolha([["roof", "Pula do teto"], ["alley", "Vem do beco"]], o.t, set("t")))); B.append(h("p", "mzNota", "Entrada aberta: não dá para tapar com tábua.")); }
    if (o.k === "expl") { B.append(campo("Tipo", escolha(MAPA.EXPL, o.t, set("t")))); if (o.t === "bottles") B.append(campo("Quantas", regua(o.n, 1, 8, 1, vivo("n")))); if (o.t === "barrel") B.append(campo("Cor", corI(o.cor, set("cor")))); }
    if (o.k === "plat") { B.append(campo("Tipo", escolha(MAPA.PLATS, o.t, set("t"))), campo("Largura", regua(o.w, 40, 600, 10, vivo("w"))), campo("Altura", regua(G0 - o.y, 16, 220, 2, (v) => { item().y = G0 - v; }))); B.append(h("p", "mzNota", "O jogador pula até " + MAPA.PULO + " px. Mais alto que isso precisa de um degrau.")); }
    if (o.k === "luz") B.append(campo("Tipo", escolha([["lampada", "Lâmpada"], ["fluoro", "Luz branca"], ["brilho", "Só o brilho"]], o.t, set("t"))), campo("Cor", corI(o.cor, set("cor"))), campo("Alcance", regua(o.r, 30, 180, 5, vivo("r"))));
    if (o.k === "frente") B.append(campo("Tipo", escolha(MAPA.FRENTES, o.t, set("t"))));
    if (o.k === "obj") {
      const D = O[o.t];
      if (D.txt != null) B.append(campo("Texto", texto(o.txt, 18, (v) => set("txt")(v.toUpperCase()))));
      if (D.cor) B.append(campo("Cor", corI(o.cor, set("cor"))));
      if (D.w) B.append(campo("Largura", regua(o.w, D.wm[0], D.wm[1], 2, vivo("w"))));
      if (D.h) B.append(campo("Altura", regua(o.h, D.hm[0], D.hm[1], 2, vivo("h"))));
      if (D.topo) B.append(h("p", "mzNota", "Dá para subir em cima dela."));
      if (D.vira) B.append(botao("VIRAR", () => set("vira")(o.vira ? 0 : 1)));
      if (D.sorte) B.append(botao("OUTRA VERSÃO", () => set("s")(1 + (Math.random() * 9999 | 0))));
    }
    const d = h("div", "mzLinha");
    d.append(botao("DUPLICAR", duplica), botao("APAGAR", apaga, "bad"));
    B.append(d);
  }
  function pPorta(B) {
    const i = E.sel.i, d = E.j.portas[i];
    if (!d) return;
    const set = (k) => (v) => muda(() => { d[k] = v; });
    B.append(h("h3", "", "Porta " + (i + 1)), h("p", "mzNota", "Liga " + E.j.salas[i].nome + " e " + E.j.salas[i + 1].nome + "."));
    B.append(campo("Tipo", escolha(MAPA.PORTAS, d.tipo, set("tipo"))));
    if (d.tipo === "door") B.append(campo("Cor", corI(d.cor, set("cor"))));
    B.append(campo("Placa", texto(d.placa, 5, (v) => set("placa")(v.toUpperCase()))), campo("Preço", numero(d.preco, 0, 20000, "R$ " + E.mm.doors[i].price, set("preco"))));
    B.append(h("p", "mzNota", "Sem preço, o jogo cobra pela distância do começo."));
  }
  function pComodo(B) {
    const s = sala(), i = E.sala, set = (fn) => muda(() => { fn(s); E.j.salas[i] = MAPA.limpaSala(s); }), sub = (g, k) => (v) => set(() => { s[g][k] = v; });
    B.append(campo("Nome", texto(s.nome, 22, (v) => set(() => { s.nome = v; }))));
    const l = h("div", "mzLinha");
    l.append(botao("◀", () => moveSala(i, -1)), botao("▶", () => moveSala(i, 1)), botao(E.j.inicio === i ? "COMEÇO" : "COMEÇAR AQUI", () => muda(() => { E.j.inicio = i; }), E.j.inicio === i ? "go" : ""));
    B.append(l);
    if (s.base) B.append(h("p", "mzNota", "Cômodo pronto do mapa " + MAPA.PRONTOS[s.base].mapaNome + ". A parede e o chão são fixos. O que está solto (perk, arma, saída de zumbi) dá para mexer, e dá para pôr mais peças."));
    else {
      B.append(campo("Largura", regua(s.w, MAPA.LIM.wMin, MAPA.LIM.wMax, 10, (v) => { const q = sala(); q.w = v; E.j.salas[i] = MAPA.limpaSala(q); })));
      B.append(campo("Parede", escolha(s.fora ? MAPA.PAREDE_F : MAPA.PAREDE_D, s.parede.tipo, sub("parede", "tipo"))));
      if (!s.fora || s.parede.tipo === "muro") B.append(campo("Cor da parede", corI(s.parede.cor, sub("parede", "cor"))));
      if (!s.fora) {
        B.append(liga("Azulejo embaixo", s.parede.rodape, (v) => sub("parede", "rodape")(v ? 1 : 0)));
        if (s.parede.rodape) B.append(campo("Azulejo 1", corI(s.parede.r1, sub("parede", "r1"))), campo("Azulejo 2", corI(s.parede.r2, sub("parede", "r2"))));
      }
      B.append(campo("Chão", escolha(s.fora ? MAPA.CHAO_F : MAPA.CHAO_D, s.chao.tipo, sub("chao", "tipo"))));
      if (!s.fora) {
        B.append(campo("Cor do chão", corI(s.chao.cor, sub("chao", "cor"))));
        if (s.chao.tipo === "checker") B.append(campo("Segunda cor", corI(s.chao.cor2, sub("chao", "cor2"))));
        B.append(liga("2º andar", s.andar, (v) => set(() => { s.andar = v ? { lado: "esq", larg: 220 } : null; })));
        if (s.andar) B.append(campo("Lado", escolha([["esq", "Esquerda"], ["dir", "Direita"]], s.andar.lado, sub("andar", "lado"))), campo("Tamanho", regua(s.andar.larg, 120, Math.max(130, s.w - 210), 10, (v) => { const q = sala(); q.andar.larg = v; E.j.salas[i] = MAPA.limpaSala(q); })));
      }
      B.append(campo("Fundo", escolha(MAPA.FUNDOS, s.fundo, (v) => set(() => { s.fundo = v; }))));
    }
    const d = h("div", "mzLinha");
    d.append(botao("TESTAR DAQUI", () => testar(i)), botao("DUPLICAR", () => poeSala(s, i + 1)), botao("APAGAR", () => tiraSala(i), "bad"));
    B.append(d);
  }
  function pMapa(B) {
    const j = E.j, set = (k) => (v) => muda(() => { j[k] = v; E.j = MAPA.limpa(j); }), V = MAPA.VIS.map((v) => [v.id, v.nome]);
    B.append(campo("Nome", texto(j.nome, 28, set("nome"))), campo("Frase", texto(j.sub, 60, set("sub"))));
    B.append(campo("Horário", escolha([["dia", "Dia"], ["tarde", "Tarde"], ["noite", "Noite"]], j.periodo, set("periodo"))));
    B.append(h("p", "mzNota", "O horário vale para o editor e para o teste. Na sala online ele é sorteado, como nos outros mapas."));
    B.append(campo("Céu e luz", escolha(V, j.visual, set("visual"))));
    for (const k of [0, 1]) B.append(campo(k ? "Ponta direita" : "Ponta esquerda", escolha(V, j.pontas[k], (v) => muda(() => { j.pontas[k] = v; }))));
    B.append(botao("SORTEAR DETALHES DE NOVO", () => set("semente")(1 + (Math.random() * 99999 | 0))));
    B.append(h("p", "mzNota", j.salas.length + " de " + MAPA.LIM.salas + " cômodos, " + j.salas.reduce((n, s) => n + s.itens.length, 0) + " peças."));
  }
  function pErros(B) {
    if (!E.erros.length) { B.append(h("p", "mzOk", "Tudo certo. O mapa está pronto para testar e exportar.")); return; }
    for (const e of E.erros) {
      const b = h("button", "mzErro " + e.nivel, e.msg);
      b.type = "button";
      b.onclick = () => { if (e.sala < 0) return; E.sala = e.sala; E.sel = e.item >= 0 && E.j.salas[e.sala].itens[e.item] ? { k: "item", s: e.sala, i: e.item } : null; verSala(e.sala, 1); pintaFita(); sujo = 1; };
      B.append(b);
    }
  }
  function pintaErros() {
    if (!$("mzErrB")) return;
    const r = E.erros.filter((e) => e.nivel === "erro").length, a = E.erros.length - r, b = $("mzErrB");
    b.textContent = r ? r + (r > 1 ? " ERROS" : " ERRO") : a ? a + (a > 1 ? " AVISOS" : " AVISO") : "TUDO CERTO";
    b.className = r ? "bad" : a ? "avi" : "ok";
    const f = document.activeElement;
    if (!(f && $("mzProp").contains(f) && /INPUT|SELECT/.test(f.tagName))) pintaPainel();
    sujo = 1;
  }
  function pintaFita() {
    const F = $("mzFita");
    F.innerHTML = "";
    E.j.salas.forEach((s, i) => {
      const b = botao((i + 1) + " " + s.nome.toUpperCase(), () => { E.sala = i; E.sel = null; E.painel = "comodo"; verSala(i, 1); pinta(1); }, (i === E.sala ? "on" : "") + (i === E.j.inicio ? " ini" : ""));
      F.append(b);
    });
    F.append(botao("+ CÔMODO", () => { E.aba = "salas"; E.sala = E.j.salas.length - 1; pintaPaleta(); pintaFita(); diz("Escolha um cômodo na lista da esquerda. Ele entra no fim do mapa."); }, "mais"));
  }

  // ---------------------------------------------------------------- janelas: mapas, exportar, importar
  function janela(titulo, faz) {
    fechaJ();
    const f = h("div"), c = h("div", "mzJan"), t = h("div", "mzJanT");
    f.id = "mzJ";
    t.append(h("b", "", titulo), botao("×", fechaJ, "mzX"));
    c.append(t); faz(c); f.append(c);
    f.onpointerdown = (e) => { if (e.target === f) fechaJ(); };
    raiz.append(f);
  }
  function fechaJ() { const f = $("mzJ"); if (f) f.remove(); }
  function jMapas() {
    guarda();
    janela("MEUS MAPAS", (c) => {
      const n = h("div", "mzLinha");
      n.append(botao("+ MAPA NOVO", () => { fechaJ(); if (carrega(MAPA.comeco(), 1)) diz("Mapa novo: rua, bar e quintal. Mude o que quiser."); }, "go"), botao("ABRIR ARQUIVO", jImporta));
      c.append(n);
      for (const j of MAPA.GUARDA.lista()) {
        const l = h("div", "mzMapa" + (j.id === E.j.id ? " on" : "")), q = h("div");
        q.append(h("b", "", j.nome), h("small", "", j.salas.length + " cômodos · " + new Date(j.t).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })));
        const limpo = () => { const k = clone(j); delete k.t; return k; };
        l.append(q, botao("ABRIR", () => { fechaJ(); carrega(limpo()); }), botao("COPIAR", () => { const k = limpo(); k.id = MAPA.novoId(); k.nome = (k.nome + " 2").slice(0, 28); if (!MAPA.GUARDA.grava(k)) { fechaJ(); return diz("Sem espaço neste aparelho para copiar. Apague um mapa antigo.", 1); } jMapas(); }));
        const x = botao("APAGAR", () => { if (x.dataset.ok) { MAPA.GUARDA.apaga(j.id); if (j.id === E.j.id) { const r = MAPA.GUARDA.lista()[0]; if (r) delete r.t; carrega(r || MAPA.comeco(), 1, 1); } jMapas(); } else { x.dataset.ok = 1; x.textContent = "APAGAR MESMO?"; } }, "bad");
        l.append(x); c.append(l);
      }
      c.append(h("h4", "", "COMEÇAR DE UM MAPA DO JOGO"));
      const g = h("div", "mzLinha");
      for (const v of MAPA.VIS) g.append(botao(v.nome, () => { fechaJ(); if (carrega(MAPA.daCampanha(v.id), 1)) diz("Cópia de " + v.nome + ". O mapa original não muda."); }));
      c.append(g);
    });
  }
  const arquivo = () => JSON.stringify(E.j, null, 1);
  function jExporta() {
    checa();
    const r = E.erros.filter((e) => e.nivel === "erro").length, nome = "mapa-" + (E.j.nome.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "quebrada") + ".json";
    janela("EXPORTAR", (c) => {
      c.append(h("p", "", "O arquivo guarda o mapa inteiro. Mande ele no chat do projeto para conferir, ou abra em outro aparelho."));
      if (r) c.append(h("p", "mzRuim", "Este mapa ainda tem " + r + (r > 1 ? " erros" : " erro") + ". Dá para exportar assim mesmo."));
      const l = h("div", "mzLinha");
      l.append(botao("BAIXAR " + nome.toUpperCase(), () => {
        const a = h("a"); a.href = URL.createObjectURL(new Blob([arquivo()], { type: "application/json" })); a.download = nome;
        document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        fechaJ(); diz("Arquivo baixado: " + nome);
      }, "go"), botao("COPIAR TEXTO", () => {
        const feito = () => { fechaJ(); diz("Texto do mapa copiado. É só colar no chat."); }, t = JSON.stringify(E.j);
        (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(feito, () => { const q = h("textarea"); q.value = t; c.append(q); q.select(); c.append(h("p", "", "Copie o texto acima.")); });
      }));
      c.append(l);
    });
  }
  function importa(t) {
    let j, fora = 0;
    try {
      const b = JSON.parse(t), conta = (q) => q.salas.reduce((n, s) => n + (s && Array.isArray(s.itens) ? s.itens.length : 0), 0);
      j = MAPA.limpa(b); fora = conta(b) - conta(j) + b.salas.length - j.salas.length;
    } catch (e) { fechaJ(); return diz(e instanceof SyntaxError ? "Esse arquivo não é um mapa válido." : e.message, 1); }
    if (MAPA.GUARDA.le().m[j.id]) j.id = MAPA.novoId(); // não troca um mapa que já está guardado aqui
    fechaJ();
    if (carrega(j, 1)) diz("Mapa aberto: " + j.nome + (fora > 0 ? ". " + fora + (fora > 1 ? " peças deste arquivo não existem" : " peça deste arquivo não existe") + " no jogo e ficaram de fora." : ""), fora > 0);
  }
  const leArquivo = (f) => { if (!f) return; if (f.size > 400000) return diz("Arquivo grande demais para ser um mapa.", 1); f.text().then(importa); };
  function jImporta() {
    janela("ABRIR ARQUIVO", (c) => {
      const f = h("input"); f.type = "file"; f.accept = ".json,application/json"; f.id = "mzArq";
      f.onchange = () => leArquivo(f.files[0]);
      const t = h("textarea"); t.placeholder = "ou cole aqui o texto do mapa";
      c.append(f, t, botao("ABRIR TEXTO COLADO", () => importa(t.value), "go"));
    });
  }

  // ---------------------------------------------------------------- testar
  function testar(i) {
    checa();
    if (E.erros.some((e) => e.nivel === "erro")) { E.painel = "erros"; raiz.classList.add("comProp"); pintaPainel(); return diz("Conserte o que está em vermelho antes de testar.", 1); }
    guarda();
    esconde();
    diz("");
    MAPA.testa(MAPA.limpa(clone(E.j)), { sala: i, volta: abre });
  }
  function verJogo() {
    if (E.jogo) { E.jogo = 0; diz(""); return pinta(1); }
    diz("Montando a visão do jogo...");
    setTimeout(() => { try { E.mi = MAPA.instala(MAPA.limpa(clone(E.j))); E.jogo = 1; E.mao = null; E.sel = null; diz("Assim fica no jogo, com luz e fundo. Toque de novo em VER NO JOGO para voltar a editar."); } catch (e) { diz("Não deu para montar: " + e.message, 1); } pinta(1); }, 30);
  }

  // ---------------------------------------------------------------- abrir e fechar
  function monta() {
    raiz = h("div"); raiz.id = "mzScr";
    const t = h("div", "mzTop"), nome = botao("", () => { E.painel = "mapa"; E.sel = null; raiz.classList.add("comProp"); pintaPainel(); }, "mzNome");
    nome.id = "mzNome"; nome.title = "Nome e ajustes do mapa";
    const b = (id, tx, tip, fn, cls) => { const q = botao(tx, fn, cls); q.id = id; q.title = tip; return q; };
    const msg = h("span"); msg.id = "mzMsg";
    t.append(b("mzSai", "×", "Voltar para o menu", fecha, "mzX"), nome, b("mzMaps", "MAPAS", "Abrir, criar e copiar mapas", jMapas), b("mzDes", "↶", "Desfazer (Ctrl+Z)", desfaz), b("mzRef", "↷", "Refazer (Ctrl+Y)", refazer), msg,
      b("mzErrB", "", "O que falta arrumar", () => { E.painel = "erros"; raiz.classList.add("comProp"); pintaPainel(); }), b("mzVer", "VER NO JOGO", "Mostra com a luz e o fundo de verdade", verJogo), b("mzExp", "EXPORTAR", "Baixar o arquivo do mapa", jExporta), b("mzJoga", "▶ TESTAR", "Jogar este mapa agora", () => testar(null), "go"));
    const c = h("div", "mzCorpo"), pal = h("div", "mzPal"), ab = h("div"), li = h("div"), mid = h("div", "mzMeio"), tela = h("div", "mzTela"), zo = h("div", "mzZoom"), fi = h("div"), pr = h("div", "mzDir"), pa = h("div"), pb = h("div");
    ab.id = "mzAbas"; li.id = "mzLista"; fi.id = "mzFita"; pa.id = "mzPAbas"; pb.id = "mzProp";
    cv = h("canvas"); cv.id = "mzCv"; cx = cv.getContext("2d");
    zo.append(b("mzZm", "−", "Afastar", () => zoom(0.8)), b("mzZa", "VER TUDO", "Mostra o mapa inteiro", verTudo), b("mzZp", "+", "Aproximar", () => zoom(1.25)), b("mzAba", "AJUSTES", "Mostra ou esconde os ajustes", () => raiz.classList.toggle("comProp")));
    tela.append(cv, zo); mid.append(tela, fi); pal.append(ab, li); pr.append(pa, pb); c.append(pal, mid, pr); raiz.append(t, c);
    document.body.append(raiz);
    cv.addEventListener("pointerdown", baixa);
    cv.addEventListener("pointermove", mexe);
    cv.addEventListener("pointerup", solta);
    cv.addEventListener("pointercancel", (e) => { dedos.delete(e.pointerId); pinca = null; largaSem(); E.maoArr = 0; sujo = 1; });
    cv.addEventListener("contextmenu", (e) => e.preventDefault());
    cv.addEventListener("wheel", roda, { passive: false });
    raiz.addEventListener("dragover", (e) => e.preventDefault());
    raiz.addEventListener("drop", (e) => { e.preventDefault(); leArquivo(e.dataTransfer.files[0]); });
    // o jogo escuta toque e clique na janela: aqui dentro nada disso pode vazar
    for (const ev of ["pointerdown", "pointerup", "pointermove", "mousedown", "mouseup", "touchstart", "touchmove", "touchend", "click", "wheel"]) raiz.addEventListener(ev, (e) => e.stopPropagation(), { passive: true });
  }
  function teclas(e) {
    if (!E.on || !raiz || raiz.classList.contains("hidden")) return;
    e.stopImmediatePropagation();
    if (e.type !== "keydown") return;
    const f = document.activeElement, escreve = f && /INPUT|TEXTAREA|SELECT/.test(f.tagName) && f.type !== "range" && f.type !== "color";
    if (e.key === "Escape") { if ($("mzJ")) fechaJ(); else if (escreve) f.blur(); else if (E.mao) { E.mao = null; pinta(); } else if (E.sel) { E.sel = null; pinta(1); } return; }
    if (escreve) return;
    const k = e.key.toLowerCase(), ct = e.ctrlKey || e.metaKey;
    const o = item();
    let usou = 1;
    if (ct && k === "z" && !e.shiftKey) desfaz();
    else if (ct && (k === "y" || k === "z")) refazer();
    else if (ct && k === "d") duplica();
    else if (ct && k === "s") jExporta();
    else if (k === "delete" || k === "backspace") apaga();
    else if (/^arrow/.test(k) && o && !E.jogo) {
      const s = E.j.salas[E.sel.s], q = e.shiftKey ? 10 : 2, dx = k === "arrowleft" ? -q : k === "arrowright" ? q : 0, dy = k === "arrowup" ? -q : k === "arrowdown" ? q : 0;
      muda(() => { o.x = clamp(o.x + dx, 0, s.w); if (dy && (o.k === "plat" || o.k === "luz" || o.k === "obj" && O[o.t].parede)) o.y = clamp(o.y + dy, 50, G0); });
    } else if (k === "arrowleft" || k === "arrowright") { E.cam.x += (k === "arrowleft" ? -80 : 80); limita(); sujo = 1; }
    else usou = 0;
    if (usou) e.preventDefault();
  }
  window.addEventListener("keydown", teclas, true);
  window.addEventListener("keyup", teclas, true);
  window.addEventListener("resize", () => { if (E.on) setTimeout(() => { mede(); limita(); sujo = 1; }, 60); });
  function esconde() { E.on = 0; cancelAnimationFrame(raf); raf = 0; raiz.classList.add("hidden"); document.body.classList.remove("mzOn"); }
  function abre() {
    if (!raiz) monta();
    raiz.classList.remove("hidden");
    document.body.classList.add("mzOn");
    E.on = 1;
    try { TITLE.stop(); } catch (e) {}
    try { SFX.init(); SFX.resume(); } catch (e) {}
    if (!E.j) {
      const g = MAPA.GUARDA.le(), L = MAPA.GUARDA.lista(), u = L.find((j) => j.id === g.cur) || L[0];
      if (u) delete u.t;
      carrega(u || MAPA.comeco(), !u);
      pintaPaleta();
      if (!u) diz("Pegue uma peça na esquerda, toque no mapa para pôr, arraste para mover.");
    } else { refaz(); pinta(); limita(); }
    if (!raf) raf = requestAnimationFrame(quadro);
    // a arte dos móveis termina de carregar depois: redesenha quando chegar
    if (!INK.ok) { let n = 0; const t = setInterval(() => { if (INK.ok || n++ > 60) { clearInterval(t); MINI.clear(); sujo = 1; if (E.on) pintaPaleta(); } }, 250); }
  }
  function fecha() {
    if (!guarda() && !E.aviso) { E.aviso = 1; return diz("Sem espaço para guardar este mapa. Exporte antes, ou toque em × de novo para sair e perder.", 1); }
    E.aviso = 0;
    esconde();
    UI.show("title");
    try { if (AC.pede) history.replaceState(null, "", location.pathname); } catch (e) {}
  }
  function botaoMenu() {
    let b = $("mzOpen");
    if (!AC.pode()) { if (b) b.remove(); return; }
    if (b || !$("title")) return;
    b = botao("CRIADOR DE MAPAS", abre); b.id = "mzOpen"; b.title = "Monta um mapa do zero e testa na hora";
    $("title").append(b);
  }
  // o servidor diz quem é admin (mesma regra do Estúdio). Se a rede falhar, pergunta de novo na próxima vez que o menu abrir
  function admin() {
    if (!NET.logged) { AC.admin = false; return botaoMenu(); }
    NET.rpc("studio_is_admin", {}).then((v) => { AC.admin = v === true; botaoMenu(); if (AC.admin) peloEndereco(); }, () => { E.log = null; });
  }
  /** Endereço com ?mapas: abre direto, uma vez, quando a arte do menu terminou de carregar e a pessoa pode criar. */
  let abriu = 0;
  function peloEndereco() {
    if (!AC.pede || abriu || !AC.pode()) return;
    abriu = 1;
    const t = setInterval(() => { if (document.readyState === "complete" && ARTIMG.noite && ARTIMG.noite.width) { clearInterval(t); setTimeout(() => { if (S.mode === "menu") abre(); }, 300); } }, 200);
  }
  // fechou a aba ou trocou de app no celular: grava antes de sumir
  window.addEventListener("pagehide", guarda);
  document.addEventListener("visibilitychange", () => { if (document.hidden) guarda(); });
  const show = UI.show;
  UI.show = function (id) { const r = show.apply(this, arguments); if (id === "title" && !E.on) { if (NET.logged !== E.log) { E.log = NET.logged; admin(); } else botaoMenu(); } return r; };
  setTimeout(() => { E.log = NET.logged; admin(); }, 1500);
  peloEndereco();
  MAPA.editor = { E, abre, fecha, testar, importa, poe, refaz, pinta };
})();
