/* ==== ESTÚDIO DE ARMAS v29.43: admin lança skin de arma pelo jogo ====
   Igual ao estúdio de roupa: só admin entra (o banco decide: studio_is_admin / crm_admins) e publica.
   A skin é uma receita em cima da arte padrão da arma (folha do dono): rampa de cor por grupo de tom, padrão opcional
   (camo, grafite, listras, confete) e pixels pintados à mão. Mesma conta de tom de tools/armas/gerar.py.
   Banco: supabase/migrations/v29_43_estudio_armas.sql (arm_catalog, arm_studio_list/save/delete/give_me).
   O catálogo publicado chega a todos e entra no ARMÁRIO com o selo ESTÚDIO; a compra é buy_look, como as outras. */
(function () {
  "use strict";
  const ARM = window.ARM;
  if (!ARM) return;
  const $q = (r, s) => r.querySelector(s);
  const h = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const sfx = (n) => { try { SFX[n] && SFX[n](); } catch (e) {} };
  const toast = (m, c) => { try { UI.toast(m, c || "#ffcf3a"); } catch (e) {} };
  const CAT_LS = "qz_arm_cat";
  const GRUPOS = [["corpo", "CORPO"], ["acento", "MADEIRA / CORONHA"], ["cabo", "MADEIRA VERMELHA"], ["mata", "FAIXA OLIVA"], ["detalhe", "DETALHE LARANJA"], ["mira", "MIRA / VIDRO"]];
  const ERR = { SEM_ACESSO: "S\xF3 admin publica skin.", ID_INVALIDO: "Nome inv\xE1lido (use letras e n\xFAmeros).", PRECO_INVALIDO: "Ponha um pre\xE7o para publicar.",
    SKIN_VAZIA: "Mude alguma cor antes de salvar.", JA_PUBLICADO: "Publicada n\xE3o apaga: tire de venda.", COR_INVALIDA: "Cor inv\xE1lida.", PADRAO_INVALIDO: "Padr\xE3o inv\xE1lido.", PINTURA_INVALIDA: "Pintura inv\xE1lida." };
  const errMsg = (e) => { const m = String(e && (e.message || e.msg) || e || ""); for (const k in ERR) if (m.indexOf(k) >= 0) return ERR[k]; return "N\xE3o deu agora: " + m.slice(0, 60); };

  // ---------- pintura (mesma conta de gerar.py) ----------
  const hex = (s) => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
  function h32() { let x = 2166136261; for (let i = 0; i < arguments.length; i++) x = Math.imul((x ^ arguments[i]) >>> 0, 16777619) >>> 0; return x; }
  function ruido(x, y, esc, sem) {
    const gx = x / esc, gy = y / esc, x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0;
    const v = (i, j) => (h32(i, j, sem) % 1000) / 1000;
    const a = v(x0, y0) * (1 - fx) + v(x0 + 1, y0) * fx, b = v(x0, y0 + 1) * (1 - fx) + v(x0 + 1, y0 + 1) * fx;
    return a * (1 - fy) + b * fy;
  }
  function rgb2hls(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
    if (mx === mn) return [0, l, 0];
    const d = mx - mn, s = l <= 0.5 ? d / (mx + mn) : d / (2 - mx - mn);
    let hh = mx === r ? (g - b) / d : mx === g ? 2 + (b - r) / d : 4 + (r - g) / d;
    hh = (hh / 6) % 1;
    if (hh < 0) hh += 1;
    return [hh, l, s];
  }
  function grupo(r, g, b, ct) {
    const [hh, l, s] = rgb2hls(r, g, b);
    if (l < ct) return null;
    if (s < 0.22 && (hh > 0.6 || s < 0.1)) return "corpo";
    if (hh > 0.3 && hh < 0.6) return "mira";
    if (hh > 0.12 && hh < 0.3 && s > 0.25) return "mata";
    if (s > 0.75 && l > 0.5) return hh > 0.05 ? "detalhe" : "mira";
    if (hh < 0.05 && s > 0.4) return "tijolo";
    return "madeira";
  }
  const lum = (r, g, b) => (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  // receita -> canvas, por cima da arte padrão (esc 2 = a versão grande da loja/armário)
  ARM.receita = function (arma, rc, esc) {
    const M = ARM.meta, T = M.tons || {}, base = ARM.corta(arma + ".padrao" + (esc === 2 ? "@2" : ""));
    if (!base) return null;
    const c = document.createElement("canvas");
    c.width = base.width; c.height = base.height;
    const x = c.getContext("2d");
    x.drawImage(base, 0, 0);
    const id = x.getImageData(0, 0, c.width, c.height), d = id.data;
    const sl = Object.assign({}, rc.slots || {}), sg = (T.segue || {})[arma] || {};
    for (const k in sg) if (!sl[k] && sl[sg[k]]) sl[k] = sl[sg[k]];
    const alvo = { corpo: sl.corpo, madeira: sl.acento || sl.cabo, tijolo: sl.cabo || sl.acento, mata: sl.mata || sl.acento, detalhe: sl.detalhe, mira: sl.mira };
    const nome = { corpo: "corpo", madeira: "acento", tijolo: "acento", mata: "mata", detalhe: "detalhe", mira: "mira" };
    const pad = rc.padrao, em = pad ? pad.em : [], ct = (T.contorno || {})[arma] || 0.09, F = T.faixa || {}, RA = M.rampas;
    for (let yy = 0; yy < c.height; yy++) for (let xx = 0; xx < c.width; xx++) {
      const o = (yy * c.width + xx) * 4;
      if (d[o + 3] <= 40) continue;
      const g = grupo(d[o], d[o + 1], d[o + 2], ct);
      if (!g || !F[g]) continue;
      let rampa = alvo[g];
      const lo = ct >= 0.09 ? F[g][0] : 0, hi = F[g][1];
      let t = (lum(d[o], d[o + 1], d[o + 2]) - lo) / Math.max(1e-6, hi - lo);
      if (g === "detalhe") t = 0.55 + 0.45 * t;
      if (pad && em.indexOf(nome[g]) >= 0) {
        const xs = Math.floor(xx / esc), ys = Math.floor(yy / esc), cs = pad.cores;
        let k = null;
        if (pad.tipo === "camo") { const v = ruido(xs, ys, 3.2, 11); k = v < 0.42 ? null : cs[v < 0.62 ? 0 : 1 % cs.length]; }
        else if (pad.tipo === "grafite") { if (ruido(xs, ys, 2.2, 5) > 0.6) k = cs[h32(xs / 3 | 0, ys / 3 | 0, 9) % cs.length]; }
        else if (pad.tipo === "listras") { const i = Math.floor((xs + ys) / 2) % (cs.length + 1); k = i < cs.length ? cs[i] : null; }
        else if (pad.tipo === "confete") { if (h32(xs, ys, 3) % 9 === 0) { k = cs[h32(xs, ys, 4) % cs.length]; t = 0.85; } }
        rampa = k || rampa || (g === "corpo" ? "polimero" : null);
      }
      if (!rampa || !RA[rampa]) continue;
      const R = RA[rampa], topo = R.length - (t > 0.92 ? 1 : 2), i = Math.min(R.length - 1, Math.max(0, Math.round(t * topo))), cc = hex(R[i]);
      d[o] = cc[0]; d[o + 1] = cc[1]; d[o + 2] = cc[2];
    }
    // pixels pintados à mão (coordenada da arte 1x; "x" apaga)
    for (const k in rc.px || {}) {
      const p = k.split(","), v = rc.px[k];
      for (let j = 0; j < esc; j++) for (let i = 0; i < esc; i++) {
        const X = +p[0] * esc + i, Y = +p[1] * esc + j;
        if (X >= c.width || Y >= c.height) continue;
        const o = (Y * c.width + X) * 4;
        if (v === "x") { d[o + 3] = 0; continue; }
        const cc = hex(v);
        d[o] = cc[0]; d[o + 1] = cc[1]; d[o + 2] = cc[2]; d[o + 3] = 255;
      }
    }
    x.putImageData(id, 0, 0);
    return c;
  };

  // ---------- catálogo publicado -> ARMÁRIO ----------
  let catalogo = [];
  function usa(lista, daRede) {
    if (!Array.isArray(lista)) return;
    catalogo = lista.filter((o) => o && /^wsk_[a-z0-9]+_e-/.test(o.id) && o.receita);
    if (daRede) try { localStorage.setItem(CAT_LS, JSON.stringify(catalogo)); } catch (e) {}
    monta();
  }
  function monta() {
    if (!ARM.ok) return;
    for (const k in ARM.cut) if (/\.e-/.test(k)) delete ARM.cut[k];
    ARM.est = [];
    for (const o of catalogo) {
      if (!ARM.q[o.arma + ".padrao"]) continue;
      const k = o.arma + "." + o.skin;
      try {
        ARM.cut[k] = ARM.receita(o.arma, o.receita, 1);
        ARM.cut[k + "@2"] = ARM.receita(o.arma, o.receita, 2);
      } catch (e) { continue; }
      // à venda só se publicada; "fora" continua valendo pra quem já tem
      ARM.est.push({ arma: o.arma, skin: o.skin, n: o.n, r: o.r | 0, preco: o.status === "publicado" ? o.preco | 0 : 0, fora: o.status !== "publicado" });
    }
    ARM.aplicar();
    ARM.repinta && ARM.repinta();
  }
  try { catalogo = JSON.parse(localStorage.getItem(CAT_LS) || "[]"); } catch (e) {}
  ARM.onLoad = monta;
  function pub(fn) {
    if (NET.logged) return NET.rpc(fn, {});
    return fetch(NET.URL + "/rest/v1/rpc/" + fn, { method: "POST", headers: { apikey: NET.KEY, "Content-Type": "application/json" }, body: "{}" }).then((r) => r.ok ? r.json() : Promise.reject(new Error("HTTP " + r.status)));
  }
  const baixa = () => { try { pub("arm_catalog").then((l) => usa(l, true), () => {}); } catch (e) {} };
  setTimeout(baixa, 1500);

  // ---------- admin ----------
  let admin = null;
  ARM.admin = () => {
    if (typeof NET === "undefined" || !NET.logged) return Promise.resolve(false);
    if (admin !== null) return Promise.resolve(admin);
    return NET.rpc("studio_is_admin", {}).then((v) => (admin = v === true), () => false);
  };

  // ---------- tela do estúdio ----------
  const st = { arma: "rifle", id: null, slug: "", n: "", r: 1, preco: 600, status: "rascunho", slots: {}, padrao: null, px: {}, cor: "#efbf39", ferr: "pinta", lista: [], undo: [] };
  let E = null, cv = null, zoom = 8, pin = 0;
  function build() {
    if (E) return;
    E = h("div");
    E.id = "arEst";
    E.className = "hidden";
    E.innerHTML =
      '<div class="aeTop"><b>EST\xDADIO DE ARMAS</b><span class="aeMsg"></span><button class="btn alt yo aeFecha">VOLTAR AO ARM\xC1RIO</button></div>' +
      '<div class="aeBody">' +
      '<div class="aeCol aeEsq"><label>ARMA<select class="aeArma"></select></label><button class="btn yo aeNova">NOVA SKIN</button><div class="aeLista"></div></div>' +
      '<div class="aeCol aeMeio"><div class="aeFerr"><button data-f="pinta" class="on">PINCEL</button><button data-f="apaga">BORRACHA</button><button data-f="volta">VOLTAR PIXEL</button><button class="aeDesf">DESFAZER</button><button class="aeLimpa">LIMPAR PINTURA</button></div>' +
      '<div class="aeTela"><canvas class="aeCv"></canvas></div><div class="aeCores"></div>' +
      '<div class="aePrev"><span>NA M\xC3O</span><canvas class="aeP1"></canvas><span>NA LOJA</span><canvas class="aeP2"></canvas><span>PADR\xC3O</span><canvas class="aeP0"></canvas></div></div>' +
      '<div class="aeCol aeDir"><div class="aeSlots"></div>' +
      '<div class="aePad"><b>PADR\xC3O</b><select class="aeTipo"><option value="">nenhum</option><option value="camo">camuflado</option><option value="grafite">grafite</option><option value="listras">listras</option><option value="confete">confete</option></select>' +
      '<div class="aeEm"></div><div class="aePadC"></div></div>' +
      '<div class="aeForm"><label>NOME<input class="aeNome" maxlength="30"></label>' +
      '<label>RARIDADE<select class="aeRar"><option value="0">COMUM</option><option value="1">RARA</option><option value="2">LEND\xC1RIA</option></select></label>' +
      '<label>PRE\xC7O (moedas)<input class="aePreco" type="number" min="0" max="100000" step="50"></label>' +
      '<div class="aeSt"></div>' +
      '<div class="aeBts"><button class="btn alt yo aeSalva">SALVAR RASCUNHO</button><button class="btn yo aePub">PUBLICAR</button>' +
      '<button class="btn alt yo aeFora">TIRAR DE VENDA</button><button class="btn alt yo aeGanha">GANHAR PRA TESTAR</button><button class="btn alt yo aeApaga">APAGAR RASCUNHO</button></div></div></div></div>';
    document.body.append(E);
    cv = $q(E, ".aeCv");
    $q(E, ".aeFecha").onclick = fecha;
    $q(E, ".aeNova").onclick = () => { nova(st.arma); sfx("swap"); };
    $q(E, ".aeArma").onchange = (e) => { nova(e.target.value); };
    E.querySelectorAll(".aeFerr [data-f]").forEach((b) => b.onclick = () => { st.ferr = b.dataset.f; E.querySelectorAll(".aeFerr [data-f]").forEach((x) => x.classList.toggle("on", x === b)); });
    $q(E, ".aeDesf").onclick = () => { const u = st.undo.pop(); if (u) { st.px = u; desenha(); } };
    $q(E, ".aeLimpa").onclick = () => { guarda(); st.px = {}; desenha(); };
    $q(E, ".aeTipo").onchange = (e) => { const t = e.target.value; st.padrao = t ? Object.assign({ em: ["corpo"], cores: ["rosa", "ciano"] }, st.padrao || {}, { tipo: t }) : null; lado(); desenha(); };
    $q(E, ".aeNome").oninput = (e) => { st.n = e.target.value.toUpperCase(); if (!st.id) st.slug = slug(st.n); estado(); };
    $q(E, ".aeRar").onchange = (e) => { st.r = +e.target.value; };
    $q(E, ".aePreco").oninput = (e) => { st.preco = Math.max(0, e.target.value | 0); };
    $q(E, ".aeSalva").onclick = () => salva("rascunho");
    $q(E, ".aePub").onclick = () => salva("publicado");
    $q(E, ".aeFora").onclick = () => salva("fora");
    $q(E, ".aeGanha").onclick = ganha;
    $q(E, ".aeApaga").onclick = apaga;
    const ponto = (ev) => { const r = cv.getBoundingClientRect(); return [Math.floor((ev.clientX - r.left) / r.width * cv.width), Math.floor((ev.clientY - r.top) / r.height * cv.height)]; };
    cv.addEventListener("pointerdown", (ev) => { ev.preventDefault(); guarda(); pin = 1; cv.setPointerCapture(ev.pointerId); risca(ponto(ev)); });
    cv.addEventListener("pointermove", (ev) => { if (pin) risca(ponto(ev)); });
    const solta = () => { pin = 0; };
    cv.addEventListener("pointerup", solta);
    cv.addEventListener("pointercancel", solta);
    addEventListener("keydown", (e) => {
      if (!E || E.classList.contains("hidden")) return;
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); fecha(); }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); $q(E, ".aeDesf").click(); }
    }, true);
    addEventListener("resize", () => { if (E && !E.classList.contains("hidden")) desenha(); });
  }
  const slug = (n) => n.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30);
  const guarda = () => { st.undo.push(Object.assign({}, st.px)); if (st.undo.length > 40) st.undo.shift(); };
  function risca(p) {
    const b = ARM.corta(st.arma + ".padrao");
    if (!b || p[0] < 0 || p[1] < 0 || p[0] >= b.width || p[1] >= b.height) return;
    const k = p[0] + "," + p[1];
    if (st.ferr === "pinta") st.px[k] = st.cor;
    else if (st.ferr === "apaga") st.px[k] = "x";
    else delete st.px[k];
    desenha();
  }
  const msg = (t, ruim) => { const m = $q(E, ".aeMsg"); m.textContent = t || ""; m.style.color = ruim ? "#ff6a5a" : "#9ad06a"; };
  function nova(arma) {
    Object.assign(st, { arma, id: null, slug: "", n: "", r: 1, preco: 600, status: "rascunho", slots: { corpo: "ouro" }, padrao: null, px: {}, undo: [] });
    tudo();
  }
  function carrega(o) {
    const rc = o.receita || {};
    Object.assign(st, { arma: o.arma, id: o.id, slug: o.skin.replace(/^e-/, ""), n: o.n, r: o.r | 0, preco: o.preco | 0, status: o.status, slots: Object.assign({}, rc.slots), padrao: rc.padrao ? JSON.parse(JSON.stringify(rc.padrao)) : null, px: Object.assign({}, rc.px), undo: [] });
    tudo();
  }
  const receita = () => { const r = { slots: st.slots }; if (st.padrao) r.padrao = st.padrao; if (Object.keys(st.px).length) r.px = st.px; return r; };
  function tudo() {
    const A = $q(E, ".aeArma");
    A.innerHTML = "";
    const M = ARM.meta;
    for (const c in M.classes) {
      const g = document.createElement("optgroup");
      g.label = M.classes[c].n;
      for (const a of M.classes[c].armas) if (ARM.q[a + ".padrao"]) { const op = h("option", "", (WEAP[a] || {}).name || a); op.value = a; g.append(op); }
      A.append(g);
    }
    A.value = st.arma;
    $q(E, ".aeNome").value = st.n;
    $q(E, ".aeRar").value = st.r;
    $q(E, ".aePreco").value = st.preco;
    lado();
    cores();
    lista();
    estado();
    desenha();
  }
  function rampaSel(val, onpick, vazio) {
    const w = h("div", "aeRampas");
    const RA = ARM.meta.rampas;
    if (vazio) { const b = h("button", "aeR0" + (!val ? " on" : ""), "ORIGINAL"); b.onclick = () => onpick(null); w.append(b); }
    for (const n in RA) {
      const b = h("button", "aeR" + (n === val ? " on" : ""));
      b.title = n;
      b.style.background = "linear-gradient(90deg," + RA[n].join(",") + ")";
      b.onclick = () => onpick(n);
      w.append(b);
    }
    return w;
  }
  function lado() {
    const S = $q(E, ".aeSlots");
    S.innerHTML = "";
    for (const [k, n] of GRUPOS) {
      const l = h("div", "aeSlot");
      l.append(h("b", "", n), rampaSel(st.slots[k], (v) => { if (v) st.slots[k] = v; else delete st.slots[k]; lado(); desenha(); }, 1));
      S.append(l);
    }
    $q(E, ".aeTipo").value = st.padrao ? st.padrao.tipo : "";
    const Em = $q(E, ".aeEm"), PC = $q(E, ".aePadC");
    Em.innerHTML = ""; PC.innerHTML = "";
    if (!st.padrao) return;
    for (const g of ["corpo", "acento", "mata"]) {
      const b = h("button", st.padrao.em.indexOf(g) >= 0 ? "on" : "", g.toUpperCase());
      b.onclick = () => { const e = st.padrao.em, i = e.indexOf(g); if (i >= 0) { if (e.length > 1) e.splice(i, 1); } else e.push(g); lado(); desenha(); };
      Em.append(b);
    }
    PC.append(h("small", "", "cores do padr\xE3o (at\xE9 5): toque pra p\xF4r ou tirar"));
    PC.append(rampaSel(null, (v) => { const c = st.padrao.cores, i = c.indexOf(v); if (i >= 0) { if (c.length > 1) c.splice(i, 1); } else if (c.length < 5) c.push(v); lado(); desenha(); }));
    PC.querySelectorAll(".aeR").forEach((b) => b.classList.toggle("on", st.padrao.cores.indexOf(b.title) >= 0));
  }
  function cores() {
    const C = $q(E, ".aeCores");
    C.innerHTML = "";
    const RA = ARM.meta.rampas;
    for (const n in RA) for (const c of RA[n]) {
      const b = h("button", "aeC" + (c === st.cor ? " on" : ""));
      b.style.background = c;
      b.title = n;
      b.onclick = () => { st.cor = c; st.ferr = "pinta"; E.querySelectorAll(".aeFerr [data-f]").forEach((x) => x.classList.toggle("on", x.dataset.f === "pinta")); cores(); };
      C.append(b);
    }
  }
  function lista() {
    const L = $q(E, ".aeLista");
    L.innerHTML = "";
    if (!st.lista.length) { L.append(h("small", "", "Nenhuma skin do est\xFAdio ainda.")); return; }
    for (const o of st.lista) {
      const b = h("button", "aeIt" + (o.id === st.id ? " on" : ""));
      const c = h("canvas");
      const im = ARM.receita(o.arma, o.receita || {}, 1);
      if (im) { c.width = im.width; c.height = im.height; c.getContext("2d").drawImage(im, 0, 0); c.style.width = im.width * 2 + "px"; }
      b.append(c, h("b", "", o.n), h("small", "st-" + o.status, ((WEAP[o.arma] || {}).name || o.arma) + " \xB7 " + o.status.toUpperCase()));
      b.onclick = () => { carrega(o); sfx("swap"); };
      L.append(b);
    }
  }
  function estado() {
    $q(E, ".aeSt").textContent = (st.id ? "id " + st.id : st.slug ? "vai virar wsk_" + st.arma + "_e-" + st.slug : "d\xEA um nome pra skin") + " \xB7 " + st.status.toUpperCase();
    $q(E, ".aeFora").disabled = st.status !== "publicado";
    $q(E, ".aeGanha").disabled = !st.id || st.status === "rascunho";
    $q(E, ".aeApaga").disabled = !st.id || st.status !== "rascunho";
  }
  function poe(c, im, s) {
    if (!im) { c.width = c.height = 1; return; }
    c.width = im.width; c.height = im.height;
    const x = c.getContext("2d");
    x.imageSmoothingEnabled = false;
    x.drawImage(im, 0, 0);
    c.style.width = im.width * s + "px";
    c.style.height = im.height * s + "px";
  }
  function desenha() {
    const rc = receita(), im = ARM.receita(st.arma, rc, 1);
    if (!im) return;
    const tela = $q(E, ".aeTela").getBoundingClientRect();
    zoom = Math.max(3, Math.min(16, Math.floor(Math.min((tela.width - 16) / im.width, (tela.height - 16) / im.height))));
    poe(cv, im, zoom);
    // grade leve por cima pra mirar o pixel
    cv.style.backgroundSize = zoom + "px " + zoom + "px";
    poe($q(E, ".aeP1"), im, 2);
    poe($q(E, ".aeP2"), ARM.receita(st.arma, rc, 2), 2);
    poe($q(E, ".aeP0"), ARM.corta(st.arma + ".padrao"), 2);
  }
  function carregaLista() {
    return NET.rpc("arm_studio_list", {}).then((l) => { st.lista = Array.isArray(l) ? l : []; lista(); }, (e) => msg(errMsg(e), 1));
  }
  function salva(status) {
    if (!st.slug) return msg("D\xEA um nome pra skin.", 1);
    const p = { arma: st.arma, slug: st.slug, n: st.n, r: st.r, preco: st.preco, status, receita: receita() };
    msg("salvando...");
    NET.rpc("arm_studio_save", { p }).then((o) => {
      st.id = o.id; st.status = o.status;
      msg(status === "publicado" ? "Publicada: j\xE1 aparece no ARM\xC1RIO." : status === "fora" ? "Saiu de venda (quem tem continua usando)." : "Rascunho salvo.");
      sfx("buy");
      estado();
      carregaLista();
      baixa();
    }, (e) => { sfx("deny"); msg(errMsg(e), 1); });
  }
  function ganha() {
    NET.rpc("arm_studio_give_me", { p_id: st.id }).then((r) => {
      try { ECO.items = Array.from(new Set((ECO.items || []).concat(r.items || []))); } catch (e) {}
      msg("A skin \xE9 sua: equipe no ARM\xC1RIO pra testar.");
      sfx("buy");
    }, (e) => msg(errMsg(e), 1));
  }
  function apaga() {
    NET.rpc("arm_studio_delete", { p_id: st.id }).then(() => { msg("Rascunho apagado."); nova(st.arma); carregaLista(); }, (e) => msg(errMsg(e), 1));
  }
  function abre(arma) {
    ARM.admin().then((a) => {
      if (!a) return toast("S\xD3 ADMIN ENTRA NO EST\xDADIO", "#ff5a5a");
      build();
      E.classList.remove("hidden");
      document.body.classList.add("aeOn");
      nova(arma && ARM.q[arma + ".padrao"] ? arma : st.arma);
      msg("");
      carregaLista();
    });
  }
  function fecha() {
    E.classList.add("hidden");
    document.body.classList.remove("aeOn");
    ARM.repinta && ARM.repinta();
  }
  ARM.estudio = abre;
})();
