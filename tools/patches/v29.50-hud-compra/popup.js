/* ==== HUD DE COMPRA v29.50 ====
   O aviso de compra deixa de ser uma faixa cortada com "..." no topo da tela e vira um POPUP que sai do próprio objeto:
   da máquina de bebida, da arma na parede, da porta, da geladeira, da mesa de upgrade, do mercador, da barricada.
   - O cartão nasce em cima do objeto (com um bico apontando pra ele) e acompanha a câmera.
   - Mostra o texto inteiro: nome, o que faz (efeito completo do perk, números da arma, o que a porta libera...),
     etiquetas curtas (VIDA +60%, 2 ARMAS...), o preço e uma linha de situação: "APERTE E", "TOQUE AQUI PRA COMPRAR",
     "FALTA R$ 300", "JÁ TEM".
   - Continua sendo o mesmo botão #bAct: no celular tocar no popup compra/usa, como antes.
   - Cor da borda = cor do objeto (cor da bebida, cor da raridade da arma, laranja nas portas, azul na geladeira).
   - Editor de HUD: enquanto edita, o popup fica parado no topo (o editor mexe só no bloco do topo). */
const BUYPOP = (() => {
  const b = document.getElementById("bAct"), hud = document.getElementById("hud"), cv = document.getElementById("game");
  if (!b || !hud || !cv) return null;
  // casca: âncora sem tamanho, posicionada em px no espaço do HUD; o cartão fica dentro, centrado e por cima dela
  const anc = document.createElement("div");
  anc.id = "actPop";
  hud.append(anc);
  anc.append(b);
  b.insertAdjacentHTML("beforeend",
    '<span class="adesc"></span><span class="achips"></span>' +
    '<span class="afoot"><span class="aprice"></span><span class="astat"></span></span><span class="atail"></span>');
  const $d = b.querySelector(".adesc"), $c = b.querySelector(".achips"), $p = b.querySelector(".aprice"), $s = b.querySelector(".astat");
  const fmt = (v) => "R$ " + String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const pct = (a) => (a >= 1 ? "+" : "") + Math.round((a - 1) * 100) + "%";
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // ---------- texto de cada tipo de objeto ----------
  function rankDelta(de, para) {
    const A = RANKS[de || "blue"], B = RANKS[para];
    const out = ["DANO " + pct(B.dmg / A.dmg)];
    if ((B.mag || 1) > (A.mag || 1)) out.push("PENTE " + pct((B.mag || 1) / (A.mag || 1)));
    if ((B.rel || 1) < (A.rel || 1)) out.push("RECARGA " + pct((B.rel || 1) / (A.rel || 1)));
    if ((B.pierce || 0) > (A.pierce || 0)) out.push("ATRAVESSA +" + ((B.pierce || 0) - (A.pierce || 0)));
    return out;
  }
  function gunChips(id, rk) {
    const W = WEAP[id], st = wst({ id, rk: rk || "white" });
    const out = ["DANO " + Math.round(st.dmg) + (W.pellets > 1 ? " x" + W.pellets : ""), "PENTE " + st.mag, Math.round(60 / st.rate) + " TIROS/MIN"];
    if (W.splash || W.proj === "rocket" || W.proj === "fogo") out.push("EXPLODE");
    if (st.pierce) out.push("ATRAVESSA " + st.pierce);
    return out;
  }
  const KIND = { pistol: "PISTOLA", smg: "SUBMETRALHADORA", shotgun: "ESCOPETA", rifle: "FUZIL", sniper: "PRECISÃO", lmg: "METRALHADORA PESADA", rocket: "LANÇADOR", ray: "ARMA ESTRANHA" };
  function extra(it, ai) {
    const p = S.player, k = it.k, o = { desc: "", chips: [], acc: "#ffb15a", own: 0, tip: "" };
    if (k === "perk") {
      const P = PERKS[it.pk.id], n = Object.keys(PERKS).filter((x) => p.perks[x]).length;
      o.desc = "Efeito: " + P.desc + ". Vale até você cair.";
      o.chips = [P.fx, "BEBIDAS " + n + "/" + Object.keys(PERKS).length];
      o.acc = P.glow || P.col;
      o.top = "MÁQUINA DE BEBIDA";
    } else if (k === "buy") {
      const id = it.b.w, own = owns(id), W = WEAP[id];
      if (own) {
        o.desc = "Você já tem essa. Compra só a munição: enche o pente e a reserva.";
        o.chips = ["MUNIÇÃO CHEIA"];
      } else {
        const sl = W.slot === "sec" ? 0 : 1, r = p.ws[sl];
        o.desc = (KIND[W.kind] || "ARMA") + " da parede, sai BRANCA. " + (r && r.id !== id ? "Troca pela " + WEAP[r.id].name + " que está na mão." : "Evolui na mesa de upgrade.");
        o.chips = gunChips(id, "white");
      }
      o.acc = RANKS.white.c;
      o.top = own ? "MUNIÇÃO DA PAREDE" : "ARMA DA PAREDE";
    } else if (k === "door") {
      o.desc = "Paga uma vez e a passagem fica aberta pro resto da partida. Mais espaço, mais janelas de zumbi.";
      o.acc = "#ffb15a";
    } else if (k === "box") {
      if (S.box.state === "ready") {
        o.desc = "Saiu da geladeira! Pega antes de sumir (" + Math.max(0, Math.ceil(9 - S.box.t)) + " s).";
        o.chips = gunChips(S.box.w, S.box.rk);
        o.acc = RANKS[S.box.rk || "blue"].c;
      } else {
        o.desc = "Sorteia uma arma pesada que a loja não vende: ROJÃO 12 TIROS, GAMBIARRA, RPG-7, BAZUCA, M60... Sai AZUL e evolui na mesa.";
        o.chips = ["SORTEIO", "SAI AZUL"];
        o.acc = "#3ea6ff";
      }
    } else if (k === "pap") {
      const w = typeof curW === "function" ? curW() : null;
      if (w && ai.rk && /^EVOLUIR/.test(ai.main || "")) {
        o.desc = "Sua " + WEAP[w.id].name + " sobe de " + RANKS[w.rk || "blue"].n + " pra " + RANKS[ai.rk].n + " e volta com a munição cheia.";
        o.chips = rankDelta(w.rk, ai.rk);
        o.acc = RANKS[ai.rk].c;
      } else if (ai.rk === "diamond") {
        o.desc = "Arma diamante já está no máximo: aqui ela recarrega com munição diamante.";
        o.acc = RANKS.diamond.c;
      } else {
        o.desc = "Empunhe uma arma pra evoluir: azul → roxa → dourada → diamante. Cada degrau dá mais dano.";
        o.acc = "#ffcf3a";
      }
    } else if (k === "shop") {
      o.desc = S.buyPhase.active ? "Armas, munição, colete, granadas e EVOLUIR. Só abre na pausa entre as ondas." : "O mercador só abre na pausa entre as ondas.";
      o.acc = "#7dff6a";
    } else if (k === "bar") {
      o.desc = "Segure pra pregar tábua na janela. Cada tábua segura os zumbis e paga R$ 10 (até o limite da janela).";
      o.acc = "#c9a46a";
    } else if (k === "revive") {
      o.desc = "Segure perto do parceiro até a barra encher pra ele voltar pra briga.";
      o.acc = "#7dff6a";
    } else if (k === "item") {
      const g = it.sel;
      o.desc = "Arma no chão. " + (ai.top || "");
      o.chips = gunChips(g.id, g.rk);
      o.acc = RANKS[g.rk || "white"].c;
    }
    return o;
  }

  // ---------- onde fica o objeto (ponto de cima dele, em coordenadas do mundo) ----------
  function anchor(it) {
    const p = S.player, m = M(), k = it.k;
    try {
      if (k === "perk") return [it.pk.x + 14, it.pk.y - 96];
      if (k === "buy") return [it.b.x, (it.b.cy != null ? it.b.cy : it.b.y - 60) - 9];
      if (k === "door") return [it.d.x, it.d.y - (G0 - DOORTOP) - 10];
      if (k === "box") return [m.box.x + BOX_W / 2, m.box.y - BOX_H - 6];
      if (k === "pap") return [papX() + 28, G0 - 58];
      if (k === "shop") return [S.stall.x + 40, G0 - 96];
      if (k === "bar") return [it.b.x + (it.b.dir ? it.b.dir * 12 : 0), it.b.y - (it.b.h || 44) - 6];
      if (k === "revive") return [it.b.x, it.b.y - 62];
      if (k === "item") return [it.sel.x, it.sel.y - 16];
    } catch (e) {}
    return [p.x, p.y - 72];
  }

  // ---------- desenho ----------
  let lastK = "", pos = null, fresh = 1, lastIt = null;
  function keyLabel() {
    const bd = document.body;
    if (bd.classList.contains("gpOn")) return bd.classList.contains("gpXb") ? "X" : "□";
    return "E";
  }
  function render(it, ai) {
    const p = S.player, o = extra(it, ai), price = typeof ai.price === "number" ? ai.price : null;
    const touch = !!S.input.touch, poor = price != null && p.cash < price;
    let stat;
    if (ai.hold) stat = touch ? "SEGURE AQUI" : 'SEGURE <i class="akey">' + keyLabel() + "</i>";
    else if (poor) stat = '<b class="no">FALTA ' + fmt(price - p.cash) + "</b>";
    else if (price != null) stat = touch ? "TOQUE AQUI PRA COMPRAR" : 'APERTE <i class="akey">' + keyLabel() + "</i> PRA COMPRAR";
    else stat = touch ? "TOQUE AQUI" : 'APERTE <i class="akey">' + keyLabel() + "</i>";
    const key = [it.k, ai.main, ai.top, price, poor, stat, o.desc, o.chips.join("|")].join("~");
    b.style.setProperty("--ac", o.acc);
    if (key === lastK) return;
    lastK = key;
    if (o.top) b.querySelector("small").textContent = o.top;
    $d.textContent = o.desc;
    $d.style.display = o.desc ? "" : "none";
    $c.innerHTML = o.chips.map((t) => "<i>" + esc(t) + "</i>").join("");
    $c.style.display = o.chips.length ? "" : "none";
    $p.innerHTML = price != null ? (price ? fmt(price) : "GRÁTIS") : ai.price ? esc(ai.price) : "";
    $p.style.display = $p.innerHTML ? "" : "none";
    $p.classList.toggle("poor", poor);
    $s.innerHTML = stat;
    b.classList.toggle("poor", poor);
  }
  // mundo -> px dentro do HUD (vale com a tela girada do ROTL e com o deslocamento vertical do VIEW)
  function toHud(wx, wy) {
    const rc = typeof rectL === "function" ? rectL(cv) : cv.getBoundingClientRect(), rh = typeof rectL === "function" ? rectL(hud) : hud.getBoundingClientRect();
    const cx = S.camX != null ? S.camX : S.cam.x;
    return [rc.left - rh.left + (wx - cx) * rc.width / VW, rc.top - rh.top + wy * rc.height / VH, rh.width, rh.height];
  }
  function tick() {
    requestAnimationFrame(tick);
    if (b.classList.contains("hidden") || !S.player || S.mode !== "play") { lastIt = null; fresh = 1; return; }
    if (document.body.classList.contains("hudEditing")) { anc.classList.add("edit"); anc.style.left = "50%"; anc.style.top = "86px"; return; }
    anc.classList.remove("edit");
    const it = S.near;
    if (!it) return;
    let ai = null;
    try { ai = actInfo(it); } catch (e) {}
    if (!ai) return;
    try { render(it, ai); } catch (e) {}
    const [wx, wy] = anchor(it);
    const [x, y, W] = toHud(wx, wy);
    // muda de objeto: o popup nasce de novo em cima dele (animação de saída da máquina)
    const same = lastIt && lastIt.k === it.k && (lastIt.pk || lastIt.b || lastIt.d || lastIt.sel) === (it.pk || it.b || it.d || it.sel);
    if (!same) { fresh = 1; b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); }
    lastIt = it;
    if (fresh || !pos) pos = [x, y];
    else { pos[0] += (x - pos[0]) * 0.35; pos[1] += (y - pos[1]) * 0.35; }
    fresh = 0;
    // não deixa o cartão sair da tela: segura dentro e o bico continua apontando pro objeto
    const bw = b.offsetWidth * (parseFloat(getComputedStyle(b).zoom) || 1), bh = b.offsetHeight * (parseFloat(getComputedStyle(b).zoom) || 1);
    const m = 8, cx = Math.max(m + bw / 2, Math.min(W - m - bw / 2, pos[0]));
    const z0 = parseFloat(getComputedStyle(b).zoom) || 1, cy = Math.max(bh + 14 * z0 + m, pos[1]);
    anc.style.left = Math.round(cx) + "px";
    anc.style.top = Math.round(cy) + "px";
    const z = parseFloat(getComputedStyle(b).zoom) || 1;
    b.style.setProperty("--tx", Math.round(Math.max(-bw / 2 + 14, Math.min(bw / 2 - 14, pos[0] - cx)) / z) + "px");
    b.classList.toggle("below", cy > pos[1] + 2);
  }
  requestAnimationFrame(tick);
  return { extra, anchor, toHud, el: b, anc };
})();
window.BUYPOP = BUYPOP;

/* ==== LOJA DA PARTIDA v29.50: miniaturas no mesmo tamanho ====
   Antes cada arma era desenhada em escala inteira da arte dela (x3), então a MAC-10 ficava minúscula e as escopetas
   gigantes. Agora cada miniatura é encaixada na mesma caixa do cartão: ocupa até 80% da largura e 70% da altura,
   o que bater primeiro, sempre com pixel nítido. */
(function () {
  if (typeof UI === "undefined" || !UI.shopRender) return;
  function encaixa() {
    for (const c of document.querySelectorAll("#shGrid .shCard .ci canvas")) {
      const box = c.parentElement, bw = box.clientWidth, bh = box.clientHeight;
      if (!bw || !bh || c.width < 2) continue;
      const k = Math.min(bw * 0.8 / c.width, bh * 0.7 / c.height);
      c.classList.add("fit");
      c.style.setProperty("width", Math.round(c.width * k) + "px", "important");
      c.style.setProperty("height", Math.round(c.height * k) + "px", "important");
    }
  }
  const r0 = UI.shopRender;
  UI.shopRender = function () {
    const r = r0.apply(this, arguments);
    encaixa();
    requestAnimationFrame(encaixa);
    return r;
  };
  addEventListener("resize", () => { if (S.shopOpen) requestAnimationFrame(encaixa); });
  UI.shopFit = encaixa;
})();
