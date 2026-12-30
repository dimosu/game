// Põe a biblioteca Jolt Physics (jolt-physics do npm, MIT) em noir/jolt/, com menos memória reservada.
// uso: node tools/noir/jolt.js <pasta do pacote npm jolt-physics já extraído>
// O pacote reserva 128 MB fixos. O jogo usa menos de 20 MB: aqui a reserva desce para 32 MB (só os dois números do cabeçalho do .wasm mudam),
// porque memória é o limite do iPhone. O nome .mjs faz o arquivo entrar sozinho na lista do offline.
"use strict";
const fs = require("fs"), path = require("path"), de = process.argv[2], para = path.join(__dirname, "../../noir/jolt"), PAG = 512; // 512 páginas de 64 KB
if (!de) throw new Error("diga a pasta do pacote jolt-physics");
const b = fs.readFileSync(path.join(de, "dist/jolt-physics.wasm.wasm")), leb = (o) => { let r = 0, s = 0, x; do { x = b[o.p++]; r += (x & 127) * 2 ** s; s += 7; } while (x & 128); return r; };
let o = { p: 8 }, ok = 0; while (o.p < b.length) { const id = b[o.p++], t = leb(o), a = o.p; if (id === 5) { if (b.subarray(a, a + t).toString("hex") !== "010180108010") throw new Error("a memória do .wasm mudou de formato: conferir à mão"); for (const i of [2, 4]) { b[a + i] = PAG & 127 | 128; b[a + i + 1] = PAG >> 7; } ok = 1; } o.p = a + t; }
if (!ok) throw new Error("não achei a memória no .wasm");
fs.mkdirSync(para, { recursive: true }); fs.writeFileSync(path.join(para, "jolt.wasm"), b);
fs.copyFileSync(path.join(de, "dist/jolt-physics.wasm.js"), path.join(para, "jolt.mjs")); fs.copyFileSync(path.join(de, "LICENSE"), path.join(para, "LICENSE.txt"));
console.log("jolt", JSON.parse(fs.readFileSync(path.join(de, "package.json"))).version, "em noir/jolt");
