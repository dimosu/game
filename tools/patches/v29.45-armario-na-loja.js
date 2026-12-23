// v29.45: ARMÁRIO dentro da LOJA DA QUEBRADA (a loja da partida, entre as ondas).
//   - botão ARMÁRIO na coluna da esquerda da loja, embaixo de SEU EQUIPAMENTO;
//   - abre o mesmo armário do menu por cima da loja; VOLTAR / ESC / bolinha do controle voltam pra loja;
//   - skin, kit e acessório trocados valem na hora (ARM.aplicar refaz arte e números a partir dos de fábrica);
//   - sozinho, o relógio da pausa para enquanto o armário está aberto; no online ele segue (o anfitrião manda)
//     e o armário fecha sozinho se a loja fechar;
//   - Enter / B / Tab não vazam pra loja enquanto o armário está aberto; Estúdio de armas some dentro da partida.
//   - online: cada um manda as skins de arma equipadas (mensagem "wsk", reenviada a cada 8 s e na hora que muda);
//     o parceiro é desenhado com as skins DELE (ARM.gunFor), sem skin conhecida = arma padrão.
//     Acessórios do parceiro ainda não vão pela rede.
//   - aba EVOLUIR na loja: as armas que você tem sobem de cor pelo MESMO preço da mesa de upgrade
//     (ARM.mesaPreco: azul->roxa 5 mil, roxa->dourada 12 mil, dourada->diamante CONFIG.pap.price), sem a alta
//     de preço da loja nem desconto de lábia; enche pente e reserva, igual à mesa.
// Uso: node tools/patches/v29.45-armario-na-loja.js index.html
const fs = require('fs');
const F = process.argv[2];
let s = fs.readFileSync(F, 'utf8');
const rep = (a, b) => {
  const c = s.split(a).length - 1;
  if (c !== 1) throw new Error('count ' + c + ' ' + a.slice(0, 80));
  s = s.split(a).join(b);
};

// armário: voltar pra loja em vez do menu, e sem Estúdio de armas no meio da partida
rep('    ARM.aplicar();\n    UI.show(ui.from === "profile" ? "profile" : "title");\n  }\n  ARM.abrir = abrir;',
  '    ARM.aplicar();\n    if (ui.from === "shop") { try { UI.shopRender(); } catch (e) {} } else UI.show(ui.from === "profile" ? "profile" : "title");\n  }\n  ARM.abrir = abrir;\n  ARM.fechar = () => { if (ui.on) fechar(); };');
rep('.then((a) => R.querySelector(".arEstB").classList.toggle("hidden", !a))',
  '.then((a) => R.querySelector(".arEstB").classList.toggle("hidden", !a || ui.from === "shop"))');

// relógio da pausa para com o armário aberto (só sozinho)
rep('  if (S.buyPhase.active) {\n    S.buyPhase.t += dt;',
  '  if (S.buyPhase.active) {\n    if (!(window.ARM && ARM.segura && ARM.segura())) S.buyPhase.t += dt;');

// arte de uma arma com uma skin qualquer (para desenhar o parceiro do online com as skins dele)
rep('  // a arte velha ainda é carregada pelo jogo (GUNSPR); assim que a nova chega, troca por cima\n',
  '  const GF = {};\n' +
  '  ARM.gunFor = function (id, s) {\n' +
  '    const k = id + "." + (s || "padrao"), G = GUNS[id];\n' +
  '    if (GF[k]) return GF[k];\n' +
  '    const im = ARM.ok && corta(k), pt = ARM.pts && (ARM.pts[k] || ARM.pts[id + ".padrao"]);\n' +
  '    if (!G || !im || !pt) return null;\n' +
  '    return (GF[k] = Object.assign({}, G, { img: im, hd: corta(k + "@2") || im, w: im.width, h: im.height, grip: pt.grip, muz: pt.muz || [im.width - 1, pt.grip[1]], fore: pt.fore || null, skin: s || "padrao" }));\n' +
  '  };\n' +
  '  // a arte velha ainda é carregada pelo jogo (GUNSPR); assim que a nova chega, troca por cima\n');

// rede: mensagem "wsk" com as skins equipadas de cada um
rep('      case "say": showSay(who, m.d); break;\n',
  '      case "say": showSay(who, m.d); break;\n      case "wsk": try { window.ARM && ARM.netSkin && ARM.netSkin(who, m.d); } catch (e) {} break;\n');
rep('    inLobby: () => !!st.id, seed:',
  '    wskSend: (d) => { if (live()) send(-1, { k: "wsk", d }); },\n    inLobby: () => !!st.id, seed:');

// botão, teclas e fechamento junto com a loja
const BLOCO = `
/* ==== v29.45: ARMÁRIO dentro da LOJA DA QUEBRADA ==== */
(function () {
  "use strict";
  const ARM = window.ARM;
  if (!ARM || !ARM.abrir || typeof UI === "undefined") return;
  const naLoja = () => !!(ARM.ui && ARM.ui.on && ARM.ui.from === "shop");
  const online = () => typeof ONL !== "undefined" && !!ONL.live && !!ONL.live();
  ARM.segura = () => naLoja() && !online();
  const st = document.createElement("style");
  st.textContent = "#shop .shBtn.shArm{display:flex;flex:0 0 auto!important;align-items:center;justify-content:center;gap:6px;width:100%;height:40px;min-height:0}" +
    ".shArm .armIco{width:18px;height:12px}";
  document.head.append(st);
  const b = document.createElement("button");
  b.className = "shBtn exit shArm";
  b.id = "shArm";
  b.innerHTML = '<svg class="armIco" viewBox="0 0 12 8" aria-hidden="true"><path fill="currentColor" d="M0 1h10v1h2v2H5v1H4v3H1V4H0zm6 3h2v1H6z"/></svg>ARM\\xC1RIO';
  b.onclick = () => { if (!S.shopOpen || UI.shutterBusy) return; try { SFX.swap(); } catch (e) {} ARM.abrir("shop"); };
  const ld = document.querySelector("#shop .shLoad");
  if (ld) ld.after(b);
  // o armário fecha junto se a loja fechar (tempo acabou, ADIANTAR, sair)
  for (const k of ["shopClose", "shopExit"]) {
    const f0 = UI[k];
    UI[k] = function () { if (naLoja()) ARM.fechar(); return f0.apply(this, arguments); };
  }
  // teclas: ESC volta pra loja; Enter/B/Tab não chegam na loja por baixo (o clique do botão em foco continua)
  addEventListener("keydown", (e) => {
    if (!naLoja()) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); ARM.fechar(); return; }
    if (["Enter", "NumpadEnter", "KeyB", "Tab", "KeyP", "Space"].includes(e.code)) e.stopImmediatePropagation();
  }, true);

  // ---------- aba EVOLUIR: mesa de upgrade dentro da loja, mesmo preço ----------
  if (ARM.mesaPreco && ARM.mesaProx && !SHOP_CATS.some((c) => c.k === "evo")) {
    SHOP_CATS.push({ k: "evo", name: "EVOLUIR" });
    const rkDe = (w) => w.rk || "blue";
    const evoItens = () => {
      const p = S.player, out = [];
      for (const w of (p && p.ws) || []) {
        if (!w || !WEAP[w.id] || out.some((x) => x.gid === w.id)) continue;
        const rk = rkDe(w), nx = ARM.mesaProx(rk), W = WEAP[w.id];
        const nome = W.name, de = (RANKS[rk] || RANKS.blue).n, para = nx ? RANKS[nx].n : "";
        const desc = nx ? de + " \u2192 " + para + ": mais dano" + (RANKS[nx].mag ? ", pente maior" : "") + " e muni\xE7\xE3o cheia. Mesmo pre\xE7o da mesa de upgrade"
          : "J\xE1 \xE9 DIAMANTE, o m\xE1ximo. Na mesa de upgrade ela recarrega com muni\xE7\xE3o diamante";
        out.push({ t: "evo", id: "evo_" + w.id, gid: w.id, name: nx ? "EVOLUIR " + nome : nome, icon: w.id, desc, rk, nx });
      }
      return out;
    };
    const si0 = shopItems;
    shopItems = function (cat) { return cat === "evo" ? evoItens() : si0.apply(this, arguments); };
    const ss0 = shopState;
    shopState = function (it) {
      if (!it || it.t !== "evo") return ss0.apply(this, arguments);
      const w = (S.player.ws || []).find((x) => x && x.id === it.gid), nx = w && ARM.mesaProx(rkDe(w));
      return nx ? { price: ARM.mesaPreco(rkDe(w)), label: "EVOLUIR" } : { price: 0, label: "DIAMANTE", dis: 1 };
    };
    const sb0 = shopBuy;
    shopBuy = function (it) {
      if (!it || it.t !== "evo") return sb0.apply(this, arguments);
      const p = S.player, w = (p.ws || []).find((x) => x && x.id === it.gid);
      if (!w) return false;
      const nx = ARM.mesaProx(rkDe(w));
      if (!nx) { SFX.deny(); return false; }
      const v = ARM.mesaPreco(rkDe(w));
      if (p.cash < v) { SFX.deny(); UI.deny(v); return false; }
      p.cash -= v;
      S.stats.spent += v;
      UI.pop(-v);
      w.rk = nx;
      const q = wst(w);
      w.mag = q.mag;
      w.res = q.res;
      p.relT = 0;
      try { SFX.power(); } catch (e) {}
      UI.toast("UPGRADE! " + WEAP[w.id].name + " " + RANKS[nx].n, RANKS[nx].c);
      p.lastBought = Math.max(0, p.ws.indexOf(w));
      p.cur = p.lastBought;
      UI.slots && UI.slots();
      return true;
    };
    // cartão com a cor de destino e de onde -> pra onde
    const sr0 = UI.shopRender;
    UI.shopRender = function () {
      const r = sr0.apply(this, arguments);
      if (UI.shopTab === "evo") {
        const its = shopItems("evo"), cards = document.querySelectorAll("#shGrid .shCard");
        its.forEach((it, i) => {
          const b = cards[i];
          if (!b) return;
          b.style.setProperty("--rk", RANKS[it.nx || it.rk].c);
          const cf = b.querySelector(".cf");
          if (cf) cf.insertAdjacentHTML("beforeend", it.nx ? '<i class="rk" style="color:' + RANKS[it.rk].c + '">' + RANKS[it.rk].n + '</i><i class="rk">\u2192</i><i class="rk" style="color:' + RANKS[it.nx].c + '">' + RANKS[it.nx].n + "</i>" : '<em style="color:' + RANKS.diamond.c + '">M\xC1XIMO</em>');
        });
        if (!its.length) $("shGrid").innerHTML = '<p class="shDesc" style="padding:10px">Compre uma arma pra poder evoluir.</p>';
      }
      return r;
    };
  }

  // ---------- online: minhas skins vão pro parceiro, as dele aparecem na mão dele ----------
  ARM.net = {};
  const okId = (v) => typeof v === "string" && /^[a-z0-9_.-]{1,48}$/.test(v);
  ARM.netSkin = function (who, d) {
    if (who == null || !d || typeof d !== "object") return;
    const m = {};
    let n = 0;
    for (const id in d) { if (n++ > 80) break; if (okId(id) && okId(d[id]) && GUNS[id] && ARM.q && ARM.q[id + "." + d[id]]) m[id] = d[id]; }
    ARM.net[who] = m;
  };
  const minhas = () => { const o = {}; try { for (const id in GUNS) { if (!ARM.q[id + ".padrao"]) continue; const s = ARM.eq(id); if (s && s !== "padrao") o[id] = s; } } catch (e) {} return o; };
  let ult = "", ultT = 0, era = 0;
  setInterval(() => {
    const on = online();
    if (!on) { if (era) { ARM.net = {}; ult = ""; } era = 0; return; }
    era = 1;
    if (!ARM.ok) return;
    const o = minhas(), j = JSON.stringify(o), t = performance.now();
    if (j === ult && t - ultT < 8000) return;
    ult = j; ultT = t;
    try { ONL.wskSend(o); } catch (e) {}
  }, 1000);
  const dp0 = drawPlayer;
  drawPlayer = function (c, p) {
    if (!p || !p.remote || !ARM.ok || !ARM.gunFor) return dp0.apply(this, arguments);
    const sk = ARM.net[p.slot] || {}, bak = {};
    for (const w of p.ws || []) {
      if (!w || !w.id || bak[w.id] || !GUNS[w.id]) continue;
      const g = ARM.gunFor(w.id, sk[w.id] || "padrao");
      if (g) { bak[w.id] = GUNS[w.id]; GUNS[w.id] = g; }
    }
    try { return dp0.apply(this, arguments); } finally { for (const k in bak) GUNS[k] = bak[k]; }
  };
})();
`;
const fim = s.lastIndexOf('</script>');
s = s.slice(0, fim) + BLOCO + s.slice(fim);
fs.writeFileSync(F, s);
console.log('ok v29.45 armário na loja');
