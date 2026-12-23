// v30.01: no criador, todo cômodo aumenta e diminui, e tudo que era pintado nos cômodos prontos (carro, placa, muro, casa, luz,
// andar, escada) vira peça solta para mover, apagar, esticar e pintar. Os mapas da campanha não mudam para quem joga.
// instrumenta.js marca os desenhos; gerar.js separa as peças (pecas.json); solta.js desenha cada uma; pecas.js liga no criador.
// Uso: node tools/patches/v30.01-tudo-editavel.js index.html [versão]   (roda depois do v29.94-capitulos.js)
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '30.01', DIR = path.join(__dirname, 'v30.01-tudo-editavel');
const { instrumenta } = require('./v30.01-tudo-editavel/instrumenta.js');
let s = fs.readFileSync(F, 'utf8');
const rep = (a, b, n = 1) => { const q = s.split(a).length - 1; if (q !== n) throw new Error('esperava ' + n + ' ocorrência(s) (' + q + '): ' + a.slice(0, 200)); s = s.split(a).join(b); };
const le = (f) => fs.readFileSync(path.join(DIR, f), 'utf8');

// ---------- desenho dos cômodos prontos ----------
s = instrumenta(s).src;
rep('const ZONES = {};\n', 'const ZONES = {};\n' + le('solta.js') + 'SOLTA.Z = ' + le('pecas.json').trim() + ';\n');

// ---------- MAPA: peça de cômodo pronto ----------
rep('FOGO(D.id) ? 1 : D.parede ||', 'FOGO(D.id) ? 1 : D.fixa || D.parede ||');
rep('x, y: num(i.y, 50, G0, D.parede ? 214', 'x, y: num(i.y, D.zona ? 0 : 50, G0, D.parede ? 214');
rep('const W = Math.max(it.w || 260,', 'const ZN = D.zona, W = ZN ? ZN.w + 160 : Math.max(it.w || 260,');
rep('py = D.linha ? sobe : D.parede ? 60 : D.soChao ? G0 : 300;', 'py = D.linha ? sobe : D.parede ? 60 : D.soChao ? G0 : ZN ? 330 : 300, HF = D.linha ? sobe + desce : VH + (ZN ? 70 : 40);');
rep('DRAW_PERIOD, W, D.linha ? sobe + desce : VH + 40, 80, py, (c) => { pinta(c, W, D.linha ? sobe + desce : VH + 40, py, it, D);', 'DRAW_PERIOD, W, HF, 80, py, (c) => { pinta(c, W, HF, py, it, D);');
// a peça que ia de ponta a ponta (grade, cobertura, fios) repete em vez de deformar
rep('    x.imageSmoothingEnabled = false;\n    for (let j = 1; j < Y.P.length; j++)', '    x.imageSmoothingEnabled = false;\n    if (O[it.t].zona && O[it.t].zona.rep && !it.ei) SOLTA.repete(x, f.c, 0, X.N, 0, Y.N);\n    else for (let j = 1; j < Y.P.length; j++)');
// janela que é um buraco na parede: abre o buraco antes de desenhar (na tela do editor, arrastando, só desenha)
rep('    if (it.vira && !O[it.t].linha) { c.save(); c.translate(x + f.w, y); c.scale(-1, 1); c.drawImage(f.c, 0, 0); c.restore(); } else c.drawImage(f.c, x, y);\n    return [x, y, f.w, f.h];',
  '    const ZN = O[it.t].zona, q = ZN && ZN.vao;\n    if (q && c.canvas.id !== "mzCv") { const kx = f.w / ZN.w, ky = f.h / ZN.h; c.clearRect(Math.round(x + (it.vira ? ZN.w - q[0] - q[2] : q[0]) * kx), Math.round(y + q[1] * ky), Math.round(q[2] * kx), Math.round(q[3] * ky)); }\n    if (it.vira && !O[it.t].linha) { c.save(); c.translate(x + f.w, y); c.scale(-1, 1); c.drawImage(f.c, 0, 0); c.restore(); } else c.drawImage(f.c, x, y);\n    return [x, y, f.w, f.h];');
rep('i: D.luz[4] * (o.lf || 100) / 100, fl: o.est === "c" ? "falha" : "bulb",', 'i: D.luz[4] * (o.lf || 100) / 100, fl: o.est === "c" ? "falha" : D.luz[5] == null ? "bulb" : D.luz[5] || void 0, neon: D.luz[6] ? 1 : void 0,');
rep('const tingivel = (D) => D.vivo || D.brilho ?', 'const tingivel = (D) => D.vivo || D.brilho || D.semCor ?');
// degraus que fazem parte do desenho (capô do carro, arquibancada): andam junto com a peça
rep('  /** Onde se pisa em x: [altura, ...]', `  /** Onde se pisa numa peça: [[x0, x1, y], ...], no tamanho e no lado em que ela está. */
  function degraus(o) {
    const D = O[o.t], f = figObj(o);
    if (D.topo) return [[o.x - f.w / 2, o.x + f.w / 2, o.y - topoDe(o)]];
    const kx = f.w / D.zona.w, ky = f.h / D.zona.h, X = o.x - f.w / 2, y = (D.parede ? o.y : o.y + f.oy);
    return D.pisa.map((p) => { const a = o.vira ? D.zona.w - p[1] : p[0], b = o.vira ? D.zona.w - p[0] : p[1]; return [X + a * kx, X + b * kx, Math.round(y + p[2] * ky)]; });
  }
  const sobeNela = (o) => o.k === "obj" && (O[o.t].topo || O[o.t].pisa) && !o.mec && !o.pf;
  /** Onde se pisa em x: [altura, ...]`);
rep('if (!soTeto && o.k === "obj" && O[o.t].topo && !o.mec && !o.pf && Math.abs(x - o.x) <= figObj(o).w / 2) out.push(o.y - topoDe(o));', 'if (!soTeto && sobeNela(o)) for (const p of degraus(o)) if (x >= p[0] && x <= p[1]) out.push(p[2]);');
rep('else if (o.k === "obj" && O[o.t].topo && !o.mec && !o.pf) { const f = figObj(o); soma(X + o.x - f.w / 2 + 2, X + o.x + f.w / 2 - 2, o.y - topoDe(o), 0); }', 'else if (sobeNela(o)) for (const p of degraus(o)) soma(X + p[0] + (O[o.t].topo ? 2 : 0), X + p[1] - (O[o.t].topo ? 2 : 0), p[2], 0);');

rep('if (o.k === "obj" && !o.pf && !O[o.t].parede && !O[o.t].tras', 'if (o.k === "obj" && !o.pf && !O[o.t].zona && !O[o.t].parede && !O[o.t].tras');
rep('if (s.itens.length > Math.max(60, s.w / 9))', 'if (s.itens.filter((o) => o.k !== "obj" || !O[o.t].zona).length > Math.max(60, s.w / 9))');
// degrau encostado no outro (escadaria desenhada, púlpito): o zumbi e o parceiro sobem de um para o outro
rep('p[2], 0);\n    }\n    m.plats.push(...novos);', 'p[2], 0).dg = O[o.t].pisa ? 1 : 0;\n    }\n    m.plats.push(...novos);');
rep('    // por onde o zumbi sobe pulando: do chão', '    for (const q of novos) for (const a of sup) if ((q.dg || a.dg) && a.y > q.y + 4 && a.y - q.y <= 80) for (const x of [[a.x1, q.x2], [a.x2, q.x1]]) if (Math.abs(x[0] - x[1]) <= 6) m.links.push({ x: Math.round(x[1]), lo: a.y, hi: q.y, loP: a, hiP: q, req });\n    // por onde o zumbi sobe pulando: do chão');

// ---------- andar, escada e plataforma sem desenho ----------
rep('    if (o && i.tranca) o.tranca = 1;', '    if (o && i.inv && /^(piso|escada|plat)$/.test(o.k)) o.inv = 1; // só o lugar de pisar, sem desenho\n    if (o && i.tranca) o.tranca = 1;');
rep('          } else if (o.k === "plat") poePlat(', '          } else if (o.inv) { if (tela) poeInv(c, o, X, E); }\n          else if (o.k === "plat") poePlat(');
rep('  function poeLuz(c, it, X, teto) {', `  /** Andar, escada ou plataforma sem desenho: só a tela do criador mostra, tracejado. */
  function poeInv(c, o, X, E) {
    const e = o.k === "escada" && E.find((q) => q.o === o), a = e ? X + e.fx : X + o.x - o.w / 2, b = e ? X + e.tx : X + o.x + o.w / 2, y0 = e ? e.yb : o.y, y1 = o.y, n = Math.max(2, Math.round(Math.hypot(b - a, y1 - y0) / 8));
    for (let i = 0; i < n; i++) { const x = Math.round(a + (b - a) * i / n), y = Math.round(y0 + (y1 - y0) * i / n); P.r(c, x, y, 5, 2, "#0b0910"); P.r(c, x, y, 4, 1, "#3ee6ff"); }
  }
  function poeLuz(c, it, X, teto) {`);

// ---------- parede e chão originais num cômodo livre ----------
rep("      o.fundo = um(s.fundo, chaves(FUNDOS), \"favela\");\n", `      o.fundo = um(s.fundo, chaves(FUNDOS), "favela");
      const pronto = (v) => typeof v === "string" && Object.prototype.hasOwnProperty.call(PRONTOS, v) && SOLTA.Z[v] ? v : "";
      if (pronto(pa.z) && (ZONES[pa.z].out ? 1 : 0) === fora) { o.parede.z = pa.z; if (s.mov && SOLTA.Z[pa.z].mov) o.mov = 1; }
      if (pronto(ch.z)) o.chao.z = ch.z;
`);
rep('    const X = r.x0, w = r.w, p = s.parede;\n    if (s.fora) {', '    const X = r.x0, w = r.w, p = s.parede;\n    if (p.z) SOLTA.repete(c, SOLTA.fundo(p.z), X, w);\n    else if (s.fora) {');
rep('    c.drawImage(folhaChao(texChao(s.chao), 0, w, WB - G0, 0), X, WB);\n    P.r(c, X, WB, w, 1, shade(s.chao.cor, -0.45));\n', '    if (p.z && p.z === s.chao.z && s.chao.cor === SOLTA.Z[p.z].cor) return; // a tira de trás já veio com a parede\n    c.drawImage(folhaChao(texDe(s), 0, w, WB - G0, 0), X, WB);\n    P.r(c, X, WB, w, 1, shade(s.chao.cor, -0.45));\n    if (s.chao.z) return;\n');
rep('  function desenhaSala(s, c, R, r) {', '  const texDe = (s) => s.chao.z ? texPronto(rgb(s.chao.cor), ZONES[s.chao.z].out, ZONES[s.chao.z].ground === "dirt") : texChao(s.chao);\n  function desenhaSala(s, c, R, r) {');
rep('T.tex = texChao(s.chao); }', 'T.tex = texDe(s); const Z = s.parede.z && ZONES[s.parede.z]; if (Z) { T.roofY = Z.roofY; T.openAbove = Z.openAbove; if (s.mov) T.fx = Z.fx; } }');
rep('r.t = s.base || chaoDe(s.chao.tipo)[4];', 'r.t = s.base || s.chao.z || chaoDe(s.chao.tipo)[4];');
rep('const Z = s.base && ZONES[s.base];\n    return s.fora', 'const zp = s.base || s.parede && s.parede.z, Z = zp && ZONES[zp];\n    return s.fora');
rep('    const p = s.base ? "base" : s.fora', '    const pronta = s.base || s.parede.z, p = pronta ? "base" : s.fora');
rep('      if (s.base) return { look: t };', '      if (pronta) return { look: t };');
rep('const par = s.fora && !s.base ? s.parede.tipo : "";', 'const pronta = s.base || s.parede.z, par = s.fora && !pronta ? s.parede.tipo : "";');
rep('if (o.t !== "alley" || s.base) return q;', 'if (o.t !== "alley" || pronta) return q;');

// ---------- editor ----------
rep('    E.j = j; E.hist = [];', '    E.j = MAPA.solta(j); E.hist = [];');
rep('typeof q === "string" ? MAPA.limpaSala({ base: q, itens: MAPA.itensDe(q) }) : MAPA.limpaSala(clone(q));\n    if (E.j.salas.reduce', 'MAPA.soltaSala(typeof q === "string" ? MAPA.limpaSala({ base: q, itens: MAPA.itensDe(q) }) : MAPA.limpaSala(clone(q)));\n    if (E.j.salas.reduce');
rep('E.arr = { k: "larg", w: sala().w, x: p.x, antes: JSON.stringify(E.j) };', 'E.arr = { k: "larg", w: sala().w, x: p.x, s0: clone(sala()), antes: JSON.stringify(E.j) };');
rep('if (w !== s.w) { s.w = w; E.j.salas[E.sala] = MAPA.limpaSala(s); refaz(1); }', 'if (w !== s.w) { E.j.salas[E.sala] = MAPA.comLargura(a.s0, w, E.junto); refaz(1); }');
rep('(v) => { const q = sala(); q.w = v; E.j.salas[i] = MAPA.limpaSala(q); })));\n      B.append(campo("Parede", escolha(s.fora ? MAPA.PAREDE_F : MAPA.PAREDE_D, s.parede.tipo, sub("parede", "tipo"))));\n      if (!s.fora || s.parede.tipo === "muro")',
  `(v) => { E.j.salas[i] = MAPA.comLargura(s0, v, E.junto); })), liga("Espalhar as peças junto", E.junto, (v) => { E.junto = v ? 1 : 0; pintaPainel(); }));
      B.append(h("p", "mzNota", "Também dá para puxar a alça amarela na beira do cômodo. Diminuindo, as peças se juntam para caber."));
      const Zp = s.parede.z, orig = (z) => [["z", "Original: " + MAPA.PRONTOS[z].nome]];
      B.append(campo("Parede", escolha((Zp ? orig(Zp) : []).concat(s.fora ? MAPA.PAREDE_F : MAPA.PAREDE_D), Zp ? "z" : s.parede.tipo, (v) => { if (v !== "z") set(() => { delete s.parede.z; s.parede.tipo = v; }); })));
      if (Zp && SOLTA.Z[Zp].mov) B.append(liga("Movimento do cômodo original", s.mov, (v) => set(() => { s.mov = v ? 1 : 0; })));
      if (!Zp && (!s.fora || s.parede.tipo === "muro"))`);
rep('      if (!s.fora) {\n        B.append(campo("Azulejo até"', '      if (!s.fora && !Zp) {\n        B.append(campo("Azulejo até"');
rep('campo("Chão", escolha(MAPA.CHAOS, s.chao.tipo, (v) => set(() => { s.chao = { tipo: v }; }))), campo("Cor do chão", corI(s.chao.cor, sub("chao", "cor"))), campo("Segunda cor", corI(s.chao.cor2, sub("chao", "cor2"))));',
  'campo("Chão", escolha((s.chao.z ? orig(s.chao.z) : []).concat(MAPA.CHAOS), s.chao.z ? "z" : s.chao.tipo, (v) => { if (v !== "z") set(() => { s.chao = { tipo: v }; }); })), campo("Cor do chão", corI(s.chao.cor, sub("chao", "cor"))));\n      if (!s.chao.z) B.append(campo("Segunda cor", corI(s.chao.cor2, sub("chao", "cor2"))));');
rep('    const s = sala(), i = E.sala, set = (fn) => muda(() => { fn(s);', '    const s = sala(), s0 = clone(s), i = E.sala, set = (fn) => muda(() => { fn(s);');
rep('if (D.brilho || D.luz) p.append(', 'if (!D.zona && (D.brilho || D.luz)) p.append(');
rep('      if (D.topo) B.append(h("p", "mzNota", "Dá para subir em cima dela."));', '      if (D.topo || D.pisa) B.append(h("p", "mzNota", "Dá para subir em cima dela."));');
rep('    if (o.k !== "obj" && MAPA.cai(o)) B.append(altura(0, G0 - 60));', '    if (/^(piso|escada|plat)$/.test(o.k)) B.append(liga("Sem desenho: só o lugar de pisar", o.inv, (v) => set("inv")(v ? 1 : 0)));\n    if (o.k !== "obj" && MAPA.cai(o)) B.append(altura(0, G0 - 60));');

// ---------- campanha: missão num cômodo que mudou de tamanho ----------
rep('return { x: r.x0 + q[1], y: q[2] == null ? G0 : q[2] }; };\n', 'return { x: clamp(r.x0 + q[1], r.x0 + 24, r.x1 - 24), y: q[2] == null ? G0 : q[2] }; };\n');
rep('    return { x0: r.x0 + a[1], x1: r.x0 + a[2] };', '    const x1 = Math.min(r.x0 + a[2], r.x1 - 10);\n    return { x0: Math.max(r.x0 + 10, Math.min(r.x0 + a[1], x1 - (a[2] - a[1]))), x1 };');

// ---------- módulo e versão ----------
const fim = s.lastIndexOf('</script>');
s = s.slice(0, fim) + '\n' + le('pecas.js') + s.slice(fim);
const m = s.match(/QZ_VERSION='([\d.]+)'/);
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='Criador de mapas: todo cômodo muda de tamanho e tudo no cenário pode ser movido ou apagado'");
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
