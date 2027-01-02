// RÁDIO: o walkie-talkie de quem joga. Abre com M, com o botão RÁDIO do celular ou com o touchpad do controle, no lugar do celular antigo.
// Quatro abas: MISSÕES (o que fazer agora e quem pediu), MAPA (a fase inteira, para arrastar, dar zoom e marcar um lugar), CONVERSAS (o que já foi dito) e FICHA.
// Nada de regra mora aqui: missão vem de NHUD.missao e MOTIVO, seta de GUIA, voz de RADIO. O lugar marcado vira o alvo da seta (GUIA chama RADINHO.alvo) e vai para os parceiros na mensagem "mk".
// O cenário do mapa são imagens prontas (noir/mapas/, feitas por tools/noir/mapas.js). Mapa do criador não tem imagem: aparece em desenho simples.
"use strict";
window.RADINHO = (() => {
  const $ = (i) => document.getElementById(i), E = $("phone"), B = document.body; if (!E) return null;
  const TOPO = 40, ALT = 310; // a imagem mostra de y = 40 a y = 350 do jogo: os mesmos números de tools/noir/mapas.js
  const lim = (v, a, b) => Math.max(a, Math.min(b, v)), limpo = (t) => String(t == null ? "" : t).replace(/[<>&"]/g, ""), P = (t) => window.PAPEL ? PAPEL.t(t) : t, real = (v) => GUIA.real(v);
  const vivo = () => { try { return ONL.live(); } catch (e) { return false; } }, etapa = () => !!(window.ETAPA && ETAPA.on);
  /** a partida está parada enquanto o rádio está aberto; missão e alvo só respondem com ela andando */
  const jogando = (f) => { const m = S.mode; S.mode = "play"; try { return f(); } catch (e) { return null; } finally { S.mode = m; } };

  // ---------- tela ----------
  const LETRA = '"Quebrada Letreiro",Jost,"Segoe UI",sans-serif', TEXTO = 'Jost,"Century Gothic","Segoe UI",sans-serif';
  const st = document.createElement("style"); st.textContent = `
#phone{position:fixed;inset:0;z-index:60;box-sizing:border-box;display:flex;flex-direction:column;gap:6px;padding:calc(8px + var(--sat,0px)) max(14px,var(--sar,0px)) 8px max(14px,var(--sal,0px));background:#0b0908f8;color:#efe2c2;font-family:${TEXTO};pointer-events:auto;user-select:none;-webkit-user-select:none}
#phone.hidden{display:none}#phone button{font:400 13px/1 ${LETRA};letter-spacing:0;border:0;border-radius:0;box-shadow:none;text-shadow:none;cursor:pointer;color:#1b1512;background:#d2bf95;min-height:40px;padding:0 12px;white-space:nowrap}
#phone button:hover{filter:brightness(1.12)}#phone button:focus-visible{outline:2px solid #ffd23e;outline-offset:1px}#phone button:disabled{opacity:.4;cursor:default}
#rdTopo{display:flex;gap:6px;align-items:center;flex:none}#rdAbas{display:flex;gap:4px;flex:1;min-width:0}#phone #rdAbas button{position:relative;background:#2e2723;color:#c9b88f}#phone #rdAbas button.on{background:#ffd23e;color:#1b1512}#rdAbas button.novo::after{content:"";position:absolute;right:4px;top:4px;width:8px;height:8px;border-radius:50%;background:#e0321f}
#rdVida{font:400 12px/1.2 ${LETRA};color:#ff8a6a;text-align:right;white-space:nowrap}#phone #rdPula{background:#a8bb6a}#phone #rdX{background:#c42c1e;color:#fff4da}
#rdCorpo{flex:1;min-height:0;display:flex;gap:10px}#rdCorpo>*{min-height:0}
#rdWt{position:relative;flex:none;height:100%;max-height:560px;align-self:center;aspect-ratio:84/150}#rdWt canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}
#rdWt .t{position:absolute;left:14.3%;top:33.33%;width:71.4%;height:40%;overflow:hidden;background:#0c120c repeating-linear-gradient(#1c2a1a 0 2px,#0c120c 2px 5px)}#rdWt .t img,#rdWt .t canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:saturate(.62) contrast(1.12) brightness(1.08)}#rdWt .t img.sem{display:none}#rdWt .t::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(#0000 0 2px,#0005 2px 3px),radial-gradient(ellipse at 50% 45%,#0000 52%,#000a),linear-gradient(#9fdc6a1f,#5fae5a26)}
#rdWt .n{position:absolute;left:14%;right:14%;top:74.6%;font:500 clamp(9px,1.9vh,18px)/1.3 ${TEXTO};letter-spacing:.1em;text-align:center;color:#c7e88e;white-space:nowrap;overflow:hidden}
.rdF{box-sizing:border-box;flex:1;min-width:0;display:flex;padding:20px 8px 20px 22px;background:var(--rd-folha) 0 0/100% 100%;color:#1b1512}.rdF.m{flex:1.35}.rdF:only-child{padding-left:max(24px,4%);padding-right:2%}.rdP{box-sizing:border-box;flex:1;min-width:0;padding-right:12px;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;font-size:15px;line-height:1.32;scrollbar-width:thin;scrollbar-color:#1b151266 #0000}
.rdP h3{margin:0 0 6px;font:400 12px/1.2 ${LETRA};letter-spacing:0;color:#b5281a}.rdP h3:not(:first-child){margin-top:14px}
#rdAgora{font-size:19px;font-weight:600;line-height:1.2}#rdAgora small{display:block;font:400 11px/1.2 ${LETRA};color:#6a4a24;margin-bottom:3px}#rdAgora em{display:block;font-size:15px;font-style:normal;font-weight:400;line-height:1.3;color:#3d2f1f;margin-top:4px}#rdAgora i{font-style:normal;color:#b5281a}#rdAgora .hiHordas{display:flex;align-items:center;gap:5px;margin-top:8px}#rdAgora .hiHordas b{width:22px;height:9px;background:#1b151230;box-shadow:0 0 0 1px #1b151266}#rdAgora .hiHordas b.ok{background:#1b1512}#rdAgora .hiHordas b.ja{background:#c42c1e}#rdAgora .hiHordas i{font:400 11px/1 ${LETRA};margin-left:4px}
.rdFala{margin:10px 0 0;padding:2px 0 2px 10px;border-left:3px solid #b5281a;font-size:15px;color:#3d2f1f}.rdFala b{font-weight:600;color:#1b1512}
.rdBts{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}#phone .rdP button{background:#1e1815;color:#f0e2bd}#phone .rdP button.f{background:#c42c1e;color:#fff4da}body.rdOn #wt{visibility:hidden!important}
.rdL{display:flex;gap:8px;align-items:baseline;padding:3px 0;font-size:15px}.rdL b{flex:none;width:18px;font:400 13px/1 ${LETRA}}.rdL.ok{color:#5b4a34}.rdL.ok span{text-decoration:line-through}.rdL.ja{font-weight:600}.rdL.ja b{color:#c42c1e}.rdL.vem{color:#6b5a40}
#phone .rdD{display:block;width:100%;min-height:52px;padding:7px 10px;margin-bottom:6px;text-align:left;white-space:normal;background:#1b151214;color:#1b1512;font:500 14px/1.25 ${TEXTO}}#phone .rdP .rdD{background:#1b151214;color:#1b1512}.rdD em{float:right;font:400 13px/1.3 ${LETRA};color:#7a4d08;margin-left:8px}.rdD small{display:block;font-size:13px;color:#4a3a28}.rdD u{display:block;height:6px;margin-top:5px;background:#1b151230;text-decoration:none}.rdD u i{display:block;height:100%;background:#c42c1e}.rdD.ok u i{background:#5e7a2c}
/* mapa */
#rdMapa{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}#rdQ{position:relative;flex:1;min-height:0;background:#050506}#rdQ canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:grab}#rdQ canvas.pega{cursor:grabbing}
#rdZ{position:absolute;right:6px;top:6px;display:flex;flex-direction:column;gap:4px}#phone #rdZ button{width:42px;min-height:42px;padding:0;font-size:20px}#rdSem{position:absolute;inset:0;display:grid;place-content:center;text-align:center;font-size:18px}
#rdTipos{display:flex;gap:4px;flex:none;overflow-x:auto;scrollbar-width:none;touch-action:pan-x}#rdTipos::-webkit-scrollbar{display:none}#phone #rdTipos button{flex:none;min-height:36px;font-size:12px;background:#2e2723;color:#e9dcbc}#phone #rdTipos button.on{background:#ffd23e;color:#1b1512}
#rdInfo{flex:none;display:flex;align-items:center;gap:10px;min-height:54px;box-sizing:border-box;padding:6px 8px 6px 12px;background:#d8c69c;border-left:6px solid #c42c1e;color:#1b1512}#rdInfo div{flex:1;min-width:0;font-size:14px;line-height:1.25}#rdInfo b{display:block;font:400 14px/1.25 ${LETRA};letter-spacing:0}#phone #rdMarca{background:#c42c1e;color:#fff4da}#rdMarca.tira{background:#1e1815!important}
/* conversas e ficha */
.rdC{display:flex;gap:10px;align-items:flex-start;padding:7px 0;border-bottom:1px solid #1b151226}.rdC img{flex:none;width:44px;height:44px;object-fit:cover;background:#1b1512}.rdC p{flex:1;margin:0;font-size:15px}.rdC b{font-weight:600}.rdC small{color:#6b5a40;margin-left:6px}
.rdN{display:grid;grid-template-columns:1fr auto;gap:3px 14px;font-size:15px}.rdN b{font:400 15px/1.3 ${LETRA};text-align:right}.rdB{display:flex;gap:10px;align-items:center;padding:4px 0;font-size:14px;line-height:1.25}.rdB img{flex:none;width:22px;height:36px;object-fit:contain;image-rendering:pixelated}.rdB.nao{opacity:.72}.rdB.nao img{opacity:.6}.rdB b{display:block;font-weight:600}
@media(max-width:700px),(max-height:350px){#rdWt{display:none}#phone button{font-size:12px;padding:0 9px}.rdF{padding:14px 5px 14px 14px}.rdF .rdP{padding-right:8px}#rdInfo{min-height:48px}}
@media(min-height:700px){.rdF{padding:30px 14px 30px 34px}.rdF .rdP{font-size:17px;padding-right:20px}#rdAgora{font-size:25px}#rdAgora .hiDica,.rdFala,.rdL,.rdC p,.rdN{font-size:18px}#phone .rdD{font-size:17px}.rdD small,.rdB{font-size:16px}#rdInfo div{font-size:17px}#rdInfo b{font-size:18px}#phone button{font-size:15px}}
/* aviso de novidade no botão do celular e no canto do computador */
#tqMapa.novo::after{content:"";position:absolute;right:0;top:0;width:11px;height:11px;border-radius:50%;background:#e0321f;animation:rdPisca .7s infinite alternate}@keyframes rdPisca{to{opacity:.25}}
#rdDica{padding:.4em .7em .3em;background:#15100ee0;color:#f0e2bd;font:400 max(9px,calc(10px*var(--r)))/1.1 ${LETRA};text-shadow:none}#rdDica b{font-weight:400;color:#ffd23e;margin-right:.5em}body.tq #rdDica,#rdDica.off{display:none}
body.tq #nh #nhObj.curto .hiDica:not(.hiVai){display:none}@media(prefers-reduced-motion:reduce){#tqMapa.novo::after{animation:none}}`; document.head.append(st);
  E.innerHTML = `<div id="rdTopo"><div id="rdAbas">${[["mis", "MISSÕES"], ["mapa", "MAPA"], ["conv", "CONVERSAS"], ["ficha", "FICHA"]].map(([k, n]) => `<button type="button" data-a="${k}">${n}</button>`).join("")}</div><span id="rdVida"></span><button type="button" id="rdPula">ADIANTAR</button><button type="button" id="rdX" aria-label="Fechar o rádio">FECHAR</button></div><div id="rdCorpo"></div>`;
  const C = $("rdCorpo"); let aba = "mis", vistoMis = "", novas = 0;

  /** folha de papel rasgado com rolagem por dentro: devolve [a folha, onde se escreve] */
  let pintada = 0;
  function folha(html, cls = "") { if (!pintada) { pintada = 1; E.style.setProperty("--rd-folha", RUA.folha(330, 300, ["#e6d6ad", "#d8c69c", "#bfa973"], 41, 3, 0)); } const f = document.createElement("div"), d = document.createElement("div"); f.className = "rdF " + cls; d.className = "rdP"; d.innerHTML = html; f.append(d); return [f, d]; }

  // ---------- quem fala ----------
  const foto = (q) => "noir/cenas/ret_" + q.split(" ").pop().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase() + ".webp";
  /** retrato de quem fala, já com o nome trocado por PAPEL. Quem joga aparece com o próprio rosto */
  function retrato(q) {
    const eu = $("ruFoto") && $("ruFoto").querySelector("canvas"); if (eu && q === PAPEL.eu()) { const i = new Image(); try { i.src = eu.toDataURL(); return i; } catch (e) {} }
    const i = new Image(); i.alt = ""; i.onerror = () => i.classList.add("sem"); i.src = foto(q); return i;
  }
  function walkie(q) {
    const d = document.createElement("div"), c = document.createElement("canvas"), o = document.querySelector("#wt .corpo"); d.id = "rdWt"; if (o) { c.width = o.width; c.height = o.height; c.getContext("2d").drawImage(o, 0, 0); } d.append(c);
    const t = document.createElement("div"), n = document.createElement("div"); t.className = "t"; n.className = "n"; n.textContent = q || "SEM SINAL"; if (q) t.append(retrato(q)); d.append(t, n); return d;
  }

  // ---------- conversas ----------
  const DITO = []; let run = "";
  /** HIST avisa cada fala que saiu no rádio, do jeito que está no roteiro */
  function ouviu(f) { if (!f || !f[1]) return; DITO.push({ f, onda: S.round }); if (DITO.length > 40) DITO.shift(); novas = 1; if (aberto() && aba === "conv") pinta(); }
  function conversas() {
    const [F, d] = folha("<h3>O QUE JÁ FOI DITO NO RÁDIO</h3>"); if (!DITO.length) d.insertAdjacentHTML("beforeend", "<p>Ninguém chamou ainda.</p>");
    for (const x of DITO.slice().reverse()) {
      const [q, t] = PAPEL.fala(x.f), l = document.createElement("div"), p = document.createElement("p"); l.className = "rdC"; p.innerHTML = `<b>${limpo(q)}</b><small>${x.onda ? "onda " + x.onda : "antes da onda 1"}</small><br>${limpo(t)}`; l.append(retrato(q), p);
      if (RADIO.tem(q, t)) { const b = document.createElement("button"); b.type = "button"; b.textContent = "OUVIR"; b.onclick = () => { const v = RADIO.prepara(q, t); if (v) v.then((s) => { if (s && aberto()) RADIO.falaGravada(s, q === "RÁDIO" || q === "DR. OTÁVIO", 0); }); }; l.append(b); } d.append(l);
    } novas = 0; C.replaceChildren(F);
  }

  // ---------- missões ----------
  const cap = () => { try { return HIST.camp() ? HIST.CAP[M().id] : null; } catch (e) { return null; } };
  function missoes() {
    const c = cap(), html = jogando(() => NHUD.missao()) || "", et = etapa() && $("etObj") && $("etObj").innerHTML, ms = c && !etapa() ? jogando(() => MOTIVO.missao()) : null, daHist = !!($("hiObj") && !$("hiObj").classList.contains("hidden") && $("hiObj").innerHTML);
    let f = ms && !daHist ? ms.p.chama || ms.q[4] : null; if (!f && DITO.length) f = DITO[DITO.length - 1].f; const fala = f && PAPEL.fala(f), quem = fala ? fala[0] : c ? PAPEL.quem("DUDA") : "";
    const [FA, a] = folha("", "m"), modo = etapa() ? "NO CAMINHO" : c ? "CAPÍTULO " + c.n + " · " + M().name : (window.MISSOES && MISSOES.html && html ? "MINIGAME" : "INFINITO") + " · " + M().name;
    a.innerHTML = `<h3>${limpo(modo)}</h3><div id="rdAgora">${et || html || (c ? "FIQUE VIVO" : "AGUENTE O MÁXIMO QUE PUDER") + `<em class="hiDica">${S.buyPhase.active && !(window.PRECHEFE && PRECHEFE.on) ? "A próxima onda é a " + (S.round + 1) + "." : "Você está na onda " + S.round + "."}</em>`}</div>` + (fala && fala[1] ? `<p class="rdFala"><b>${limpo(fala[0])}:</b> ${limpo(fala[1])}</p>` : "");
    const g = alvoMissao(); if (g) { const n = document.createElement("div"), b = document.createElement("button"); n.className = "rdBts"; b.type = "button"; b.className = "f"; b.textContent = "VER NO MAPA"; b.onclick = () => abaVai("mapa", "alvo"); n.append(b); a.append(n); }
    if (ms) { a.insertAdjacentHTML("beforeend", "<h3>NESTE CAPÍTULO</h3>" + MOTIVO.T[M().id].map((q, i) => { const p = MOTIVO.P[M().id][i], k = i < ms.i ? "ok" : i === ms.i ? "ja" : "vem"; return `<div class="rdL ${k}"><b>${k === "ok" ? "OK" : k === "ja" ? "&gt;" : "?"}</b><span>${k === "vem" ? "Hordas " + q[0] + " a " + q[1] : limpo(P(p.t))}</span></div>`; }).join("")); }
    const [FD, d] = folha("<h3>DESAFIOS QUE PAGAM</h3>"), L = (S.missions || []).filter(Boolean); if (!L.length) d.insertAdjacentHTML("beforeend", "<p>Nenhum desafio agora.</p>");
    for (const q of L) { const l = jogando(() => GUIA.linha(q)) || { t: q.t, d: "", s: "" }, b = document.createElement("button"), lu = !q.done && jogando(() => GUIA.lugar(q)); b.type = "button"; b.className = "rdD" + (q.done ? " ok" : ""); b.innerHTML = `<em>${q.done ? "PAGO" : real(q.r)}</em>${limpo(l.t)}<small>${q.done ? "Feito." : Math.min(q.p | 0, q.n) + " de " + q.n + (l.d ? ". " + limpo(l.d[0].toUpperCase() + l.d.slice(1)) : "") + "." + (lu ? " Toque para ver no mapa." : "")}</small><u><i style="width:${lim(q.p / q.n, 0, 1) * 100}%"></i></u>`; if (lu) b.onclick = () => abaVai("mapa", { x: lu.x, y: lu.y }); d.append(b); }
    C.replaceChildren(walkie(quem), FA, ...(etapa() ? [] : [FD])); vistoMis = html;
  }

  // ---------- ficha ----------
  function ficha() {
    const s = S.stats, [FA] = folha("<h3>ESTA PARTIDA</h3><div class='rdN'>" + [["Onda", S.round], ["Grana", real(Math.floor(S.player.cash))], ["Zumbis derrubados", s.kills], ["Na cabeça", s.head], ["Corpo a corpo", s.melee], ["Especiais", s.special], ["Portas abertas", s.doors], ["Desafios pagos", S.mDone | 0]].map(([k, v]) => `<span>${k}</span><b>${v}</b>`).join("") + "</div>"), [FB] = folha("<h3>BEBIDAS</h3>" + Object.keys(PERKS).map((k) => `<div class="rdB${S.player.perks[k] ? "" : " nao"}"><img alt="" src="noir/pecas/garrafas/${k}.png"><span><b>${PERKS[k].name}${S.player.perks[k] ? " · TOMOU" : ""}</b>${PERKS[k].desc}</span></div>`).join("")); C.replaceChildren(FA, FB);
  }

  // ---------- o que existe no mapa ----------
  const TIPOS = [["alvo", "MISSÃO"], ["loja", "LOJA"], ["porta", "PORTAS"], ["perk", "BEBIDAS"], ["arma", "ARMAS"], ["box", "GELADEIRA"], ["mesa", "UPGRADE"], ["janela", "JANELAS"], ["amigo", "PARCEIROS"], ["dele", "MARCAS"]];
  const comodo = (x) => M().rooms.find((r) => x >= r.x0 && x < r.x1) || M().rooms.reduce((a, r) => Math.abs(r.x0 - x) < Math.abs(a.x0 - x) ? r : a), aberta = (r) => !r.req || !!S.opened[r.req];
  /** destino final da missão, sem trocar pela porta que está no caminho */
  function alvoMissao() {
    if (etapa()) return null; return jogando(() => {
      const g = window.MOTIVO && MOTIVO.alvo() || window.NHUD && NHUD.alvo && NHUD.alvo(); if (g) return { x: g.x, y: g.y == null ? G0 : g.y, n: String(g.t || "MISSÃO"), d: "É para lá que a missão manda." };
      const m = cap() && MOTIVO.missao(), r = m && M().rooms[m.p.s]; return r ? { x: (r.x0 + r.x1) / 2, y: G0, n: P(m.p.t), d: "A missão é neste lugar: " + r.T.name + ".", sala: r } : null;
    });
  }
  function lista() {
    const m = M(), L = [], ok = (o) => o && o.x > -999 && o.x < m.w + 999, g = alvoMissao(); if (g) L.push({ id: "alvo", k: "alvo", ...g });
    if (ok(S.stall)) L.push({ id: "loja", k: "loja", x: S.stall.x + 40, y: S.stall.y == null ? G0 : S.stall.y, n: "LOJA DA QUEBRADA", d: S.buyPhase.active ? window.PRECHEFE && PRECHEFE.on ? "Aberta agora, até você chamar o chefe." : "Aberta agora, até a onda começar." : "Abre na pausa entre as ondas." });
    for (const d of m.doors || []) if (!S.opened[d.id]) L.push({ id: "porta" + d.id, k: "porta", x: PONTE.portaX ? PONTE.portaX(d) : d.x, y: d.y == null ? G0 : d.y, n: "PORTA · " + (d.name || "PASSAGEM"), d: "Fechada. Abre por " + real(d.price) + "." });
    for (const p of m.perks || []) { const k = PERKS[p.id]; if (k && ok(p)) L.push({ id: "perk" + p.id, k: "perk", q: p.id, x: p.x + 14, y: p.y == null ? G0 : p.y, n: k.name, d: (S.player.perks[p.id] ? "Você já tomou. " : real(k.price) + ". ") + k.desc + ".", tem: !!S.player.perks[p.id] }); }
    (m.buys || []).forEach((b, i) => { if (ok(b) && WEAP[b.w]) L.push({ id: "arma" + i, k: "arma", q: b.w, x: b.x, y: b.y == null ? G0 : b.y, n: WEAP[b.w].name, d: (owns(b.w) ? "Você já tem. Munição por " + real(ammoPrice(b)) : "Na parede por " + real(b.price)) + "." }); });
    if (ok(m.box)) L.push({ id: "box", k: "box", x: m.box.x + BOX_W / 2, y: m.box.y == null ? G0 : m.box.y, n: "GELADEIRA DO FIADO", d: "Solta uma arma surpresa por " + real(BOX_PRICE) + "." });
    if (ok(m.mesa)) L.push({ id: "mesa", k: "mesa", x: m.mesa.x + 28, y: m.mesa.y == null ? G0 : m.mesa.y, n: "MESA DE UPGRADE", d: "Melhora a arma que está na sua mão." });
    (S.bars || []).forEach((b, i) => { if (opened(b.req)) L.push({ id: "janela" + i, k: "janela", x: b.x, y: b.y == null ? G0 : b.y, n: "JANELA", d: b.planks < b.max ? "Faltam " + (b.max - b.planks) + " tábuas. Os zumbis entram por aqui." : "Inteira. Os zumbis entram por aqui.", mal: b.planks < b.max }); });
    for (const a of S.players || []) if (a !== S.player && !a.out && !a.dead) L.push({ id: "amigo" + (a.slot == null ? a.name : a.slot), k: "amigo", x: a.x, y: a.y, n: a.name || "PARCEIRO", d: a.down > 0 ? "Caiu! Corra para levantar." : "Vida " + Math.max(0, Math.round(a.hp / a.maxHp * 100)) + "%.", cor: a.col || "#7ad8ff", caiu: a.down > 0 });
    for (const k in deles) if (deles[k].run === S.runId + m.id) L.push({ id: "dele" + k, k: "dele", x: deles[k].x, y: deles[k].y, n: deles[k].n, d: deles[k].quem + " marcou este lugar.", cor: deles[k].cor });
    return L;
  }

  // ---------- marca ----------
  let marca = null; const deles = {}; let tMk = 0;
  function poeMarca(o) {
    marca = o ? { id: o.id, x: o.x, y: o.y, n: o.n, run: S.runId + M().id } : null; try { o ? SFX.buy() : SFX.swap(); } catch (e) {}
    if (vivo()) try { ONL.mkSend(o ? [Math.round(o.x), Math.round(o.y), limpo(o.n).slice(0, 26)] : [0]); } catch (e) {}
  }
  /** marca de um parceiro, vinda da rede */
  function rede(d, who) {
    if (!Array.isArray(d) || !S.player) return; if (d[0] === 0) { delete deles[who]; return; } const [x, y, n] = d, m = M(); if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || x > m.w || y < -400 || y > G0 + 60) return;
    const a = (S.players || []).find((p) => p.remote && p.slot === who), t = performance.now(); deles[who] = { x, y, n: limpo(n).slice(0, 26) || "UM LUGAR", quem: a ? a.name : "PARCEIRO", cor: a && /^#[0-9a-f]{3,6}$/i.test(a.col) ? a.col : "#7ad8ff", run: S.runId + m.id, t: S.t };
    if (t - tMk > 900) { tMk = t; UI.toast(limpo(deles[who].quem) + " MARCOU: " + deles[who].n, deles[who].cor); }
  }
  /** alvo da seta. Some quando a pessoa chega, quando a coisa deixa de existir ou quando a partida muda */
  function alvo() {
    if (!marca) return null; const p = S.player; if (!p || marca.run !== S.runId + M().id || etapa()) { marca = null; return null; }
    if (marca.id !== "ponto") { const o = lista().find((q) => q.id === marca.id); if (!o) { poeMarca(null); return null; } marca.x = o.x; marca.y = o.y; }
    if (Math.abs(p.x - marca.x) < 46 && Math.abs(p.y - marca.y) < 70) { poeMarca(null); return null; } return { x: marca.x, y: marca.y, t: marca.n, alto: 112, minha: 1 };
  }
  /** marcas dos parceiros no cenário, na cor de cada um. poe vem de GUIA */
  function desenha(poe) { if (!vivo()) return; for (const k in deles) { const a = deles[k]; if (a.run !== S.runId + M().id || S.t - a.t > 45) { delete deles[k]; continue; } const c = [1, 3, 5].map((i) => parseInt(a.cor.length === 7 ? a.cor.substr(i, 2) : "bb", 16) / 255); poe(a.x, a.y, 126, c); } }

  // ---------- mapa ----------
  const tela = document.createElement("canvas"), X = tela.getContext("2d"); let img = null, imgDe = "", z = 0, ox = 0, W = 1, H = 1, dpr = 1, sel = null, tipo = "", pinos = [], raf = 0, tL = 0, tDados = 0, dados = [], sujo = 1, vai = null; const dedos = new Map(); let gesto = null;
  const ICONE = { alvo: "M12 3v12M12 19v2", loja: "M4 10h16M5 10v10h14V10M4 10l2-6h12l2 6M10 20v-6h4v6", porta: "M6 21V3h12v18M4 21h16M14.500 12v1", box: "M7 2h10v20H7zM7 9h10M10 5v2M10 12v4", mesa: "M12 20V5M6 11l6-6 6 6M5 21h14", janela: "M4 4h16v16H4zM12 4v16M4 12h16", amigo: "M12 11a4 4 0 100-8 4 4 0 000 8zM4 21c0-5 4-7 8-7s8 2 8 7", ponto: "M6 22V3l12 4-12 5" }, CAM = {}, FIG = {};
  ICONE.dele = ICONE.ponto; for (const k in ICONE) CAM[k] = new Path2D(ICONE[k]);
  function figura(o) { const k = o.k + o.q; if (k in FIG) return FIG[k]; if (o.k === "perk") { const i = new Image(); i.onload = () => { sujo = 1; }; i.src = "noir/pecas/garrafas/" + o.q + ".png"; return FIG[k] = i; } if (o.k === "arma") return FIG[k] = NHUD.arma(o.q); return null; }
  const pronta = (i) => i && (i.width || i.naturalWidth), minZ = () => Math.min(H - 22, W * ALT / M().w) / ALT, maxZ = () => Math.max(2.2, (H - 22) / ALT * 1.6), baseY = () => { const h = ALT * z, livre = H - 22 - h; return livre > 0 ? livre / 2 : livre * .82; }; // com muito zoom o chão continua à vista
  const px = (x) => (x - ox) * z, py = (y) => baseY() + (y - TOPO) * z, prende = () => { z = lim(z, minZ(), maxZ()); const v = W / z, w = M().w; ox = v >= w ? (w - v) / 2 : lim(ox, 0, w - v); sujo = 1; };
  const centra = (x, ja) => { const a = x - W / z / 2; if (ja) { ox = a; vai = null; prende(); } else vai = a; }, zoom = (k, cx = W / 2) => { const x = ox + cx / z; z = lim(z * k, minZ(), maxZ()); ox = x - cx / z; vai = null; prende(); };
  function mede() { const r = tela.parentNode.getBoundingClientRect(), g = ROTL.a, w = g ? r.height : r.width, h = g ? r.width : r.height, d = Math.min(2, devicePixelRatio || 1); if (w === W && h === H && d === dpr || w < 20) return; const c = z ? ox + W / z / 2 : 0; W = w; H = h; dpr = d; tela.width = W * d; tela.height = H * d; if (z) { ox = c - W / z / 2; prende(); } }
  function carrega() { const id = M().id; if (imgDe === id && img) return; imgDe = id; img = null; if (M().criador && !window.PONTE.F.DEF[id]) return; const i = new Image(); i.onload = () => { if (imgDe === id) { img = i; sujo = 1; } }; i.src = "noir/mapas/" + id + ".webp"; }
  function mapa(foco) {
    if (etapa()) { const d = document.createElement("div"); d.id = "rdMapa"; d.innerHTML = '<div id="rdQ"><div id="rdSem">Neste trecho não tem mapa.<br>Siga a seta e as pessoas do caminho.</div></div>'; C.replaceChildren(d); return; }
    const d = document.createElement("div"); d.id = "rdMapa"; d.innerHTML = '<div id="rdQ"><div id="rdZ"><button type="button" data-z="1" aria-label="Aumentar">+</button><button type="button" data-z="-1" aria-label="Diminuir">-</button></div></div><div id="rdTipos"></div><div id="rdInfo"><div></div><button type="button" id="rdMarca"></button></div>'; C.replaceChildren(d); $("rdQ").prepend(tela);
    d.querySelectorAll("[data-z]").forEach((b) => b.onclick = () => zoom(+b.dataset.z > 0 ? 1.35 : 1 / 1.35)); $("rdMarca").onclick = () => { if (sel) { poeMarca(marca && marca.id === sel.id && Math.abs(marca.x - sel.x) < 2 ? null : sel); info(); sujo = 1; } };
    carrega(); W = 1; mede(); dados = lista(); z = Math.min((H - 22) / ALT, imgDe === M().id && M().criador && !PONTE.F.DEF[M().id] ? .8 : 1.7); sel = null; tipo = ""; const o = foco === "alvo" ? dados.find((q) => q.k === "alvo") : foco && dados.filter((q) => Math.abs(q.x - foco.x) < 60).sort((a, b) => Math.abs(a.x - foco.x) - Math.abs(b.x - foco.x))[0]; if (o) escolhe(o, 1); else centra(foco && foco.x || S.player.x, 1); tipos(); info(); vai = null;
  }
  function tipos() { const T = $("rdTipos"); if (!T) return; const L = [["eu", "VOCÊ"], ...TIPOS.filter(([k]) => dados.some((o) => o.k === k))], k = L.join() + tipo; if (T._k === k) return; T._k = k; const r = T.scrollLeft; T.replaceChildren(...L.map(([q, n]) => { const b = document.createElement("button"); b.type = "button"; b.dataset.t = q; b.textContent = n; b.classList.toggle("on", q === tipo); b.onclick = () => proximo(q); return b; })); T.scrollLeft = r; }
  /** toca no tipo: vai ao mais perto. Toca de novo: ao seguinte */
  function proximo(k) { if (k === "eu") { tipo = ""; sel = null; centra(S.player.x); tipos(); info(); return; } const L = dados.filter((o) => o.k === k).sort((a, b) => Math.abs(a.x - S.player.x) - Math.abs(b.x - S.player.x)); if (!L.length) return; const i = sel && tipo === k ? L.findIndex((o) => o.id === sel.id) + 1 : 0; tipo = k; escolhe(L[i % L.length]); tipos(); const b = $("rdTipos").querySelector(".on"); if (b && G_()) b.focus({ preventScroll: true }); }
  const G_ = () => window.GPAD && GPAD.on;
  function escolhe(o, ja) { sel = o; centra(o.x, ja); info(); try { SFX.swap(); } catch (e) {} }
  function info() {
    const I = $("rdInfo"); if (!I) return; const b = $("rdMarca"), t = I.firstChild; let h; if (!sel) { h = "<b>" + limpo(comodo(S.player.x).T.name) + "</b>Você está aqui. Toque em um lugar para ver o que é e marcar."; b.style.display = "none"; }
    else { const p = S.player, m = Math.round(Math.abs(sel.x - p.x) / 34), r = comodo(sel.x); h = "<b>" + limpo(P(sel.n)) + "</b>" + limpo(P(sel.d)) + " " + (m < 3 ? "Do seu lado." : m + " m para a " + (sel.x < p.x ? "esquerda" : "direita") + ".") + (aberta(r) ? "" : " Fica em um lugar ainda fechado."); const e = marca && marca.id === sel.id && Math.abs(marca.x - sel.x) < 2; b.style.display = ""; b.className = e ? "tira" : ""; const n = e ? "TIRAR MARCA" : vivo() ? "MARCAR PARA TODOS" : "MARCAR"; if (b.textContent !== n) b.textContent = n; }
    if (t._h !== h) { t._h = h; t.innerHTML = h; }
  }
  function esquema(m) { // mapa sem imagem: chão, teto, andares e escadas
    for (const r of m.rooms) { const a = px(r.x0), b = px(r.x1), fora = r.T.out; X.fillStyle = fora ? "#1c2a3c" : "#3a2a1c"; X.fillRect(a, py(fora ? TOPO : 150), b - a, py(G0) - py(fora ? TOPO : 150)); X.fillStyle = "#0e0c0b"; X.fillRect(a, py(G0), b - a, py(TOPO + ALT) - py(G0)); X.strokeStyle = "#8a7a5a"; X.lineWidth = 2; X.strokeRect(a, py(fora ? TOPO : 150), b - a, py(G0) - py(fora ? TOPO : 150)); X.fillStyle = "#c9b88f"; for (const q of r.andares || []) X.fillRect(px(q.x0), py(q.y), (q.x1 - q.x0) * z, 3); if (r.up) X.fillRect(px(r.up.x0), py(196), (r.up.x1 - r.up.x0) * z, 3); X.beginPath(); for (const q of r.escs || []) { X.moveTo(px(q.fx), py(q.yb)); X.lineTo(px(q.tx), py(q.yt)); } X.strokeStyle = "#c9b88f"; X.stroke(); }
  }
  const escreve = (t, x, y, tam, cor, fundo, max) => { X.font = "400 " + tam + "px " + LETRA; X.textBaseline = "middle"; X.textAlign = "center"; let w = X.measureText(t).width; if (max && w > max - 10) { while (t.length > 2 && w > max - 10) { t = t.slice(0, -1); w = X.measureText(t + ".").width; } t += "."; } if (fundo) { X.fillStyle = fundo; X.fillRect(x - w / 2 - 6, y - tam * .85, w + 12, tam * 1.7); } X.fillStyle = cor; X.fillText(t, x, y + tam * .08); };
  function pino(o, y0, tam, s) { // papel com o desenho da coisa, preso por um risco ao lugar dela
    const x = px(o.x), y = py(o.y), m = tam / 2, topo = y0 - m; X.strokeStyle = o.cor || (s ? "#ffd23e" : "#ece0c2"); X.lineWidth = s ? 2.5 : 1.5; X.beginPath(); X.moveTo(x, y0 + m); X.lineTo(x, y - 2); X.stroke(); X.fillStyle = X.strokeStyle; X.beginPath(); X.arc(x, y - 2, 2.5, 0, 7); X.fill();
    X.fillStyle = "#000a"; X.fillRect(x - m + 1, topo + 3, tam, tam); X.fillStyle = s ? "#ffd23e" : o.k === "alvo" ? "#c42c1e" : o.k === "amigo" || o.k === "dele" ? o.cor : o.tem ? "#a8bb6a" : "#ece0c2"; X.fillRect(x - m, topo, tam, tam); const f = figura(o);
    if (pronta(f)) { const w = f.naturalWidth || f.width, h = f.naturalHeight || f.height, k = Math.min((tam - 6) / w, (tam - 6) / h); X.drawImage(f, x - w * k / 2, topo + m - h * k / 2, w * k, h * k); }
    else { X.save(); const k = (tam - 8) / 24; X.translate(x - 12 * k, topo + m - 12 * k); X.scale(k, k); X.strokeStyle = o.k === "alvo" && !s ? "#fff4da" : "#1b1512"; X.lineWidth = o.k === "alvo" ? 4 : 2; X.stroke(CAM[o.k] || CAM.ponto); X.restore(); } if (o.mal || o.caiu) { X.fillStyle = "#e0321f"; X.beginPath(); X.arc(x + m, topo, 4.5, 0, 7); X.fill(); }
  }
  function pinta1() {
    const m = M(), p = S.player, big = H > 420, tam = big ? 34 : 26; X.setTransform(dpr, 0, 0, dpr, 0, 0); X.fillStyle = "#050506"; X.fillRect(0, 0, W, H);
    { const a = py(TOPO), b = py(TOPO + ALT), g = (y0, y1, c0, c1) => { if (y1 - y0 < 1) return; const q = X.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, c0); q.addColorStop(1, c1); X.fillStyle = q; X.fillRect(0, y0, W, y1 - y0); }; g(0, a, "#070a10", "#1d2a3d"); g(b, H, "#12151b", "#070708"); } // com pouco zoom sobra lugar em volta: noite em cima, chão embaixo
    if (img) { const a = Math.max(0, ox), b = Math.min(m.w, ox + W / z), k = img.naturalWidth / m.w; X.imageSmoothingEnabled = z < 1.2; X.drawImage(img, a * k, 0, (b - a) * k, img.naturalHeight, px(a), py(TOPO), (b - a) * z, ALT * z); } else esquema(m);
    const g = dados.find((o) => o.k === "alvo");
    for (const r of m.rooms) { const a = px(r.x0), b = px(r.x1); if (b < 0 || a > W) continue; const ab = aberta(r), va = Math.max(a, 0), vb = Math.min(b, W), y = Math.max(py(TOPO), 0); if (!ab) { X.fillStyle = "#050506b0"; X.fillRect(a, y, b - a, py(TOPO + ALT) - y); }
      if (g && g.sala && g.sala === r) { X.strokeStyle = "#ffd23e"; X.lineWidth = 2; X.setLineDash([8, 6]); X.strokeRect(a + 3, y + 3, b - a - 6, py(TOPO + ALT) - y - 6); X.setLineDash([]); } if (vb - va > 46) escreve(r.T.name + (ab ? "" : " · FECHADO"), (va + vb) / 2, y + 13, big ? 14 : 11, ab ? "#fff4da" : "#b9a888", "#15100ecc", vb - va); }
    for (const q of S.zs) if (q.state !== "dead" && q.state !== "out") { const x = px(q.x); if (x > -5 && x < W + 5) { X.fillStyle = "#e0321f"; const t = q.boss || q.vil ? 8 : 4; X.beginPath(); X.arc(x, py(q.y) - 14 * z - 4, t, 0, 7); X.fill(); X.strokeStyle = "#000"; X.lineWidth = 1; X.stroke(); } }
    // pinos: quem ficaria por cima do vizinho sobe uma fileira
    pinos = []; const F = [], chao = Math.min(py(G0), H) , L = dados.filter((o) => (o.k !== "janela" || tipo === "janela" || o.mal && z > .6) && px(o.x) > -20 && px(o.x) < W + 20).sort((a, b) => a.x - b.x); if (sel && sel.id === "ponto") L.push(sel);
    for (const o of L) { const x = px(o.x), y = Math.min(py(o.y), chao) - 58 * Math.min(1, z) - 6; let n = 0; while (n < 4 && F.some((q) => Math.abs(q[0] - x) < tam + 3 && Math.abs(q[1] - (y - n * (tam + 4))) < tam + 3)) n++; const yy = Math.max(y - n * (tam + 4), tam / 2 + 26); F.push([x, yy]); pinos.push({ o, x, y: yy }); }
    for (const q of pinos) if (!sel || q.o.id !== sel.id) { X.globalAlpha = tipo && q.o.k !== tipo ? .35 : aberta(comodo(q.o.x)) || /^(alvo|porta|dele)$/.test(q.o.k) ? 1 : .6; pino(q.o, q.y, tam); } X.globalAlpha = 1; for (const q of pinos) if (sel && q.o.id === sel.id) pino(q.o, q.y, tam + 6, 1);
    const band = (x, y, cor, n) => { const X0 = px(x), Y0 = py(y); if (X0 < -30 || X0 > W + 30) return; X.strokeStyle = "#000"; X.lineWidth = 5; for (const c of ["#000", cor]) { X.strokeStyle = c; X.lineWidth = c === cor ? 3 : 6; X.beginPath(); X.moveTo(X0, Y0); X.lineTo(X0, Y0 - 40); X.stroke(); } X.fillStyle = cor; X.beginPath(); X.moveTo(X0, Y0 - 42); X.lineTo(X0 + 20, Y0 - 34); X.lineTo(X0, Y0 - 25); X.fill(); if (n) escreve(n, X0, Y0 + 9, 10, "#15100e", cor); };
    const cm = marca && pinos.find((q) => q.o.id === marca.id); if (cm) escreve("SUA MARCA", cm.x, py(marca.y) + 9, 10, "#15100e", "#ffd23e"); else if (marca) band(marca.x, marca.y, "#ffd23e", "SUA MARCA");
    // você: o próprio rosto, com uma seta para o lado em que olha
    { const x = px(p.x), y = py(p.y) - 24 * Math.min(1, z), r = big ? 20 : 15, f = $("ruFoto") && $("ruFoto").querySelector("canvas"), pu = 3 + Math.sin(performance.now() / 260) * 2; X.strokeStyle = "#ffd23e55"; X.lineWidth = pu; X.beginPath(); X.arc(x, y, r + 5, 0, 7); X.stroke(); X.fillStyle = "#ffd23e"; X.beginPath(); X.arc(x, y, r + 2.5, 0, 7); X.fill(); const s = p.face < 0 ? -1 : 1; X.beginPath(); X.moveTo(x + s * (r + 1), y - 7); X.lineTo(x + s * (r + 11), y); X.lineTo(x + s * (r + 1), y + 7); X.fill(); X.save(); X.beginPath(); X.arc(x, y, r, 0, 7); X.clip(); X.fillStyle = "#1b1512"; X.fillRect(x - r, y - r, r * 2, r * 2); if (f) X.drawImage(f, x - r, y - r, r * 2, r * 2); X.restore(); if (y + r + 18 < H - 22) escreve("VOCÊ", x, y + r + 11, big ? 12 : 10, "#15100e", "#ffd23e"); }
    // régua: a fase inteira, com o pedaço que está na tela
    const y = H - 15, e = (W - 16) / m.w; X.fillStyle = "#0b0908"; X.fillRect(0, H - 22, W, 22); for (const r of m.rooms) { X.fillStyle = aberta(r) ? "#a8977088" : "#3a322a"; X.fillRect(8 + r.x0 * e + 1, y, (r.x1 - r.x0) * e - 2, 8); } if (g) { X.fillStyle = "#e0321f"; X.fillRect(8 + g.x * e - 2, y - 2, 5, 12); } for (const o of dados) if (o.k === "dele" || o.k === "amigo") { X.fillStyle = o.cor; X.fillRect(8 + o.x * e - 2, y - 2, 4, 12); } if (marca) { X.fillStyle = "#fff4da"; X.fillRect(8 + marca.x * e - 2, y - 2, 4, 12); } X.fillStyle = "#ffd23e"; X.beginPath(); X.arc(8 + p.x * e, y + 4, 5, 0, 7); X.fill(); X.strokeStyle = "#ffd23e"; X.lineWidth = 1.5; X.strokeRect(8 + Math.max(0, ox) * e, y - 4, Math.min(m.w, W / z) * e, 16);
  }
  // ---------- dedo, mouse e roda ----------
  const onde = (e) => { const r = tela.getBoundingClientRect(); if (!ROTL.a) return [e.clientX - r.left, e.clientY - r.top]; const q = rotPt(e.clientX, e.clientY), b = rectL(tela); return [q[0] - b.left, q[1] - b.top]; }, daRegua = (x) => { ox = (x - 8) / (W - 16) * M().w - W / z / 2; vai = null; prende(); };
  tela.addEventListener("pointerdown", (e) => { e.preventDefault(); try { tela.setPointerCapture(e.pointerId); } catch (x) {} const q = onde(e); dedos.set(e.pointerId, q); vai = null; if (dedos.size === 1) { gesto = { x0: q[0], y0: q[1], t: performance.now(), regua: q[1] > H - 26 }; tela.classList.add("pega"); if (gesto.regua) daRegua(q[0]); } else if (gesto) gesto.anda = 1; });
  tela.addEventListener("pointermove", (e) => { const a = dedos.get(e.pointerId); if (!a || !gesto) return; const q = onde(e); if (dedos.size > 1) { const o = [...dedos].find(([i]) => i !== e.pointerId)[1], d0 = Math.hypot(a[0] - o[0], a[1] - o[1]), d1 = Math.hypot(q[0] - o[0], q[1] - o[1]); ox -= (q[0] - a[0]) / 2 / z; if (d0 > 10) zoom(d1 / d0, (q[0] + o[0]) / 2); } else if (gesto.regua) daRegua(q[0]); else { if (Math.hypot(q[0] - gesto.x0, q[1] - gesto.y0) > 8) gesto.anda = 1; if (gesto.anda) { ox -= (q[0] - a[0]) / z; prende(); } } dedos.set(e.pointerId, q); });
  const larga = (e) => { const a = dedos.get(e.pointerId); if (!a) return; dedos.delete(e.pointerId); if (dedos.size) return; tela.classList.remove("pega"); const g = gesto; gesto = null; if (e.type === "pointerup" && g && !g.anda && !g.regua) toca(a[0], a[1]); }; tela.addEventListener("pointerup", larga); tela.addEventListener("pointercancel", larga);
  tela.addEventListener("wheel", (e) => { e.preventDefault(); if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) { ox += (e.deltaX || e.deltaY) / z; vai = null; prende(); } else zoom(Math.exp(-lim(e.deltaY, -120, 120) * .0025), onde(e)[0]); }, { passive: false });
  function toca(x, y) {
    let m = null, d = 27; for (const q of pinos) { const k = Math.hypot(q.x - x, q.y - y); if (k < d) { d = k; m = q.o; } } tipo = m && tipo === m.k ? tipo : ""; if (m) { sel = m; try { SFX.swap(); } catch (e) {} }
    else { const wx = ox + x / z; if (wx < 0 || wx > M().w) return; sel = { id: "ponto", k: "ponto", x: wx, y: G0, n: comodo(wx).T.name, d: "Um ponto deste lugar." }; } tipos(); info(); sujo = 1;
  }

  // ---------- abre, fecha e laço ----------
  const aberto = () => !E.classList.contains("hidden");
  function pinta(foco) { const r = C.querySelector(".rdP") ? [...C.querySelectorAll(".rdP")].map((e) => e.scrollTop) : 0; E.querySelectorAll("#rdAbas button").forEach((b) => { b.classList.toggle("on", b.dataset.a === aba); b.classList.toggle("novo", b.dataset.a === "conv" && novas && aba !== "conv"); }); ({ mis: missoes, mapa: () => mapa(foco), conv: conversas, ficha })[aba](); if (r && foco === 0) C.querySelectorAll(".rdP").forEach((e, i) => { e.scrollTop = r[i] || 0; }); }
  function abaVai(k, foco) { if (aba === k && foco == null) return; aba = k; try { SFX.swap(); } catch (e) {} pinta(foco); }
  function abre(k) {
    if (S.mode !== "play" || S.shopOpen || !S.player || S.player.dead || window.CINE && CINE.on || aberto()) return; if (k) aba = k; S.mode = "pause"; try { soltaTudo(); } catch (e) {} E.classList.remove("hidden"); B.classList.add("rdOn"); $("touch").classList.add("hidden"); $("tqMapa") && $("tqMapa").classList.remove("novo"); if (!(window.CINE && CINE.som.grava("radio", .5))) SFX.swap(); pinta(); topo(); cancelAnimationFrame(raf); raf = requestAnimationFrame(laco);
  }
  function some() { E.classList.add("hidden"); B.classList.remove("rdOn"); cancelAnimationFrame(raf); raf = 0; dedos.clear(); gesto = null; img = null; imgDe = ""; tela.width = tela.height = 1; W = H = 1; z = 0; C.replaceChildren(); /* o iPhone tem pouca memória para imagem: fechado, o mapa não ocupa nada */ }
  function fecha() { if (!aberto()) return; some(); if (S.mode === "pause") { S.mode = "play"; last = performance.now(); } UI.last = {}; }
  function topo() { const pz = S.buyPhase.active && !S.wait && !pausaPresa(), b = $("rdPula"), t = pz ? window.PRECHEFE && PRECHEFE.on ? "ENFRENTAR O CHEFE" : "ADIANTAR " + mmss(S.buyPhase.duration - S.buyPhase.t) : ""; b.style.display = pz ? "" : "none"; if (b.textContent !== t) b.textContent = t; const v = vivo() ? "O JOGO CONTINUA · VIDA " + Math.max(0, Math.ceil(S.player.hp)) : ""; if ($("rdVida").textContent !== v) $("rdVida").textContent = v; }
  let chave = "";
  function laco(t) {
    if (!aberto()) return; if (S.mode !== "pause" || !S.player || S.player.dead || S.player.down > 0) return S.mode === "pause" ? fecha() : some(); raf = requestAnimationFrame(laco); // no online a partida segue: se ela tirou a pessoa daqui, o rádio fecha
    if (t - tDados > 400) { tDados = t; topo(); if (aba === "mapa" && !etapa()) { dados = lista(); if (sel && sel.id !== "ponto") sel = dados.find((o) => o.id === sel.id) || null; tipos(); info(); sujo = 1; } else if (aba === "mis" && vivo()) { const k = (jogando(() => NHUD.missao()) || "") + (S.missions || []).map((q) => q.p + "" + q.done).join() + S.round; if (chave && chave !== k) pinta(0); chave = k; } }
    if (aba !== "mapa" || etapa() || !tela.isConnected) return; const g = G_() && [...navigator.getGamepads()].filter(Boolean).find((q) => q.index === GPAD.lastPad), a = g && Math.abs(g.axes[2]) > .25 ? g.axes[2] : tecla; if (a) { ox += a * 14 / z; vai = null; prende(); } if (vai != null) { const w = W / z, f = lim(vai, 0, Math.max(0, M().w - w)); ox += (f - ox) * .22; if (Math.abs(f - ox) < 1) { ox = f; vai = null; } prende(); }
    if (sujo || t - tL > 90) { mede(); sujo = 0; tL = t; try { pinta1(); } catch (e) { if (!laco.e) { laco.e = 1; console.warn("mapa do rádio", e); } } }
  }
  let tecla = 0;
  addEventListener("keydown", (e) => { if (!aberto() || e.key === "F5" || e.key === "F12" || e.ctrlKey || e.metaKey) return; const k = e.code, A = ["mis", "mapa", "conv", "ficha"], i = A.indexOf(aba); if (k === "Enter" || k === "Space" || k === "Tab") { e.stopImmediatePropagation(); return; } e.preventDefault(); e.stopImmediatePropagation(); if (k === "Escape" || k === "KeyM") return fecha(); if (/^Digit[1-4]$/.test(k)) abaVai(A[k[5] - 1]); else if (k === "KeyE") abaVai(A[(i + 1) % 4]); else if (k === "KeyQ") abaVai(A[(i + 3) % 4]); else if (k === "KeyN") $("rdPula").click(); else if (aba === "mapa" && !etapa()) { if (k === "ArrowLeft" || k === "KeyA") tecla = -1; else if (k === "ArrowRight" || k === "KeyD") tecla = 1; else if (/^(Equal|NumpadAdd|ArrowUp|KeyW)$/.test(k)) zoom(1.2); else if (/^(Minus|NumpadSubtract|ArrowDown|KeyS)$/.test(k)) zoom(1 / 1.2); } }, true);
  addEventListener("keyup", (e) => { if (/^(ArrowLeft|KeyA|ArrowRight|KeyD)$/.test(e.code)) tecla = 0; }, true); addEventListener("blur", () => { tecla = 0; });
  $("rdX").onclick = fecha; $("rdPula").onclick = () => { if (!S.buyPhase.active || pausaPresa()) return; fecha(); SFX.round(); skipPause(); }; $("rdAbas").onclick = (e) => { const b = e.target.closest("[data-a]"); if (b) abaVai(b.dataset.a); };

  // ---------- canto da tela: avisa quando a missão muda. No celular o papel encolhe depois de lido; o texto inteiro fica no rádio ----------
  { const col = $("ruCol") || $("nh"), d = document.createElement("div"); d.id = "rdDica"; d.className = "off"; if (col) col.append(d); let tt = "", ate = 0, curto = 0;
    setInterval(() => {
      if (S.mode !== "play" || !S.player) return; const k = S.runId + M().id; if (run !== k) { run = k; DITO.length = 0; novas = 0; tt = ""; for (const q in deles) delete deles[q]; }
      const o = $("nhObj"), n = o && o.classList.contains("on") ? o._tt || "" : "", ag = performance.now(); if (n !== tt) { tt = n; if (n) { ate = ag + 12000; curto = ag + 8000; $("tqMapa") && $("tqMapa").classList.add("novo"); } } if (o) o.classList.toggle("curto", ag > curto);
      const h = "<b>" + (G_() ? "TOUCHPAD" : "M") + "</b>RÁDIO E MAPA"; if (d._h !== h) { d._h = h; d.innerHTML = h; } d.classList.toggle("off", ag > ate || !!(window.ETAPA && ETAPA.on)); /* nas etapas o papel da missão ocupa esse lugar */ if (ag > ate && $("tqMapa")) $("tqMapa").classList.remove("novo");
    }, 300); }
  E.classList.add("hidden"); return { abre, fecha, aberto, ouviu, rede, alvo, desenha, marca: poeMarca, lista, toca, vista: () => ({ z, ox, W, H, sel, tipo, aba, img: !!img, pinos: pinos.map((q) => ({ id: q.o.id, x: q.x, y: q.y })) }), get minha() { return marca; }, get deles() { return deles; } };
})();
