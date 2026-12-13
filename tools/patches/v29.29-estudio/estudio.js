/* ==== ESTUDIO v29.29: estúdio de pixel (criar acessórios dentro do jogo) ====
   Só admin entra (o banco decide: studio_is_admin / crm_admins). Editor de pixel com o gabarito por baixo,
   prévia ao vivo no Marcus e na Duda nas 12 animações, importar/exportar PNG e publicar no catálogo pelo servidor.
   Formato do item (igual ao LEIA-ME dos gabaritos): um desenho só, preso num osso, com letras de papel de cor
   h H l (base, sombra, realce) d D w (detalhe, escuro, claro) k (quase preto) v V (lente, reflexo) r R (azul, azul escuro).
   O jogo põe o contorno. Itens publicados chegam a todos por studio_catalog() e viram LOOK.ITEMS normais (kind "px"). */
(function () {
  "use strict";
  if (typeof LOOK === "undefined" || !LOOK.rigDef) return;
  const $ = (id) => document.getElementById(id);
  const h = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const sfx = (n) => { try { SFX[n] && SFX[n](); } catch (e) {} };
  const ROLES = "hHldDwkvVrR";
  const ROLE_NM = { h: "Base", H: "Sombra", l: "Realce", d: "Detalhe", D: "Detalhe escuro", w: "Detalhe claro", k: "Quase preto", v: "Lente", V: "Reflexo", r: "Azul", R: "Azul escuro" };
  // pontos do corpo: tamanho do molde, gabarito, como vira item do LOOK e onde fica a âncora no molde
  const SL = {
    hat: { nm: "CHAP\xC9U / CABE\xC7A", w: 28, h: 28, g: "cabeca", it: { slot: "head" }, pin: [12, 25], file: "chapeu", crop: [34, 34, 56, 56] },
    face: { nm: "\xD3CULOS / ROSTO", w: 28, h: 28, g: "cabeca", it: { slot: "acc", spot: "face" }, pin: [12, 25], file: "rosto", crop: [34, 34, 56, 56] },
    back: { nm: "COSTAS", w: 56, h: 56, g: "tronco", it: { slot: "acc", spot: "back" }, pin: [30, 45], file: "costas", crop: [22, 40, 80, 80] },
    front: { nm: "PESCO\xC7O / FRENTE", w: 56, h: 56, g: "tronco", it: { slot: "acc", spot: "neck" }, pin: [30, 45], file: "frente", crop: [22, 40, 80, 80] },
    chest: { nm: "ESTAMPA DA CAMISETA", w: 24, h: 24, g: "camiseta", it: { slot: "chest" }, styles: [["tee", "Camiseta"], ["tank", "Regata"], ["shirt", "Camisa"], ["jacket", "Jaqueta"], ["hoodie", "Moletom"]], file: "camiseta", crop: [34, 58, 56, 56] },
    legs: { nm: "ESTAMPA DA CAL\xC7A", w: 8, h: 26, g: "calca", it: { slot: "legs" }, styles: [["long", "Cal\xE7a"], ["shorts", "Bermuda"]], file: "calca", crop: [30, 72, 56, 56] },
    feet: { nm: "CAL\xC7ADO", w: 12, h: 9, g: "calcado", it: { slot: "feet" }, pin: [3, 5], styles: [["sneaker", "T\xEAnis"], ["boot", "Bota"]], file: "calcado", crop: [44, 96, 40, 32] }
  };
  const ORDER = ["hat", "face", "front", "back", "chest", "legs", "feet"];
  const RAR = ["Comum", "Incomum", "Raro", "Exclusivo", "Lend\xE1rio"];
  const ORIG = [["moedas", "Loja (moedas)"], ["zcoin", "Loja Z-Coin"], ["caixa", "Ba\xFA"]];
  const ANIMS = [["Idle", "PARADO"], ["Walk", "ANDAR"], ["Run", "CORRER"], ["Dodge", "ROL\xCA"], ["Kick", "CHUTE"], ["Melee", "GOLPE"], ["Hurt", "LEVOU"], ["JumpUp", "PULO"], ["Dead", "CAIU"]];
  const ERR = {
    SEM_ACESSO: "S\xF3 admin pode usar o est\xFAdio.", SEM_LOGIN: "Entre na sua conta.", ID_INVALIDO: "Nome inv\xE1lido para virar c\xF3digo.",
    DESENHO_VAZIO: "O desenho est\xE1 vazio.", DESENHO_INVALIDO: "Desenho com cor fora dos pap\xE9is.", TAMANHO_INVALIDO: "Tamanho do desenho errado.",
    CORES_INVALIDAS: "Cores inv\xE1lidas.", PRECO_INVALIDO: "Ponha um pre\xE7o maior que zero.", JA_PUBLICADO: "J\xE1 publicado: s\xF3 d\xE1 pra tirar de venda.", REDE: "Sem conex\xE3o."
  };
  const errTxt = (e) => { const m = e && (e.code || e.message) || String(e); for (const k in ERR) if (m.indexOf(k) >= 0) return ERR[k]; return m; };
  const blank = (w, hh) => Array.from({ length: hh }, () => ".".repeat(w));
  const slug = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 34);

  // ---------- paleta: as 4 cores guardadas viram os 11 papéis (mesma conta do nPal do jogo) ----------
  function palOf(c) {
    const d = c[3];
    return { h: c[0], H: c[1], l: c[2], d, D: shade(d, -0.35), w: shade(d, 0.45), k: "#141016", v: d, V: shade(d, 0.55), r: "#2a6ab0", R: "#16285e" };
  }
  function bbox(rows) {
    let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] !== ".") { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } });
    return x1 < 0 ? null : { x0, y0, x1, y1 };
  }
  const cropRows = (rows, b) => rows.slice(b.y0, b.y1 + 1).map((r) => r.slice(b.x0, b.x1 + 1));

  // ---------- ponte com o rig: camadas do desenho livre (chamado pelo rigNew do LOOK) ----------
  window.STUDIO_RIG = function (def, it, X) {
    const p = it.px, rows = p && p.rows;
    if (!rows || !rows.length) return;
    const b = bbox(rows);
    if (!b) return;
    const cr = cropRows(rows, b), line = p.line !== false, s = def.slot;
    const at = (r, c) => { const q = rows[r]; return q ? q[c] : void 0; };
    if (s === "hat" || s === "face") {
      const g = s === "hat" ? G_.hat : G_.face;
      def.layers[s] = function (R, A, e) { rigOnHead(R, A, cr, X.nPal(R, e), b.x0 - 8, b.y0 - 10, g, line); };
      if (s === "hat" && p.keepHair) def.keepHair = 1;
    } else if (s === "back" || s === "front") {
      const g = s === "back" ? G_.back : G_.front;
      def.layers[s] = function (R, A, e) { rigOnTorso(R, A, cr, X.nPal(R, e), 45 - b.y0, b.x0 - 30, g, line); };
    } else if (s === "chest") {
      def.style = p.style || "tee";
      def.layers.chest = function (R, A, e) {
        const P = X.nPal(R, e);
        X.decorTorso(R, A, G_.chest, [e.pal.base, e.pal.light, e.pal.shade], (u, v) => { const ch = at(23 - Math.floor(u), Math.floor(v) + 11); return ch && ch !== "." ? P[ch] : 0; });
      };
    } else if (s === "legs") {
      def.style = p.style || "long";
      const leg = (far) => function (R, A, e) {
        const P = far ? X.nPal(R, { pal: e.palF, def: { d: shade(e.def.d || e.pal.light, -0.16) } }) : X.nPal(R, e), pp = far ? e.palF : e.pal;
        X.decorLeg(R, A, far, [pp.base, pp.light, pp.shade], (g, t, dd) => { const ch = at(Math.floor(Math.max(0, Math.min(0.999, t)) * 13) + g * 13, Math.floor(dd + 4)); return ch && ch !== "." ? P[ch] : 0; });
      };
      def.layers.legN = leg(false);
      def.layers.legF = leg(true);
    } else if (s === "feet") {
      def.style = p.style || "sneaker";
      const foot = (far) => function (R, A, e) {
        const F = far ? A.footF : A.footN, P = far ? X.nPal(R, { pal: e.palF, def: { d: shade(e.def.d || e.pal.light, -0.16) } }) : X.nPal(R, e);
        R.begin(far ? G_.footF : G_.footN);
        R.spr(cr, P, F.x, F.y, 3 - b.x0, 5 - b.y0, F.a);
        R.end(line, 0);
      };
      def.layers.footN = foot(false);
      def.layers.footF = foot(true);
    }
  };

  // ---------- catálogo: item do servidor -> LOOK.ITEMS + RIG_ITEMS ----------
  const ITEMS = LOOK.ITEMS, CAT_LS = "qz_studio_cat";
  function toItem(o) {
    const sl = SL[o.slot], c = o.c;
    if (!sl || !Array.isArray(c) || !o.px) return null;
    const it = { id: o.id, slot: sl.it.slot, kind: "px", name: o.name, price: o.origin === "moedas" && o.status === "publicado" ? o.price | 0 : 0, rar: o.rar | 0, c: [c[0], c[1], c[2]], d: c[3], px: o.px, studio: 1 };
    if (sl.it.spot) it.spot = sl.it.spot;
    if (o.slot === "hat") { if (o.px.keepHair) it.keepHair = 1; else it.hideHair = 1; }
    if (o.slot === "chest" && (o.px.style === "jacket" || o.px.style === "hoodie")) it.in = [c[3], shade(c[3], -0.4)];
    if (o.status === "publicado" && o.origin === "zcoin") it.unlock = { src: "loja" };
    if (o.status === "publicado" && o.origin === "caixa") it.unlock = { src: "caixa" };
    return it;
  }
  function register(o) {
    const it = toItem(o);
    if (!it) return null;
    ITEMS[it.id] = it;
    try { RIG_ITEMS[it.id] = LOOK.rigDef(it); } catch (e) { console.warn("estudio rig", o.id, e); delete ITEMS[it.id]; return null; }
    return it;
  }
  function useCatalog(list, fromNet) {
    if (!Array.isArray(list)) return;
    let n = 0;
    list.forEach((o) => { if (o && /^st_/.test(o.id) && register(o)) n++; });
    if (fromNet) try { localStorage.setItem(CAT_LS, JSON.stringify(list)); } catch (e) {}
    if (fromNet && n) {
      // itens que o servidor diz que a pessoa tem e que o save tirou por ainda não conhecer
      try { LOOK.checkUnlocks(); LOOK.apply(); } catch (e) {}
    }
  }
  try { useCatalog(JSON.parse(localStorage.getItem(CAT_LS) || "[]"), false); } catch (e) {}
  function fetchCatalog() {
    let p;
    if (NET.logged) p = NET.rpc("studio_catalog", {});
    else p = fetch(NET.URL + "/rest/v1/rpc/studio_catalog", { method: "POST", headers: { apikey: NET.KEY, "Content-Type": "application/json" }, body: "{}" }).then((r) => r.ok ? r.json() : null);
    return p.then((l) => { useCatalog(l, true); return l; }, () => null);
  }
  setTimeout(fetchCatalog, 1200);

  // ---------- estado do editor ----------
  const st = {
    on: 0, admin: null, slot: "hat", rows: blank(28, 28), c: ["#c0262a", "#6a1418", "#e85a4a", "#f2c230"], role: "h", tool: "pen",
    grid: 1, under: 1, body: SAVE.d && SAVE.d.look && SAVE.d.look.body === 1 ? 1 : 0, anim: "Idle", zoom: 1, face: 1,
    undo: [], redo: [], cur: null, list: [], form: { name: "", rar: 0, origin: "moedas", price: 300, style: "", keepHair: 0, line: 1 }, busy: 0, raf: 0, t0: 0, dirty: 0
  };
  const DIM = () => SL[st.slot];
  const IMG = {};
  function gab(slot, body) {
    const k = SL[slot].g + "-" + (body ? "duda" : "marcus");
    if (!IMG[k]) { const im = new Image(); im.onload = () => paint(); im.src = "media/estudio/" + k + ".png"; IMG[k] = im; }
    return IMG[k];
  }

  // ---------- DOM ----------
  let R = null, ed = null, edx = null, pv = null, pvx = null, msg = null;
  function build() {
    R = h("div", "stuScr hidden");
    R.id = "stuScr";
    R.innerHTML =
      '<div class="stuTop"><b>EST\xDADIO DE PIXEL</b><span id="stuMsg"></span><button id="stuX" class="stuX" aria-label="Fechar">\xD7</button></div>' +
      '<div class="stuBody">' +
      '<aside class="stuL"><h4>PONTO DO CORPO</h4><div id="stuSlots" class="stuSlots"></div><h4>MEUS ITENS <button id="stuNew" class="stuMini">+ NOVO</button></h4><div id="stuList" class="stuList"></div></aside>' +
      '<main class="stuC"><div class="stuTools" id="stuTools"></div><div class="stuCanvasW" id="stuCW"><canvas id="stuEd"></canvas></div>' +
      '<div class="stuPal" id="stuPal"></div><div class="stuCols" id="stuCols"></div><p class="stuHint" id="stuHint"></p></main>' +
      '<aside class="stuR"><div class="stuPvW"><canvas id="stuPv" width="256" height="256"></canvas></div><div class="stuAnims" id="stuAnims"></div>' +
      '<div class="stuRow"><button id="stuBody" class="stuMini"></button><button id="stuZoom" class="stuMini"></button><button id="stuTurn" class="stuMini">VIRAR</button><button id="stuAll" class="stuMini">59 QUADROS</button></div>' +
      '<div class="stuForm" id="stuForm"></div></aside></div>' +
      '<input type="file" id="stuFile" accept="image/png,image/*" hidden>';
    document.body.append(R);
    ed = $("stuEd"); edx = ed.getContext("2d"); pv = $("stuPv"); pvx = pv.getContext("2d"); msg = $("stuMsg");
    $("stuX").onclick = close;
    $("stuNew").onclick = () => { if (!st.dirty || confirmLose()) fresh(st.slot); };
    $("stuBody").onclick = () => { st.body = st.body ? 0 : 1; uiRight(); paint(); };
    $("stuZoom").onclick = () => { st.zoom = st.zoom ? 0 : 1; uiRight(); };
    $("stuTurn").onclick = () => { st.face = -st.face; };
    $("stuAll").onclick = sheet;
    $("stuFile").onchange = (e) => { const f = e.target.files && e.target.files[0]; e.target.value = ""; if (f) importPng(f); };
    // desenho com mouse, dedo ou caneta
    let down = 0, last = null;
    ed.addEventListener("pointerdown", (e) => { e.preventDefault(); ed.setPointerCapture(e.pointerId); down = 1; last = null; push(); stroke(e, true); });
    ed.addEventListener("pointermove", (e) => { if (down) stroke(e, false); else hover(e); });
    const up = () => { if (down) { down = 0; changed(); } };
    ed.addEventListener("pointerup", up);
    ed.addEventListener("pointercancel", up);
    ed.addEventListener("pointerleave", () => { st.hov = null; paint(); });
    ed.addEventListener("contextmenu", (e) => e.preventDefault());
    function stroke(e, first) {
      const p = cell(e);
      if (!p) return;
      const tool = e.buttons === 2 || e.button === 2 ? "erase" : st.tool;
      if (tool === "fill") { if (first) fill(p[0], p[1], st.role); return; }
      if (tool === "pick") { const ch = st.rows[p[1]][p[0]]; if (ch !== ".") { st.role = ch; st.tool = "pen"; uiPal(); uiTools(); } return; }
      const ch = tool === "erase" ? "." : st.role;
      if (last) line(last[0], last[1], p[0], p[1], ch); else set(p[0], p[1], ch);
      last = p;
      paint();
      livePreview();
    }
    window.addEventListener("resize", () => { if (st.on) { fit(); paint(); } });
    document.addEventListener("keydown", (e) => {
      if (!st.on || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
      const k = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && k === "z") { e.preventDefault(); e.shiftKey ? doRedo() : doUndo(); return; }
      if ((e.ctrlKey || e.metaKey) && k === "y") { e.preventDefault(); doRedo(); return; }
      const T = { b: "pen", e: "erase", g: "fill", i: "pick" };
      if (T[k]) { st.tool = T[k]; uiTools(); }
      if (e.key === "Escape") close();
      const mv = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (mv && e.shiftKey) { e.preventDefault(); shift(mv[0], mv[1]); }
    }, true);
  }
  const confirmLose = () => window.confirm("Descartar o que n\xE3o foi salvo?");
  function say(t, bad) { if (msg) { msg.textContent = t || ""; msg.className = bad ? "bad" : ""; } }

  // ---------- grade ----------
  function cell(e) {
    const r = ed.getBoundingClientRect(), D = DIM(), z = r.width / D.w;
    const x = Math.floor((e.clientX - r.left) / z), y = Math.floor((e.clientY - r.top) / z);
    return x >= 0 && y >= 0 && x < D.w && y < D.h ? [x, y] : null;
  }
  function set(x, y, ch) { const r = st.rows[y]; if (r[x] === ch) return; st.rows[y] = r.slice(0, x) + ch + r.slice(x + 1); }
  function line(x0, y0, x1, y1, ch) {
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) { set(x0, y0, ch); if (x0 === x1 && y0 === y1) break; const e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; } }
  }
  function fill(x, y, ch) {
    const D = DIM(), from = st.rows[y][x];
    if (from === ch) return;
    const g = st.rows.map((r) => r.split("")), q = [[x, y]];
    while (q.length) { const [a, b] = q.pop(); if (a < 0 || b < 0 || a >= D.w || b >= D.h || g[b][a] !== from) continue; g[b][a] = ch; q.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]); }
    st.rows = g.map((r) => r.join(""));
    paint();
    changed();
  }
  function shift(dx, dy) {
    push();
    const D = DIM(), g = blank(D.w, D.h).map((r) => r.split(""));
    st.rows.forEach((r, y) => { for (let x = 0; x < D.w; x++) { const X = x + dx, Y = y + dy; if (r[x] !== "." && X >= 0 && Y >= 0 && X < D.w && Y < D.h) g[Y][X] = r[x]; } });
    st.rows = g.map((r) => r.join(""));
    changed();
  }
  function push() { st.undo.push(st.rows.slice()); if (st.undo.length > 80) st.undo.shift(); st.redo.length = 0; }
  function doUndo() { if (!st.undo.length) return; st.redo.push(st.rows.slice()); st.rows = st.undo.pop(); changed(); }
  function doRedo() { if (!st.redo.length) return; st.undo.push(st.rows.slice()); st.rows = st.redo.pop(); changed(); }
  function changed() { st.dirty = 1; paint(); livePreview(); uiCount(); }
  function hover(e) { const p = cell(e); const k = p ? p.join() : null; if (k !== (st.hov && st.hov.join())) { st.hov = p; paint(); } }

  function fit() {
    const W = $("stuCW"), D = DIM(), r = W.getBoundingClientRect();
    const z = Math.max(4, Math.floor(Math.min((r.width - 8) / D.w, (r.height - 8) / D.h)));
    ed.width = D.w * z; ed.height = D.h * z;
    ed.style.width = ed.width + "px"; ed.style.height = ed.height + "px";
    st.z = z;
  }
  function paint() {
    if (!ed || !st.on) return;
    const D = DIM(), z = st.z || 8, P = palOf(st.c), x = edx;
    x.imageSmoothingEnabled = false;
    // xadrez de transparente
    for (let y = 0; y < D.h; y++) for (let i = 0; i < D.w; i++) { x.fillStyle = (i + y) % 2 ? "#1d1a24" : "#25212e"; x.fillRect(i * z, y * z, z, z); }
    if (st.under) { const im = gab(st.slot, st.body); if (im.complete && im.naturalWidth) { x.globalAlpha = 0.42; x.drawImage(im, 0, 0, D.w * z, D.h * z); x.globalAlpha = 1; } }
    st.rows.forEach((r, y) => { for (let i = 0; i < D.w; i++) { const ch = r[i]; if (ch !== ".") { x.fillStyle = P[ch]; x.fillRect(i * z, y * z, z, z); } } });
    if (st.grid && z >= 6) {
      x.fillStyle = "rgba(255,255,255,.07)";
      for (let i = 1; i < D.w; i++) x.fillRect(i * z, 0, 1, D.h * z);
      for (let y = 1; y < D.h; y++) x.fillRect(0, y * z, D.w * z, 1);
      x.fillStyle = "rgba(255,255,255,.16)";
      for (let i = 4; i < D.w; i += 4) x.fillRect(i * z, 0, 1, D.h * z);
      for (let y = 4; y < D.h; y += 4) x.fillRect(0, y * z, D.w * z, 1);
    }
    if (D.pin) { const [a, b] = D.pin; x.strokeStyle = "#ffd84a"; x.lineWidth = 2; x.strokeRect(a * z + 1, b * z + 1, z - 2, z - 2); }
    if (st.hov) { x.strokeStyle = "rgba(255,255,255,.8)"; x.lineWidth = 1; x.strokeRect(st.hov[0] * z + 0.5, st.hov[1] * z + 0.5, z - 1, z - 1); }
  }

  // ---------- painéis ----------
  const SVG = {
    pen: '<svg viewBox="0 0 8 8"><path fill="currentColor" d="M5 1h1v1h1v1H6v1H5v1H4v1H3v1H1V5h1V4h1V3h1V2h1z"/></svg>',
    erase: '<svg viewBox="0 0 8 8"><path fill="currentColor" d="M4 1h2v1h1v2H6v1H5v1H4v1H1V5h1V4h1V3h1z"/></svg>',
    fill: '<svg viewBox="0 0 8 8"><path fill="currentColor" d="M3 1h1v1h1v1h1v1h1v1H6v1H5v1H4V6H3V5H2V4h1zM7 6h1v2H7z"/></svg>',
    pick: '<svg viewBox="0 0 8 8"><path fill="currentColor" d="M5 0h2v1h1v2H7v1H6V3H5v1H4v1H3v1H2v1H0V6h1V5h1V4h1V3h1V2h1z"/></svg>'
  };
  function uiTools() {
    const T = $("stuTools");
    T.innerHTML = "";
    [["pen", "L\xC1PIS (B)"], ["erase", "BORRACHA (E)"], ["fill", "BALDE (G)"], ["pick", "CONTA-GOTAS (I)"]].forEach(([k, nm]) => {
      const b = h("button", "stuTool" + (st.tool === k ? " on" : ""));
      b.innerHTML = SVG[k] + "<span>" + nm + "</span>";
      b.onclick = () => { st.tool = k; uiTools(); };
      T.append(b);
    });
    const sep = () => T.append(h("i", "stuSep"));
    sep();
    const act = (nm, fn, on) => { const b = h("button", "stuTool" + (on ? " on" : ""), nm); b.onclick = fn; T.append(b); return b; };
    act("DESFAZER", doUndo); act("REFAZER", doRedo);
    act("LIMPAR", () => { push(); st.rows = blank(DIM().w, DIM().h); changed(); });
    sep();
    act("GRADE", () => { st.grid = st.grid ? 0 : 1; uiTools(); paint(); }, st.grid);
    act("GABARITO", () => { st.under = st.under ? 0 : 1; uiTools(); paint(); }, st.under);
    sep();
    act("IMPORTAR PNG", () => $("stuFile").click());
    act("EXPORTAR PNG", exportPng);
  }
  function uiPal() {
    const Pd = $("stuPal"), P = palOf(st.c);
    Pd.innerHTML = "";
    for (const ch of ROLES) {
      const b = h("button", "stuSw" + (st.role === ch ? " on" : ""));
      b.title = ROLE_NM[ch] + " (" + ch + ")";
      b.innerHTML = '<i style="background:' + P[ch] + '"></i><span>' + ROLE_NM[ch] + "</span>";
      b.onclick = () => { st.role = ch; if (st.tool === "erase" || st.tool === "pick") st.tool = "pen"; uiPal(); uiTools(); };
      Pd.append(b);
    }
    const C = $("stuCols");
    C.innerHTML = "";
    [["BASE", 0], ["SOMBRA", 1], ["REALCE", 2], ["DETALHE", 3]].forEach(([nm, i]) => {
      const l = h("label", "stuCol"), inp = h("input");
      inp.type = "color"; inp.value = st.c[i];
      inp.oninput = () => { st.c[i] = inp.value; if (i === 0 && st.autoSh) { st.c[1] = shade(inp.value, -0.4); st.c[2] = shade(inp.value, 0.28); } st.dirty = 1; uiPal(); paint(); livePreview(); };
      l.append(inp, h("span", null, nm));
      C.append(l);
    });
    const a = h("label", "stuChk"), cb = h("input");
    cb.type = "checkbox"; cb.checked = !!st.autoSh;
    cb.onchange = () => { st.autoSh = cb.checked; };
    a.append(cb, h("span", null, "sombra e realce autom\xE1ticos"));
    C.append(a);
  }
  function uiSlots() {
    const S = $("stuSlots");
    S.innerHTML = "";
    ORDER.forEach((k) => {
      const D = SL[k], b = h("button", "stuSlot" + (st.slot === k ? " on" : ""));
      b.innerHTML = "<b>" + D.nm + "</b><small>" + D.w + " \xD7 " + D.h + "</small>";
      b.onclick = () => { if (st.slot === k) return; if (st.dirty && bbox(st.rows) && !window.confirm("Trocar o ponto come\xE7a uma pe\xE7a nova e descarta o desenho atual. Continuar?")) return; fresh(k); };
      S.append(b);
    });
  }
  function uiList() {
    const L = $("stuList");
    L.innerHTML = "";
    if (!st.list.length) { L.append(h("p", "stuEmpty", st.admin ? "Nada criado ainda." : "")); return; }
    st.list.forEach((o) => {
      const b = h("button", "stuItem" + (st.cur === o.id ? " on" : "")), cv = h("canvas");
      cv.width = o.px.w; cv.height = o.px.h;
      const x = cv.getContext("2d"), P = palOf(o.c);
      o.px.rows.forEach((r, y) => { for (let i = 0; i < r.length; i++) if (r[i] !== ".") { x.fillStyle = P[r[i]]; x.fillRect(i, y, 1, 1); } });
      b.append(cv);
      const t = h("div");
      t.append(h("b", null, o.name), h("small", "st" + o.status, (SL[o.slot] || {}).nm + " \xB7 " + (o.status === "publicado" ? "\xC0 VENDA" : o.status === "fora" ? "FORA DE VENDA" : "RASCUNHO")));
      b.append(t);
      b.onclick = () => { if (st.dirty && st.cur !== o.id && !confirmLose()) return; load(o); };
      L.append(b);
    });
  }
  function uiCount() {
    const b = bbox(st.rows), D = DIM(), used = {};
    st.rows.forEach((r) => { for (const ch of r) if (ch !== ".") used[ch] = 1; });
    $("stuHint").textContent = (b ? "Desenho " + (b.x1 - b.x0 + 1) + " \xD7 " + (b.y1 - b.y0 + 1) + " px \xB7 " + Object.keys(used).length + " de 11 pap\xE9is" : "Molde vazio") +
      " \xB7 " + (D.pin ? "amarelo = \xE2ncora " + D.pin.join(", ") + " \xB7 " : "") + "bot\xE3o direito apaga \xB7 Shift + setas move o desenho \xB7 sem contorno (o jogo p\xF5e)";
  }
  function uiRight() {
    $("stuBody").textContent = st.body ? "DUDA" : "MARCUS";
    $("stuZoom").textContent = st.zoom ? "CORPO TODO" : "DE PERTO";
    const A = $("stuAnims");
    A.innerHTML = "";
    ANIMS.forEach(([k, nm]) => { const b = h("button", "stuMini" + (st.anim === k ? " on" : ""), nm); b.onclick = () => { st.anim = k; st.t0 = performance.now(); uiRight(); }; A.append(b); });
    uiForm();
  }
  function uiForm() {
    const F = $("stuForm"), f = st.form, D = DIM();
    F.innerHTML = "";
    const row = (lab, el) => { const l = h("label", "stuF"); l.append(h("span", null, lab), el); F.append(l); return el; };
    const nm = row("NOME", h("input"));
    nm.maxLength = 40; nm.value = f.name; nm.placeholder = "Ex.: Bon\xE9 da firma";
    nm.oninput = () => { f.name = nm.value; st.dirty = 1; idTxt.textContent = idOf(); };
    const idTxt = h("small", "stuId", idOf());
    F.append(idTxt);
    const sel = (lab, opts, val, on) => { const s = row(lab, h("select")); opts.forEach(([v, t]) => { const o = h("option", null, t); o.value = v; s.append(o); }); s.value = val; s.onchange = () => { on(s.value); st.dirty = 1; }; return s; };
    sel("RARIDADE", RAR.map((t, i) => [String(i), t]), String(f.rar), (v) => { f.rar = +v; });
    sel("ONDE SAI", ORIG, f.origin, (v) => { f.origin = v; uiForm(); });
    if (f.origin !== "caixa") {
      const p = row(f.origin === "zcoin" ? "PRE\xC7O (Z-COIN)" : "PRE\xC7O (MOEDAS)", h("input"));
      p.type = "number"; p.min = 1; p.max = 100000; p.value = f.price;
      p.oninput = () => { f.price = Math.max(0, p.value | 0); st.dirty = 1; };
    }
    if (D.styles) sel("CORTE", D.styles, f.style || D.styles[0][0], (v) => { f.style = v; livePreview(); });
    const chk = (lab, key, live) => { const l = h("label", "stuChk"), cb = h("input"); cb.type = "checkbox"; cb.checked = !!f[key]; cb.onchange = () => { f[key] = cb.checked ? 1 : 0; st.dirty = 1; if (live) livePreview(); }; l.append(cb, h("span", null, lab)); F.append(l); };
    if (st.slot === "hat") chk("cabelo aparece por baixo (tiara, aur\xE9ola, faixa)", "keepHair", 1);
    if (st.slot !== "chest" && st.slot !== "legs") chk("contorno preto do jogo", "line", 1);
    const bt = h("div", "stuBtns");
    const btn = (t, cls, fn) => { const b = h("button", "stuBtn " + cls, t); b.onclick = fn; bt.append(b); return b; };
    const o = st.list.find((z) => z.id === st.cur);
    btn("SALVAR RASCUNHO", "", () => save(o && o.status !== "rascunho" ? o.status : "rascunho"));
    btn(o && o.status === "publicado" ? "ATUALIZAR \xC0 VENDA" : "PUBLICAR", "go", () => { if (window.confirm("Publicar \"" + (f.name || "sem nome") + "\" para todos os jogadores?")) save("publicado"); });
    if (o && o.status === "publicado") btn("TIRAR DE VENDA", "", () => save("fora"));
    if (o && o.status !== "rascunho") btn("GANHAR PARA TESTAR", "", giveMe);
    if (o && o.status === "rascunho") btn("APAGAR RASCUNHO", "bad", del);
    F.append(bt);
    if (!st.admin) F.append(h("p", "stuWarn", st.admin === false ? "Sua conta n\xE3o \xE9 admin: d\xE1 pra desenhar e exportar PNG, mas n\xE3o publicar." : "Entre na sua conta de admin para salvar e publicar."));
  }
  function idOf() { const s = slug(st.form.name); return st.cur || (s ? "st_" + s : "st_..."); }

  // ---------- prévia viva no personagem ----------
  const DRAFT = "st__rascunho";
  function draftItem() {
    const f = st.form, D = DIM();
    return toItem({ id: DRAFT, slot: st.slot, name: f.name || "Rascunho", rar: f.rar, origin: f.origin, price: 0, status: "rascunho", c: st.c,
      px: { w: D.w, h: D.h, rows: st.rows, style: D.styles ? f.style || D.styles[0][0] : void 0, keepHair: f.keepHair ? true : void 0, line: f.line ? void 0 : false } });
  }
  function livePreview() { const it = draftItem(); if (it) try { RIG_ITEMS[DRAFT] = LOOK.rigDef(it); } catch (e) { console.warn(e); } }
  function eqFor() {
    let E;
    try { E = LOOK.eqItems(SAVE.d.eq, SAVE.d.look); } catch (e) { E = Object.assign({}, RIG_DEFAULT_EQ); }
    E = Object.assign({}, E);
    E[st.slot] = DRAFT;
    return E;
  }
  function lookFor() { const L = Object.assign({}, LOOK.rigLook(SAVE.d.look)); L.body = st.body; if (st.body && SAVE.d.look.body !== 1) L.hair = LOOK.BODIES[1].hair; if (!st.body && SAVE.d.look.body === 1) L.hair = 0; return L; }
  const OFF = mkCanvas(RIG_F, RIG_F);
  function frameTo(ctx, anim, fr, dx, dy, dw, dh, crop) {
    const o = OFF[1];
    o.clearRect(0, 0, RIG_F, RIG_F);
    rigDrawFrame(o, RIG_AX, RIG_F, lookFor(), eqFor(), anim, fr, 1, { face: 1, aura: false });
    ctx.imageSmoothingEnabled = false;
    const c = crop || [0, 0, RIG_F, RIG_F];
    ctx.drawImage(OFF[0], c[0], c[1], c[2], c[3], dx, dy, dw, dh);
  }
  function tick(t) {
    if (!st.on) return;
    st.raf = requestAnimationFrame(tick);
    const an = RIG_ANIMS[st.anim] || RIG_ANIMS.Idle, ms = an.ms || 120, n = an.n, fr = Math.floor((t - st.t0) / ms) % (n + (n === 1 ? 4 : 2));
    const f = Math.min(n - 1, fr);
    if (t - (st.lastDraw || 0) < 50) return;
    st.lastDraw = t;
    const W = pv.width, H = pv.height;
    pvx.clearRect(0, 0, W, H);
    pvx.fillStyle = "#14111b"; pvx.fillRect(0, 0, W, H);
    const crop = st.zoom ? DIM().crop : [8, 0, 112, 128];
    const s = Math.min(W / crop[2], H / crop[3]), dw = crop[2] * s, dh = crop[3] * s;
    pvx.save();
    if (st.face < 0) { pvx.translate(W, 0); pvx.scale(-1, 1); }
    frameTo(pvx, st.anim, f, (W - dw) / 2, (H - dh) / 2, dw, dh, crop);
    pvx.restore();
  }
  // os 59 quadros de uma vez (como os gabaritos de animação)
  function sheet() {
    const crop = DIM().crop, sc = 2, names = Object.keys(RIG_ANIMS), per = 12;
    let tot = 0; names.forEach((n) => tot += RIG_ANIMS[n].n);
    const cv = h("canvas"), cw = crop[2] * sc, ch = crop[3] * sc;
    cv.width = per * cw; cv.height = Math.ceil(tot / per) * ch;
    const x = cv.getContext("2d");
    x.fillStyle = "#14111b"; x.fillRect(0, 0, cv.width, cv.height);
    let i = 0;
    names.forEach((n) => { for (let f = 0; f < RIG_ANIMS[n].n; f++, i++) { frameTo(x, n, f, (i % per) * cw, Math.floor(i / per) * ch, cw, ch, crop); x.fillStyle = "rgba(255,255,255,.35)"; x.font = "10px monospace"; x.fillText(n + " " + f, (i % per) * cw + 3, Math.floor(i / per) * ch + 11); } });
    const ov = h("div", "stuSheet");
    ov.append(h("p", null, tot + " QUADROS \xB7 " + (st.body ? "DUDA" : "MARCUS") + " \xB7 toque para fechar"), cv);
    ov.onclick = () => ov.remove();
    R.append(ov);
  }

  // ---------- PNG ----------
  function hex2(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
  function importPng(file) {
    const D = DIM(), im = new Image(), url = URL.createObjectURL(file);
    im.onload = () => {
      URL.revokeObjectURL(url);
      const W = im.naturalWidth, H = im.naturalHeight, k = W / D.w;
      if (H / D.h !== k || k < 1 || k !== Math.floor(k)) { say("O PNG precisa ser " + D.w + " \xD7 " + D.h + " (ou ampliado por inteiro). Veio " + W + " \xD7 " + H + ".", 1); return; }
      const c = mkCanvas(W, H);
      c[1].drawImage(im, 0, 0);
      const px = c[1].getImageData(0, 0, W, H).data, cols = {}, at = [];
      for (let y = 0; y < D.h; y++) for (let x = 0; x < D.w; x++) {
        const i = ((y * k + (k >> 1)) * W + x * k + (k >> 1)) * 4;
        if (px[i + 3] < 128) { at.push(null); continue; }
        const key = "#" + [px[i], px[i + 1], px[i + 2]].map((v) => (v < 16 ? "0" : "") + v.toString(16)).join("");
        cols[key] = (cols[key] || 0) + 1;
        at.push(key);
      }
      const keys = Object.keys(cols);
      if (!keys.length) { say("O PNG est\xE1 vazio (tudo transparente).", 1); return; }
      // até 11 cores: viram a paleta da peça. A mais usada é a base; as de matiz parecido viram sombra (mais escura)
      // e realce (mais clara); a mais usada do resto é o detalhe, com detalhe escuro e claro em volta.
      if (keys.length <= 11) {
        const hsl = (k2) => { const [r, g, b] = hex2(k2).map((v) => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
          let hh = 0; if (d) hh = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
          return { h: (hh * 60 + 360) % 360, s: d ? d / (1 - Math.abs(2 * l - 1)) : 0, l }; };
        const near = (a, b) => { const A = hsl(a), B = hsl(b); if (A.s < 0.15 && B.s < 0.15) return true; if (A.s < 0.15 || B.s < 0.15) return false; const dh = Math.abs(A.h - B.h); return Math.min(dh, 360 - dh) < 28; };
        const byN = keys.slice().sort((a, b) => cols[b] - cols[a]), base = byN[0], L = (k2) => hsl(k2).l, map = { [base]: "h" };
        const fam = byN.filter((k2) => k2 !== base && near(k2, base)), other = byN.filter((k2) => k2 !== base && !near(k2, base));
        const c2 = [base, shade(base, -0.4), shade(base, 0.28), st.c[3]];
        const dk = fam.filter((k2) => L(k2) < L(base)), lt = fam.filter((k2) => L(k2) >= L(base));
        if (dk.length) { map[dk[0]] = "H"; c2[1] = dk[0]; dk.slice(1).forEach((k2) => { map[k2] = "H"; }); }
        if (lt.length) { map[lt[0]] = "l"; c2[2] = lt[0]; lt.slice(1).forEach((k2) => { map[k2] = "l"; }); }
        if (other.length) {
          const dd = other[0]; map[dd] = "d"; c2[3] = dd;
          other.slice(1).forEach((k2) => { const A = hsl(k2); map[k2] = A.l < 0.1 ? "k" : near(k2, dd) ? (L(k2) < L(dd) ? "D" : "w") : (L(k2) < L(dd) ? "D" : "w"); });
        }
        st.c = c2;
        apply(map);
      } else {
        const P = palOf(st.c), map = {};
        keys.forEach((k2) => { const a = hex2(k2); let best = "h", bd = 1e9; for (const ch of ROLES) { const b = hex2(P[ch]), d = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2; if (d < bd) { bd = d; best = ch; } } map[k2] = best; });
        apply(map);
        say(keys.length + " cores no PNG: cada uma foi para o papel mais parecido da paleta atual. Ajuste as cores ao lado.");
      }
      function apply(map) {
        push();
        st.rows = [];
        for (let y = 0; y < D.h; y++) { let r = ""; for (let x = 0; x < D.w; x++) { const k2 = at[y * D.w + x]; r += k2 ? map[k2] : "."; } st.rows.push(r); }
        uiPal(); changed();
        if (keys.length <= 11) say("PNG importado: " + keys.length + " cores viraram a paleta da pe\xE7a.");
      }
    };
    im.onerror = () => { URL.revokeObjectURL(url); say("N\xE3o consegui abrir esse arquivo.", 1); };
    im.src = url;
  }
  function exportPng() {
    const D = DIM(), c = mkCanvas(D.w, D.h), P = palOf(st.c);
    st.rows.forEach((r, y) => { for (let i = 0; i < D.w; i++) if (r[i] !== ".") { c[1].fillStyle = P[r[i]]; c[1].fillRect(i, y, 1, 1); } });
    const a = h("a");
    a.download = D.file + "-" + (slug(st.form.name) || "peca").replace(/_/g, "-") + ".png";
    a.href = c[0].toDataURL("image/png");
    document.body.append(a); a.click(); a.remove();
    say("PNG " + D.w + " \xD7 " + D.h + " exportado.");
  }

  // ---------- servidor ----------
  function loadList() {
    if (!st.admin) return Promise.resolve();
    return NET.rpc("studio_list", {}).then((l) => { st.list = Array.isArray(l) ? l : []; uiList(); }, (e) => say(errTxt(e), 1));
  }
  function save(status) {
    if (!st.admin) { say(st.admin === false ? ERR.SEM_ACESSO : ERR.SEM_LOGIN, 1); return; }
    if (st.busy) return;
    const f = st.form, D = DIM(), id = idOf();
    if (!f.name || f.name.trim().length < 2) { say("D\xEA um nome para a pe\xE7a.", 1); return; }
    if (!/^st_[a-z0-9_]{2,40}$/.test(id)) { say(ERR.ID_INVALIDO, 1); return; }
    if (!bbox(st.rows)) { say(ERR.DESENHO_VAZIO, 1); return; }
    if (!st.cur && st.list.some((o) => o.id === id)) { say("J\xE1 existe uma pe\xE7a com esse nome. Abra ela na lista ou mude o nome.", 1); return; }
    const px = { w: D.w, h: D.h, rows: st.rows };
    if (D.styles) px.style = f.style || D.styles[0][0];
    if (st.slot === "hat" && f.keepHair) px.keepHair = true;
    if (st.slot !== "chest" && st.slot !== "legs" && !f.line) px.line = false;
    st.busy = 1;
    say("Salvando…");
    NET.rpc("studio_save", { p: { id, name: f.name.trim(), slot: st.slot, rar: f.rar, origin: f.origin, price: f.origin === "caixa" ? 0 : f.price | 0, status, c: st.c, px } }).then((o) => {
      st.busy = 0; st.cur = o.id; st.dirty = 0;
      const i = st.list.findIndex((z) => z.id === o.id);
      if (i >= 0) st.list[i] = o; else st.list.unshift(o);
      if (o.status !== "rascunho") { register(o); fetchCatalog(); }
      uiList(); uiForm();
      say(status === "publicado" ? "Publicado! J\xE1 aparece para todo mundo." : status === "fora" ? "Fora de venda. Quem j\xE1 tem continua usando." : "Rascunho salvo.");
      sfx("buy");
    }, (e) => { st.busy = 0; say(errTxt(e), 1); sfx("deny"); });
  }
  function del() {
    if (!st.cur || !window.confirm("Apagar este rascunho?")) return;
    NET.rpc("studio_delete", { p_id: st.cur }).then(() => { st.list = st.list.filter((o) => o.id !== st.cur); fresh(st.slot); uiList(); say("Rascunho apagado."); }, (e) => say(errTxt(e), 1));
  }
  function giveMe() {
    NET.rpc("studio_give_me", { p_id: st.cur }).then(() => {
      const id = st.cur, d = SAVE.d;
      try { ECO.items = Array.from(new Set((ECO.items || []).concat([id]))); } catch (e) {}
      if (ITEMS[id] && d.inv.indexOf(id) < 0) d.inv.push(id);
      try { SAVE.save(); } catch (e) {}
      say("Est\xE1 no seu invent\xE1rio. Vista no vesti\xE1rio para testar numa partida.");
    }, (e) => say(errTxt(e), 1));
  }

  // ---------- abrir / carregar ----------
  function fresh(slot) {
    const D = SL[slot];
    st.slot = slot; st.rows = blank(D.w, D.h); st.cur = null; st.undo = []; st.redo = []; st.dirty = 0;
    st.form = { name: "", rar: 0, origin: "moedas", price: 300, style: D.styles ? D.styles[0][0] : "", keepHair: 0, line: 1 };
    refresh();
  }
  function load(o) {
    const D = SL[o.slot];
    st.slot = o.slot; st.rows = o.px.rows.slice(); st.c = o.c.slice(); st.cur = o.id; st.undo = []; st.redo = []; st.dirty = 0;
    st.form = { name: o.name, rar: o.rar, origin: o.origin, price: o.price || 300, style: o.px.style || (D.styles ? D.styles[0][0] : ""), keepHair: o.px.keepHair ? 1 : 0, line: o.px.line === false ? 0 : 1 };
    refresh();
  }
  function refresh() { uiSlots(); uiTools(); uiPal(); uiList(); uiRight(); fit(); paint(); livePreview(); uiCount(); }
  function checkAdmin() {
    if (!NET.logged) { st.admin = 0; return Promise.resolve(false); }
    return NET.rpc("studio_is_admin", {}).then((v) => { st.admin = v === true; btn(); return st.admin; }, () => { st.admin = false; return false; });
  }
  function open() {
    if (!R) build();
    st.on = 1;
    R.classList.remove("hidden");
    document.body.classList.add("stuOn");
    st.t0 = performance.now();
    if (!st.slotInit) { st.slotInit = 1; fresh("hat"); } else refresh();
    cancelAnimationFrame(st.raf);
    st.raf = requestAnimationFrame(tick);
    say("");
    checkAdmin().then((a) => { uiForm(); if (a) loadList(); else say(NET.logged ? ERR.SEM_ACESSO + " D\xE1 pra desenhar e exportar PNG." : "Entre na conta de admin para publicar.", !NET.logged ? 0 : 1); });
  }
  function close() {
    if (st.dirty && bbox(st.rows) && !confirmLose()) return;
    st.on = 0;
    cancelAnimationFrame(st.raf);
    if (R) R.classList.add("hidden");
    document.body.classList.remove("stuOn");
    try { if (/[?&]estudio\b/.test(location.search)) history.replaceState(null, "", location.pathname); } catch (e) {}
  }
  // botão no menu: só aparece para admin
  function btn() {
    let b = $("stuOpen");
    if (!st.admin) { if (b) b.remove(); return; }
    if (b) return;
    const t = $("title");
    if (!t) return;
    b = h("button", "stuOpen", "EST\xDADIO");
    b.id = "stuOpen";
    b.title = "Est\xFAdio de pixel (admin)";
    b.onclick = () => { sfx("click"); open(); };
    t.append(b);
  }
  setTimeout(() => { if (NET.logged) checkAdmin(); }, 2500);
  if (/[?&]estudio\b/.test(location.search)) setTimeout(open, 1500);
  window.STUDIO = { open, close, register, fetchCatalog, st, SL, palOf, toItem };
})();
