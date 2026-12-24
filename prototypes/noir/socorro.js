// SOCORRO: quem cai e volta do checkpoint nunca volta sem saída. Perto dele tem sempre uma caixa de munição e uma loja.
// No mapa a loja é a banquinha do Fortão, montada ao lado e aberta. Na etapa (posto, metrô, trem, túnel) é um armário de armas com a tabela dele.
"use strict";
window.SOCORRO = (() => {
  const K = 90 / 62, PRECO = 300, IMG = {}; let L = [], dono = null, lugar = "", pend = 0;
  const et = () => !!(window.ETAPA && ETAPA.on), onde = () => (et() ? "e" + ETAPA.id : "m") + S.mi, vale = () => L.length && dono === S.player && lugar === onde();
  const tex = (n) => { if (IMG[n] === undefined && typeof MOTOR !== "undefined" && MOTOR.textura) { IMG[n] = null; const i = new Image(); i.onload = () => { IMG[n] = MOTOR.textura(i); }; i.src = "prototypes/noir/pecas/etapas/" + n + ".png"; } return IMG[n] || null; };
  const armas = (p) => p.ws.filter((w) => w && WEAP[w.id] && w.res != null && WEAP[w.id].mag), cheia = (p) => armas(p).every((w) => { const s = wst(w); return w.mag >= s.mag && w.res >= s.res; }), seco = (p) => armas(p).every((w) => (w.mag || 0) + w.res < 1);
  const enche = (p) => { for (const w of armas(p)) { const s = wst(w); w.mag = Math.max(w.mag || 0, s.mag); w.res = Math.max(w.res, s.res); } p.relT = 0; };
  /** o mínimo para sair vivo: pente cheio e quatro de reserva em cada arma */
  function minimo(p) { for (const w of armas(p)) { const s = wst(w); w.mag = Math.max(w.mag || 0, s.mag); w.res = Math.max(w.res, Math.min(s.res, s.mag * 4)); } }
  /** lugares livres no chão do cômodo, do mais perto para o mais longe */
  function vaga(p, usado) {
    const m = M(), r = m.rooms.find((q) => p.x >= q.x0 && p.x < q.x1) || { x0: m.inner[0], x1: m.inner[1] }, oc = usado.slice();
    if (!et()) { for (const d of m.doors) oc.push([d.x, 50]); for (const b of m.buys) oc.push([b.x, 44]); for (const k of m.perks) oc.push([k.x + 14, 46]); for (const b of S.bars || []) oc.push([b.x, 40]); if (m.box) oc.push([m.box.x + 20, 60]); if (m.mesa) oc.push([m.mesa.x + 28, 54]); } else for (const q of ETAPA.pontos()) oc.push([q.x, 44]);
    const chao = (x) => p.y > 320 || et() || m.plats.some((q) => Math.abs(q.y - p.y) < 2 && x > q.x1 + 12 && x < q.x2 - 12);
    let livre = null; for (let d = 44; d < 420; d += 8) for (const s of et() && ETAPA.id === "trem" ? [1] : [1, -1]) { /* no trem não se volta: o vagão de trás já fechou */ const x = p.x + s * d; if (x < r.x0 + 34 || x > r.x1 - 34 || !chao(x)) continue; if (livre == null) livre = x; if (!oc.some(([a, l]) => Math.abs(a - x) < l)) return x; } return livre == null ? p.x + 30 : livre;
  }
  /** a banquinha muda para o ponto livre mais perto de quem voltou, e a dupla vem abrir */
  function banca(p) {
    const m = M(), i0 = m.rooms.findIndex((q) => p.x >= q.x0 && p.x < q.x1), salas = m.rooms.map((r, i) => i).filter((i) => i === i0 || !m.rooms[i].req || S.opened[m.rooms[i].req]).sort((a, b) => Math.abs(a - i0) - Math.abs(b - i0));
    for (const i of salas) for (const g of [60, 0]) { const xs = stallSlots(m, i, g); if (!xs.length) continue; const x = xs.reduce((a, b) => Math.abs(b + 40 - p.x) < Math.abs(a + 40 - p.x) ? b : a); S.stall = { room: i, x, y: 322, q: 0, open: 0, target: 1, move: 0, socorro: 1 }; return x + 40; }
    if (S.stall) { S.stall.target = 1; S.stall.socorro = 1; return S.stall.x + 40; } return null;
  }
  /** chamado pelo checkpoint logo depois de recolocar a pessoa */
  function chega() {
    const p = S.player; L = []; if (!p) return; dono = p; lugar = onde(); if (et() && ETAPA.id === "prologo") return; minimo(p); if (et() && ETAPA.id === "van") return; /* a van tem arsenal próprio */
    const oc = []; if (!et()) { const x = banca(p); if (x != null) oc.push([x, 112]); S.buyPhase.duration = Math.max(S.buyPhase.duration, 45); }
    const a = vaga(p, oc); L.push({ k: "bala", x: a, y: p.y, gratis: 1 }); if (et()) L.push({ k: "loja", x: vaga(p, [[a, 60]]), y: p.y });
  }
  const lamp = () => ATOR.obj("lampiao", 14, 24, (r) => { r(5, 0, 4, 2, "#4a4e54"); r(3, 3, 8, 3, "#5a3a22"); r(3, 6, 8, 11, "#ffdf9a"); r(5, 8, 4, 8, "#fff6dc"); r(2, 17, 10, 6, "#7a2a20"); });
  /** a cena de volta pode ainda estar tocando: as coisas só entram quando a pessoa já está de pé no lugar */
  function volta() { L = []; pend = 1; if (S.player) { minimo(S.player); S.player.cash = Math.max(S.player.cash || 0, 1000); } }
  function passo() { const p = S.player; if (!pend || !p || p.dead || S.mode !== "play" || !p.onGround || window.CINE && CINE.on) return; pend = 0; chega(); }
  function perto(p) { if (!vale() || window.CINE && CINE.on || p.dead) return null; let b = null, d = 30; for (const o of L) { const a = Math.abs(o.x - p.x); if (a < d && Math.abs(o.y - p.y) < 20) { d = a; b = o; } } return b && { k: "socorro", o: b, x: b.x, d }; }
  const custo = (o, p) => o.gratis || seco(p) && p.cash < PRECO ? 0 : PRECO;
  function info(it) { const p = S.player, o = it.o; if (o.k === "loja") return { icon: "crate", top: "ARMÁRIO DO FORTÃO", main: "COMPRAR ARMAS", price: null }; if (cheia(p)) return { icon: "ammo", top: "CAIXA DE MUNIÇÃO", main: "MUNIÇÃO CHEIA", price: null }; const c = custo(o, p); return { icon: "ammo", top: "CAIXA DE MUNIÇÃO", main: "RECARREGAR TUDO", price: c || null }; }
  function usa(it, h) {
    if (h !== "edge") return; const p = S.player, o = it.o; if (o.k === "loja") { p.vx = 0; return PAREDEVAN.abre(null, { mala: 1 }); } if (cheia(p)) { try { SFX.deny(); } catch (e) {} return; }
    const c = custo(o, p); if (p.cash < c) { try { SFX.deny(); } catch (e) {} UI.toast("FALTAM R$ " + (c - Math.floor(p.cash)), "#ffd84a"); return; } p.cash -= c; o.gratis = 0; enche(p); try { CINE.som.toca("arma"); } catch (e) {}
  }
  function desenha(PL, LZ, tempo) {
    passo(); if (!vale()) return; const T = PONTE.G.tex; for (const o of L) { const t = o.k === "bala" ? tex("caixa-municao") : T["armario-arma"] || tex("armario-tunel"); if (!t) continue; const x = o.x * K, y = (322 - o.y) * K, h = o.k === "bala" ? 30 : 104; PL.push(ATOR.quad(t, x, y, -6, 0, { ay: 0, e: h / t.h, rug: .85, cor: [1.05, 1.05, 1.05, 0] }));
      const q = lamp(); PL.push(ATOR.quad(q, x + (o.k === "bala" ? 6 : 0), y + h - 1, -5, 0, { ay: 0, e: 17 / q.h, cor: [1.5, 1.35, 1.1, .5] })); LZ.push({ x, y: y + h + 8, z: 30, r: o.k === "bala" ? 110 : 140, c: [1, .74, .4], i: 1.7 + Math.sin(tempo * 2.3) * .08 }); }
  }
  return { volta, chega, minimo, perto, info, usa, desenha, get L() { return vale() ? L : []; } };
})();
