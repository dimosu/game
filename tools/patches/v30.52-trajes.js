// v30.52: TRAJES, um lugar só dos trajes (uniformes, fantasias, armaduras e skins de corpo inteiro) no vestiário. Antes eles ficavam misturados no TRONCO.
// O traje continua guardado no lugar do tronco (eq.chest): conta, servidor e rede não mudam. Novo no save: d.baixo = [tronco, por cima, por fora, cabeça, rosto, ouvido] de antes do traje,
// para a roupa voltar quando a pessoa tira o traje.
// Uso, na raiz: node tools/patches/v30.52-trajes.js index.html [versão]   e depois: node tools/noir/monta.js
"use strict";
const fs = require("fs"), alvo = process.argv[2] || "index.html", V = process.argv[3] || "30.52";
let s = fs.readFileSync(alvo, "utf8"); const nl = s.includes("\r\n") ? "\r\n" : "\n";
const rep = (a, b) => { a = a.replace(/\n/g, nl); b = b.replace(/\n/g, nl); const n = s.split(a).length - 1; if (n !== 1) throw new Error("esperava 1, achei " + n + ": " + a.slice(0, 90)); s = s.replace(a, () => b); };
// ---------- save ----------
rep('    if (typeof d.created !== "boolean") d.created = false;\n', '    if (!isFan(E.chest)) d.baixo = debaixo(E);\n    else if (!Array.isArray(d.baixo)) d.baixo = [];\n    if (typeof d.created !== "boolean") d.created = false;\n');
rep('  const isFan = (k) =>', '  /** roupa que o traje esconde ou tira: [tronco, por cima, por fora, cabeça, rosto e ouvido] */\n  const debaixo = (e) => [e.chest, e.top1, e.top2, ...SLOTS.filter((s) => e[s] && ITEMS[e[s]] && /^(hat|face|ear)$/.test(RSLOT(ITEMS[e[s]]))).map((s) => e[s])];\n  const isFan = (k) =>');
rep('return { ehTopo, camada,', 'return { debaixo, ehTopo, camada,');
// ---------- vestiário ----------
// PC de tela baixa: nome de duas linhas e raridade cabem no botão
rep('#vstScr .vsSlot.empty .nm{color:#8c826b}\n', '#vstScr .vsSlot.empty .nm{color:#8c826b}\n@media (min-height:501px) and (max-height:820px){#vstScr#vstScr .vsSlot{padding-top:2px;padding-bottom:2px}#vstScr .vsSlot .tx{gap:1px}#vstScr .vsSlot .nm{line-height:1.05}}\n');
rep('    { r: "chest", nm: "TRONCO",', '    { r: "traje", nm: "TRAJES", y: 0.5, z: 1, side: "R", req: 0 },\n    { r: "chest", nm: "TRONCO",');
rep('  const curKey = (r) => {', `  const deTraje = () => LOOK.isFan(ui.eq.chest);
  /** tira o traje e devolve a roupa que estava por baixo dele */
  const tiraTraje = () => {
    const [c, a, b, ...cab] = ui.baixo || [], serve = (k) => ITEMS[k] && owns(k) && ITEMS[k].slot === "chest" && !LOOK.isFan(k);
    ui.eq.chest = serve(c) ? c : "jaqueta_preta";
    ui.eq.top1 = ui.eq.top2 = null;
    if (serve(a)) LOOK.equipInto(ui.eq, a, "top1");
    if (serve(b)) LOOK.equipInto(ui.eq, b, "top2");
    for (const k of cab) if (ITEMS[k] && owns(k) && !slotOfEq(RS(ITEMS[k]))) LOOK.equipInto(ui.eq, k);
  };
  const curKey = (r) => {
    if (r === "traje") return deTraje() ? ui.eq.chest : null;
    if (r === "chest" && deTraje()) return null;`);
rep('    ui.eq0 = Object.assign({}, d.eq);\n', '    ui.eq0 = Object.assign({}, d.eq);\n    ui.baixo = d.baixo; ui.volta = null;\n');
rep('    LOOK.sanitize(d);\n    // o que não é seu (só provou) volta pro que estava\n', '    LOOK.sanitize(d);\n    // o que não é seu (só provou) volta pro que estava\n    if (deTraje() && !owns(ui.eq.chest) && ui.volta) { const c = ui.volta[0]; if (LOOK.isFan(c)) ui.eq.chest = c; else { ui.baixo = ui.volta; tiraTraje(); } }\n');
rep('    d.eq = Object.assign({}, ui.eq);\n', '    d.eq = Object.assign({}, ui.eq);\n    if (deTraje()) d.baixo = ui.baixo; // só depois do d.eq: o sanitize de owns() refaz o d.baixo pela roupa que está em d.eq\n');
rep('it ? it.name : s.req ? "—" : "Vazio"', 'it ? it.name : s.r === "chest" ? "Coberto" : s.req ? "—" : "Vazio"');
rep('k !== ui.eq.chest && k !== ui.eq[r === "top1" ? "top2" : "top1"] : (k) => RS(ITEMS[k]) === r;', 'k !== (deTraje() ? (ui.baixo || [])[0] : ui.eq.chest) && k !== ui.eq[r === "top1" ? "top2" : "top1"] : r === "traje" ? LOOK.isFan : (k) => RS(ITEMS[k]) === r && !LOOK.isFan(k);');
rep('    else if (LOOK.isFan(ui.eq.chest)) B.append(h("p", "vsNote", r === "chest" ? "A fantasia cobre o corpo todo. Com chap\\xE9u, \\xF3culos ou fone, aparece o seu rosto." : /^(legs|feet|hand|elbow|knee|top1|top2)$/.test(r) ? "Voc\\xEA est\\xE1 de fantasia: escolher uma pe\\xE7a aqui tira ela." : "Voc\\xEA est\\xE1 de fantasia."));',
  '    else if (r === "traje") B.append(h("p", "vsNote", "O traje cobre o corpo todo. Tirou, a sua roupa volta."));\n    else if (deTraje()) B.append(h("p", "vsNote", /^(chest|legs|feet|hand|elbow|knee|top1|top2)$/.test(r) ? "Voc\\xEA est\\xE1 de traje: escolher uma pe\\xE7a aqui tira ele." : "Voc\\xEA est\\xE1 de traje."));');
rep('    for (const s of LOOK.SLOTS) if (ui.eq[s] === k) ui.eq[s] = null;\n    LOOK.wear(', `    if (LOOK.isFan(k)) { if (!owns(k) && owns(ui.eq.chest)) ui.volta = LOOK.debaixo(ui.eq); if (!deTraje()) ui.baixo = LOOK.debaixo(ui.eq); }
    else if (deTraje() && /^(chest|legs|feet|hand|elbow|knee|sock)$/.test(RS(it))) tiraTraje();
    for (const s of LOOK.SLOTS) if (ui.eq[s] === k) ui.eq[s] = null;
    LOOK.wear(`);
rep('    const s = slotOfEq(r);\n    if (s) ui.eq[s] = null;\n    drawer();', '    const s = slotOfEq(r);\n    if (r === "traje") { if (deTraje()) tiraTraje(); } else if (s) ui.eq[s] = null;\n    drawer();');
// dado: traje sai de vez em quando; quando sai, não sorteia tronco por cima dele
rep('    SL.forEach((s) => {\n      const list = itemsFor(s.r, 0);\n      if (!list.length || topo(s.r) && LOOK.isFan(ui.eq.chest)) return;\n      if (!s.req && Math.random() < (topo(s.r) ? 0.7 : 0.4)) return;',
  '    if (deTraje()) tiraTraje();\n    for (const s of LOOK.SLOTS) if (solta(s)) ui.eq[s] = null;\n    SL.forEach((s) => {\n      const list = itemsFor(s.r, 0);\n      if (!list.length || (topo(s.r) || s.r === "chest") && deTraje()) return;\n      if (!s.req && Math.random() < (s.r === "traje" ? 0.85 : topo(s.r) ? 0.7 : 0.4)) return;\n      if (s.r === "traje") ui.baixo = LOOK.debaixo(ui.eq);');
// ---------- versão ----------
s = s.replace(/const QZ_VERSION='[^']+'/, () => "const QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE="(?:[^"\\]|\\.)*"/, () => 'const QZ_NOTE=' + JSON.stringify("VESTIÁRIO: os trajes ganharam um lugar só deles, separado do TRONCO. Tirou o traje, a sua roupa volta."));
fs.writeFileSync(alvo, s); console.log("v" + V + " ok");
