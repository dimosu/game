// v29.94: capítulos 2 a 7 da campanha refeitos. Mapas novos (Lava, Quadra, Laje, Cristo, Copa, Lapa) no nível da Adega,
// missão própria em cada um, falas no walkie-talkie, dicas, quadrinho de abertura e cena final, tudo também no online.
// Mapas: v29.94-capitulos/mapas.js -> gerar.js -> mapas/*.json. Roteiro e números: missoes.js. Motor: missao.js (MIS).
// Uso: node tools/patches/v29.94-capitulos.js index.html [versão-nova]   (roda depois do v29.92-horda-dividida.js)
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.94', DIR = path.join(__dirname, 'v29.94-capitulos');
let s = fs.readFileSync(F, 'utf8');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('esperava 1 ocorrência (' + n + '): ' + a.slice(0, 200)); s = s.replace(a, () => b); };
const le = (f) => fs.readFileSync(path.join(DIR, f), 'utf8');

// ---------- HIST: quando o capítulo tem missão própria (h.mx), quem cuida é o MIS ----------
rep('      estS = ""; remH = -9;\n', '      h.mx = MIS.cria(m.id);\n      estS = ""; remH = -9;\n');
rep('    sai();\n    h = null;\n', '    sai();\n    h = null; MIS.solta();\n');
rep('    if (FALA[M().id] && FALA[M().id][n] && n !== 1) fala(n);\n', '    if (FALA[M().id] && FALA[M().id][n] && n !== 1) fala(n);\n    if (h.mx) { MIS.ronda(n); objetivo(); return; }\n');
rep('    if (S.round === 7 && !h.got.antena && h.fase === "ondas") {', '    if (h.mx) { MIS.pausa(); objetivo(); return; }\n    if (S.round === 7 && !h.got.antena && h.fase === "ondas") {');
rep('  const segura = () => camp() && [', '  const segura = () => camp() && (h.mx ? !h.fim && MIS.segura() : [');
rep('"placa", "instalar"].includes(h.fase);\n  let libera', '"placa", "instalar"].includes(h.fase));\n  let libera');
rep('    UI.toast(OBJ[h.fase] || "", "#ffd84a");', '    UI.toast(h.mx ? (MIS.passo() || {}).obj || "" : OBJ[h.fase] || "", "#ffd84a");');
rep('    if (conv()) return true;\n    if (S.round >= 14 && !h.got.chave', '    if (conv()) return true;\n    if (h.mx) { MIS.chefe(); return true; }\n    if (S.round >= 14 && !h.got.chave');
rep('    if (!camp() || conv() || z.state === "dead") return;\n', '    if (!camp() || conv() || z.state === "dead") return;\n    if (h.mx) return MIS.morte(z);\n');
rep('  function alvo(z) {\n', '  function alvo(z) {\n    if (camp() && h.mx) return MIS.alvo(z);\n');
rep('  function genHit(d) {\n', '  function genHit(d) {\n    if (camp() && h.mx) { if (!conv()) MIS.hit(d); return; }\n');
rep('  function rodadaExtra() {\n', '  function rodadaExtra(txt, mul) {\n');
rep('    S.toSpawn = Math.round(zCount(14) * 1.15);\n', '    S.toSpawn = Math.round(zCount(14) * (mul || 1.15));\n');
rep('    UI.round(S.round, "RODADA EXTRA \\xB7 DEFENDA O GERADOR");\n    try { SFX.round(); } catch (e) {}\n  }\n\n  // ---------- interação', '    UI.round(S.round, "RODADA EXTRA \\xB7 " + (txt || "DEFENDA O GERADOR"));\n    try { SFX.round(); } catch (e) {}\n  }\n\n  // ---------- interação');
rep('    if (!camp() || h.fim) return;\n    const L = h.L;\n', '    if (!camp() || h.fim) return;\n    if (h.mx) return MIS.perto(p, cand, lvl);\n    const L = h.L;\n');
rep('  function prompt(it) {\n    return it.o === "gerador"', '  function prompt(it) {\n    if (h && h.mx) return MIS.prompt(it);\n    return it.o === "gerador"');
rep('  function info(it) {\n    if (it.o === "gerador")', '  function info(it) {\n    if (h && h.mx) return MIS.info(it);\n    if (it.o === "gerador")');
rep('  function usa(it, held, dt) {\n', '  function usa(it, held, dt) {\n    if (h && h.mx) { if (!h.fim) MIS.usa(it, held, dt); return; }\n');
rep('    for (const o of h.itens) o.t += dt;\n    if (conv()) {\n', '    if (h.mx) {\n      MIS.update(dt);\n      objetivo();\n      if (conv()) { if (h.tecN && (!h.tec || h.tec.state === "dead")) h.tec = S.zs.find((z) => z.nid === h.tecN && z.state !== "dead") || null; }\n      else if (anf()) envia(dt);\n      return;\n    }\n    for (const o of h.itens) o.t += dt;\n    if (conv()) {\n');
rep('    if (!camp()) return;\n    desenhaRadio(c);\n', '    if (!camp()) return MIS.fora(c);\n    if (h.mx) return MIS.draw(c);\n    desenhaRadio(c);\n');
rep('  function estado() {\n    return [h.fase', '  function estado() {\n    if (h.mx) return ["mx", MIS.estado()];\n    return [h.fase');
rep('    if (!camp() || !Array.isArray(s)) return;\n', '    if (!camp() || !Array.isArray(s)) return;\n    if (h.mx) { if (s[0] === "mx") MIS.aplica(s[1]); return; }\n    if (s[0] === "mx") return;\n');
rep('    if (!a || a.dead || a.down > 0) return;\n    if (o === "g"', '    if (!a || a.dead || a.down > 0) return;\n    if (h.mx) { if (!h.fim) MIS.usaRem(a, o); return; }\n    if (o === "g"');
rep('    const t = camp() ? OBJ[h.fase] : "";\n', '    const t = camp() ? (h.mx ? MIS.objetivo() : OBJ[h.fase]) : "";\n');
rep('h.fase = "fim"; h.fim = 1; objetivo(); if (M().id === "adega") CENA.butantan(() => {}); }', 'h.fase = "fim"; h.fim = 1; if (h.mx) h.mx.at = 0; objetivo(); if (h.mx) MIS.cena(() => {}); else if (M().id === "adega") CENA.butantan(() => {}); }\n    else if (t === "e" && camp() && h.mx) MIS.escolhe(String(d[1]));');
rep('    if (CENA.on) CENA.fecha();\n', '    if (CENA.on) CENA.fecha();\n    if (MIS.cenaOn) MIS.fecha();\n');
rep('get cena() { return CENA.on; },', 'get cena() { return CENA.on || MIS.cenaOn; }, frente: (c) => { if (camp() && h.mx) MIS.frente(c); },\n    X: { diz, aviso, manda, conv, anf, net, jogadores, seta, setaBorda, objetivo, solta, venceu, chao, rodadaExtra, envia, D }, FALA,');
// quadrinho de abertura em todo capítulo que tiver páginas
rep('!d || d.map !== "adega") return false;', '!d || !HQ.tem(d.map)) return false;');
rep('!== "camp" || m.id !== "adega") return false;', '!== "camp" || !HQ.tem(m.id)) return false;');
rep('  let vivo = null, pend = null;\n', '  const paginas = (id) => Q[id] || MIS.quadros(id);\n  let vivo = null, pend = null;\n');
rep('    const L = Q[m.id], el = $("hiHq");', '    const L = paginas(m.id), el = $("hiHq"), novo = !Q[m.id], mi = MAPS.indexOf(m), im = [];');
rep('    try { url = scenePreview(S.mi, 960, 540).toDataURL("image/jpeg", 0.85); } catch (e) {}\n    const fecha', '    if (!novo) try { url = scenePreview(S.mi, 960, 540).toDataURL("image/jpeg", 0.85); } catch (e) {}\n    const fecha');
rep('      const q = L[i];\n      el.innerHTML = `<div class="hqBox">', '      const q = L[i], bg = novo ? (im[i] || (im[i] = MIS.pagina(mi, q))) : url;\n      el.innerHTML = `<div class="hqBox">');
rep('<div class="hqQ" style="background-image:url(${url});background-position:${Math.round(q.ox * 100)}% 60%">', '<div class="hqQ${novo ? " hqN" : ""}" style="background-image:url(${bg})${novo ? "" : `;background-position:${Math.round(q.ox * 100)}% 60%`}">');
rep('  return { abre, rede };\n})();\n\n// ---------- cena do capítulo 1', '  return { abre, rede, tem: (id) => !!paginas(id) };\n})();\n\n// ---------- cena do capítulo 1');

// ---------- jogo ----------
// chefe por capítulo: o Capitão morre no 5, e do 6 em diante quem aparece é o Observador
rep('function bossLevel(n2) {\n  const B = CONFIG.boss;\n', 'function bossLevel(n2) {\n  const B = CONFIG.boss, hq = window.MIS && !attractMode() ? MIS.qual(n2) : undefined;\n  if (hq !== undefined) return hq ? (n2 >= 14 ? 2 : 1) : 0;\n');
rep('  if (S.round === CONFIG.cap.wave || S.round >= CONFIG.boss.final) return spawnCapitao();', '  const hq = window.MIS ? MIS.qual(S.round) : undefined;\n  if (hq !== undefined ? hq === "cap" : S.round === CONFIG.cap.wave || S.round >= CONFIG.boss.final) return spawnCapitao();');
rep(': n2 === CONFIG.cap.wave ? "O CAPIT\\xC3O', ': (window.MIS && MIS.qual(n2) !== undefined ? MIS.qual(n2) === "cap" : n2 === CONFIG.cap.wave) ? "O CAPIT\\xC3O');
rep('  COOP.drawTags(g);\n  ONL.drawSays(g);\n', '  if (window.HIST && HIST.frente) HIST.frente(g);\n  COOP.drawTags(g);\n  ONL.drawSays(g);\n');

// ---------- estilo ----------
rep('.hqTx{position:absolute;', '.hqQ.hqN{background-size:cover;background-position:center;filter:none;animation:none}\n#hiObj{max-width:min(94vw,620px);text-align:center}\n#hiObj .hiDica{display:block;font:600 11.5px/1.3 system-ui,sans-serif;letter-spacing:0;color:#d8d2c0;white-space:normal;text-shadow:1px 1px 0 #000}\n#hiObj .hiSin{display:inline-flex;gap:2px;align-items:flex-end;margin-left:8px;height:13px}#hiObj .hiSin s{width:4px;background:#3a3646}#hiObj .hiSin s.on{background:#7dff6a}\n.ceEsc{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:flex;flex-direction:column;gap:10px;align-items:center;padding:16px 22px;background:rgba(10,8,16,.92);border:3px solid #000;box-shadow:0 0 0 2px #ffd84a;color:#ffd84a;font-family:var(--fy,inherit)}\n.ceEsc.hidden{display:none}.ceEsc b{font-size:18px;letter-spacing:1px}.ceEsc button{min-width:260px;min-height:44px}\n.hqTx{position:absolute;');
rep('@media (max-height:420px){.hqTx{', '@media (max-height:420px){#hiObj .hiDica{font-size:10px}.hqTx{');

// ---------- módulos e mapas (depois de todos os módulos MAPA) ----------
const fim = s.lastIndexOf('</script>');
let bloco = '\n/* ==== v29.94: capítulos 2 a 7 ==== */\n' + le('missoes.js') + le('missao.js') + 'for (const id in CAPS) HIST.FALA[id] = CAPS[id].falas;\n';
for (const id of ['lava', 'quadra', 'laje', 'cristo', 'copa', 'lapa']) bloco += 'MAPA.campanha("' + id + '", ' + JSON.stringify(JSON.parse(le('mapas/' + id + '.json'))).replace(/</g, '\\u003c') + ');\n';
s = s.slice(0, fim) + bloco + s.slice(fim);

const m = s.match(/QZ_VERSION='([\d.]+)'/);
s = s.split("QZ_VERSION='" + m[1] + "'").join("QZ_VERSION='" + V + "'");
s = s.replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='Campanha: capítulos 2 a 7 refeitos, com mapas novos, missões próprias e cenas da história'");
// a mesa de upgrade (v29.93) também foge dos lugares de usar das missões
rep('for (const q of Object.values(HIST.lugares(m))) if (no(q.y))', 'for (const q of window.MIS && MIS.usar(m) || Object.values(HIST.lugares(m))) if (no(q.y))');
rep('for (const q of Object.values(HIST.lugares(m))) if (q.y === G0) occ.push', 'for (const q of window.MIS && MIS.usar(m) || Object.values(HIST.lugares(m))) if (q.y === G0) occ.push');
// a Lapa nova já traz as peças da frente; as automáticas ocupavam o pouco chão livre da mesa de upgrade
rep('for (const [id, f] of daSala(FRENTE, m, r) || []) {', 'for (const [id, f] of m.id === "lapa" && m.criador ? [] : daSala(FRENTE, m, r) || []) {');
// legenda da cena dentro da tarja preta, sem cruzar a borda
rep('.ceSub{position:absolute;left:50%;bottom:calc(var(--sab,0px) + 6vh)', '.ceSub{position:absolute;left:50%;bottom:calc(var(--sab,0px) + 9.6vh)');
fs.writeFileSync(F, s);
const sw = path.join(path.dirname(F), 'sw.js');
if (fs.existsSync(sw)) fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const CACHE = "qz-v[\d.]+";/, 'const CACHE = "qz-v' + V + '";'));
console.log('ok', m[1], '->', V);
