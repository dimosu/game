// CINEMA: toca o roteiro.js. Três coisas: filme (quadros ilustrados com profundidade), conversa travada dentro do jogo e entrada de chefe.
// Só apresentação: regra, onda e objetivo continuam no jogo. Em partida online nada trava, a fala vai para o rádio.
var CINE = window.CINE = (() => {
  const R = window.ROTEIRO, BASE = "noir/cenas/", cl = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, suave = (t) => t * t * (3 - 2 * t), rampa = (t, dur, tipo) => { const a = tipo === "lento" ? .12 : tipo === "acao" ? .72 : .46, e = Math.min(1, t / 1.15), r = 1 - Math.pow(1 - e, 4), l = cl(t / Math.max(5, dur), 0, 1); return a * r + (1 - a) * (l * .55 + suave(l) * .45); };
  const solo = () => !(typeof ONL !== "undefined" && ONL.live()), menos = () => { try { return matchMedia("(prefers-reduced-motion:reduce)").matches; } catch (e) { return false; } };
  // ---------- tela ----------
  const st = document.createElement("style"); st.textContent = `
#cine{position:fixed;inset:0;z-index:9000;display:none;font-family:Jost,"Century Gothic","Futura","Avenir Next","Segoe UI",sans-serif;color:#efe6d0;user-select:none;cursor:pointer}#cine.on{display:block}#cine.filme{background:#000}
#cine canvas.f,#cine iframe.nova{position:absolute;inset:0;width:100%;height:100%;border:0;pointer-events:none}#cine:not(.filme) canvas.f{display:none}
body.cinema #hud,body.cinema #nh,body.cinema #hiObj,body.cinema #hiRadio,body.cinema #tutTip,body.cinema #touch,body.cinema .tip,body.cinema .radio{opacity:0!important;pointer-events:none!important;transition:opacity .3s}#cine .b{position:absolute;left:0;right:0;height:0;background:#000;transition:height .55s cubic-bezier(.3,0,.2,1)}#cine .b.c{top:0}#cine .b.d{bottom:0}#cine.on.bar .b{height:12.5vh}
#cine{--m:max(4vw,calc((100vw - 190vh)/2))}#cine .fala{position:absolute;left:50%;bottom:max(3.2vh,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(66ch,90vw);text-align:center;font-size:clamp(15px,2.35vh,46px);line-height:1.45;text-shadow:0 2px 4px #000,0 0 14px #000;min-height:3em}
#cine .fala b{display:block;font-weight:400;font-size:.62em;letter-spacing:.34em;color:#d9bd7c;margin-bottom:.15em}#cine .fala.acao{font-style:italic;color:#b9ad92}
#wt{position:fixed;z-index:9001;left:max(3vw,calc((100vw - 190vh)/2));bottom:0;height:min(50vh,62vw);aspect-ratio:84/150;opacity:0;transform:translateY(28%) rotate(5deg);transform-origin:50% 100%;transition:opacity .22s,transform .42s cubic-bezier(.2,.9,.3,1.12);pointer-events:none;filter:drop-shadow(0 6px 14px #000c)}#wt.on{opacity:1;transform:translateY(8%) rotate(-1.5deg)}#wt.dir{left:auto;right:max(3vw,calc((100vw - 190vh)/2))}#wt.dir.on{transform:translateY(8%) rotate(1.5deg)}#wt.on.off2 .led{background:#3a0d08;box-shadow:none}
#wt.mini{height:min(31vh,40vw);left:max(2vw,calc((100vw - 205vh)/2));bottom:15vh}#wt.mini.on{transform:rotate(-2deg)}#wt>canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}
#wt .tela{position:absolute;left:14.3%;top:33.33%;width:71.4%;height:40%;overflow:hidden;background:#0c120c}#wt .tela canvas{position:absolute;inset:0;width:100%;height:100%;filter:saturate(.62) contrast(1.12) brightness(1.08)}#wt .tela canvas.ru{filter:none;image-rendering:pixelated;mix-blend-mode:screen}#wt .tela canvas.ret{animation:respira 4.6s ease-in-out infinite;transform-origin:50% 100%}#wt:not(.on) .tela canvas.ret{animation-play-state:paused}@keyframes respira{50%{scale:1.012 1.02}}@media(prefers-reduced-motion:reduce){#wt .tela canvas.ret{animation:none}}
#wt .tela::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(#0000 0 2px,#0005 2px 3px),radial-gradient(ellipse at 50% 45%,#0000 52%,#000a),linear-gradient(#9fdc6a1f,#5fae5a26);box-shadow:inset 0 0 10px #000}#wt .led{position:absolute;left:70.5%;top:26.4%;width:4.8%;height:2.7%;background:#3a0d08}#wt.fala .led{background:#ff4a2a;box-shadow:0 0 9px 2px #ff3a1a}#wt .qm{position:absolute;left:16%;right:16%;top:74.4%;font:400 clamp(7px,1.35vh,28px)/1.3 Jost,"Century Gothic","Futura","Segoe UI",sans-serif;letter-spacing:.14em;text-align:center;color:#c7e88e;white-space:nowrap;overflow:hidden}#wt.mini .qm{font-size:clamp(6px,.95vh,10px)}body.fRalph #wt{opacity:0!important}
#cine .dica{position:absolute;right:var(--m);bottom:1.6vh;font-size:clamp(10px,1.4vh,27px);letter-spacing:.2em;color:#a48d5d}#cine .pula{position:absolute;right:var(--m);top:2.4vh;font:inherit;font-size:clamp(11px,1.5vh,29px);letter-spacing:.24em;color:#c9b683;background:none;border:0;padding:.7em .4em;cursor:pointer}#cine .pula:hover,#cine .pula:focus-visible{color:#fff;outline:1px solid #7a6334}
#cine .nome{position:absolute;left:var(--m);bottom:19vh;opacity:0;transition:opacity .5s}#cine .nome.on{opacity:1}#cine .nome b{display:block;font-weight:400;font-size:clamp(30px,8.4vh,92px);letter-spacing:.06em;line-height:1;color:#efe6d0;text-shadow:0 0 40px #000,0 3px 8px #000}#cine .nome i{display:block;height:2px;width:0;background:#a5402e;margin:.9em 0;transition:width 1.1s .25s}#cine .nome.on i{width:min(420px,40vw)}#cine .nome span{font-size:clamp(13px,2.2vh,22px);letter-spacing:.08em;color:#cdb98a;text-shadow:0 1px 6px #000}
#cine .tit{position:absolute;inset:0;display:grid;place-content:center;text-align:center;opacity:0;transition:opacity 1.1s}#cine .tit.on{opacity:1}#cine .tit b{font-weight:400;letter-spacing:.16em;font-size:clamp(24px,6vh,64px)}#cine .tit span{letter-spacing:.4em;font-size:clamp(11px,1.9vh,18px);color:#b59a62;margin-top:1em}
#cine .gat{position:absolute;left:50%;bottom:17vh;transform:translateX(-50%);text-align:center;letter-spacing:.24em;font-size:clamp(13px,2vh,20px);color:#efe6d0;opacity:0;transition:opacity .8s}#cine .gat.on{opacity:1}#cine .gat u{display:block;height:3px;width:260px;margin:1em auto 0;background:#ffffff22}#cine .gat u i{display:block;height:100%;width:0;background:#a5402e}
#cine .cap{position:absolute;left:var(--m);top:15vh;opacity:0;transition:opacity 1s;letter-spacing:.3em;font-size:clamp(11px,1.7vh,16px);color:#b59a62;text-shadow:0 1px 6px #000}#cine .cap.on{opacity:1}#cine .cap b{display:block;font-weight:400;font-size:2.2em;letter-spacing:.06em;color:#efe6d0;margin-top:.3em}@media(max-height:480px){#cine .fala{bottom:max(1vh,env(safe-area-inset-bottom));line-height:1.25;min-height:2.6em;font-size:14px}#wt{height:52vh}}`; document.head.append(st);
  const E = document.createElement("div"); E.id = "cine"; E.innerHTML = '<canvas class="f"></canvas><div class="b c"></div><div class="b d"></div><div class="cap"><span></span><b></b></div><div class="nome"><b></b><i></i><span></span></div><div class="tit"><b></b><span></span></div><div class="gat"><span></span><u><i></i></u></div><div class="fala" aria-live="polite"><b></b><span></span></div><div class="dica"></div><button class="pula">PULAR</button>'; document.body.append(E);
  const eWT = document.createElement("div"); eWT.id = "wt"; eWT.innerHTML = '<canvas class="corpo" width="84" height="150"></canvas><div class="tela"><canvas class="ret" width="224" height="224"></canvas><canvas class="ret ret2" width="224" height="224"></canvas><canvas class="ru" width="60" height="60"></canvas></div><div class="led"></div><div class="qm"></div>'; document.body.append(eWT);
  // corpo do walkie-talkie: rádio velho de obra, gasto e remendado com fita
  { const c = eWT.querySelector(".corpo").getContext("2d"), q = (x, y, w, h, k) => { c.fillStyle = k; c.fillRect(x, y, w, h); };
    q(12, 0, 7, 40, "#0d0f0e"); q(13, 0, 3, 40, "#262b28"); q(13, 1, 1, 38, "#3b423d"); for (let y = 5; y < 36; y += 4) q(12, y, 7, 1, "#090a0a"); q(10, 34, 11, 5, "#171a18"); q(10, 34, 11, 1, "#343a36");
    q(58, 27, 13, 11, "#121413"); for (let x = 59; x < 71; x += 3) q(x, 27, 1, 10, "#3a403c"); q(58, 27, 13, 1, "#4a524c"); q(42, 31, 9, 7, "#15110c"); q(43, 31, 7, 2, "#c08a2c");
    q(5, 38, 74, 112, "#070808"); q(4, 41, 76, 109, "#070808"); q(6, 39, 72, 111, "#2b302b"); q(5, 42, 74, 108, "#2b302b"); q(6, 39, 72, 2, "#4d554c"); q(5, 42, 2, 108, "#414840"); q(76, 42, 3, 108, "#171a17"); q(8, 42, 67, 1, "#363c35");
    q(2, 58, 3, 26, "#0f1110"); q(1, 60, 2, 22, "#a5402e"); q(1, 60, 1, 22, "#cf6a4c"); // botão de falar
    q(9, 47, 66, 66, "#0a0c0a"); q(10, 48, 64, 64, "#3c4239"); q(10, 48, 64, 1, "#121412"); q(10, 48, 1, 64, "#121412"); q(11, 49, 62, 62, "#0b0d0b"); q(12, 110, 60, 10, "#10160e"); q(9, 120, 66, 2, "#0a0c0a"); q(11, 111, 62, 9, "#141b10");
    for (let y = 126; y < 148; y += 4) for (let x = 14; x < 46; x += 4) { q(x, y, 2, 2, "#080908"); q(x, y + 2, 2, 1, "#3f463d"); } for (const [x, y, k] of [[52, 126, "#565f54"], [62, 126, "#565f54"], [52, 135, "#565f54"], [62, 135, "#8c6a2a"]]) { q(x, y, 8, 6, "#0c0e0c"); q(x + 1, y, 6, 5, k); q(x + 1, y, 6, 1, "#8a9486"); }
    for (const [x, y] of [[8, 44], [74, 44], [8, 123], [74, 123]]) { q(x, y, 2, 2, "#0c0d0c"); q(x, y, 1, 1, "#8b9488"); } for (let i = 0; i < 46; i++) { const x = 6 + (i * 37) % 70, y = 40 + (i * 53) % 108; if (x > 9 && x < 75 && y > 46 && y < 122) continue; q(x, y, 1 + i % 3, 1, i % 2 ? "#5b645a" : "#1b1e1b"); }
    c.save(); c.translate(66, 142); c.rotate(-.5); q(-14, -4, 30, 8, "#b9ad8a"); q(-14, -4, 30, 1, "#d8cda9"); q(-14, 3, 30, 1, "#8c8264"); c.restore(); }
  const $q = (s) => E.querySelector(s); let cv = $q("canvas.f"); const eFala = $q(".fala"), eRet = eWT.querySelector(".ret"), eRet2 = eWT.querySelector(".ret2"), eNome = $q(".nome"), eTit = $q(".tit"), eGat = $q(".gat"), eCap = $q(".cap"), eDica = $q(".dica");
  // ---------- som: tudo sintetizado, na saída do jogo ----------
  const som = (() => {
    let base = null, tom = null; const saida = () => { try { const q = SFX.noirSaida && SFX.noirSaida(); return q && q.ac.state === "running" ? q : null; } catch (e) { return null; } };
    const ruido = (c, s) => { const b = c.createBuffer(1, c.sampleRate * s | 0, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const n = c.createBufferSource(); n.buffer = b; return n; };
    const env = (c, t, v, a, d) => { const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); return g; };
    const batida = (q, t, f, v, d) => { const o = q.ac.createOscillator(), g = env(q.ac, t, v, .006, d); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .45, t + d); o.connect(g); g.connect(q.master); SFX.solta(o, g); o.start(t); o.stop(t + d + .1); };
    const chia = (q, t, v, d, f, Q, tipo) => { const n = ruido(q.ac, d + .1), b = q.ac.createBiquadFilter(), g = env(q.ac, t, v, .01, d); b.type = tipo || "bandpass"; b.frequency.value = f; b.Q.value = Q || 1; n.connect(b); b.connect(g); g.connect(q.master); SFX.solta(n, b, g); n.start(t); };
    /** assobio da mãe: três notas, com sopro e um leve deslize entre elas */
    function assobio(q, t0, k = 1, v = .13) { const c = q.ac, o = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(), N = [[0, 1568, .3], [.42, 1318, .26], [.78, 1760, .72]]; l.frequency.value = 5.2; lg.gain.value = 9; l.connect(lg); lg.connect(o.frequency); g.gain.setValueAtTime(0, t0); for (const [a, f, d] of N) { const t = t0 + a; o.frequency.setValueAtTime(f * k * .94, t); o.frequency.exponentialRampToValueAtTime(f * k, t + .07); g.gain.linearRampToValueAtTime(v, t + .05); g.gain.setValueAtTime(v, t + d * .6); g.gain.linearRampToValueAtTime(0.0001, t + d); chia(q, t, v * .22, d, f * k, 5); } const dl = c.createDelay(1), dg = c.createGain(); dl.delayTime.value = .31; dg.gain.value = .3; o.connect(g); g.connect(q.master); g.connect(dl); dl.connect(dg); dg.connect(q.master); dg.connect(dl); o.start(t0); l.start(t0); o.stop(t0 + 1.6); l.stop(t0 + 1.6); setTimeout(() => { try { dg.disconnect(); } catch (e) {} }, 5000); }
    const FX = {
      assobio: (q, t) => assobio(q, t + .15), assobio2: (q, t) => assobio(q, t + .5, .667, .11),
      lapis: (q, t) => { for (let i = 0; i < 7; i++) chia(q, t + i * .13 + Math.random() * .04, .09, .1, 3200 + Math.random() * 1400, 1.4); },
      boom: (q, t) => { batida(q, t, 90, .7, 1.4); chia(q, t, .5, 1.8, 420, .6, "lowpass"); chia(q, t + .05, .2, .7, 2600, .8); }, tiro: (q, t) => { batida(q, t + .9, 130, .7, .4); chia(q, t + .9, .55, .35, 1500, .5); chia(q, t + .95, .18, 2.6, 500, .5, "lowpass"); },
      batida: (q, t) => { for (const a of [.2, .48, .76, 1.7, 1.98, 2.26]) { batida(q, t + a, 210, .28, .16); chia(q, t + a, .1, .09, 900, 2); } }, placar: (q, t) => { for (let i = 0; i < 9; i++) chia(q, t + i * .09, .12, .04, 1800, 4); batida(q, t + 1.1, 160, .4, .3); },
      motor: (q, t) => { for (const a of [.1, .5, .8, 1.9, 2.2, 2.5, 2.7]) batida(q, t + a, 74, .3, .22); const o = q.ac.createOscillator(), g = env(q.ac, t + 3, .16, .5, 4), f = q.ac.createBiquadFilter(); o.type = "sawtooth"; o.frequency.setValueAtTime(34, t + 3); o.frequency.linearRampToValueAtTime(52, t + 4); f.type = "lowpass"; f.frequency.value = 260; o.connect(f); f.connect(g); g.connect(q.master); o.start(t + 3); o.stop(t + 8); },
      apaga: (q, t) => { for (const a of [0, .3, .42, .9]) chia(q, t + a, .16, .06, 2400, 3); batida(q, t + 1.2, 120, .5, 1.2); }, passo: (q, t) => { batida(q, t, 62, .55, .3); chia(q, t, .1, .1, 500, 1); }, arrasta: (q, t) => chia(q, t, .13, .5, 700, 1.2), titulo: (q, t) => { batida(q, t, 58, .8, 2.2); chia(q, t, .24, 1.6, 240, .7, "lowpass"); }, coracao: (q, t) => { batida(q, t, 58, .5, .16); batida(q, t + .22, 50, .36, .2); }
    };
    /** cama de som: "nada" cala tudo; "esperanca" abre um acorde quente; padrão é um grave quase parado */
    const CAMA = { grave: [[55, .05], [82.4, .022]], tenso: [[49, .07], [52, .05], [98, .014]], esperanca: [[98, .035], [146.8, .032], [196, .03], [246.9, .022], [293.7, .02], [392, .012]], horda: [[46, .08], [49, .07], [69, .04]], nada: [] };
    function cama(n) { if (n === tom) return; const q = saida(); if (base) { try { const c = base.c, g = base.g; g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(0, c.currentTime, n === "nada" ? .08 : .7); const os = base.os; setTimeout(() => os.forEach((o) => { try { o.stop(); } catch (e) {} }), 4000); } catch (e) {} base = null; } tom = n; if (!q || !n || !CAMA[n] || !CAMA[n].length) return; const c = q.ac, g = c.createGain(), f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = n === "esperanca" ? 1300 : 420; g.gain.value = 0; g.gain.setTargetAtTime(1, c.currentTime, n === "esperanca" ? 1.6 : 1); f.connect(g); g.connect(q.master); const os = []; for (const [h, v] of CAMA[n]) for (const d of [-.4, .4]) { const o = c.createOscillator(), a = c.createGain(); o.type = n === "esperanca" ? "triangle" : "sawtooth"; o.frequency.value = h + d; a.gain.value = v; o.connect(a); a.connect(f); o.start(); os.push(o); } base = { c, g, os }; }
    // ---------- o lugar da cena: cada ilustração tem o fundo gravado dela (media/sfx/lugar_*). "nada" na cena é silêncio de respiro: o lugar fica pela metade, nunca mudo ----------
    const CV = "c_carnaval_vazio", FN = { z1b: "festa:.9", z2: "festa:.5", z3: "festa:.9", z4a: "c_rodoviaria:.9", z4b: "c_porta_horda:1", z4c: "c_fogo:.9", z5b: "c_manha:1", p01: "c_chuva_rua:.9", p02b: "c_chuva_rua:1", p03: "c_vela:.8 c_chuva_dentro:.4", p04: "adega:.8 c_chuva_dentro:.5", p05b: "c_oficina:1", p06: "c_oficina:.7", p07: "c_oficina:.9", p08b: "c_chuva_rua:1", p10: "c_oficina:.5 c_chuva_dentro:.6", b1: "c_estatica:.5 c_oficina:.4", b2: "c_estatica:.6 c_oficina:.4", l1: "c_chuva_rua:1", l2: "c_chuva_rua:.8", l3: "lava:.6 c_chuva_dentro:.6", l4: "c_carro:1", l5: "c_carro_anda:.8 c_chuva_rua:.4", q1: "quadra:.9", q2: "quadra:.9", q3: "quadra:.9", j1: "laje:.6 c_chuva_rua:.6", j2: "c_vela:.8 c_chuva_dentro:.4", j3: "c_chuva_dentro:1", j4: "c_vela:1", j5: "c_carro_anda:.8", v1: "c_carro_anda:.9", v2: "c_carro_anda:.6 c_chuva_rua:.6", v3: "posto:.8 c_chuva_rua:.4", c1: "cristo:.9", c2: "cristo:.7 c_estatica:.3", c3: "cristo:.4 c_estatica:.35", c4: "cristo:.8", c5: "c_madrugada:1", o1: "c_heli:1", o2: "copa:.9", o3b: "c_vela:.7 copa:.4", o4b: "copa:.9", t1: "metro:.9", t2: "metro:.9", t5: "c_estatica:.4 metro:.6", a1: CV + ":1", a2: CV + ":1", a3b: CV + ":1", f1: CV + ":1", f2: CV + ":.8", f3: CV + ":.7", f4: CV + ":.9", f5: CV + ":.8", f6: CV + ":.8", s5: CV + ":.9", g1: CV + ":.9", a6: "c_madrugada:1", a8: "c_madrugada:.7 c_estatica:.4", a9: "c_vela:.8", a10: "c_estrada:1", s4: "c_estrada:1", g2: "c_galpao:.9", g3: "c_galpao:1", g4: "c_galpao:1", g5: "c_galpao:.9", g6: "c_galpao:1", g7: "c_galpao:1" };
    const prepara = (q) => { const M_ = window.SOM; if (M_ && M_.idx) for (const w of quer(q).split(" ")) if (w) M_.load("lugar_" + w.split(":")[0]); };
    const FT = {}; let ultFn = "", duc = 1;
    const quer = (q) => q ? (q.img && FN[q.img.split("_")[0]] || (q.preto || q.titulo ? ultFn : "")) : "";
    /** chamado a cada quadro do filme. q = cena atual (nulo apaga tudo) */
    function fundo(q, falando, prox) {
      const s = saida(), M_ = window.SOM; if (!s || !M_ || !M_.idx) return; const c = s.ac, now = c.currentTime, e = quer(q), alvo = {}; if (q && q.img) ultFn = e; for (const k of [e, quer(prox)]) for (const w of k ? k.split(" ") : []) M_.load("lugar_" + w.split(":")[0]);
      const mx = SFX.mix || {}, geral = .8 * (mx.a != null ? mx.a : .8) * (q ? q.preto || q.titulo ? .35 : q.som === "nada" ? .55 : 1 : 0); duc += ((falando ? .62 : 1) - duc) * .06; for (const w of e ? e.split(" ") : []) { const [k, v] = w.split(":"); alvo[k] = +v * geral * duc; }
      for (const k in alvo) if (!FT[k]) { const L = M_.buf["lugar_" + k]; if (!L) continue; const o = c.createBufferSource(), g = c.createGain(); o.buffer = L[0]; o.loop = true; g.gain.value = 0; o.connect(g); g.connect(s.master); o.start(now, Math.random() * L[0].duration); FT[k] = { o, g }; }
      for (const k in FT) { const t = FT[k], v = alvo[k] || 0; SFX.mira(t.g.gain, v, v ? .45 : .5); if (!v) { t.fim = t.fim || now + 3; if (now > t.fim || !q) { try { t.o.stop(now + 3); } catch (x) {} delete FT[k]; } } else t.fim = 0; }
    }
    const TOM = { MARCOS: 128, DUDA: 214, JUNINHO: 168, LUANA: 196, RAFAEL: 104, "DONO DO ESCURO": 70, "SEU JORGE": 122, "DEDÉ": 172, "SEU ADEMIR": 134, WAGNER: 118, "TONINHO RECIBO": 150, "DRA. HELENA": 188, "SHEILA PEDÁGIO": 176, "CAPITÃO": 66, "DONA NENÉM": 232, "DONA LÚCIA": 206, "SEU TIÃO": 112, "DR. OTÁVIO": 140, "MAQUINISTA": 74, ELIAS: 116, "SEU MOACIR": 108, "CLÁUDIO": 142, "SEU NILTON": 126 };
    return {
      /** som gravado (media/sfx/n_*.mp3). Devolve false quando não existe ou ainda não carregou */
      grava(n, v = .9, x) { try { const k = "n_" + n; if (!(window.SOM && SOM.has)) return false; if (!SOM.has(k)) { SOM.load && SOM.load(k); return false; } FXP.som(k, x == null && S.player ? S.player.x : x || 0, v, { rev: 0 }); return true; } catch (e) { return false; } },
      toca(n) { if (n === "batida" && !CINE.filmeOn) { if (this.grava("impacto", .8)) return; } else if (this.grava(n)) return; const q = saida(); if (q && FX[n]) try { FX[n](q, q.ac.currentTime + .02); } catch (e) {} }, cama, fundo, prepara, get fundos() { return Object.fromEntries(Object.entries(FT).map(([k, t]) => [k, +t.g.gain.value.toFixed(2)])); },
      letra(quem) { const q = saida(); if (!q) return; const t = q.ac.currentTime, f = (TOM[quem] || 150) * (.94 + Math.random() * .14), o = q.ac.createOscillator(), b = q.ac.createBiquadFilter(), g = env(q.ac, t, .035, .008, .05); o.type = "sawtooth"; o.frequency.value = f; b.type = "bandpass"; b.frequency.value = 700 + Math.random() * 500; b.Q.value = 2.4; o.connect(b); b.connect(g); g.connect(q.master); SFX.solta(o, b, g); o.start(t); o.stop(t + .08); },
      acorda() { try { SFX.unlock && SFX.unlock(); const q = SFX.noirSaida && SFX.noirSaida(); if (q && q.ac.state !== "running") q.ac.resume(); } catch (e) {} }
    };
  })();
  // ---------- imagens ----------
  const IM = {}; const img = (n) => IM[n] || (IM[n] = new Promise((k) => { let v = 0; const i = new Image(), t = setTimeout(() => { delete IM[n]; k(null); }, 60000); /* internet lenta: quem espera é a miniatura na tela, não a fala */ i.onload = () => { clearTimeout(t); k(i); }; i.onerror = () => { if (++v < 4) return setTimeout(() => { i.src = BASE + n + ".webp?t=" + v; }, 700 * v); clearTimeout(t); delete IM[n]; k(null); }; i.src = BASE + n + ".webp"; }));
  // miniatura de cada cena (tools/noir/mini.py): aparece na hora, amaciada, enquanto a ilustração não chega
  let MINI = null; const mini = async (n) => { try { MINI = MINI || await (await fetch("noir/mini.json")).json(); } catch (e) { MINI = null; } if (!MINI || !MINI[n]) return null; const i = new Image(); i.src = "data:image/webp;base64," + MINI[n]; try { await i.decode(); } catch (e) { return null; } return i; }; mini("");
  /** baixa antes as primeiras cenas de um filme, uma de cada vez, para não disputar a internet com o que está na tela */
  let esq = 0; async function esquenta(L, n = 5) { if (esq || acheNova(L)) return; esq = 1; for (const q of (L || []).filter((c) => c.img).slice(0, n)) { const tr = window.EUCENA && EUCENA.troca(q); for (const a of tr ? [tr.img] : CAM[q.img] ? ["cam/" + q.img + "_f", "cam/" + q.img + "_g"] : [q.img, q.img + "_z"]) try { await (await fetch(BASE + a + ".webp")).blob(); } catch (e) {} } }
  // rosto de cada pessoa: [arquivo, x, y, lado] em fração da largura da imagem. As expressões trocam só o arquivo
  const QUEM = {
    MARCOS: { base: ["p07_marcos_vira", .42, .0, .27], boca: 0, ex: {} },
    DUDA: { base: ["p08b_duda", .32, .015, .32], boca: 1, ex: { medo: "au_p08_medo", pesar: "au_p08_pesar", engole: "au_p08_engole", susto: "au_p08_medo" } }
  };
  const ARQ = { JUNINHO: "r_juninho", LUANA: "r_luana", "DONA NENÉM": "r_nenem", "SEU TIÃO": "r_tiao", "CAPITÃO": "r_capitao", RAFAEL: "r_rafael", "DONO DO ESCURO": "r_dono", "SEU JORGE": "r_jorge", "DEDÉ": "r_dede", "SEU ADEMIR": "r_ademir", WAGNER: "r_wagner", "TONINHO RECIBO": "r_recibo", "DRA. HELENA": "r_helena", "SHEILA PEDÁGIO": "r_pedagio", "DONA LÚCIA": "r_lucia", "DR. OTÁVIO": "r_otavio", MAQUINISTA: "r_maquinista", OBSERVADOR: "r_observador", ELIAS: "r_observador", "SEU MOACIR": "r_wagner", "CLÁUDIO": "r_afogado", "SEU NILTON": "r_momo" }, FOLHA = { "": 0, fala: 1, medo: 2, susto: 2, raiva: 2, pesar: 3, sorriso: 3, olhos: 3 };
  let retAtual = ""; /** quem está presente em missão aparece equipado na conversa (ETAPA.rosto = { DIMO: "_missao" }). Só pelo rádio, de longe, o rosto é o normal */ const outro = (q) => window.ETAPA && ETAPA.on && ETAPA.rosto && ETAPA.rosto[q] || "", nomeRet = (q) => "ret_" + q.split(" ").pop().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase() + outro(q);
  /** retrato com boca que abre, na mesma pose. Folha 2x2: neutro, falando, tenso, sentido */
  async function retrato(quem, ex, boca, lado) {
    const ch = quem + ex + boca + outro(quem), c = eRet.getContext("2d"); if (ch === retAtual) return; retAtual = ch; let i, r; const festa = window.ETAPA && ETAPA.on && { DUDA: "r_duda_festa", MARCOS: "r_marcos_festa" }[quem], temF = festa && await img(festa); if (retAtual !== ch) return;
    if (QUEM[quem] && !temF) { const q = QUEM[quem]; let e = ex && q.ex[ex] || q.base; r = Array.isArray(e) ? e : [e, ...q.base.slice(1)]; let n = r[0]; if (quem === "DUDA" && boca && !ex) n = "boca_p08_meia"; i = await img(n) || await img(q.base[0]); if (!i || retAtual !== ch) return; c.clearRect(0, 0, 224, 224); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high"; const L = i.width; c.drawImage(i, r[1] * L, r[2] * L, r[3] * L, r[3] * L, 0, boca && quem !== "DUDA" ? 1 : 0, 224, 224); }
    else { const n = temF ? festa : ARQ[quem]; i = n && await img(n); if (retAtual !== ch) return; if (!i && (i = await img(nomeRet(quem)))) { if (retAtual !== ch) return; c.clearRect(0, 0, 224, 224); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high"; c.drawImage(i, 0, 0, 224, 224); eWT.classList.toggle("dir", !!lado); eWT.classList.add("on"); return; } if (!i) { eWT.classList.remove("on"); return; } const k = boca ? 1 : FOLHA[ex] || 0, L = i.width / 2, m = L * .012; c.clearRect(0, 0, 224, 224); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high"; c.drawImage(i, k % 2 * L + m, (k >> 1) * L + m, L - m * 2, L - m * 2, 0, 0, 224, 224); }
    eWT.classList.toggle("dir", !!lado); eWT.classList.add("on");
  }
  /** retrato que fala: laço de vídeo por pessoa, com passagem suave entre o desenho parado e a fala; sem laço, fica o desenho respirando */
  const RT = { m: 0, n: "" };
  function retratoFala(quem, ex, falando, lado, dt) {
    const festa = window.ETAPA && ETAPA.on && /^(DUDA|MARCOS)$/.test(quem), n = "ret_" + quem.split(" ").pop().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase() + (festa ? "_festa" : ""), v = laco(n); if (RT.n !== n) { if (LV[RT.n]) LV[RT.n].pause(); RT.n = n; RT.m = 0; eRet2.style.opacity = 0; }
    retrato(quem, ex, 0, lado); if (!v || menos()) return;
    if (falando && v.paused && RT.m === 0) { v.currentTime = 0; v.play().catch(() => {}); } RT.m = cl(RT.m + (falando && v.readyState >= 2 ? dt / .22 : -dt / .4), 0, 1); if (RT.m === 0 && !v.paused) v.pause();
    const g = eRet2.getContext("2d"); eRet2.style.opacity = eWT.classList.contains("on") ? suave(RT.m) : 0; if (RT.m > 0 && v.readyState >= 2) { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.drawImage(v, 0, 0, 224, 224); }
  }
  // tela do rádio: chia ao ligar, risca de leve durante a fala; a voz sem dono é só chiado
  const WT = { q: "", t: 0, n: 0 }, RU = eWT.querySelector(".ru").getContext("2d"), eQM = eWT.querySelector(".qm");
  function telinha(quem, falando, dt) {
    if (!eWT.classList.contains("on")) { WT.q = ""; return; } if (WT.q !== quem) { WT.q = quem; WT.t = 0; eQM.textContent = quem; } WT.t += dt; WT.n -= dt; eWT.classList.toggle("fala", !!falando); if (WT.n > 0) return; WT.n = .055; const so = quem === "RÁDIO", f = so ? .8 : WT.t < .4 ? 1 - WT.t * 1.7 : .07, im = RU.createImageData(60, 60), d = im.data, bar = (WT.t * 34 | 0) % 90;
    for (let y = 0; y < 60; y++) { const risco = Math.random() < (so ? .05 : .012), b = Math.abs(y - bar) < 3 ? .16 : 0; for (let x = 0; x < 60; x++) { const i = (y * 60 + x) * 4, v = (Math.random() * f + b + (risco ? .35 : 0)) * 190; d[i] = v * .8; d[i + 1] = v; d[i + 2] = v * .72; d[i + 3] = 255; } }
    RU.putImageData(im, 0, 0); if (so) { RU.fillStyle = "#c9ff9a"; for (let x = 0; x < 60; x++) RU.fillRect(x, 30 + Math.sin(x * .7 + WT.t * 23) * Math.sin(x * .13 + WT.t * 5) * (falando ? 15 : 2) | 0, 1, 2); }
  }
  /** rádio durante a ação: a mesma telinha, pequena, enquanto a legenda está na tela */
  const RD = { k: "", t0: 0, l: 0 };
  function radio(quem, txt) {
    const ag = performance.now() / 1000, dt = Math.min(.1, ag - RD.l); RD.l = ag; if (V.on || T.on) { RD.k = ""; return; } const k = txt && quem && quem !== PAPEL.eu() ? quem + "|" + txt : ""; if (k !== RD.k) { RD.k = k; RD.t0 = ag; if (!k) { tiraRetrato(); return; } } if (!k) return; eWT.classList.add("mini"); const fa = ag - RD.t0 < txt.length * .058 + .4;
    if (quem === "RÁDIO") { eRet.getContext("2d").clearRect(0, 0, 224, 224); retAtual = "rd"; eRet2.style.opacity = 0; eWT.classList.remove("dir"); eWT.classList.add("on"); } else retratoFala(quem, "", fa, 0, dt); telinha(quem, fa, dt);
  }
  const LADO = { MARCOS: 0 }, tiraRetrato = () => { eWT.classList.remove("on"); eRet2.style.opacity = 0; RT.m = 0; if (LV[RT.n]) LV[RT.n].pause(); retAtual = ""; };
  // ---------- quadro ilustrado: cor + profundidade, com chuva, luz que tremula e grão ----------
  let gl = null, P = null, U = {}, TX = {}, quadroVivo = null;
  const VS = "#version 300 es\nin vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}";
  const FS = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D A,D,V,W;uniform vec4 K;uniform vec4 C;uniform vec4 M;uniform vec4 F;uniform vec4 G;uniform vec2 T;uniform vec2 L;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float prof(vec2 u){return texture(D,u).r;}
// ilustração com atuação: V e W são dois laços de vídeo (calado e falando), K.x a passagem entre eles, K.y quanto do vídeo entra.
// O que não se mexe continua sendo a ilustração em resolução cheia; o vídeo só entra onde há movimento.
vec3 cena(vec2 w){ vec3 a=texture(A,w).rgb; if(K.y<=0.)return a; vec3 m=mix(textureLod(V,w,0.).rgb,textureLod(W,w,0.).rgb,K.x), mb=mix(textureLod(V,w,2.5).rgb,textureLod(W,w,2.5).rgb,K.x), ab=textureLod(A,w,3.7).rgb; vec3 e=abs(mb-ab); float mv=smoothstep(.028,.085,max(e.r,max(e.g,e.b))); return mix(a,m,mv*K.y); }
void main(){
  // cabe em qualquer monitor: corta no maximo 14% da altura (ou 34% da largura); o que sobra vira a propria cena, espelhada, borrada e escura
  float asp=T.x/T.y, rz=asp/(1672./941.); vec2 q=v-.5; if(rz>1.){ float c1=min(rz,1.16); q.y/=c1; q.x*=rz/c1; } else { float c1=max(rz,.66); q.x*=c1; q.y*=c1/rz; }
  vec2 u=C.xy+q/C.z; vec2 w=u; for(int i=0;i<5;i++){float d=prof(w)-.45; w=u-(M.xy+(u-C.xy)*M.w)*d;} float d=prof(w);
  float pt_=smoothstep(.42,.75,d); w.y+=sin(M.z*1.45)*.0016*pt_; w.x+=sin(M.z*.72+w.y*3.)*.0009*pt_; // respiração e balanço de quem está perto
  float ve=smoothstep(.55,.2,d)*smoothstep(.45,1.,w.y); w.x+=(sin(w.y*46.+M.z*1.7)+sin(w.x*31.-M.z*1.1))*.0006*ve; // vento em fio, folha e roupa ao fundo
  if(L.x>.5) w=u-(M.xy+(u-C.xy)*M.w)*1.7*(.08+.3*pow(1.-clamp(u.y,0.,1.),2.)-.45);
  vec2 fr=max(vec2(0.),abs(w-.5)-.5); float fo=max(fr.x,fr.y); w=1.-abs(1.-mod(w,2.)); w=clamp(w,vec2(.001),vec2(.999)); vec3 c=L.x>.5?texture(A,w).rgb:cena(w);
  if(L.x>.5){ // cena em camadas: fundo, gente e frente andam cada um na sua distância. Quem respira é o próprio desenho, preso pela base: a textura nunca muda
    vec2 mo=(M.xy+(u-C.xy)*M.w)*1.7; vec2 g=u-mo*.12; float al=smoothstep(.02,.95,g.y); g.y-=(sin(M.z*1.45)*.5+.5)*.0042*al; g.x+=sin(M.z*.62)*.0024*al*al;
    vec4 pe=texture(V,g); float so=textureLod(V,g+vec2(-.004,.012),4.5).a; c*=1.-.42*so*(1.-pe.a); c=mix(c,pe.rgb,pe.a); d=mix(.25,.6,pe.a);
    if(L.y>.5){ vec2 p=u-mo*.62; vec4 fe=texture(W,p); float s2=textureLod(W,p+vec2(0.,.01),4.5).a; c*=1.-.3*s2*(1.-fe.a); c=mix(c,fe.rgb,fe.a); d=mix(d,.95,fe.a); } } if(fo>0.){ float bo=smoothstep(0.,.09,fo); c=mix(c,textureLod(A,w,5.2).rgb*.62,bo)*(1.-smoothstep(.02,.62,fo)*.8); } float l=dot(c,vec3(.3,.59,.11));
  float quente=smoothstep(.25,.7,c.r-c.b)*smoothstep(.35,.8,l); float tre=.5+.5*sin(M.z*11.+sin(M.z*4.7)*3.); c*=1.+quente*(tre-.5)*.22*G.y;
  c=mix(vec3(l),c,F.x); c=mix(c,c*vec3(1.05,1.,.92),smoothstep(.2,.8,l)*.5);
  vec2 px=floor(v*T/3.)*3.; // efeitos presos numa grade de 3 pixels
  { vec2 n=vec2(w.x*3.-M.z*.035,w.y*2.2+M.z*.012); vec2 i0=floor(n*3.),f0=fract(n*3.); f0=f0*f0*(3.-2.*f0); float nv=mix(mix(h(i0),h(i0+vec2(1,0)),f0.x),mix(h(i0+vec2(0,1)),h(i0+1.),f0.x),f0.y); float nb=smoothstep(.45,.95,nv)*smoothstep(.75,.15,d)*.16; vec3 am=textureLod(A,w,6.).rgb; c=mix(c,am*1.35+.015,nb); } // névoa que anda atrás das pessoas, com a cor da própria cena
  if(G.w>.0){ float li=floor(v.y*T.y/3.); float n=h(vec2(li,floor(M.z*18.))); c=mix(c,vec3(h(px+floor(M.z*24.))),(.07+.5*step(.985,n))*G.w); c*=1.-.13*mod(li,2.)*G.w; c=mix(c,c*vec3(.75,1.,1.08),.5*G.w); }
  c+=vec3(.55,.65,.9)*F.w*(1.-d*.5); vec2 z=v-.5; c*=1.-smoothstep(.3,.95,length(z*vec2(1.,.95)))*.75; c=mix(c,c*c*1.5,F.z*.4); c+=(h(gl_FragCoord.xy+fract(M.z*7.)*91.)-.5)*.022;
  o=vec4(c*F.y,1.); }`;
  function liga() {
    if (gl && !gl.isContextLost()) return true;
    if (gl) { const c = cv.cloneNode(false); cv.replaceWith(c); cv = c; TX = {}; U = {}; } // a placa de vídeo caiu: tela nova, e as imagens da cena sobem de novo
    gl = cv.getContext("webgl2", { alpha: false, antialias: false }); if (!gl) return false; const s = (t, c) => { const q = gl.createShader(t); gl.shaderSource(q, c); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) console.error("cinema", gl.getShaderInfoLog(q)); return q; };
    P = gl.createProgram(); gl.attachShader(P, s(gl.VERTEX_SHADER, VS)); gl.attachShader(P, s(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(P, 0, "p"); gl.linkProgram(P); gl.useProgram(P); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); for (const n of ["A", "D", "V", "W", "K", "C", "M", "F", "G", "T", "L"]) U[n] = gl.getUniformLocation(P, n); gl.uniform1i(U.A, 0); gl.uniform1i(U.D, 1); gl.uniform1i(U.V, 3); gl.uniform1i(U.W, 4); return true;
  }
  const textura = (n, i) => { if (TX[n]) return TX[n]; const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1); if (i) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([115, 115, 115, 255])); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return TX[n] = t; };
  // ---------- rosto vivo: vídeo gerado a partir do áudio da fala. Trocar a dublagem = gerar o clipe de novo; o jogo não muda ----------
  let VZ = {}; const leVozes = () => fetch(BASE + "voz/lista.json", { cache: "no-cache" }).then((r) => r.ok ? r.json() : {}).then((j) => { VZ = j; if (window.RADIO) RADIO.lista(j); }).catch(() => {}); leVozes(); setInterval(leVozes, 180000); // "QUEM|texto" -> voz. Mudou o texto, a voz velha deixa de valer
  /** a fala como está no roteiro, antes da troca de papéis (noir/papel.js) */
  const cru = (f) => f && f.cru || f;
  const voz = (f) => f && f.cru && (f.cru[0] !== f[0] || f.cru[1] !== f[1]) ? VZ[f[0] + "|" + f[1]] || "" : f && (f[3] && /^[nmd]\d/.test(f[3]) ? f[3] : VZ[(f[0] || "NARRADOR") + "|" + f[1]]) || "";
  let CL = {}; fetch(BASE + "fala/lista.json").then((r) => r.ok ? r.json() : {}).then((j) => { CL = j; }).catch(() => {}); const VD = {};
  /** clipe da fala: CL[voz] = { img, antes, fim }. "fim" é onde a voz acaba; dali em diante a pessoa segue respirando, indo e voltando */
  function clipe(voz) { const c = CL[voz]; if (!c) return null; if (!VD[voz]) { const v = VD[voz] = document.createElement("video"); v.muted = true; v.playsInline = true; v.preload = "auto"; v.src = BASE + "fala/" + voz + ".mp4"; } return { ...c, v: VD[voz], voz }; }
  /** o clipe serve aqui? Só no retrato da conversa dentro do jogo; no filme quem atua são os laços */
  const serve = (z) => { const c = z && CL[z]; return c && c.ret && !V.on ? c : null; };
  /** depois da voz, a pessoa vai e volta no trecho final, respirando */
  function respira(w, dt) { if (w.v.currentTime < w.v.duration - .06) return; w.v.pause(); w.r = (w.r || 0) + dt; const L = Math.max(.1, w.v.duration - w.fim - .08), k = w.r % (L * 2); if (!w.v.seeking) w.v.currentTime = w.v.duration - .07 - (k < L ? k : L * 2 - k); }
  let rv = null;
  /** retrato vivo: desenha o quadro atual do vídeo. Devolve false quando a fala não tem clipe */
  function retratoVivo(z, lado, dt) {
    if (!serve(z)) { rv = null; return false; } if (!rv || rv.voz !== z) rv = clipe(z); respira(rv, dt); if (rv.v.readyState < 2) return true; retAtual = "vivo" + z; const c = eRet.getContext("2d"); c.imageSmoothingEnabled = false; c.drawImage(rv.v, 0, 0, 224, 224); eWT.classList.toggle("dir", !!lado); eWT.classList.add("on"); return true;
  }
  // ---------- atuação: cada ilustração tem um laço calado (corpo, respiração, vento) e, só quando a pessoa fala em cena, um laço falando ----------
  let VI = {}; fetch(BASE + "vivo/lista.json").then((r) => r.ok ? r.json() : []).then((j) => { for (const n of j) VI[n] = 1; }).catch(() => {}); const LV = {};
  const chaveFala = (q, f) => (f = cru(f)) && f[0] ? q.img + "_" + f[0].split(" ").pop().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase() : "";
  function laco(n) { if (!VI[n]) return null; let v = LV[n]; if (!v) { v = LV[n] = document.createElement("video"); v.muted = v.loop = v.playsInline = true; v.preload = "auto"; v.src = BASE + "vivo/" + n + ".mp4"; } return v; }
  // ---------- cena em camadas (cenas/cam): fundo, gente e frente em arquivos separados. lista.json: nome -> [1, tem frente, [variações]] ----------
  let CAM = {}; fetch(BASE + "cam/lista.json").then((r) => r.ok ? r.json() : {}).then((j) => { CAM = j; }).catch(() => {});
  const nomeV = (q) => q.split(" ").pop().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  async function camadas(q) { const n = q.img, k = CAM[n]; if (!k) return null; const I = await Promise.all([img("cam/" + n + "_f"), img("cam/" + n + "_g"), k[1] ? img("cam/" + n + "_p") : null, img("cam/" + n + "_z"), ...(k[2] || []).map((v) => img("cam/" + n + "_g_" + v))]); return I[0] && I[1] ? I : null; }
  /** rosto em pixel, quadro a quadro (cenas/cam/<cena>_r_<quem>_<quadro>.png): 4 bocas, 3 olhos e 2 sobrancelhas. Só o pedaço da boca ou do olho muda; a forma da boca sai do som da voz */
  async function rostos(q, c, base) {
    const k = (CAM[q.img] || [])[3]; if (!k) return; const R = {}; await Promise.all(Object.keys(k).map((n) => Promise.all(k[n].map(async ([p, nome, x, y, w, h]) => { const I = await imgPng("cam/" + q.img + "_r_" + n + "_" + nome); if (I) (R[n] = R[n] || {})[nome] = { I, p, x, y, w, h }; }))));
    for (const n in R) { const L = Object.values(R[n]), x = Math.min(...L.map((o) => o.x)), y = Math.min(...L.map((o) => o.y)); R[n].cx = [x, y, Math.max(...L.map((o) => o.x + o.w)) - x, Math.max(...L.map((o) => o.y + o.h)) - y]; const v = document.createElement("canvas"); v.width = R[n].cx[2]; v.height = R[n].cx[3]; R[n].v = v; R[n].est = { boca: "", olho: "", k: "" }; } c.R = R; c.base = base;
  }
  const imgPng = (n) => new Promise((ok) => { const i = new Image(); setTimeout(() => ok(null), 9000); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = BASE + n + ".png"; });
  function poe(c, r) {
    const e = r.est, k = e.boca + "|" + e.olho; if (k === e.k) return; e.k = k; const [x, y, w, h] = r.cx, d = r.v.getContext("2d"); d.clearRect(0, 0, w, h); d.drawImage(c.base, x, y, w, h, 0, 0, w, h); for (const n of [e.olho, e.boca]) if (n && r[n]) d.drawImage(r[n].I, r[n].x - x, r[n].y - y);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, c.G); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1); gl.texSubImage2D(gl.TEXTURE_2D, 0, x, c.base.height - y - h, gl.RGBA, gl.UNSIGNED_BYTE, r.v); gl.generateMipmap(gl.TEXTURE_2D);
  }
  function atuaCam(q, dt) {
    const c = q.cam3; c.at = c.G; c.t += dt; if (!c.R) return; const f = F.l && F.l[F.i], quem = f && f[0] ? nomeV(cru(f)[0]) : ""; if (f !== c.f) { c.f = f; c.pk = .04; c.ate = 0; c.forte = c.t + .25; }
    let n = 0, zc = 0, falando = 0; if (c.R[quem] && F.t >= 0 && f[1] !== "...") { if (F.voz && !F.voz.ended && F.voz.an) { const a = F.voz.an, w = c.w; a.getFloatTimeDomainData(w); for (let i = 0; i < w.length; i++) { n += w[i] * w[i]; if (i && w[i] * w[i - 1] < 0) zc++; } n = Math.sqrt(n / w.length); zc /= w.length; falando = 1; } else if (F.voz ? !F.voz.ended && !F.voz.an : F.t < f[1].length * .058) { n = Math.max(0, Math.sin(c.t * 21)) * .1; zc = Math.sin(c.t * 5) > 0 ? .02 : .08; falando = 1; } } c.pk = Math.max(n, (c.pk || .04) * (1 - dt * .25), .02);
    if ((c.seg -= dt) > 0) return; c.seg = 1 / 12; // doze quadros por segundo, como o resto da animação do jogo
    for (const m in c.R) {
      const r = c.R[m], e = r.est, fala = falando && m === quem, k = n / c.pk; e.boca = !fala ? "" : k < .12 ? "fecha" : k > .55 ? "a" : zc < .035 ? "o" : "e";
      if (!e.pi) e.pi = c.t + 1 + Math.random() * 2; if (c.t > e.pi) { e.pi = c.t + 2.2 + Math.random() * 3.4; e.q = 3; } let o = ""; if (e.q > 0) { o = e.q === 2 ? "pisca" : "meio"; e.q--; } else if (fala && k > .8 && c.t > c.forte) { c.ate = c.t + .35 + Math.random() * .4; c.forte = c.ate + .7 + Math.random(); c.so = /raiva|ordem/.test(f[2] || "") || f[1].includes("!") ? "brava" : "alta"; } if (!o && fala && c.t < c.ate) o = c.so; e.olho = o; poe(c, r);
    }
  }
  function prepara(q) { if (!q || !q.img) return; if (CAM[q.img]) return; laco(q.img); (q.falas || []).forEach((f) => laco(chaveFala(q, f))); }
  function soltaLacos() { for (const n in LV) { LV[n].pause(); LV[n].removeAttribute("src"); LV[n].load(); delete LV[n]; } }
  function sobeQuadro(n, v, un) { if (v.readyState < 2) return !!TX["lv_" + n]; const c = "lv_" + n; textura(c, v); gl.activeTexture(un); gl.bindTexture(gl.TEXTURE_2D, TX[c]); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, v); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); return true; }
  function atua(q, dt) {
    const at = q.at || (q.at = { m: 0, k: 0, fala: "" }), f = F.l && F.l[F.i], b = laco(q.img), nf = chaveFala(q, f), v = laco(nf), dura = f ? f[1].length * .058 + .25 : 0, fala = !!(v && F.t >= 0 && (F.voz ? !F.voz.ended : F.t < dura) && f[1] !== "...");
    if (fala && at.fala !== nf && at.m < .02) at.fala = nf; else if (!fala && at.m < .02) at.fala = ""; const vf = at.fala ? laco(at.fala) : null;
    const alvo = fala && at.fala === nf ? 1 : 0; at.m = cl(at.m + (alvo ? dt / .28 : -dt / .5), 0, 1); if (menos()) at.m = 0;
    if (b && b.paused && !menos()) b.play().catch(() => {}); if (vf) { if (at.m > 0 && vf.paused) { vf.currentTime = 0; vf.play().catch(() => {}); } else if (at.m === 0 && !vf.paused) vf.pause(); }
    const tb = b && sobeQuadro(q.img, b, gl.TEXTURE3), tf = vf && at.m > 0 && sobeQuadro(at.fala, vf, gl.TEXTURE4); at.k = Math.min(1, at.k + (tb || tf ? dt / .4 : 0)); at.V = tb ? "lv_" + q.img : tf ? "lv_" + at.fala : ""; at.W = tf ? "lv_" + at.fala : at.V; at.so = !tb;
  }
  function pinta(q, t, preto) {
    const w = Math.min(1920, cv.clientWidth * (devicePixelRatio || 1) | 0), hh = w * cv.clientHeight / Math.max(1, cv.clientWidth) | 0; if (cv.width !== w || cv.height !== hh) { cv.width = w; cv.height = hh; } gl.viewport(0, 0, w, hh);
    if (!q.A) { gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); return; } gl.useProgram(P);
    const c = q.cam || [.5, .5, 1.04, .5, .5, 1.12], k = menos() ? .5 : rampa(t, q.dur || 8, q.ritmo || (q.som === "nada" ? "lento" : q.fx === "faisca" || q.treme ? "acao" : "")), z = mix(c[2], c[5], k), tr = q.treme && t < 2.4 && !menos() ? (1 - t / 2.4) * .012 : 0, bal = menos() ? 0 : 1;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, q.A); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, q.D); const at = q.at && q.at.V ? q.at : null; if (at) { gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, TX[at.V]); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, TX[at.W]); } { const s = at ? suave(at.m) : 0; gl.uniform4f(U.K, s, at ? (at.so ? s : at.k) : 0, 0, 0); }
    if (q.cam3) { gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, q.cam3.at); if (q.cam3.P) { gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, q.cam3.P); } } gl.uniform2f(U.L, q.cam3 ? 1 : 0, q.cam3 && q.cam3.P ? 1 : 0);
    const mg = .5 / z, X = cl(mix(c[0], c[3], k), mg, 1 - mg), Y = cl(1 - mix(c[1], c[4], k), mg, 1 - mg); const vv = VI[q.img], PA = window.PARTICULAS, C = [X + (Math.random() - .5) * tr, Y + (Math.random() - .5) * tr, z, 0], Mv = [((k - .5) * (vv ? .034 : .078) * (c[3] >= c[0] ? 1 : -1) + Math.sin(t * .5) * (vv ? .003 : .007)) * bal, ((k - .5) * (vv ? .014 : .026) + Math.sin(t * .37) * (vv ? .002 : .005)) * bal, t + 3, vv ? 0 : (k - .5) * .1 * bal]; gl.uniform4f(U.C, ...C); gl.uniform4f(U.M, ...Mv);
    const ra = PA && PA.RAIO.has(q.img) && (t % 7.3 < .09 || t % 7.3 > .2 && t % 7.3 < .27) && !menos() ? .3 : 0;
    gl.uniform4f(U.F, q.sat, 1 - preto, q.tom || 0, ra); gl.uniform4f(U.G, 0, q.fx === "estatica" ? .3 : 1, 0, q.fx === "estatica" ? 1 : 0); gl.uniform2f(U.T, w, hh); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (PA && !menos()) { gl.activeTexture(gl.TEXTURE0); PA.desenha(gl, q, t, { C, M: Mv, T: [w, hh], F: [q.sat, 1 - preto, 0, 0] }); gl.useProgram(P); }
  }
  // ---------- fala: letra a letra, com voz quando existe ----------
  const F = { l: null, i: 0, n: 0, t: 0, fim: 0, voz: null, cb: null, auto: 0 };
  const mostraDica = (t) => { eDica.textContent = t || ""; };
  // de onde vem a voz: pelo rádio (quem está longe) ou do lugar da cena, com o eco dele
  const SALA = { p04: "sala", p05b: "sala", p06: "sala", p07: "sala", p08b: "sala", p10: "sala", a8: "carro", a9: "sala", b1: "sala", c3: "sala", j3: "sala", j4: "sala", j5: "carro", l2: "sala", l3: "sala", l4: "carro", o3b: "sala", t1: "tunel", t2: "tunel", t5: "sala", v1: "carro", v2: "carro", g2: "sala", g3: "azulejo", g4: "sala", g5: "sala", g6: "azulejo", g7: "azulejo", z4b: "sala", c1: "carro" };
  const VILAO = /^(OBSERVADOR|AGENTE 000|HOMEM DE TERNO|SEU ADEMIR|WAGNER|TONINHO RECIBO|DEDÉ|MOMO|DONO DO ESCURO|MAQUINISTA|SHEILA PEDÁGIO|DRA\. HELENA|GUARÁ-01|ELIAS|SEU MOACIR|CLÁUDIO|SEU NILTON|RAFAEL|CAPITÃO|CAPITÃO BRITO)$/;
  function ondeSoa(f) {
    const q = cru(f)[0]; if (!q || q === "NARRADOR") return "seco"; if (q === "RÁDIO") return "longe";
    if (V.on) { const g = V.q && V.q.img || ""; if (g === "a8_radio" && q === "DONA LÚCIA") return "longe"; return SALA[g.split("_")[0]] || (g ? "rua" : "seco"); }
    return q === "MARCOS" || VILAO.test(q) || window.PALCO && PALCO.tem(q) ? window.RADIO && RADIO.lugar ? RADIO.lugar() : "rua" : "radio";
  }
  function fala(l0, i) {
    const l = l0.papel ? l0 : l0.map((f) => PAPEL.fala(f)); l.papel = 1; const f = l[i]; F.l = l; F.i = i; F.n = 0; F.t = 0; F.fim = 0; if (F.voz) { F.voz.pause(); F.voz = null; } if (!f) return; eFala.classList.toggle("acao", !f[0]); eFala.children[0].textContent = f[0] || ""; eFala.children[1].textContent = ""; som.acorda();
    const z = voz(f); if (f[3] && f[3] !== z) som.toca(f[3]); if (z) { const a = new Audio(BASE + "voz/" + z + ".mp3"), c = serve(z); a.volume = .9; const mo = ondeSoa(f); a.onerror = () => { F.voz = null; }; const vai = () => { if (F.l !== l || F.i !== i) return; if (window.RADIO && RADIO.daTela) RADIO.daTela(a, mo); a.play().then(() => { if (F.l === l && F.i === i) F.voz = a; else a.pause(); }).catch(() => {}); }; if (c) { // rosto e voz largam juntos: espera o vídeo carregar (no máximo 2 s)
        const w = clipe(z).v; let foi = 0; F.t = -99; const larga = () => { if (foi || F.l !== l || F.i !== i) return; foi = 1; w.currentTime = 0; w.play().catch(() => {}); F.t = -c.antes; setTimeout(vai, c.antes * 1000); }; if (w.readyState >= 3) larga(); else { w.addEventListener("canplay", larga, { once: true }); setTimeout(larga, 2000); }
      } else if (radioFala()) { F.t = -99; const te = performance.now(), ve = () => { if (F.l !== l || F.i !== i) return; if (radioFala() && performance.now() - te < 12000) return setTimeout(ve, 90); F.t = 0; vai(); }; ve(); } else vai(); }
  }
  /** alguém ainda está no meio de uma frase no rádio: a conversa só começa quando a pessoa terminar */
  const radioFala = () => !!(window.RADIO && RADIO.tocando);
  /** devolve true quando a lista de falas acabou */
  function falaPasso(dt, ret) {
    const f = F.l && F.l[F.i]; if (!f) return true; F.t += dt; const tx = f[1], v = F.voz, cps = v && v.duration ? tx.length / Math.max(.8, v.duration * .92) : f[0] === "CAPITÃO" || f[0] === "MAQUINISTA" || f[0] === "RAFAEL" && tx[0] === "." ? 11 : 40, n = Math.max(0, Math.min(tx.length, F.t * cps | 0));
    if (n !== F.n) { F.n = n; eFala.children[1].textContent = tx.slice(0, n); if (!v && f[0] && n % 2 && /\w/.test(tx[n - 1] || "")) som.letra(f[0]); }
    if (ret) { eWT.classList.remove("mini"); const qm = f[0], fa = F.t < tx.length * .058 + .25 && tx !== "...", aqui = cru(f)[0] === "MARCOS" || /^(HOMEM DE TERNO|AGENTE 000|GUARÁ-01)$/.test(cru(f)[0]) /* está em cena: não fala pelo rádio */ || window.PALCO && PALCO.tem(cru(f)[0]); if (!qm) eWT.classList.add("off2"), eRet2.style.opacity = 0; else if (aqui || qm === "BILHETE") tiraRetrato(); else { eWT.classList.remove("off2"); if (qm === "RÁDIO") { eRet.getContext("2d").clearRect(0, 0, 224, 224); retAtual = "rd"; eRet2.style.opacity = 0; eWT.classList.remove("dir"); eWT.classList.add("on"); } else retratoFala(qm, f[2] || "", fa, 0, dt); } telinha(qm, fa, dt); }
    if (n >= tx.length && (!v || v.ended || F.t > v.duration + .1)) F.fim += dt; if (F.fim > (F.auto || 1.1) + tx.length * .032) return prox(); return false;
  }
  function prox() { if (F.voz) { F.voz.pause(); F.voz = null; } if (F.i + 1 >= F.l.length) { F.l = null; return true; } fala(F.l, F.i + 1); return false; }
  /** toque ou tecla: completa a frase; se já está completa, passa */
  function toque() { const f = F.l && F.l[F.i]; if (!f) { T.toq = 1; return; } if (F.t < -50 && radioFala()) { RADIO.para(); return; } if (F.n < f[1].length && F.t < 30) { F.t = 999; if (F.voz) { F.voz.pause(); F.voz = null; } return; } F.fim = 99; }
  // ---------- filme ----------
  const V = { on: 0, q: null, i: -1, t: 0, fim: null, saiu: 0, raf: 0, last: 0, seg: 0 };
  // ---------- cenas novas (noir/cine/): cada uma roda no próprio motor, numa página dentro do #cine. Aqui ficam só a porta de entrada, o pular e o momento de segurar a tecla.
  // Quem joga com a Duda no lugar do Marcos, aparelho fraco ou cena que falhar ao abrir: toca a versão ilustrada do roteiro, como antes.
  const COMNOVA = { prologo: ["abre", "leva", "fim"], adega: ["abre", "fim"], lava: ["abre", "fim"], quadra: ["abre", "fim"], laje: ["abre", "fim"], van: ["abre", "fim"], cristo: ["abre", "fim"], copa: ["abre", "fim"], metro: ["abre", "fim"], lapa: ["abre", "fim", "salva"] }; let quebrou = 0;
  const temNova = () => !quebrou && solo() && PAPEL.eu() === "MARCOS" && DEVP.kind !== "fraco" && !/velhas/.test(location.search);
  const acheNova = (L) => { if (!L || !temNova()) return null; const l = R.lapa; if (l.ralphMorto && L[0] === l.ralphMorto[0]) return ["lapa.ralphMorto", "lapa.fim", "lapa.gancho"]; for (const k in COMNOVA) for (const q of COMNOVA[k]) if (R[k] && R[k][q] === L) return k + q === "lapafim" ? ["lapa.fim", "lapa.gancho"] : [k + "." + q]; return null; };
  const VERSAO = ((document.currentScript && document.currentScript.src.split("?v=")[1]) || ""), volCena = () => { const m = SAVE.d.mix || {}, g = (m.g == null ? 100 : m.g) / 100, v = (m.v == null ? 100 : m.v) / 100; return typeof SFX !== "undefined" && SFX.muted ? 0 : Math.min(1, g * v); };
  /** nenhuma cena começa por cima de quem está falando. O mundo segue, ninguém se machuca, e a cena entra quando a pessoa acaba a frase */
  let ESP = null;
  const falando = () => { try { return HIST.X.falando || radioFala(); } catch (e) { return false; } };
  function depoisDaFala(fn) {
    const fala_ = falando; if (!fala_()) return fn();
    if (ESP) ESP.morto = 1; const e = ESP = { t: 0, l: performance.now() }; try { HIST.X.termina(0); } catch (x) {}
    const olha = () => { if (e.morto) return; const a = performance.now(), dt = Math.min(.1, (a - e.l) / 1000); e.l = a; if (S.mode === "play" && !document.hidden) e.t += dt; if (S.mode === "menu" || S.mode === "over") { ESP = null; return; } if (S.player) S.player.iT = Math.max(S.player.iT || 0, .4); if (e.t > 9) try { HIST.X.termina(1); } catch (x) {} if (fala_() && e.t < 20) return setTimeout(olha, 60); ESP = null; fn(); }; olha();
  }
  function cenaNova(ids, fim, cap, reserva) { depoisDaFala(() => cenaJa(ids, fim, cap, reserva)); }
  function cenaJa(ids, fim, cap, reserva) {
    fecha0(); V.on = 1; if (typeof soltaTudo === "function" && S.input) soltaTudo(); try { SFX.mus(null); HIST.X.cala(); } catch (e) {} V.L = null; V.q = null; F.l = null; V.i = -1; V.fim = fim; V.seg = 0; V.aperta = 0; V.pulaQ = 0; E.className = "on filme"; $q(".pula").style.display = ""; mostraDica("CARREGANDO A CENA"); som.acorda(); som.cama(null);
    const f = document.createElement("iframe"); f.className = "nova"; f.allow = "autoplay"; f.tabIndex = -1; f.src = "noir/cine/index.html#f=" + ids.join(",") + "&n=" + Math.max(0, window.LEVE ? LEVE.nivel : 0) + "&vol=" + volCena() + "&v=" + VERSAO; cv.after(f);
    const N = V.nova = { f, pronto: 0, gat: "", t0: performance.now(), l: performance.now(), manda: (o) => f.contentWindow && f.contentWindow.postMessage(o, location.origin), falha: (q) => { if (V.nova !== N) return; console.warn("cena nova", q); if (N.pronto) return acaba(); if (!/falta (o som|a arte)/.test(String(q && q.message || q))) quebrou = 1; /* som ou arte que faltou é só desta cena */ f.remove(); V.nova = null; V.on = 0; fecha0(); reserva(); } };
    N.ouve = (e) => { const m = e.data; if (e.source !== f.contentWindow || !m || !m.cine || V.nova !== N) return; if (m.pronto) { N.pronto = 1; mostraDica(""); if (cap) { eCap.children[0].textContent = cap[0]; eCap.children[1].textContent = PAPEL.t(cap[1]); setTimeout(() => V.nova === N && eCap.classList.add("on"), 700); setTimeout(() => eCap.classList.remove("on"), 5200); } } if (m.gatilho) { N.gat = m.gatilho; V.seg = 0; eGat.children[0].textContent = PAPEL.t(m.gatilho); eGat.classList.add("on"); } if (m.fim) acaba(); if (m.erro) N.falha(m.erro); };
    addEventListener("message", N.ouve); N.vis = () => N.manda({ cmd: "para", v: document.hidden }); document.addEventListener("visibilitychange", N.vis);
    const passoN = (ag) => { if (V.nova !== N) return; requestAnimationFrame(passoN); const dt = Math.min(.05, (ag - N.l) / 1000); N.l = ag; if (!N.pronto && ag - N.t0 > 25000) return N.falha("demorou"); if (!N.gat) return; const a = V.seg; V.seg = V.aperta ? Math.min(1, V.seg + dt / 2.2) : Math.max(0, V.seg - dt * .8); if ((V.seg * 5 | 0) > (a * 5 | 0)) som.toca("coracao"); eGat.querySelector("i").style.width = V.seg * 100 + "%"; if (V.seg >= 1) { N.gat = ""; eGat.classList.remove("on"); N.manda({ cmd: "vai" }); } }; requestAnimationFrame(passoN);
  }
  function filme(L, fim, cap) { const ids = acheNova(L); if (ids) return cenaNova(ids, fim, cap, () => filmeVelho(L, fim, cap)); filmeVelho(L, fim, cap); }
  function filmeVelho(L, fim, cap) { depoisDaFala(() => velhoJa(L, fim, cap)); }
  async function velhoJa(L, fim, cap) {
    if (!L || !L.length || !liga()) return fim && fim(); fecha0(); V.on = 1; if (typeof soltaTudo === "function" && S.input) soltaTudo(); try { SFX.mus(null); HIST.X.cala(); } catch (e) {} V.L = L; V.i = -1; V.fim = fim; V.pular = 0; E.className = "on filme"; requestAnimationFrame(() => E.classList.add("bar")); mostraDica("TOQUE PARA CONTINUAR"); $q(".pula").style.display = ""; eFala.children[0].textContent = eFala.children[1].textContent = "";
    if (cap) { eCap.children[0].textContent = cap[0]; eCap.children[1].textContent = PAPEL.t(cap[1]); setTimeout(() => eCap.classList.add("on"), 700); setTimeout(() => eCap.classList.remove("on"), 5200); }
    som.acorda(); som.prepara(L[0]); L.slice(0, 3).forEach((q) => adianta(q)); await avanca(); V.last = performance.now(); cancelAnimationFrame(V.raf); V.raf = requestAnimationFrame(passoF);
  }
  const carrega = async (q) => { let n = q.img, [a, d] = await Promise.all([img(n), img(n + "_z")]); if (!a && q.alt) { n = q.alt; [a, d] = await Promise.all([img(n), img(n + "_z")]); } return [a, d]; };
  async function avanca() {
    V.troca = 1; V.i++; const q = V.L[V.i]; if (!q) return acaba(); const sq = V.i; eTit.classList.remove("on"); eGat.classList.remove("on"); V.seg = 0; som.cama(q.som && ["nada", "esperanca", "horda"].includes(q.som) ? q.som : q.titulo || q.preto ? "nada" : "grave"); if (q.som && !["nada", "esperanca", "horda"].includes(q.som)) som.toca(q.som);
    const n = { ...q, sat: q.sat == null ? V.sat || .82 : q.sat, A: null, D: null }; n.eu = window.EUCENA ? EUCENA.troca(q) : null; if (window.EUCENA) EUCENA.nova(V.eu, n.eu); V.eu = n.eu;
    if (q.img) { const viva = () => V.on && V.i === sq && !gl.isContextLost(), p = sobe(q, n, viva); let ok = await Promise.race([p, passa(280)]); if (V.i !== sq || !V.on) return;
      if (!ok) { // a ilustração ainda está vindo: mostra a miniatura já, e a fala espera um pouco por ela
        const a = n.eu ? n.eu.img : q.img, m = await mini(a) || q.alt && await mini(q.alt); if (V.i !== sq || !V.on) return; if (m && !n.A && viva()) { n.A = textura("mini_" + a, m); n.D = textura("_plano"); n.vindo = 1; } if (n.A) { V.q = n; V.t = 0; V.sai = 0; F.l = null; eFala.children[0].textContent = eFala.children[1].textContent = ""; if (n.vindo) mostraDica("CARREGANDO A CENA"); ok = await Promise.race([p, passa(6000)]); if (V.i !== sq || !V.on) return; mostraDica("TOQUE PARA CONTINUAR"); } else { await p; if (V.i !== sq || !V.on) return; } } }
    n.dur = q.falas.reduce((s, f) => s + 1.4 + f[1].length * .06, 1); V.t = V.q === n ? Math.min(V.t, .5) : 0; V.q = n; V.troca = 0; V.sai = 0; if (q.titulo) { eTit.children[0].textContent = PAPEL.t(q.titulo[0]); eTit.children[1].textContent = PAPEL.t(q.titulo[1]); eTit.classList.add("on"); eFala.children[0].textContent = eFala.children[1].textContent = ""; }
    if (q.falas.length) fala(q.falas, 0); else { F.l = null; eFala.children[0].textContent = eFala.children[1].textContent = ""; } const p = V.L[V.i + 1]; adianta(p);
  }
  const passa = (ms) => new Promise((k) => setTimeout(() => k(0), ms));
  const adianta = (q) => { if (!q || !q.img) return; const tr = window.EUCENA && EUCENA.troca(q); if (tr) { img(tr.img); return; } if (CAM[q.img]) camadas(q); else { carrega(q); prepara(q); } };
  /** põe na placa de vídeo a ilustração da cena, em camadas quando existe */
  async function sobe(q, n, viva) {
    if (n.eu) { const i = await img(n.eu.img); if (!i || !viva()) return 0; n.A = textura("eu_" + n.eu.img + n.eu.borra, EUCENA.fundo(i, n.eu)); n.D = textura("_plano"); n.vindo = 0; return 1; }
    { const cm = await camadas(q); if (!viva()) return 0; if (cm) { const c = n.cam3 = { G: textura("cam_" + q.img + "_g", cm[1]), P: cm[2] ? textura("cam_" + q.img + "_p", cm[2]) : null, V: {}, w: new Float32Array(512), t: 0, pi: 1.2, ate: 0, seg: 0, ab: false }; c.at = c.G; rostos(q, c, cm[1]); (CAM[q.img][2] || []).forEach((v, i) => { if (cm[4 + i]) c.V[v] = textura("cam_" + q.img + "_g_" + v, cm[4 + i]); }); n.A = textura("cam_" + q.img + "_f", cm[0]); n.D = textura(cm[3] ? "cam_" + q.img + "_z" : "_plano", cm[3]); n.vindo = 0; return 1; } }
    const [a, d] = await carrega(q); if (!a || !viva()) return 0; n.A = textura(q.img, a); n.D = textura(d ? q.img + "_z" : "_plano", d); n.vindo = 0; prepara(q); return 1;
  }
  function passoF(now) {
    if (!V.on) return; const dt = Math.min(.05, (now - V.last) / 1000), q = V.q; V.last = now; V.raf = requestAnimationFrame(passoF);
    if (gl.isContextLost()) { V.caiu = (V.caiu || 0) + dt; if (V.troca || V.caiu < .4) return; if (V.caiu > 8) return acaba(); if (liga()) { V.caiu = 0; V.i--; V.q = null; F.l = null; avanca(); } return; } V.caiu = 0; if (!q) return; V.t += dt; som.fundo(q, F.voz && !F.voz.ended, V.L[V.i + 1]);
    if (q.cam3) atuaCam(q, dt); else if (q.A && !q.eu && !q.vindo) atua(q, dt); if (window.EUCENA) EUCENA.passo(q.eu, V.t, F.l && F.l[F.i], dt, img, !!V.sai);
    let pronto = !V.troca && (F.l ? falaPasso(dt, 0) : 1); if (q.T && V.t < q.T && !V.pulaQ) pronto = 0;
    if (pronto && q.gatilho && !V.troca) { eGat.children[0].textContent = PAPEL.t(q.gatilho); eGat.classList.add("on"); mostraDica(""); const a = V.seg; V.seg = V.aperta ? Math.min(1, V.seg + dt / 2.2) : Math.max(0, V.seg - dt * .8); if ((V.seg * 5 | 0) > (a * 5 | 0)) som.toca("coracao"); eGat.querySelector("i").style.width = V.seg * 100 + "%"; if (V.seg < 1) pronto = 0; else mostraDica("TOQUE PARA CONTINUAR"); }
    if (pronto && !V.sai && !V.troca) V.sai = .001; if (V.sai) V.sai += dt / .42; const pr = q.preto || q.titulo ? 1 : Math.max(1 - V.t / .5, V.sai || 0); pinta(q, V.t, cl(Math.max(pr, q.eu ? .22 : 0), 0, 1)); if (V.sai >= 1 && !V.troca) { V.pulaQ = 0; avanca(); }
  }
  function acaba() { if (!V.on) return; if (V.nova) { const N = V.nova; V.nova = null; removeEventListener("message", N.ouve); document.removeEventListener("visibilitychange", N.vis); N.f.remove(); } V.on = 0; cancelAnimationFrame(V.raf); som.cama(null); som.fundo(null); if (F.voz) { F.voz.pause(); F.voz = null; } F.l = null; fecha0(); for (const n in VD) { VD[n].pause(); delete VD[n]; } soltaLacos(); for (const n in TX) { gl.deleteTexture(TX[n]); delete TX[n]; } solta0(); const f = V.fim; V.fim = null; if (f) f(); }
  /** o filme acabou: a tela grande e as ilustrações dele não ficam ocupando memória durante a partida */
  function solta0() { cv.width = cv.height = 2; const L = (V.L || []).flatMap((q) => [q.img, q.alt, ((window.EUCENA && EUCENA.troca(q)) || {}).img]).filter(Boolean); for (const n in IM) if (L.some((q) => n === q || n === q + "_z" || n.startsWith("cam/" + q + "_"))) delete IM[n]; V.L = null; V.q = null; }
  /** PULAR leva ao próximo momento que o jogador precisa decidir; se não há, termina */
  function pula() { if (V.nova) { if (V.nova.gat) return; if (V.nova.pronto) V.nova.manda({ cmd: "pula" }); else acaba(); } else if (V.on) { const j = V.L.findIndex((q, i) => i > V.i && q.gatilho); if (V.q && V.q.gatilho) return; if (j > 0) { V.i = j - 1; V.q = null; F.l = null; avanca(); } else acaba(); } else if (T.on) { F.l = null; T.pular = 1; } }
  function fecha0() { if (window.EUCENA) EUCENA.esconde(); E.className = ""; [eNome, eTit, eGat, eCap].forEach((e) => e.classList.remove("on")); tiraRetrato(); eFala.children[0].textContent = eFala.children[1].textContent = ""; mostraDica(""); }
  // ---------- dentro do jogo: câmera, clima e conversa travada ----------
  const clima = { exp: 1, sat: 1, base: 1, aExp: 1, aSat: 1, tom: [1, 1, 1], aTom: [1, 1, 1] }, cam = { k: 0, x: 0, mh: 160 }, T = { on: 0, t: 0, e: "", z: null };
  const RUBRO = [1.18, .84, .8], AMBAR = [1.06, .98, .84], NEUTRO = [1, 1, 1];
  function trava(falas, o = {}) { if (!solo()) { (falas || []).forEach((f, i) => setTimeout(() => { try { if (S.player && f[0] && f[1] !== "...") HIST.X.diz(f[0], f[1]); } catch (e) {} }, i * 2600)); return o.fim && o.fim(); } /* no online o mundo não para: a conversa vai pelo rádio */ if (T.on || V.on || !falas || !falas.length) return o.fim && o.fim(); tiraRetrato(); eWT.classList.remove("mini"); const p = S.player; Object.assign(T, { on: 1, t: 0, e: "fala", z: null, fim: o.fim, pular: 0, x: o.x == null ? p.x : o.x, mh: o.mh || 104, palco: o.palco || 0, cena: o.cena || null }); E.className = "on"; requestAnimationFrame(() => E.classList.add("bar")); $q(".pula").style.display = ""; mostraDica("E  CONTINUA"); F.auto = 3.2; p.vx = 0; som.cama("grave"); falas.forEach((f) => { const z = voz(f); if (z && CL[z] && CL[z].ret) clipe(z); }); if (o.cena) { F.l = null; eFala.children[0].textContent = eFala.children[1].textContent = ""; mostraDica(""); } else { T.e = "marca"; T.falas = falas; T.vagou = 0; T.lugar = null; T.par = T.palco ? null : parDe(falas); mostraDica(""); F.l = null; eFala.children[0].textContent = eFala.children[1].textContent = ""; } }
  /** com quem é a conversa: a pessoa da cena que fala e está mais perto. Quem está no volante, no trilho ou fora do chão não anda */
  function parDe(falas) {
    const p = S.player, L = window.ETAPA && ETAPA.on && ETAPA.gente; if (!L || p.fixo || p.voa || p.senta || !p.onGround) return null; const nomes = new Set(falas.map((f) => String(f[0] || "").toUpperCase())); let m = null, d = 420;
    for (const q of L) { if (q.some || q.piloto || q.vag != null || !nomes.has(String(q.nome || q.id || "").toUpperCase())) continue; const a = Math.abs(q.x - p.x); if (a < d) { d = a; m = q; } } return m;
  }
  /** antes da primeira fala: quem está longe chega sozinho até a marca, os dois se olham, e só então alguém fala. Se o rádio ainda está no meio de uma frase, espera ele acabar */
  function marcaPasso(dt, cx) {
    const p = S.player, q = T.par; let ok = 1; T.vagou += dt;
    if (q && T.vagou < 5 && !T.pular) { let l = Math.sign(p.x - q.x) || -p.face || 1; const cheio = (x) => ETAPA.gente.some((g) => g !== q && !g.some && Math.abs(g.x - x) < 21 && Math.abs((g.z || 0) - 10) < 40); if (T.lugar == null) { const L = [[l, 56], [l, 46], [l, 68], [l, 80], [-l, 56], [-l, 46], [-l, 68]].find(([s, v]) => !cheio(q.x + s * v)) || [l, 56]; T.lugar = L; } l = Math.abs(p.x - q.x) < 8 || T.lugar[0] !== l ? T.lugar[0] : l; const d = Math.abs(p.x - q.x), alvo = Math.abs(p.x - q.x - T.lugar[0] * T.lugar[1]) > 9 ? T.lugar[1] : 0, companhia = /^(duda|rafael)$/.test(q.id) && !q.senta && ETAPA.id !== "prologo";
      if (companhia && d > 66) { if (q.ax == null || Math.abs(q.ax - (p.x - l * 52)) > 6) { q.ax = p.x - l * 52; q.v = 84; q.cheg = null; } ok = 0; p.face = -l; }
      else if (alvo) { const a = q.x + l * alvo - p.x, m = M(), nx = p.x + Math.sign(a) * Math.min(Math.abs(a), 66 * dt); if (Math.abs(a) > 1.5 && nx > 12 && nx < m.w - 12 && !wallBetween(p.x, nx + Math.sign(a) * 9, p.y)) { p.x = nx; p.vx = Math.sign(a) * 66; p.face = Math.sign(a); ok = 0; } else p.face = -l; }
      else p.face = -l;
      T.x = (p.x + q.x) / 2; if (ok) { const v = Math.sign(p.x - q.x) || 1; p.face = -v; if (q.ax == null) q.face = v; }
    }
    cx(T.x, T.mh, 2.2); if (ok && (!falando() || T.vagou > 9) && T.vagou > .25 || T.pular) { p.vx = 0; T.e = "fala"; T.t = 0; mostraDica("E  CONTINUA"); fala(T.falas, 0); }
  }
  function solta() { for (const n in VD) { VD[n].pause(); delete VD[n]; } rv = null; soltaLacos(); T.on = 0; F.auto = 0; F.l = null; if (F.voz) { F.voz.pause(); F.voz = null; } fecha0(); som.cama(null); Object.assign(clima, { aExp: 1, aSat: 1, aTom: NEUTRO }); S.input && (S.input.fire = S.input.shoot = false); const f = T.fim; T.fim = null; if (f) f(); }
  /** entrada de chefe: silêncio, passos, câmera até ele, conversa, nome, luta */
  function chefe(z, nome, sub, falas) {
    if (z && window.ARENA && window.DESPEDIDA && /^(cap|lapa|dono|lava|quadra|copa)$/.test(DESPEDIDA.tipo(z))) ARENA.chama(z);
    if (!solo() || !window.PONTE || !PONTE.on || S.attract || !z || T.on) return false; const c = capitulo(), d = c && c.chefe && HIST.camp() && c.chefe[S.round], cap = !!z.cap; if (!d && !z) return false; const p = S.player; if (PONTE.trazChefe) PONTE.trazChefe(z); if (/CAVEIRA/.test(nome)) { nome = "CAPITÃO BRITO"; sub = "A última contagem."; } else if (/OBSERVADOR/.test(nome)) sub = "Tudo que ele vê, alguém assiste.";
    const lado = Math.sign(z.x - p.x) || 1; z.emerge = 0; z.saiu = null; z.y = z.gy = 322; z.vy = 0; if (z._nr) z._nr.y = z._nr.piso = 0; Object.assign(T, { on: 1, t: 0, e: "cala", z, lado, pular: 0, cap, d: d || { nome, sub, falas: falas || [] }, x: p.x, mh: 118, fim: null, ps: 0, lore: 0, filme: 0, x1: p.x + lado * 118 }); if (Math.abs(z.x - p.x) < 150) z.x = p.x + lado * 230;
    E.className = "on"; requestAnimationFrame(() => E.classList.add("bar")); $q(".pula").style.display = ""; mostraDica(""); p.vx = 0; p.face = lado; F.auto = 1.6; som.cama(cap ? "tenso" : "nada"); Object.assign(clima, { aExp: cap ? .62 : .5, aSat: cap ? .75 : .3, aTom: cap ? RUBRO : AMBAR }); for (const o of S.zs) if (o !== z) o._cala = 1; T.lz = 0; T.ent = T.entOk = 0; try { HIST.X.termina(1); } catch (e) {} try { T.ent = window.ENTRADAS ? ENTRADAS.comeca(T) : 0; } catch (e) { console.error("entrada", e); } return true;
  }
  function anda(z, dt, v) { const a = z.x; z.face = -T.lado; if ((T.x1 - z.x) * -T.lado > 0) z.x += -T.lado * v * dt; z.at += dt * 7; if (typeof SHEETS !== "undefined") z.anim = a !== z.x ? "Walk" : "Idle"; T.ps -= dt; if (a !== z.x && T.ps <= 0) { T.pe = !T.pe; T.ps = .62; som.toca(T.pe ? "passo" : T.cap ? "arrasta" : "passo"); if (T.pe && !menos()) S.cam.shake = Math.max(S.cam.shake || 0, 2.2); } return a !== z.x; }
  /** filme de um chefe da campanha: "lore" antes da luta, "cai" no último golpe. Vazio quando não há filme para ele ou o aparelho não aguenta */
  const FILMECH = { adega: "adega", lava: "lava", quadra: "quadra", copa: "copa", lapa: "lapa", obs: "laje", cap: "cristo", trem: "metro" };
  window.FILMESCH = window.FILMESCH || Object.values(FILMECH).flatMap((k) => [k + ".lore", k + ".cai"]);
  function filmeDe(z, q) { const k = window.DESPEDIDA && DESPEDIDA.tipo(z), id = FILMECH[k] && FILMECH[k] + "." + q; return id && window.HIST && HIST.camp() && temNova() && (window.FILMESCH || []).includes(id) ? id : ""; }
  /** chamado no começo do update do jogo. true = o mundo está parado para a cena */
  function passo(dt) {
    const lim = V.on || T.on; if (lim !== passo.l) { passo.l = lim; document.body.classList.toggle("cinema", !!lim); } vigia(dt); const k = 1 - Math.exp(-dt * 2.6); clima.exp += (clima.aExp - clima.exp) * k; clima.sat += (clima.aSat - clima.sat) * k; for (let i = 0; i < 3; i++) clima.tom[i] = clima.tom[i] + (clima.aTom[i] - clima.tom[i]) * k;
    if (V.on) { if (S.player) S.player.vx = 0; return true; } cam.k = T.on ? Math.min(1, cam.k + dt * 1.5) : Math.max(0, cam.k - dt * 1.7); if (!T.on) return false; if (S.mode !== "play") { if (!S.player || S.mode === "menu") { T.fim = null; solta(); } return false; }
    try { HIST.X.anda(dt); } catch (e) {} T.t += dt; S.t += dt; S.player.vx = 0; const cx = (x, mh, v) => { if (T.z && T.z.vag == null && !(window.ETAPA && ETAPA.on)) x = cl(x, 70, M().w - 70); const q = 1 - Math.exp(-dt * v); cam.x += (x - cam.x) * q; cam.mh += (mh - cam.mh) * q; }; if (cam.k < .1) { cam.x = S.player.x; cam.mh = 160; }
    const pj = S.player, lx = T.z ? T.z.x : null; if (lx != null) { pj.face = lx > pj.x ? 1 : -1; const al = pj.face > 0 ? -.04 : Math.PI + .04, d0 = Math.atan2(Math.sin(al - pj.aim), Math.cos(al - pj.aim)); pj.aim += d0 * (1 - Math.exp(-dt * 5)); }
    if (T.e === "marca") { marcaPasso(dt, cx); return true; }
    if (T.e === "fala" && T.cena) { let ok = 1; try { ok = T.cena(dt, { cx, pular: T.pular, fala: (l) => { fala(l, 0); mostraDica("E  CONTINUA"); }, segue: (d) => falaPasso(d, 1), toque: () => { const v = T.toq; T.toq = 0; return v; }, dica: (x) => mostraDica(x), nome: (n, s) => { if (!n) return eNome.classList.remove("on"); eNome.children[0].textContent = n; eNome.children[2].textContent = s; eNome.classList.add("on"); }, agora: () => cru(F.l && F.l[F.i]), cala: () => { F.l = null; if (F.voz) { F.voz.pause(); F.voz = null; } tiraRetrato(); eFala.children[0].textContent = eFala.children[1].textContent = ""; mostraDica(""); } }); } catch (e) { console.error("despedida", e); } if (ok) solta(); return true; }
    if (T.e === "fala") { const f = F.l && F.l[F.i], pa = T.palco && window.PALCO ? PALCO.passo(dt, cru(f), F.i, f && F.t < f[1].length * .058 + .25 && f[1] !== "...") : null; if (pa) { cx(pa.x, pa.mh, pa.v); if (PALCO.espera() && !T.pular) return true; } else cx(T.x, T.mh, 2.2); if (falaPasso(dt, 1) || T.pular) solta(); return true; }
    const z = T.z, d = T.d, alto = z && z.h > 100 ? 80 : 0; if (z) z.emerge = 0; /* o jogo marca "saindo do chão" depois da cena começar, e o corpo sumia na própria apresentação */ if (!z || z.state === "dead") { if (T.ent) { T.ent = 0; ENTRADAS.fim(); } solta(); return true; }
    if (T.pular && T.e !== "nome" && T.e !== "volta") { if (T.ent) { T.ent = 0; ENTRADAS.fim(); } T.e = "nome"; T.t = 0; z.x = T.x1; F.l = null; tiraRetrato(); }
    if (T.ent && T.e === "cala") { let ok = 1; try { ok = T.entOk || ENTRADAS.passo(dt, cx); } catch (e) { console.error("entrada", e); ENTRADAS.fim(); } T.entOk = ok; if (ok && !falando()) { T.ent = 0; T.t = 0; z.x = T.x1; if (d.falas.length) { T.e = "conversa"; fala(d.falas, 0); mostraDica("E  CONTINUA"); } else T.e = "nome0"; } }
    else if (T.e === "cala") { cx(S.player.x, 120, 2); T.ps -= dt; if (T.ps <= 0 && T.t > .5) { T.pe = !T.pe; T.ps = .7; som.toca(T.pe || !T.cap ? "passo" : "arrasta"); } if (T.t > 2.1) { T.e = "vai"; T.t = 0; T.ps = 0; } }
    else if (T.e === "vai") { cx(mix(z.x, S.player.x, .12), 104, 1.9); anda(z, dt, 34); if (T.t > 2.5 && !falando()) { T.t = 0; if (d.falas.length) { T.e = "conversa"; fala(d.falas, 0); mostraDica("E  CONTINUA"); } else T.e = "nome0"; } }
    else if (T.e === "conversa") { const f = F.l && F.l[F.i], dele = f && (!f[0] || /CAPIT|DONO DO|TERNO|AGENTE|MAQUIN|OBSERV|HELENA|RECIBO|PEDÁGIO/.test(f[0])); cx(dele ? z.x : S.player.x + T.lado * 26, (dele ? 82 : 92) + alto, 2.6); if (!f || !f[0] || dele) anda(z, dt, 15); else { z.anim = "Idle"; z.at += dt * 5; } if (falaPasso(dt, 1)) { T.e = "nome0"; } }
    if (T.filme) { if (!ESP && !V.on) T.filme = 0; else { cx(z.x - T.lado * 34, 84 + alto, 2.2); z.anim = "Idle"; z.at += dt * 5; return true; } } // alguém ainda fala no rádio: os dois se encaram até a frase acabar, e só então entra o filme
    if (T.e === "nome0") { // conversa no jogo -> filme do que ele fez (o cenário da luta é montado enquanto isso) -> nome -> luta
      const id = !T.lore && !T.pular && filmeDe(z, "lore"); T.lore = 1; T.e = "nome"; T.t = 0;
      if (id) { tiraRetrato(); F.l = null; if (window.ARENA) ARENA.prepara(z, 1); const b = () => { E.className = "on"; requestAnimationFrame(() => E.classList.add("bar")); T.t = 0; T.filme = 0; }; T.filme = 1; cena(id, b, b); return true; }
    }
    if (T.e === "nome") { if (!eNome.classList.contains("on")) { tiraRetrato(); eFala.children[0].textContent = eFala.children[1].textContent = ""; eNome.children[0].textContent = d.nome; eNome.children[2].textContent = d.sub || ""; eNome.classList.add("on"); som.toca("titulo"); if (!menos()) S.cam.shake = 7; try { T.cap ? SFX.roar(0) : 0; } catch (e) {} } cx(z.x - T.lado * 34, 74 + alto, 3.2); z.anim = "Idle"; z.at += dt * 6; if (T.t > 2.7 || T.pular && T.t > .9) { T.e = "volta"; T.t = 0; eNome.classList.remove("on"); E.classList.remove("bar"); Object.assign(clima, { aExp: .86, aSat: .85 }); } }
    else if (T.e === "volta") { cx((S.player.x + z.x) / 2, 150, 3.4); if (T.t > .7) { const x = z; for (const o of S.zs) o._cala = 0; z.anim = "Walk"; solta(); if (x.bs === "enter") x.bt = Math.min(x.bt || 0, .3); } }
    return true;
  }
  /** luz de cena: contraluz da cor do chefe e um recorte frio no rosto, para ele nunca virar mancha preta */
  function luzes() {
    if (!T.on || !T.z || T.e === "cala") return []; const K = 90 / 62, x = T.z.x * K, s = T.lado, f = Math.min(1, T.e === "vai" ? T.t / 1.4 : T.lz = Math.min(1, (T.lz || 0) + .03)), c = T.cap ? [1, .16, .08] : [1, .66, .3], pu = T.cap ? .82 + .18 * Math.sin(T.t * 5.2) : 1;
    return [{ x: x + s * 46, y: 118, z: -34, r: 210, c, i: 7 * f * pu, limpo: 1 }, { x: x - s * 58, y: 104, z: 78, r: 200, c: T.cap ? [.7, .75, 1] : [.75, .82, 1], i: 2.1 * f, limpo: 1 }, { x: x + s * 70, y: 40, z: 40, r: 150, c, i: 2.4 * f * pu, limpo: 1 }];
  }
  // ---------- presságio e momentos do capítulo ----------
  const capitulo = () => { const m = typeof M === "function" && M(); return m && R[m.id] || null; }, X = { r: -1, id: "", feito: {}, om: 0, tp: "" };
  function presagio(tp) { X.om = tp === "cap" ? 5.5 : 6.5; X.tp = tp; }
  function vigia(dt) {
    if (S.mode !== "play" || !window.HIST || !HIST.camp()) return; const c = capitulo(), h = HIST.h; if (!c || !h) return; const id = S.runId + "|" + M().id; if (X.id !== id) { X.id = id; X.feito = {}; X.r = -1; X.om = 0; clima.base = 1; }
    if (S.round !== X.r) { X.r = S.round; const f = c.falas && c.falas[S.round], a = f && f[0]; if (a && a[0] === "RÁDIO" && /^\.\.\./.test(a[1]) && S.round < 14) presagio("cap"); else if ((c.sombra || [9, 12, 13]).includes(S.round) && !(c.semSombra)) presagio("obs"); }
    if (X.om > 0) { X.om -= dt; if (!T.on) { if (X.tp === "cap") { const u = X.om % 1.1; clima.aExp = u < .16 ? .45 : .92; clima.aTom = RUBRO; clima.exp = mix(clima.exp, clima.aExp, .3); if (Math.floor(X.om / .74) !== X.p) { X.p = Math.floor(X.om / .74); som.toca(X.p % 2 ? "passo" : "arrasta"); } } else { clima.aExp = .5; clima.aSat = .35; clima.aTom = AMBAR; } if (X.om <= 0) Object.assign(clima, { aExp: 1, aSat: 1, aTom: NEUTRO }); } }
    const n = S.round, mo = window.MOMENTO && MOMENTO.falasDe(M().id, n), tr = mo || c.trava && c.trava[n] || c.pensa && c.pensa[n]; if (tr && !X.feito[n] && window.ETAPA && ETAPA.preparaGente) ETAPA.preparaGente(); if (tr && !X.feito[n] && S.buyPhase && S.buyPhase.active && S.buyPhase.t > 1.6 && !S.shopOpen && !S.zs.some((z) => z.state !== "dead") && !T.on && !S.player.dead) { X.feito[n] = 1; if (solo()) mo && window.PALCO ? MOMENTO.comeca(M().id) : window.PALCO ? PALCO.conversa(tr) : trava(tr); else tr.forEach((f) => f[0] && HIST.X.diz(f[0], f[1])); }
  }
  // ---------- textos do roteiro dentro das regras do jogo ----------
  function aplica() {
    for (const id in R) { const c = R[id]; if (c.falas && HIST.FALA) HIST.FALA[id] = Object.assign({}, HIST.FALA[id], c.falas); const a = c.atos, d = typeof CAPS !== "undefined" && CAPS[id]; if (d) { d.falas = HIST.FALA[id]; if (a) for (const n in a) a[n].forEach((q, i) => { const o = d.atos[n] && d.atos[n][i]; if (o) for (const k in q) o[k] = q[k].length === 0 ? undefined : q[k]; }); } }
    const capNome = (id) => { const c = HIST.CAP[id]; return c ? ["CAPÍTULO " + c.n, c.t] : null; };
    const hq = HQ.abre; HQ.abre = (m, seguir, rd) => { const c = R[m.id]; if (!c || !c.abre || rd || !solo()) return hq(m, seguir, rd); V.sat = c.sat; if (CINE.prologo && CINE.prologo(m, seguir)) return; filme(c.abre, seguir, capNome(m.id)); };
    const bt = CENA.butantan; CENA.butantan = (cb) => { if (!solo() || !R.adega.fim) return bt(cb); V.sat = R.adega.sat; filme(R.adega.fim, cb); };
    const mc = MIS.cena; MIS.cena = (cb) => { const c = capitulo(); if (!c || !c.fim || !solo()) return mc(cb); V.sat = c.sat; try { const D = HIST.X.D(); D.esc = D.esc || {}; if (M().id === "lapa") D.esc.lapa = "descanso"; } catch (e) {} filme(window.FINAL ? FINAL.fim(c) : c.fim, cb); };
    const g = Object.getOwnPropertyDescriptor(HIST, "cena"); Object.defineProperty(HIST, "cena", { get: () => V.on || g.get.call(HIST), configurable: true });
  }
  // ---------- entrada do jogador ----------
  // menu nunca divide a tela com uma cena: telas do jogo somem enquanto ela roda, e pausa aberta por fora é desfeita
  { const st = document.createElement("style"); st.textContent = "body.emCena .screen,body.emCena #phone,body.emCena #shop,body.emCena #hud,body.emCena #nh{visibility:hidden!important;pointer-events:none!important}body.emCena .screen *,body.emCena #shop *,body.emCena #hud *{visibility:hidden!important}"; document.head.append(st); setInterval(() => { const c = V.on || T.on; document.body.classList.toggle("emCena", !!c); if (c && S.mode === "pause" && !document.hidden && !(typeof ONL !== "undefined" && ONL.live())) { S.mode = "play"; UI.show(null); } }, 60); }
  const ativo = () => V.on || T.on, usa = (e) => { if (!ativo()) return; if (e.key === "Tab" || e.key === "F5" || e.key === "F12") return; if (e.type === "keyup") { V.aperta = 0; return; } /* soltar a tecla sempre chega ao jogo; preso aqui, o Marcos saía da cena andando sozinho */ e.stopImmediatePropagation(); e.preventDefault(); if (e.repeat) return; if (e.key === "Escape") return pula(); if (/^(e|E| |Enter)$/.test(e.key)) { V.aperta = 1; toque(); } };
  addEventListener("keydown", usa, true); addEventListener("keyup", usa, true); E.addEventListener("pointerdown", (e) => { e.stopPropagation(); if (e.target.classList.contains("pula")) return; V.aperta = 1; som.acorda(); toque(); if (V.on && !F.l) V.pulaQ = 1; }); addEventListener("pointerup", () => { V.aperta = 0; }); $q(".pula").addEventListener("click", (e) => { e.stopPropagation(); pula(); });
  for (const n of ["mousedown", "click", "touchstart", "wheel"]) E.addEventListener(n, (e) => e.stopPropagation(), { passive: true });
  aplica();
  /** cena que só existe na versão nova. Devolve false quando ela não pode tocar, e quem chamou segue com a conversa no mapa */
  const cena = (id, fim, reserva) => { if (!temNova()) return false; cenaNova([id], fim, null, reserva || fim); return true; };
  return { cena, filmeDe, temNova, get novaOn() { return !!V.nova; }, esquenta, radio, luzes, filme: (l, f, c, sat) => { V.sat = sat || .82; filme(l, f, c); }, trava, chefe, passo, clima, cam, som, presagio, pula, toque, get on() { return !!(V.on || T.on || ESP); }, /** só esperando alguém acabar de falar */ get espera() { return !!ESP; }, get filmeOn() { return !!V.on; }, get estado() { return { V, T, F, X }; } };
})();
