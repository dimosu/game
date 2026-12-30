// ARSENAL: o que cada um carrega e como usa. Mochila = duas armas grandes. Coldre = a arma pequena vira duas.
// Cada golpe tem o próprio som. Sem bala, o percussor bate seco e a mão vai para a arma mais forte que ainda tem munição.
// Arma de chefe só entra na loja depois que um chefe largou. O ajudante pega do chão a mesma arma sem tirar a sua.
"use strict";
window.PORTE = (() => {
  const P_ = () => S.player, um = (id) => oneHand(id), camp = () => { try { return HIST.camp(); } catch (e) { return false; } };
  // ---------- armas que só o chefe tem ----------
  const DONO = { adega: "spas", lava: "m249", quadra: "deagle", laje: "dragunov", cristo: "barrett", copa: "m60", lapa: "bazuca" }, SO = new Set(Object.values(DONO)), CH = "noirArsenal";
  const ganhas = () => { try { return new Set((localStorage.getItem(CH) || "").split(",").filter(Boolean)); } catch (e) { return new Set(); } };
  const presa = (id) => SO.has(id) && !ganhas().has(id);
  function ganhou(id) { if (!presa(id)) return; const g = ganhas(); g.add(id); try { localStorage.setItem(CH, [...g].join()); } catch (e) {} UI.toast(WEAP[id].name + " LIBERADA NA LOJA", "#ffd84a"); }
  const doChefe = () => { const id = camp() && DONO[M().id]; return id ? [id] : null; };
  // ---------- força da arma ----------
  const forca = (w) => { const W = WEAP[w.id]; if (!W) return 0; const s = wst({ id: w.id, rk: w.rk }), d = s.dmg * W.pellets; return d / Math.max(s.rate, .2) + d * .6; };
  const temBala = (w) => !!w && (w.mag > 0 || w.res > 0);
  /** acabou a munição da arma da mão: vai para a mais forte que ainda atira, esteja na mão ou na mochila */
  function melhor(p, atual) {
    const L = [[p.ws[0], 0], [p.ws[1], 1], [p.bag, "bag"]].filter(([w]) => w && w !== atual && temBala(w)).sort((a, b) => forca(b[0]) - forca(a[0])), q = L[0];
    if (!q) { UI.toast("SEM MUNIÇÃO", "#ff7a55"); selectSlot(2); return; }
    if (q[1] === "bag") { ACESS.troca(1); return; } p.swapT = 0; selectSlot(q[1]);
  }
  // ---------- coldre ----------
  /** o par soma o pente das duas. Vale para a arma de quem tem o coldre, não para a do ajudante */
  const par = (w) => { const p = typeof S !== "undefined" && S.player; return !!(p && p.coldre && !p.comFaca && w && !w.so && !(w.res > 5000) && WEAP[w.id] && um(w.id)); };
  const lamina = (p) => p.melee === "faca" || p.melee === "facao";
  function ajusta(p) { for (const w of p.ws) if (w && um(w.id)) { const s = wst(w); if (w.mag > s.mag) { w.res = Math.min(s.res, w.res + w.mag - s.mag); w.mag = s.mag; } } }
  /** apertar de novo o número da arma que já está na mão: duas armas, ou arma e faca */
  function repete(p, i) {
    const w = p.ws[i]; if (!p.coldre || !w || !um(w.id) || p.swapT > 0) return false; if (!p.comFaca && !lamina(p)) { UI.toast("COMPRE UMA FACA PARA USAR COM A " + WEAP[w.id].name, "#c9b891"); return true; }
    p.comFaca = p.comFaca ? 0 : 1; ajusta(p); p.relT = 0; p.swapT = .3; SFX.swap(); UI.toast(p.comFaca ? WEAP[w.id].name + " E " + MELEE[p.melee].name : "DUAS " + WEAP[w.id].name, "#ffd84a"); return true;
  }
  /** com a faca na outra mão, quem chega perto leva a faca em vez da coronhada */
  function facada(p) { if (!lamina(p)) { p.comFaca = 0; return; } melee(); p.fireT = Math.max(p.fireT, p.melT); }
  const IT = { t: "ac", id: "ac_coldre", name: "COLDRE DUPLO", price: 3500, desc: "a arma pequena vira duas: pistola, MAC-10, UZI e Skorpion atiram com as duas mãos. Segure o botão direito e uma arma fica naquele alvo enquanto a outra segue a mira. Aperte de novo o número dela para trocar uma das armas pela faca" };
  function icone() { const c = document.createElement("canvas"); c.width = c.height = 24; const x = c.getContext("2d"), r = (a, b, w, h, k) => { x.fillStyle = k; x.fillRect(a, b, w, h); }; r(1, 4, 22, 3, "#4a3018"); r(1, 4, 22, 1, "#7a5430"); r(10, 3, 4, 5, "#c9a24a"); for (const a of [3, 14]) { r(a, 7, 7, 11, "#5f3f22"); r(a, 7, 2, 11, "#7d5733"); r(a + 1, 18, 4, 3, "#3b2614"); r(a + 1, 5, 5, 3, "#1c1e23"); r(a + 1, 5, 5, 1, "#59606c"); } return c; }
  ICONS[IT.id] = icone(); IT.icon = IT.id;
  // ---------- loja ----------
  const si = shopItems, ss = shopState, sb = shopBuy, ralph = () => { try { return localStorage.getItem("noirRalph") === "1"; } catch (e) { return false; } };
  shopItems = function (cat) { if (cat === "pet" && !ralph() && !S.petTier) return []; const L = si.apply(this, arguments); return cat === "gear" ? L.concat(IT) : L; };
  shopState = function (it) {
    const st = ss.apply(this, arguments); if (!it) return st; if (it.id === IT.id) { const j = !!P_().coldre; return { price: IT.price, owned: j ? 1 : 0, label: j ? "JÁ TEM" : "COMPRAR", dis: j }; }
    if (it.t === "gun" && presa(it.id) && !owns(it.id)) return Object.assign({}, st, { label: "SÓ COM O CHEFE", dis: true }); return st;
  };
  shopBuy = function (it) { const ok = sb.apply(this, arguments); if (ok && it && it.id === IT.id) { const p = P_(); p.coldre = 1; p.comFaca = 0; UI.toast("COLDRE DUPLO NO JEITO", "#ffd84a"); try { FXP.som("k_veste", p.x, .8, { rev: 0 }); } catch (e) {} } return ok; };
  // ---------- som de cada arma branca ----------
  const base = (p) => { const m = MELEE[p.melee]; return m && m.modelo && MELEE[m.modelo] ? m.modelo : p.melee; };
  const AR = { taco: ["ar_madeira", .9], faca: ["ar_faca", .6], facao: ["ar_facao", .8], lanca: ["ar_ferro", .6], machado: ["ar_pesado", .8, 1.15], katana: ["ar_espada", .8], marreta: ["ar_pesado", 1] };
  const HIT = { taco: ["g_bate_madeira", 1], soco: ["soco", 1], faca: ["faca", .85, 1.12], facao: ["g_bate_facao", .9], lanca: ["g_bate_ferro", .85], machado: ["g_bate_machado", 1], katana: ["g_bate_espada", .9], marreta: ["g_bate_marreta", 1.1] };
  const toca = (q, o) => !!(q && window.SOM && SOM.play(q[0], Object.assign({ vol: q[1], rate: q[2] || 1, var: .06 }, o)));
  const corta = (p) => { const q = AR[base(p)]; return !!q && toca(["g_" + q[0], q[1], q[2]], { cat: "swing", max: 2 }); };
  const bate = (p, pan) => { if (!toca(HIT[base(p)], { pan, cat: "mel", max: 3 })) SFX.melee(MELEE[p.melee].type, pan); };
  // ---------- ajudante ----------
  const SOBRA = [];
  /** o jogador pegou uma arma: a mesma ainda serve ao ajudante que não tinha chegado nela */
  function sobra(it) { if ((S.bots || []).some((b) => b.bot && !b.remote && !b.out)) SOBRA.push({ id: it.id, rk: it.rk, x: it.x, y: it.y, gy: it.gy, rest: 1, t: 0, bots: it.bots || [], np: 0, run: S.runId }); if (SOBRA.length > 4) SOBRA.shift(); }
  const serve = (b, it) => it.rest && it.np <= 0 && !(it.bots || []).includes(b.id) && forca(it) > forca(b.ws[b.cur]) * 1.1;
  /** arma melhor caída por perto: vai buscar. Devolve o destino, ou nulo */
  function busca(b, p, dá) {
    if (p.down > 0 || S.zs.some((z) => z.state === "in" && Math.abs(z.x - b.x) < 70 && Math.abs(z.y - b.y) < 30)) return null; let m = null, d = 230;
    for (const it of [...(S.items || []), ...SOBRA]) { const a = Math.abs(it.x - b.x); if (a < d && Math.abs(it.y - b.y) < 20 && serve(b, it) && !wallBetween(b.x, it.x, b.y) && (!window.CASAS || CASAS.junto(b, p))) { d = a; m = it; } } if (!m) return null;
    if (d < 20) { (m.bots = m.bots || []).push(b.id); dá(b, m.id); b.ws[1].rk = m.rk || "blue"; b.ws[1].mag = wst(b.ws[1]).mag; b.pegaT = S.t + .35; UI.toast(b.name + " PEGOU " + WEAP[m.id].name, "#9ad8ff"); try { SFX.swap(); } catch (e) {} return null; }
    return { x: m.x, y: m.y, gy: m.y, plat: b.plat, onGround: true };
  }
  /** a arma que ele achou é melhor que a que ia comprar */
  const melhorQue = (w, id) => !!w && forca(w) >= forca({ id, rk: "white" });
  function passo(dt) {
    for (let i = SOBRA.length; i--;) if ((SOBRA[i].t += dt) > 14 || SOBRA[i].run !== S.runId) SOBRA.splice(i, 1);
    const p = P_(); if (!p) return; if (p.comFaca && !lamina(p)) p.comFaca = 0; let on = false; try { on = !!ONL.live(); } catch (e) {} if (on) return;
    for (const b of S.bots || []) { if (b.out || b.down > 0) continue;
      for (const d of S.cashD || []) if (d.rest && Math.abs(d.x - b.x) < 18 && Math.abs(d.y - b.y) < 20 && !(d.bots || (d.bots = [])).includes(b.id)) { d.bots.push(b.id); b.cash += d.v; }
      for (const w of S.pows || []) if (!w.got && POWS[w.k] && Math.abs(w.x - b.x) < 14 && Math.abs(w.y + 30 - b.y) < 24) { w.got = 1; takePow(w); UI.toast(b.name + " PEGOU PRA GENTE", "#9ad8ff"); } }
  }
  /** golpe de outra pessoa na partida online: o som da arma dela */
  const deOutro = (a, k) => { if (a !== P_()) corta({ melee: k }); };
  return { DONO, deOutro, presa, ganhou, doChefe, forca, melhor, par, repete, facada, corta, bate, sobra, busca, melhorQue, passo, ralph };
})();
