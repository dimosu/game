/* ==== ARMAS v29.43: remake visual + ARMÁRIO de skins ====
   Arte nova das armas feita na fábrica de props (tools/ink/armas.py: Ink Studio esculpido em 3D e assado em pixel),
   num atlas só: media/armas/armas.png + armas.json ({q: recortes, pts: grip/fore/muz por skin, meta: classes, skins, preços}).
   - ARM.aplicar() troca a arte de GUNS (mão, loja do mercador, parede, chão, HUD) pela skin equipada de cada arma.
   - ARMÁRIO (botão no menu): classes de arma, skin única por arma e kits por classe. Comprar passa pelo servidor
     (buy_look / buy_kit, as mesmas funções da loja de roupa: ver supabase/migrations/v29_43_armas.sql); sem conta,
     a compra fica no aparelho com as moedas dele, igual à loja de roupa offline.
   - A skin é só visual: não muda dano nem nada da arma. */
(function () {
  "use strict";
  if (typeof GUNS === "undefined" || typeof WEAP === "undefined") return;
  const $ = (id) => document.getElementById(id);
  const h = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const sfx = (n) => { try { SFX[n] && SFX[n](); } catch (e) {} };
  const V = typeof QZ_VERSION !== "undefined" ? QZ_VERSION : "0";
  const RAR = [["COMUM", "#9ad06a"], ["RARA", "#3ea6ff"], ["LEND\xC1RIA", "#ffcf3a"]];
  const KITC = "#ff7ab8";

  const ARM = window.ARM = { ok: 0, q: null, pts: null, meta: null, im: null, cut: {}, est: [] };

  // ---------- save: skins equipadas e compradas sem conta ----------
  const D = () => {
    const d = SAVE.d;
    if (!d.weq || typeof d.weq !== "object") d.weq = {};
    if (!Array.isArray(d.wsk)) d.wsk = [];
    return d;
  };
  ARM.item = (arma, skin) => "wsk_" + arma + "_" + skin;
  ARM.kitId = (k) => "wkit_" + k;
  const srvItems = () => (typeof ECO !== "undefined" ? (ECO.items || []).concat(ECO.data && ECO.data.items || []) : []);
  ARM.tem = (arma, skin) => {
    if (!skin || skin === "padrao") return true;
    const id = ARM.item(arma, skin);
    return srvItems().indexOf(id) >= 0 || D().wsk.indexOf(id) >= 0;
  };
  ARM.eq = (arma) => {
    const s = D().weq[arma];
    return s && ARM.q && (ARM.q[arma + "." + s] || ARM.cut[arma + "." + s]) && ARM.tem(arma, s) ? s : "padrao";
  };

  // ---------- catálogo ----------
  ARM.skins = (arma) => {
    if (!ARM.meta) return [];
    const M = ARM.meta, P = M.precos, l = [{ id: "padrao", n: "PADR\xC3O", r: -1, preco: 0 }];
    const u = M.unicas[arma];
    if (u) l.push({ id: u.id, n: u.n, r: u.r, preco: P.r[u.r] || 600, unica: 1 });
    for (const c of (M.colecao && M.colecao[arma]) || []) if (ARM.q[arma + "." + c.id]) l.push({ id: c.id, n: c.n, r: c.r, preco: P.r[c.r] || 600, col: 1 });
    for (const e of ARM.est.filter((x) => x.arma === arma)) l.push({ id: e.skin, n: e.n, r: e.r, preco: e.preco, est: 1 });
    for (const k in M.kits) if (ARM.q[arma + ".kit-" + k]) l.push({ id: "kit-" + k, n: M.kits[k].n, r: -2, preco: P.kit_skin, kit: k });
    return l;
  };
  ARM.kitPreco = (k) => {
    const M = ARM.meta, armas = M.classes[M.kits[k].classe].armas.filter((a) => ARM.q[a + ".kit-" + k]);
    const falta = armas.filter((a) => !ARM.tem(a, "kit-" + k));
    return { armas, falta, cheio: armas.length * M.precos.kit_skin, preco: Math.round(falta.length * M.precos.kit_skin * M.precos.kit_desconto / 10) * 10 };
  };

  // ---------- arte: recorte do atlas ----------
  function corta(k) {
    if (ARM.cut[k]) return ARM.cut[k];
    const r = ARM.q[k];
    if (!r) return null;
    const c = document.createElement("canvas");
    c.width = r[2];
    c.height = r[3];
    const x = c.getContext("2d");
    x.imageSmoothingEnabled = false;
    x.drawImage(ARM.im, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]);
    return ARM.cut[k] = c;
  }
  ARM.corta = corta;
  ARM.img = (arma, skin, grande) => corta(arma + "." + (skin || "padrao") + (grande ? "@2" : "")) || corta(arma + ".padrao" + (grande ? "@2" : ""));
  ARM.aplicar = function () {
    if (!ARM.ok || typeof assetsReady !== "undefined" && !assetsReady) return;
    for (const id in GUNS) {
      if (!ARM.q[id + ".padrao"]) continue;
      const s = ARM.eq(id), k = id + "." + s, im = corta(k), pt = ARM.pts[k] || ARM.pts[id + ".padrao"], G = GUNS[id];
      if (!im || !pt) continue;
      G.img = im;
      G.hd = corta(k + "@2");
      G.w = im.width;
      G.h = im.height;
      G.grip = pt.grip;
      G.muz = pt.muz || [im.width - 1, pt.grip[1]];
      G.fore = pt.fore || null;
      G.skin = s;
      const d = im.getContext("2d").getImageData(0, 0, G.w, G.h).data, set = new Set();
      for (let j = 0; j < G.h; j++) for (let i = 0; i < G.w; i++) if (d[(j * G.w + i) * 4 + 3] > 40) set.add(i + "," + j);
      G.set = set;
    }
    try { if (GUNS.frag) ICONS.frag = GUNS.frag.img; } catch (e) {}
    // sombras de akimbo e afins guardadas no cache de sprites com a arte velha
    try { for (const key of Array.from(SPRC.keys())) if (/^dk\|/.test(key)) SPRC.delete(key); } catch (e) {}
  };
  // a arte velha ainda é carregada pelo jogo (GUNSPR); assim que a nova chega, troca por cima
  // armas novas da folha não têm GUNSPR: até o atlas chegar usam a arte de uma parecida (some assim que ele carrega)
  const PARECE = { quadrada: "pistol", uspb: "usp", skorpion: "smg", mp5: "smg", serrada: "shotgun", pump: "shotgun", tatica: "spas", g36: "m4", bazuca: "rocket" };
  function novas() {
    for (const id in PARECE) if (!GUNS[id] && GUNS[PARECE[id]] && WEAP[id]) GUNS[id] = Object.assign({}, GUNS[PARECE[id]], { name: WEAP[id].name });
  }
  try {
    const ig = initGuns;
    initGuns = function () { ig.apply(this, arguments); novas(); ARM.aplicar(); };
  } catch (e) {}
  try { if (GUNS.pistol) novas(); } catch (e) {}
  const im = new Image();
  im.onload = () => {
    ARM.im = im;
    fetch("media/armas/armas.json?v=" + V).then((r) => r.json()).then((j) => {
      ARM.q = j.q; ARM.pts = j.pts; ARM.meta = j.meta; ARM.ok = 1;
      try { ARM.onLoad && ARM.onLoad(); } catch (e) { console.warn("armas: est\xFAdio", e); }
      ARM.aplicar();
    }).catch((e) => console.warn("armas v29.43: json", e));
  };
  im.onerror = () => console.warn("armas v29.43: atlas não carregou");
  im.src = "media/armas/armas.png?v=" + V;

  // ---------- ARMÁRIO ----------
  const ui = { on: 0, cls: "pistolas", arma: null, skin: null, kits: 0, from: "title" };
  let R = null;
  const ICO = '<svg class="qmIco armIco" viewBox="0 0 12 8" aria-hidden="true"><path fill="currentColor" d="M0 1h10v1h2v2H5v1H4v3H1V4H0zm6 3h2v1H6z"/></svg>';
  function build() {
    if (R) return;
    R = h("div");
    R.id = "armScr";
    R.className = "screen hidden";
    R.innerHTML =
      '<div class="arBg"></div>' +
      '<div class="arTop"><b class="arTitle">ARM\xC1RIO</b><span class="arSub">skins s\xF3 mudam o visual da arma</span><span class="arCoins"><i class="ic coin"></i><b></b></span><button class="btn alt yo arBack">VOLTAR</button></div>' +
      '<div class="arTabs"></div>' +
      '<div class="arBody"><div class="arList"></div>' +
      '<div class="arStage"><div class="arName"><b></b><span></span></div><div class="arShow"><i class="arSpot"></i><canvas class="arGun"></canvas><i class="arShine"></i></div>' +
      '<div class="arInfo"></div><div class="arAct"><button class="btn yo arGo"></button></div></div>' +
      '<div class="arSkins"><div class="arSH"><button class="arSeg on" data-k="0">SKINS</button><button class="arSeg" data-k="1">KITS</button></div><div class="arSL"></div></div></div>';
    document.body.append(R);
    const eb = h("button", "btn alt yo arEstB hidden", "EST\xDADIO DE ARMAS");
    eb.onclick = () => { sfx("swap"); ARM.estudio && ARM.estudio(ui.arma); };
    R.querySelector(".arBack").before(eb);
    R.querySelector(".arBack").onclick = () => { sfx("swap"); fechar(); };
    R.querySelectorAll(".arSeg").forEach((b) => b.onclick = () => { ui.kits = +b.dataset.k; sfx("swap"); pinta(); });
    R.querySelector(".arGo").onclick = acao;
    addEventListener("keydown", (e) => { if (ui.on && e.key === "Escape") { e.preventDefault(); fechar(); } });
    addEventListener("resize", () => { if (ui.on) palco(); });
  }
  function abrir(from) {
    if (!ARM.ok) { try { UI.toast("O ARM\xC1RIO AINDA EST\xC1 CARREGANDO", "#ffb15a"); } catch (e) {} return; }
    build();
    ui.from = from || "title";
    const M = ARM.meta;
    if (!ui.arma) ui.arma = M.classes[ui.cls].armas[0];
    ui.skin = ARM.eq(ui.arma);
    try { UI.show("armScr"); } catch (e) {}
    R.classList.remove("hidden");
    ui.on = 1;
    document.body.classList.add("armOn");
    pinta();
    try { ARM.admin && ARM.admin().then((a) => R.querySelector(".arEstB").classList.toggle("hidden", !a)); } catch (e) {}
  }
  function fechar() {
    ui.on = 0;
    document.body.classList.remove("armOn");
    R.classList.add("hidden");
    ARM.aplicar();
    UI.show(ui.from === "profile" ? "profile" : "title");
  }
  ARM.abrir = abrir;
  ARM.repinta = () => { if (ui.on) pinta(); };
  ARM.ui = ui;

  function pinta() {
    const M = ARM.meta;
    R.querySelector(".arCoins b").textContent = (SAVE.d.coins | 0).toLocaleString("pt-BR");
    // classes
    const T = R.querySelector(".arTabs");
    T.innerHTML = "";
    for (const c in M.classes) {
      const b = h("button", "arTab" + (c === ui.cls ? " on" : ""), M.classes[c].n);
      b.onclick = () => { ui.cls = c; ui.arma = M.classes[c].armas[0]; ui.skin = ARM.eq(ui.arma); sfx("swap"); pinta(); };
      T.append(b);
    }
    // armas da classe
    const L = R.querySelector(".arList");
    L.innerHTML = "";
    for (const a of M.classes[ui.cls].armas) {
      if (!ARM.q[a + ".padrao"]) continue;
      const b = h("button", "arW" + (a === ui.arma ? " on" : ""));
      const c = h("canvas");
      desenha(c, ARM.img(a, ARM.eq(a), 1), 150, 46);
      b.append(c, h("b", "", (WEAP[a] || {}).name || a));
      const s = ARM.eq(a);
      if (s !== "padrao") b.append(h("i", "arTag", nomeSkin(a, s)));
      b.onclick = () => { ui.arma = a; ui.skin = ARM.eq(a); sfx("swap"); pinta(); };
      L.append(b);
    }
    R.querySelectorAll(".arSeg").forEach((b) => b.classList.toggle("on", +b.dataset.k === ui.kits));
    if (ui.kits) kits(); else skins();
    palco();
  }
  const nomeSkin = (a, s) => (ARM.skins(a).find((x) => x.id === s) || {}).n || s;
  function skins() {
    const SL = R.querySelector(".arSL");
    SL.innerHTML = "";
    for (const s of ARM.skins(ui.arma)) {
      const tem = ARM.tem(ui.arma, s.id), eq = ARM.eq(ui.arma) === s.id;
      const b = h("button", "arS" + (s.id === ui.skin ? " on" : "") + (tem ? "" : " lock"));
      const cor = s.r >= 0 ? RAR[s.r][1] : s.r === -2 ? KITC : "#6a6478";
      b.style.setProperty("--rc", cor);
      const c = h("canvas");
      desenha(c, ARM.img(ui.arma, s.id, 1), 120, 34);
      const tx = h("div", "arST");
      tx.append(h("b", "", s.n), h("small", "", s.r >= 0 ? RAR[s.r][0] + (s.unica ? " \xB7 \xDANICA" : s.est ? " \xB7 EST\xDADIO" : " \xB7 COLE\xC7\xC3O") : s.kit ? "KIT " + ARM.meta.kits[s.kit].n : "ARTE DE F\xC1BRICA"));
      const p = h("span", "arP" + (eq ? " eq" : tem ? " ok" : ""), eq ? "EQUIPADA" : tem ? "SUA" : s.preco.toLocaleString("pt-BR") + " moedas");
      b.append(c, tx, p);
      b.onclick = () => { ui.skin = s.id; sfx("swap"); skins(); palco(); };
      SL.append(b);
    }
  }
  function kits() {
    const SL = R.querySelector(".arSL"), M = ARM.meta;
    SL.innerHTML = "";
    const ks = Object.keys(M.kits).filter((k) => M.kits[k].classe === ui.cls);
    if (!ks.length) SL.append(h("p", "arVazio", "Sem kit para esta classe ainda."));
    for (const k of ks) {
      const kp = ARM.kitPreco(k), tudo = !kp.falta.length;
      const b = h("div", "arK");
      b.style.setProperty("--rc", KITC);
      b.append(h("b", "", "KIT " + M.kits[k].n), h("small", "", kp.armas.length + " skins \xB7 " + M.classes[M.kits[k].classe].n));
      const g = h("div", "arKG");
      for (const a of kp.armas) { const c = h("canvas"); desenha(c, ARM.img(a, "kit-" + k, 0), 70, 22); g.append(c); }
      b.append(g);
      const bt = h("button", "btn yo arKB" + (tudo ? " alt" : ""));
      bt.innerHTML = tudo ? "EQUIPAR O KIT" : (kp.preco < kp.cheio ? "<s>" + kp.cheio + "</s> " : "") + kp.preco.toLocaleString("pt-BR") + " moedas";
      bt.onclick = () => tudo ? equiparKit(k) : comprarKit(k, bt);
      b.append(bt);
      SL.append(b);
    }
  }
  function desenha(c, im, mw, mh, mx) {
    if (!im) { c.width = c.height = 1; return; }
    const s = Math.max(1, Math.min(mx || 4, Math.floor(mw / im.width), Math.floor(mh / im.height)));
    c.width = im.width;
    c.height = im.height;
    const x = c.getContext("2d");
    x.imageSmoothingEnabled = false;
    x.drawImage(im, 0, 0);
    c.style.width = im.width * s + "px";
    c.style.height = im.height * s + "px";
  }
  function palco() {
    if (!R) return;
    const a = ui.arma, s = ui.skin, sk = ARM.skins(a).find((x) => x.id === s) || ARM.skins(a)[0];
    const sh = R.querySelector(".arShow"), cv = R.querySelector(".arGun");
    const im = ARM.img(a, s, 1), box = sh.getBoundingClientRect();
    desenha(cv, im, Math.max(120, box.width * 0.86), Math.max(60, box.height * 0.8), 7);
    // brilho passa de novo a cada troca
    const sn = R.querySelector(".arShine");
    sn.classList.remove("go");
    void sn.offsetWidth;
    sn.classList.add("go");
    R.querySelector(".arName b").textContent = (WEAP[a] || {}).name || a;
    R.querySelector(".arName span").textContent = sk.n;
    R.querySelector(".arName span").style.color = sk.r >= 0 ? RAR[sk.r][1] : sk.r === -2 ? KITC : "#9a94a8";
    const W = WEAP[a];
    R.querySelector(".arInfo").innerHTML = W ? "<span>DANO <b>" + Math.round(W.dmg * W.pellets) + "</b></span><span>PENTE <b>" + W.mag + "</b></span><span>LOJA <b>R$" + W.price.toLocaleString("pt-BR") + "</b></span>" : "";
    const go = R.querySelector(".arGo"), tem = ARM.tem(a, s), eq = ARM.eq(a) === s;
    go.disabled = eq;
    go.classList.toggle("alt", eq);
    go.innerHTML = eq ? "EQUIPADA" : tem ? "EQUIPAR" : "COMPRAR \xB7 " + sk.preco.toLocaleString("pt-BR") + " moedas";
    go.classList.toggle("poor", !tem && (SAVE.d.coins | 0) < sk.preco);
  }
  function equipa(a, s) {
    D().weq[a] = s;
    if (s === "padrao") delete D().weq[a];
    SAVE.save();
    ARM.aplicar();
  }
  function equiparKit(k) {
    for (const a of ARM.kitPreco(k).armas) equipa(a, "kit-" + k);
    sfx("buy");
    try { UI.toast("KIT " + ARM.meta.kits[k].n + " EQUIPADO", KITC); } catch (e) {}
    ui.skin = ARM.eq(ui.arma);
    pinta();
  }
  const nega = (b, msg) => {
    sfx("deny");
    if (b) b.animate([{ transform: "translateX(-3px)" }, { transform: "translateX(3px)" }, { transform: "none" }], { duration: 160 });
    if (msg) try { UI.toast(msg, "#ff5a5a"); } catch (e) {}
  };
  // compra: com conta o servidor confere o saldo e guarda a skin; sem conta fica no aparelho
  function compra(fn, args, ids, preco, b, fim) {
    const d = D();
    if ((d.coins | 0) < preco) return nega(b, "MOEDAS INSUFICIENTES");
    const ok = (coins) => {
      if (coins != null) ECO.mirror(coins); else { d.coins -= preco; }
      ids.forEach((id) => { if (d.wsk.indexOf(id) < 0) d.wsk.push(id); });
      try { ECO.items = Array.from(new Set((ECO.items || []).concat(ids))); } catch (e) {}
      SAVE.save();
      sfx("buy");
      fim();
      pinta();
    };
    if (typeof ECO !== "undefined" && ECO.srvOn()) {
      if (b) b.disabled = true;
      NET.rpc(fn, args).then((r) => ok(r && r.coins), (e) => { if (b) b.disabled = false; nega(b, typeof ecoErr === "function" ? ecoErr(e) : "N\xC3O DEU PRA COMPRAR AGORA"); });
    } else ok(null);
  }
  function acao() {
    const a = ui.arma, s = ui.skin, sk = ARM.skins(a).find((x) => x.id === s);
    if (!sk) return;
    const b = R.querySelector(".arGo");
    if (ARM.tem(a, s)) { equipa(a, s); sfx("buy"); return pinta(); }
    const id = ARM.item(a, s);
    compra("buy_look", { p_item: id }, [id], sk.preco, b, () => { equipa(a, s); try { UI.toast(sk.n + " \xC9 SUA", sk.r >= 0 ? RAR[sk.r][1] : KITC); } catch (e) {} });
  }
  function comprarKit(k, b) {
    const kp = ARM.kitPreco(k), ids = kp.armas.map((a) => ARM.item(a, "kit-" + k));
    compra("buy_kit", { p_kit: ARM.kitId(k) }, ids, kp.preco, b, () => { for (const a of kp.armas) equipa(a, "kit-" + k); try { UI.toast("KIT " + ARM.meta.kits[k].n + " \xC9 SEU", KITC); } catch (e) {} });
  }

  // ---------- botão no menu, do lado do PERSONAGEM ----------
  function botao() {
    if ($("bArm")) return;
    const ch = $("bChar");
    if (!ch) return;
    const b = h("button", "btn alt yo");
    b.id = "bArm";
    b.innerHTML = ICO + "ARM\xC1RIO";
    if (ch.querySelector(".qmTag")) b.insertAdjacentHTML("beforeend", '<i class="qmTag hidden"></i>');
    b.onclick = () => { sfx("swap"); abrir("title"); };
    ch.after(b);
  }
  botao();
  // controle/ESC: UI.show de outras telas esconde o armário
  try {
    const sh = UI.show.bind(UI);
    UI.show = function (id) { if (id !== "armScr" && R && ui.on) { ui.on = 0; document.body.classList.remove("armOn"); R.classList.add("hidden"); } return sh(id); };
  } catch (e) {}
})();
