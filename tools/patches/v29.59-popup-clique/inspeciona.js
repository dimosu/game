/* ==== INSPECIONAR v29.59 ====
   O popup de compra da v29.50 abria sozinho perto de cada máquina, arma e porta e ficava pulando na tela no meio do
   combate. Agora perto de um objeto aparece só um ÍCONE pequeno em cima dele:
     - arma da parede: o desenho da arma        - máquina de bebida: garrafinha na cor da bebida
     - geladeira: arma com "?" em cima          - porta: porta           - mesa de upgrade: seta subindo
     - botão/alavanca/chave (criador de mapas): alavanca                 - mercador, barricada, arma no chão: o deles
   Enquanto o jogador nunca inspecionou aquele tipo de coisa, o ícone tem um "?" amarelo.
   1º toque/aperto (E, □/X do controle, tocar no ícone) = INSPECIONAR: abre o popup com tudo que ele faz, sem comprar.
   2º toque/aperto com o popup aberto = compra/usa, igual antes. Afastou: o popup fecha e volta a ser só o ícone.
   O que já se sabe fica guardado no aparelho (localStorage qz_insp): o "?" some e no lugar aparece o preço.
   Coisas de ação direta continuam de um toque só, sem popup: segurar pra pregar tábua, segurar pra levantar o
   parceiro, pegar arma do chão, pegar a arma que saiu da geladeira e abrir a loja do mercador.
   Tudo aqui é só tela de quem joga: nada vai pela rede (a compra segue o caminho de sempre, também no online). */
const INSP = (() => {
  const b = document.getElementById("bAct"), hud = document.getElementById("hud");
  if (!b || !hud || !window.BUYPOP) return null;
  const BP = window.BUYPOP;
  const fmt = (v) => "R$ " + String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  // ---------- ícones novos (pixel por código, entram no ICONS pra o paintIcon desenhar) ----------
  function cvs(w, h, f) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const x = c.getContext("2d");
    const r = (a, b2, cw, ch, col) => { x.fillStyle = col; x.fillRect(a, b2, cw, ch); };
    f(r);
    return c;
  }
  const sh = (hex, k) => {
    try { return shade(hex, k); } catch (e) { return hex; }
  };
  function garrafa(col) {
    return cvs(9, 17, (r) => {
      const d = sh(col, -0.4), l = sh(col, 0.35);
      r(3, 0, 3, 2, "#000"); r(3, 0, 3, 1, "#c9c2b0"); // tampinha
      r(2, 2, 5, 1, "#000"); r(3, 2, 3, 4, "#000"); r(4, 3, 1, 3, d); // gargalo
      r(1, 6, 7, 1, "#000"); r(0, 7, 9, 10, "#000"); // contorno do corpo
      r(1, 7, 7, 9, col); r(6, 7, 1, 9, d); r(2, 8, 1, 6, l); // corpo, sombra, brilho
      r(1, 10, 7, 3, "#f4ecd8"); r(3, 11, 3, 1, d); // rótulo
    });
  }
  const ARMA = ["..............", "kkkkkkkkkkkkk.", "kggggggggggggk", "kgGGGGGGGGGGk.", "kkkkkgggkkkk..", "....kgGk......", "....kgGk......", "....kkkk......"];
  function desenhaArma(r, ox, oy) {
    for (let j = 0; j < ARMA.length; j++) for (let i = 0; i < ARMA[j].length; i++) {
      const ch = ARMA[j][i];
      if (ch !== ".") r(ox + i, oy + j, 1, 1, ch === "k" ? "#000" : ch === "g" ? "#d5dae2" : "#8e97a4");
    }
  }
  const INT = ["..kkkkk..", ".kyyyyyk.", "kyyk.kyyk", "....kyyk.", "...kyyk..", "...kyyk..", "...kkkk..", "...kyyk..", "...kkkk.."];
  function desenhaInt(r, ox, oy) {
    for (let j = 0; j < INT.length; j++) for (let i = 0; i < INT[j].length; i++) {
      const ch = INT[j][i];
      if (ch !== ".") r(ox + i, oy + j, 1, 1, ch === "k" ? "#000" : "#ffd84a");
    }
  }
  function registra() {
    try {
      for (const id in PERKS) ICONS["insp_perk_" + id] = garrafa(PERKS[id].col || PERKS[id].glow || "#ffb15a");
      ICONS.insp_box = cvs(14, 18, (r) => { desenhaArma(r, 0, 10); desenhaInt(r, 3, 0); });
      ICONS.insp_lever = cvs(12, 15, (r) => {
        r(0, 10, 12, 5, "#000"); r(1, 11, 10, 3, "#6b7380"); r(1, 11, 10, 1, "#9aa3ae"); // base
        r(5, 9, 2, 2, "#000"); // eixo
        for (let i = 0; i < 7; i++) { r(5 + Math.round(i * 0.55), 9 - i, 2, 1, "#000"); r(5 + Math.round(i * 0.55), 9 - i, 1, 1, "#c9ced6"); }
        r(7, 0, 4, 4, "#000"); r(8, 1, 2, 2, "#e8453c"); r(8, 1, 1, 1, "#ff9a8a"); // bolinha vermelha
      });
      ICONS.insp_pap = cvs(14, 14, (r) => {
        r(0, 9, 14, 5, "#000"); r(1, 10, 12, 3, "#5a4a3a"); r(1, 10, 12, 1, "#8a7058"); // bancada
        r(5, 1, 4, 8, "#000"); r(6, 2, 2, 7, "#ffcf3a"); // haste da seta
        r(3, 3, 8, 2, "#000"); r(2, 4, 10, 1, "#000"); r(4, 3, 6, 1, "#ffcf3a"); r(5, 2, 4, 1, "#ffcf3a"); r(6, 0, 2, 2, "#000"); r(6, 1, 2, 1, "#fff2a8");
      });
    } catch (e) {}
  }
  registra();

  // ---------- regra: o que precisa inspecionar antes ----------
  const DIRETO = { item: 1, shop: 1, bar: 1, revive: 1 };
  const precisa = (it) => !!it && !DIRETO[it.k] && !(it.k === "box" && S.box && S.box.state === "ready");
  const ref = (it) => it.pk || it.b || it.d || it.sel || it.c || it.o || it.k;
  // tipo do objeto (o que fica "descoberto"): cada bebida e cada arma é uma; porta, geladeira, mesa, alavanca são um só
  function tipo(it) {
    if (it.k === "perk") return "perk:" + it.pk.id;
    if (it.k === "buy") return "buy:" + it.b.w;
    if (it.k === "door" || it.k === "box" || it.k === "pap") return it.k;
    return "int:" + it.k;
  }
  function icone(it, ai) {
    const k = it.k;
    if (k === "perk") return "insp_perk_" + it.pk.id;
    if (k === "buy") return it.b.w;
    if (k === "box") return S.box && S.box.state === "ready" ? S.box.w : "insp_box";
    if (k === "door" || k === "trava") return "door"; // trava = porta presa por um botão do mapa
    if (k === "pap") return "insp_pap";
    if (k === "shop") return "merchant";
    if (k === "bar" || k === "revive") return "hammer";
    if (k === "item") return it.sel.id;
    return "insp_lever"; // chave, trava, botão, alavanca e o que vier
  }
  function cor(it) {
    try {
      if (it.k === "perk") return PERKS[it.pk.id].glow || PERKS[it.pk.id].col;
      if (it.k === "buy") return RANKS.white.c;
      if (it.k === "item") return RANKS[it.sel.rk || "white"].c;
      if (it.k === "box") return S.box.state === "ready" ? RANKS[S.box.rk || "blue"].c : "#3ea6ff";
      if (it.k === "pap") return "#ffcf3a";
      if (it.k === "shop" || it.k === "revive") return "#7dff6a";
      if (it.k === "bar") return "#c9a46a";
      if (it.k === "trava") return "#ff5a4a";
      if (it.k === "chave") return "#c9a02a";
    } catch (e) {}
    return "#ffb15a";
  }

  // ---------- o que já foi descoberto (fica no aparelho) ----------
  let sabe = {};
  try { sabe = JSON.parse(localStorage.getItem("qz_insp") || "{}") || {}; } catch (e) { sabe = {}; }
  const conhece = (t) => !!sabe[t];
  function aprende(t) {
    if (sabe[t]) return;
    sabe[t] = 1;
    try { localStorage.setItem("qz_insp", JSON.stringify(sabe)); } catch (e) {}
  }

  // ---------- estado do popup ----------
  let aberto = null; // ref do objeto inspecionado agora
  const estaAberto = (it) => !!it && aberto != null && aberto === ref(it);
  function abre(it) {
    aberto = ref(it);
    aprende(tipo(it));
    b.classList.remove("fechado", "pop");
    void b.offsetWidth;
    b.classList.add("pop");
    try { SFX.click(); } catch (e) {}
  }
  function fecha() {
    aberto = null;
  }

  // 1º aperto inspeciona, o 2º (com o popup aberto) compra
  const di0 = doInteract;
  doInteract = function (it, held, dt) {
    if (held === "edge" && precisa(it) && !estaAberto(it)) {
      abre(it);
      return;
    }
    return di0.apply(this, arguments);
  };

  // ---------- ícone que fica em cima do objeto ----------
  const ma = document.createElement("div");
  ma.id = "actMarkA";
  const mk = document.createElement("button");
  mk.id = "actMark";
  mk.className = "hidden";
  mk.setAttribute("aria-label", "inspecionar");
  mk.innerHTML = '<span class="mi"><canvas></canvas></span><i class="mq">?</i><span class="ml"></span>';
  ma.append(mk);
  hud.append(ma);
  const $cv = mk.querySelector("canvas"), $l = mk.querySelector(".ml");
  mk.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    e.stopPropagation();
    mk.classList.add("on");
    S.input.act = true;
    S.input.actEdge = true;
  });
  const up = () => { mk.classList.remove("on"); S.input.act = false; };
  mk.addEventListener("pointerup", up);
  mk.addEventListener("pointercancel", up);
  mk.addEventListener("pointerleave", up);

  function tecla() {
    const bd = document.body;
    if (bd.classList.contains("gpOn")) return bd.classList.contains("gpXb") ? "X" : "□";
    return S.input.touch ? "" : "E";
  }
  let ultIc = "", ultL = "", pos = null, ultRef = null;
  function tick() {
    requestAnimationFrame(tick);
    const it = S.near;
    let ai = null;
    const vivo = !b.classList.contains("hidden") && S.player && S.mode === "play" && !S.shopOpen && it;
    if (vivo) { try { ai = actInfo(it); } catch (e) {} }
    if (!ai || document.body.classList.contains("hudEditing")) {
      mk.classList.add("hidden");
      if (!it) fecha();
      b.classList.toggle("fechado", !!it && !document.body.classList.contains("hudEditing") && precisa(it));
      ultRef = null;
      return;
    }
    // trocou de objeto ou ele mudou de tipo (ex.: geladeira terminou de sortear): fecha
    if (aberto != null && aberto !== ref(it)) fecha();
    if (!precisa(it)) fecha();
    const open = estaAberto(it);
    b.classList.toggle("fechado", !open && precisa(it) || !precisa(it));
    if (open) { mk.classList.add("hidden"); ultRef = null; return; }
    // ícone
    const ic = icone(it, ai);
    if (ic !== ultIc) { try { paintIcon($cv, ic, 66, 38); } catch (e) {} ultIc = ic; }
    mk.style.setProperty("--ac", cor(it));
    const novo = precisa(it) && !conhece(tipo(it));
    mk.classList.toggle("novo", novo);
    const t = tecla(), kb = t ? '<i class="mk">' + t + "</i>" : "";
    let lab;
    if (ai.hold) lab = (S.input.touch ? "SEGURE" : "SEGURE " + kb);
    else if (!precisa(it)) lab = kb + (it.k === "shop" ? (ai.main === "ABRIR A LOJA" ? "LOJA" : "FECHADA") : "PEGAR");
    else if (novo) lab = kb + "VER";
    else lab = kb + (typeof ai.price === "number" ? (ai.price ? fmt(ai.price) : "GRÁTIS") : "VER");
    if (lab !== ultL) { $l.innerHTML = lab; ultL = lab; }
    mk.classList.toggle("poor", typeof ai.price === "number" && !novo && S.player.cash < ai.price);
    // posição: em cima do objeto, segue a câmera, não sai da tela
    let wx, wy;
    try { [wx, wy] = BP.anchor(it); } catch (e) { mk.classList.add("hidden"); return; }
    const [x, y, W] = BP.toHud(wx, wy);
    const r0 = ref(it);
    if (r0 !== ultRef || !pos) { pos = [x, y]; mk.classList.remove("pop"); void mk.offsetWidth; mk.classList.add("pop"); }
    else { pos[0] += (x - pos[0]) * 0.35; pos[1] += (y - pos[1]) * 0.35; }
    ultRef = r0;
    mk.classList.remove("hidden");
    const z = parseFloat(getComputedStyle(mk).zoom) || 1, bw = mk.offsetWidth * z, bh = mk.offsetHeight * z, m = 6;
    const cx = Math.max(m + bw / 2, Math.min(W - m - bw / 2, pos[0])), cy = Math.max(bh + m, pos[1]);
    ma.style.left = Math.round(cx) + "px";
    ma.style.top = Math.round(cy) + "px";
  }
  requestAnimationFrame(tick);
  return { abre, fecha, estaAberto, precisa, tipo, conhece, esquece: () => { sabe = {}; try { localStorage.removeItem("qz_insp"); } catch (e) {} }, el: mk };
})();
window.INSP = INSP;

/* ==== LIMITE DE COR POR ARMA v29.59 ====
   Pedido do dono: a GAMBIARRA (id "ray") evolui só até ROXA, na mesa de upgrade e na aba EVOLUIR da loja.
   RK_MAX diz até onde cada arma sobe; o que vier acima (sorteio, chão, parceiro) entra já na cor máxima. */
const RK_MAX = { ray: "purple" };
window.RK_MAX = RK_MAX;
(function () {
  const ORD = { white: 0, blue: 1, purple: 2, gold: 3, diamond: 4 };
  const noTeto = (w) => !!w && !!RK_MAX[w.id] && ORD[w.rk || "blue"] >= ORD[RK_MAX[w.id]];
  const msgTeto = (w) => WEAP[w.id].name + " vai só até " + RANKS[RK_MAX[w.id]].n;
  const naMao = () => { const p = S.player; return !p || melEq(p) ? null : curW(); };
  window.RK_TETO = noTeto;
  // mesa de upgrade
  const po = papOk, pm = papMsg;
  papOk = function () { return noTeto(naMao()) ? false : po.apply(this, arguments); };
  papMsg = function () { const w = naMao(); return noTeto(w) ? msgTeto(w) : pm.apply(this, arguments); };
  // qualquer jeito de ganhar a arma respeita o teto
  const gw = giveWeapon;
  giveWeapon = function (id, rk) {
    const a = [...arguments];
    if (RK_MAX[id] && ORD[rk || "blue"] > ORD[RK_MAX[id]]) a[1] = RK_MAX[id];
    return gw.apply(this, a);
  };
  // aba EVOLUIR da loja da partida
  if (typeof SHOP_CATS !== "undefined" && SHOP_CATS.some((c) => c.k === "evo")) {
    const si = shopItems, ss = shopState, sb = shopBuy;
    const arma = (it) => (S.player.ws || []).find((x) => x && x.id === it.gid);
    shopItems = function (cat) {
      const out = si.apply(this, arguments);
      if (cat !== "evo" || !Array.isArray(out)) return out;
      for (const it of out) {
        const w = arma(it);
        if (!noTeto(w)) continue;
        it.nx = null;
        it.name = WEAP[w.id].name;
        it.desc = msgTeto(w) + ". Esta já chegou no máximo dela.";
        it.teto = 1;
      }
      return out;
    };
    shopState = function (it) {
      if (it && it.t === "evo" && noTeto(arma(it))) return { price: 0, label: "MÁX " + RANKS[RK_MAX[it.gid]].n, dis: 1 };
      return ss.apply(this, arguments);
    };
    shopBuy = function (it) {
      if (it && it.t === "evo" && noTeto(arma(it))) { try { SFX.deny(); } catch (e) {} UI.toast(msgTeto(arma(it)).toUpperCase(), RANKS[RK_MAX[it.gid]].c); return false; }
      return sb.apply(this, arguments);
    };
    // cartão: "MÁX ROXA" na cor roxa no lugar do "MÁXIMO" do diamante
    const sr = UI.shopRender;
    UI.shopRender = function () {
      const r = sr.apply(this, arguments);
      if (UI.shopTab === "evo") {
        const its = shopItems("evo"), cards = document.querySelectorAll("#shGrid .shCard");
        its.forEach((it, i) => {
          const c = cards[i], em = c && c.querySelector(".cf em");
          if (!it.teto || !em) return;
          const rk = RANKS[RK_MAX[it.gid]];
          em.textContent = "MÁX " + rk.n;
          em.style.color = rk.c;
          c.style.setProperty("--rk", rk.c);
        });
      }
      return r;
    };
  }
})();
