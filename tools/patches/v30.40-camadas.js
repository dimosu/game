// v30.40: roupa em camadas. Dois espaços novos no vestiário, POR CIMA (top1) e POR FORA (top2), só para peça aberta: jaqueta aberta, colete, camisa de botão.
// O desenho está em noir/atelie.js (cima, fora), a tradução em noir/guarda-roupa.js e o vento em noir/balanco.js; aqui, os encaixes no visual salvo, na loja e no vestiário.
// Uso, na raiz: node tools/patches/v30.40-camadas.js index.html   e depois: node tools/noir/monta.js
"use strict";
const fs = require("fs"), alvo = process.argv[2] || "index.html";
let s = fs.readFileSync(alvo, "utf8"); const nl = s.includes("\r\n") ? "\r\n" : "\n";
const rep = (a, b, q = 1) => { a = a.replace(/\n/g, nl); b = b.replace(/\n/g, nl); const n = s.split(a).length - 1; if (n !== q) throw new Error("esperava " + q + ", achei " + n + ": " + a.slice(0, 90)); s = s.split(a).join(b); };
// ---------- visual salvo ----------
rep('const SLOTS = ["head", "chest", "legs",', 'const SLOTS = ["head", "chest", "top1", "top2", "legs",');
rep('const slotOf = (s) => s.indexOf("acc") === 0 ? "acc" : s;', 'const ehTopo = (s) => s === "top1" || s === "top2", slotOf = (s) => s.indexOf("acc") === 0 ? "acc" : ehTopo(s) ? "chest" : s;\n  /** peça do tronco que pode ir por cima de outra: só a aberta, porque a fechada esconderia a de baixo */\n  const camada = (k) => { const it = k && ITEMS[k]; return !!it && it.slot === "chest" && !isFan(k) && (!window.ROUPEIRO || !ROUPEIRO.abre || ROUPEIRO.abre(k)); };');
rep('      E[s] = k;\n    });\n    const D0 = defEq();', '      if (k && ehTopo(s) && (!camada(k) || isFan(E.chest) || k === E.chest || s === "top2" && k === E.top1)) k = null;\n      E[s] = k;\n    });\n    const D0 = defEq();');
rep('    if (it.slot !== "acc") { eq[it.slot] = k; return eq; }', '    if (prefSlot && ehTopo(prefSlot)) { if (eq.chest === k || !camada(k)) return eq; for (const s of ["top1", "top2"]) if (eq[s] === k) eq[s] = null; eq[prefSlot] = k; return eq; }\n    if (it.slot === "chest") for (const s of ["top1", "top2"]) if (eq[s] === k) eq[s] = null;\n    if (it.slot !== "acc") { eq[it.slot] = k; return eq; }');
rep('  function wear(eq, k) {\n    if (!ITEMS[k]) return eq;', '  function wear(eq, k, prefSlot) {\n    if (!ITEMS[k]) return eq;');
rep('if (isFan(k)) { for (const s of SLOTS)', 'if (isFan(k)) { eq.top1 = eq.top2 = null; for (const s of SLOTS)');
rep('else if (isFan(eq.chest) && /^(legs|feet|hand|elbow|knee|sock)$/.test(r)) eq.chest = "jaqueta_preta";\n    return equipInto(eq, k);', 'else if (isFan(eq.chest) && (/^(legs|feet|hand|elbow|knee|sock)$/.test(r) || prefSlot && ehTopo(prefSlot))) eq.chest = "jaqueta_preta";\n    return equipInto(eq, k, prefSlot);');
rep('SLOTS.forEach((s) => { const k = eq[s], it = k && ITEMS[k]; if (it) E[RSLOT(it)]', 'SLOTS.forEach((s) => { const k = !ehTopo(s) && eq[s], it = k && ITEMS[k]; if (it) E[RSLOT(it)]');
rep('if (on) { if (it.slot === "head" || it.slot === "acc") {', 'if (on) { if (it.slot === "head" || it.slot === "acc" || d.eq.chest !== k && (d.eq.top1 === k || d.eq.top2 === k)) {');
rep('o.items.forEach((k) => equipInto(eq, k));', 'eq.top1 = eq.top2 = null;\n    o.items.forEach((k) => equipInto(eq, k));');
// ---------- vestiário ----------
rep('{ r: "elbow", nm: "COTOVELOS", y: 0.45, z: 1.3, side: "R", req: 0 },\n    { r: "belt", nm: "CINTURA", y: 0.55, z: 1.3, side: "R", req: 0 },', '{ r: "top1", nm: "POR CIMA", y: 0.38, z: 1.15, side: "R", req: 0 },\n    { r: "top2", nm: "POR FORA", y: 0.38, z: 1.15, side: "R", req: 0 },\n    { r: "elbow", nm: "COTOVELOS", y: 0.45, z: 1.3, side: "L", req: 0 },\n    { r: "belt", nm: "CINTURA", y: 0.55, z: 1.3, side: "L", req: 0 },');
rep('const slotOfEq = (r) => { for (const s of LOOK.SLOTS) { const k', 'const topo = LOOK.ehTopo, solta = (s) => s === "head" || topo(s) || s.indexOf("acc") === 0; // espaços que podem ficar vazios\n  const slotOfEq = (r) => { if (topo(r)) return ui.eq[r] && ITEMS[ui.eq[r]] ? r : null; for (const s of LOOK.SLOTS) { if (topo(s)) continue; const k');
rep('    const mine = inv().filter((k) => RS(ITEMS[k]) === r);', '    const serve = topo(r) ? (k) => LOOK.camada(k) && k !== ui.eq.chest && k !== ui.eq[r === "top1" ? "top2" : "top1"] : (k) => RS(ITEMS[k]) === r;\n    const mine = inv().filter(serve);');
rep('Object.keys(ITEMS).filter((k) => RS(ITEMS[k]) === r && mine.indexOf(k) < 0', 'Object.keys(ITEMS).filter((k) => serve(k) && mine.indexOf(k) < 0');
rep('    LOOK.wear(ui.eq, k);\n    if (!owns(k))', '    LOOK.wear(ui.eq, k, topo(ui.slot || "") ? ui.slot : null);\n    if (!owns(k))');
rep('    else if (LOOK.isFan(ui.eq.chest)) B.append(', '    else if (topo(r) && !LOOK.isFan(ui.eq.chest)) B.append(h("p", "vsNote", "Aqui entra pe\\xE7a aberta: jaqueta aberta, colete ou camisa de bot\\xE3o. A roupa de baixo aparece na frente."));\n    else if (LOOK.isFan(ui.eq.chest)) B.append(');
rep('/^(legs|feet|hand|elbow|knee)$/.test(r) ? "Voc', '/^(legs|feet|hand|elbow|knee|top1|top2)$/.test(r) ? "Voc');
rep('for (const s of LOOK.SLOTS) if (s === "head" || s.indexOf("acc") === 0) ui.eq[s] = null;', 'for (const s of LOOK.SLOTS) if (solta(s)) ui.eq[s] = null;', 2);
rep('if (k && ITEMS[k] && owns(k)) LOOK.equipInto(ui.eq, k); }', 'if (k && ITEMS[k] && owns(k)) LOOK.equipInto(ui.eq, k, s); }');
rep('const list = inv().filter((k) => RS(ITEMS[k]) === s.r);\n      if (!list.length) return;\n      if (!s.req && Math.random() < 0.4) return;\n      LOOK.equipInto(ui.eq, pick(list));', 'const list = itemsFor(s.r, 0);\n      if (!list.length || topo(s.r) && LOOK.isFan(ui.eq.chest)) return;\n      if (!s.req && Math.random() < (topo(s.r) ? 0.7 : 0.4)) return;\n      LOOK.equipInto(ui.eq, pick(list), s.r);');
// ---------- o que o visual oferece para fora ----------
const m = s.match(/\breturn \{[^}]*\bequipInto\b[^}]*\bisFan\b[^}]*\}|\breturn \{[^}]*\bisFan\b[^}]*\bequipInto\b[^}]*\}/g); if (!m || m.length !== 1) throw new Error("saída do LOOK: " + (m && m.length)); s = s.replace(m[0], () => m[0].replace("return {", "return { ehTopo, camada,"));
fs.writeFileSync(alvo, s);
