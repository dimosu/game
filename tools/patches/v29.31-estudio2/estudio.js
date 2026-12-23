/* ==== ESTUDIO v29.31: estúdio de pixel v2 (camadas, animação, zoom, seleção, roda de cores) + LOJA DO DIA ====
   Só admin entra (o banco decide: studio_is_admin / crm_admins). Formato da peça igual ao LEIA-ME dos gabaritos:
   um desenho preso num osso, com letras de papel de cor h H l (base, sombra, realce) d D w (detalhe, escuro, claro)
   k (quase preto) v V (lente, reflexo) r R (azul, azul escuro). O jogo põe o contorno.
   v2: camadas (visível, transparência só no editor), até 8 quadros de animação (a peça anima junto com o passo do
   personagem), zoom, seleção com Ctrl+C/X/V, roda de cores, gerador de paletas, degradê, pincel de luz e de sombra,
   fantasma de outra peça por baixo e o painel da LOJA DO DIA (servidor: v29_31_loja_dia.sql). */
(function () {
  "use strict";
  if (typeof LOOK === "undefined" || !LOOK.rigDef) return;
  const $ = (id) => document.getElementById(id);
  const h = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const sfx = (n) => { try { SFX[n] && SFX[n](); } catch (e) {} };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ROLES = "hHldDwkvVrR";
  const ROLE_NM = { h: "Base", H: "Sombra", l: "Realce", d: "Detalhe", D: "Detalhe escuro", w: "Detalhe claro", k: "Quase preto", v: "Lente", V: "Reflexo", r: "Azul", R: "Azul escuro" };
  // famílias de cor, do escuro pro claro (luz/sombra andam dentro da família; degradê percorre a família)
  const FAM = [["H", "h", "l"], ["D", "d", "w"], ["R", "r"], ["v", "V"], ["k"]];
  const FAM_OF = {};
  FAM.forEach((f) => f.forEach((c, i) => { FAM_OF[c] = [f, i]; }));
  const SL = {
    hat: { nm: "CHAP\xC9U / CABE\xC7A", w: 28, h: 28, g: "cabeca", it: { slot: "head" }, pin: [12, 25], file: "chapeu", crop: [34, 34, 56, 56], map: [48, 51] },
    face: { nm: "\xD3CULOS / ROSTO", w: 28, h: 28, g: "cabeca", it: { slot: "acc", spot: "face" }, pin: [12, 25], file: "rosto", crop: [34, 34, 56, 56], map: [48, 51] },
    front: { nm: "PESCO\xC7O / FRENTE", w: 56, h: 56, g: "tronco", it: { slot: "acc", spot: "neck" }, pin: [30, 45], file: "frente", crop: [22, 40, 80, 80], map: [31, 54] },
    back: { nm: "COSTAS", w: 56, h: 56, g: "tronco", it: { slot: "acc", spot: "back" }, pin: [30, 45], file: "costas", crop: [22, 40, 80, 80], map: [31, 54] },
    chest: { nm: "ESTAMPA DA CAMISETA", w: 24, h: 24, g: "camiseta", it: { slot: "chest" }, styles: [["tee", "Camiseta"], ["tank", "Regata"], ["shirt", "Camisa"], ["jacket", "Jaqueta"], ["hoodie", "Moletom"]], file: "camiseta", crop: [34, 58, 56, 56], map: [50, 75] },
    legs: { nm: "ESTAMPA DA CAL\xC7A", w: 8, h: 26, g: "calca", it: { slot: "legs" }, styles: [["long", "Cal\xE7a"], ["shorts", "Bermuda"]], file: "calca", crop: [30, 72, 56, 56] },
    feet: { nm: "CAL\xC7ADO", w: 12, h: 9, g: "calcado", it: { slot: "feet" }, pin: [3, 5], styles: [["sneaker", "T\xEAnis"], ["boot", "Bota"]], file: "calcado", crop: [44, 96, 40, 32] }
  };
  const ORDER = ["hat", "face", "front", "back", "chest", "legs", "feet"];
  const RAR = ["Comum", "Incomum", "Raro", "Exclusivo", "Lend\xE1rio"];
  const ORIG = [["moedas", "Loja (moedas)"], ["zcoin", "Loja Z-Coin"], ["caixa", "Ba\xFA"]];
  const ANIMS = [["Idle", "PARADO"], ["Walk", "ANDAR"], ["Run", "CORRER"], ["Dodge", "ROL\xCA"], ["Kick", "CHUTE"], ["Melee", "GOLPE"], ["Hurt", "LEVOU"], ["JumpUp", "PULO"], ["Dead", "CAIU"]];
  const ERR = {
    SEM_ACESSO: "S\xF3 admin pode usar o est\xFAdio.", SEM_LOGIN: "Entre na sua conta.", ID_INVALIDO: "Nome inv\xE1lido para virar c\xF3digo.", NOME_INVALIDO: "D\xEA um nome para a pe\xE7a.",
    DESENHO_VAZIO: "O desenho est\xE1 vazio.", DESENHO_INVALIDO: "Desenho com cor fora dos pap\xE9is.", TAMANHO_INVALIDO: "Tamanho do desenho errado.", CAMADA_INVALIDA: "Camada com problema.",
    CORES_INVALIDAS: "Cores inv\xE1lidas.", PRECO_INVALIDO: "Ponha um pre\xE7o maior que zero.", JA_PUBLICADO: "J\xE1 publicado: s\xF3 d\xE1 pra tirar de venda.", REDE: "Sem conex\xE3o.",
    ITEM_INVALIDO: "Item n\xE3o encontrado.", QUANTIDADE_INVALIDA: "Quantidade entre 1 e 40.", QUADROS_DEMAIS: "No m\xE1ximo 8 quadros.", CAMADAS_DEMAIS: "No m\xE1ximo 8 camadas."
  };
  const errTxt = (e) => { const m = e && (e.code || e.message) || String(e); for (const k in ERR) if (m.indexOf(k) >= 0) return ERR[k]; return m; };
  const blank = (w, hh) => Array.from({ length: hh }, () => ".".repeat(w));
  const slug = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 34);

  // ---------- cor ----------
  const hex2 = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const toHex = (r, g, b) => "#" + [r, g, b].map((v) => { v = clamp(Math.round(v), 0, 255); return (v < 16 ? "0" : "") + v.toString(16); }).join("");
  function rgb2hsv(c) { const [r, g, b] = hex2(c).map((v) => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let hh = 0; if (d) hh = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(hh * 60 + 360) % 360, mx ? d / mx : 0, mx]; }
  function hsv2hex(hh, s, v) { hh = ((hh % 360) + 360) % 360; const c = v * s, x = c * (1 - Math.abs((hh / 60) % 2 - 1)), m = v - c; let r = 0, g = 0, b = 0; if (hh < 60) [r, g] = [c, x]; else if (hh < 120) [r, g] = [x, c]; else if (hh < 180) [g, b] = [c, x]; else if (hh < 240) [g, b] = [x, c]; else if (hh < 300) [r, b] = [x, c]; else [r, b] = [c, x]; return toHex((r + m) * 255, (g + m) * 255, (b + m) * 255); }
  // rampa de pixel art: a sombra puxa pro azul/roxo, a luz puxa pro amarelo (fica mais viva que só escurecer)
  function ramp(c, dir) {
    const [hh, s, v] = rgb2hsv(c), to = dir < 0 ? 250 : 55, dh = ((to - hh + 540) % 360) - 180;
    return dir < 0 ? hsv2hex(hh + dh * 0.14, clamp(s + 0.12, 0, 1), clamp(v * 0.66, 0, 1)) : hsv2hex(hh + dh * 0.1, clamp(s - 0.12, 0, 1), clamp(v * 1.18 + 0.06, 0, 1));
  }
  // paleta: as 4 cores guardadas viram os 11 papéis (mesma conta do nPal do jogo)
  function palOf(c) { const d = c[3]; return { h: c[0], H: c[1], l: c[2], d, D: shade(d, -0.35), w: shade(d, 0.45), k: "#141016", v: d, V: shade(d, 0.55), r: "#2a6ab0", R: "#16285e" }; }
  // gerador de paletas: esquemas de cor a partir de um matiz
  function genPalettes(seed) {
    const R = (n) => { seed = (seed * 9301 + 49297) % 233280; return (seed / 233280) * n; };
    const out = [], mk = (nm, b, d) => out.push({ nm, c: [b, ramp(b, -1), ramp(b, 1), d] });
    for (let i = 0; i < 2; i++) {
      const hh = R(360);
      mk("Complementar", hsv2hex(hh, 0.62, 0.72), hsv2hex(hh + 180, 0.7, 0.92));
      mk("An\xE1loga", hsv2hex(hh, 0.55, 0.7), hsv2hex(hh + 35, 0.65, 0.95));
      mk("Tr\xEDade", hsv2hex(hh, 0.6, 0.75), hsv2hex(hh + 120, 0.7, 0.9));
    }
    const t = R(40) + 15; mk("Terrosa", hsv2hex(t, 0.55, 0.5), hsv2hex(t + 20, 0.35, 0.85));
    const n = R(360); mk("Neon", hsv2hex(n, 0.95, 0.95), hsv2hex(n + 150, 1, 1));
    const p = R(360); mk("Pastel", hsv2hex(p, 0.28, 0.95), hsv2hex(p + 60, 0.35, 0.98));
    mk("Noite", hsv2hex(230 + R(30), 0.5, 0.32), hsv2hex(45 + R(20), 0.8, 1));
    return out;
  }

  function bbox(rows) {
    let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] !== ".") { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } });
    return x1 < 0 ? null : { x0, y0, x1, y1 };
  }
  const cropRows = (rows, b) => rows.slice(b.y0, b.y1 + 1).map((r) => r.slice(b.x0, b.x1 + 1));

  // ---------- ponte com o rig: camadas do desenho livre (chamado pelo rigNew do LOOK) ----------
  // RIG_FI = quadro da animação do personagem sendo desenhado; peça animada troca de desenho a cada px.fdiv quadros
  window.STUDIO_RIG = function (def, it, X) {
    const p = it.px;
    if (!p || !p.rows || !p.rows.length) return;
    const all = Array.isArray(p.frames) && p.frames.length > 1 ? p.frames : [p.rows], div = clamp(p.fdiv | 0 || 1, 1, 8);
    const FR = all.map((rows) => { const b = bbox(rows); return b ? { rows, b, cr: cropRows(rows, b) } : null; });
    const pick = () => FR[Math.floor((typeof RIG_FI === "number" ? RIG_FI : 0) / div) % FR.length];
    const line = p.line !== false, s = def.slot;
    const at = (r, c) => { const q = pick(); const z = q && q.rows[r]; return z ? z[c] : void 0; };
    if (s === "hat" || s === "face") {
      const g = s === "hat" ? G_.hat : G_.face;
      def.layers[s] = function (R, A, e) { const q = pick(); if (q) rigOnHead(R, A, q.cr, X.nPal(R, e), q.b.x0 - 8, q.b.y0 - 10, g, line); };
      if (s === "hat" && p.keepHair) def.keepHair = 1;
    } else if (s === "back" || s === "front") {
      const g = s === "back" ? G_.back : G_.front;
      def.layers[s] = function (R, A, e) { const q = pick(); if (q) rigOnTorso(R, A, q.cr, X.nPal(R, e), 45 - q.b.y0, q.b.x0 - 30, g, line); };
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
        X.decorLeg(R, A, far, [pp.base, pp.light, pp.shade], (g, t, dd) => { const ch = at(Math.floor(clamp(t, 0, 0.999) * 13) + g * 13, Math.floor(dd + 4)); return ch && ch !== "." ? P[ch] : 0; });
      };
      def.layers.legN = leg(false);
      def.layers.legF = leg(true);
    } else if (s === "feet") {
      def.style = p.style || "sneaker";
      const foot = (far) => function (R, A, e) {
        const q = pick();
        if (!q) return;
        const F = far ? A.footF : A.footN, P = far ? X.nPal(R, { pal: e.palF, def: { d: shade(e.def.d || e.pal.light, -0.16) } }) : X.nPal(R, e);
        R.begin(far ? G_.footF : G_.footN);
        R.spr(q.cr, P, F.x, F.y, 3 - q.b.x0, 5 - q.b.y0, F.a);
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
    if (fromNet && n) { try { LOOK.checkUnlocks(); LOOK.apply(); } catch (e) {} }
  }
  try { useCatalog(JSON.parse(localStorage.getItem(CAT_LS) || "[]"), false); } catch (e) {}
  // chamada pública (sem conta usa a chave anônima)
  function pub(fn) {
    if (NET.logged) return NET.rpc(fn, {});
    return fetch(NET.URL + "/rest/v1/rpc/" + fn, { method: "POST", headers: { apikey: NET.KEY, "Content-Type": "application/json" }, body: "{}" }).then((r) => r.ok ? r.json() : Promise.reject(new Error("HTTP " + r.status)));
  }
  function fetchCatalog() { return pub("studio_catalog").then((l) => { useCatalog(l, true); return l; }, () => null); }
  setTimeout(fetchCatalog, 1200);

  // ---------- LOJA DO DIA no jogo: só os itens sorteados hoje, com o relógio até a troca ----------
  const SD_LS = "qz_shop_day";
  const SHOPDAY = window.SHOPDAY = {
    d: null, at: 0, skew: 0, busy: null,
    ready() { const d = this.d; return !!(d && d.active && d.items && d.items.length && this.left() > -5e3); },
    has(k) { return !!(this.d && this.map && this.map[k]); },
    price(k) { const o = this.map && this.map[k]; return o ? o.price : 0; },
    left() { return this.d && this.d.next_at ? Date.parse(this.d.next_at) - (Date.now() + this.skew) : 0; },
    set(d, save) {
      this.d = d; this.at = Date.now(); this.map = {};
      if (d && d.now) this.skew = Date.parse(d.now) - Date.now();
      (d && d.items || []).forEach((o) => { this.map[o.id] = o; });
      if (save) try { localStorage.setItem(SD_LS, JSON.stringify(d)); } catch (e) {}
    },
    sync(force) {
      if (!force && this.d && Date.now() - this.at < 120e3 && this.left() > 0) return Promise.resolve(this.d);
      if (this.busy) return this.busy;
      return this.busy = pub("shop_today").then((d) => { this.busy = null; const was = JSON.stringify(this.d && this.d.items); this.set(d, true); if (was !== JSON.stringify(d.items)) this.redraw(); return d; }, () => { this.busy = null; return null; });
    },
    redraw() { try { const c = document.querySelector(".lkShopItem"); if (c && c.offsetParent && typeof showMShop === "function") showMShop(); } catch (e) {} },
    clock() { const s = Math.max(0, Math.floor(this.left() / 1000)), p = (n) => (n < 10 ? "0" : "") + n; return p(Math.floor(s / 3600)) + ":" + p(Math.floor(s / 60) % 60) + ":" + p(s % 60); },
    banner() {
      const b = h("div", "sdBanner");
      b.innerHTML = '<b>LOJA DO DIA</b><span>' + (this.d.per_type || 10) + ' pe\xE7as de cada tipo \xB7 troca em <em class="sdClk">' + this.clock() + "</em></span>";
      const t = setInterval(() => { if (!b.isConnected) return clearInterval(t); const e = b.querySelector(".sdClk"); if (e) e.textContent = this.clock(); if (this.left() <= 0) { clearInterval(t); this.sync(true); } }, 1000);
      return b;
    }
  };
  try { const d0 = JSON.parse(localStorage.getItem(SD_LS) || "null"); if (d0 && d0.next_at && Date.parse(d0.next_at) > Date.now()) SHOPDAY.set(d0, false); } catch (e) {}
  setTimeout(() => SHOPDAY.sync(true), 1500);

  // ---------- estado do editor ----------
  const DIM = () => SL[st.slot];
  const newLayer = (nm, nF) => ({ name: nm, vis: 1, op: 1, cels: Array.from({ length: nF }, () => blank(DIM().w, DIM().h)) });
  const st = {
    on: 0, admin: null, tab: "draw", slot: "hat", c: ["#c0262a", "#6a1418", "#e85a4a", "#f2c230"], role: "h", tool: "pen", size: 1,
    layers: [], L: 0, nF: 1, F: 0, fdiv: 2, onion: 1, play: 0,
    grid: 1, under: 1, ghost: "", ghostRows: null, body: SAVE.d && SAVE.d.look && SAVE.d.look.body === 1 ? 1 : 0, anim: "Idle", zoom: 1, face: 1,
    z: 0, sel: null, float: null, clip: null, undo: [], redo: [], cur: null, list: [], dither: 1, autoSh: 1,
    form: { name: "", rar: 0, origin: "moedas", price: 300, style: "", keepHair: 0, line: 1 }, busy: 0, raf: 0, t0: 0, dirty: 0
  };
  const cel = (li, f) => st.layers[li == null ? st.L : li].cels[f == null ? st.F : f];
  const setCel = (rows, li, f) => { st.layers[li == null ? st.L : li].cels[f == null ? st.F : f] = rows; };
  // junta as camadas visíveis de um quadro (de baixo pra cima; a de cima ganha)
  function flat(f, onlyVis) {
    const D = DIM(), g = blank(D.w, D.h).map((r) => r.split(""));
    st.layers.forEach((L) => { if (onlyVis !== false && !L.vis) return; L.cels[f].forEach((r, y) => { for (let x = 0; x < D.w; x++) if (r[x] !== ".") g[y][x] = r[x]; }); });
    return g.map((r) => r.join(""));
  }
  const IMG = {};
  function gab(slot, body) {
    const k = SL[slot].g + "-" + (body ? "duda" : "marcus");
    if (!IMG[k]) { const im = new Image(); im.onload = () => paint(); im.src = "media/estudio/" + k + ".png"; IMG[k] = im; }
    return IMG[k];
  }

  // ---------- desfazer ----------
  const snap = () => JSON.stringify({ l: st.layers, n: st.nF, L: st.L, F: st.F });
  function push() { st.undo.push(snap()); if (st.undo.length > 100) st.undo.shift(); st.redo.length = 0; }
  function restore(s) { const o = JSON.parse(s); st.layers = o.l; st.nF = o.n; st.L = clamp(o.L, 0, o.l.length - 1); st.F = clamp(o.F, 0, o.n - 1); }
  function doUndo() { if (commitFloat()) return; if (!st.undo.length) return; st.redo.push(snap()); restore(st.undo.pop()); changed(1); }
  function doRedo() { if (!st.redo.length) return; st.undo.push(snap()); restore(st.redo.pop()); changed(1); }
  function changed(all) { st.dirty = 1; paint(); livePreview(); uiCount(); if (all) { uiLayers(); uiFrames(); } else thumbsSoon(); }
  let thT = 0;
  function thumbsSoon() { clearTimeout(thT); thT = setTimeout(() => { uiLayers(); uiFrames(); }, 250); }

  // ---------- DOM ----------
  let R = null, ed = null, edx = null, pv = null, pvx = null, msg = null, cw = null;
  function build() {
    R = h("div", "stuScr hidden");
    R.id = "stuScr";
    R.innerHTML =
      '<div class="stuTop"><b>EST\xDADIO</b><div class="stuTabs"><button data-t="draw" class="on">DESENHAR</button><button data-t="shop">LOJA DO DIA</button></div><span id="stuMsg"></span>' +
      '<button id="stuHelp" class="stuMini" title="Atalhos">?</button><button id="stuX" class="stuX" aria-label="Fechar">\xD7</button></div>' +
      '<div class="stuBody" id="stuDraw">' +
      '<aside class="stuL"><h4>PONTO DO CORPO</h4><div id="stuSlots" class="stuSlots"></div>' +
      '<h4>CAMADAS <span><button id="stuLAdd" class="stuMini" title="Nova camada">+</button><button id="stuLDup" class="stuMini" title="Duplicar">⧉</button><button id="stuLDel" class="stuMini" title="Apagar camada">\xD7</button></span></h4><div id="stuLayers" class="stuLayers"></div>' +
      '<h4>MEUS ITENS <button id="stuNew" class="stuMini">+ NOVO</button></h4><div id="stuList" class="stuList"></div></aside>' +
      '<main class="stuC"><div class="stuTools" id="stuTools"></div>' +
      '<div class="stuCanvasW" id="stuCW"><div class="stuPad" id="stuPad"><canvas id="stuEd"></canvas></div></div>' +
      '<div class="stuTime" id="stuTime"></div>' +
      '<div class="stuPal" id="stuPal"></div><div class="stuCols" id="stuCols"></div><p class="stuHint" id="stuHint"></p></main>' +
      '<aside class="stuR"><div class="stuPvW"><canvas id="stuPv" width="256" height="256"></canvas></div><div class="stuAnims" id="stuAnims"></div>' +
      '<div class="stuRow"><button id="stuBody" class="stuMini"></button><button id="stuZoom" class="stuMini"></button><button id="stuTurn" class="stuMini">VIRAR</button><button id="stuAll" class="stuMini">59 QUADROS</button></div>' +
      '<div class="stuForm" id="stuForm"></div></aside></div>' +
      '<div class="stuBody stuShop hidden" id="stuShop"></div>' +
      '<input type="file" id="stuFile" accept="image/png,image/*" hidden>';
    document.body.append(R);
    ed = $("stuEd"); edx = ed.getContext("2d"); pv = $("stuPv"); pvx = pv.getContext("2d"); msg = $("stuMsg"); cw = $("stuCW");
    $("stuX").onclick = close;
    $("stuHelp").onclick = help;
    R.querySelectorAll(".stuTabs button").forEach((b) => b.onclick = () => tab(b.dataset.t));
    $("stuNew").onclick = () => { if (!st.dirty || confirmLose()) fresh(st.slot); };
    $("stuLAdd").onclick = () => { push(); st.layers.splice(st.L + 1, 0, newLayer("Camada " + (st.layers.length + 1), st.nF)); st.L++; changed(1); };
    $("stuLDup").onclick = () => { push(); const L = st.layers[st.L]; st.layers.splice(st.L + 1, 0, { name: (L.name + " c\xF3pia").slice(0, 24), vis: L.vis, op: L.op, cels: L.cels.slice() }); st.L++; changed(1); };
    $("stuLDel").onclick = () => { if (st.layers.length < 2) return say("A pe\xE7a precisa de pelo menos uma camada.", 1); push(); st.layers.splice(st.L, 1); st.L = clamp(st.L - 1, 0, st.layers.length - 1); changed(1); };
    $("stuBody").onclick = () => { st.body = st.body ? 0 : 1; st.ghostRows = null; uiRight(); paint(); };
    $("stuZoom").onclick = () => { st.zoom = st.zoom ? 0 : 1; uiRight(); };
    $("stuTurn").onclick = () => { st.face = -st.face; };
    $("stuAll").onclick = sheet;
    $("stuFile").onchange = (e) => { const f = e.target.files && e.target.files[0]; e.target.value = ""; if (f) importImage(f, false); };
    // desenho com mouse, dedo ou caneta
    let down = 0;
    ed.addEventListener("pointerdown", (e) => { if (e.button === 1) return; e.preventDefault(); ed.setPointerCapture(e.pointerId); down = 1; begin(e); });
    ed.addEventListener("pointermove", (e) => { if (down) move(e); else hover(e); });
    const up = (e) => { if (down) { down = 0; end(e); } };
    ed.addEventListener("pointerup", up);
    ed.addEventListener("pointercancel", up);
    ed.addEventListener("pointerleave", () => { st.hov = null; if (!down) paint(); });
    ed.addEventListener("contextmenu", (e) => e.preventDefault());
    // zoom com a roda (Ctrl ou não) em cima do desenho; arrastar com o botão do meio move a vista
    cw.addEventListener("wheel", (e) => { if (!st.on) return; e.preventDefault(); zoomAt(e.deltaY < 0 ? 1 : -1, e.clientX, e.clientY); }, { passive: false });
    let pan = null;
    cw.addEventListener("pointerdown", (e) => { if (e.button === 1 || (e.button === 0 && st.space)) { e.preventDefault(); pan = [e.clientX, e.clientY, cw.scrollLeft, cw.scrollTop]; } });
    window.addEventListener("pointermove", (e) => { if (pan) { cw.scrollLeft = pan[2] - (e.clientX - pan[0]); cw.scrollTop = pan[3] - (e.clientY - pan[1]); } });
    window.addEventListener("pointerup", () => { pan = null; });
    // pinça com dois dedos no celular
    let pinch = null;
    cw.addEventListener("touchstart", (e) => { if (e.touches.length === 2) pinch = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); }, { passive: true });
    cw.addEventListener("touchmove", (e) => { if (pinch && e.touches.length === 2) { const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); if (Math.abs(d - pinch) > 30) { zoomAt(d > pinch ? 1 : -1, (e.touches[0].clientX + e.touches[1].clientX) / 2, (e.touches[0].clientY + e.touches[1].clientY) / 2); pinch = d; } } }, { passive: true });
    cw.addEventListener("touchend", () => { pinch = null; });
    window.addEventListener("resize", () => { if (st.on && st.tab === "draw") { fit(); paint(); } });
    document.addEventListener("keydown", keys, true);
    document.addEventListener("keyup", (e) => { if (e.code === "Space") st.space = 0; }, true);
    document.addEventListener("paste", (e) => {
      if (!st.on || st.tab !== "draw" || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
      const f = [...(e.clipboardData && e.clipboardData.items || [])].find((i) => i.type.indexOf("image") === 0);
      if (f) { e.preventDefault(); importImage(f.getAsFile(), true); }
    });
  }
  const confirmLose = () => window.confirm("Descartar o que n\xE3o foi salvo?");
  function say(t, bad) { if (msg) { msg.textContent = t || ""; msg.className = bad ? "bad" : ""; } }
  function tab(t) {
    st.tab = t;
    R.querySelectorAll(".stuTabs button").forEach((b) => b.classList.toggle("on", b.dataset.t === t));
    $("stuDraw").classList.toggle("hidden", t !== "draw");
    $("stuShop").classList.toggle("hidden", t !== "shop");
    if (t === "shop") SHOP.open(); else { fit(); paint(); }
  }

  // ---------- atalhos ----------
  const TOOLKEY = { b: "pen", e: "erase", g: "fill", i: "pick", m: "select", d: "grad", l: "light", s: "dark" };
  function keys(e) {
    if (!st.on || st.tab !== "draw" || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) { if (st.on && e.key === "Escape" && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) close(); return; }
    const k = e.key.toLowerCase(), C = e.ctrlKey || e.metaKey;
    if (e.code === "Space") { st.space = 1; e.preventDefault(); return; }
    if (C && k === "z") { e.preventDefault(); e.shiftKey ? doRedo() : doUndo(); return; }
    if (C && k === "y") { e.preventDefault(); doRedo(); return; }
    if (C && k === "c") { e.preventDefault(); copy(false); return; }
    if (C && k === "x") { e.preventDefault(); copy(true); return; }
    if (C && k === "v") { e.preventDefault(); paste(); return; }
    if (C && k === "a") { e.preventDefault(); commitFloat(); st.sel = { x: 0, y: 0, w: DIM().w, h: DIM().h }; st.tool = "select"; uiTools(); paint(); return; }
    if (C && k === "d") { e.preventDefault(); commitFloat(); st.sel = null; paint(); return; }
    if (C && k === "s") { e.preventDefault(); save(curStatus()); return; }
    if (C) return;
    if (TOOLKEY[k]) { commitFloat(); st.tool = TOOLKEY[k]; uiTools(); paint(); return; }
    if (e.key === "Escape") { if (st.float) { st.float = null; paint(); return; } if (st.sel) { st.sel = null; paint(); return; } close(); return; }
    if (e.key === "Enter") { commitFloat(); return; }
    if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); if (st.float) { st.float = null; paint(); } else clearSel(); return; }
    if (k === "[" || k === "]") { st.size = clamp(st.size + (k === "]" ? 1 : -1), 1, 4); uiTools(); return; }
    if (k === "+" || k === "=") { zoomAt(1); return; }
    if (k === "-") { zoomAt(-1); return; }
    if (k === "0") { fit(true); paint(); return; }
    if (k === "x") { const c = st.role, f = FAM_OF[c]; if (f) { st.role = c === "h" ? "d" : c === "d" ? "h" : f[0][1] || c; uiPal(); } return; }
    if (k === "," || k === ".") { goFrame(st.F + (k === "." ? 1 : -1)); return; }
    const mv = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (mv) { e.preventDefault(); if (st.float) { st.float.x += mv[0]; st.float.y += mv[1]; paint(); livePreview(); } else if (e.shiftKey || st.sel) shift(mv[0], mv[1]); }
    const n = "123456789".indexOf(k);
    if (n >= 0 && ROLES[n]) { st.role = ROLES[n]; uiPal(); }
  }
  function help() {
    const ov = h("div", "stuSheet stuHelp");
    ov.innerHTML = "<p>ATALHOS (toque para fechar)</p><table>" + [
      ["B / E / G / I", "l\xE1pis, borracha, balde, conta-gotas"], ["M", "selecionar (arraste dentro para mover)"], ["D", "degrad\xEA (arraste da sombra para a luz)"],
      ["L / S", "pincel de luz / de sombra (s\xF3 muda a cor que j\xE1 existe)"], ["[ ]", "tamanho do pincel"], ["1–9", "papel de cor"], ["X", "troca base ↔ detalhe"],
      ["Ctrl+Z / Ctrl+Y", "desfazer / refazer"], ["Ctrl+C / X / V", "copiar / recortar / colar (tamb\xE9m cola imagem do computador)"], ["Ctrl+A / Ctrl+D", "selecionar tudo / tirar sele\xE7\xE3o"],
      ["Enter / Esc", "fixar o que colou / cancelar"], ["Delete", "apagar a sele\xE7\xE3o"], ["Setas", "mover a sele\xE7\xE3o (Shift: a camada toda)"],
      ["Roda / + / − / 0", "zoom (0 = caber na tela); espa\xE7o + arrastar move a vista"], [", .", "quadro anterior / pr\xF3ximo"], ["Ctrl+S", "salvar"], ["Bot\xE3o direito", "apaga"]
    ].map(([a, b]) => "<tr><td><kbd>" + a + "</kbd></td><td>" + b + "</td></tr>").join("") + "</table>";
    ov.onclick = () => ov.remove();
    R.append(ov);
  }

  // ---------- grade, zoom ----------
  function cellAt(e) {
    const r = ed.getBoundingClientRect(), D = DIM(), z = r.width / D.w;
    return [Math.floor((e.clientX - r.left) / z), Math.floor((e.clientY - r.top) / z)];
  }
  const inside = (x, y) => x >= 0 && y >= 0 && x < DIM().w && y < DIM().h;
  const inSel = (x, y) => !st.sel || (x >= st.sel.x && y >= st.sel.y && x < st.sel.x + st.sel.w && y < st.sel.y + st.sel.h);
  function fit(force) {
    const D = DIM(), r = cw.getBoundingClientRect();
    const zf = Math.max(2, Math.floor(Math.min((r.width - 16) / D.w, (r.height - 16) / D.h)));
    if (force || !st.z) st.z = zf;
    st.zfit = zf;
    size();
  }
  function size() { const D = DIM(); ed.width = D.w * st.z; ed.height = D.h * st.z; ed.style.width = ed.width + "px"; ed.style.height = ed.height + "px"; const zl = $("stuZl"); if (zl) zl.textContent = Math.round(st.z / st.zfit * 100) + "%"; }
  function zoomAt(dir, cx, cy) {
    const old = st.z, steps = [2, 3, 4, 6, 8, 10, 12, 16, 20, 24, 32, 40, 48, 64];
    let i = steps.findIndex((s) => s >= old);
    if (i < 0) i = steps.length - 1;
    const nz = dir > 0 ? steps[Math.min(steps.length - 1, steps[i] === old ? i + 1 : i)] : steps[Math.max(0, i - 1)];
    if (nz === old) return;
    const r = ed.getBoundingClientRect(), px = cx == null ? r.left + r.width / 2 : cx, py = cy == null ? r.top + r.height / 2 : cy;
    const fx = (px - r.left) / r.width, fy = (py - r.top) / r.height;
    st.z = nz; size(); paint();
    const r2 = ed.getBoundingClientRect();
    cw.scrollLeft += (r2.left + fx * r2.width) - px;
    cw.scrollTop += (r2.top + fy * r2.height) - py;
  }

  // ---------- ferramentas ----------
  let drag = null;
  function brush(x, y, fn) { const s = st.size, o = Math.floor((s - 1) / 2); for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) { const X = x - o + i, Y = y - o + j; if (inside(X, Y) && inSel(X, Y)) fn(X, Y); } }
  function put(rows, x, y, ch) { const r = rows[y]; if (r[x] !== ch) rows[y] = r.slice(0, x) + ch + r.slice(x + 1); }
  const lineCells = (x0, y0, x1, y1, fn) => { const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let err = dx + dy; for (;;) { fn(x0, y0); if (x0 === x1 && y0 === y1) break; const e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; } } };
  const stepRole = (c, dir) => { const f = FAM_OF[c]; if (!f) return c; const [fam, i] = f; return fam[clamp(i + dir, 0, fam.length - 1)]; };
  function begin(e) {
    const p = cellAt(e), tool = e.button === 2 ? "erase" : st.tool;
    if (st.play) togglePlay();
    if (!st.layers[st.L].vis && tool !== "select" && tool !== "pick") { say("A camada est\xE1 escondida: ligue o olho para desenhar nela.", 1); return; }
    drag = { tool, p0: p, last: null, seen: {}, rows: null };
    if (tool === "pick") { pickAt(p); return; }
    if (tool === "select") {
      if (st.float && hitFloat(p)) { drag.mv = [p[0] - st.float.x, p[1] - st.float.y]; return; }
      if (st.sel && inSel(p[0], p[1]) && !st.float) { lift(); drag.mv = [p[0] - st.float.x, p[1] - st.float.y]; return; }
      commitFloat();
      drag.sel = 1; st.sel = null; return;
    }
    commitFloat();
    if (tool === "fill") { if (inside(p[0], p[1]) && inSel(p[0], p[1])) { push(); fill(p[0], p[1], st.role); changed(); } drag = null; return; }
    if (tool === "grad") { drag.grad = 1; return; }
    push();
    drag.rows = cel().slice();
    move(e);
  }
  function move(e) {
    if (!drag) return;
    const p = cellAt(e);
    if (drag.mv) { st.float.x = p[0] - drag.mv[0]; st.float.y = p[1] - drag.mv[1]; paint(); return; }
    if (drag.sel || drag.grad) { drag.p1 = p; paint(); return; }
    if (!drag.rows) return;
    const R2 = drag.rows, t = drag.tool;
    const paintCell = (x, y) => brush(x, y, (X, Y) => {
      if (t === "pen") put(R2, X, Y, st.role);
      else if (t === "erase") put(R2, X, Y, ".");
      else if ((t === "light" || t === "dark") && !drag.seen[X + "," + Y]) { drag.seen[X + "," + Y] = 1; const c = R2[Y][X]; if (c !== ".") put(R2, X, Y, stepRole(c, t === "light" ? 1 : -1)); }
    });
    if (drag.last) lineCells(drag.last[0], drag.last[1], p[0], p[1], paintCell); else paintCell(p[0], p[1]);
    drag.last = p;
    setCel(R2.slice());
    paint();
    livePreview();
  }
  function end() {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (d.sel && d.p1) {
      const x0 = clamp(Math.min(d.p0[0], d.p1[0]), 0, DIM().w - 1), y0 = clamp(Math.min(d.p0[1], d.p1[1]), 0, DIM().h - 1);
      const x1 = clamp(Math.max(d.p0[0], d.p1[0]), 0, DIM().w - 1), y1 = clamp(Math.max(d.p0[1], d.p1[1]), 0, DIM().h - 1);
      st.sel = { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
      paint(); return;
    }
    if (d.grad && d.p1) { push(); gradient(d.p0, d.p1); changed(); return; }
    if (d.mv) { paint(); livePreview(); return; }
    if (d.rows) changed();
  }
  function hover(e) { const p = cellAt(e), k = p.join(); if (k !== (st.hov && st.hov.join())) { st.hov = inside(p[0], p[1]) ? p : null; paint(); } }
  function pickAt(p) {
    if (!inside(p[0], p[1])) return;
    for (let li = st.layers.length - 1; li >= 0; li--) { const L = st.layers[li]; if (!L.vis) continue; const c = L.cels[st.F][p[1]][p[0]]; if (c !== ".") { st.role = c; st.tool = "pen"; uiPal(); uiTools(); return; } }
  }
  function fill(x, y, ch) {
    const D = DIM(), rows = cel(), from = rows[y][x];
    if (from === ch) return;
    const g = rows.map((r) => r.split("")), q = [[x, y]];
    while (q.length) { const [a, b] = q.pop(); if (a < 0 || b < 0 || a >= D.w || b >= D.h || g[b][a] !== from || !inSel(a, b)) continue; g[b][a] = ch; q.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]); }
    setCel(g.map((r) => r.join("")));
  }
  // degradê: recolore o que já está pintado (na seleção, ou na camada toda) ao longo da linha arrastada,
  // da cor mais escura da família até a mais clara, com pontilhado nas emendas (pixel art de verdade)
  const BAYER = [[0, 2], [3, 1]];
  function gradient(a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1, rows = cel().slice(), D = DIM();
    for (let y = 0; y < D.h; y++) for (let x = 0; x < D.w; x++) {
      const c = rows[y][x];
      if (c === "." || !inSel(x, y)) continue;
      const f = FAM_OF[c];
      if (!f || f[0].length < 2) continue;
      const fam = f[0], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / L2, 0, 1) * (fam.length - 1);
      let i = Math.floor(t);
      if (st.dither) { if (t - i > (BAYER[y % 2][x % 2] + 0.5) / 4) i++; } else i = Math.round(t);
      put(rows, x, y, fam[clamp(i, 0, fam.length - 1)]);
    }
    setCel(rows);
  }
  function shift(dx, dy) {
    push();
    const D = DIM(), src = cel(), g = src.map((r) => r.split(""));
    if (st.sel) { for (let y = 0; y < D.h; y++) for (let x = 0; x < D.w; x++) if (inSel(x, y)) g[y][x] = "."; }
    else for (let y = 0; y < D.h; y++) g[y].fill(".");
    src.forEach((r, y) => { for (let x = 0; x < D.w; x++) { const X = x + dx, Y = y + dy; if (r[x] !== "." && inSel(x, y) && inside(X, Y)) g[Y][X] = r[x]; } });
    setCel(g.map((r) => r.join("")));
    if (st.sel) { st.sel.x += dx; st.sel.y += dy; }
    changed();
  }
  // seleção, copiar e colar
  function region(rows, s) { return rows.slice(s.y, s.y + s.h).map((r) => r.slice(s.x, s.x + s.w)); }
  function copy(cut) {
    const s = st.float ? null : st.sel || { x: 0, y: 0, w: DIM().w, h: DIM().h };
    if (st.float) { st.clip = { w: st.float.w, h: st.float.h, rows: st.float.rows.slice() }; if (cut) st.float = null; paint(); say("Copiado."); return; }
    st.clip = { w: s.w, h: s.h, rows: region(cel(), s) };
    if (cut) { push(); clearSel(true); }
    say(cut ? "Recortado." : "Copiado " + s.w + " \xD7 " + s.h + ".");
  }
  function paste() {
    if (!st.clip) return say("Nada copiado ainda.", 1);
    commitFloat();
    const s = st.sel;
    st.float = { x: s ? s.x : 0, y: s ? s.y : 0, w: st.clip.w, h: st.clip.h, rows: st.clip.rows.slice() };
    st.tool = "select"; uiTools(); paint();
    say("Colado: arraste para mover, Enter para fixar, Esc cancela.");
  }
  const hitFloat = (p) => st.float && p[0] >= st.float.x && p[1] >= st.float.y && p[0] < st.float.x + st.float.w && p[1] < st.float.y + st.float.h;
  function lift() {
    push();
    const s = st.sel, rows = cel().map((r) => r.split(""));
    st.float = { x: s.x, y: s.y, w: s.w, h: s.h, rows: region(cel(), s), lifted: 1 };
    for (let y = s.y; y < s.y + s.h; y++) for (let x = s.x; x < s.x + s.w; x++) rows[y][x] = ".";
    setCel(rows.map((r) => r.join("")));
  }
  function commitFloat() {
    const f = st.float;
    if (!f) return false;
    if (!f.lifted) push();
    const rows = cel().map((r) => r.split(""));
    f.rows.forEach((r, j) => { for (let i = 0; i < f.w; i++) { const X = f.x + i, Y = f.y + j; if (r[i] !== "." && inside(X, Y)) rows[Y][X] = r[i]; } });
    setCel(rows.map((r) => r.join("")));
    st.sel = { x: clamp(f.x, 0, DIM().w - 1), y: clamp(f.y, 0, DIM().h - 1), w: f.w, h: f.h };
    st.float = null;
    changed();
    return true;
  }
  function clearSel(noPush) {
    if (!noPush) push();
    const rows = cel().map((r) => r.split(""));
    for (let y = 0; y < DIM().h; y++) for (let x = 0; x < DIM().w; x++) if (inSel(x, y)) rows[y][x] = ".";
    setCel(rows.map((r) => r.join("")));
    changed();
  }

  // ---------- desenho do editor ----------
  function paint() {
    if (!ed || !st.on || st.tab !== "draw") return;
    const D = DIM(), z = st.z || 8, P = palOf(st.c), x = edx;
    x.imageSmoothingEnabled = false;
    x.globalAlpha = 1;
    for (let y = 0; y < D.h; y++) for (let i = 0; i < D.w; i++) { x.fillStyle = (i + y) % 2 ? "#1d1a24" : "#25212e"; x.fillRect(i * z, y * z, z, z); }
    if (st.under) { const im = gab(st.slot, st.body); if (im.complete && im.naturalWidth) { x.globalAlpha = 0.42; x.drawImage(im, 0, 0, D.w * z, D.h * z); x.globalAlpha = 1; } }
    if (st.ghost) {
      const g = ghostRows();
      if (g) { x.globalAlpha = 0.3; g.forEach((r, y) => { for (let i = 0; i < D.w; i++) { const c = r[i]; if (c) { x.fillStyle = c; x.fillRect(i * z, y * z, z, z); } } }); x.globalAlpha = 1; }
    }
    // casca de cebola: o quadro anterior bem clarinho
    if (st.onion && st.nF > 1) {
      const pf = flat((st.F + st.nF - 1) % st.nF);
      x.globalAlpha = 0.22; x.fillStyle = "#ff5ab0";
      pf.forEach((r, y) => { for (let i = 0; i < D.w; i++) if (r[i] !== ".") x.fillRect(i * z, y * z, z, z); });
      x.globalAlpha = 1;
    }
    st.layers.forEach((L, li) => {
      if (!L.vis) return;
      x.globalAlpha = L.op;
      L.cels[st.F].forEach((r, y) => { for (let i = 0; i < D.w; i++) { const ch = r[i]; if (ch !== ".") { x.fillStyle = P[ch]; x.fillRect(i * z, y * z, z, z); } } });
      if (st.float && li === st.L) st.float.rows.forEach((r, j) => { for (let i = 0; i < st.float.w; i++) { const ch = r[i]; if (ch !== ".") { x.fillStyle = P[ch]; x.fillRect((st.float.x + i) * z, (st.float.y + j) * z, z, z); } } });
    });
    x.globalAlpha = 1;
    if (st.grid && z >= 6) {
      x.fillStyle = "rgba(255,255,255,.07)";
      for (let i = 1; i < D.w; i++) x.fillRect(i * z, 0, 1, D.h * z);
      for (let y = 1; y < D.h; y++) x.fillRect(0, y * z, D.w * z, 1);
      x.fillStyle = "rgba(255,255,255,.16)";
      for (let i = 4; i < D.w; i += 4) x.fillRect(i * z, 0, 1, D.h * z);
      for (let y = 4; y < D.h; y += 4) x.fillRect(0, y * z, D.w * z, 1);
    }
    if (D.pin) { const [a, b] = D.pin; x.strokeStyle = "#ffd84a"; x.lineWidth = 2; x.strokeRect(a * z + 1, b * z + 1, z - 2, z - 2); }
    const ants = (s, col) => { x.save(); x.setLineDash([4, 3]); x.lineDashOffset = -(performance.now() / 60 | 0) % 7; x.strokeStyle = col; x.lineWidth = 1.5; x.strokeRect(s.x * z + 0.75, s.y * z + 0.75, s.w * z - 1.5, s.h * z - 1.5); x.restore(); };
    if (drag && drag.sel && drag.p1) { const a = drag.p0, b = drag.p1; ants({ x: Math.min(a[0], b[0]), y: Math.min(a[1], b[1]), w: Math.abs(a[0] - b[0]) + 1, h: Math.abs(a[1] - b[1]) + 1 }, "#fff"); }
    else if (st.float) ants(st.float, "#8be04e");
    else if (st.sel) ants(st.sel, "#fff");
    if (drag && drag.grad && drag.p1) { x.strokeStyle = "#ffd84a"; x.lineWidth = 2; x.beginPath(); x.moveTo((drag.p0[0] + 0.5) * z, (drag.p0[1] + 0.5) * z); x.lineTo((drag.p1[0] + 0.5) * z, (drag.p1[1] + 0.5) * z); x.stroke(); x.fillStyle = "#16285e"; x.fillRect(drag.p0[0] * z + z / 4, drag.p0[1] * z + z / 4, z / 2, z / 2); x.fillStyle = "#fff2b0"; x.fillRect(drag.p1[0] * z + z / 4, drag.p1[1] * z + z / 4, z / 2, z / 2); }
    if (st.hov && !drag) { const s = /pen|erase|light|dark/.test(st.tool) ? st.size : 1, o = Math.floor((s - 1) / 2); x.strokeStyle = "rgba(255,255,255,.85)"; x.lineWidth = 1; x.strokeRect((st.hov[0] - o) * z + 0.5, (st.hov[1] - o) * z + 0.5, s * z - 1, s * z - 1); }
  }
  setInterval(() => { if (st.on && (st.sel || st.float)) paint(); }, 220);

  // ---------- fantasma: outra peça do mesmo ponto, clarinha por baixo ----------
  function ghostList() {
    const out = [], D = DIM(), rs = st.slot;
    for (const k in ITEMS) {
      const it = ITEMS[k];
      if (k === DRAFT || k === st.cur) continue;
      let r;
      try { r = LOOK.RSLOT(it); } catch (e) { continue; }
      if (r !== rs) continue;
      if (it.px || D.map) out.push([k, it.name + (it.studio ? " ★" : "")]);
    }
    out.sort((a, b) => a[1].localeCompare(b[1]));
    return out;
  }
  function ghostRows() {
    if (st.ghostRows && st.ghostRows.k === st.ghost + st.body + st.slot) return st.ghostRows.g;
    const it = ITEMS[st.ghost], D = DIM();
    let g = null;
    if (it && it.px) { const P = palOf([it.c[0], it.c[1], it.c[2], it.d || it.c[2]]); g = it.px.rows.map((r) => [...r].map((c) => c !== "." ? P[c] : null)); }
    else if (it && D.map) {
      // tira a diferença do personagem com e sem a peça no quadro parado e leva para o molde
      try {
        const c = mkCanvas(RIG_F, RIG_F), L = lookFor(), E = Object.assign({}, eqBase());
        E[st.slot] = null;
        c[1].clearRect(0, 0, RIG_F, RIG_F); rigDrawFrame(c[1], RIG_AX, RIG_F, L, E, "Idle", 0, 1, { aura: false, arms: false });
        const a = c[1].getImageData(0, 0, RIG_F, RIG_F).data;
        E[st.slot] = st.ghost;
        c[1].clearRect(0, 0, RIG_F, RIG_F); rigDrawFrame(c[1], RIG_AX, RIG_F, L, E, "Idle", 0, 1, { aura: false, arms: false });
        const b = c[1].getImageData(0, 0, RIG_F, RIG_F).data;
        g = [];
        for (let y = 0; y < D.h; y++) { const row = []; for (let x = 0; x < D.w; x++) { const X = D.map[0] + x, Y = D.map[1] + y, i = (Y * RIG_F + X) * 4; row.push(X < RIG_F && Y < RIG_F && b[i + 3] && (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2] || a[i + 3] !== b[i + 3]) ? toHex(b[i], b[i + 1], b[i + 2]) : null); } g.push(row); }
      } catch (e) { console.warn("fantasma", e); }
    }
    st.ghostRows = { k: st.ghost + st.body + st.slot, g };
    return g;
  }

  // ---------- painéis ----------
  const SVG = {
    pen: '<svg viewBox="0 0 8 8"><path fill="currentColor" d="M5 1h1v1h1v1H6v1H5v1H4v1H3v1H1V5h1V4h1V3h1V2h1z"/></svg>',
    erase: '<svg viewBox="0 0 8 8"><path fill="currentColor" d="M4 1h2v1h1v2H6v1H5v1H4v1H1V5h1V4h1V3h1z"/></svg>',
    fill: '<svg viewBox="0 0 8 8"><path fill="currentColor" d="M3 1h1v1h1v1h1v1h1v1H6v1H5v1H4V6H3V5H2V4h1zM7 6h1v2H7z"/></svg>',
    pick: '<svg viewBox="0 0 8 8"><path fill="currentColor" d="M5 0h2v1h1v2H7v1H6V3H5v1H4v1H3v1H2v1H0V6h1V5h1V4h1V3h1V2h1z"/></svg>',
    select: '<svg viewBox="0 0 8 8"><path fill="currentColor" d="M0 0h2v1H1v1H0zm3 0h2v1H3zm3 0h2v2H7V1H6zM0 3h1v2H0zm7 0h1v2H7zM0 6h1v1h1v1H0zm7 0h1v2H6V7h1zM3 7h2v1H3z"/></svg>',
    grad: '<svg viewBox="0 0 8 8"><path fill="currentColor" d="M0 0h2v8H0zm3 0h1v1H3zm0 2h1v1H3zm0 2h1v1H3zm0 2h1v1H3zm2-5h1v1H5zm0 4h1v1H5zm2-4h1v1H7zm0 2h1v1H7zm0 2h1v1H7z"/></svg>',
    light: '<svg viewBox="0 0 8 8"><path fill="currentColor" d="M3 0h2v1H3zM1 1h1v1H1zm5 0h1v1H6zM2 2h4v4H2zM0 3h1v2H0zm7 0h1v2H7zM1 6h1v1H1zm5 0h1v1H6zM3 7h2v1H3z"/></svg>',
    dark: '<svg viewBox="0 0 8 8"><path fill="currentColor" d="M3 0h3v1h1v1H5v1H4v2h1v1h2v1H6v1H3V7H2V6H1V2h1V1h1z"/></svg>'
  };
  const TOOLS = [["pen", "L\xC1PIS", "B"], ["erase", "BORRACHA", "E"], ["fill", "BALDE", "G"], ["pick", "CONTA-GOTAS", "I"], ["select", "SELECIONAR", "M"], ["grad", "DEGRAD\xCA", "D"], ["light", "LUZ", "L"], ["dark", "SOMBRA", "S"]];
  function uiTools() {
    const T = $("stuTools");
    T.innerHTML = "";
    TOOLS.forEach(([k, nm, key]) => {
      const b = h("button", "stuTool" + (st.tool === k ? " on" : ""));
      b.title = nm + " (" + key + ")";
      b.innerHTML = SVG[k] + "<span>" + nm + "</span>";
      b.onclick = () => { commitFloat(); st.tool = k; uiTools(); paint(); };
      T.append(b);
    });
    const sep = () => T.append(h("i", "stuSep"));
    const act = (nm, fn, on, title) => { const b = h("button", "stuTool" + (on ? " on" : ""), nm); b.onclick = fn; if (title) b.title = title; T.append(b); return b; };
    if (/pen|erase|light|dark/.test(st.tool)) { sep(); [1, 2, 3].forEach((s) => act(s + "px", () => { st.size = s; uiTools(); }, st.size === s, "Tamanho do pincel ([ ])")); }
    if (st.tool === "grad") { sep(); act("PONTILHADO", () => { st.dither = st.dither ? 0 : 1; uiTools(); }, st.dither, "Pontilhado nas emendas do degrad\xEA"); }
    if (st.tool === "select") { sep(); act("COPIAR", () => copy(false), 0, "Ctrl+C"); act("RECORTAR", () => copy(true), 0, "Ctrl+X"); act("COLAR", paste, 0, "Ctrl+V"); act("ESPELHAR", flipSel, 0, "Espelhar na horizontal"); }
    sep();
    act("↶", doUndo, 0, "Desfazer (Ctrl+Z)"); act("↷", doRedo, 0, "Refazer (Ctrl+Y)");
    sep();
    act("−", () => zoomAt(-1), 0, "Zoom (−)");
    const zl = h("span", "stuZl"); zl.id = "stuZl"; T.append(zl);
    act("+", () => zoomAt(1), 0, "Zoom (+)"); act("CABER", () => { fit(true); paint(); }, 0, "Caber na tela (0)");
    sep();
    act("GRADE", () => { st.grid = st.grid ? 0 : 1; uiTools(); paint(); }, st.grid);
    act("GABARITO", () => { st.under = st.under ? 0 : 1; uiTools(); paint(); }, st.under);
    const gs = h("select", "stuGhost");
    gs.title = "Fantasma: outra pe\xE7a deste ponto, clarinha por baixo";
    [["", "FANTASMA: nenhum"]].concat(ghostList()).forEach(([v, t]) => { const o = h("option", null, t); o.value = v; gs.append(o); });
    gs.value = st.ghost;
    gs.onchange = () => { st.ghost = gs.value; st.ghostRows = null; paint(); };
    T.append(gs);
    sep();
    act("LIMPAR", () => { push(); setCel(blank(DIM().w, DIM().h)); changed(); }, 0, "Limpa a camada neste quadro");
    act("IMPORTAR", () => $("stuFile").click(), 0, "Importar PNG");
    act("EXPORTAR", exportPng, 0, "Exportar PNG 1\xD7 (e a folha de quadros se tiver anima\xE7\xE3o)");
    size();
  }
  function flipSel() {
    if (st.float) { st.float.rows = st.float.rows.map((r) => [...r].reverse().join("")); paint(); livePreview(); return; }
    push();
    const s = st.sel || { x: 0, y: 0, w: DIM().w, h: DIM().h }, rows = cel().map((r) => r.split(""));
    for (let y = s.y; y < s.y + s.h; y++) { const seg = rows[y].slice(s.x, s.x + s.w).reverse(); for (let i = 0; i < s.w; i++) rows[y][s.x + i] = seg[i]; }
    setCel(rows.map((r) => r.join("")));
    changed();
  }
  function uiPal() {
    const Pd = $("stuPal"), P = palOf(st.c);
    Pd.innerHTML = "";
    [...ROLES].forEach((ch, i) => {
      const b = h("button", "stuSw" + (st.role === ch ? " on" : ""));
      b.title = ROLE_NM[ch] + (i < 9 ? " (" + (i + 1) + ")" : "");
      b.innerHTML = '<i style="background:' + P[ch] + '"></i><span>' + ROLE_NM[ch] + "</span>";
      b.onclick = () => { st.role = ch; if (!/pen|fill/.test(st.tool)) st.tool = "pen"; uiPal(); uiTools(); };
      Pd.append(b);
    });
    const C = $("stuCols");
    C.innerHTML = "";
    [["BASE", 0], ["SOMBRA", 1], ["REALCE", 2], ["DETALHE", 3]].forEach(([nm, i]) => {
      const b = h("button", "stuCol");
      b.innerHTML = '<i style="background:' + st.c[i] + '"></i><span>' + nm + "</span>";
      b.onclick = () => wheel(i, b);
      C.append(b);
    });
    const a = h("label", "stuChk"), cb = h("input");
    cb.type = "checkbox"; cb.checked = !!st.autoSh;
    cb.onchange = () => { st.autoSh = cb.checked; };
    a.append(cb, h("span", null, "sombra e realce autom\xE1ticos"));
    C.append(a);
    const g = h("button", "stuMini stuGen", "GERAR PALETA");
    g.onclick = palettes;
    C.append(g);
  }
  // roda de cores: anel do matiz + quadrado de saturação/brilho + hexadecimal
  function wheel(i, anchor) {
    document.querySelectorAll(".stuWheel").forEach((e) => e.shut ? e.shut() : e.remove());
    const box = h("div", "stuWheel"), cv = h("canvas"), S = 184, x = cv.getContext("2d");
    cv.width = cv.height = S;
    let [hh, s, v] = rgb2hsv(st.c[i]);
    const hex = h("input"); hex.maxLength = 7; hex.spellcheck = false;
    const prev = h("div", "stuWPrev");
    const R1 = S / 2 - 2, R0 = R1 - 18, Q = Math.floor(R0 * 1.25), q0 = (S - Q) / 2;
    function draw() {
      x.clearRect(0, 0, S, S);
      for (let a = 0; a < 360; a += 1) { x.beginPath(); x.strokeStyle = hsv2hex(a, 1, 1); x.lineWidth = 19; x.arc(S / 2, S / 2, (R0 + R1) / 2, (a - 90.6) * Math.PI / 180, (a - 89) * Math.PI / 180); x.stroke(); }
      x.fillStyle = hsv2hex(hh, 1, 1); x.fillRect(q0, q0, Q, Q);
      let gr = x.createLinearGradient(q0, 0, q0 + Q, 0); gr.addColorStop(0, "#fff"); gr.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = gr; x.fillRect(q0, q0, Q, Q);
      gr = x.createLinearGradient(0, q0, 0, q0 + Q); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "#000"); x.fillStyle = gr; x.fillRect(q0, q0, Q, Q);
      const ang = (hh - 90) * Math.PI / 180, rr = (R0 + R1) / 2;
      x.strokeStyle = "#fff"; x.lineWidth = 2; x.strokeRect(S / 2 + Math.cos(ang) * rr - 4, S / 2 + Math.sin(ang) * rr - 4, 8, 8);
      x.strokeStyle = v > 0.5 ? "#000" : "#fff"; x.strokeRect(q0 + s * Q - 4, q0 + (1 - v) * Q - 4, 8, 8);
      const c = hsv2hex(hh, s, v);
      hex.value = c; prev.style.background = c;
    }
    function set() {
      const c = hsv2hex(hh, s, v);
      st.c[i] = c;
      if (i === 0 && st.autoSh) { st.c[1] = ramp(c, -1); st.c[2] = ramp(c, 1); }
      st.dirty = 1; draw(); uiPalSoft(); paint(); livePreview(); thumbsSoon();
    }
    let mode = 0;
    const at = (e) => { const r = cv.getBoundingClientRect(), px = (e.clientX - r.left) * S / r.width, py = (e.clientY - r.top) * S / r.height, d = Math.hypot(px - S / 2, py - S / 2); return { px, py, d }; };
    const use = (p) => { if (mode === 1) { hh = (Math.atan2(p.py - S / 2, p.px - S / 2) * 180 / Math.PI + 90 + 360) % 360; } else if (mode === 2) { s = clamp((p.px - q0) / Q, 0, 1); v = clamp(1 - (p.py - q0) / Q, 0, 1); } set(); };
    cv.onpointerdown = (e) => { const p = at(e); mode = p.d >= R0 - 2 ? 1 : p.px >= q0 && p.px <= q0 + Q && p.py >= q0 && p.py <= q0 + Q ? 2 : 0; if (mode) { cv.setPointerCapture(e.pointerId); use(p); } };
    cv.onpointermove = (e) => { if (mode) use(at(e)); };
    cv.onpointerup = () => { mode = 0; };
    hex.oninput = () => { if (/^#[0-9a-f]{6}$/i.test(hex.value)) { [hh, s, v] = rgb2hsv(hex.value.toLowerCase()); set(); } };
    const row = h("div", "stuWRow"), ok = h("button", "stuMini", "OK");
    let off = null;
    const shut = () => { if (off) document.removeEventListener("pointerdown", off, true); if (box.isConnected) { box.remove(); uiPalSoft(); } };
    ok.onclick = shut;
    box.shut = shut;
    row.append(prev, hex, ok);
    box.append(h("p", null, ["BASE", "SOMBRA", "REALCE", "DETALHE"][i]), cv, row);
    R.append(box);
    const r = anchor.getBoundingClientRect(), bw = 212;
    box.style.left = clamp(r.left, 6, innerWidth - bw - 6) + "px";
    box.style.top = clamp(r.top - 280, 6, innerHeight - 290) + "px";
    setTimeout(() => { off = (e) => { if (!box.contains(e.target) && !e.target.closest(".stuCol")) shut(); }; if (box.isConnected) document.addEventListener("pointerdown", off, true); }, 0);
    draw();
  }
  function uiPalSoft() { const P = palOf(st.c); document.querySelectorAll("#stuPal .stuSw i").forEach((e, j) => { e.style.background = P[ROLES[j]]; }); document.querySelectorAll("#stuCols .stuCol i").forEach((e, j) => { e.style.background = st.c[j]; }); }
  function palettes() {
    let seed = Date.now() % 233280;
    const ov = h("div", "stuSheet stuPals");
    const draw = () => {
      ov.innerHTML = "";
      ov.append(h("p", null, "GERADOR DE PALETAS \xB7 toque numa para usar"));
      const g = h("div", "stuPalGrid");
      genPalettes(seed).forEach((p) => {
        const b = h("button", "stuPalCard");
        const P = palOf(p.c);
        b.innerHTML = "<div>" + ["H", "h", "l", "D", "d", "w"].map((c) => '<i style="background:' + P[c] + '"></i>').join("") + "</div><span>" + p.nm + "</span>";
        b.onclick = (e) => { e.stopPropagation(); st.c = p.c.slice(); st.dirty = 1; uiPal(); paint(); livePreview(); ov.remove(); say("Paleta " + p.nm.toLowerCase() + " aplicada."); };
        g.append(b);
      });
      const more = h("button", "stuBtn go", "OUTRAS");
      more.onclick = (e) => { e.stopPropagation(); seed = (seed * 7 + 13) % 233280; draw(); };
      const close2 = h("button", "stuBtn", "FECHAR");
      close2.onclick = () => ov.remove();
      const row = h("div", "stuBtns"); row.append(more, close2);
      ov.append(g, row);
    };
    draw();
    R.append(ov);
  }
  function uiSlots() {
    const S = $("stuSlots");
    S.innerHTML = "";
    ORDER.forEach((k) => {
      const D = SL[k], b = h("button", "stuSlot" + (st.slot === k ? " on" : ""));
      b.innerHTML = "<b>" + D.nm + "</b><small>" + D.w + " \xD7 " + D.h + "</small>";
      b.onclick = () => { if (st.slot === k) return; if (st.dirty && anyInk() && !window.confirm("Trocar o ponto come\xE7a uma pe\xE7a nova e descarta o desenho atual. Continuar?")) return; fresh(k); };
      S.append(b);
    });
  }
  const anyInk = () => st.layers.some((L) => L.cels.some((c) => bbox(c)));
  function miniCanvas(rows, P, cv) {
    cv = cv || h("canvas");
    cv.width = rows[0].length; cv.height = rows.length;
    const x = cv.getContext("2d");
    x.clearRect(0, 0, cv.width, cv.height);
    rows.forEach((r, y) => { for (let i = 0; i < r.length; i++) if (r[i] !== ".") { x.fillStyle = P[r[i]]; x.fillRect(i, y, 1, 1); } });
    return cv;
  }
  function uiLayers() {
    const B = $("stuLayers");
    if (!B) return;
    B.innerHTML = "";
    const P = palOf(st.c);
    for (let li = st.layers.length - 1; li >= 0; li--) {
      const L = st.layers[li], row = h("div", "stuLayer" + (li === st.L ? " on" : ""));
      const eye = h("button", "stuEye" + (L.vis ? "" : " off"), L.vis ? "◉" : "○");
      eye.title = L.vis ? "Esconder" : "Mostrar";
      eye.onclick = (e) => { e.stopPropagation(); L.vis = L.vis ? 0 : 1; st.dirty = 1; uiLayers(); paint(); livePreview(); };
      const th = miniCanvas(L.cels[st.F], P);
      const nm = h("span", "stuLName", L.name);
      nm.title = "Dois toques para renomear";
      nm.ondblclick = (e) => { e.stopPropagation(); const t = window.prompt("Nome da camada", L.name); if (t) { L.name = t.slice(0, 24); st.dirty = 1; uiLayers(); } };
      const op = h("input", "stuOp");
      op.type = "range"; op.min = 0; op.max = 100; op.value = Math.round(L.op * 100);
      op.title = "Transpar\xEAncia (s\xF3 no editor: no jogo a pe\xE7a sai inteira)";
      op.onclick = (e) => e.stopPropagation();
      op.oninput = () => { L.op = op.value / 100; paint(); };
      const mv = h("span", "stuLMv");
      const up = h("button", "stuMini", "▲"), dn = h("button", "stuMini", "▼");
      up.title = "Subir"; dn.title = "Descer";
      up.onclick = (e) => { e.stopPropagation(); if (li < st.layers.length - 1) { push(); [st.layers[li], st.layers[li + 1]] = [st.layers[li + 1], st.layers[li]]; st.L = li + 1; changed(1); } };
      dn.onclick = (e) => { e.stopPropagation(); if (li > 0) { push(); [st.layers[li], st.layers[li - 1]] = [st.layers[li - 1], st.layers[li]]; st.L = li - 1; changed(1); } };
      mv.append(up, dn);
      row.append(eye, th, nm, op, mv);
      row.onclick = () => { commitFloat(); st.L = li; uiLayers(); };
      B.append(row);
    }
  }
  // linha do tempo: quadros da peça
  function uiFrames() {
    const T = $("stuTime");
    if (!T) return;
    T.innerHTML = "";
    const P = palOf(st.c);
    T.append(h("b", null, "ANIMA\xC7\xC3O"));
    const strip = h("div", "stuFrames");
    for (let f = 0; f < st.nF; f++) {
      const b = h("button", "stuFrame" + (f === st.F ? " on" : ""));
      b.append(miniCanvas(flat(f), P), h("small", null, String(f + 1)));
      b.onclick = () => goFrame(f);
      strip.append(b);
    }
    T.append(strip);
    const act = (t, fn, title, on) => { const b = h("button", "stuMini" + (on ? " on" : ""), t); b.onclick = fn; if (title) b.title = title; T.append(b); return b; };
    act("+ QUADRO", () => { if (st.nF >= 8) return say(ERR.QUADROS_DEMAIS, 1); commitFloat(); push(); st.layers.forEach((L) => L.cels.splice(st.F + 1, 0, L.cels[st.F].slice())); st.nF++; st.F++; changed(1); }, "Duplica o quadro atual");
    if (st.nF > 1) {
      act("\xD7", () => { push(); st.layers.forEach((L) => L.cels.splice(st.F, 1)); st.nF--; st.F = clamp(st.F - 1, 0, st.nF - 1); changed(1); }, "Apagar este quadro");
      act("◀", () => { if (st.F > 0) { push(); st.layers.forEach((L) => { const c = L.cels; [c[st.F - 1], c[st.F]] = [c[st.F], c[st.F - 1]]; }); st.F--; changed(1); } }, "Mover para tr\xE1s");
      act("▶", () => { if (st.F < st.nF - 1) { push(); st.layers.forEach((L) => { const c = L.cels; [c[st.F + 1], c[st.F]] = [c[st.F], c[st.F + 1]]; }); st.F++; changed(1); } }, "Mover para frente");
      act(st.play ? "■ PARAR" : "▶ TOCAR", togglePlay, "Tocar a anima\xE7\xE3o no editor", st.play);
      act("CEBOLA", () => { st.onion = st.onion ? 0 : 1; uiFrames(); paint(); }, "Mostra o quadro anterior clarinho", st.onion);
      const sp = h("select", "stuSpd");
      [[1, "r\xE1pida"], [2, "normal"], [3, "lenta"], [4, "bem lenta"]].forEach(([v, t]) => { const o = h("option", null, "velocidade " + t); o.value = v; sp.append(o); });
      sp.value = st.fdiv;
      sp.title = "Troca de quadro a cada N passos do personagem";
      sp.onchange = () => { st.fdiv = +sp.value; st.dirty = 1; livePreview(); };
      T.append(sp);
    } else T.append(h("small", "stuTip", "Com 2 quadros ou mais a pe\xE7a anima no jogo (pisca, brilha, troca de cor)."));
  }
  let playT = 0;
  function togglePlay() {
    st.play = st.play ? 0 : 1;
    clearInterval(playT);
    if (st.play) playT = setInterval(() => { st.F = (st.F + 1) % st.nF; paint(); document.querySelectorAll(".stuFrame").forEach((b, i) => b.classList.toggle("on", i === st.F)); }, 110 * st.fdiv);
    uiFrames();
  }
  function goFrame(f) { commitFloat(); st.F = (f + st.nF) % st.nF; uiFrames(); uiLayers(); paint(); }
  function uiList() {
    const L = $("stuList");
    L.innerHTML = "";
    if (!st.list.length) { L.append(h("p", "stuEmpty", st.admin ? "Nada criado ainda." : "")); return; }
    st.list.forEach((o) => {
      const b = h("button", "stuItem" + (st.cur === o.id ? " on" : ""));
      b.append(miniCanvas(o.px.rows, palOf(o.c)));
      const t = h("div");
      t.append(h("b", null, o.name), h("small", "st" + o.status, (SL[o.slot] || {}).nm + " \xB7 " + (o.status === "publicado" ? "\xC0 VENDA" : o.status === "fora" ? "FORA DE VENDA" : "RASCUNHO") + (o.px.frames ? " \xB7 ANIMADO" : "")));
      b.append(t);
      b.onclick = () => { if (st.dirty && st.cur !== o.id && !confirmLose()) return; load(o); };
      L.append(b);
    });
  }
  function uiCount() {
    const rows = flat(st.F), b = bbox(rows), D = DIM(), used = {};
    st.layers.forEach((L) => L.cels.forEach((c) => c.forEach((r) => { for (const ch of r) if (ch !== ".") used[ch] = 1; })));
    $("stuHint").textContent = (b ? "Desenho " + (b.x1 - b.x0 + 1) + " \xD7 " + (b.y1 - b.y0 + 1) + " px \xB7 " + Object.keys(used).length + " de 11 pap\xE9is" : "Molde vazio") +
      " \xB7 " + (D.pin ? "amarelo = \xE2ncora " + D.pin.join(", ") + " \xB7 " : "") + "bot\xE3o direito apaga \xB7 ? mostra os atalhos \xB7 sem contorno (o jogo p\xF5e)";
  }
  function uiRight() {
    $("stuBody").textContent = st.body ? "DUDA" : "MARCUS";
    $("stuZoom").textContent = st.zoom ? "CORPO TODO" : "DE PERTO";
    const A = $("stuAnims");
    A.innerHTML = "";
    ANIMS.forEach(([k, nm]) => { const b = h("button", "stuMini" + (st.anim === k ? " on" : ""), nm); b.onclick = () => { st.anim = k; st.t0 = performance.now(); uiRight(); }; A.append(b); });
    uiForm();
  }
  const curStatus = () => { const o = st.list.find((z) => z.id === st.cur); return o && o.status !== "rascunho" ? o.status : "rascunho"; };
  function uiForm() {
    const F = $("stuForm"), f = st.form, D = DIM();
    F.innerHTML = "";
    const row = (lab, el) => { const l = h("label", "stuF"); l.append(h("span", null, lab), el); F.append(l); return el; };
    const nm = row("NOME", h("input"));
    nm.maxLength = 40; nm.value = f.name; nm.placeholder = "Ex.: Bon\xE9 da firma";
    const idTxt = h("small", "stuId", idOf());
    nm.oninput = () => { f.name = nm.value; st.dirty = 1; idTxt.textContent = idOf(); };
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
    const chk = (lab, key) => { const l = h("label", "stuChk"), cb = h("input"); cb.type = "checkbox"; cb.checked = !!f[key]; cb.onchange = () => { f[key] = cb.checked ? 1 : 0; st.dirty = 1; livePreview(); }; l.append(cb, h("span", null, lab)); F.append(l); };
    if (st.slot === "hat") chk("cabelo aparece por baixo (tiara, aur\xE9ola, faixa)", "keepHair");
    if (st.slot !== "chest" && st.slot !== "legs") chk("contorno preto do jogo", "line");
    const bt = h("div", "stuBtns");
    const btn = (t, cls, fn) => { const b = h("button", "stuBtn " + cls, t); b.onclick = fn; bt.append(b); return b; };
    const o = st.list.find((z) => z.id === st.cur);
    btn("SALVAR RASCUNHO", "", () => save(curStatus()));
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
  function pxOut() {
    const f = st.form, D = DIM(), frames = [];
    for (let i = 0; i < st.nF; i++) frames.push(flat(i));
    const px = { w: D.w, h: D.h, rows: frames[0] };
    if (st.nF > 1) { px.frames = frames; px.fdiv = st.fdiv; }
    if (D.styles) px.style = f.style || D.styles[0][0];
    if (st.slot === "hat" && f.keepHair) px.keepHair = true;
    if (st.slot !== "chest" && st.slot !== "legs" && !f.line) px.line = false;
    return px;
  }
  function draftPx() {
    const px = pxOut();
    if (st.float) { const g = px.rows.map((r) => r.split("")), fl = st.float; fl.rows.forEach((r, j) => { for (let i = 0; i < fl.w; i++) { const X = fl.x + i, Y = fl.y + j; if (r[i] !== "." && inside(X, Y)) g[Y][X] = r[i]; } }); px.rows = g.map((r) => r.join("")); if (px.frames) px.frames[st.F] = px.rows; }
    return px;
  }
  function livePreview() {
    const f = st.form;
    const it = toItem({ id: DRAFT, slot: st.slot, name: f.name || "Rascunho", rar: f.rar, origin: f.origin, price: 0, status: "rascunho", c: st.c, px: draftPx() });
    if (it) try { RIG_ITEMS[DRAFT] = LOOK.rigDef(it); } catch (e) { console.warn(e); }
  }
  /* v29.45: o boneco da prévia não usa o visual do jogador (chapéu, óculos, roupa ficam por cima do desenho);
     só roupa de baixo: regata e bermuda, descalço. */
  const EQ_LIMPO = { chest: "regata", legs: "bermuda", feet: null, belt: null, face: null, hat: null, back: null, front: null };
  function eqBase() { return Object.assign({}, EQ_LIMPO); }
  function eqFor() { const E = eqBase(); E[st.slot] = DRAFT; return E; }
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
    if (st.tab !== "draw" || t - (st.lastDraw || 0) < 50) return;
    st.lastDraw = t;
    const an = RIG_ANIMS[st.anim] || RIG_ANIMS.Idle, ms = an.ms || 120, n = an.n, fr = Math.floor((t - st.t0) / ms) % (n + (n === 1 ? 4 : 2));
    const f = Math.min(n - 1, fr), W = pv.width, H = pv.height;
    pvx.clearRect(0, 0, W, H);
    pvx.fillStyle = "#14111b"; pvx.fillRect(0, 0, W, H);
    const crop = st.zoom ? DIM().crop : [8, 0, 112, 128];
    const s = Math.min(W / crop[2], H / crop[3]), dw = crop[2] * s, dh = crop[3] * s;
    pvx.save();
    if (st.face < 0) { pvx.translate(W, 0); pvx.scale(-1, 1); }
    frameTo(pvx, st.anim, f, (W - dw) / 2, (H - dh) / 2, dw, dh, crop);
    pvx.restore();
  }
  function sheet() {
    const crop = DIM().crop, sc = 2, names = Object.keys(RIG_ANIMS), per = 12;
    let tot = 0; names.forEach((n) => tot += RIG_ANIMS[n].n);
    const cv = h("canvas"), cw2 = crop[2] * sc, ch = crop[3] * sc;
    cv.width = per * cw2; cv.height = Math.ceil(tot / per) * ch;
    const x = cv.getContext("2d");
    x.fillStyle = "#14111b"; x.fillRect(0, 0, cv.width, cv.height);
    let i = 0;
    names.forEach((n) => { for (let f = 0; f < RIG_ANIMS[n].n; f++, i++) { frameTo(x, n, f, (i % per) * cw2, Math.floor(i / per) * ch, cw2, ch, crop); x.fillStyle = "rgba(255,255,255,.35)"; x.font = "10px monospace"; x.fillText(n + " " + f, (i % per) * cw2 + 3, Math.floor(i / per) * ch + 11); } });
    const ov = h("div", "stuSheet");
    ov.append(h("p", null, tot + " QUADROS \xB7 " + (st.body ? "DUDA" : "MARCUS") + " \xB7 toque para fechar"), cv);
    ov.onclick = () => ov.remove();
    R.append(ov);
  }

  // ---------- PNG ----------
  // importa uma imagem: tamanho exato ou ampliado por inteiro. Até 11 cores viram a paleta; mais que isso vão para o papel mais parecido.
  // asFloat: veio do Ctrl+V do computador -> entra flutuando na camada atual
  function importImage(file, asFloat) {
    const D = DIM(), im = new Image(), url = URL.createObjectURL(file);
    im.onload = () => {
      URL.revokeObjectURL(url);
      const W = im.naturalWidth, H = im.naturalHeight;
      let k = W / D.w;
      if (H / D.h !== k || k < 1 || k !== Math.floor(k)) {
        if (asFloat && W <= D.w && H <= D.h) k = 1;
        else { say("A imagem precisa ser " + D.w + " \xD7 " + D.h + " (ou ampliada por inteiro). Veio " + W + " \xD7 " + H + ".", 1); return; }
      }
      const w = Math.round(W / k), hh = Math.round(H / k), c = mkCanvas(W, H);
      c[1].drawImage(im, 0, 0);
      const px = c[1].getImageData(0, 0, W, H).data, cols = {}, at = [];
      for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) {
        const i = ((y * k + (k >> 1)) * W + x * k + (k >> 1)) * 4;
        if (px[i + 3] < 128) { at.push(null); continue; }
        const key = toHex(px[i], px[i + 1], px[i + 2]);
        cols[key] = (cols[key] || 0) + 1;
        at.push(key);
      }
      const ks = Object.keys(cols);
      if (!ks.length) { say("A imagem est\xE1 vazia (tudo transparente).", 1); return; }
      let map = {};
      if (ks.length <= 11 && !asFloat) {
        const hsl = (k2) => { const [hh2, s, v] = rgb2hsv(k2); return { h: hh2, s, l: v }; };
        const near = (a, b) => { const A = hsl(a), B = hsl(b); if (A.s < 0.15 && B.s < 0.15) return true; if (A.s < 0.15 || B.s < 0.15) return false; const dh = Math.abs(A.h - B.h); return Math.min(dh, 360 - dh) < 28; };
        const byN = ks.slice().sort((a, b) => cols[b] - cols[a]), base = byN[0], L = (k2) => { const [r, g, b] = hex2(k2); return r * 0.3 + g * 0.59 + b * 0.11; };
        map[base] = "h";
        const fam = byN.filter((k2) => k2 !== base && near(k2, base)), other = byN.filter((k2) => k2 !== base && !near(k2, base));
        const c2 = [base, ramp(base, -1), ramp(base, 1), st.c[3]];
        const dk = fam.filter((k2) => L(k2) < L(base)), lt = fam.filter((k2) => L(k2) >= L(base));
        if (dk.length) { c2[1] = dk[0]; dk.forEach((k2) => { map[k2] = "H"; }); }
        if (lt.length) { c2[2] = lt[0]; lt.forEach((k2) => { map[k2] = "l"; }); }
        if (other.length) { const dd = other[0]; map[dd] = "d"; c2[3] = dd; other.slice(1).forEach((k2) => { map[k2] = L(k2) < 25 ? "k" : L(k2) < L(dd) ? "D" : "w"; }); }
        st.c = c2;
      } else {
        const P = palOf(st.c);
        ks.forEach((k2) => { const a = hex2(k2); let best = "h", bd = 1e9; for (const ch of ROLES) { const b = hex2(P[ch]), d = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2; if (d < bd) { bd = d; best = ch; } } map[k2] = best; });
      }
      const rows = [];
      for (let y = 0; y < hh; y++) { let r = ""; for (let x = 0; x < w; x++) { const k2 = at[y * w + x]; r += k2 ? map[k2] : "."; } rows.push(r); }
      if (asFloat) { commitFloat(); st.float = { x: 0, y: 0, w, h: hh, rows }; st.tool = "select"; uiTools(); paint(); livePreview(); say("Imagem colada: arraste para posicionar e Enter para fixar."); return; }
      push();
      setCel(rows);
      uiPal(); changed(1);
      say(ks.length <= 11 ? "PNG importado: " + ks.length + " cores viraram a paleta da pe\xE7a." : ks.length + " cores no PNG: cada uma foi para o papel mais parecido da paleta atual.");
    };
    im.onerror = () => { URL.revokeObjectURL(url); say("N\xE3o consegui abrir esse arquivo.", 1); };
    im.src = url;
  }
  function exportPng() {
    const D = DIM(), P = palOf(st.c), n = st.nF, c = mkCanvas(D.w * n, D.h);
    for (let f = 0; f < n; f++) flat(f).forEach((r, y) => { for (let i = 0; i < D.w; i++) if (r[i] !== ".") { c[1].fillStyle = P[r[i]]; c[1].fillRect(f * D.w + i, y, 1, 1); } });
    const a = h("a");
    a.download = D.file + "-" + (slug(st.form.name) || "peca").replace(/_/g, "-") + (n > 1 ? "-" + n + "quadros" : "") + ".png";
    a.href = c[0].toDataURL("image/png");
    document.body.append(a); a.click(); a.remove();
    say("PNG " + D.w + " \xD7 " + D.h + (n > 1 ? " com " + n + " quadros lado a lado" : "") + " exportado.");
  }

  // ---------- servidor (peças) ----------
  function loadList() {
    if (!st.admin) return Promise.resolve();
    return NET.rpc("studio_list", {}).then((l) => { st.list = Array.isArray(l) ? l : []; uiList(); }, (e) => say(errTxt(e), 1));
  }
  function save(status) {
    if (!st.admin) { say(st.admin === false ? ERR.SEM_ACESSO : ERR.SEM_LOGIN, 1); return; }
    if (st.busy) return;
    commitFloat();
    const f = st.form, id = idOf();
    if (!f.name || f.name.trim().length < 2) { say(ERR.NOME_INVALIDO, 1); return; }
    if (!/^st_[a-z0-9_]{2,40}$/.test(id)) { say(ERR.ID_INVALIDO, 1); return; }
    if (!bbox(flat(0))) { say(ERR.DESENHO_VAZIO, 1); return; }
    if (!st.cur && st.list.some((o) => o.id === id)) { say("J\xE1 existe uma pe\xE7a com esse nome. Abra ela na lista ou mude o nome.", 1); return; }
    const px = pxOut();
    px.edit = { layers: st.layers.map((L) => ({ name: L.name, vis: !!L.vis, op: L.op, cels: L.cels })) };
    st.busy = 1;
    say("Salvando…");
    NET.rpc("studio_save", { p: { id, name: f.name.trim(), slot: st.slot, rar: f.rar, origin: f.origin, price: f.origin === "caixa" ? 0 : f.price | 0, status, c: st.c, px } }).then((o) => {
      st.busy = 0; st.cur = o.id; st.dirty = 0;
      const i = st.list.findIndex((z) => z.id === o.id);
      if (i >= 0) st.list[i] = o; else st.list.unshift(o);
      if (o.status !== "rascunho") { register(o); fetchCatalog(); }
      uiList(); uiForm();
      say(status === "publicado" ? "Publicado! J\xE1 aparece para todo mundo." : status === "fora" ? "Fora de venda. Quem j\xE1 tem continua usando." : "Salvo.");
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
    st.slot = slot; st.cur = null; st.undo = []; st.redo = []; st.dirty = 0; st.sel = null; st.float = null; st.ghost = ""; st.ghostRows = null;
    st.nF = 1; st.F = 0; st.fdiv = 2; st.layers = [newLayer("Camada 1", 1)]; st.L = 0;
    st.form = { name: "", rar: 0, origin: "moedas", price: 300, style: D.styles ? D.styles[0][0] : "", keepHair: 0, line: 1 };
    st.z = 0;
    refresh();
  }
  function load(o) {
    const D = SL[o.slot], p = o.px;
    st.slot = o.slot; st.c = o.c.slice(); st.cur = o.id; st.undo = []; st.redo = []; st.dirty = 0; st.sel = null; st.float = null; st.ghost = ""; st.ghostRows = null;
    const frames = Array.isArray(p.frames) && p.frames.length > 1 ? p.frames : [p.rows];
    st.nF = frames.length; st.F = 0; st.fdiv = p.fdiv || 2;
    const E = p.edit && Array.isArray(p.edit.layers) && p.edit.layers.length && p.edit.layers.every((L) => L.cels && L.cels.length === st.nF) ? p.edit.layers : null;
    st.layers = E ? E.map((L) => ({ name: L.name || "Camada", vis: L.vis === false ? 0 : 1, op: L.op == null ? 1 : +L.op, cels: L.cels.map((c) => c.slice()) })) : [{ name: "Camada 1", vis: 1, op: 1, cels: frames.map((c) => c.slice()) }];
    st.L = st.layers.length - 1;
    st.form = { name: o.name, rar: o.rar, origin: o.origin, price: o.price || 300, style: p.style || (D.styles ? D.styles[0][0] : ""), keepHair: p.keepHair ? 1 : 0, line: p.line === false ? 0 : 1 };
    st.z = 0;
    refresh();
  }
  function refresh() { uiSlots(); uiPal(); uiList(); uiRight(); uiLayers(); uiFrames(); fit(); uiTools(); paint(); livePreview(); uiCount(); }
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
    tab(st.tab);
    cancelAnimationFrame(st.raf);
    st.raf = requestAnimationFrame(tick);
    say("");
    checkAdmin().then((a) => { uiForm(); if (a) loadList(); else say(NET.logged ? ERR.SEM_ACESSO + " D\xE1 pra desenhar e exportar PNG." : "Entre na conta de admin para publicar.", !NET.logged ? 0 : 1); });
  }
  function close() {
    if (st.dirty && anyInk() && !confirmLose()) return;
    st.on = 0;
    if (st.play) togglePlay();
    cancelAnimationFrame(st.raf);
    if (R) R.classList.add("hidden");
    document.body.classList.remove("stuOn");
    try { if (/[?&]estudio\b/.test(location.search)) history.replaceState(null, "", location.pathname); } catch (e) {}
  }
  function btn() {
    let b = $("stuOpen");
    if (!st.admin) { if (b) b.remove(); return; }
    if (b) return;
    const t = $("title");
    if (!t) return;
    b = h("button", "stuOpen", "EST\xDADIO");
    b.id = "stuOpen";
    b.title = "Est\xFAdio de pixel e loja do dia (admin)";
    b.onclick = () => { sfx("click"); open(); };
    t.append(b);
  }

  // ---------- painel LOJA DO DIA (admin) ----------
  const TYPES = [["head", "CABE\xC7A"], ["chest", "PEITO"], ["legs", "PERNAS"], ["feet", "P\xC9S"], ["acc", "ACESS\xD3RIOS"]];
  const SHOP = {
    data: null, q: "", f: "dia", t: "all",
    open() {
      const B = $("stuShop");
      if (!st.admin) { B.innerHTML = '<p class="stuWarn">S\xF3 admin comanda a loja.</p>'; return; }
      B.innerHTML = '<p class="stuEmpty">Carregando a loja…</p>';
      NET.rpc("shop_admin_list", {}).then((d) => { this.data = d; this.draw(); }, (e) => { B.innerHTML = '<p class="stuWarn">' + errTxt(e) + "</p>"; });
    },
    call(fn, args, ok) {
      say("Salvando…");
      return NET.rpc(fn, args).then((d) => { this.data = d; this.draw(); SHOPDAY.sync(true); say(ok || "Loja atualizada."); }, (e) => say(errTxt(e), 1));
    },
    name(id) { const it = ITEMS[id]; return it ? it.name : id; },
    card(o, big) {
      const it = ITEMS[o.id], c = h("div", "sdCard" + (o.day ? " day" : "") + (o.pin ? " " + o.pin : "") + (it ? " r" + (it.rar | 0) : ""));
      const cv = h("canvas");
      cv.width = cv.height = 56;
      const th = h("div", "th"); th.append(cv);
      c.append(th);
      if (it) { const io = new IntersectionObserver((en) => { if (en[0].isIntersecting) { io.disconnect(); try { LOOK.thumb(cv, [o.id]); } catch (e) {} } }); io.observe(cv); }
      const info = h("div", "sdInfo");
      info.append(h("b", null, this.name(o.id)), h("small", null, (o.sale ? o.price + " moedas" : "fora da venda") + (o.pin === "fixo" ? " \xB7 FIXO" : o.pin === "fora" ? " \xB7 NUNCA SORTEIA" : "") + (it && it.studio ? " \xB7 EST\xDADIO" : "")));
      c.append(info);
      const acts = h("div", "sdActs");
      const b = (t, title, fn, on) => { const e = h("button", "stuMini" + (on ? " on" : ""), t); e.title = title; e.onclick = fn; acts.append(e); };
      b("FIXAR", "Sempre na loja do dia", () => this.call("shop_admin_item", { p_item: o.id, p_price: null, p_pin: o.pin === "fixo" ? "" : "fixo" }), o.pin === "fixo");
      b("NUNCA", "Nunca entra no sorteio", () => this.call("shop_admin_item", { p_item: o.id, p_price: null, p_pin: o.pin === "fora" ? "" : "fora" }), o.pin === "fora");
      if (!big) {
        const p = h("input", "sdPrice"); p.type = "number"; p.min = 0; p.max = 100000; p.placeholder = "pre\xE7o"; p.value = o.sale ? o.price : "";
        p.title = "Pre\xE7o em moedas (0 tira da venda)";
        acts.append(p);
        b(o.sale ? "SALVAR" : "P\xD4R \xC0 VENDA", "Vender por moedas com esse pre\xE7o", () => { const v = Math.max(0, p.value | 0); if (!o.sale && !v) return say("Ponha um pre\xE7o.", 1); this.call("shop_admin_item", { p_item: o.id, p_price: v, p_pin: null }); });
      }
      c.append(acts);
      return c;
    },
    draw() {
      const B = $("stuShop"), d = this.data, cfg = d.cfg || {};
      B.innerHTML = "";
      const top = h("div", "sdTop");
      const on = h("label", "stuChk"), cb = h("input"); cb.type = "checkbox"; cb.checked = !!cfg.active;
      cb.onchange = () => this.call("shop_admin_cfg", { p_active: cb.checked, p_per_type: null, p_reroll: false }, cb.checked ? "Loja do dia ligada." : "Loja do dia desligada: a loja mostra tudo que est\xE1 \xE0 venda.");
      on.append(cb, h("span", null, "LOJA DO DIA LIGADA"));
      const n = h("input", "sdN"); n.type = "number"; n.min = 1; n.max = 40; n.value = cfg.per_type || 10;
      const nl = h("label", "stuF sdNl"); nl.append(h("span", null, "PE\xC7AS DE CADA TIPO"), n);
      const nb = h("button", "stuMini", "SALVAR"); nb.onclick = () => this.call("shop_admin_cfg", { p_active: null, p_per_type: n.value | 0, p_reroll: false });
      const rr = h("button", "stuBtn go", "SORTEAR DE NOVO"); rr.title = "Troca os itens de hoje (os fixos ficam)";
      rr.onclick = () => { if (window.confirm("Sortear a loja de hoje de novo para todo mundo?")) this.call("shop_admin_cfg", { p_active: null, p_per_type: null, p_reroll: true }, "Loja de hoje sorteada de novo."); };
      const clk = h("span", "sdClkA");
      const tickC = () => { if (!clk.isConnected) return; clk.textContent = "troca em " + SHOPDAY.clock(); setTimeout(tickC, 1000); };
      setTimeout(tickC, 0);
      top.append(on, nl, nb, rr, clk);
      B.append(top);
      const items = (d.items || []);
      // a loja de hoje por tipo
      const today = h("div", "sdToday");
      TYPES.forEach(([t, nm]) => {
        const col = h("div", "sdCol"), list = items.filter((o) => o.slot === t && o.day);
        col.append(h("h4", null, nm + " \xB7 " + list.length));
        list.forEach((o) => col.append(this.card(o, true)));
        if (!list.length) col.append(h("p", "stuEmpty", cfg.active ? "Nada \xE0 venda neste tipo." : "Loja do dia desligada."));
        today.append(col);
      });
      B.append(h("h3", "sdH", "HOJE NA LOJA"), today);
      // todos os itens
      B.append(h("h3", "sdH", "TODOS OS ITENS"));
      const bar = h("div", "sdBar");
      const q = h("input", "sdQ"); q.placeholder = "buscar pelo nome"; q.value = this.q;
      const fs = h("select"); [["all", "todos"], ["venda", "\xE0 venda"], ["nao", "fora da venda"], ["fixo", "fixos"], ["fora", "nunca sorteia"], ["estudio", "do est\xFAdio"]].forEach(([v, t]) => { const o = h("option", null, t); o.value = v; fs.append(o); });
      fs.value = this.f === "dia" ? "all" : this.f;
      const ts = h("select"); [["all", "todos os tipos"]].concat(TYPES.map(([v, t]) => [v, t.toLowerCase()])).forEach(([v, t]) => { const o = h("option", null, t); o.value = v; ts.append(o); });
      ts.value = this.t;
      bar.append(q, fs, ts);
      B.append(bar);
      const grid = h("div", "sdGrid");
      const norm = (s) => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
      const fill2 = () => {
        grid.innerHTML = "";
        const qq = norm(q.value);
        const l = items.filter((o) => (ts.value === "all" || o.slot === ts.value) && (!qq || norm(this.name(o.id)).indexOf(qq) >= 0) &&
          (fs.value === "all" || (fs.value === "venda" ? o.sale : fs.value === "nao" ? !o.sale : fs.value === "estudio" ? /^st_/.test(o.id) : o.pin === fs.value)));
        l.sort((a, b) => (b.sale ? 1 : 0) - (a.sale ? 1 : 0) || this.name(a.id).localeCompare(this.name(b.id)));
        l.slice(0, 120).forEach((o) => grid.append(this.card(o, false)));
        if (l.length > 120) grid.append(h("p", "stuEmpty", "Mostrando 120 de " + l.length + ". Use a busca."));
        if (!l.length) grid.append(h("p", "stuEmpty", "Nada com esse filtro."));
      };
      q.oninput = () => { this.q = q.value; fill2(); };
      fs.onchange = () => { this.f = fs.value; fill2(); };
      ts.onchange = () => { this.t = ts.value; fill2(); };
      fill2();
      B.append(grid);
    }
  };

  setTimeout(() => { if (NET.logged) checkAdmin(); }, 2500);
  if (/[?&]estudio\b/.test(location.search)) setTimeout(open, 1500);
  window.STUDIO = { open, close, register, fetchCatalog, st, SL, palOf, toItem, tab, SHOP, flat, genPalettes, ramp };
})();
