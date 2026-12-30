// Toca as cenas da história dentro do jogo. Roda numa página própria (iframe) para ter o seu motor e devolver toda a memória quando a cena acaba.
// O relógio é o som da cena, já mixado: se a aba para, a imagem para junto. Quem manda é o cinema.js, por mensagem.
"use strict";
(async () => {
  const Q = new URLSearchParams(location.hash.slice(1)), ids = Q.get("f").split(","), VS = "?v=" + (Q.get("v") || ""), diz = (o) => parent.postMessage({ cine: 1, ...o }, location.origin), cv = document.getElementById("tela"), $ = (i) => document.getElementById(i);
  // nível de desenho: começa no do jogo e desce se o aparelho não segura 24 quadros
  const N = [{ esc: 1, som: 6, pasAr: 16, pasR: 40, ar: 2, nuv: 260, fo: 8, fino: 1 }, { esc: .8, som: 4, pasAr: 8, pasR: 20, ar: 3, nuv: 130, fo: 6, fino: 0 }, { esc: .62, som: 3, pasAr: 5, pasR: 10, ar: 4, nuv: 70, fo: 4, fino: 0 }, { esc: .5, som: 2, pasAr: 4, pasR: 0, ar: 4, nuv: 40, fo: 3, fino: 0 }, { esc: .4, som: 1, pasAr: 3, pasR: 0, ar: 4, nuv: 24, fo: 2, fino: 0 }];
  let nv = Math.min(N.length - 1, +Q.get("n") || 0), vol = +(Q.get("vol") || 1), n = -1, o = null, L = null, som = null, T = 0, base = 0, antes = 0, parado = 0, acabou = 0, solta = 0, preso = 0, passou = 0, ult = -1, lento = 0, vis = 0; const prontos = {}, GAT = { "lapa.fim": ["v677eb070d", "SEGURE A MÃO DELE"] };
  // a cena ocupa a tela toda, de 16:9 até 21:9; o tamanho do desenho acompanha a janela e desce junto com o nível do aparelho
  const mede = () => { const q = cv.parentElement, h = Math.min(1080, q.clientHeight * Math.min(2, devicePixelRatio || 1)) * N[nv].esc, w = h * q.clientWidth / Math.max(1, q.clientHeight); window.CINE_TAM = [Math.max(320, Math.round(w / 2) * 2), Math.max(180, Math.round(h / 2) * 2)]; ult = -1; }; addEventListener("resize", mede); mede();
  MOTOR.qualidade(N[nv]);
  const DUR = await (await fetch("duracao.json" + VS)).json();
  const prepara = (i) => prontos[i] || (prontos[i] = (async () => { const [b] = await Promise.all([fetch("som/" + i + ".m4a" + VS).then((r) => { if (!r.ok) throw new Error("falta o som " + i); return r.arrayBuffer(); }), preparaFilme(i)]), a = new Audio(URL.createObjectURL(new Blob([b], { type: "audio/mp4" }))); a.volume = vol; return a; })());
  const abreFilme = async () => { n++; const id = ids[n]; if (!id) { acabou = 1; return diz({ fim: 1 }); } preso = 1; const a = await prepara(id); if (som) som.pause(); o = FILMES[id]; L = linha(id).falas; som = a; T = 0; base = 0; ult = -1; solta = 0; passou = 0; quadro(id, 0); /* o primeiro desenho monta os programas da placa: sem som por cima */ preso = 0; antes = performance.now(); try { await a.play(); } catch (e) { diz({ mudo: 1 }); } if (!n) diz({ pronto: 1 }); if (ids[n + 1]) setTimeout(() => prepara(ids[n + 1]).catch(() => 0), 4000); };
  const letra = (t) => { const p = o.planos.findLast((q) => t >= q.t0) || o.planos[0], u = t - p.t0, f = L.findLast((x) => t >= x.t && t < x.t + Math.max(1.2, (DUR[x.v] || 2.5) + .45)), k = f ? f.t + f.tx : ""; if (letra.k !== k) { letra.k = k; $("quem").textContent = f ? f.q : ""; $("txt").textContent = f ? f.tx : ""; } const ti = p.titulo; if (letra.p !== p) { letra.p = p; $("t1").textContent = ti ? ti[0] : ""; $("t2").textContent = ti && ti[1] || ""; } $("tit").style.opacity = ti ? seg(.25, .9, u) * (1 - seg(p.d - .7, p.d - .1, u)) : 0; };
  /** momento que é do jogador: a cena respira parada até ele segurar a tecla */
  const gatilho = () => { const g = GAT[ids[n]]; if (!g || passou) return null; const i = o.planos.findIndex((p) => (p.falas || []).some((f) => f[1] === g[0])); if (i < 0) return null; const p = o.planos[i], f = p.falas.find((q) => q[1] === g[0]); return { i, p, t: p.t0 + f[0] + (DUR[g[0]] || 2) + .5, txt: g[1] }; };
  const roda = (ag) => {
    requestAnimationFrame(roda); if (acabou || preso || !o) return; const dt = Math.min(.1, (ag - antes) / 1000); antes = ag; if (parado || document.hidden) { if (som && !som.paused) som.pause(); vis = 1; return; } const id = ids[n];
    if (vis) { vis = 0; if (!solta) som.play().catch(() => 0); }
    if (solta) { // esperando a mão
      solta += dt; som.volume = vol * Math.max(0, 1 - solta / 1.2); if (solta > 1.2 && !som.paused) som.pause(); const q = Math.floor(solta * 24); if (q === ult) return; ult = q; const { p, i } = gat0, d = p.d, t0 = o.planos.slice(i + 1).map((x) => x.t0), tt = o.total; p.d = 1e4; for (const x of o.planos.slice(i + 1)) x.t0 += 1e4; o.total += 1e4; quadro(id, T + solta); p.d = d; o.planos.slice(i + 1).forEach((x, j) => { x.t0 = t0[j]; }); o.total = tt; return;
    }
    // o som anda em degraus: o relógio corre sozinho e é puxado de volta quando se afasta
    T += dt; if (!som.paused && !som.ended && som.readyState > 2) { const a = som.currentTime, e = a - T; if (Math.abs(e) > .25) T = a; else T += e * .08; }
    const g = gatilho(); if (g && T >= g.t) { gat0 = g; solta = .001; diz({ gatilho: g.txt }); return; }
    if (T >= o.total) return void abreFilme().catch(erro); const q = Math.floor(T * 24); letra(T); if (q === ult) return; const pulou = ult >= 0 ? q - ult : 1; ult = q; quadro(id, q / 24);
    lento = Math.max(0, lento + (pulou > 1 ? 1 : -.34)); if (lento > 10 && nv < N.length - 1) { lento = 0; MOTOR.qualidade(N[++nv]); mede(); diz({ nivel: nv }); }
  }; let gat0 = null;
  const erro = (e) => { acabou = 1; if (som) som.pause(); diz({ erro: String(e && e.message || e) }); }; addEventListener("error", (e) => erro(e.message)); cv.addEventListener("webglcontextlost", () => erro("placa"));
  addEventListener("message", (e) => { const m = e.data; if (e.origin !== location.origin || !m || !m.cmd || !som) return;
    if (m.cmd === "vai" && solta) { const p = gat0.p; solta = 0; passou = 1; T = p.t0 + p.d - .05; som.currentTime = T; som.volume = vol; som.play().catch(() => 0); }
    if (m.cmd === "pula") { const g = gatilho(); if (g && !solta) { T = T < g.p.t0 ? g.p.t0 : Math.max(T, g.t); /* pular de novo adianta até a hora de segurar, em vez de voltar ao começo do plano */ som.currentTime = T; } else if (!solta) { const j = ids.findIndex((x, i) => i > n && GAT[x]); if (j > 0) { n = j - 1; abreFilme().catch(erro); } else { acabou = 1; som.pause(); diz({ fim: 1 }); } } }
    if (m.cmd === "para") parado = m.v ? 1 : 0; if (m.cmd === "vol") { vol = m.v; som.volume = vol; } if (m.cmd === "toca" && som.paused && !solta) { som.currentTime = T; som.play().catch(() => 0); }
    if (m.cmd === "vaiPara") { T = m.v; som.currentTime = T; } });
  window.JOGA = { get estado() { return { id: ids[n], T, nv, solta, som: som && som.currentTime, mudo: som && som.paused }; } };
  requestAnimationFrame(roda); try { await abreFilme(); } catch (e) { erro(e); }
})();
