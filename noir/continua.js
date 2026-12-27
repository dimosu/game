// CONTINUA: a tela que aparece quando um capítulo termina. Depois de ITENS RECEBIDOS ela mostra o que a pessoa ganhou, quanto disso veio
// do bônus da história, e o próximo capítulo com CONTINUAR A HISTÓRIA. Também dá o CONTINUAR do menu para quem parou entre dois capítulos.
// Não tem regra de jogo: os prêmios são os cartões de LOOT (com conta, quem paga é o servidor) e o capítulo é o de HIST.CAP.
"use strict";
window.CONTINUA = (() => {
  const $ = (i) => document.getElementById(i), n = (v) => String(Math.round(v || 0)).replace(/\B(?=(\d{3})+$)/g, ".");
  const st = document.createElement("style"); st.textContent = `
#hiSegue{position:fixed;inset:0;z-index:57;display:none;overflow:hidden;background:#07080c;color:#e9dfc6;font-family:var(--hf,Jost,"Century Gothic",Futura,sans-serif);text-shadow:0 1px 6px #000}#hiSegue.on{display:block}
#hiSegue>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:60% 40%}#hiSegue>i{position:absolute;inset:0;background:linear-gradient(90deg,#07080cf5 0,#07080ce0 38%,#07080c70 68%,#07080c33 100%),linear-gradient(0deg,#07080cd0 0,#07080c00 45%)}
#hiSegue .hsC{position:relative;box-sizing:border-box;height:var(--tela);max-width:760px;display:flex;flex-direction:column;justify-content:safe center;gap:clamp(8px,2.6vh,26px);padding:max(12px,3vh,env(safe-area-inset-top)) 20px max(12px,3vh,env(safe-area-inset-bottom)) max(5vw,20px,env(safe-area-inset-left));overflow-y:auto}
#hiSegue .hsC>*{flex:none}#hiSegue small{display:block;font-size:clamp(14px,1.9vh,19px);letter-spacing:.06em;color:#c9b27a}#hiSegue h2,#hiSegue h3{margin:0;font-weight:500;letter-spacing:.04em;line-height:1.12;text-wrap:balance}#hiSegue h2{font-size:clamp(20px,3.6vh,38px);color:#e9dfc6}#hiSegue h3{font-size:clamp(25px,5.8vh,62px);color:#f3e3b8}
#hiSegue .hsP{display:flex;flex-wrap:wrap;gap:4px clamp(18px,3vw,40px)}#hiSegue .hsP div{font-size:clamp(14px,1.9vh,18px);color:#b9ab8b}#hiSegue .hsP b{display:block;font-size:clamp(22px,4.2vh,44px);line-height:1.1;font-weight:500;color:#f0e2c0;font-variant-numeric:tabular-nums}
#hiSegue p{margin:0;font-size:clamp(14px,2.1vh,20px);line-height:1.42;color:#cdbf9f;max-width:56ch}#hiSegue .hsB:not(:empty){color:#e6b45a;margin-top:4px}
#hiSegue .hsR{display:flex;flex-wrap:wrap;gap:10px}#hiSegue button{font:inherit;font-size:clamp(15px,2.2vh,21px);letter-spacing:.06em;min-height:46px;padding:8px 22px;cursor:pointer;color:#e2d5b6;background:#0b0c10b0;border:1px solid #7a6334;border-radius:2px}#hiSegue button.hsGo{background:#c98a2e;border-color:#c98a2e;color:#140d04;font-weight:600;padding-inline:34px}#hiSegue button:is(:hover,:focus-visible){outline:2px solid #f3dca6;outline-offset:3px}#hiSegue button:disabled{opacity:.6;cursor:default}
@media(max-height:480px){#hiSegue .hsC{gap:8px;max-width:min(640px,92vw)}#hiSegue p.hsS{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}#hiSegue button{padding:6px 16px}#hiSegue button.hsGo{padding-inline:24px}}@media(max-width:640px){#hiSegue .hsR{gap:8px}#hiSegue button{padding:6px 12px;letter-spacing:.03em}#hiSegue button.hsGo{padding-inline:16px}}`; document.head.append(st);
  const el = document.createElement("div"); el.id = "hiSegue"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Continuar a história");
  el.innerHTML = '<img alt=""><i></i><div class="hsC"><div><small class="hsK"></small><h2></h2></div><div><div class="hsP"></div><p class="hsB"></p></div><div><small class="hsN"></small><h3></h3></div><p class="hsS"></p><div class="hsR"><button type="button" class="hsGo" id="hsGo"></button><button type="button" class="hsRel">VER RELATÓRIO</button><button type="button" class="hsMenu">MENU</button></div></div>'; document.body.append(el);
  const q = (s) => el.querySelector(s), go = q(".hsGo"); let X = null, rel = 0;
  const sala = () => { try { return ONL.inLobby(); } catch (e) { return false; } }, dono = () => sala() && ONL.isHost();
  /** capítulo que vem depois deste na campanha aberta, ou -1 */
  const depois = (mi) => { const o = campMaps(curCamp), i = o.indexOf(mi); return i >= 0 && i < o.length - 1 ? o[i + 1] : -1; };

  /** fim de capítulo vencido. mi = o que acabou */
  function abre(mi) {
    const px = depois(mi), C = HIST.CAP, a = C[MAPS[mi].id], b = px >= 0 && C[MAPS[px].id]; if (!a || !b) return false;
    X = { mi, px, bonus: null }; q(".hsK").textContent = "Capítulo " + a.n + " completo"; q("h2").textContent = PAPEL.t(a.t); q(".hsN").textContent = "A seguir: capítulo " + b.n; q("h3").textContent = PAPEL.t(b.t); q(".hsS").textContent = PAPEL.t(b.sin);
    const im = q("img"), capa = QZMENU.capa(MAPS[px].id); im.style.visibility = capa ? "" : "hidden"; if (capa) im.src = capa;
    go.disabled = false; go.textContent = sala() && !dono() ? "CONTINUAR COM A TROPA" : "CONTINUAR A HISTÓRIA"; q(".hsMenu").textContent = sala() ? "SAIR DA SALA" : "MENU"; el.classList.add("on"); premios(); $("ltGo").textContent = "CONTINUAR"; foca(); return true;
  }
  /** o foco só vem para cá quando ITENS RECEBIDOS sai da frente */
  function foca() { clearTimeout(rel); if (!X) return; if (LOOT.on) { premios(); rel = setTimeout(foca, 150); return; } premios(); try { go.focus({ preventScroll: true }); } catch (e) {} }
  /** mesmos números dos cartões de ITENS RECEBIDOS */
  function premios() {
    if (!X) return; const c = LOOT.cards || {}, L = [["xp", "XP de nível"], ["pass", "XP do passe"], ["coins", "moedas"]].filter(([k]) => c[k] && c[k].a > 0), h = L.map(([k, t]) => "<div><b>+" + n(c[k].a) + "</b>" + t + "</div>").join("") + (c.lvl ? "<div><b>" + n(c.lvl.a) + "</b>nível novo</div>" : "");
    const P = q(".hsP"); if (P._h !== h) P.innerHTML = P._h = h; const b = X.bonus, t = b && (b.xp || b.pass) ? "Bônus da história: " + [b.xp ? "+" + n(b.xp) + " XP" : "", b.pass ? "+" + n(b.pass) + " XP do passe" : ""].filter(Boolean).join(" e ") + ", já somados." : ""; if (q(".hsB").textContent !== t) q(".hsB").textContent = t;
  }
  /** quanto veio do modo história (resposta do servidor, ou a conta do aparelho sem conta) */
  function bonus(xp, pass) { if (X) { X.bonus = { xp: xp | 0, pass: pass | 0 }; premios(); } }
  function fecha() { if (!X) return; X = null; clearTimeout(rel); el.classList.remove("on"); }

  /** abre um capítulo sozinho: quadrinho, trecho de viagem e partida */
  function joga(mi) {
    if (!MAPS[mi] || window.PONTE && PONTE.falta(() => joga(mi))) return; fecha(); try { SFX.init(); SFX.resume(); } catch (e) {} if (window.MISSOES) MISSOES.larga();
    $("bProx").classList.add("hidden"); $("hud").classList.add("hidden"); S.mi = mi; HIST.escolhe("camp"); // o fim do capítulo limpa o modo; sem isto o próximo abriria como sobrevivência
    if (!HIST.antes(roulette)) roulette();
  }
  /** na sala: o anfitrião leva todo mundo para o próximo capítulo; o convidado volta para a sala e fica pronto quando ele escolher */
  function tropa(px) {
    const id = MAPS[px].id, camp = curCamp, eu = dono(), L0 = ONL.st.id; let v = 0, ped = 0; fecha(); if (eu) { try { HIST.X.D().modo[id] = "camp"; } catch (e) {} if (window.MISSOES) MISSOES.sala = ""; } ONL.backToLobby();
    const t = setInterval(() => {
      const L = ONL.st.L; if (++v > 90 || ONL.st.id !== L0 || !ONL.st.id || S.mode !== "menu") return clearInterval(t); if (!L || L.state !== "open") return; const m = L.members.find((x) => x.me);
      if (L.map === id) { clearInterval(t); if (!eu && m && !m.ready) ONL.setReady(true); return; } if (eu && v >= ped) { ped = v + 8; ONL.setMap(px, camp); }
    }, 500);
  }
  const segue = () => { if (!X || go.disabled) return; const px = X.px; go.disabled = true; sala() ? tropa(px) : joga(px); };
  go.onclick = segue; q(".hsRel").onclick = () => { fecha(); const b = $("bProx"); if (!b.classList.contains("hidden")) try { b.focus(); } catch (e) {} }; q(".hsMenu").onclick = () => { fecha(); $("bMenu").click(); };
  addEventListener("keydown", (e) => { if (!X || LOOT.on || e.code !== "Escape") return; e.preventDefault(); e.stopImmediatePropagation(); q(".hsRel").click(); }, true);

  /** capítulo em que a história parou: o primeiro não vencido depois de um vencido. -1 = não começou ou já terminou */
  function parou() { try { const cap = HIST.X.D().cap || {}, o = campMaps(0), i = o.findIndex((m) => !cap[MAPS[m].id]); return i > 0 && unlocked(o[i]) ? o[i] : -1; } catch (e) { return -1; } }
  return { abre, fecha, bonus, premios, joga, segue, parou, depois, get on() { return !!X; } };
})();
// checkpoint.js carrega antes e já conferiu o botão CONTINUAR do menu sem este arquivo; sem conta ninguém confere de novo
if (window.CHECK && CHECK.botao) CHECK.botao();
