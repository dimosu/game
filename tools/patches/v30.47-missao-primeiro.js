// v30.47: com missão aberta (ou alguém chamando no rádio) não dá para ADIANTAR. Começou a missão, a onda vem na hora e a missão segue durante a horda.
// Sem missão nenhuma, ADIANTAR vale em qualquer pausa, como na v30.44. Os botões e textos moram em noir/hud.js, toque.js, radio.js e motivos.js.
// Uso, na raiz: node tools/patches/v30.47-missao-primeiro.js index.html [versão-nova]   e depois: node tools/noir/monta.js
"use strict";
const fs = require("fs"), alvo = process.argv[2] || "index.html", V = process.argv[3] || "30.47";
let s = fs.readFileSync(alvo, "utf8");
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error("esperava 1, achei " + n + ": " + a.slice(0, 90)); s = s.replace(a, () => b); };
s = s.replace(/const QZ_VERSION='[^']+';\nconst QZ_NOTE="[^"]*";/, () => `const QZ_VERSION='${V}';\nconst QZ_NOTE="Começou a missão, a onda vem na hora. Sem missão aberta, dá para adiantar em qualquer rodada.";`);
if (!s.includes(`QZ_VERSION='${V}'`)) throw new Error("não achei QZ_VERSION com QZ_NOTE");

// ---------- a pausa ----------
rep(`/** começa a próxima onda. relogio = 1: foi o tempo que acabou, e aí a missão e quem chamou no rádio ainda seguram a horda. Quem aperta ADIANTAR passa sempre */`, `/** a horda está esperando uma missão ou a chegada até quem chamou no rádio: aí não existe ADIANTAR */
function pausaPresa() {
  return !!(S.buyPhase.active && (window.HIST && HIST.segura() || window.MOTIVO && MOTIVO.trava()));
}
/** começa a próxima onda. relogio = 1: foi o tempo que acabou. Com missão esperando ninguém passa; quem solta a horda é o começo dela (HIST.libera) */`);
rep(`  const so = relogio === 1, livre = window.HIST && HIST.libera, preso = window.HIST && HIST.segura() && !livre, chama = window.MOTIVO && MOTIVO.trava();
  if (so && (preso || chama)) return;
  if (chama && (livre || window.CINE && CINE.on || window.DESPEDIDA && DESPEDIDA.c)) return; // a peça foi entregue e já tem outra pessoa chamando, ou a cena ainda está passando
  if (!ONL.skipOk()) return;
  if (preso) HIST.adia();
  if (chama) MOTIVO.pula();`, `  const livre = window.HIST && HIST.libera;
  if (!livre && pausaPresa()) { if (relogio !== 1) HIST.avisa(); return; }
  if (!ONL.skipOk()) return;
  if (livre && window.MOTIVO && MOTIVO.trava()) MOTIVO.pula(); // a missão começou com alguém para chamar: chama agora, sem segurar a horda`);
for (const id of ["shGo", "bSkip"]) rep(`$("${id}").onclick = () => {\n  SFX.round();`, `$("${id}").onclick = () => {\n  if (!pausaPresa()) SFX.round();`);
rep(`$("shGo").innerHTML = \`ADIANTAR ONDA \\u25B6 \${mmss(left)}\`;`, `$("shGo").innerHTML = pausaPresa() ? "A HORDA ESPERA A MISSÃO" : \`ADIANTAR ONDA \\u25B6 \${mmss(left)}\`;`);

// ---------- capítulo 1 (HIST) ----------
rep(`  /** a pessoa adiantou com a missão aberta: daqui em diante essa parte não para mais o relógio */
  function adia() {
    h.adiou = parteDe();
    UI.toast("A MISSÃO CONTINUA ABERTA", "#ffd84a");
  }`, `  /** a missão começou: a onda vem na hora e daqui em diante essa parte não para mais o relógio (h.adiou vai pela rede) */
  function comecou() {
    if (conv() || !S.buyPhase.active || !segura()) return;
    h.adiou = parteDe();
    solta();
  }
  /** apertaram ADIANTAR com a horda esperando a missão: diz o que falta fazer */
  function avisa() {
    const v = window.MOTIVO && MOTIVO.vou;
    try { SFX.deny(); } catch (e) {}
    UI.toast(segura() ? "FAÇA A MISSÃO: " + PAPEL.t(h.mx ? (MIS.passo() || {}).obj || "" : OBJ[h.fase] || "") : v ? v.p.ir : "TEM ALGUÉM CHAMANDO", "#ffd84a");
  }`);
rep("chao, rodadaExtra, envia, D }", "chao, rodadaExtra, comecou, envia, D }");
rep("pk = pb + \":\" + left;", "pk = pb + \":\" + left + pausaPresa();");
rep("get libera() { return libera; }, adia, chefe,", "get libera() { return libera; }, avisa, chefe,");
rep(`      aviso("LEVE A ANTENA ATÉ O RÁDIO", "#ffd84a");
    } else if`, `      aviso("LEVE A ANTENA ATÉ O RÁDIO", "#ffd84a");
      comecou();
    } else if`);
// entregou com a horda já solta: a pausa em que isso acontecer é uma pausa comum
rep(`    const R = h.L.radio;
    for (let i = 0; i < 14; i++)`, `    const R = h.L.radio, presa = segura();
    for (let i = 0; i < 14; i++)`);
rep(`    setTimeout(() => { if (camp() && S.buyPhase.active) solta(); }, 900);`, `    if (presa) setTimeout(() => { if (camp() && S.buyPhase.active) solta(); }, 900);`);

// ---------- capítulos 2 a 7 (MIS) ----------
rep(`x.at = 0; x.k = ato * 100 + 99;`, `const presa = HIST.h.adiou !== ato; x.at = 0; x.k = ato * 100 + 99;`);
rep(`    if (S.buyPhase.active) setTimeout(() => { if (HIST.camp() && x && !x.at`, `    if (S.buyPhase.active && presa) setTimeout(() => { if (HIST.camp() && x && !x.at`);
rep(`  const cena = (fim) => HQ.fim(M().id, fim);`, `  /** primeira ação da missão. Na onda 14 a horda da parte é a RODADA EXTRA, senão a parte final (onda 15) passaria por cima dela */
  function comecou(s) {
    if (!S.buyPhase.active || !HIST.segura() || x.k % 100) return;
    const ato = x.k / 100 | 0;
    if (ato !== S.round) return;
    if (ato < 14) H().comecou();
    else if (s.t === "leva" && !x.foi) { x.foi = x.cor = 1; H().rodadaExtra(s.obj, 1.1); if (H().anf()) H().envia(0, 1); }
  }
  const cena = (fim) => HQ.fim(M().id, fim);`);
rep(`  function pausa() {
    const s = passo();
    if (s) {`, `  function pausa() {
    const s = passo();
    x.cor = 0;
    if (s && S.round === 14) HIST.h.adiou = 0; // parte antiga ainda aberta: a da onda 14 vem depois dela, então a horda volta a esperar
    if (s) {`);
rep(`      meio(s, n);
      if (n >= s.pts.length) proximo();`, `      meio(s, n);
      if (x.pts.some((v) => v > 0.12)) comecou(s);
      if (n >= s.pts.length) proximo();`);
rep(`      meio(s, n);
      if (n >= x.its.length) proximo();
    } else if (s.t === "trilha"`, `      meio(s, n);
      if (x.its.some((o) => o.ok || o.c >= 0)) comecou(s);
      if (n >= x.its.length) proximo();
    } else if (s.t === "trilha"`);
rep(`lembrou: 0, cm: 0, prep:`, `lembrou: 0, cm: 0, foi: 0, cor: 0, prep:`);
rep(`: 0, HIST.h.adiou || 0];`, `: 0, HIST.h.adiou || 0, x.cor ? 1 : 0];`);
rep(`if (p && x.at && (p.t === "defesa" || p.t === "zona") && S.buyPhase.active) {`, `if (p && x.at && (p.t === "defesa" || p.t === "zona" || s[14]) && S.buyPhase.active) {`);
fs.writeFileSync(alvo, s); console.log("ok: v" + V);
