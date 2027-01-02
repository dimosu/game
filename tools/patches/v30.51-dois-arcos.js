// v30.51: revisão dos dois arcos. Aqui só o que mora no index.html; o resto está em noir/.
// Uso: node tools/patches/v30.51-dois-arcos.js index.html && node tools/noir/monta.js
const fs = require('fs'), F = process.argv[2] || 'index.html'; let s = fs.readFileSync(F, 'utf8');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw Error(n + ' ocorrências: ' + a); s = s.replace(a, () => b); };
rep("const QZ_VERSION='30.50';", "const QZ_VERSION='30.51';");
rep('const QZ_NOTE="Corrigido: depois de sair de São Paulo pela pausa, o personagem caía sem parar nos outros mapas.";', 'const QZ_NOTE="Parada com loja antes de cada chefe, chefes no lugar deles, painel do metrô para resolver e São Paulo refeito (beta).";');
// o bonde não atravessa mais as casas vizinhas: sai do ponto, recua até uma ponta da linha, varre a rua até a outra, freia e volta devagar
rep(`  const bondeX = () => { const a = x.d.arma, r = sala(a.salas[0]); return r.x0 - 90 + (r.x1 - r.x0 + 180) * (1 - x.tr / a.dur); };`,
`  const BONDE_M = 107, BONDE_P = 311, suaveB = (u) => u * u * (3 - 2 * u), limB = (u) => Math.max(0, Math.min(1, u));
  /** x do centro em px do jogo, v = sentido, z = 1 no meio da rua e 0 encostado no ponto, freia = força da freada */
  const bonde = (r, x, a) => {
    const e0 = r.x0 + BONDE_M, e1 = r.x1 - BONDE_M, po = r.x0 + BONDE_P;
    if (x && x.tr > 0) { const f = 1 - x.tr / a.dur; if (f < .2) { const u = suaveB(f / .2); return { x: po + (e0 - po) * u, v: -1, z: u, freia: 0 }; } const u = (f - .2) / .8; return { x: e0 + (e1 - e0) * suaveB(u), v: 1, z: 1, freia: limB((u - .72) / .2) }; }
    if (x && x.cd > 0) { const u = suaveB(limB((a.cd - x.cd - a.dur - 1.5) / 9)); return { x: e1 + (po - e1) * u, v: u > 0 && u < 1 ? -1 : 0, z: 1 - limB((u - .8) / .2), freia: 0 }; }
    return { x: po, v: 0, z: 0, freia: 0 };
  };
  const bondeX = () => { const a = x.d.arma; return bonde(sala(a.salas[0]), x, a).x; };`);
rep("if (Math.abs(z.x - bx) < 60 && z.y > G0 - 70", "if (Math.abs(z.x - bx) < 84 && z.y > G0 - 70");
rep("    cria, pausa, ronda, segura, alvo, hit, morte, chefe, update, frente, usar,", "    cria, pausa, ronda, segura, alvo, hit, morte, chefe, update, frente, usar, bonde,");
// painéis e terminais em primeira pessoa
{ const m = /<script (?:defer )?src="noir\/viagem\.js\?v=[^"]*"><\/script>/.exec(s); if (!m) throw Error('sem a tag de viagem.js'); rep(m[0], m[0].replace('viagem.js', 'puzzle.js') + m[0]); }
// última parada antes do chefe: loja sem relógio, e sair dela chama o chefe (noir/prechefe.js)
{ const m = /<script (?:defer )?src="noir\/arena\.js\?v=[^"]*"><\/script>/.exec(s); if (!m) throw Error('sem a tag de arena.js'); rep(m[0], m[0].replace('arena.js', 'prechefe.js') + m[0]); }
rep("  S.bossT = 2.5;", "  S.bossT = 2.5; S.preOk = 0; if (window.PRECHEFE) PRECHEFE.zera();");
rep("(!S.player.dead || ONL.anyUp())) {\n    S.bossT -= dt;", "(!S.player.dead || ONL.anyUp())) {\n    if (window.PRECHEFE && PRECHEFE.segura(dt)) return;\n    S.bossT -= dt;");
rep("  if (S.buyPhase.active) {\n    if (!(window.ARM && ARM.segura", "  if (S.buyPhase.active) {\n    if (window.PRECHEFE && PRECHEFE.on) return;\n    if (!(window.ARM && ARM.segura");
rep("function skipPause(relogio) {\n  if (!S.buyPhase.active || S.wait) return;", "function skipPause(relogio) {\n  if (!S.buyPhase.active || S.wait) return;\n  if (window.PRECHEFE && PRECHEFE.on) { if (relogio !== 1) PRECHEFE.adianta(); return; }");
rep("  UI.shopExit();\n}", "  UI.shopExit();\n  if (window.PRECHEFE && PRECHEFE.on) PRECHEFE.fim();\n}");
rep('$("bSkip").innerHTML = `ADIANTAR', '$("bSkip").innerHTML = window.PRECHEFE && PRECHEFE.on ? "ENFRENTAR O CHEFE \\u25B6" : `ADIANTAR');
rep('$("shGo").innerHTML = pausaPresa()', '$("shGo").innerHTML = window.PRECHEFE && PRECHEFE.on ? "ENFRENTAR O CHEFE \\u25B6" : pausaPresa()');
rep("  } else if (alive === 0 && (!S.bossLvl || S.bossSpawned)) {", "  } else if (alive === 0 && (!S.bossLvl || S.bossSpawned) && !(window.VILOES && VILOES.vem && VILOES.vem())) {");
// convidado: o tempo de volta do bonde começa junto com a varrida, senão ele pulava da ponta para o ponto
rep('{ x.tr = x.d.arma.dur; som(x.d.arma); }', '{ x.tr = x.d.arma.dur; x.cd = x.d.arma.cd; som(x.d.arma); }');
// FIM
fs.writeFileSync(F, s); console.log('v30.51 ok');
