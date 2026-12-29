// v30.41: queda dos corpos com a Jolt, bichos, mato com vento, vultos e efeitos refeitos. O código mora em noir/ (tombo, fisica, natureza, efeitos);
// aqui só entram as tags e a versão.
// Uso, na raiz: node tools/patches/v30.41-vida.js index.html [versão-nova]   e depois: node tools/noir/monta.js
"use strict";
const fs = require("fs"), alvo = process.argv[2] || "index.html", V = process.argv[3] || "30.41";
let s = fs.readFileSync(alvo, "utf8");
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error("esperava 1, achei " + n + ": " + a.slice(0, 90)); s = s.replace(a, () => b); };
s = s.replace(/const QZ_VERSION='[^']+';\nconst QZ_NOTE="[^"]*";/, () => `const QZ_VERSION='${V}';\nconst QZ_NOTE="A quebrada ganhou vida: bichos, mato no vento, explosões e tiros novos, e corpos que caem de verdade.";`);
if (!s.includes(`QZ_VERSION='${V}'`)) throw new Error("não achei QZ_VERSION com QZ_NOTE");
rep('<script defer src="noir/offline.js', ["tombo", "fisica", "natureza", "efeitos"].map((f) => `<script defer src="noir/${f}.js?v=0"></script>`).join("") + '<script defer src="noir/offline.js');
fs.writeFileSync(alvo, s); console.log("ok: v" + V);
