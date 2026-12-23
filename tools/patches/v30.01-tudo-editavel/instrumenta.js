// Põe marcas entre os comandos do draw e do fg de cada cômodo pronto (ZONES.x). Com as marcas o jogo consegue
// redesenhar só um pedaço do cômodo (o carro, a placa) numa folha própria. Fora do criador a marca só devolve o mesmo canvas.
"use strict";
/** Pula texto, comentário e regex simples a partir de i; devolve o próximo índice ou i se não for nada disso. */
function pula(s, i) {
  const c = s[i];
  if (c === "/" && s[i + 1] === "/") { const q = s.indexOf("\n", i); return q < 0 ? s.length : q; }
  if (c === "/" && s[i + 1] === "*") return s.indexOf("*/", i) + 2;
  if (c === '"' || c === "'" || c === "`") { let j = i + 1; while (s[j] !== c) j += s[j] === "\\" ? 2 : 1; return j + 1; }
  return i;
}
/** Índice do fecho do parêntese, colchete ou chave aberto em i. */
function fecho(s, i) {
  for (let n = 0; i < s.length;) {
    const j = pula(s, i);
    if (j !== i) { i = j; continue; }
    if ("([{".includes(s[i])) n++; else if (")]}".includes(s[i]) && !--n) return i;
    i++;
  }
  throw new Error("sem fecho");
}
function branco(s, i) { for (;;) { while (/\s/.test(s[i] || "")) i++; const j = s[i] === "/" ? pula(s, i) : i; if (j === i) return i; i = j; } }
/** Fim do comando que começa em i. */
function comando(s, i) {
  const m = /^(for|if|while|else|function|do)\b/.exec(s.slice(i, i + 10));
  if (s[i] === "{") return fecho(s, i) + 1;
  if (m && m[1] !== "do") {
    let j = i + m[1].length;
    if (m[1] === "else") j = comando(s, branco(s, j));
    else if (m[1] === "function") return fecho(s, s.indexOf("{", fecho(s, s.indexOf("(", j)))) + 1;
    else j = comando(s, branco(s, fecho(s, s.indexOf("(", j)) + 1));
    const k = branco(s, j);
    return m[1] === "if" && /^else\b/.test(s.slice(k, k + 5)) ? comando(s, k) : j;
  }
  while (i < s.length) {
    const j = pula(s, i);
    if (j !== i) { i = j; continue; }
    if ("([{".includes(s[i])) { i = fecho(s, i) + 1; continue; }
    if (s[i] === ";") return i + 1;
    i++;
  }
  return i;
}
function comandos(s) {
  const o = [];
  for (let i = branco(s, 0); i < s.length; i = branco(s, i)) { const f = comando(s, i); o.push([i, f]); i = f; }
  return o;
}
/** Corpo marcado e o texto de cada marca: { corpo, marcas: { n: "comando" } }. */
function marca(corpo, cv) {
  const L = comandos(corpo), marcas = {};
  let saida = "", ate = 0, n = 0, preso = 0, modo = "";
  for (const [a, b] of L) {
    const t = corpo.slice(a, b), solto = /^(const|let|var|function|return)\b/.test(t);
    saida += corpo.slice(ate, a);
    // entre c.save() e c.restore() (ou transparência ligada e desligada) tudo é um pedaço só
    const salva = t.startsWith(cv + ".save()"), volta = t.startsWith(cv + ".restore()"), some = new RegExp("^" + cv + "\\.globalAlpha\\s*=").test(t), cheio = some && /=\s*1;/.test(t);
    if (solto || preso) {
      saida += t; ate = b;
      if (preso) { marcas[n] += " " + t; if (modo === "salva") preso += salva ? 1 : volta ? -1 : 0; else if (cheio) preso = 0; }
      continue;
    }
    const abre = salva || some && !cheio;
    modo = salva ? "salva" : "alfa";
    marcas[++n] = t;
    if (abre) preso = 1;
    let fala = `${cv} = SOLTA.marca(${cv}, ${n}); `, dentro = t;
    if (/^for\b/.test(t)) {
      const p = fecho(t, t.indexOf("(")) + 1, q = branco(t, p), M = `${cv} = SOLTA.marca(${cv}, ${n}, 1); `;
      dentro = t[q] === "{" ? t.slice(0, q + 1) + " " + M + t.slice(q + 1) : t.slice(0, q) + "{ " + M + t.slice(q) + " }";
    }
    saida += fala + dentro; ate = b;
  }
  return { corpo: saida + corpo.slice(ate), marcas };
}
/** Marca todos os cômodos do index. Devolve { src, zonas: { id: { draw, fg } } } com o texto de cada marca. */
function instrumenta(src) {
  const zonas = {}, re = /\n\s*ZONES\.([a-z]\w*) = \{/g;
  let m, saida = "", ate = 0;
  while ((m = re.exec(src))) {
    const ini = m.index + m[0].length - 1, fim = fecho(src, ini), obj = src.slice(ini, fim + 1), z = zonas[m[1]] = {};
    saida += src.slice(ate, ini);
    let o = "", p = 0;
    const rf = /\n\s*(draw|fg)(?:: function ?)?\((\w+), (\w+), (\w+)(?:, \w+)?\) ?\{/g;
    let q;
    while ((q = rf.exec(obj))) {
      const a = q.index + q[0].length - 1, b = fecho(obj, a), r = marca(obj.slice(a + 1, b), q[2]);
      z[q[1]] = r.marcas;
      o += obj.slice(p, a + 1) + r.corpo; p = b; rf.lastIndex = b;
    }
    saida += o + obj.slice(p); ate = fim + 1; re.lastIndex = fim;
  }
  return { src: saida + src.slice(ate), zonas };
}
module.exports = { instrumenta };
