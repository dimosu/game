// MENU DOS MINIGAMES: Van sem fim, Hordas, Battle e Defense. Escolhe a missão, o lugar e quantos parceiros vão junto.
// Também dá a capa de cada capítulo na tela de campanha.
"use strict";
window.QZMENU = (() => {
  const P = "noir/cenas/", CAPA = { adega: "z3_adega_festa", lava: "l1_ruas", quadra: "q1_torcida", laje: "p02b_beco", cristo: "a3_escadaria", copa: "o1_helicoptero", lapa: "a2_bonde" }, ok = {};
  const MODOS = [
    { k: "van", n: "VAN SEM FIM", d: "Um dirige, os outros atiram. A avenida só acaba quando a van acabar.", im: "v2_avenida" },
    { k: "horda", n: "HORDAS", d: "Escolha o lugar e aguente até onde der. Não tem onda final.", im: "a3b_escadaria" },
    { k: "battle", n: "BATTLE", d: "Quatro ondas de aquecimento e o chefe. Todos contra ele.", im: "c4_escuro" },
    { k: "defesa", n: "DEFENSE", d: "Uma máquina precisa terminar o serviço. Não deixe encostarem nela.", im: "a8_radio" },
    { k: "luta", n: "BRIGA DE VILÃO", d: "Um contra um, com os chefes que você já derrotou ou com o seu personagem. Contra o computador, contra um amigo do lado ou online.", im: "v2_briga" }];
  const st = document.createElement("style"); st.textContent = `
#qzMis{position:fixed;inset:0;z-index:70;display:none;background:#07080b;color:#e9dfc8;font-family:var(--hf,Jost,"Century Gothic",sans-serif);overflow:auto}#qzMis.on{display:flex;flex-direction:column;gap:clamp(12px,2.4vh,26px);padding:clamp(18px,5vh,56px) clamp(18px,5vw,90px)}
#qzMis h2{font-size:clamp(20px,3.6vh,38px);letter-spacing:.06em;margin:0;font-weight:700}#qzMis .tp{display:flex;justify-content:space-between;align-items:center;gap:20px}
#qzMis button{font:inherit;color:inherit;background:none;border:1px solid #6b5a3c;cursor:pointer;min-height:44px;padding:8px 18px;letter-spacing:.06em}#qzMis button:hover,#qzMis button:focus-visible{border-color:#e6b45a;outline:0;color:#fff}#qzMis button.sel{background:#c98a2e;border-color:#c98a2e;color:#140d04}
#qzMis .md{display:grid;grid-template-columns:repeat(5,1fr);gap:clamp(8px,1vw,18px);flex:1;min-height:220px;max-height:52vh}#qzMis .md button{position:relative;padding:0;overflow:hidden;text-align:left;background:#101218 center/cover;filter:saturate(.7) brightness(.62);transition:filter .2s}#qzMis .md button.sel,#qzMis .md button:hover,#qzMis .md button:focus-visible{filter:none;background-color:#101218;color:#fff}
#qzMis .md button.sel{border:2px solid #e6b45a}#qzMis .md span{position:absolute;left:0;right:0;bottom:0;padding:48px 16px 14px;background:linear-gradient(transparent,#07080bf2 55%)}#qzMis .md b{display:block;font-size:clamp(15px,2.5vh,25px);margin-bottom:4px}#qzMis .md small{display:block;font-size:clamp(12px,1.65vh,16px);line-height:1.4;letter-spacing:0;color:#d8cdb4}
#qzMis .op{display:flex;flex-wrap:wrap;gap:8px;align-items:center}#qzMis .op em{font-style:normal;color:#b59a62;min-width:9ch;font-size:14px}#qzMis .op button{font-size:14px}#qzMis .bora{background:#c98a2e;border-color:#c98a2e;color:#140d04;font-weight:700;font-size:20px;padding:10px 44px}#qzMis .bora:hover{color:#000!important}
#qzMis p{margin:0;color:#b9ae97;font-size:14px;line-height:1.5}#qzMis .fv{margin:auto;text-align:center;display:grid;gap:16px;justify-items:center}#qzMis .fv strong{font-size:clamp(44px,13vh,130px);line-height:1}@media(max-width:760px){#qzMis .md{grid-template-columns:1fr 1fr;max-height:none}#qzMis .md button{min-height:150px}}
#qzMis button:disabled{opacity:.38;cursor:default}#bMissoes{margin-top:6px}`; document.head.append(st);
  const el = document.createElement("div"); el.id = "qzMis"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Minigames"); document.body.append(el); const E = { k: "van", i: 0, m: "adega", b: 2 };
  const som = () => { try { SFX.swap(); } catch (e) {} }, b = (t, on, f, c) => { const q = document.createElement("button"); q.type = "button"; q.textContent = t; if (c) q.className = c; if (on) q.classList.add("sel"); q.setAttribute("aria-pressed", !!on); q.onclick = () => { som(); f(); }; return q; };
  const abertas = () => Object.keys(MISSOES.NM).filter(MISSOES.livre), tranca = (q, m) => { if (m && !MISSOES.livre(m)) { q.disabled = true; q.classList.remove("sel"); q.title = "Vença este capítulo na campanha para abrir"; } return q; };
  /** a escolha nunca fica num lugar fechado se existe um aberto */
  function ajeita() { const L = abertas(); if (!L.length) return; if (!MISSOES.livre(E.m)) E.m = L[0]; if (!MISSOES.livre(MISSOES.BATTLE[E.i].m)) { const i = MISSOES.BATTLE.findIndex((q) => MISSOES.livre(q.m)); if (i >= 0) E.i = i; } }
  function linha(t, L) { const d = document.createElement("div"); d.className = "op"; const e = document.createElement("em"); e.textContent = t; d.append(e, ...L); return d; }
  function pinta() {
    ajeita();
    const foco = document.activeElement && el.contains(document.activeElement) ? document.activeElement.textContent : "", R = MISSOES.recs(); el.innerHTML = ""; const tp = document.createElement("div"); tp.className = "tp"; const h = document.createElement("h2"); h.textContent = "MINIGAMES"; tp.append(h, b("VOLTAR", 0, fecha)); el.append(tp);
    const md = document.createElement("div"); md.className = "md"; for (const q of MODOS) { const c = b("", E.k === q.k, () => { E.k = q.k; pinta(); }); c.style.backgroundImage = `url(${P}${q.im}.webp)`; c.innerHTML = `<span><b>${q.n}</b><small>${q.d}</small></span>`; md.append(c); } el.append(md);
    if (E.k === "battle") el.append(linha("Chefe", MISSOES.BATTLE.map((q, i) => tranca(b(q.n + (R["battle:" + q.k] ? " ✔" : ""), E.i === i, () => { E.i = i; pinta(); }), q.m))));
    else if (E.k !== "van" && E.k !== "luta") el.append(linha("Lugar", Object.keys(MISSOES.NM).map((m) => tranca(b((E.k === "defesa" ? MISSOES.DEFESA[m].n : MISSOES.NM[m]) + (E.k === "horda" && R["horda:" + m] ? " · onda " + R["horda:" + m] : R[E.k + ":" + m] ? " ✔" : ""), E.m === m, () => { E.m = m; pinta(); }), m))));
    if (E.k !== "van" && E.k !== "luta" && !abertas().length) { const p = document.createElement("p"); p.textContent = "Vença um capítulo da campanha para abrir o lugar dele aqui. A van sem fim já está aberta."; el.append(p); }
    if (E.k === "van") { const p = document.createElement("p"); p.textContent = R["van:km"] ? "Seu recorde: " + String(R["van:km"]).replace(".", ",") + " km." : PAPEL.t("Ainda sem recorde. A Duda vai na janela da frente. Os parceiros atiram das janelas de trás. A cada posto o caminho até o próximo aumenta."); el.append(p); }
    if (E.k === "luta") { const p = document.createElement("p"); p.textContent = "Cada chefe que você derrota na história entra na briga, com os poderes dele, e libera a tela dele. O seu personagem luta desde o começo, com as skills que você escolher."; el.append(p); } else el.append(linha("Parceiros", ["Sozinho", "Mais 1", "Mais 2"].map((t, i) => b(t, E.b === i, () => { E.b = i; pinta(); }))));
    const f = document.createElement("div"); f.className = "op"; f.append(tranca(b("BORA", 0, vai, "bora"), E.k === "van" || E.k === "luta" ? null : E.k === "battle" ? MISSOES.BATTLE[E.i].m : E.m), b("MEU PERSONAGEM", 0, () => PROVADOR.abre(() => pinta()))); if (E.k !== "van" && E.k !== "luta" && typeof NET !== "undefined" && NET.logged) f.append(b("CHAMAR AMIGOS ONLINE", 0, () => { fecha(); document.getElementById("bOnline").click(); })); el.append(f);
    const alvo = [...el.querySelectorAll("button")].find((q) => foco && q.textContent === foco); if (alvo) alvo.focus();
  }
  function vai() { el.classList.remove("on"); if (E.k === "luta") return RINHA.abre(); MISSOES.inicia({ k: E.k, i: E.i, m: E.m }, E.b); }
  function abre() { try { SFX.init(); SFX.resume(); } catch (e) {} pinta(); el.classList.add("on"); el.querySelector(".md button.sel").focus(); }
  function fecha() { el.classList.remove("on"); MISSOES.larga(); UI.show("title"); }
  function fimVan(r) {
    try { toMenu(); } catch (e) { console.warn(e); } el.innerHTML = '<div class="fv"><h2>A VAN PAROU</h2><strong></strong><p></p><div class="op"></div></div>'; el.querySelector("strong").textContent = r.km.toFixed(1).replace(".", ",") + " km"; el.querySelector("p").textContent = (r.novo ? "Recorde novo!" : "Seu recorde: " + String(r.rec).replace(".", ",") + " km.") + (r.ab ? " " + r.ab + (r.ab === 1 ? " zumbi" : " zumbis") + " no caminho." : "");
    const o = el.querySelector(".op"), d = b("DE NOVO", 0, () => { E.k = "van"; vai(); }, "bora"); o.append(d, b("MINIGAMES", 0, () => { MISSOES.larga(); pinta(); }), b("MENU", 0, fecha)); el.classList.add("on"); d.focus();
  }
  addEventListener("keydown", (e) => { if (!el.classList.contains("on") || window.PROVADOR && PROVADOR.on) return; e.stopImmediatePropagation(); if (e.code === "Escape") { e.preventDefault(); fecha(); } }, true);
  const pl = document.getElementById("bPlay"); if (pl) { const q = document.createElement("button"); q.id = "bMissoes"; q.className = "btn yo"; q.type = "button"; q.textContent = "MINIGAMES"; q.onclick = () => { som(); abre(); }; const w = document.createElement("button"); w.id = "bPersona"; w.className = "btn yo"; w.type = "button"; w.textContent = "MEU PERSONAGEM"; w.style.marginTop = "6px"; w.onclick = () => { som(); PROVADOR.abre(); }; pl.after(q, w); }
  return { abre, fecha, fimVan, capa: (id) => CAPA[id] ? P + CAPA[id] + ".webp" : "" };
})();
// sons gravados: carrega os efeitos assim que o banco de som abre, para o primeiro toque já sair certo
{ const t = setInterval(() => { try { if (!SOM.idx || !SOM.load) return; clearInterval(t); Object.keys(SOM.idx).filter((k) => k.startsWith("n_") && !/^n_(ad|lv|qd|cp|mo|do|ob|ag|me|tr|ca)_/.test(k) /* os dos chefes entram quando o chefe aparece (golpesom.js) */).forEach((k, i) => setTimeout(() => SOM.load(k), i * 120)); } catch (e) {} }, 1500); }
// horda ao longe: na pausa entre ondas, à noite, eles se fazem ouvir
{ let q = 20; setInterval(() => { try { if (S.mode !== "play" || !S.player || CINE.on || CINE.filmeOn || S.period !== "noite") return; if (ETAPA.on && !/posto|tunel/.test(ETAPA.id)) return; if (--q > 0) return; q = 28 + Math.random() * 30; if (!S.zs.some((z) => z.state !== "dead" && Math.abs(z.x - S.player.x) < 260)) CINE.som.grava("horda", .22); } catch (e) {} }, 1000); }
