// v29.55: biblioteca de cenários da quebrada no criador de mapas. Fachadas, estrutura, rua, comércio, dia a dia, plantas e
// grafismo, cada peça em quatro estados (habitado, abandono, apocalipse, contaminado), e o SETOR 01 pronto para usar.
// Os 7 mapas da campanha não mudam: tudo entra só em mapa do criador.
// Código em tools/patches/v29.55-cenarios/ (base.js: pincéis e estados; pecas-*.js: as peças; setores.js: ruas montadas).
// Uso: node tools/patches/v29.55-cenarios.js index.html [versão-nova]   (roda depois do v29.54-mapas.js)
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.55', DIR = path.join(__dirname, 'v29.55-cenarios');
let s = fs.readFileSync(F, 'utf8');
if (s.includes('/* ==== CEN v29.55')) throw new Error('v29.55 já aplicado');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('esperava 1 ocorrência (' + n + '): ' + a.slice(0, 90)); s = s.replace(a, () => b); };

// ---------- formato: estado na peça (est: b, c, d; sem o campo = habitado) e no cômodo (est: a, b, c, d; sem o campo = como era) ----------
rep('        if (i.z) o.z = num(i.z, -3, 3, 0);\n        return o;\n      }\n    }\n    return null;', '        if (i.z) o.z = num(i.z, -3, 3, 0);\n        if (/^[bcd]$/.test(i.est)) o.est = i.est;\n        return o;\n      }\n    }\n    return null;');
rep('    o.itens = (Array.isArray(s.itens) ? s.itens : []).slice(0, LIM.itens)', '    if (/^[abcd]$/.test(s.est)) o.est = s.est;\n    o.itens = (Array.isArray(s.itens) ? s.itens : []).slice(0, LIM.itens)');
// o estado entra na chave da folha guardada e gasta o desenho pronto (vale também para as peças antigas)
rep('"|" + (D.soChao ? 1 : 0) + "|" + DRAW_PERIOD, W, D.linha ? sobe + desce : VH + 40, 80, py, (c) => D.fn(c, RNG(it.s * 97 + 13), 80, py, it));',
  '"|" + (D.soChao ? 1 : 0) + "|" + (it.est || "") + "|" + DRAW_PERIOD, W, D.linha ? sobe + desce : VH + 40, 80, py, (c) => { D.fn(c, RNG(it.s * 97 + 13), 80, py, it); if (it.est) CEN.gasta(c, it.est, it.s, D.mat || (D.linha ? "pano" : D.cat === "predio" ? "parede" : "metal"), !D.parede && !D.soChao); });');
// luz da peça: apagada no abandono, falhando no apocalipse, verde no contaminado
rep('        else if (D.brilho) T.lights.push({', '        else if (D.brilho && o.est !== "b") T.lights.push({');
rep('        if (D.luz) T.lights.push({ x: o.x + (o.vira ? -1 : 1) * D.luz[0] / 2, y: Math.max(60, o.y + D.luz[1]), r: D.luz[2], c: D.luz[3], i: D.luz[4], fl: "bulb" });',
  '        if (D.luz && o.est !== "b") T.lights.push({ x: o.x + (o.vira ? -1 : 1) * D.luz[0] / 2, y: Math.max(60, o.y + D.luz[1]), r: D.luz[2], c: o.est === "d" ? "#9ae05a" : D.luz[3], i: D.luz[4], fl: o.est === "c" ? "falha" : "bulb" });');
rep('    if (l.fl === "fluoro") i *= Math.random() < 8e-3 ? 0.3 : 1;', '    if (l.fl === "fluoro") i *= Math.random() < 8e-3 ? 0.3 : 1;\n    if (l.fl === "falha") i *= Math.sin(S.t * 1.7 + l.x) + Math.sin(S.t * 5.3 + l.x * 2) > 0.5 ? 0.12 : Math.random() < 0.06 ? 0.4 : 0.95;');
// cômodo com estado escolhido: quem manda no desgaste é o autor. Habitado não ganha musgo; em nenhum estado o jogo gruda grafite sozinho
rep('      T.nomeBase = B ? B.name : "";', '      T.nomeBase = B ? B.name : "";\n      T.est = s.est || "";');
rep('    for (let px = 2; px < W - 3; px += 2) {\n      let found = 0;', '    const limpos = m.criador ? m.rooms.filter((r) => r.T && r.T.est === "a") : [];\n    for (let px = 2; px < W - 3; px += 2) {\n      if (limpos.some((r) => px >= r.x0 && px < r.x1)) continue;\n      let found = 0;');
rep('      const out = r.T && r.T.out;\n      for (let q = r.x0 + R() * 30;', '      if (limpos.indexOf(r) >= 0) continue;\n      const out = r.T && r.T.out;\n      for (let q = r.x0 + R() * 30;');

rep('width > 0) || beach && out) continue;', 'width > 0) || beach && out || m.criador && r.T && r.T.est) continue;');

// ---------- editor ----------
rep('      if (D.sorte) B.append(botao("OUTRA VERSÃO"', '      B.append(campo("Estado", escolha(CEN.ESTADOS, o.est || "a", (v) => set("est")(v === "a" ? void 0 : v))));\n      if (D.sorte) B.append(botao("OUTRA VERSÃO"');
rep('    if (E.clip) an.append(botao("COLAR", () => { E.passa = null; cola(); }));\n    B.append(an);', '    if (E.clip) an.append(botao("COLAR", () => { E.passa = null; cola(); }));\n    B.append(an);\n' +
  '    // muda o cômodo inteiro de uma vez; cada peça continua podendo ter o estado dela\n    B.append(campo("Estado de tudo", escolha([["", "Do jeito do jogo"]].concat(CEN.ESTADOS), s.est || "", (v) => set(() => { s.est = v; for (const o of s.itens) if (o.k === "obj") { if (/[bcd]/.test(v)) o.est = v; else delete o.est; } }))));');
// peça nova já nasce no estado do cômodo
rep('    const o = MAPA.limpaItem(Object.assign({ x: 0 }, t, { s: 1 + (Math.random() * 9999 | 0) }), s.w);', '    const o = MAPA.limpaItem(Object.assign({ x: 0 }, s.est ? { est: s.est } : null, t, { s: 1 + (Math.random() * 9999 | 0) }), s.w);');
rep('      const meus = MAPA.MEUS.le();\n', '      const st = grade("SETORES DA QUEBRADA");\n      for (const q of CEN.SETORES) st.append(cartao({ sala: q.sala() }, q.nome, () => miniSala(q.sala()), "larga"));\n      const meus = MAPA.MEUS.le();\n');
rep('      c.append(h("h4", "", "COMEÇAR DE UM MAPA DO JOGO"));', '      c.append(h("h4", "", "COMEÇAR DE UM SETOR DA QUEBRADA"));\n      const gs = h("div", "mzLinha");\n      for (const [e, n] of CEN.ESTADOS) gs.append(botao("SETOR 01 · " + n.toUpperCase(), () => { fechaJ(); if (carrega(CEN.mapa(e), 1)) diz("Setor 01, rua residencial. Tudo solto: mude o que quiser."); }));\n      c.append(gs);\n      c.append(h("h4", "", "COMEÇAR DE UM MAPA DO JOGO"));');

// ---------- módulo: entra entre o núcleo e a tela do editor ----------
const js = ['base.js'].concat(fs.readdirSync(DIR).filter((f) => /^pecas-.*\.js$/.test(f)).sort(), 'setores.js').map((f) => fs.readFileSync(path.join(DIR, f), 'utf8')).join('');
rep('/* ==== CRIADOR DE MAPAS v29.54: tela do editor ====', js + '</script>\n<script>\n/* ==== CRIADOR DE MAPAS v29.54: tela do editor ====');
const m = s.match(/QZ_VERSION='([\d.]+)'/);
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='Criador de mapas: biblioteca de cenários da quebrada em quatro estados'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
