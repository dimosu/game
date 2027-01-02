// PUZZLE: toda interface eletrônica do jogo se resolve aqui, em primeira pessoa, com a cara no painel.
// Quatro tipos (fios, reles, energia, senha) e três níveis. O gerador não depende da tela: tools/qa/puzzle.js resolve milhares de sementes de cada um.
// Regra do Diego: todo puzzle tem lógica e solução, nem bobo nem impossível, e quem está no rádio (Duda no Rio, Dimo em São Paulo) explica sem dar a resposta.
// Uso: PUZZLE.abre({ tipo: "reles", nivel: 2, quem: "DUDA", fim() {}, sai() {} })
"use strict";
const PUZZLE = (() => {
  // ---------- sorteio com semente: o mesmo painel volta igual se a pessoa sair e entrar ----------
  const sorte = (s) => { let a = s >>> 0 || 1; return () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const mistura = (l, r) => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const perms = (l) => l.length < 2 ? [l] : l.flatMap((x, i) => perms([...l.slice(0, i), ...l.slice(i + 1)]).map((p) => [x, ...p]));
  const CORES = [["azul", "#3f74c8"], ["vermelho", "#c23a30"], ["amarelo", "#d8a92e"], ["verde", "#4c9a52"], ["branco", "#cfd2cc"], ["laranja", "#cf6f2a"]];
  const FITA = ["sem fita", "de uma fita", "de duas fitas", "de três fitas"];

  // ---------- FIOS: cada fio vai no conector da cor dele. Fio queimado perdeu a cor: sobra a fita isolante e o que dizem no rádio ----------
  /** pistas verdadeiras sobre os fios queimados. f = número de fitas, c = cor, l = linha do conector */
  function pistas(Q, n) {
    const P = []; for (const q of Q) { for (const o of Q) if (o !== q) P.push({ k: "nao", f: q.f, c: o.c, t: "O fio " + FITA[q.f] + " não é o " + CORES[o.c][0] + "." }); if (q.l === 0 || q.l === n - 1) P.push({ k: "ponta", f: q.f, t: "O fio " + FITA[q.f] + " entra numa das pontas da régua." }); else P.push({ k: "meio", f: q.f, t: "O fio " + FITA[q.f] + " não entra em ponta nenhuma." }); }
    for (const a of Q) for (const b of Q) if (a.l < b.l) P.push({ k: "acima", f: a.f, g: b.f, t: "O fio " + FITA[a.f] + " entra acima do fio " + FITA[b.f] + "." });
    return P;
  }
  const vale = (p, M, n) => { const l = (f) => M.find((q) => q.f === f).l, c = (f) => M.find((q) => q.f === f).c; return p.k === "nao" ? c(p.f) !== p.c : p.k === "ponta" ? l(p.f) === 0 || l(p.f) === n - 1 : p.k === "meio" ? l(p.f) > 0 && l(p.f) < n - 1 : l(p.f) < l(p.g); };
  /** todas as ligações dos queimados que respeitam as pistas */
  const possiveis = (Q, PS, n) => perms(Q.map((q) => [q.c, q.l])).map((p) => Q.map((q, i) => ({ f: q.f, c: p[i][0], l: p[i][1] }))).filter((M) => PS.every((p) => vale(p, M, n)));
  function fios(nv, r) {
    const n = [4, 5, 6][nv - 1], qn = [1, 2, 4][nv - 1], cs = mistura([0, 1, 2, 3, 4, 5], r).slice(0, n), con = mistura(cs, r), fs = mistura([0, 1, 2, 3], r), q = mistura(cs, r).slice(0, qn);
    const fio = cs.map((c) => { const i = q.indexOf(c); return { c, queimado: i >= 0 ? 1 : 0, f: i >= 0 ? fs[i] : 0, l: con.indexOf(c) }; }), Q = fio.filter((o) => o.queimado); let dicas = [];
    if (Q.length > 1) { let R = possiveis(Q, [], n); for (const p of mistura(pistas(Q, n), r)) { const S_ = R.filter((M) => vale(p, M, n)); if (S_.length < R.length) { R = S_; dicas.push(p); } if (R.length === 1) break; } for (const p of dicas.slice()) { const o = dicas.filter((x) => x !== p); if (possiveis(Q, o, n).length === 1) dicas = o; } }
    return { tipo: "fios", nv, n, fio, con, dicas: dicas.map((p) => p.t), pist: dicas, lig: Array(n).fill(-1) };
  }
  // ---------- RELES: mexer em um mexe nos vizinhos ligados por fio. Nasce do painel certo, apertado ao contrário ----------
  const viz = (i, w, h) => { const x = i % w, y = i / w | 0, v = [i]; if (x) v.push(i - 1); if (x < w - 1) v.push(i + 1); if (y) v.push(i - w); if (y < h - 1) v.push(i + w); return v; };
  const masc = (w, h) => Array.from({ length: w * h }, (_, i) => viz(i, w, h).reduce((m, j) => m | 1 << j, 0));
  /** menor número de toques, por busca em largura sobre todos os estados */
  const MENOR = {}; function menor(w, h) { const k = w + "x" + h; if (MENOR[k]) return MENOR[k]; const N = w * h, M = masc(w, h), d = new Int8Array(1 << N).fill(-1), t = (1 << N) - 1; d[t] = 0; let f = [t]; while (f.length) { const g = []; for (const s of f) for (const m of M) { const q = s ^ m; if (d[q] < 0) { d[q] = d[s] + 1; g.push(q); } } f = g; } return MENOR[k] = d; }
  function reles(nv, r) {
    const [w, h] = [[4, 1], [3, 3], [4, 3]][nv - 1], [a, b] = [[2, 3], [3, 4], [4, 6]][nv - 1], D = menor(w, h), M = masc(w, h), cheio = (1 << w * h) - 1; let s = cheio;
    for (let t = 0; t < 400; t++) { s = cheio; for (const i of mistura(M.map((_, i) => i), r).slice(0, a + (r() * (b - a + 1) | 0))) s ^= M[i]; if (D[s] >= a && D[s] <= b) break; }
    return { tipo: "reles", nv, w, h, s, s0: s, min: D[s], toques: 0 };
  }
  // ---------- ENERGIA: girar os trechos até a força chegar na lâmpada. O caminho é traçado primeiro, e só depois as peças giram ----------
  const DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]], gira = (m, n = 1) => { for (let i = 0; i < n; i++) m = (m << 1 | m >> 3) & 15; return m; };
  /** células alcançadas pela força */
  const corre = (p) => { const v = new Set([p.ini]), f = [p.ini]; if (!(p.m[p.ini] & 8)) return new Set(); while (f.length) { const i = f.pop(), x = i % p.w, y = i / p.w | 0; DIR.forEach(([a, b], d) => { const X = x + a, Y = y + b, j = Y * p.w + X; if (!(p.m[i] & 1 << d) || X < 0 || Y < 0 || X >= p.w || Y >= p.h || v.has(j) || !(p.m[j] & 1 << (d + 2) % 4)) return; v.add(j); f.push(j); }); } return v; };
  const aceso = (p) => { const v = corre(p); return p.fins.every((i) => v.has(i) && p.m[i] & 2); };
  function energia(nv, r) {
    const [w, h, nf] = [[4, 3, 1], [5, 4, 1], [6, 4, 2]][nv - 1], ini = (r() * h | 0) * w, sol = Array(w * h).fill(0), linhas = mistura(Array.from({ length: h }, (_, i) => i), r).slice(0, nf), fins = linhas.map((y) => y * w + w - 1), dono = new Set([ini]);
    sol[ini] |= 8; const liga = (i, j, d) => { sol[i] |= 1 << d; sol[j] |= 1 << (d + 2) % 4; dono.add(j); };
    // cada saída procura, por um caminho torto, qualquer ponto que já tenha força
    for (const fim of fins) { sol[fim] |= 2; if (dono.has(fim)) continue; const de = { [fim]: [-1, 0] }, f = [fim]; let a = -1; while (f.length) { const i = f.splice(Math.max(0, f.length - 1 - (r() * 2 | 0)), 1)[0]; if (dono.has(i)) { a = i; break; } for (const d of mistura([0, 1, 2, 3], r)) { const x = i % w + DIR[d][0], y = (i / w | 0) + DIR[d][1], j = y * w + x; if (x < 0 || y < 0 || x >= w || y >= h || de[j]) continue; de[j] = [i, d]; f.push(j); } } for (let j = a; de[j][0] >= 0; j = de[j][0]) { const [i, d] = de[j]; dono.add(i); liga(i, j, d); } }
    const PE = [3, 5, 5, 3, 7]; for (let i = 0; i < w * h; i++) if (!sol[i]) sol[i] = gira(PE[r() * PE.length | 0], r() * 4 | 0);
    const p = { tipo: "energia", nv, w, h, ini, fins, sol, m: sol.slice(), presa: sol.map(() => 0), toques: 0 };
    for (let t = 0; t < 60; t++) { p.m = sol.map((m) => gira(m, r() * 4 | 0)); const trilha = [...dono].filter((i) => p.m[i] !== sol[i]).length; if (!aceso(p) && trilha >= Math.min(dono.size - 1, [3, 5, 7][nv - 1])) break; }
    if (nv === 3) for (const i of mistura([...dono].filter((i) => i !== ini && !fins.includes(i)), r).slice(0, 2)) { p.m[i] = sol[i]; p.presa[i] = 1; }
    if (aceso(p)) { const i = [...dono].find((j) => !p.presa[j] && gira(p.m[j]) !== p.m[j]); p.m[i] = gira(p.m[i]); }
    return p;
  }
  // ---------- SENHA: dedução. Cada tentativa responde quantos estão no lugar e quantos existem fora do lugar ----------
  const compara = (a, b) => { let c = 0, e = 0; const x = {}, y = {}; a.forEach((q, i) => { if (q === b[i]) c++; else { x[q] = (x[q] || 0) + 1; y[b[i]] = (y[b[i]] || 0) + 1; } }); for (const k in x) e += Math.min(x[k], y[k] || 0); return [c, e]; };
  function senha(nv, r) { const n = [3, 4, 4][nv - 1], k = [5, 6, 6][nv - 1], rep = nv === 3, L = Array.from({ length: k }, (_, i) => i), cod = rep ? Array.from({ length: n }, () => r() * k | 0) : mistura(L, r).slice(0, n); return { tipo: "senha", nv, n, k, rep, cod, max: [7, 8, 9][nv - 1], tent: [], at: Array(n).fill(0) }; }

  const FAZ = { fios, reles, energia, senha };
  const gera = (tipo, nivel = 1, semente = 1) => Object.assign(FAZ[tipo](nivel, sorte(semente * 7919 + nivel * 101)), { semente });
  const certo = (p) => p.tipo === "fios" ? p.fio.every((f, i) => p.lig[i] === f.l) : p.tipo === "reles" ? p.s === (1 << p.w * p.h) - 1 : p.tipo === "energia" ? aceso(p) : p.tent.length > 0 && compara(p.tent[p.tent.length - 1], p.cod)[0] === p.n;
  const nucleo = { gera, certo, masc, menor, corre, aceso, gira, compara, possiveis, perms, sorte, mistura, CORES };
  if (typeof window === "undefined") return nucleo;

  // =================================================================== A TELA
  const W = 480, H = 270, $ = (t, c, p) => { const e = document.createElement(t); if (c) e.className = c; if (p) p.append(e); return e; };
  const FALA = {
    DUDA: {
      fios: ["Cada fio na cor dele. O que queimou perdeu a cor, então vai por quem sobra.", "Liga primeiro os que tu tem certeza. Aí olha o que ficou vazio.", "Não é força, é conta. Risca o que não pode ser."],
      reles: ["Tem que ficar tudo fechado. Só que cada relé puxa os vizinhos que estão no fio dele.", "Não sai apertando. Escolhe um canto e vê o que ele mexe.", "Apertar duas vezes o mesmo é igual a não apertar. Procura quem falta, não quem sobra."],
      energia: ["A força entra por um lado e tem que sair do outro. Gira os pedaços.", "Vem da entrada pra frente. Trecho aceso tá certo até ali.", "Se travou, olha de trás pra frente, da lâmpada até o meio."],
      senha: ["Ele responde cada tentativa. Um número é o que tá no lugar, o outro é o que existe e tá fora.", "Muda um de cada vez e compara com a linha de cima.", "O que deu zero, esquece. Usa ele só pra preencher buraco."]
    },
    DIMO: {
      fios: ["Cor com cor. O queimado, você descobre por exclusão.", "Comece pelo que é certo.", "Leia as pistas de novo. Uma delas elimina duas opções."],
      reles: ["Todos fechados. Cada relé arrasta os que dividem fio com ele.", "Escolha um canto. Observe antes de tocar no segundo.", "A ordem não importa. Só importa quais."],
      energia: ["Leve a corrente da entrada até a saída.", "O que acende está certo. Continue dali.", "Trave o começo e o fim. Resolva o meio."],
      senha: ["O sistema compara cada tentativa. Ele fala mais do que devia.", "Mude pouco. Aprenda com a diferença.", "Você já tem informação para eliminar metade."]
    }
  };
  const RET = { DUDA: "duda", DIMO: "dimo" }, TIT = { fios: ["RÉGUA DE FIOS", "Ligue todos e puxe a alavanca"], reles: ["RELÉS", "Feche todos os contatos"], energia: ["QUADRO DE FORÇA", "Leve a corrente até a lâmpada"], senha: ["TERMINAL", "Descubra a senha"] };
  let el, cv, g, o = null, p = null, cur = 0, seg = -1, t0 = 0, ja = 0, fa = -1, ult = 0, fala = 0, erro = 0, abre_ = 0, feito = 0, ar = [], tc = {}, pad = {}, mouse = null, bg = {};
  const som = (n, v) => { try { const s = CINE.som; (v == null ? s.toca(n) : s.grava(n, v) || s.toca(n)); } catch (e) {} };
  const CSS = `#pz{position:fixed;inset:0;z-index:70;background:#050506;display:none;font:400 clamp(12px,2.1vh,22px)/1.35 Jost,"Century Gothic",Futura,"Segoe UI",sans-serif;color:#eadcc4;user-select:none;touch-action:none}#pz.on{display:block;animation:pzE .35s ease-out}@keyframes pzE{from{opacity:0;transform:scale(1.06)}}
#pz canvas{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(100vw,177.78vh);height:min(56.25vw,100vh);image-rendering:pixelated;cursor:pointer}#pz .tt{position:absolute;left:0;right:0;top:2.4vh;text-align:center;letter-spacing:.24em;text-shadow:0 1px 4px #000}#pz .tt small{display:block;letter-spacing:.06em;opacity:.75;font-size:.82em}
#pz .rd{position:absolute;left:50%;bottom:3vh;transform:translateX(-50%);width:min(92vw,120vh);display:flex;gap:1.6vh;align-items:center;background:rgba(9,8,8,.86);padding:1.2vh 1.8vh;border-left:3px solid #e3a84e}#pz .rd img{width:8.4vh;height:8.4vh;object-fit:cover;object-position:50% 12%;image-rendering:pixelated;background:#16181a}#pz .rd b{color:#e3a84e;font-weight:600;letter-spacing:.12em;font-size:.8em;display:block}#pz .rd ul{margin:.3em 0 0;padding:0 0 0 1em}#pz .rd li{margin:0}
#pz .sa{position:absolute;right:2vw;top:2.2vh;background:none;border:1px solid #6b5b45;color:#cbb894;font:inherit;font-size:.8em;padding:.5em 1em;cursor:pointer;min-height:40px}#pz .di{position:absolute;left:2vw;top:2.2vh;background:none;border:1px solid #6b5b45;color:#cbb894;font:inherit;font-size:.8em;padding:.5em 1em;cursor:pointer;min-height:40px}`;
  function monta() {
    if (el) return; const s = $("style"); s.textContent = CSS; document.head.append(s); el = $("div"); el.id = "pz"; cv = $("canvas", "", el); cv.width = W; cv.height = H; g = cv.getContext("2d"); g.imageSmoothingEnabled = false; $("div", "tt", el); $("div", "rd", el); const d = $("button", "di", el), x = $("button", "sa", el); d.type = x.type = "button"; d.onclick = () => pedeDica(); x.onclick = () => fecha(0); document.body.append(el);
    const em = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
    cv.addEventListener("pointermove", (e) => { if (!o) return; mouse = em(e); const i = alvo(...mouse); if (i >= 0 && e.pointerType === "mouse") cur = i; }); cv.addEventListener("pointerdown", (e) => { if (!o) return; mouse = em(e); const i = alvo(...mouse); if (i >= 0) { cur = i; aperta(e.button === 2 ? -1 : 1); } e.preventDefault(); }); cv.addEventListener("contextmenu", (e) => e.preventDefault());
    addEventListener("keydown", tecla, true); addEventListener("keyup", (e) => { if (o) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
    for (const n of ["painel", "terminal"]) { const i = new Image(); i.onload = () => { bg[n] = i; }; i.src = "noir/pecas/etapas/pz-" + n + ".png"; }
  }
  function tecla(e) {
    if (!o) return; e.stopImmediatePropagation(); e.preventDefault(); const k = e.code; if (k === "Escape") return fecha(0); if (k === "KeyH") return pedeDica(); const d = { ArrowUp: 0, KeyW: 0, ArrowRight: 1, KeyD: 1, ArrowDown: 2, KeyS: 2, ArrowLeft: 3, KeyA: 3 }[k]; if (d != null) return anda(d); if (/^(KeyE|Enter|Space|NumpadEnter)$/.test(k) && !e.repeat) aperta(1);
  }
  /** controle: direcional ou alavanca anda, A aperta, B sai, Y pede dica */
  function controle(t) { const q = (navigator.getGamepads ? [...navigator.getGamepads()] : []).find((x) => x && x.connected); if (!q) return; const b = (i) => q.buttons[i] && q.buttons[i].pressed, X = q.axes[0] || 0, Y = q.axes[1] || 0, v = [b(12) || Y < -.6, b(15) || X > .6, b(13) || Y > .6, b(14) || X < -.6, b(0), b(1), b(3)]; v.forEach((on, i) => { if (on && (!pad[i] || i < 4 && t - pad[i] > .22)) { pad[i] = t; if (i < 4) anda(i); else if (i === 4) aperta(1); else if (i === 5) fecha(0); else pedeDica(); } else if (!on) pad[i] = 0; }); }

  // ---------- onde fica cada coisa no desenho (480 x 270) ----------
  const LX = 104, RX = 376, ly = (i) => 62 + i * (126 / (p.n - 1)), ALAV = [438, 128];
  const cel = (i) => { const c = p.tipo === "reles" ? 50 : p.h > 3 ? 32 : 38, w = p.w, h = p.h, x = 240 - w * c / 2 + (i % w) * c, y = 122 - h * c / 2 + (i / w | 0) * c; return [x, y, c]; };
  const sx = (i) => 176 + i * 34 - (p.n - 3) * 17, LINHA = 168;
  /** alvos: fios = n fios, n conectores e a alavanca; reles e energia = células; senha = n casas e o botão */
  const alvos = () => p.tipo === "fios" ? [...p.fio.map((_, i) => [LX - 62, ly(i) - 9, 80, 18]), ...p.con.map((_, i) => [RX - 20, ly(i) - 9, 48, 18]), [ALAV[0] - 20, ALAV[1] - 40, 40, 80]] : p.tipo === "senha" ? [...p.at.map((_, i) => [sx(i), LINHA, 30, 30]), [sx(p.n) + 6, LINHA, 46, 30]] : Array.from({ length: p.w * p.h }, (_, i) => { const [x, y, c] = cel(i); return [x, y, c, c]; });
  const alvo = (x, y) => alvos().findIndex(([a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h);
  function anda(d) {
    if (feito) return; som("lapis", .25); if (p.tipo === "senha") { if (d === 1) cur = Math.min(p.n, cur + 1); else if (d === 3) cur = Math.max(0, cur - 1); else if (cur < p.n) { p.at[cur] = (p.at[cur] + (d ? p.k - 1 : 1)) % p.k; } return; }
    if (p.tipo === "fios") { const n = p.n; if (cur === 2 * n) { if (d === 3) cur = n + (n / 2 | 0); return; } const c = cur >= n ? 1 : 0, l = cur % n; if (d === 0) cur = c * n + (l + n - 1) % n; else if (d === 2) cur = c * n + (l + 1) % n; else if (d === 1) cur = c ? 2 * n : n + l; else if (c) cur = l; return; }
    const x = cur % p.w, y = cur / p.w | 0, X = (x + DIR[d][0] + p.w) % p.w, Y = (y + DIR[d][1] + p.h) % p.h; cur = Y * p.w + X;
  }
  function aperta(s) {
    if (feito || abre_ < .25) return; if (p.tipo === "reles") { for (const j of viz(cur, p.w, p.h)) { p.s ^= 1 << j; ar.push({ i: j, t: 0 }); } p.toques++; som("trinco", .8); if (certo(p)) vence(); }
    else if (p.tipo === "energia") { if (p.presa[cur]) { erro = .3; return som("lata"); } const n = s < 0 ? 3 : 1; p.m[cur] = gira(p.m[cur], n); ar.push({ i: cur, t: 0, g: n }); p.toques++; som("trinco", .6); if (certo(p)) vence(); }
    else if (p.tipo === "fios") { const n = p.n; if (cur < n) { if (p.lig[cur] >= 0) { p.lig[cur] = -1; seg = cur; } else seg = seg === cur ? -1 : cur; som("passo"); } else if (cur < 2 * n) { const l = cur - n; if (seg < 0) { const i = p.lig.indexOf(l); if (i >= 0) { p.lig[i] = -1; seg = i; som("passo"); } return; } const i = p.lig.indexOf(l); if (i >= 0) p.lig[i] = -1; p.lig[seg] = l; seg = -1; som("trinco", .7); } else puxa(); }
    else { if (cur < p.n) { p.at[cur] = (p.at[cur] + (s < 0 ? p.k - 1 : 1)) % p.k; som("lapis", .4); } else manda(); }
  }
  /** a alavanca: só conta quantos estão certos. Quais, a pessoa descobre */
  function puxa() { if (p.lig.some((l) => l < 0)) { erro = .5; diz("Ainda tem fio solto."); return som("lata"); } ja = 1; if (certo(p)) return vence(); erro = 1; som("raio", .7); const c = p.fio.filter((f, i) => p.lig[i] === f.l).length; diz(c === 0 ? "Nenhum no lugar. Solta tudo e começa pelas cores." : c === 1 ? "Deu curto. Só um tá certo." : "Deu curto. " + c + " estão certos, o resto não."); }
  function manda() { p.tent.push(p.at.slice()); som("trinco", .5); if (certo(p)) return vence(); erro = .35; if (p.tent.length >= p.max) { const r = sorte(Date.now() & 65535); const q = senha(p.nv, r); p.cod = q.cod; p.tent = []; erro = 1; som("raio", .6); diz("Travou e trocou a senha. Começa de novo, agora tu já sabe como ele pensa."); } }
  function vence() { feito = .001; som("titulo"); seg = -1; fala = 0; diz(""); }
  function diz(t) { const r = el.querySelector(".rd"); r.textContent = ""; if (!t) { r.style.display = "none"; return; } r.style.display = "flex"; const q = o.quem || "DUDA", i = $("img", "", r); i.alt = ""; i.onerror = () => i.remove(); i.src = "noir/cenas/" + (o.retrato || "r_" + RET[q]) + ".webp"; const d = $("div", "", r), b = $("b", "", d); b.textContent = q; d.append(t); if (p.dicas && p.dicas.length) { const u = $("ul", "", d); for (const x of p.dicas) $("li", "", u).textContent = x; } }
  /** três dicas em ordem. Depois da última, quem está no rádio aponta UM ponto certo, e nunca o resto */
  function pedeDica() { if (feito) return; const L = (FALA[o.quem] || FALA.DUDA)[p.tipo]; ult = 0; if (fa < L.length - 1) return diz(L[++fa]); aponta(); diz(L[fa = L.length - 1]); }
  let luz_ = -1; const aponta = () => { luz_ = -1; if (p.tipo === "reles") { const M = masc(p.w, p.h), D = menor(p.w, p.h); luz_ = M.findIndex((m) => D[p.s ^ m] === D[p.s] - 1); } else if (p.tipo === "energia") luz_ = p.m.findIndex((m, i) => corre(p).has(i) === false && m !== p.sol[i]); else if (p.tipo === "fios") luz_ = p.fio.findIndex((f, i) => p.lig[i] !== f.l && !f.queimado); };

  // ---------- pincel ----------
  const q = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, Math.max(1, w | 0), Math.max(1, h | 0)); };
  const disco = (x, y, r, c) => { g.fillStyle = c; for (let j = -r; j <= r; j++) { const l = Math.floor(Math.sqrt(r * r - j * j)); g.fillRect(x - l | 0, y + j | 0, l * 2 + 1, 1); } };
  const chapa = (x, y, w, h, c = "#3b4042") => { q(x, y, w, h, c); q(x, y, w, 1, "#6d7476"); q(x, y, 1, h, "#565d5f"); q(x, y + h - 1, w, 1, "#15181a"); q(x + w - 1, y, 1, h, "#1d2123"); for (const [a, b] of [[3, 3], [w - 5, 3], [3, h - 5], [w - 5, h - 5]]) { q(x + a, y + b, 2, 2, "#8b9294"); q(x + a, y + b + 1, 2, 1, "#24282a"); } };
  const mola = (x0, y0, x1, y1, c, gr, fita = 0, queima = 0) => { const N = 44, pd = Math.min(46, 12 + Math.abs(x1 - x0) * .1); for (const [e, k] of [[gr + 2, "#0b0c0d"], [gr, c]]) for (let i = 0; i <= N; i++) { const u = i / N, s = u * u * (3 - 2 * u), x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * s + Math.sin(u * Math.PI) * pd * .5; q(x - e / 2, y - e / 2, 8, e, queima && e === gr && i % 5 < 2 ? "#2c2724" : k); if (e === gr) q(x - e / 2, y - e / 2, 8, 1, "rgba(255,255,255,.18)"); } for (let i = 0; i < fita; i++) q(x0 + 10 + i * 9, y0 - gr / 2 - 1, 5, gr + 2, "#d9d4c4"); };
  function fundo_() { const b = bg[p.tipo === "senha" ? "terminal" : "painel"]; if (b) { g.drawImage(b, 0, 0, W, H); return; } q(0, 0, W, H, "#121416"); chapa(30, 26, 420, 196, "#2b3032"); for (let i = 0; i < 90; i++) q(34 + i * 53 % 410, 30 + i * 37 % 186, 3 + i % 7, 1, i % 2 ? "#333a3c" : "#23282a"); }
  const SIM = ["1", "2", "3", "4", "5", "6"], DIG = { 1: "010110010010111", 2: "111001111100111", 3: "111001111001111", 4: "101101111001001", 5: "111100111001111", 6: "111100111101111", 0: "111101101101111", 7: "111001010010010", 8: "111101111101111", 9: "111101111001111" };
  const num = (n, x, y, e, c) => { const d = DIG[n]; for (let i = 0; i < 15; i++) if (d[i] === "1") q(x + i % 3 * e, y + (i / 3 | 0) * e, e, e, c); };
  const mira = ([x, y, w, h], t) => { const c = Math.sin(t * 7) > 0 ? "#f0c060" : "#c08a30"; for (const [a, b, l, m] of [[0, 0, 7, 1], [0, 0, 1, 7], [w - 7, 0, 7, 1], [w - 1, 0, 1, 7], [0, h - 1, 7, 1], [0, h - 7, 1, 7], [w - 7, h - 1, 7, 1], [w - 1, h - 7, 1, 7]]) q(x + a, y + b, l, m, c); };
  function desenha(t, dt) {
    g.setTransform(1, 0, 0, 1, 0, 0); const tr = erro > 0 ? Math.round(Math.sin(t * 70) * 3 * erro) : 0; g.translate(tr, 0); fundo_(); const A = alvos();
    if (p.tipo === "reles") {
      // o fio entre dois relés mostra quem puxa quem
      for (let i = 0; i < p.w * p.h; i++) { const [x, y, c] = cel(i); if (i % p.w < p.w - 1) { q(x + c - 8, y + c / 2 - 1, 16, 3, "#0c0d0e"); q(x + c - 8, y + c / 2 - 1, 16, 1, "#a8642c"); } if (i / p.w < p.h - 1) { q(x + c / 2 - 1, y + c - 8, 3, 16, "#0c0d0e"); q(x + c / 2 - 1, y + c - 8, 1, 16, "#a8642c"); } }
      for (let i = 0; i < p.w * p.h; i++) { const [x, y, c] = cel(i), on = p.s >> i & 1, a = ar.find((k) => k.i === i), k = a ? Math.min(1, a.t / .14) : 1, ab = on ? 1 - k : k; chapa(x + 5, y + 5, c - 10, c - 10, "#4a4338"); q(x + 9, y + 9, c - 18, c - 24, "#17191a"); disco(x + 15, y + 27, 3, "#8a5a2a"); q(x + 12, y + 12, 7, 13, "#9c6230"); for (let s = 0; s < 6; s++) q(x + 12, y + 12 + s * 2, 7, 1, "#5e3718"); q(x + 30, y + 24, 7, 4, "#c9a24a"); g.save(); g.translate(x + 20, y + 26); g.rotate(-ab * .62); q(0, -2, 14, 3, "#d5cfae"); q(0, -2, 14, 1, "#fff6d2"); g.restore(); disco(x + c / 2, y + c - 11, 3, on ? "#57d06a" : "#8c2018"); if (on) q(x + c / 2 - 1, y + c - 13, 2, 1, "#dcffe0"); if (luz_ === i && Math.sin(t * 9) > 0) { q(x + 3, y + 3, c - 6, 1, "#8fe0ff"); q(x + 3, y + c - 4, c - 6, 1, "#8fe0ff"); } }
      mira(A[cur], t);
    } else if (p.tipo === "energia") {
      const v = corre(p), [, , c] = cel(0), [xi, yi] = cel(p.ini); q(xi - 26, yi + c / 2 - 2, 26, 5, "#0c0d0e"); q(xi - 26, yi + c / 2 - 1, 26, 3, "#f2c25a"); chapa(xi - 48, yi + 3, 24, c - 6, "#5a4a2c"); q(xi - 39, yi + c / 2 - 7, 3, 7, "#ffe79a"); q(xi - 41, yi + c / 2 - 1, 6, 2, "#ffe79a"); q(xi - 38, yi + c / 2, 3, 7, "#ffe79a");
      for (let i = 0; i < p.w * p.h; i++) { const [x, y] = cel(i), on = v.has(i), a = ar.find((k) => k.i === i), an = a ? -(1 - Math.min(1, a.t / .13)) * Math.PI / 2 * (a.g === 3 ? -1 : 1) : 0; chapa(x + 1, y + 1, c - 2, c - 2, p.presa[i] ? "#4b3222" : "#33393c"); g.save(); g.translate(x + c / 2, y + c / 2); g.rotate(an); const k = on ? "#f2c25a" : "#8a8f8c", s = on ? "#fff0b8" : "#b9beba"; DIR.forEach(([dx, dy], d) => { if (!(p.m[i] & 1 << d)) return; const l = c / 2 - 1; if (dx) { q(dx > 0 ? -3 : -l, -3, l + 3, 7, "#0c0d0e"); q(dx > 0 ? -2 : -l, -2, l + 2, 5, k); q(dx > 0 ? -2 : -l, -2, l + 2, 1, s); } else { q(-3, dy > 0 ? -3 : -l, 7, l + 3, "#0c0d0e"); q(-2, dy > 0 ? -2 : -l, 5, l + 2, k); q(-2, dy > 0 ? -2 : -l, 1, l + 2, s); } }); g.restore(); if (p.presa[i]) for (const [a, b] of [[4, 4], [c - 8, 4], [4, c - 8], [c - 8, c - 8]]) q(x + a, y + b, 4, 4, "#a06038"); if (luz_ === i && Math.sin(t * 9) > 0) { q(x + 2, y + 2, c - 4, 1, "#8fe0ff"); q(x + 2, y + c - 3, c - 4, 1, "#8fe0ff"); } }
      for (const i of p.fins) { const [x, y] = cel(i), on = v.has(i) && p.m[i] & 2; q(x + c, y + c / 2 - 2, 16, 5, "#0c0d0e"); q(x + c, y + c / 2 - 1, 16, 3, on ? "#f2c25a" : "#6d7270"); disco(x + c + 25, y + c / 2, 10, "#1b1e20"); disco(x + c + 25, y + c / 2, 8, on ? "#ffdc78" : "#3c4143"); if (on) disco(x + c + 23, y + c / 2 - 2, 3, "#fff6cf"); }
      mira(A[cur], t);
    } else if (p.tipo === "fios") {
      chapa(LX - 66, 46, 50, 160, "#3b3a34"); chapa(RX - 8, 46, 44, 160, "#3b3a34"); const ord = p.fio.map((_, i) => i).sort((a, b) => (a === seg) - (b === seg));
      for (let i = 0; i < p.n; i++) { const y = ly(i), c = CORES[p.con[i]][1]; q(RX - 14, y - 7, 34, 15, "#101213"); q(RX - 13, y - 6, 32, 13, "#8b8f8c"); q(RX - 13, y - 6, 32, 2, "#c3c7c2"); q(RX + 2, y - 4, 14, 9, c); q(RX + 2, y - 4, 14, 1, "rgba(255,255,255,.4)"); disco(RX - 7, y, 3, "#1a1c1d"); }
      for (const i of ord) { const f = p.fio[i], y = ly(i), l = p.lig[i], x1 = l >= 0 ? RX - 8 : seg === i ? mouse ? Math.max(LX + 20, Math.min(RX - 14, mouse[0])) : cur >= p.n && cur < 2 * p.n ? RX - 26 : LX + 74 : LX + 46, y1 = l >= 0 ? ly(l) : seg === i ? mouse ? mouse[1] : cur >= p.n && cur < 2 * p.n ? ly(cur - p.n) : y - 8 : y + 15; mola(LX - 30, y, x1, y1, f.queimado ? "#4a423c" : CORES[f.c][1], 6, f.queimado ? f.f : 0, f.queimado); q(x1 - 2, y1 - 2, 9, 4, "#c98a4a"); q(x1 + 5, y1 - 1, 5, 2, "#f0bd80"); q(LX - 46, y - 7, 18, 14, "#22262a"); q(LX - 46, y - 7, 18, 2, "#5e666b"); if (luz_ === i && Math.sin(t * 9) > 0) q(LX - 62, y - 9, 80, 1, "#8fe0ff"); }
      const [ax, ay] = ALAV, des = feito ? 1 : erro > .6 ? .7 : 0; chapa(ax - 15, ay - 40, 30, 80, "#4a2c24"); q(ax - 3, ay - 30, 6, 60, "#0d0e0f"); q(ax - 2, ay + 2, 4, Math.round(-24 + des * 48), "#9aa0a2"); disco(ax, ay - 24 + des * 48, 8, "#1c0c0a"); disco(ax, ay - 24 + des * 48, 6, "#c23a30"); q(ax - 3, ay - 28 + des * 48, 4, 2, "#f09a8c"); mira(A[cur], t);
    } else {
      const v = "#6fe08a", e = "#2c6a3c", y0 = 54; p.tent.slice(-6).forEach((T, i) => { const y = y0 + i * 17, [c, f] = compara(T, p.cod); T.forEach((n, k) => num(SIM[n], sx(k) + 9, y, 2, v)); for (let k = 0; k < p.n; k++) { const x = sx(p.n) + 10 + k * 11; if (k < c) q(x, y + 1, 8, 8, v); else if (k < c + f) { q(x, y + 1, 8, 8, v); q(x + 2, y + 3, 4, 4, "#0a1c10"); } else q(x + 3, y + 4, 2, 2, e); } });
      p.at.forEach((n, k) => { const x = sx(k); q(x, LINHA, 30, 30, "#0c2413"); q(x, LINHA, 30, 1, e); q(x, LINHA + 29, 30, 1, e); num(SIM[n], x + 9, LINHA + 5, 4, cur === k ? "#d8ffe0" : v); if (cur === k) { q(x + 13, LINHA - 5, 4, 1, v); q(x + 12, LINHA - 4, 6, 1, v); q(x + 12, LINHA + 32, 6, 1, v); q(x + 13, LINHA + 33, 4, 1, v); } }); const x = sx(p.n) + 6; q(x, LINHA, 46, 30, cur === p.n ? "#2f7a42" : "#123a1e"); q(x + 12, LINHA + 13, 18, 4, v); q(x + 26, LINHA + 9, 4, 12, v); q(x + 30, LINHA + 12, 4, 6, v); for (let i = 0; i < p.max; i++) q(sx(0) + i * 9, LINHA + 40, 6, 4, i < p.tent.length ? e : v); for (let y = 40; y < 222; y += 2) q(120, y, 240, 1, "rgba(0,0,0,.16)");
    }
    if (erro > .5) for (let i = 0; i < 14; i++) q(120 + Math.random() * 260, 60 + Math.random() * 130, 1 + Math.random() * 3, 1, Math.random() < .5 ? "#fff3c0" : "#9fd4ff"); if (feito) { const k = Math.min(1, feito / .5); g.globalAlpha = .18 * Math.sin(k * Math.PI); q(0, 0, W, H, "#bfffca"); g.globalAlpha = 1; } const s = 1 - Math.min(1, abre_ / .5); if (s > 0) { q(0, 0, W, H / 2 * s, "#050506"); q(0, H - H / 2 * s, W, H / 2 * s + 1, "#050506"); }
  }
  function quadro(agora) { if (!o) return; const t = agora / 1000, dt = Math.min(.05, t - t0 || 0); t0 = t; abre_ += dt; ult += dt; erro = Math.max(0, erro - dt * 1.6); for (const a of ar) a.t += dt; ar = ar.filter((a) => a.t < .2); controle(t); if (!o) return; if (!feito && ult > 45 && fa < 2) pedeDica(); desenha(t, dt); if (feito && (feito += dt) > 1.3) return fecha(1); requestAnimationFrame(quadro); }
  function abre(op) {
    monta(); if (o) return false; o = op; p = gera(op.tipo, op.nivel || 1, op.semente || 1 + (Math.random() * 1e6 | 0)); cur = 0; seg = -1; fa = -1; ult = 0; erro = 0; feito = 0; abre_ = 0; ar = []; pad = { 4: 1 }; mouse = null; luz_ = -1; ja = 0; const [a, b] = TIT[op.tipo], T = el.querySelector(".tt"); T.textContent = op.titulo || a; $("small", "", T).textContent = op.sub || b; el.querySelector(".sa").textContent = "SAIR (ESC)"; el.querySelector(".di").textContent = "DICA (H)"; if (op.tipo === "fios") cur = 0; if (op.tipo === "senha") p.at = p.at.map((_, i) => i % p.k);
    // o jogo para por baixo: nada ataca quem está com a cara no painel
    o.modo = typeof S !== "undefined" ? S.mode : null; if (o.modo === "play") S.mode = "pause"; el.classList.add("on"); document.body.classList.add("pzOn"); t0 = performance.now() / 1000; pedeDica(); requestAnimationFrame(quadro); return true;
  }
  function fecha(ok) { if (!o) return; const k = o; o = null; el.classList.remove("on"); document.body.classList.remove("pzOn"); if (k.modo === "play" && S.mode === "pause") S.mode = "play"; if (typeof S !== "undefined" && S.input) { S.input.fire = S.input.act = S.input.jumpEdge = false; S.input.move = 0; } (ok ? k.fim : k.sai || (() => {}))(p); }
  return { ...nucleo, abre, fecha, get on() { return !!o; }, get p() { return p; }, get cel() { return cel; }, aperta: (i) => { cur = i; abre_ = 1; aperta(1); }, dica: pedeDica };
})();
if (typeof window !== "undefined") window.PUZZLE = PUZZLE; if (typeof module !== "undefined") module.exports = PUZZLE;
