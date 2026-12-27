// v30.28: celular de entrada (Samsung A05 e parecidos). O grosso está em noir/motor.js (desenho leve), noir/leve.js e noir/boneco.js; aqui, o que é do index:
//   1) som: o eco dos tiros feitos por código é calculado uma vez, não uma vez por tiro, e o que já tem gravação não é mais feito por código (só no celular);
//   2) botões e barras: o estilo só é escrito quando o número muda;
//   3) o texto da qualidade BAIXA conta o que ela faz hoje.
// Uso, na raiz: node tools/patches/v30.28-leve-a05.js index.html [versão-nova]   e depois: node tools/noir/monta.js
"use strict";
const fs = require("fs"), alvo = process.argv[2] || "index.html", V = process.argv[3] || "30.28";
let s = fs.readFileSync(alvo, "utf8");
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error("esperava 1, achei " + n + ": " + a.slice(0, 90)); s = s.replace(a, () => b); };
// a poda da v30.27 levou QZ_NOTE embora (ninguém usa a constante, mas o aviso de versão nova lê ela no texto da página): volta aqui
s = s.replace(/const QZ_VERSION='[^']+';(\nconst QZ_NOTE="[^"]*";)?/, () => `const QZ_VERSION='${V}';\nconst QZ_NOTE="Celular de entrada: o jogo ficou bem mais leve, principalmente no gráfico BAIXA.";`);

rep(`  function graph(o, wet, slap, irSec = 1.1) {`, `  const ECOS = {};
  /** eco dos sons feitos por código. No celular é calculado uma vez e serve para todos: refazer a cada som travava o começo da partida */
  const eco = (o, sec) => leve() ? ECOS[sec] || (ECOS[sec] = mkIR(o, sec, 3.2, 0.35)) : mkIR(o, sec, 3.2, 0.35);
  function graph(o, wet, slap, irSec = 1.1) {`);
rep(`cv_.buffer = mkIR(o, irSec, 3.2, 0.35);`, `cv_.buffer = eco(o, irSec);`);
rep(`      const add = (k, pr2, n2 = 1) => __async(null, null, function* () {
`, `      const add = (k, pr2, n2 = 1) => __async(null, null, function* () {
        if (leve() && BANCO[k]) return; // já tem gravação: ela entra no lugar logo abaixo
`);

rep(`    if (rel) rb.style.setProperty("--p", (1 - p.relT / p.relMax).toFixed(3));`, `    if (rel) {
      const v = (1 - p.relT / p.relMax).toFixed(2);
      if (L.relP !== v) rb.style.setProperty("--p", L.relP = v);
    }`);
rep(`      this.bar.style.setProperty("--k", k.toFixed(3));`, `      const kv = k.toFixed(2);
      if (this.barK !== kv) this.bar.style.setProperty("--k", this.barK = kv);`);
rep(`baixa: "O mais leve: sem parallax, sem reflexo, luz simples e poucas part\\xEDculas."`, `baixa: "O mais leve: menos detalhe na imagem, luz simples, sem reflexo e poucas part\\xEDculas. Para celular de entrada ou que esquenta."`);
fs.writeFileSync(alvo, s); console.log("ok", V);
