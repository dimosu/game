// v29.42: auditoria geral + otimização para celular Android e PC.
//  1. Reflexo do chão molhado: a cópia da tela sai do meio do quadro e vai para o começo do próximo (copia o quadro
//     anterior, que o navegador já terminou de pintar). Ler a tela no meio do desenho obrigava o navegador a pintar tudo
//     o que estava na fila ali mesmo; era metade do tempo do quadro na qualidade média.
//  2. Ritmo de quadros pela tela: em tela de 90/120/144 Hz o jogo roda num múltiplo exato da taxa da tela (sem
//     tranco de quadro longo e curto alternando). PC com tela rápida e folga ganha até 72-90 quadros.
//  3. Perfil do aparelho: o modo Auto escolhe a qualidade inicial por memória, núcleos, placa de vídeo e tela
//     (Android fraco começa na baixa, Android forte e PC começam na alta). AJUSTES mostra o perfil detectado.
//  4. Fonte de pixel do canvas com acentos (Á É Í Ó Ú Â Ê Ô Ã Õ Ç), setas < > e pontuação que faltava:
//     antes cada letra acentuada virava um buraco. Textos do jogo corrigidos com acento.
//  5. Faixa vazia de notificação que aparecia no topo da tela (#ntPop) some de vez.
//  6. Textos do menu sem acento corrigidos (NÍVEL, BOTÕES, CRÉDITOS, horário, SIMULAÇÃO).
// Uso: node tools/patches/v29.42-otimizacao.js [index.html]
const fs = require('fs'), path = require('path');
const F = process.argv[2] || 'index.html';
let s = fs.readFileSync(F, 'utf8');
let bad = 0;
function rep(a, b, n = 1) {
  const parts = s.split(a);
  if (parts.length - 1 !== n) { console.error('FALHOU (' + (parts.length - 1) + ' de ' + n + '): ' + a.slice(0, 90)); bad++; return; }
  s = parts.join(b);
}

// ---------- 1. reflexo sem ler a tela no meio do quadro ----------
rep(`      // v29: copiar a tela é o passo caro; o reflexo ondulado aguenta 1-2 quadros de atraso sem ninguém notar
      if (++C.rfN >= [1, 1, 2][QUAL.tier] || S.mode !== "play") {
        C.rfN = 0;
        const rx = C.rf[1];
        rx.setTransform(1, 0, 0, -1, 0, H);
        rx.drawImage(g2.canvas, 0, G0 - 3 - SH, VW, SH, 0, 0, VW, H);
        rx.setTransform(1, 0, 0, 1, 0, 0);
      }
      for (let r = 0; r < H; r += stp) {
        g2.globalAlpha = k * (1 - r / H * 0.8);
        g2.drawImage(C.rf[0], 0, r, VW, stp, Math.round(Math.sin(S.t * 2.6 + r * 0.9) * (1 + r * 0.06)), G0 + 2 + r, VW, stp);
      }
      g2.globalAlpha = 1;`,
`      // v29.42: a cópia da tela é feita no começo do próximo quadro (grab), do quadro que já foi pintado.
      // Aqui só desenha as faixas, deslocadas pelo quanto a câmera andou desde a cópia.
      C.rfWant = 1;
      C.rfH = H;
      C.rfSH = SH;
      if (C.rfOk) {
        const dx = (C.rfCam || 0) - camX;
        for (let r = 0; r < H; r += stp) {
          g2.globalAlpha = k * (1 - r / H * 0.8);
          g2.drawImage(C.rf[0], 0, r, VW, stp, dx + Math.round(Math.sin(S.t * 2.6 + r * 0.9) * (1 + r * 0.06)), G0 + 2 + r, VW, stp);
        }
        g2.globalAlpha = 1;
      }`);
// grab: roda antes de qualquer desenho do quadro; a tela ainda tem o quadro anterior inteiro
rep(`  return { st, SKY, cloudSpr, tile, reset, update, sky, ground, post, wet, round, set:`,
`  function grab(g2, camPrev) {
    if (!C.rfWant || !C.rf || !QFX.reflex()) {
      C.rfOk = 0;
      return;
    }
    C.rfWant = 0;
    if (++C.rfN < [1, 1, 2][QUAL.tier] && C.rfOk) return;
    C.rfN = 0;
    const rx = C.rf[1], H = C.rfH, SH = C.rfSH;
    rx.setTransform(1, 0, 0, -1, 0, H);
    rx.drawImage(g2.canvas, 0, G0 - 3 - SH, VW, SH, 0, 0, VW, H);
    rx.setTransform(1, 0, 0, 1, 0, 0);
    C.rfCam = camPrev;
    C.rfOk = 1;
  }
  return { st, SKY, cloudSpr, tile, reset, update, sky, ground, grab, post, wet, round, set:`);
rep(`  S.camX = camX;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = "#000";
  g.fillRect(0, 0, VW, VH);`,
`  try { FXV.grab(g, S.camX); } catch (e) {}
  S.camX = camX;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = "#000";
  g.fillRect(0, 0, VW, VH);`);

// ---------- 2. ritmo de quadros pela taxa da tela ----------
rep(`let last = 0, nextT = 0;
function loop(ts) {
  if (ts < nextT - 2) {
    requestAnimationFrame(loop);
    return;
  }
  nextT = Math.max(nextT + 1e3 / ((QUAL.fps30 || QUAL.tier === 1) && S.mode === "play" ? 30 : 60), ts);`,
`let last = 0, nextT = 0;
// v29.42: VSY.iv = intervalo entre duas atualizações da tela (16,7 ms a 60 Hz, 8,3 a 120 Hz, 6,9 a 144 Hz).
// O jogo roda a cada k atualizações, com k inteiro: em tela de 144 Hz são 72 quadros certinhos, em vez de
// alternar quadro de 14 e de 21 ms (tranco). Quem joga a 30 (qualidade média, celular) fica em 30 exatos.
const VSY = { iv: 16.7, prev: 0, k: 1 };
function vsyncK(target) {
  const r = target / VSY.iv;
  return Math.max(1, Math.floor(r + 0.25));
}
function loop(ts) {
  const d = ts - VSY.prev;
  VSY.prev = ts;
  if (d > 3 && d < 40) VSY.iv = d < VSY.iv ? lerp(VSY.iv, d, 0.25) : lerp(VSY.iv, d, 0.01);
  const want = 1e3 / ((QUAL.fps30 || QUAL.tier === 1) && S.mode === "play" ? 30 : FPSCAP.max());
  VSY.k = vsyncK(want);
  // no celular só vale o múltiplo da tela quando ele dá o alvo certinho (60 Hz, 120 Hz; 30 em 90 Hz).
  // Em tela de 90 Hz pedindo 60 fica o jeito antigo: rodar 90 esquentaria o aparelho e 45 seria perda.
  const exact = Math.abs(VSY.k * VSY.iv - want) < want * 0.1;
  if (DEVP.kind === "pc" || exact) {
    if (ts - last < (VSY.k - 0.5) * VSY.iv) {
      requestAnimationFrame(loop);
      return;
    }
    nextT = ts;
  } else {
    if (ts < nextT - 2) {
      requestAnimationFrame(loop);
      return;
    }
    nextT = Math.max(nextT + want, ts);
  }`);
// limite de quadros: 60 no celular; no PC acompanha a tela (até 90) quando a qualidade é alta e sobra tempo
rep(`const FPSW = { ema: 60, low: 0, high: 0, vlow: 0, work: 10 };`,
`const FPSW = { ema: 60, low: 0, high: 0, vlow: 0, work: 10 };
// v29.42: teto de quadros. Celular: 60 (bateria e calor). PC: até 90 se a tela for mais rápida que 60 Hz,
// a qualidade estiver na alta e o quadro custar menos de 6 ms; senão 60.
const FPSCAP = {
  max() {
    if (TOUCH_DEV || DEVP.kind !== "pc") return 60;
    return QUAL.tier === 0 && FPSW.work < 6 && VSY.iv < 15 ? 90 : 60;
  }
};`);
// o vigia de quadros desce a qualidade abaixo de 45; com teto 90 a conta continua em quadros por segundo reais
rep(`  } else if (FPSW.ema > 58) {`, `  } else if (FPSW.ema > 57) {`);

// ---------- 3. perfil do aparelho ----------
rep(`function autoStartTier() {
  const n2 = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 4, and = /Android/i.test(navigator.userAgent);
  return n2 <= 4 || mem <= 4 || and ? 1 : 0;
}`,
`// v29.42: perfil do aparelho. Junta memória, núcleos, placa de vídeo (nome do WebGL) e versão do Chrome.
// fraco: Android com 3 GB ou menos, 4 núcleos ou menos, GPU de entrada (Mali-4xx/T7xx/G31/G51/G52/G57, Adreno 3xx-5xx/6[01]x,
//        PowerVR, Unisoc/Spreadtrum) ou Chrome antigo (< 100). Começa na BAIXA.
// medio: o resto dos Android e os iPhone. Começa na MÉDIA (30 quadros, sobe sozinho se sobrar).
// forte: Android com 8 GB+, 8 núcleos e GPU de topo (Adreno 7xx, Mali-G7xx/G6[1-9]x/G7, Immortalis, Xclipse). Começa na ALTA.
// pc:    computador (sem toque). Começa na ALTA; com GPU integrada antiga (Intel HD 2xxx-5xxx) começa na MÉDIA.
const DEVP = (() => {
  const ua = navigator.userAgent || "", and = /Android/i.test(ua), ios = /iPhone|iPad|iPod/.test(ua) || navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  const mem = navigator.deviceMemory || 0, cores = navigator.hardwareConcurrency || 0, cv2 = +((ua.match(/Chrome\\/(\\d+)/) || [])[1] || 0);
  let gpu = "";
  try {
    const c = document.createElement("canvas"), gl = c.getContext("webgl", { powerPreference: "low-power" }) || c.getContext("experimental-webgl");
    if (gl) {
      const e = gl.getExtension("WEBGL_debug_renderer_info");
      gpu = String(e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER) || "");
      const lose = gl.getExtension("WEBGL_lose_context");
      lose && lose.loseContext();
    }
  } catch (e) {}
  const lowGpu = /Mali-(4\\d\\d|T[67]\\d\\d|G31|G51|G52|G57)|Adreno \\(TM\\) ([3-5]\\d\\d|6[01]\\d)|PowerVR|Spreadtrum|Unisoc|IMG/i.test(gpu);
  const topGpu = /Adreno \\(TM\\) (7\\d\\d|8\\d\\d)|Mali-G(7\\d|6[1-9]|7\\d\\d)|Immortalis|Xclipse|Apple GPU/i.test(gpu);
  const oldPcGpu = /Intel.*HD Graphics ?([2-5]\\d{3}|Family)?$|Intel\\(R\\) HD Graphics( [2-5]\\d{3})?\\b|GMA|SwiftShader|llvmpipe|Microsoft Basic Render/i.test(gpu);
  const touch = "ontouchstart" in window || (navigator.maxTouchPoints | 0) > 0 || matchMedia("(pointer:coarse)").matches;
  let kind;
  if (!touch && !and && !ios) kind = "pc";
  else if (ios) kind = "medio";
  else if (mem && mem <= 3 || cores && cores <= 4 || lowGpu || cv2 && cv2 < 100) kind = "fraco";
  else if (mem >= 8 && cores >= 8 && topGpu) kind = "forte";
  else kind = "medio";
  const tier = kind === "fraco" ? 2 : kind === "medio" ? 1 : kind === "pc" ? oldPcGpu ? 1 : 0 : 0;
  const label = { fraco: "celular de entrada", medio: "celular intermediário", forte: "celular top", pc: oldPcGpu ? "computador (vídeo integrado antigo)" : "computador" }[kind];
  return { kind, tier, gpu: gpu.slice(0, 80), mem, cores, chrome: cv2, label };
})();
function autoStartTier() {
  return DEVP.tier;
}`);
// AJUSTES: mostra o perfil detectado embaixo do botão de qualidade
rep(`  $("qualNote").textContent = QUAL_NOTES[m];
}`,
`  $("qualNote").textContent = QUAL_NOTES[m] + (m === "auto" ? " Aparelho detectado: " + DEVP.label + "." : "");
}`);

rep(`const QUAL_NOTES = { auto: "Ajusta sozinho: come\\xE7a no m\\xE9dio em celulares modestos, baixa r\\xE1pido se pesar e, no limite, trava em 30 fps est\\xE1veis.",`,
`const QUAL_NOTES = { auto: "Ajusta sozinho pelo aparelho: celular de entrada come\\xE7a na baixa, intermedi\\xE1rio na m\\xE9dia, top e computador na alta. Se pesar, baixa; se sobrar, sobe.",`);

// ---------- 4. fonte de pixel com acento e símbolos ----------
// Ã e Ú tinham desenho espremido em 7 linhas (o til quase some); passam a usar a marca acima como as outras
rep(`  "\\xC3": [13, 22, 14, 17, 31, 17, 17],
  "\\xDA": [2, 4, 17, 17, 17, 17, 14],
`, ``);
rep(`  "&": [12, 18, 20, 8, 21, 18, 13]
};`,
`  "&": [12, 18, 20, 8, 21, 18, 13],
  // v29.42: símbolos que faltavam (antes viravam espaço: "MIRANTE ->" saía "MIRANTE -")
  "<": [2, 4, 8, 16, 8, 4, 2],
  ">": [8, 4, 2, 1, 2, 4, 8],
  ",": [0, 0, 0, 0, 12, 4, 8],
  "(": [2, 4, 8, 8, 8, 4, 2],
  ")": [8, 4, 2, 2, 2, 4, 8],
  "%": [24, 25, 2, 4, 8, 19, 3],
  "#": [10, 10, 31, 10, 31, 10, 10],
  "=": [0, 0, 31, 0, 31, 0, 0],
  "*": [0, 21, 14, 31, 14, 21, 0],
  '"': [10, 10, 0, 0, 0, 0, 0],
  "\\u00b7": [0, 0, 0, 12, 12, 0, 0],
  "\\u00d7": [0, 17, 10, 4, 10, 17, 0]
};
// v29.42: letra acentuada = letra base + marca de 2 linhas acima (ou cedilha embaixo), na mesma largura de 6 px.
// Assim textW (6 px por letra) continua certo e nada muda de lugar.
const FONT_MARK = { "\\u0301": [2, 4], "\\u0300": [8, 4], "\\u0302": [4, 10], "\\u0303": [13, 22], "\\u0308": [0, 10], "\\u0327": [4, 8] };
function FONT_ACC(ch) {
  if (FONT_ACC.c[ch] !== undefined) return FONT_ACC.c[ch];
  let r = null;
  try {
    const n = ch.normalize("NFD");
    if (n.length === 2 && FONT[n[0]] && FONT_MARK[n[1]]) r = [n[0], FONT_MARK[n[1]], n[1] === "\\u0327"];
  } catch (e) {}
  return FONT_ACC.c[ch] = r;
}
FONT_ACC.c = {};`);
rep(`    for (const ch of s) {
      const g2 = FONT[ch] || FONT[" "];
      for (let r = 0; r < 7; r++) for (let b = 0; b < 5; b++) if (g2[r] & 16 >> b) ctx.fillRect(cx2 + b * sc, Y + oy + r * sc, sc, sc);
      cx2 += 6 * sc;
    }`,
`    for (const ch of s) {
      let g2 = FONT[ch];
      if (!g2) {
        const a = FONT_ACC(ch);
        if (a) {
          g2 = FONT[a[0]];
          // marca: acima da letra (linhas -2 e -1) ou cedilha embaixo (linhas 7 e 8)
          const y0 = a[2] ? 7 : -2;
          for (let r = 0; r < 2; r++) for (let b = 0; b < 5; b++) if (a[1][r] & 16 >> b) ctx.fillRect(cx2 + b * sc, Y + oy + (y0 + r) * sc, sc, sc);
        } else g2 = FONT[" "];
      }
      for (let r = 0; r < 7; r++) for (let b = 0; b < 5; b++) if (g2[r] & 16 >> b) ctx.fillRect(cx2 + b * sc, Y + oy + r * sc, sc, sc);
      cx2 += 6 * sc;
    }`);
// sprite de texto ganha 2 px em cima para o acento caber (o desenho desce 2 px e o drawTxt sobe 2 px)
rep(`  return cached("t|" + t + "|" + col + "|" + (ol || ""), textW(t) + 4, 11, (x) => T(x, t, 2, 2, col, 1, ol));
}
function drawTxt(c, t, x, y, col, ol) {
  c.drawImage(txtSpr(t, col, ol), Math.round(x) - 2, Math.round(y) - 2);
}`,
`  const ac = /[^\\x00-\\x7f]/.test(t) ? 3 : 0;
  return cached("t|" + t + "|" + col + "|" + (ol || ""), textW(t) + 4, 11 + ac * 2, (x) => T(x, t, 2, 2 + ac, col, 1, ol));
}
function drawTxt(c, t, x, y, col, ol) {
  const sp = txtSpr(t, col, ol);
  c.drawImage(sp, Math.round(x) - 2, Math.round(y) - 2 - (sp.height > 11 ? 3 : 0));
}`);
// textos do canvas com acento certo (agora a fonte desenha)
rep(`drawTxt(c, "CRITICO", d.x - textW("CRITICO") / 2,`, `drawTxt(c, "CRÍTICO", d.x - textW("CRÍTICO") / 2,`);
rep(`drawTxt(g, "SEGURE ACAO", a.x - textW("SEGURE ACAO") / 2,`, `drawTxt(g, "SEGURE AÇÃO", a.x - textW("SEGURE AÇÃO") / 2,`);
rep(`z.cap ? "CAPITAO CAVEIRA" : null`, `z.cap ? "CAPITÃO CAVEIRA" : null`);
rep(`T(x, ["MISSOES", "MAPA", "STATUS"][pg], W / 2 - textW(["MISSOES", "MAPA", "STATUS"][pg]) / 2,`, `T(x, ["MISSÕES", "MAPA", "STATUS"][pg], W / 2 - textW(["MISSÕES", "MAPA", "STATUS"][pg]) / 2,`);
rep(`T(x, "MISSAO PRINCIPAL", 6, 20, ON);`, `T(x, "MISSÃO PRINCIPAL", 6, 20, ON);`);
rep(`T(x, "MISSOES SECUNDARIAS", 6, 84, ON);`, `T(x, "MISSÕES SECUNDÁRIAS", 6, 84, ON);`);
rep(`["PORTAS", st.doors], ["MISSOES", S.mDone]`, `["PORTAS", st.doors], ["MISSÕES", S.mDone]`);
rep(`["NA CABECA", st.head]`, `["NA CABEÇA", st.head]`);
rep(`T(x, "VOCE", 8, 18, "#fff");`, `T(x, "VOCÊ", 8, 18, "#fff");`);
rep(`{ t: "SOBREVIVA ATE O ROUND 5", goal: 5, sub: "LIBERA A PROXIMA QUEBRADA" }`, `{ t: "SOBREVIVA ATÉ O ROUND 5", goal: 5, sub: "LIBERA A PRÓXIMA QUEBRADA" }`);
rep(`T(c, "LOTERICA DA SORTE",`, `T(c, "LOTÉRICA DA SORTE",`);
rep(`T(c, "BAILE DO MARCAO",`, `T(c, "BAILE DO MARCÃO",`);
rep(`T(c, "CAMPEOES 98",`, `T(c, "CAMPEÕES 98",`);
rep(`T(c, "PAREDAO DA LAJE",`, `T(c, "PAREDÃO DA LAJE",`);
rep(`T(c, "ESTACAO DO TREM",`, `T(c, "ESTAÇÃO DO TREM",`);
rep(`T(c, "RECEPCAO", X + 70, 300, "#fff");`, `T(c, "RECEPÇÃO", X + 70, 300, "#fff");`);
rep(`totem(c, X + 330, WB, ["LAVA RAPIDO", "JUNINHO", "DESDE 98"]);`, `totem(c, X + 330, WB, ["LAVA RÁPIDO", "JUNINHO", "DESDE 98"]);`);
rep(`placa(c, X + 400, 232, 60, ["SAIDA", "DESCIDA ->"]);`, `placa(c, X + 400, 232, 60, ["SAÍDA", "DESCIDA ->"]);`);
rep(`look: "door", sign: "SAIDA" }`, `look: "door", sign: "SAÍDA" }`, 2);
rep(`fx: "CADENCIA +30%" }`, `fx: "CADÊNCIA +30%" }`);
rep(`fx: "MUNICAO +25%" }`, `fx: "MUNIÇÃO +25%" }`);
rep(`"FE EM DEUS", "CRIA DA LAJE", "SO VITORIA"]`, `"FÉ EM DEUS", "CRIA DA LAJE", "SÓ VITÓRIA"]`);

// ---------- 5. faixa vazia de notificação no topo ----------
rep(`#ntPop.in{transform:translate(-50%,0)}`, `#ntPop.in{transform:translate(-50%,0)}#ntPop:empty,#ntPop:not(.in){visibility:hidden}#ntPop.in{visibility:visible}`);

// em tela baixa (celular pequeno deitado) o nome de botão apagado (granada/seringa com 0) encavalava nos vizinhos
rep(`#ntPop.in{transform:translate(-50%,0)}`, `#ntPop.in{transform:translate(-50%,0)}@media (max-height:380px){#touch .tbtn.none .lb{opacity:0}}`);

// ---------- 6. textos do menu ----------
rep(`<span class="lvl yo">NIVEL <i id="tLvl">`, `<span class="lvl yo">NÍVEL <i id="tLvl">`);
rep(`<span class="lvl yo">NIVEL <i id="pfLvl">`, `<span class="lvl yo">NÍVEL <i id="pfLvl">`);
rep(`<span class="lvl yo">NIVEL <i id="ovLvl">`, `<span class="lvl yo">NÍVEL <i id="ovLvl">`);
rep(`<button data-p="0" class="on">BOTOES</button>`, `<button data-p="0" class="on">BOTÕES</button>`);
rep(`<b class="yo">CREDITOS</b>`, `<b class="yo">CRÉDITOS</b>`);
rep(`<h3 class="yo">SIMULACAO</h3>`, `<h3 class="yo">SIMULAÇÃO</h3>`);
rep(`<div class="rlHead">horario da partida</div>`, `<div class="rlHead">horário da partida</div>`);

// ---------- versão ----------
s = s.replace(/QZ_VERSION\s*=\s*'[^']*'/, "QZ_VERSION='29.42'");
s = s.replace(/QZ_NOTE='[^']*'/, "QZ_NOTE='Jogo mais leve no celular e mais liso no PC: qualidade escolhida pelo aparelho, acentos nas placas e correções'");
if (bad) { console.error(bad + ' trechos não encontrados; nada gravado'); process.exit(1); }
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[^"]*"/, 'const CACHE = "qz-v29.42"'));
console.log('v29.42 aplicada em ' + F);
