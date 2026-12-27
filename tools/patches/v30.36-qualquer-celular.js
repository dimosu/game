// v30.36: o jogo rodando em qualquer celular. O grosso está em noir/motor.js (desenho leve também para placa sem ponto flutuante, programas montados só quando usados),
// noir/leve.js (níveis 2 a 5 no desenho leve) e noir/boneco.js (folha grande só quando precisa); aqui, o que é do index:
//   1) celular de topo: Mali-G68 (Galaxy A54 e parecidos) é placa média e não começa mais no nível mais pesado;
//   2) o texto da qualidade MÉDIA conta o que ela faz hoje.
// Uso, na raiz: node tools/patches/v30.36-qualquer-celular.js index.html [versão-nova]   e depois: node tools/noir/monta.js
"use strict";
const fs = require("fs"), alvo = process.argv[2] || "index.html", V = process.argv[3] || "30.36";
let s = fs.readFileSync(alvo, "utf8");
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error("esperava 1, achei " + n + ": " + a.slice(0, 90)); s = s.replace(a, () => b); };
s = s.replace(/const QZ_VERSION='[^']+';\nconst QZ_NOTE="[^"]*";/, () => `const QZ_VERSION='${V}';\nconst QZ_NOTE="iPhone e Android: o jogo ficou bem mais leve, e abre em celular antigo que antes não mostrava a partida.";`);
if (!s.includes(`QZ_VERSION='${V}'`)) throw new Error("não achei QZ_VERSION com QZ_NOTE");
rep("Mali-G(7\\d|6[1-9]|7\\d\\d)|Immortalis", "Mali-G(7[1-9]\\d|6[1-9]\\d|7[7-9])\\b|Immortalis");
rep("media: \"30 fps est\\xE1veis, menos part\\xEDculas, fundo sem parallax e luz simples; o reflexo do ch\\xE3o fica. Bom para a maioria dos celulares.\"", "media: \"O equil\\xEDbrio: no celular, a mesma cena sem sombras e sem reflexo, bem leve e em 60 quadros; no computador, luz e reflexo mais simples.\"");
fs.writeFileSync(alvo, s); console.log("ok", V);
