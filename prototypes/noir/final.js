// FINAL: o último encontro. Se o Ralph foi solto no metrô, ele volta: arranca 30% da vida e segura o braço do homem da máscara.
// Três toques certos salvam os dois. Um erro e o Ralph paga. O que acontecer aqui escolhe o filme do fim.
"use strict";
window.FINAL = (() => {
  const K = 90 / 62, $ = (h) => { const d = document.createElement("div"); d.innerHTML = h; return d.firstElementChild; }, R = Math.random; let X = zera(), run = "";
  function zera() { return { st: "", t: 0, x: 0, d: 1, n: 0, fim: "ruim" }; }
  const solto = () => { try { return localStorage.getItem("noirRalph") === "1"; } catch (e) { return false; } };
  const st = document.createElement("style"); st.textContent = `body.fRalph #nh,body.fRalph #hiRadio,body.fRalph .tip,body.fRalph .radio,body.fRalph #ui-round{opacity:0!important;transition:opacity .3s}#fQte{position:fixed;inset:0;z-index:60;display:none;align-items:center;justify-content:center;flex-direction:column;padding-bottom:40vh;background:radial-gradient(ellipse at 50% 62%,#0000 34%,#000c);font:400 clamp(12px,2.2vh,22px)/1.3 "Century Gothic","Futura","Avenir Next","Segoe UI",sans-serif;letter-spacing:.26em;color:#f0dcc0;text-shadow:0 1px 5px #000;touch-action:none}#fQte.on{display:flex}#fQte .a{position:relative;width:13vh;height:13vh;display:flex;align-items:center;justify-content:center;font-size:4.4vh;letter-spacing:0;background:#0b0908d9;border:2px solid #c9a24a;border-radius:50%}#fQte .a i{position:absolute;inset:0;border:3px solid #ff5a3c;border-radius:50%}#fQte.ok .a{border-color:#e8d9a0;background:#3a3014}#fQte .p{margin-top:2vh;font-size:.8em}#fQte .c{display:flex;gap:1vh;margin-top:1.4vh}#fQte .c b{width:1.3vh;height:1.3vh;border:1px solid #c9a24a;transform:rotate(45deg)}#fQte .c b.f{background:#c9a24a}`; document.head.append(st);
  const el = $(`<div id="fQte"><div class="a"><span></span><i></i></div><div class="p"></div><div class="c"><b></b><b></b><b></b></div></div>`); document.body.append(el); const L = el.querySelector("span"), anel = el.querySelector("i"), txt = el.querySelector(".p"), C = [...el.querySelectorAll("b")];
  const PASSOS = [["E", "DESARME", 1.5], ["R", "SEGURE O BRAÇO", 1.3], ["E", "DERRUBE ELE", 1.15]];
  const mostra = () => { const q = PASSOS[X.n]; X.t = 0; L.textContent = q[0]; txt.textContent = q[1]; C.forEach((b, i) => b.classList.toggle("f", i < X.n)); el.className = "on"; };
  const aqui = () => S.mode === "play" && window.HIST && HIST.camp() && M().id === "lapa" && S.round >= 15 && !TROPA.on();
  function erra() { el.className = ""; X.st = "fala"; const r = ROTEIRO.lapa.chefe[15].ralph.morre; CINE.som.toca("tiro"); S.cam.shake = 12; X.morto = 1; X.fim = "ralphMorto"; CINE.trava(r, { x: X.x, mh: 92, fim: () => { X.st = "caido"; const z = X.z; z.stun = 0; z._cala = 0; } }); }
  function acerta() { el.classList.add("ok"); CINE.som.toca("batida"); S.cam.shake = 6; if (++X.n < 3) { X.st = "entre"; X.t = 0; return; } el.className = ""; X.st = "salvo"; X.fim = "salva"; X.a = "idle"; const z = X.z; if (z._nr) z._nr.ult = { i: z._nr.e3.raiz, dir: X.d, emp: 160, src: "melee", dmg: 60 }; z.hp = 0; killZ(z, false, "melee"); }
  const tecla = (k) => { if (X.st !== "qte") return false; k === PASSOS[X.n][0] ? acerta() : erra(); return true; };
  addEventListener("keydown", (e) => { if (X.st !== "qte" && X.st !== "entre") return; if (/^F\d+$|Tab|Escape/.test(e.key)) return; e.stopImmediatePropagation(); e.preventDefault(); if (!e.repeat && X.st === "qte" && X.t > .12 && e.key.length === 1) tecla(e.key.toUpperCase()); }, true);
  el.addEventListener("pointerdown", (e) => { e.stopPropagation(); if (e.pointerType === "touch") tecla(PASSOS[X.n][0]); });
  /** chamado no começo do update. true = o mundo segura a respiração */
  function passo(dt) { const r = passo_(dt), q = r && X.st !== ''; if (q !== marca) { marca = q; document.body.classList.toggle('fRalph', q); } return r; }
  let marca = false;
  function passo_(dt) {
    if (!aqui()) { if (X.st) { X = zera(); el.className = ""; } return false; } if (run !== S.runId) { run = S.runId; X = zera(); }
    const z = S.boss, p = S.player; if (!z || !X.st && (z.state === "dead" || p.dead)) return false;
    if (!X.st) { if (!solto()) return false; if (z.hp < z.maxHp * .42) z.hp = z.maxHp * .42; if (z.bs === "enter" || z.hp > z.maxHp * .55) return false; X.st = "fala"; X.z = z; z.nome = ROTEIRO.lapa.chefe[15].nome; const r = ROTEIRO.lapa.chefe[15].ralph.chega; X.d = Math.sign(z.x - p.x) || 1; X.x = p.x - X.d * 330; X.a = "run"; CINE.trava(r.slice(0, 2), { x: p.x, mh: 110, fim: () => { X.st = "corre"; } }); return true; }
    X.t += dt;
    if (X.st === "corre") { S.t += dt; p.vx = 0; const a = z.x - X.d * 17, v = 300 * dt; X.x += X.d * Math.min(v, Math.abs(a - X.x)); X.a = "run"; if (Math.abs(a - X.x) < 2) { X.a = "bite"; X.st = "fala"; z.hp = Math.max(1, z.hp - z.maxHp * .3); z.anim = "Idle"; S.cam.shake = 9; CINE.som.toca("batida"); PONTE.G.CB.sangue(z.x * K, 62, 14, X.d, 10, .9); CINE.trava(ROTEIRO.lapa.chefe[15].ralph.chega.slice(2).concat(ROTEIRO.lapa.chefe[15].ralph.salva), { x: z.x, mh: 84, fim: () => { X.st = "qte"; X.n = 0; mostra(); } }); } return true; }
    if (X.st === "qte") { S.t += dt * .25; p.vx = 0; const m = PASSOS[X.n][2], u = X.t / m; anel.style.transform = `scale(${(2.3 - 1.3 * u).toFixed(3)})`; if (u >= 1) erra(); return true; }
    if (X.st === "entre") { S.t += dt * .25; if (X.t > .34) { X.st = "qte"; mostra(); } return true; }
    if (X.st === "salvo") { X.a = "idle"; }
    return false;
  }
  function desenha(PL, LZ, dt, tempo) { if (!X.st) return; const RL = window.ETAPA && ETAPA.ralph; if (!RL) return; if (X.morto && X.st === "caido" || X.morto) RL(PL, X.x * K, 0, 8, "morto", X.d, tempo); else RL(PL, X.x * K, X.a === "bite" ? 26 : 0, 16, X.a, X.d, tempo); }
  return { passo, desenha, tecla, get X() { return X; }, fim: (c) => M().id !== "lapa" ? c.fim : X.fim === "salva" ? c.salva : X.fim === "ralphMorto" ? c.ralphMorto.concat(c.fim) : c.fim };
})();
