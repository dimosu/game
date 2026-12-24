// SOM DOS GOLPES: cada ataque de chefe tem o próprio som gravado (media/sfx/n_xx_*.mp3, gerado em noir/arte/golpes).
// Um lugar só decide: olha o que o chefe está fazendo e toca na hora certa. Chefe novo = mais linhas na tabela.
"use strict";
window.GSOM = (() => {
  // "chefe:golpe" toca ao começar | "chefe:golpe#" a cada repetição | "chefe:golpe#2" só na repetição 2. Valor: [som, volume, atraso em segundos]
  const T = {
    "ad:corta3#": ["ad_corte", 1], "ad:risca": ["ad_risca", 1, .45], "ad:disco#": ["ad_disco", 1], "ad:serra": ["ad_placa", .8], "ad:varre#": ["ad_varre", 1], "ad:esmaga#": ["ad_esmaga", 1], "ad:lanca#": ["ad_lanca", 1],
    "lv:joga": ["lv_pneu", 1], "lv:bate": ["lv_soco", 1], "lv:fogo#": ["lv_fogo", 1],
    "qd:grita#": ["qd_grito", 1], "qd:lista": ["qd_lista", .7], "qd:recibo#1": ["qd_papel", 1],
    "cp:onda#": ["cp_onda", 1], "cp:cospe#1": ["cp_cospe", 1], "cp:agarra": ["cp_agarra", 1],
    "mo:pancada#": ["mo_pancada", 1], "mo:barriga#1": ["mo_salto", .9], "mo:barriga#2": ["mo_queda", 1], "mo:coroa#": ["mo_coroa", 1], "mo:garrafas#": ["mo_garrafa", .7], "mo:rolo": ["mo_rolo", 1, .6], "mo:descarga#": ["mo_descarga", 1], "mo:chama#": ["mo_bloco", 1],
    "do:soco#": ["do_soco", .9], "do:punho#1": ["do_punho", 1, .35], "do:martelo#1": ["do_punho", .6], "do:martelo#2": ["do_martelo", 1], "do:martelo#3": ["do_martelo", .9], "do:cabo#1": ["do_cabo", 1], "do:apagao#": ["do_apagao", 1],
    "ob:clarao": ["ob_flash", .9],
    "ag:facas#": ["ag_faca", .9, .14], "ag:chute#1": ["ag_chute", 1, .06], "ag:revolver": ["ag_arma", .8], "ag:fuzil": ["ag_maleta", .8], "ag:granada#1": ["ag_granada", .9, .12], "ag:laser#1": ["ag_mira", .8], "ag:drone#1": ["ag_drone", .9],
    "me:gatling": ["me_gira", .8], "me:misseis#": ["me_missil", .9], "me:serra#2": ["me_serra", 1], "me:corta#": ["me_corta", 1], "me:pisao#": ["me_pisao", 1], "me:investida#1": ["me_investe", 1],
    "tr:raio#": ["tr_raio", 1] };
  // Observador e Capitão usam os sons do jogo antigo no instante exato: aqui o som antigo daquele golpe vira o gravado
  const B = {
    ob: { claw: { whoosh: "ob_garra" }, dash: { rush: "ob_investe" }, slam: { slam: "ob_pisao" }, throw: { whoosh: "ob_joga" }, vanish: { summon: "ob_some" }, leap: { slam: "ob_pula", rush: 0 }, spikes: { whoosh: "ob_espinho" }, beam: { rush: "ob_laser", summon: 0 }, summon: { summon: "ob_chama" } },
    ca: { gren: { whoosh: "ca_granada" }, charge: { rush: "ca_carga" }, recruit: { summon: "ca_apito", whoosh: 0 }, smoke: { summon: "ca_fumaca" }, mortar: { whoosh: "ca_morteiro" }, melee: { whoosh: "ca_golpe" }, mines: { whoosh: "ca_mina" }, strike: { summon: "ca_ataque" } } };
  let ulti = 0; const ant = {}, fila = [], hist = []; let carregou = {};
  const toca = (k, v, x) => { hist.push(k); if (hist.length > 60) hist.shift(); try { return CINE.som.grava(k, v, x); } catch (e) { return false; } };
  const carrega = (p) => { if (carregou[p]) return; carregou[p] = 1; try { Object.keys(SOM.idx).filter((k) => k.startsWith("n_" + p + "_")).forEach((k) => SOM.load(k)); } catch (e) { carregou[p] = 0; } };
  const solta = (k, x) => { const t = T[k]; if (t) t[2] ? fila.push({ t: t[2], n: t[0], v: t[1], x }) : toca(t[0], t[1], x()); };
  /** um chefe: em que golpe está e quantas vezes já bateu */
  function olha(p, st, n, x) {
    carrega(p); const a = ant[p] || (ant[p] = { st: "", n: 0 }); st = st || ""; n = +n || 0; if (st !== a.st || n < a.n) { const novo = st !== a.st; a.st = st; a.n = 0; if (novo && st) solta(p + ":" + st, x); }
    while (a.n < n) { a.n++; solta(p + ":" + st + "#" + a.n, x); solta(p + ":" + st + "#", x); }
  }
  let pneus = 0, lendo = 0, preso = 0;
  function passo(dt) {
    for (let i = fila.length; i--;) if ((fila[i].t -= dt) <= 0) { const o = fila.splice(i, 1)[0]; toca(o.n, o.v, o.x()); }
    const V = window.VILOES && VILOES.V, q = V && V.z, X = (z) => () => z.x;
    if (q && q.state !== "dead") {
      const e = q.ex || {}; if (V.id === "adega") olha("ad", V.st, V.n, X(q)); else if (V.id === "lava") { olha("lv", e.st || (V.st === "bate" ? "bate" : ""), e.st ? e.n : 0, X(q)); const n = V.pn ? V.pn.length : 0; if (n > pneus) solta("lv:joga", X(q)); pneus = n; }
      else if (V.id === "quadra") { olha("qd", e.st, e.n, X(q)); if (V.lendo > 0 && !(lendo > 0)) solta("qd:lista", X(q)); lendo = V.lendo; } else if (V.id === "copa") { olha("cp", e.st, e.n, X(q)); if (V.agarra > 0 && !(preso > 0)) solta("cp:agarra", X(q)); preso = V.agarra; } else if (V.id === "lapa") olha("mo", e.st, e.n, X(q)); }
    const A = window.AGENTE && AGENTE.A, G = window.MECHA && MECHA.A, b = S.boss; if (A && A.z) olha("ag", A.st, A.n, X(A.z)); if (G) olha("me", G.st, G.n, X(G));
    if (b && b.state !== "dead") { if (b.bs === "dono") olha("do", b.ex && b.ex.st, b.ex && b.ex.n, X(b)); else if (!b.vil) { if (b.cap) carrega("ca"); else olha("ob", b.bs, 0, X(b)); } }
    for (const z of S.zs) if (z.vil === "trem" && z.ex) olha("tr", z.ex.st, z.ex.n, X(z));
  }
  for (const f of ["whoosh", "rush", "slam", "summon"]) { const o = SFX[f]; if (typeof o !== "function") continue; SFX[f] = function (...a) { const b = S.boss, m = b && b.state !== "dead" && !b.vil && b.bs && b.bs !== "dono" && B[b.cap ? "ca" : "ob"][b.bs]; if (m && f in m && (f !== "whoosh" || a[0] === true) && SOM.has("n_" + (b.cap ? "ca_golpe" : "ob_garra"))) { const g = performance.now(); if (m[f] && g - ulti > 120) { ulti = g; toca(m[f], 1, b.x); } return; } return o.apply(this, a); }; }
  /** o estalo provisório sai quando o golpe já tem som gravado */
  const cala = (n) => /^k_(corta|liga|lasca)$/.test(n) && !!(window.SOM && SOM.idx && SOM.idx.n_ad_corte);
  return { passo, cala, T, B, hist };
})();
