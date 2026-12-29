// ACESSÓRIOS da banca: mira laser, pente estendido e mochila. E o APARAR: coronhada ou chute no instante do golpe anula o dano e deixa o zumbi tonto.
"use strict";
window.ACESS = (() => {
  const K = 90 / 62, cl = (v, a, b) => v < a ? a : v > b ? b : v; let tG = -9;
  const IT = [
    { t: "ac", id: "ac_laser", name: "MIRA LASER", price: 2500, desc: "um ponto vermelho mostra onde a bala vai. Espalha metade em qualquer arma, até o fim da partida" },
    { t: "ac", id: "ac_pente", name: "PENTE ESTENDIDO", price: 3000, desc: "a arma que está na mão ganha metade a mais de balas no pente" },
    { t: "ac", id: "ac_mochila", name: "MOCHILA", price: 4000, desc: "leva duas armas grandes e uma pequena, e metade a mais de munição de reserva. A tecla B troca as duas grandes" }];
  const P_ = () => S.player, tem = (id) => { const p = P_(), w = p && curW(); return id === "ac_laser" ? !!p.laser : id === "ac_mochila" ? !!p.mochila : !!(w && w.ext); };
  function icone(id) {
    const c = document.createElement("canvas"); c.width = c.height = 24; const x = c.getContext("2d"), r = (a, b, w, h, k) => { x.fillStyle = k; x.fillRect(a, b, w, h); };
    if (id === "ac_laser") { r(3, 10, 13, 6, "#22252b"); r(3, 10, 13, 2, "#4a505c"); r(5, 16, 4, 3, "#15171b"); r(16, 12, 2, 2, "#ff3b2e"); for (let i = 18; i < 24; i += 2) r(i, 12, 1, 2, "#ff3b2e"); }
    else if (id === "ac_pente") { r(8, 2, 8, 6, "#3c424d"); r(8, 8, 8, 6, "#2d323b"); r(7, 14, 8, 7, "#22262d"); r(9, 0, 6, 2, "#d9a441"); for (let i = 4; i < 20; i += 4) r(9, i, 1, 2, "#6c7482"); }
    else { r(5, 4, 14, 17, "#313d28"); r(5, 4, 14, 3, "#4b5a3a"); r(7, 12, 10, 7, "#1c2418"); r(8, 13, 8, 2, "#4b5a3a"); r(9, 1, 6, 3, "#1c2418"); r(11, 15, 2, 2, "#c9a24a"); }
    return c;
  }
  function compra(id) {
    const p = P_(); if (id === "ac_laser") p.laser = 1; else if (id === "ac_pente") { const w = curW(); w.ext = 1; w.mag = wst(w).mag; } else { p.mochila = 1; for (const w of p.ws) if (w) w.res = Math.min(wst(w).res, Math.round(w.res * 1.5)); veste(); }
    try { FXP.som(id === "ac_mochila" ? "k_mochila" : "k_liga", p.x, .8, { rev: 0 }); } catch (e) {} UI.toast(IT.find((i) => i.id === id).name + (id === "ac_mochila" ? ": TECLA B TROCA A ARMA" : " NO JEITO"), "#ffd84a");
  }
  let vestida = 0; // G.P é emprestado a cada boneco do quadro: guardar aqui, senão a roupa inteira era remontada 60 vezes por segundo
  const veste = () => { const G = window.PONTE && PONTE.G; if (!G || !G.RP) return; const q = P_() && P_().mochila ? 1 : 0; G.P.mochila = q; if (vestida !== q) { vestida = q; try { G.RP.atualiza(); } catch (e) { console.warn("mochila", e); } } };
  /** guarda na mochila a arma que cairia no chão */
  function guarda(w) { const p = P_(); if (!p || !p.mochila || p.bag || !w || oneHand(w.id)) return false; /* a mochila é da arma grande: a pequena tem o lugar dela */ p.bag = w; UI.toast(WEAP[w.id].name + " FOI PARA A MOCHILA (B)", "#ffd84a"); return true; }
  function troca() { const p = P_(); if (S.mode !== "play" || !p || !p.mochila || !p.bag || p.dead || p.down > 0 || window.CINE && CINE.on) return; const s = 0, w = p.ws[s]; p.ws[s] = p.bag; p.bag = w || null; p.cur = s; p.relT = 0; p.swapT = .55; try { FXP.som("k_mochila", p.x, .7, { rev: 0 }); } catch (e) {} }
  // ---------- aparar ----------
  /** true = golpe aparado. Só vale contra quem está na frente e perto */
  function apara() {
    const p = P_(); if (!p || S.t - tG > .26 || p.down > 0) return false; const L = S.zs.filter((z) => z.state !== "dead" && Math.abs(z.x - p.x) < 58 && Math.abs(z.y - p.y) < 30 && (z.x - p.x) * p.face > -8); if (!L.length) return false; tG = -9; p.iT = Math.max(p.iT || 0, .35);
    for (const z of L) if (!z.boss && !z.vil) { z.stun = Math.max(z.stun || 0, 1.3); z.stag = Math.max(z.stag || 0, .5); z.swing = 0; z.vx = p.face * 90; } else z.stag = Math.max(z.stag || 0, .25);
    const z = L[0], x = (p.x + z.x) / 2; S.slow = 1; S.slowT = Math.max(S.slowT || 0, .1); S.cam.shake = Math.max(S.cam.shake, 5); try { GOLPES.estilhaco(x, p.y - 40, 9, [8, 6, 2.4]); FXP.som("soco", x, .9, { rev: 0 }); dtxt(z, "APAROU", "#ffd84a"); } catch (e) {} return true;
  }
  addEventListener("keydown", (e) => { if (e.repeat || typeof S === "undefined" || S.mode !== "play") return; if (e.code === "KeyV" || e.code === "KeyF") { if (S.t - tG > .55) tG = S.t; } if (e.code === "KeyB") troca(); }, true);
  // ---------- laser ----------
  function desenha(PL, LZ) {
    const p = P_(); if (!p) return; veste(); if (!p.laser || S.mode !== "play" || p.dead || p.down > 0 || p.cur === 2 || p.relT > 0 || p.swapT > 0 || p.ges || window.CINE && CINE.on) return; const w = curW(); if (!w || WEAP[w.id].proj) return; const c = PONTE.cano(p); if (!c) return;
    const m = c.muz, a = c.a, dx = Math.cos(a), dy = Math.sin(a); if (!isFinite(m[0]) || !isFinite(m[1])) return; let d = 520; try { d = Math.min(d, wallT(m[0], m[1], dx, dy)); } catch (e) {}
    for (const z of S.zs) { if (z.state === "dead") continue; const u = (z.x - m[0]) * dx + (z.y - (z.h || 60) * .5 - m[1]) * dy; if (u > 6 && u < d && Math.abs((z.x - m[0]) * dy - (z.y - (z.h || 60) * .5 - m[1]) * dx) < (z.h || 60) * .45) d = u - 4; }
    const X = (x) => x * K, Y = (y) => (322 - y) * K, x1 = m[0] + dx * d, y1 = m[1] + dy * d; PONTE.G.linha.push({ x: X((m[0] + x1) / 2), y: Y((m[1] + y1) / 2), z: 13, s: .35, c: [5, .35, .25], a: .3, dx: X(x1) - X(m[0]), dy: Y(y1) - Y(m[1]) }); if (d < 515) LZ.push({ x: X(x1), y: Y(y1), z: 16, r: 26, c: [1, .1, .06], i: 3 });
  }
  // ---------- banca ----------
  const si = shopItems, ss = shopState, sb = shopBuy; IT.forEach((i) => { i.icon = i.id; ICONS[i.id] = icone(i.id); });
  shopItems = function (cat) { const L = si.apply(this, arguments); return cat === "gear" ? L.concat(IT) : L; };
  shopState = function (it) { const st = ss.apply(this, arguments); if (!it || it.t !== "ac") return st; const j = tem(it.id); return { price: st.price, owned: j ? 1 : 0, label: j ? "JÁ TEM" : "COMPRAR", dis: j }; };
  shopBuy = function (it) { const ok = sb.apply(this, arguments); if (ok && it && it.t === "ac" && IT.some((i) => i.id === it.id)) compra(it.id); return ok; };
  return { apara, guarda, troca, desenha, icone, compra, tem, IT, res: () => typeof S !== "undefined" && S.player && S.player.mochila ? 1.5 : 1 };
})();
