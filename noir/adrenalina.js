// ADRENALINA: a seringa da loja. No golpe que ia derrubar, ela se injeta sozinha: volta meia vida e o mundo inteiro fica lento por uns segundos.
// Nesse tempo dá para mirar na cabeça com calma, e soco, golpe e chute saem bem mais fortes. Quem joga perde menos velocidade que o resto.
// Com o KIT DE SOCORRO guardado: vida cheia, dura mais, e levantar parceiro leva metade do tempo. O kit não é gasto por isso.
// O tempo é contado no relógio de verdade, e não no tempo lento. Em cena e na pausa ele espera.
// A seringa não aparece no mundo: só na loja e no menu de itens.
// No online o mundo é um só: quem se injeta avisa (["qzv", "adr", segundos]) e a câmera lenta vale para todos. A força é só de quem se injetou.
"use strict";
window.ADRENA = (() => {
  const C = { vida: .5, vidaKit: 1, dura: 5, duraKit: 9, espeta: .55, fEspeta: .07, f: .3, eu: 1.7, forca: 2.5, levanta: .5 };
  let t = 0, tot = 0, meu = 0, ini = 9, run = "", el = null, bat = 0;
  const cl = (v, a, b) => v < a ? a : v > b ? b : v, temKit = (p) => !!(p && p.revive > 0 && !S.reviveUsed), leve = () => { try { return fxReduced(); } catch (e) { return false; } };
  const zera = () => { t = tot = meu = 0; ini = 9; };
  const vale = () => { if (run !== S.runId) { run = S.runId; zera(); } return t > 0 && S.mode === "play" && !(window.CINE && CINE.on) && !(window.HIST && HIST.cena); };
  function liga(s, eu) { run = S.runId; t = Math.max(t, s); tot = t; if (eu) meu = t; ini = 0; bat = 0; }
  /** a dose em si. auto = no golpe que ia derrubar */
  function dose(p, auto) {
    const k = temKit(p), s = k ? C.duraKit : C.dura; p.syr--; p.syrCd = CONFIG.syringe.cd; p.hp = Math.min(p.maxHp, Math.max(0, p.hp) + p.maxHp * (k ? C.vidaKit : C.vida));
    p.hurtT = 0; p.regenT = 1; p.iT = Math.max(p.iT || 0, .9); p.sta = Math.max(p.sta || 0, CONFIG.player.stamina.max); p.exh = false; if (auto) { S.cam.shake = Math.max(S.cam.shake, 5); for (const z of S.zs) if (z.state === "in" && !z.boss && Math.abs(z.x - p.x) < 70 && Math.abs(z.y - p.y) < 40) { z.kbv = (Math.sign(z.x - p.x) || 1) * 150; z.hurtT = .5; z.anim = "Hurt"; z.at = 0; } }
    liga(s, 1); UI.toast(k ? "ADRENALINA + KIT: VIDA CHEIA!" : "ADRENALINA!", "#7dff6a"); FXP.cura(p); try { SOM.play("dor", { vol: .7, max: 1 }); } catch (e) {} if (typeof ONL !== "undefined" && ONL.live()) CHEFEON.manda("adr", s);
  }
  /** chamada quando a vida acabou de zerar */
  function salva(p) { if (!p || p.dead || p !== S.player || !(p.syr > 0)) return false; dose(p, 1); return true; }
  /** quanto o tempo do mundo anda neste quadro; rdt é o tempo de verdade */
  function fator(rdt) {
    const v = vale(); if (!v) { pinta(0); return 1; } rdt = Math.min(.1, rdt); t -= rdt; meu = Math.max(0, meu - rdt); ini += rdt; if (t <= 0) { zera(); pinta(0); return 1; }
    if ((bat -= rdt) <= 0) { bat = .62; try { SOM.play("coracao", { cat: "hb", max: 2, vol: .9, var: 0 }); } catch (e) {} }
    pinta(cl(Math.min(ini * 5, t * 1.4), 0, 1)); const volta = cl(1 - t / .7, 0, 1); return ini < C.espeta ? C.fEspeta : C.f + (1 - C.f) * volta * volta;
  }
  /** tela: borda esverdeada que pulsa com o coração, e a cor cai um pouco */
  function pinta(a) {
    if (!a && !el) return; if (!el) { el = document.createElement("div"); el.id = "adrena"; el.style.cssText = "position:fixed;inset:0;z-index:4;pointer-events:none;background:radial-gradient(ellipse at 50% 52%,#0000 40%,#1c5a2478 72%,#06200cf0 100%)"; document.body.append(el); }
    el.style.display = a ? "" : "none"; if (a) el.style.opacity = a * (leve() ? .75 : .72 + .28 * cl(bat / .62, 0, 1));
  }
  /** velocidade a mais de quem se injetou, em relação ao mundo lento */
  const eu = () => meu > 0 && vale() && ini >= C.espeta ? C.eu : 1;
  /** quanto soco, golpe e chute multiplicam */
  const golpe = () => meu > 0 && vale() ? C.forca : 1;
  /** tempo que falta segurar para levantar parceiro: metade com o kit guardado */
  const levanta = (s, quem) => temKit(quem) && quem === S.player ? s * C.levanta : s;
  return { C, salva, dose, fator, eu, golpe, levanta, liga, zera, temKit, get t() { return t; }, get meu() { return meu; } };
})();
