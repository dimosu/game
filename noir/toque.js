// TOQUE: botões da tela no celular, no estilo noir. Os botões são os mesmos do jogo (mesmos ids, então o editor de HUD continua valendo);
// aqui mudam o lugar, o tamanho e o desenho, e entram os que o HUD noir não tinha no toque: AÇÃO, pausa, mapa, adiantar, trocar de arma e de granada.
// Tudo mede em --k (1 = tela de 390 px de altura). Só vale com o dedo: no mouse, no teclado e no controle nada muda.
"use strict";
(() => {
  const $ = (i) => document.getElementById(i), B = document.body, H = window.NHUD, T = $("touch"); if (!H || !T || typeof HUD_ELS === "undefined") return;
  const ico = (d) => '<svg class="tqI" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>";
  const IC = {
    bReload: ico('<path d="M19.5 12a7.5 7.5 0 1 1-2.4-5.5"/><path d="M19.8 3.4v4h-4"/><path d="M10.2 15v-4.2L12 8.6l1.8 2.2V15z"/>'),
    bSwap: ico('<path d="M4 8.5h14l-3.4-3.4"/><path d="M20 15.500H6l3.400 3.400"/>'),
    bMelee: ico('<path d="M6.500 11V8.200a1.600 1.600 0 0 1 3.200 0V7a1.600 1.600 0 0 1 3.200 0v.7a1.600 1.600 0 0 1 3.200 0v1a1.500 1.500 0 0 1 3 0V13c0 3.600-2.400 6-6 6s-5.300-1.700-6.600-4.200L5 12.500a1.500 1.500 0 0 1 1.500-1.500l3.500 2.500"/>'),
    bNade: ico('<ellipse cx="11" cy="15" rx="5" ry="5.500"/><path d="M9 9.500V7h4v2.500M13 7h3.500l2 4.500"/><circle cx="7.300" cy="6.500" r="1.700"/>'),
    bKick: ico('<path d="M6 3.500l1.500 7 5.500 3.500 6.500-.5c1.500 0 2 2.500.5 3l-8.500 2.500-8-5.500L4 4"/><path d="M17 5.500l2-1.500M18.500 9l2.500-.3"/>'),
    bDodge: ico('<circle cx="15.500" cy="5" r="1.900"/><path d="M14 9l-4 3.500 3.500 3-1.500 5M10 12.500L6.500 11M14 9l3 3 3-.5M13.500 15.500l-5 3.500"/><path d="M2.500 7.500h5M2 15.500h3.500"/>'),
    bSyr: ico('<path d="M17 3l4 4M19 5l-3.500 3.500M13 6l5 5M14.500 7.500l-8.500 8.500V18h2l8.500-8.500M6 18l-3 3M10 12l2 2"/>'),
    bJump: ico('<path d="M12 20V6M6 11.500L12 5.500l6 6"/>'),
    bRev: ico('<path d="M12 20s-7.500-4.600-7.500-10A4.200 4.200 0 0 1 12 7.500 4.200 4.200 0 0 1 19.500 10c0 5.400-7.500 10-7.500 10z"/><path d="M12 10v5M9.500 12.500h5"/>'),
    acao: ico('<path d="M9 12V5.200a1.500 1.500 0 0 1 3 0V11M12 10.500a1.500 1.500 0 0 1 3 0v1M15 11.300a1.500 1.500 0 0 1 3 0V15c0 3.500-2.300 5.800-5.600 5.800-2.700 0-4.200-1.200-5.400-3.300l-2.200-3.800c-.7-1.300 1-2.300 2-1.200L9 14.500"/>'),
    pausa: ico('<path d="M9 6v12M15 6v12"/>'), radio: ico('<path d="M8 8V2M6 8h12v13H6zM9 11h6v4H9zM9.500 18h1M13.500 18h1"/>')
  };
  const st = document.createElement("style"); st.textContent = `
#nhDica,#nhGran,#nhArma .sl button{font:inherit;letter-spacing:inherit;color:inherit;text-align:inherit}#nhGran,#nhArma .sl button{background:none;border:0;padding:0;text-shadow:inherit}#nhGran{font-size:14px}#nhArma .sl button{border-bottom:1px solid #0000;padding-bottom:3px}
body.tq{--tqL:max(14px,var(--sal));--tqR:max(14px,var(--sar));--tqB:var(--sab,0px)}
body.tq .tbtn,body.tq .stick{font-family:Jost,"Century Gothic","Futura","Segoe UI",sans-serif}
body.tq .stick{--stk:calc(112px*var(--k));border:1px solid #d9bd7c4d!important;background:radial-gradient(circle,#0a080640 55%,#0a08061a)!important;bottom:calc(22px*var(--k) + var(--tqB))!important}
body.tq #stickL{left:calc(var(--tqL) + 14px*var(--k))}body.tq #stickR{right:calc(var(--tqR) + 56px*var(--k))}
body.tq .stick .knob{width:calc(46px*var(--k));height:calc(46px*var(--k));margin:calc(-23px*var(--k)) 0 0 calc(-23px*var(--k));background:#e6d3a029;border:1px solid #e6d3a08c;box-shadow:none}
body.tq .stick.on{border-color:#e6b64c99!important}body.tq .stick.run .ring{border-color:#e6b64c99;border-width:2px}body.tq .stick.fire .ring{border-color:#c2503699;border-width:2px}body.tq .stick .sl{display:none!important}
body.tq .tbtn:not(.hidden){display:grid}body.tq .tbtn{width:calc(var(--d,48px)*var(--k))!important;height:calc(var(--d,48px)*var(--k))!important;place-items:center;padding:0;border:1px solid #d9bd7c66;border-radius:50%;background:#0a08068f;color:#ecdcb4;box-shadow:none;filter:none;touch-action:none;-webkit-tap-highlight-color:transparent;overflow:visible}
body.tq .tbtn .tqI{display:block;width:54%;height:54%;margin:0;image-rendering:auto;shape-rendering:auto}body.tq .tbtn>svg:not(.tqI),body.tq .tbtn>canvas{display:none!important}body:not(.tq) .tqI,body:not(.tq) .tq0{display:none!important}
body.tq #bJump{font-size:0!important}
body.tq #touch .tbtn .lb,body.tq #bJump::before,body.tq .tbtn .tqL{position:absolute;left:50%;top:calc(100% + 2px);transform:translateX(-50%);margin:0;font:500 max(9px,calc(9.500px*var(--k)))/1.1 Jost,"Century Gothic","Segoe UI",sans-serif!important;letter-spacing:.1em!important;color:#d8c8a4;opacity:.8;white-space:nowrap;text-shadow:0 1px 3px #000,0 0 5px #000!important;pointer-events:none;text-transform:uppercase}
body.tq #bJump::before{content:"PULAR"}body.noStickLabels #touch .tbtn .lb,body.noStickLabels #bJump::before{display:none!important}
body.tq .tbtn:active,body.tq .tbtn.on{background:#d9bd7c59;border-color:#ecd9ac}
body.tq #touch .tbtn>b:not(.rvN){position:absolute;left:auto;right:-3px;top:-4px;bottom:auto;transform:none;min-width:16px;height:16px;padding:0 3px;box-sizing:border-box;border-radius:8px;background:#d9bd7c;color:#120d07;font:700 11px/16px Jost,"Segoe UI",sans-serif!important;text-align:center;text-shadow:none}
body.tq #bNade.none,body.tq #bSyr.none{display:none}body.tq.hudEditing #bNade.none,body.tq.hudEditing #bSyr.none{display:grid}
body.tq #bReload{--d:52px;right:calc(var(--tqR) + 17px*var(--k));bottom:calc(136px*var(--k) + var(--tqB))}
body.tq #bReload.rel{border-color:#e6b64c;background:conic-gradient(#e6b64c73 calc(var(--p,0)*1turn),#0a08068f 0)}body.tq #bReload.need{border-color:#ff7a55;color:#ff9a78}
body.tq #bMelee{right:var(--tqR);bottom:calc(64px*var(--k) + var(--tqB));right:calc(var(--tqR) - 2px)}
body.tq #bNade{right:calc(var(--tqR) + 88px*var(--k));bottom:calc(162px*var(--k) + var(--tqB))}
body.tq #bKick{right:calc(var(--tqR) + 160px*var(--k));bottom:calc(134px*var(--k) + var(--tqB))}
body.tq #bDodge{right:calc(var(--tqR) + 188px*var(--k));bottom:calc(64px*var(--k) + var(--tqB))}
body.tq #bSwap{right:calc(var(--tqR) + 22px*var(--k));bottom:calc(210px*var(--k) + var(--tqB))}
body.tq #bSyr{right:calc(var(--tqR) + 94px*var(--k));bottom:calc(224px*var(--k) + var(--tqB))}
body.tq #bJump{--d:54px;left:calc(var(--tqL) + 142px*var(--k))!important;bottom:calc(70px*var(--k) + var(--tqB))!important}
body.tq #tqAcao,body.tq #bRev{--d:62px;right:auto;left:calc(var(--tqL) + 88px*var(--k));bottom:calc(152px*var(--k) + var(--tqB))}body.tq #bRev{left:calc(var(--tqL) + 8px*var(--k));border-color:#a8bb6a;color:#c8dc8e;background:#1a2010b0}body.tq #touch #bRev .lb{color:#c8dc8e}
body.tq #tqAcao{border-color:#e6b64c;color:#f3d27c;background:#1c1408c9;box-shadow:0 0 16px #e6b64c40}body.tq #tqAcao .tqL{color:#f3d27c;opacity:1;font-size:max(10px,calc(11px*var(--k)))!important}body.tq.hudEditing #tqAcao.hidden{display:grid!important}
body.tq #tqAcao.nao{border-color:#c25036;color:#ff9a78;box-shadow:none}body.tq #tqAcao.nao .tqL{color:#ff9a78}
body.tq #tqPausa,body.tq #tqMapa{--d:38px;top:calc(8px + var(--sat,0px));right:var(--tqR);border-color:#d9bd7c40;background:#0a080666}body.tq #tqMapa{right:calc(var(--tqR) + 38px*var(--k) + 10px)}
body.tq #tqPula{position:absolute;pointer-events:auto;top:calc(8px + var(--sat,0px));right:calc(var(--tqR) + 76px*var(--k) + 22px);height:calc(38px*var(--k));padding:0 14px;border:1px solid #a8bb6a99;border-radius:99px;background:#0a080699;color:#d3e0a4;font:500 max(11px,calc(12px*var(--k)))/1 Jost,"Segoe UI",sans-serif;letter-spacing:.12em;touch-action:none}body.tq #tqPula:active{background:#a8bb6a40}
body.cinema #touch *{pointer-events:none!important}
body.tq #nh{--hm:var(--tqL);text-shadow:0 1px 2px #000}body.tq #nhTx span,body.tq #nhLeg{text-shadow:0 1px 2px #000}
body.tq #nhArma .sl button{pointer-events:auto;touch-action:none}
body.tq #nhGran.tqN{pointer-events:auto}
body.tq #nhMis{display:none}
body.tq #nh #nhRumo.d{top:max(34%,138px);right:calc(var(--tqR) + 148px*var(--k))}
body.tq #nhLeg{width:calc(340px*var(--k));font-size:max(13px,calc(14px*var(--k)));line-height:1.3}
body.tq #wt.mini{height:calc(92px*var(--k));left:calc(50% - 228px*var(--k));bottom:auto;top:calc(8px + var(--sat,0px) + 58px*var(--k))}body.tq.tqMin #wt.mini{display:none}
body.tq.tqMin #nhLeg{width:calc(206px*var(--k))}
body.tq #nhDica{pointer-events:auto;touch-action:none}body.tq #nhDica *{pointer-events:none}
body.tq.noir #hud #topC{top:calc(70px + var(--sat,0px))}body.tq.noir #hud #topC #pickList:not(.hidden),body.tq.noir #hud #topC #pickList:not(.hidden) *{visibility:visible!important;pointer-events:auto!important}
body.tq.noir #hud #onSay{left:auto;right:var(--tqR);top:calc(40px + 38px*var(--k) + var(--sat,0px));align-items:flex-end}body.tq.noir #hud #onSay>button{width:auto;padding:0 8px;height:26px}body.tq #vanP nav{bottom:calc(54px*var(--k) + var(--tqB))}body.tq:has(#bRev:not(.hidden)) #nhRumo.e{display:none!important}body.tq #nhGran .ser{display:none}
body.tq.hudEditing #strip,body.tq.hudEditing #topC,body.tq.hudEditing #pauseBar,body.tq.hudEditing #strip *,body.tq.hudEditing #topC *,body.tq.hudEditing #pauseBar *{visibility:hidden!important}`; document.head.append(st);
  // desenho novo dentro dos botões que já existem
  for (const id of ["bReload", "bSwap", "bMelee", "bNade", "bKick", "bDodge", "bSyr", "bRev"]) $(id).insertAdjacentHTML("afterbegin", IC[id]); $("bJump").insertAdjacentHTML("beforeend", IC.bJump);
  const bot = (id, nome, h, c = "tbtn") => { const b = document.createElement("button"); b.id = id; b.type = "button"; b.className = c + " tq0"; b.tabIndex = -1; b.setAttribute("aria-label", nome); b.innerHTML = h; T.append(b); return b; };
  const ac = bot("tqAcao", "Ação", IC.acao + '<span class="tqL">USAR</span>', "tbtn hidden"), pa = bot("tqPausa", "Pausar", IC.pausa), ma = bot("tqMapa", "Rádio, missões e mapa", IC.radio), pu = bot("tqPula", "Adiantar a onda", "ADIANTAR ▸", "hidden"); ac.dataset.hud = "tqAcao";
  const toque = (e) => { e.preventDefault(); e.stopPropagation(); S.input.touch = true; };
  // AÇÃO: o botão e o aviso em cima do objeto fazem a mesma coisa que o E do teclado, inclusive segurar. Quem solta é a janela: o aviso é refeito com o dedo em cima dele
  let dedo = null; const solta = (e) => { if (dedo === null || e && e.pointerId !== dedo) return; dedo = null; S.input.act = false; ac.classList.remove("on"); };
  for (const b of [ac, $("nhDica")]) b.addEventListener("pointerdown", (e) => { toque(e); dedo = e.pointerId; S.input.act = S.input.actEdge = true; ac.classList.add("on"); });
  addEventListener("pointerup", solta, true); addEventListener("pointercancel", solta, true); addEventListener("blur", () => solta());
  pa.addEventListener("click", () => $("pauseBtn").onclick()); ma.addEventListener("click", () => UI.phoneOpen()); pu.addEventListener("click", () => { if (!$("pauseBar").classList.contains("hidden")) $("bSkip").onclick(); });
  $("nhGran").addEventListener("pointerdown", (e) => { toque(e); GRAN.prox(); });
  // armas: tocar escolhe, puxar para cima larga no chão
  let puxa = null; $("nhArma").addEventListener("pointerdown", (e) => { const b = e.target.closest(".sl button"); if (!b) return; toque(e); const i = [...b.parentNode.children].indexOf(b); if (i === 3) { if (window.ACESS) ACESS.troca(); return; } if (i === 2 || S.player.ws[i]) S.input.slot = i; puxa = { id: e.pointerId, y: ROTL.a ? rotPt(e.clientX, e.clientY)[1] : e.clientY, i }; });
  addEventListener("pointerup", (e) => { if (!puxa || puxa.id !== e.pointerId) return; const p = puxa; puxa = null; if (p.i < 2 && S.mode === "play" && S.player.ws[p.i] && p.y - rotPt(e.clientX, e.clientY)[1] > 70) dropGun(p.i); }, true);
  addEventListener("pointercancel", () => { puxa = null; }, true);

  const VERBO = { door: "ABRIR", rolo: "ABRIR", perk: "COMPRAR", buy: "COMPRAR", box: "COMPRAR", pap: "MELHORAR", shop: "LOJA", bar: "PREGAR", item: "PEGAR", revive: "LEVANTAR", casa: "ENTRAR" };
  const ANTES = HUD_ELS.slice(), VELHOS = { topC: 1, pauseBar: 1, roundBox: 1, dMid: 1, slots: 1, nadeChip: 1, pauseBtn: 1 }; let on = null, kk = "";
  const poe = (e, c, v) => { if (e.classList.contains(c) !== v) e.classList.toggle(c, v); };
  /** liga e desliga o conjunto, e refaz a medida quando a tela muda */
  function ajusta() {
    const v = !!(window.PONTE && PONTE.pronto && !PONTE.erro && S.input.touch), k = Math.max(.8, Math.min(1.45, Math.min(LH() / 390, LW() / 700))).toFixed(3), kq = (k * (camCel() ? camCel().hud : 1)).toFixed(3); // kq = tamanho desenhado
    if (k !== kk) { kk = k; B.style.setProperty("--k", kq); B.classList.toggle("tqMin", LW() / k < 760); }
    if (v === on) return; on = v; B.classList.toggle("tq", v);
    HUD_ELS.length = 0; for (const e of ANTES) if (!v || !VELHOS[e[0]]) HUD_ELS.push(e); const i = TOUCH_IDS.indexOf("tqAcao"); if (v) { HUD_ELS.push(["tqAcao", "Ação"]); if (i < 0) TOUCH_IDS.push("tqAcao"); } else if (i >= 0) TOUCH_IDS.splice(i, 1);
    try { HUDL.apply(); zonesFit(); } catch (e) { console.warn("toque", e); }
  }
  let ch = "";
  function tick() {
    if (!on) return; const p = S.player, it = S.near, ai = p && !p.dead && !S.shopOpen && it && it.k !== "revive" ? actInfo(it) : null; poe(ac, "hidden", !ai); if (!ai) { if (dedo !== null && ac.classList.contains("on") && !S.near) solta(); }
    else { const caro = typeof ai.price === "number" && p.cash < ai.price, tx = ai.hold ? "SEGURE" : it.k === "box" && S.box && S.box.state === "ready" ? "PEGAR" : VERBO[it.k] || "USAR", c = tx + caro; if (c !== ch) { ch = c; ac.querySelector(".tqL").textContent = tx; } poe(ac, "nao", caro); }
    { const t = window.PRECHEFE && PRECHEFE.on ? "ENFRENTAR ▸" : "ADIANTAR ▸"; if (pu.textContent !== t) pu.textContent = t; } poe(pu, "hidden", $("pauseBar").classList.contains("hidden") || pausaPresa()); poe($("nhGran"), "tqN", Object.keys(p && p.nades || {}).filter((k) => p.nades[k] > 0).length > 1);
  }
  const t0 = H.tick; H.tick = function () { t0.apply(this, arguments); try { tick(); } catch (e) { if (!H._tq) { H._tq = 1; console.warn("toque", e); } } };
  setInterval(ajusta, 250); addEventListener("resize", () => setTimeout(ajusta, 30)); ajusta(); window.TOQUE = { ajusta, get on() { return on; } };
})();
