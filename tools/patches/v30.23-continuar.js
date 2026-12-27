/* v30.23: tela de CONTINUAR A HISTÓRIA no fim do capítulo, e o modo história rende mais XP e XP do passe.
   Uso, na raiz: node tools/patches/v30.23-continuar.js index.html [versão]   e depois: node tools/noir/monta.js
   A tela é noir/continua.js. Os números que valem são os do servidor (meta_config.story_*, supabase/migrations/v30_23_historia_rende_mais.sql);
   CONFIG.meta.story é a mesma conta para quem joga sem conta. */
const fs = require("fs"), alvo = process.argv[2] || "index.html", V = process.argv[3] || "30.23"; let s = fs.readFileSync(alvo, "utf8");
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error("esperava 1, achei " + n + ": " + a.slice(0, 90)); s = s.replace(a, () => b); };
s = s.replace(/const QZ_VERSION='[^']*';/, () => "const QZ_VERSION='" + V + "';").replace(/const QZ_NOTE=(["']).*?\1;/, () => 'const QZ_NOTE="Terminou o capítulo, é só tocar em CONTINUAR A HISTÓRIA. E o modo história agora rende mais XP e mais XP do passe.";');
rep(`    xpWave: 45,
    xpKill: 2,
`, `    xpWave: 45,
    xpKill: 2,
    story: { mult: 1.25, xp: 250 }, // modo história: XP x mult, e mais xp no capítulo completo (igual a meta_config.story_* no servidor)
`);
// ---------- servidor ----------
rep(`    startRun(map) {
      st.run = null;
      st.t0 = performance.now();
      if (DEV.on || MAPA_ON || !ses || !st.profile) return;
`, `    startRun(map) {
      const v = st.volta && st.volta.map === map ? st.volta : null; // volta do checkpoint: a mesma partida continua valendo
      st.volta = null;
      st.run = null;
      st.t0 = performance.now() - (v ? v.seg * 1e3 : 0);
      if (DEV.on || MAPA_ON || !ses || !st.profile) return;
      if (v) return void rpc("resume_run", { p_run: v.run, p_map: map }).then((id) => { if (id !== v.run) st.t0 = performance.now(); st.run = id; }, () => { st.run = v.run; });
`);
rep(`p_heads: o.heads | 0, p_night: !!o.night })`, `p_heads: o.heads | 0, p_night: !!o.night, p_story: o.story | 0 })`);
// ---------- fim de partida ----------
rep(`coins = Math.round(S.round * C.coinsWave + S.stats.kills * C.coinsKill) + (win ? W_.coins : 0), xp = Math.round(S.round * C.xpWave + S.stats.kills * C.xpKill) + (win ? W_.xp : 0), lv0`,
  `hist = hiModo === "camp" && !(window.MISSOES && MISSOES.A), coins = Math.round(S.round * C.coinsWave + S.stats.kills * C.coinsKill) + (win ? W_.coins : 0), xp0 = Math.round(S.round * C.xpWave + S.stats.kills * C.xpKill), xp = hist ? Math.round(xp0 * C.story.mult) + (win ? C.story.xp : 0) : xp0 + (win ? W_.xp : 0), lv0`);
rep(`D.level, xp0 = D.xp;
    const wasWon`, `D.level, xpAnt = D.xp;
    const wasWon`);
rep(`(ups ? 0 : xp0 / lvlNeed(lv0) * 100)`, `(ups ? 0 : xpAnt / lvlNeed(lv0) * 100)`);
rep(`heads: S.stats.head, night: S.period === "noite" }).then((r) => {`, `heads: S.stats.head, night: S.period === "noite", story: hist ? win ? 2 : 1 : 0 }).then((r) => {`);
rep(`      LOOT.add("pass", r.pass_xp | 0);
      if (r.box)`, `      LOOT.add("pass", r.pass_xp | 0);
      if (window.CONTINUA) CONTINUA.bonus(r.story_xp, r.story_pass);
      if (r.box)`);
rep(`" XP de passe" + (r.pass_base`, `" XP de passe" + (r.story_xp || r.story_pass ? " (bônus da história: +" + (r.story_xp | 0) + " XP e +" + (r.story_pass | 0) + " no passe)" : "") + (r.pass_base`);
rep("`Capítulo completo: ${m.name}. B\\xF4nus: +${W_.coins} moedas.`", "`Capítulo completo: ${m.name}.` + (srv ? \"\" : ` B\\xF4nus: +${W_.coins} moedas.`)"); // com conta quem paga é o servidor, e ele não dá esse bônus de moedas
rep(`    $("shop").classList.add("hidden");
    UI.show("over");
  }
};`, `    $("shop").classList.add("hidden");
    UI.show("over");
    // capítulo vencido: depois de ITENS RECEBIDOS vem a tela de seguir a história, por cima do relatório
    if (win && hist && nx && window.CONTINUA && CONTINUA.abre(mi) && !srv) CONTINUA.bonus(xp - xp0, 0);
  }
};`);
rep(`  $("bProx").classList.add("hidden");
  $("hud").classList.add("hidden");
  S.mi = mi;
  if (window.HIST) HIST.escolhe("camp"); // o fim do capítulo limpa o modo; sem isto a próxima abriria como sobrevivência
  if (window.HIST && HIST.antes(roulette)) return;
  roulette();
`, `  CONTINUA.joga(mi);
`);
rep(`$("bProx").textContent = "PRÓXIMA MISSÃO";`, `$("bProx").textContent = "CONTINUAR";`);
rep(`id="bProx">PRÓXIMA MISSÃO<`, `id="bProx">CONTINUAR<`);
rep(`    if (id !== "creator" && window.PROVADOR && PROVADOR.criando) PROVADOR.larga();
`, `    if (id !== "creator" && window.PROVADOR && PROVADOR.criando) PROVADOR.larga();
    if (id !== "over" && window.CONTINUA) CONTINUA.fecha();
`);
// CONTINUAR do menu: refaz ao mostrar o menu e quando o progresso da conta chega da nuvem (SAVE.adopt)
rep(`  refresh() {
    const D = SAVE.d;
    $("tCoins")`, `  refresh() {
    if (window.CHECK && CHECK.botao) CHECK.botao();
    const D = SAVE.d;
    $("tCoins")`);
// ---------- quem escolhe o modo fica sabendo ----------
rep(`sel.modo === "inf" ? " Sem limite de onda: depois da 20 fica mais difícil a cada onda." : ok`, `sel.modo === "inf" ? " Sem limite de onda: depois da 20 fica mais difícil a cada onda." : " A história rende mais XP e mais XP do passe." + (ok`);
rep(`" Vença este capítulo na campanha pra liberar o modo infinito deste mapa."}</div>\``, `" Vença este capítulo na campanha pra liberar o modo infinito deste mapa.")}</div>\``);
rep(`"Capítulo da história, com o seu personagem."`, `"Capítulo da história, com o seu personagem. Rende mais XP e mais XP do passe."`);
rep(`(bPlay|bResume|bProx|bAgain|`, `(bPlay|bResume|hsGo|bProx|bAgain|`);
{ const m = /<script src="noir\/checkpoint\.js(\?v=[^"]*)"><\/script>/.exec(s); if (!m) throw new Error("sem checkpoint.js"); if (!s.includes("noir/continua.js")) rep(m[0], m[0] + '<script src="noir/continua.js' + m[1] + '"></script>'); }
fs.writeFileSync(alvo, s); console.log("ok ->", V, "(agora: node tools/noir/monta.js)");
