// v29.96: PERSONAGEM na sala online (sem sair dela) e ARMÁRIO de armas na pausa da partida.
// Módulo em v29.94-armario-sala/modulo.js; aqui ficam as trocas na sala (ONL), nos bonecos e no armário.
// Roda depois do v29.89-sair-pc.js (v29.91). Uso: node tools/patches/v29.94-armario-sala.js index.html [versão-nova]
const fs = require('fs'), path = require('path');
const F = process.argv[2], V = process.argv[3] || '29.96';
let s = fs.readFileSync(F, 'utf8');
const rep = (a, b) => {
  const n = s.split(a).length - 1;
  if (n !== 1) throw new Error(`esperava 1 ocorrência, achei ${n}: ${a.slice(0, 100)}`);
  s = s.replace(a, () => b);
};
if (s.includes('id="lbPers"')) throw new Error('a v29.96 já está neste index.html');

// ---------- sala ----------
rep('<button class="btn alt yo" id="lbBack">SAIR DA SALA</button>',
  '<div class="lbTopo"><button class="btn yo" id="lbPers">PERSONAGEM</button><button class="btn alt yo" id="lbBack">SAIR DA SALA</button></div>');
rep('d.onclick = () => { if (!mb.me) PROFILE.open(mb.name); };',
  'd.onclick = () => { if (mb.me) vestiario(); else PROFILE.open(mb.name); };\n        if (mb.me) d.title = "Trocar o personagem";');

// visual de cada um: o meu sai do aparelho, o dos outros chega na hora pela mensagem "lk" (o servidor só sabe depois que o save sobe)
rep('  // ================================================================ sala\n  function pollSoon()',
`  // ================================================================ visual na sala (v29.96)
  const LKT = 8000; // repete de tempos em tempos para quem acabou de entrar
  function lkLimpa(d) {
    const o = { n: String(d.n || "").slice(0, 32), look: {}, eq: {}, tint: {} }, L = d.look || {}, Q = d.eq || {}, C = d.tint || {};
    for (const k of ["skin", "eyes", "hairStyle", "hairColor", "body"]) o.look[k] = L[k] | 0;
    for (const s of LOOK.SLOTS) {
      const k = Q[s];
      if (typeof k !== "string" || k.length > 48) continue;
      o.eq[s] = k;
      if (typeof C[k] === "string" && LOOK.tintOk(k, C[k])) o.tint[k] = C[k];
    }
    return o;
  }
  const lkMeu = (n) => lkLimpa({ n, look: SAVE.d.look, eq: SAVE.d.eq, tint: SAVE.d.tint });
  /** Põe em cada pessoa da lista o visual mais novo que este aparelho conhece. */
  function lkVeste(M) {
    for (const m of M || []) {
      const o = m.slot === st.me ? SAVE.d.look && SAVE.d.eq && lkMeu(m.name) : (st.lk || {})[m.slot];
      if (o && o.n === m.name) { m.look = o.look; m.eq = o.eq; m.tint = o.tint; }
    }
  }
  function lkRecebe(who, d) {
    if (who == null || who === st.me || !d || typeof d !== "object") return;
    (st.lk = st.lk || {})[who] = lkLimpa(d);
    if (st.L) lkVeste(st.L.members);
    lkVeste(st.members); // partida começando: os bonecos saem desta lista
    paint();
  }
  function lkManda(ja) {
    const me = st.L && st.L.members.find((m) => m.slot === st.me);
    if (!me || st.L.members.length < 2 || !SAVE.d.look) return;
    const d = lkMeu(me.name), j = JSON.stringify([d, st.L.members.map((m) => m.slot + m.name)]);
    if (!ja && j === st.lkJ && now() - st.lkT < LKT) return;
    st.lkJ = j; st.lkT = now();
    send(-1, { k: "lk", d });
  }
  /** Abre o personagem sem sair da sala. Quem estava pronto deixa de estar, para a partida não começar no meio da troca. */
  function vestiario() {
    if (!st.id || !st.L || S.mode !== "menu" || !window.VST || !$("lbCount").classList.contains("hidden")) return;
    try { SFX.swap && SFX.swap(); } catch (e) {}
    const me = st.L.members.find((m) => m.slot === st.me);
    if (!isHost() && me && me.ready) setReady(false);
    st.vest = 1;
    VST.open("lobby");
  }
  /** Voltou do personagem: mostra e manda o visual novo. */
  function trocou() {
    if (st.L) lkVeste(st.L.members);
    lkManda(1);
    paint();
  }
  // a partida começou com a tela do personagem aberta: guarda o que foi vestido e volta para a sala
  function lkFecha() {
    if (!st.vest) return;
    if (VST.ui.on) VST.close(true);
    else if (!$("creator").classList.contains("hidden")) $("lkOk").click();
    st.vest = 0;
    UI.show("lobbyScr");
  }
  // ================================================================ sala
  function pollSoon()`);
rep('      case "say": showSay(who, m.d); break;\n', '      case "say": showSay(who, m.d); break;\n      case "lk": try { lkRecebe(who, m.d); } catch (e) { console.warn("visual online", e); } break;\n');
rep('      onSignals(L.signals);\n      keepLinks();\n', '      onSignals(L.signals);\n      keepLinks();\n      try { lkVeste(L.members); if (S.mode === "menu") lkManda(); } catch (e) { console.warn("visual online", e); }\n');
rep('    st.started[st.id] = d.gen;\n    const mi =', '    st.started[st.id] = d.gen;\n    try { lkFecha(); } catch (e) { console.warn("personagem na sala", e); }\n    const mi =');
rep('st.cm = null; st.cmId = "";\n    if (S.mode === "menu")', 'st.cm = null; st.cmId = "";\n    st.lk = {}; st.lkJ = ""; st.vest = 0;\n    if (S.mode === "menu")');
rep('puppets, tickRemote, zNew,', 'vestiario, trocou, puppets, tickRemote, zNew,');

// tinta spray do parceiro (antes a roupa pintada aparecia sem a tinta para os outros)
rep('E = LOOK.eqItems(eq, sl);', 'E = LOOK.eqItems(eq, sl, m.tint);');
rep('JSON.stringify(m.look || {}) + JSON.stringify(m.eq || {}) + "|" + scale', 'JSON.stringify(m.look || {}) + JSON.stringify(m.eq || {}) + JSON.stringify(m.tint || {}) + "|" + scale');

// boneco do parceiro: a folha guardada era por vaga e nome, então a segunda partida saía com a roupa da primeira
rep('    if (LK[id]) return LK[id];\n', '    const sig = /^net:/.test(id) ? JSON.stringify([lk, eq]) : "";\n    if (LK[id] && LK[id].sig === sig) return LK[id];\n');
rep('key: "bot:" + id, pending:', 'key: "bot:" + id + sig, sig, pending:');

// ---------- armário ----------
rep('if (ui.from === "shop") { try { UI.shopRender(); } catch (e) {} } else UI.show(ui.from === "profile" ? "profile" : "title");',
  'if (ui.from === "shop") { try { UI.shopRender(); } catch (e) {} } else UI.show(ui.from === "pause" ? S.mode === "pause" ? "pause" : null : ui.from === "profile" ? "profile" : "title");');
rep('.classList.toggle("hidden", !a || ui.from === "shop"))', '.classList.toggle("hidden", !a || ui.from === "shop" || ui.from === "pause"))');

rep('</script>\n</body>\n</html>', '\n' + fs.readFileSync(path.join(__dirname, 'v29.94-armario-sala/modulo.js'), 'utf8') + '</script>\n</body>\n</html>');
const de = s.match(/const QZ_VERSION\s*=\s*['"]([\d.]+)['"]/)[1];
s = s.replace(/(const QZ_VERSION\s*=\s*)['"][\d.]+['"]/, `$1'${V}'`).replace(/const QZ_NOTE='[^']*'/, "const QZ_NOTE='Troque o personagem dentro da sala online e a skin das armas no meio da partida, na pausa'");
fs.writeFileSync(F, s);
const W = path.join(path.dirname(path.resolve(F)), 'sw.js');
fs.writeFileSync(W, fs.readFileSync(W, 'utf8').replace(/qz-v[\d.]+/, 'qz-v' + V));
console.log('ok', de, '->', V);
