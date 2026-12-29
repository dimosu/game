// PERGAMINHO: papel enrolado no canto de cima à esquerda. Mouse em cima, ou toque: abre o caminho da noite,
// mostra onde a gente está, a fase e quanto dela já foi feito.
"use strict";
(() => {
  const P = "noir/pecas/etapas/", ROTA = [["adega", "A ADEGA", 19, 77], ["lava", "LAVA-RÁPIDO", 30, 53], ["quadra", "A QUADRA", 18, 30], ["laje", "A LAJE", 34, 25], ["van", "A ESTRADA", 47, 50], ["posto", "O POSTO", 44, 78], ["cristo", "O CRISTO", 59, 27], ["copa", "COPACABANA", 66, 74], ["metro", "O METRÔ", 77, 53], ["lapa", "A LAPA", 82, 28]];
  const st = document.createElement("style"); st.textContent = `
#qzPer{position:fixed;left:max(3vw,calc((100vw - 205vh)/2));top:3.2vh;z-index:38;display:none;font-family:Jost,"Century Gothic","Futura","Segoe UI",sans-serif}
body.noir.playing #qzPer.on{display:block}#qzPer img{image-rendering:pixelated;display:block}
#perRolo{width:30px;height:62px;padding:0;border:0;background:none;cursor:pointer;filter:drop-shadow(0 3px 5px #000);transition:transform .25s}#perRolo img{height:60px;margin:auto}#qzPer.aberto #perRolo{transform:rotate(-6deg) translateY(-2px)}
#perFolha{position:absolute;left:38px;top:0;width:min(600px,74vw,112vh);aspect-ratio:300/184;background:url(${P}pergaminho-aberto.png) 0 0/100% 100%;image-rendering:pixelated;clip-path:inset(0 100% 0 0);opacity:0;visibility:hidden;pointer-events:none;filter:drop-shadow(0 8px 18px #000c);transition:clip-path .42s cubic-bezier(.2,.8,.2,1),opacity .15s,visibility 0s .42s;container-type:inline-size;color:#3a2413}
#qzPer.aberto #perFolha{clip-path:inset(0 0 0 0);opacity:1;visibility:visible;transition:clip-path .42s cubic-bezier(.2,.8,.2,1),opacity .1s}
#perFolha svg{position:absolute;inset:0;width:100%;height:100%}#perFolha .lu{position:absolute;transform:translate(-50%,-50%);text-align:center;opacity:.42;filter:grayscale(.5)}#perFolha .lu img{width:9.4cqw;margin:auto}#perFolha .lu.ja{opacity:.85;filter:none}#perFolha .lu.eu{opacity:1;filter:none}
#perFolha .lu b{display:block;font-size:1.75cqw;letter-spacing:.06em;font-weight:700;white-space:nowrap;margin-top:.1cqw}#perFolha .lu.ja::after{content:"";position:absolute;right:-.6cqw;top:-.4cqw;width:1.1cqw;height:2.2cqw;border:solid #7c1f16;border-width:0 .5cqw .5cqw 0;transform:rotate(40deg)}
#perFolha .lu.eu::before{content:"";position:absolute;left:50%;top:-1cqw;width:12.5cqw;height:9.6cqw;border:.5cqw solid #8f2318;border-radius:48% 52% 46% 54%;transform:translateX(-50%) rotate(-5deg);animation:perP 1.4s ease-in-out infinite}@keyframes perP{50%{opacity:.45}}@media(prefers-reduced-motion:reduce){#perFolha .lu.eu::before{animation:none}#perFolha{transition:none!important}}
#perLeg{position:absolute;left:9.5%;right:9.5%;bottom:7.5%;display:grid;grid-template-columns:1fr auto;gap:.3cqw 2cqw;font-size:2.2cqw;font-weight:700;letter-spacing:.05em}#perLeg div{grid-column:1/3;height:1.5cqw;border:.3cqw solid #4a2e18;background:#a98a5c55;position:relative}#perLeg u{position:absolute;left:0;top:0;bottom:0;background:#8f2318}#perLeg i{position:absolute;top:-.8cqw;bottom:-.8cqw;width:.45cqw;background:#2b190c}
body.noir #etObj{margin-left:44px}body.noArsenal #qzPer{display:none!important}body.noir #nhObj{left:calc(var(--hm) + 44px)!important}`; document.head.append(st);
  const E = document.createElement("div"); E.id = "qzPer"; const pt = ROTA.map((r) => r[2] / 100 * 300 + "," + r[3] / 100 * 184 * .86).join(" ");
  E.innerHTML = '<button id="perRolo" type="button" aria-label="Abrir o mapa" title="Mapa da noite"><img alt="" src="' + P + 'pergaminho.png"></button><div id="perFolha"><svg viewBox="0 0 300 184"><polyline points="' + pt + '" fill="none" stroke="#5a3a20" stroke-width="1.3" stroke-dasharray="4 3"/></svg>' + ROTA.map((r) => '<div class="lu" data-l="' + r[0] + '" style="left:' + r[2] + "%;top:" + r[3] * .86 + '%"><img alt="" src="' + P + "mapa-" + r[0] + '.png"><b>' + r[1] + "</b></div>").join("") + '<div id="perLeg"><span id="perF"></span><span id="perN"></span><div><u></u><i></i></div></div></div>'; document.body.append(E);
  const $ = (i) => document.getElementById(i), abre = (v) => { E.classList.toggle("aberto", v); if (v) pinta(); }; let fixo = 0;
  $("perRolo").addEventListener("pointerenter", () => abre(true)); E.addEventListener("pointerleave", () => { if (!fixo) abre(false); });
  $("perRolo").addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); fixo = !fixo; abre(!!fixo || e.pointerType === "mouse" && E.matches(":hover")); $("perRolo").blur(); });
  for (const t of ["pointerdown", "mousedown", "touchstart"]) $("perRolo").addEventListener(t, (e) => e.stopPropagation(), { passive: true });
  /** lugar, número da fase e quanto dela já foi (0 a 1) */
  function onde() {
    const et = window.ETAPA && ETAPA.on; if (et) { const id = ETAPA.curta ? "lava" : ETAPA.id || ETAPA.nome || "van", v = ETAPA.progresso ? ETAPA.progresso() : null; return { id, pr: v == null ? null : v, tx: "" }; }
    const camp = window.HIST && HIST.camp(), viv = S.zs.filter((z) => z.state !== "dead" && !z.vil).length, paz = S.buyPhase.active || S.inter > 0, u = paz ? (S.spawned > 0 ? 1 : 0) : Math.max(0, Math.min(1, (S.spawned - viv) / Math.max(1, S.toSpawn))); return { id: M().id, pr: camp ? Math.max(0, Math.min(1, (S.round - 1 + u) / 15)) : u, tx: camp ? "ONDA " + S.round + " DE 15" : "HORDA " + S.round, inf: !camp };
  }
  function pinta() {
    const o = onde(), n = ROTA.findIndex((r) => r[0] === o.id), r = ROTA[n]; E.querySelectorAll(".lu").forEach((e, i) => { e.classList.toggle("ja", !o.inf && i < n); e.classList.toggle("eu", i === n); });
    $("perF").textContent = (o.inf ? "SOBREVIVÊNCIA · " : "FASE " + (n + 1) + " DE " + ROTA.length + " · ") + (r ? r[1] : ""); const k = o.pr == null ? 0 : o.pr; $("perN").textContent = (o.tx ? o.tx + " · " : "") + Math.floor(k * 100) + "%"; const b = $("perLeg").querySelector("div"); b.children[0].style.width = k * 100 + "%"; b.children[1].style.left = "calc(" + k * 100 + "% - .2cqw)";
  }
  setInterval(() => { const v = document.body.classList.contains("playing") && typeof S !== "undefined" && S.mode === "play" && S.player && !S.player.dead && !S.shopOpen && !(window.CINE && CINE.on); E.classList.toggle("on", !!v); if (!v) { fixo = 0; abre(false); } else if (E.classList.contains("aberto")) pinta(); }, 200);
  window.PERGAMINHO = { abre: (v) => { fixo = v; abre(v); }, onde };
})();
