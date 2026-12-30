// RUA: o HUD da partida como coisas da rua (escolha do dono, 24/12/2026): foto colada com fita, papel rasgado, tinta de parede e plaquinha de metal.
// Os números continuam vindo de hud.js e os botões de toque.js; aqui ficam o lugar, o desenho e as peças novas (foto, tinta da vida, faixa da onda).
// O papel é pintado uma vez, ao abrir, e vira imagem pronta: nada de filtro nem recorte a cada quadro, para não pesar no celular.
// Tudo mede em --r: no celular é a mesma medida dos botões (--k), no computador cresce com a altura da tela.
"use strict";
(() => {
  const $ = (i) => document.getElementById(i), B = document.body, H = window.NHUD, N = $("nh"); if (!H || !N) return;
  // ---------- papel, chapa e tinta ----------
  const sorte = (s) => () => (s = s * 16807 % 2147483647) / 2147483647;
  /** folha rasgada de w x h, em pontos de tela dobrados. cor = [claro, meio, escuro]; d = fundo do rasgo */
  function folha(w, h, cor, semente, d = 5, pintas = 1) {
    const R = sorte(semente), c = document.createElement("canvas"), m = 6, x = c.getContext("2d"); c.width = w * 2; c.height = h * 2; x.scale(2, 2);
    const p = [], n = 9; for (let i = 0; i < n; i++) p.push([m + (w - 2 * m) * i / n, m + R() * d]); for (let i = 0; i < n; i++) p.push([w - m - R() * d, m + (h - 2 * m) * i / n]); for (let i = 0; i < n; i++) p.push([w - m - (w - 2 * m) * i / n, h - m - R() * d]); for (let i = 0; i < n; i++) p.push([m + R() * d, h - m - (h - 2 * m) * i / n]);
    const traco = () => { x.beginPath(); p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); };
    const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, cor[0]); g.addColorStop(.6, cor[1]); g.addColorStop(1, cor[2]); x.save(); x.shadowColor = "#000c"; x.shadowBlur = 8; x.shadowOffsetY = 6; x.fillStyle = g; traco(); x.fill(); x.restore(); x.save(); traco(); x.clip();
    for (let i = 0; i < w * h / 26 * pintas; i++) { x.fillStyle = R() < .5 ? "#00000014" : "#ffffff12"; const s = .6 + R() * 1.8; x.fillRect(R() * w, R() * h, s, s); } for (let i = 0; i < w * h / 900 * pintas; i++) { x.fillStyle = "#3a240f1c"; x.beginPath(); x.arc(R() * w, R() * h, 1 + R() * 2.4, 0, 7); x.fill(); } x.restore();
    x.strokeStyle = "#ffffff38"; x.lineWidth = .8; traco(); x.stroke(); return "url(" + c.toDataURL() + ")";
  }
  const CREME = ["#ece0c2", "#d2bf95", "#bda87a"], OURO = ["#ffd24a", "#f0b024", "#d98f12"], CHAPA = ["#2e2723", "#1e1815", "#151009"], svg = (v, t) => "url(\"data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + v + '" preserveAspectRatio="none">' + t + "</svg>") + "\")";
  const botoes = [3, 11, 29, 47].map((s) => folha(64, 64, CREME, s, 5)), V = {
    ouro: folha(64, 64, OURO, 5, 5), papel: folha(150, 90, CREME, 17, 4), chapa: folha(190, 62, CHAPA, 23, 5), foto: folha(84, 92, CREME, 8, 2),
    faixa: svg("0 0 210 58", '<path d="M6 14Q60 4 120 9T204 8L196 20 207 30 198 46Q140 52 90 48T8 51L16 38 3 28Z" fill="#c42c1e"/><path d="M60 47v9M62 47v5M150 47v11M152 46v6" stroke="#c42c1e" stroke-width="2.5"/>'),
    trilho: svg("0 0 178 26", '<path d="M2 5Q40 0 90 4T176 3L174 20Q120 25 80 21T4 23Z" fill="#120d0c" fill-opacity=".8"/>'),
    tinta: svg("0 0 178 26", '<path d="M5 8Q40 4 80 7T160 6L172 8 162 11 173 15 160 19Q90 20 50 18T7 20Z" fill="#d6301f"/><path d="M12 9.500Q60 7 146 9" stroke="#ff8a6a" stroke-width="1.500" fill="none"/><path d="M40 18v7M41.500 18v4M96 18v8" stroke="#d6301f" stroke-width="2"/>'),
    anel: svg("0 0 122 122", '<g fill="none" stroke="#efe2c2" stroke-opacity=".62"><circle cx="61" cy="61" r="57" stroke-width="3" stroke-dasharray="46 5 80 3 30 7"/><circle cx="61" cy="61" r="53.500" stroke-width="1" stroke-dasharray="60 6 24 4"/></g>')
  };
  const LETRA = '"Quebrada Letreiro",Jost,"Segoe UI",sans-serif', PLACAR = '"Quebrada Placar","Quebrada Letreiro",sans-serif', r = (n) => "calc(" + n + "px*var(--r))";
  const st = document.createElement("style"); st.textContent = `
body{--r:1;--rT:calc(8px + var(--sat,0px));${Object.keys(V).map((k) => "--ru-" + k + ":" + V[k]).join(";")}}
/* foto, vida e grana */
#ruFoto{left:var(--hm);top:var(--rT);width:${r(76)};height:${r(84)};background:var(--ru-foto) center/100% 100%;rotate:-3deg;text-shadow:none}#ruFoto canvas{position:absolute;left:${r(9)};top:${r(9)};width:${r(58)};height:${r(58)};background:#1b1512;image-rendering:auto}#ruFoto.eu canvas{image-rendering:pixelated}
#ruFoto b{position:absolute;left:${r(6)};right:${r(6)};bottom:${r(6)};padding-top:.3em;overflow:hidden;white-space:nowrap;text-align:center;font:400 max(7px,${r(8)})/1.15 ${LETRA};letter-spacing:0;color:#1b1512}#ruFoto::after{content:"";position:absolute;left:32%;top:-2%;width:38%;height:12%;background:#e8c84acc;rotate:5deg}
#ruFoto::before{content:"";position:absolute;z-index:1;left:${r(9)};top:${r(9)};width:${r(58)};height:${r(58)};background:radial-gradient(circle,#0000 30%,#c01a0ce0);opacity:0;transition:opacity .3s}#ruFoto.mal::before{opacity:1;animation:ruMal .8s infinite alternate}@keyframes ruMal{to{opacity:.45}}
#nh #nhVida{left:calc(var(--hm) + ${r(82)});top:calc(var(--rT) + ${r(8)});bottom:auto;width:${r(156)};height:${r(23)};border:0;background:var(--ru-trilho) 0 0/100% 100%}#nh #nhVida u{overflow:hidden;background:var(--ru-tinta) 0 0/${r(156)} 100% no-repeat}#nh #nhVida s{top:auto;bottom:${r(-1)};height:${r(3)};max-width:100%;background:#7fb4d6}
#nh #nhFol{left:calc(var(--hm) + ${r(84)});top:calc(var(--rT) + ${r(33)});bottom:auto;width:${r(112)};height:${r(3)}}#nh #nhFol u{background:#e9dcbc}
#nh #nhGrana{left:calc(var(--hm) + ${r(84)});top:calc(var(--rT) + ${r(39)});bottom:auto;font:400 ${r(21)}/1.05 ${LETRA};letter-spacing:0;color:#ffd23e;text-shadow:0 ${r(2.500)} 0 #000,0 0 ${r(5)} #000}#nh #nhGrana.nega{color:#ff7a55}
#nh #nhPerks{left:calc(var(--hm) + ${r(84)});top:calc(var(--rT) + ${r(64)});bottom:auto;gap:${r(3)}}#nh #nhPerks img{height:${r(23)}}
#nh #nhDor{z-index:-1}
/* missão e rumo */
#ruCol{left:var(--hm);top:calc(var(--rT) + ${r(88)});width:${r(222)};display:flex;flex-direction:column;align-items:flex-start;gap:${r(2)}}
#nh #nhObj,body #etObj{box-sizing:border-box;padding:${r(10)} ${r(15)} ${r(11)};background:var(--ru-papel) 0 0/100% 100%;color:#1b1512;text-shadow:none}
#nh #nhObj{position:static;left:auto!important;max-width:100%;width:auto;min-width:${r(150)};font:500 max(11.500px,${r(13)})/1.2 Jost,"Century Gothic","Segoe UI",sans-serif;letter-spacing:0;rotate:-1deg}#nh #nhObj:not(.on){display:none}
#nh #nhObj small,body #etObj small{font:400 max(8px,${r(9)})/1.1 ${LETRA};letter-spacing:0;color:#b5281a;margin-bottom:.2em}#nh #nhObj .hiDica,body #etObj em{font-size:.86em;font-weight:400;line-height:1.22;color:#4a3a28;margin-top:.15em}#nh #nhObj i{color:#b5281a;font-weight:600}#nh #nhObj .hiVai{color:#b5281a}#nh #nhObj .hiHordas{margin-top:.35em}#nh #nhObj .hiHordas b{background:#1b151230;box-shadow:0 0 0 1px #1b151266}#nh #nhObj .hiHordas b.ok{background:#1b1512}#nh #nhObj .hiHordas b.ja{background:#c42c1e}#nh #nhObj .hiHordas i{letter-spacing:0;font-size:.8em;white-space:nowrap}body.tq #nh #nhObj .hiHordas b{width:.85em}
#nh #nhObj.nova,body #etObj.nova{animation:ruCola .5s cubic-bezier(.2,1.4,.4,1)}@keyframes ruCola{from{transform:translateX(-24px) rotate(-7deg);opacity:0}}
body #etObj{left:var(--hmE)!important;margin-left:0!important;top:calc(var(--rT) + ${r(88)})!important;max-width:${r(240)}!important;font:500 max(11.500px,${r(13)})/1.2 Jost,"Century Gothic","Segoe UI",sans-serif;rotate:-1deg}
#nh #nhRumo{position:static;top:auto;gap:.55em;padding:.32em .7em .26em;background:#15100ee0;font:400 max(9px,${r(10)})/1.1 ${LETRA};letter-spacing:0;color:#f0e2bd;text-shadow:none}#nh #nhRumo.d{position:fixed;right:var(--hm);top:46%}#nh #nhRumo i{border-color:#ffd23e}
/* faixa da onda, avisos e chefe */
#nh #nhOnda{left:50%;right:auto;top:var(--rT);width:${r(184)};transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;letter-spacing:0;text-shadow:none}
#nhOnda b{display:grid;place-items:center;box-sizing:border-box;width:100%;height:${r(47)};padding-bottom:${r(3)};background:var(--ru-faixa) 0 0/100% 100%;rotate:-2deg;font:400 ${r(24)}/1 ${LETRA};color:#fff4da;text-shadow:0 ${r(2.500)} 0 #5b0f08;white-space:nowrap}#nhOnda.bate b{animation:ruBate .5s}@keyframes ruBate{0%{transform:scale(1.5);opacity:0}60%{transform:scale(.94);opacity:1}}
#nhOnda i{font:400 max(8px,${r(9)})/1 ${LETRA};color:#15100e;background:#ffd23e;padding:.4em .9em .28em;white-space:nowrap;margin-top:${r(1)}}#nhOnda i:empty{display:none}
#nhPula{pointer-events:auto;cursor:var(--miP,pointer);display:flex;align-items:center;gap:.6em;margin-top:${r(5)};padding:.5em .6em .4em .8em;border:0;background:#15100e;color:#ffd23e;font:400 max(11px,${r(11)})/1 ${LETRA};letter-spacing:0;white-space:nowrap}#nhPula u{text-decoration:none;background:#ffd23e;color:#15100e;padding:.25em .45em .1em}#nhPula:hover{background:#c42c1e;color:#fff}
#nh #nhEf{left:50%;right:auto;top:calc(var(--rT) + ${r(66)});transform:translateX(-50%);white-space:nowrap;font:400 max(9px,${r(10)})/1.1 ${LETRA};letter-spacing:0;color:#ffd23e;text-shadow:0 2px 0 #000,0 0 5px #000}
#nh #nhChefe{top:calc(var(--rT) + ${r(80)});width:min(${r(300)},40vw);font:400 max(10px,${r(13)})/1.1 ${LETRA};letter-spacing:0;color:#fff4da;text-shadow:0 2px 0 #000,0 0 5px #000}#nh #nhChefe div{height:${r(12)};margin-top:.3em;border:0;background:var(--ru-trilho) 0 0/100% 100%}#nh #nhChefe u{background:#d6301f;top:22%;bottom:26%;left:2%;max-width:96%}
body #qmStamp{top:calc(var(--rT) + ${r(100)})}body .qmSt,body .qmSt.big{font:400 ${r(15)}/1.2 ${LETRA};letter-spacing:0;color:#ffd23e;text-shadow:0 ${r(2)} 0 #000,0 0 ${r(5)} #000}body .qmSt.big{font-size:${r(18)}}
#nh #nhAviso{top:calc(var(--rT) + ${r(126)});font:400 ${r(18)}/1.25 ${LETRA};letter-spacing:0;color:#fff4da;text-shadow:0 ${r(2)} 0 #000,0 0 ${r(7)} #000}#nh #nhAviso small{font-size:.58em;color:#ffd23e}
#nh #nhMis{right:var(--hm);top:var(--rT);padding:${r(4)} ${r(10)};background:linear-gradient(90deg,#0000,#120d0cb8 30%);font-size:max(11px,${r(9)});letter-spacing:.04em;color:#d8c8a4;line-height:1.5}#nh #nhMis:empty{display:none}#nh #nhMis b{color:#ffd23e}
/* arma, granadas e armas guardadas */
#nh #nhArma{left:50%;right:auto;bottom:calc(${r(6)} + var(--tqB,0px));transform:translateX(-50%);display:flex;align-items:center;gap:${r(3)};text-align:left;font-size:${r(13)};letter-spacing:0;line-height:1}
#nhArma .pl{position:relative;box-sizing:border-box;width:${r(186)};height:${r(58)};padding:0 ${r(16)} 0 ${r(14)};display:flex;align-items:center;justify-content:space-between;gap:${r(6)};background:var(--ru-chapa) 0 0/100% 100%;rotate:-.8deg;text-shadow:none}#nh #nhArma .pl canvas{margin:0;width:${r(86)}!important;height:${r(26)}!important;max-width:none;object-fit:contain;flex:none}#nh #nhArma .pl.so canvas{margin:auto}
#nh #nhArma .pl .n{position:absolute;left:${r(14)};top:${r(8)};max-width:${r(100)};overflow:hidden;margin:0;font:400 max(7px,${r(7)})/1 ${LETRA};letter-spacing:0;white-space:nowrap}#nh #nhArma .pl.tem canvas{margin-top:${r(7)}}#nh #nhArma .pl.so .n{position:static;max-width:100%;margin:auto;font-size:${r(13)}}
#nhArma .pl>div:not(.n){margin-left:auto;font:400 ${r(24)}/1 ${LETRA};color:#ffd23e;white-space:nowrap}#nh #nhArma .pl b{font-weight:400}#nh #nhArma .pl small{font-size:.44em;color:#e9dcbc;margin-left:.4em}
#nh #nhArma .sl{margin:0;gap:${r(4)}}#nh #nhArma .sl button{position:relative;box-sizing:border-box;width:${r(40)};height:${r(40)};padding:${r(5)};display:grid;place-items:center;border:0;overflow:visible;background:var(--ru-b1) 0 0/100% 100%;opacity:1;color:#1b1512;text-shadow:none;font:400 max(7px,${r(7.500)})/1 ${LETRA};letter-spacing:0}#nh #nhArma .sl button:nth-child(2){background-image:var(--ru-b2);rotate:2deg}#nh #nhArma .sl button:nth-child(3){background-image:var(--ru-b3);rotate:-2deg}#nh #nhArma .sl button.s{background-image:var(--ru-ouro)}
#nh #nhArma .sl canvas{margin:0;width:${r(28)}!important;height:${r(18)}!important;max-width:none!important;max-height:none!important;object-fit:contain}#nh #nhArma .sl i{position:absolute;right:${r(1)};top:${r(-2)};padding:0 .3em;background:#15100e;color:#f0e2bd;font:400 max(8px,${r(8)})/1.4 ${LETRA}}
#nh #nhGran{left:auto;right:calc(50% + ${r(166)});bottom:calc(${r(14)} + var(--tqB,0px));gap:${r(2)};align-items:center}#nhGran span{position:relative;opacity:1!important;box-sizing:border-box;width:${r(40)};height:${r(40)};justify-content:center;align-items:center!important;background:var(--ru-b1) 0 0/100% 100%;font:400 ${r(10)}/1 ${LETRA};color:#fff;text-shadow:none}#nhGran span:nth-child(2n){background-image:var(--ru-b3)}#nhGran span.s{background-image:var(--ru-ouro)}#nhGran canvas{height:${r(20)}!important}
#nhGran span u{position:absolute;right:${r(1)};top:${r(-1)};padding:.12em .35em 0;background:#c42c1e;text-decoration:none;line-height:1.2}
/* aviso de porta, compra e conversa */
#nh #nhDica{border:0;background:var(--ru-papel) 0 0/100% 100%;padding:${r(11)} ${r(15)} ${r(12)};color:#1b1512;font:600 max(13px,${r(13)})/1.2 Jost,"Century Gothic","Segoe UI",sans-serif;letter-spacing:0;text-align:left}#nh #nhDica small{font:400 max(8px,${r(8.500)})/1.25 ${LETRA};letter-spacing:0;color:#b5281a;margin-bottom:.3em}#nh #nhDica b{display:inline-block;background:#15100e;color:#f0e2bd;font:400 max(9px,${r(10)})/1.1 ${LETRA};padding:.35em .5em .22em}#nh #nhDica em{color:#1b1512;background:#ffd23e;padding:0 .35em}#nh #nhDica em:empty{display:none}#nh #nhDica em.nao{color:#fff;background:#c42c1e}#nh #nhDica u{height:3px;background:#c42c1e}
#nh #nhLeg{bottom:calc(${r(74)} + var(--tqB,0px))}body #ckAviso{bottom:${r(150)}}body #rspF{bottom:${r(132)}}
/* papel enrolado: do lado da grana; a folha abre embaixo da foto */
body #qzPer{left:var(--hmE);top:var(--rT)}body #qzPer #perRolo{margin-left:${r(214)};margin-top:${r(36)};width:${r(22)};height:${r(46)}}body #qzPer #perRolo img{height:${r(44)}}body #qzPer #perFolha{left:0;top:${r(88)};width:min(600px,74vw,calc((var(--tela) - var(--rT) - ${r(94)})*1.63))}
/* etapas (van, posto, trem): os mesmos papéis */
body #etBar{font:400 max(10px,${r(12)})/1.2 ${LETRA};letter-spacing:0;color:#fff4da;text-shadow:0 2px 0 #000,0 0 5px #000;top:calc(var(--rT) + ${r(4)})}body #etBar i{height:${r(8)};background:#120d0ccc}
body.etapa.paz #ruFoto{display:none}body.etapa.paz #etObj{top:var(--rT)!important;left:calc(var(--hmE) + ${r(28)})!important}body.etapa.paz #qzPer #perRolo{margin:0}body.etapa.paz #qzPer #perFolha{top:${r(50)}}
body #vanP nav{bottom:calc(${r(66)} + var(--tqB,0px))!important}body #vanP button{border:0;background:#15100ee0;color:#f0e2bd;font:400 max(9px,${r(10)})/1 ${LETRA};letter-spacing:0}body #vanP button.on{background:#ffd23e;color:#15100e}body #vanP nav i{font-family:${LETRA};border:0;background:#15100ee0;color:#ffd23e}
/* botões do dedo */
body.tq #pkBotao{border-radius:0;background:var(--ru-b2) 0 0/100% 100%;color:#1b1512;box-shadow:none;font:400 max(11px,${r(12)})/1 ${LETRA};letter-spacing:0}body.tq #pkBotao.on{background-image:var(--ru-ouro)}
body.tq .tbtn{border:0!important;border-radius:0!important;background:var(--ru-b1) 0 0/100% 100%!important;color:#1b1512!important;box-shadow:none!important}body.tq #bKick,body.tq #bReload{background-image:var(--ru-b2)!important}body.tq #bDodge,body.tq #bNade,body.tq #tqMapa{background-image:var(--ru-b3)!important}body.tq #bJump,body.tq #bSyr{background-image:var(--ru-b4)!important}
body.tq .tbtn .tqI{width:50%;height:50%;stroke-width:2.500}body.tq #bKick{rotate:4deg}body.tq #bReload{rotate:-2deg}body.tq #bDodge{rotate:2deg}body.tq #bNade{rotate:-5deg}body.tq #bSyr{rotate:-4deg}body.tq #bMelee{rotate:4deg}body.tq #bSwap{rotate:3deg}body.tq #bJump{rotate:3deg}body.tq #tqMapa{rotate:2deg}body.tq #tqPausa{rotate:-3deg}
body.tq #tqAcao,body.tq .tbtn:active,body.tq .tbtn.on,body.tq #bReload.need{background-image:var(--ru-ouro)!important}body.tq #tqAcao{rotate:-3deg}body.tq .tbtn:active{scale:.93}
body.tq #touch .tbtn .lb,body.tq #bJump::before,body.tq .tbtn .tqL{top:calc(100% - ${r(6)});padding:.32em .5em .2em;background:#15100e;color:#f0e2bd!important;opacity:1;font:400 max(7.500px,${r(8)})/1 ${LETRA}!important;letter-spacing:0!important;text-shadow:none!important}body.tq #tqAcao .tqL{background:#c42c1e;color:#fff!important;font-size:max(9px,${r(10)})!important}body.tq #tqAcao.nao{filter:saturate(.25)}body.tq #touch #bRev .lb{background:#3f6b2a;color:#fff!important}
body.tq #touch .tbtn>b:not(.rvN){right:${r(-1)};top:${r(-3)};min-width:0;height:auto;padding:.16em .42em .04em;border-radius:0;background:#c42c1e;color:#fff;font:400 max(10px,${r(12)})/1 ${LETRA}!important;rotate:6deg}
body.tq #bReload.rel::after{content:"";position:absolute;inset:14%;border-radius:50%;background:conic-gradient(#c42c1e8c calc(var(--p,0)*1turn),#0000 0)}
body.tq .stick{border:0!important;background:var(--ru-anel) 0 0/100% 100%,radial-gradient(circle,#0000 52%,#0005 66%,#0000 71%)!important}body.tq .stick .knob{background:#efe2c23d;border:2px solid #efe2c2a8}
body.tq #tqPula{border:0;border-radius:0;height:auto;padding:.75em .9em .6em;background:#ffd23e;color:#15100e;font:400 max(9px,${r(10)})/1 ${LETRA};letter-spacing:0;rotate:-1.5deg}body.tq #tqPula:active{background:#fff4da}
body.tq #tqAcao{--d:58px;left:calc(var(--tqL) + ${r(146)});bottom:calc(${r(130)} + var(--tqB))}body.tq.ruAcao #nhRumo.e{visibility:hidden}body.tq.ruRev #ruCol{display:none}
body.tq #nh #nhArma .sl i{display:none}body.tq #nh #nhArma .sl button.vz::after{content:none}
body.tq #nh #nhGran{display:none}body.tq #nh #nhGran.tqN{display:flex;right:var(--tqR);bottom:auto;top:calc(var(--rT) + 41px*var(--k));gap:0;padding:0;background:none}body.tq #nh #nhGran.tqN span{width:${r(32)};height:${r(32)}}body.tq #nh #nhGran canvas{height:${r(15)}!important}
/* celular: a fala fica em cima, para não cobrir o personagem; com chefe na tela, embaixo da vida dele */
body.tq #nh #nhLeg{bottom:auto;top:calc(var(--rT) + ${r(80)});transform:translateX(-50%)}body.tq #nh #nhChefe:not(.off)~#nhLeg{top:calc(var(--rT) + ${r(112)})}body.tq #qmStamp{top:calc(var(--rT) + ${r(150)})}body.tq #nh #nhAviso{top:calc(var(--rT) + ${r(176)})}
/* celular: peças meio transparentes, para ver o cenário atrás; o que está sendo tocado fica inteiro */
body.tq :is(#nhVida,#nhGrana,#nhOnda,#nhPerks){opacity:.9}body.tq #ruFoto{opacity:.82}body.tq #nh #nhObj.on,body.tq #etObj.on{opacity:.8}body.tq :is(#nhArma,#nhGran,#nhRumo){opacity:.76}body.tq .tbtn{opacity:.72}body.tq .stick{opacity:.7}body.tq :is(#tqAcao,#bRev,#bReload.need,.tbtn:active,.tbtn.on,.stick.on,#nhArma:active){opacity:1}
/* o botão ficou menor, mas a área de toque é a mesma de antes */
body.tq .tbtn:not(.rel)::after{content:"";position:absolute;inset:-4px}
body.tqMin #nh #nhOnda{width:${r(150)}}body.tqMin #nhOnda b{height:${r(40)};font-size:${r(19)}}body.tqMin #ruCol{width:${r(206)}}
@media(prefers-reduced-motion:reduce){#nh *,body #etObj{animation:none!important}}`; document.head.append(st); botoes.forEach((b, i) => B.style.setProperty("--ru-b" + (i + 1), b));

  // ---------- peças novas ----------
  const F = document.createElement("div"); F.id = "ruFoto"; F.innerHTML = '<canvas width="174" height="174"></canvas><b></b>'; const C = document.createElement("div"); C.id = "ruCol"; N.append(F, C); C.append($("nhObj"), $("nhRumo"));
  const cv = F.firstChild, nome = F.lastChild, MARCOS = new Image(); MARCOS.src = "media/hud/marcos.webp"; MARCOS.onload = () => { quem = ""; };
  let quem = "", tFoto = 0;
  /** a foto é do personagem da pessoa. Embaixo, na campanha, o nome de quem ela protagoniza; no resto, o apelido dela */
  function foto(p) {
    let eu = false; try { eu = !!(window.ATELIE && ATELIE.rigDe && ATELIE.rigDe(p) && window.MANEQUIM && MANEQUIM.lig()); } catch (e) {}
    const hist = !(window.MISSOES && MISSOES.q) && (window.ETAPA && ETAPA.on || window.HIST && HIST.camp && HIST.camp()), k = (eu ? JSON.stringify(ATELIE.AP) : "marcos") + !!hist; if (k === quem) return; const x = cv.getContext("2d");
    if (eu) { const c = MANEQUIM.tela(ATELIE.AP, "para", 0); x.imageSmoothingEnabled = false; const g = x.createLinearGradient(0, 0, 0, 174); g.addColorStop(0, "#5a4a36"); g.addColorStop(1, "#1d1713"); x.fillStyle = g; x.fillRect(0, 0, 174, 174); /* a cabeça muda de altura com o corpo e o chapéu: o recorte começa no topo dela */ const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data, cheio = (i) => d[i * 4 + 3] > 40; let topo = 0; while (topo < c.height - 50) { let n = 0; for (let i = 0; i < c.width; i++) n += cheio(topo * c.width + i); if (n > 3) break; topo++; } let sx = 0, n = 0; for (let j = topo; j < topo + 30; j++) for (let i = 0; i < c.width; i++) if (cheio(j * c.width + i)) { sx += i; n++; } x.drawImage(c, Math.round((n ? sx / n : 55) - 25), Math.max(0, topo - 5), 50, 50, 0, 0, 174, 174); }
    else { if (!MARCOS.naturalWidth) return; x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high"; x.drawImage(MARCOS, 0, 0, 174, 174); }
    quem = k; F.classList.toggle("eu", eu); nome.textContent = eu && !hist ? String(SAVE.d.name || "VOCÊ").toUpperCase().slice(0, 10) : PAPEL.eu();
  }
  // ---------- medida: só quando a tela muda ----------
  let mr = ""; function ajusta() { const tq = B.classList.contains("tq"), v = tq ? "calc(var(--k)*" + (camCel() ? camCel().papel : 1) + ")" : String(Math.max(.9, Math.min(2.6, innerHeight / 620, innerWidth / 900)).toFixed(3)); if (v + tq + innerHeight === mr) return; mr = v + tq + innerHeight; H.topo = (tq ? parseFloat(B.style.getPropertyValue("--k")) || 1 : +v) * (tq ? 128 : 124); B.style.setProperty("--r", v); B.style.setProperty("--hmE", tq ? "var(--tqL)" : "max(3vw,calc((100vw - 205vh)/2))"); }
  setInterval(ajusta, 300); addEventListener("resize", () => setTimeout(ajusta, 60)); ajusta();

  let mal = null, on = null, ac = null, rv = null; const vis = (i) => { const e = $(i); return !!e && !e.classList.contains("hidden"); };
  const t0 = H.tick; H.tick = function () {
    t0.apply(this, arguments); try {
      const p = S.player; if (!p) return; const ag = performance.now(); if (ag > tFoto) { tFoto = ag + 500; foto(p); }
      const m = !p.dead && p.hp < p.maxHp * .35; if (m !== mal) F.classList.toggle("mal", mal = m);
      if (S.round !== on) { on = S.round; const e = $("nhOnda"); e.classList.remove("bate"); requestAnimationFrame(() => e.classList.add("bate")); }
      const a = vis("tqAcao"), l = vis("bRev"); if (a !== ac) B.classList.toggle("ruAcao", ac = a);
      if (l !== rv) B.classList.toggle("ruRev", rv = l); // com o amigo caído, o papel da missão sai da frente do LEVANTAR
    } catch (e) { if (!H._ru) { H._ru = 1; console.warn("rua", e); } }
  };
  window.RUA = { ajusta, folha };
})();
