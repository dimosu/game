// v30.44: ADIANTAR ONDA em qualquer pausa da partida, também quando há missão aberta ou alguém chamando no rádio.
// Quem adianta deixa a missão aberta: ela continua valendo durante a horda. O relógio da pausa, que ficava parado por causa dela, volta a andar.
// O botão do PC (#nhPula) e os textos moram em noir/hud.js, noir/toque.js e noir/motivos.js.
// Uso, na raiz: node tools/patches/v30.44-adiantar.js index.html [versão-nova]   e depois: node tools/noir/monta.js
"use strict";
const fs = require("fs"), alvo = process.argv[2] || "index.html", V = process.argv[3] || "30.44";
let s = fs.readFileSync(alvo, "utf8");
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error("esperava 1, achei " + n + ": " + a.slice(0, 90)); s = s.replace(a, () => b); };
s = s.replace(/const QZ_VERSION='[^']+';\nconst QZ_NOTE="[^"]*";/, () => `const QZ_VERSION='${V}';\nconst QZ_NOTE="Agora dá para adiantar a onda em qualquer rodada, com botão na tela do PC e do celular.";`);
if (!s.includes(`QZ_VERSION='${V}'`)) throw new Error("não achei QZ_VERSION com QZ_NOTE");

// ---------- a pausa ----------
rep("if (S.buyPhase.t >= S.buyPhase.duration) skipPause();", "if (S.buyPhase.t >= S.buyPhase.duration) skipPause(1);");
rep(`function skipPause() {
  if (!S.buyPhase.active || S.wait) return;
  if (window.HIST && HIST.segura() && !HIST.libera) { HIST.avisa(); return; }
  if (window.MOTIVO && MOTIVO.trava()) { const v = MOTIVO.vou; if (v) { try { SFX.deny(); } catch (e) {} UI.toast(v.p.ir, "#ffd84a"); } return; } // alguém chamou: a horda espera a pessoa chegar
  if (!ONL.skipOk()) return;`, `/** começa a próxima onda. relogio = 1: foi o tempo que acabou, e aí a missão e quem chamou no rádio ainda seguram a horda. Quem aperta ADIANTAR passa sempre */
function skipPause(relogio) {
  if (!S.buyPhase.active || S.wait) return;
  const so = relogio === 1, livre = window.HIST && HIST.libera, preso = window.HIST && HIST.segura() && !livre, chama = window.MOTIVO && MOTIVO.trava();
  if (so && (preso || chama)) return;
  if (chama && (livre || window.CINE && CINE.on || window.DESPEDIDA && DESPEDIDA.c)) return; // a peça foi entregue e já tem outra pessoa chamando, ou a cena ainda está passando
  if (!ONL.skipOk()) return;
  if (preso) HIST.adia();
  if (chama) MOTIVO.pula();`);

// ---------- capítulo 1 (HIST): a missão adiada fica aberta ----------
rep(`const segura = () => camp() && (h.mx ?`, `const segura = () => camp() && h.adiou !== parteDe() && (h.mx ?`);
rep(`  let libera = 0;
  function avisa() {
    try { SFX.deny(); } catch (e) {}
    UI.toast(PAPEL.t(h.mx ? (MIS.passo() || {}).obj || "" : OBJ[h.fase] || ""), "#ffd84a");
  }`, `  /** número da parte aberta: pegar e entregar a mesma peça contam como uma só */
  function parteDe() { return h.mx ? h.mx.k / 100 | 0 : { antena: 1, entregaA: 1, chave: 2, gerador: 2, bateria: 3, entregaB: 3, placa: 4, instalar: 4 }[h.fase] || 0; }
  /** a pessoa adiantou com a missão aberta: daqui em diante essa parte não para mais o relógio */
  function adia() {
    h.adiou = parteDe();
    UI.toast("A MISSÃO CONTINUA ABERTA", "#ffd84a");
  }
  let libera = 0;`);
rep("get libera() { return libera; }, avisa, chefe,", "get libera() { return libera; }, adia, chefe,");
// a peça da onda 7 que ficou para trás não impede a chave do gerador na 14
rep(`if (S.round >= 14 && !h.got.chave && h.fase === "ondas") {`, `if (S.round >= 14 && !h.got.chave && ["ondas", "antena", "entregaA"].includes(h.fase)) {
      h.itens = [];`);
// na 15 começa a perseguição do técnico: peça antiga no chão mudaria a fase e travaria o capítulo
rep(`if (n === 15 && !h.got.placa) { h.fase = "tecnico";`, `if (n === 15 && !h.got.placa) { h.itens = []; h.fase = "tecnico";`);
rep(`Math.round(h.inst * 10) / 10, h.fim];`, `Math.round(h.inst * 10) / 10, h.fim, h.adiou || 0];`);
rep(`h.inst = +s[5] || 0; h.fim = s[6] | 0;`, `h.inst = +s[5] || 0; h.fim = s[6] | 0; h.adiou = s[7] | 0;`);

// ---------- capítulos 2 a 7 (MIS) ----------
rep(`    if (S.buyPhase.active) setTimeout(() => { if (HIST.camp() && x && !x.at`, `    if (S.buyPhase.active && x.d.atos[S.round] && S.round < 15 && ato < S.round) return abre(S.round, 0); // a parte da onda 7 foi adiada e só acabou agora: a da onda 14 ainda vem
    if (S.buyPhase.active) setTimeout(() => { if (HIST.camp() && x && !x.at`);
rep(`HIST.h.fim, x.d.mare ? Math.floor(x.mt / 4) * 4 : 0];`, `HIST.h.fim, x.d.mare ? Math.floor(x.mt / 4) * 4 : 0, HIST.h.adiou || 0];`);
rep(`    h.fim = n(s[11]);`, `    h.fim = n(s[11]); h.adiou = n(s[13]);`);

// ---------- online: o voto do convidado contava também como voto do anfitrião, e ele sozinho começava a onda dos dois ----------
rep(`st.votes[who] = 1; voteToast(); skipPause(); return;`, `st.votes[who] = 1; if (st.votes[0]) skipPause(); else voteToast(); return;`);
rep(`got = 1 + (S.bots || []).filter((b) => !b.gone && st.votes[b.slot]).length;
    if (st.votes[0]) UI.toast(`, `got = (st.votes[0] ? 1 : 0) + (S.bots || []).filter((b) => !b.gone && st.votes[b.slot]).length;
    UI.toast(`);
fs.writeFileSync(alvo, s); console.log("ok: v" + V);
