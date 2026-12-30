/* v30.45: a fala do meio da missão pode ser uma função (a Sheila só volta na Lapa para quem recebeu o capacete de volta).
     node tools/patches/v30.45-primeiro-arco.js index.html [30.XX]   e depois  node tools/noir/monta.js */
const fs = require("fs"), F = process.argv[2] || "index.html", V = process.argv[3] || "30.45"; let s = fs.readFileSync(F, "utf8");
const troca = (a, b) => { const n = typeof a === "string" ? s.split(a).length - 1 : (s.match(a) || []).length; if (n !== 1) throw new Error("esperava 1, achei " + n + ": " + a); s = s.replace(a, () => b); };
troca("x.dito[k] = 1; falas(s.meio[k]); x.quieto = 0;", 'x.dito[k] = 1; const f = s.meio[k]; falas(typeof f === "function" ? f() : f); x.quieto = 0;');
troca(/const QZ_VERSION='[\d.]+';/g, "const QZ_VERSION='" + V + "';");
troca(/const QZ_NOTE="[^"]*";/g, 'const QZ_NOTE="História da campanha revisada: falas mais diretas, chefes calados na luta e uma visita na Lapa.";');
fs.writeFileSync(F, s);
