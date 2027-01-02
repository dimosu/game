// UM CHEFE POR FASE: Seu Ademir (adega), Moacir Desmanche (lava-rápido), Toninho Recibo (quadra), O Observador (laje),
// Capitão Brito (Cristo), O Afogado (Copacabana), Rei Momo e o Dono do Escuro (Lapa). Nenhum se repete na campanha.
// Cada um tem uma regra que se descobre jogando. Entram pela porta do cinema (CINE.chefe) e saem com conversa (CINE.trava).
"use strict";
window.VILOES = (() => {
  const K = 90 / 62, R = Math.random, rnd = (a, b) => a + R() * (b - a), cl = (v, a, b) => Math.max(a, Math.min(b, v)); let V = null, id = "", num = 0;
  // corpo = o mais perto que já existe; troca quando a folha do Codex chegar
  const CORPO = { adega: "pedreiro", lava: "mutante", quadra: "civil", copa: "torcedor", lapa: "brutao" }, NOMES = ["Marlene, casa quatro.", "Seu Osvaldo, dos fundos.", "Os gêmeos da vinte e dois.", "Cátia do salão. Febre aos seis.", "Edson, cozinheiro.", "Dona Zuleide. Assinou com o dedo."];
  const diz = (q, t) => { try { HIST.X.diz(q, t, 1); } catch (e) {} }, fora = (l) => { const p = S.player, m = M(), meia = VW / 2 + 40, a = p.x + l * meia; return cl(a, m.inner[0] + 20, m.inner[1] - 20); };
  const nasce = (x, v, hp) => { const z = spawnZombie({ x, y: 322 }, "in", v); if (!z) return null; z.x = x; z.y = z.gy = 322; z.saiu = null; z.emerge = 0; z.state = "in"; z.bar = null; if (hp) z.hp = z.maxHp = hp; return z; };
  const naVista = (x) => Math.abs(x - (S.cam.x + VW / 2)) < VW / 2 + 14;
  // ---------- quem manda em cada fase ----------
  const DE = { adega: "adega", lava: "lava", quadra: "quadra", laje: "obs", cristo: "cap", copa: "copa", lapa: "lapa" }, RODA = ["adega", "agente1", "lava", "quadra", "obs", "mecha", "copa", "agente2", "cap", "lapa"], SC = { adega: 1.24, lava: 1.18 };
  /** campanha: o chefe da fase. Sobrevivência: a cada chefe, um diferente, começando pelo da casa */
  function tipo(n) { const mz = window.MISSOES && MISSOES.tipo(); if (mz) return mz; const cz = MAPA_ON && M().criador, q = cz && cz.ondas && cz.ondas.quem; /* mapa do criador: o chefe que o autor escolheu */ if (q && q !== "nenhum") return { capitao: "cap", observador: "obs" }[q] || q; const m = M().id; if (window.HIST && HIST.camp()) return m === "lapa" ? "" : DE[m] || "obs"; const i = Math.max(0, RODA.indexOf(DE[m] || "obs")); return RODA[(i + Math.max(0, Math.round(n / 7) - 1)) % RODA.length]; }
  function nome(n) { const k = tipo(n); if (!k) return "O DONO DO ESCURO"; if (k === "obs") return "O OBSERVADOR"; if (k === "cap") return "O CAPITÃO BRITO"; if (/^agente/.test(k)) return k === "agente1" && window.HIST && HIST.camp() ? "HOMEM DE TERNO" : "AGENTE 000"; if (k === "mecha") return "GUARÁ-01"; return ROTEIRO[k].vilao.nome; }
  function chama(k) { if (/^agente/.test(k)) return AGENTE.chama(+k.slice(-1)); if (k === "mecha") return MECHA.chama(); const d = ROTEIRO[k] && ROTEIRO[k].vilao; if (!d) return null; id = S.runId + M().id; comeca(d, M(), k); if (!V) return null; const z = V.z; z.premio = 1; S.boss = z; S.bossSpawned = 1; z.seen = 1; try { UI.bossShow(z); } catch (e) {} return z; }
  /** o salto do Observador: agacha, sobe por cima dos telhados, a luz vermelha procura quem joga e ele cai em cima */
  function salto(q, p, dt) {
    if (!q.step) { q.step = 1; q.vs = 0; q.fx = 0; } const t = q.vs += dt; q.vx = 0; q.bt = 9;
    if (t < .42) { q.anim = "Idle"; q.agach = t / .3; q.face = Math.sign(p.x - q.x) || 1; return; }
    if (t < .86) { if (q.fx < 1) { q.fx = 1; q.agach = 0; S.cam.shake = Math.max(S.cam.shake, 4); try { SFX.whoosh(true); } catch (e) {} } q.alto = 460 * Math.pow((t - .42) / .44, 1.25); q.emerge = t > .5 ? .5 : 0; return; }
    if (t < 1.75) { q.alto = 460; q.emerge = .5; if (t < 1.42) { const l = p.x + (p.vx || 0) * .12; q.x += (l - q.x) * (1 - Math.exp(-dt * 7)); } else if (q.fx < 2) { q.fx = 2; const y = p.gy != null ? p.gy : p.y; q.y = q.gy = y; q.plat = p.plat || null; } q.mira = { x: q.x, k: cl((t - .86) / .89, 0, 1) }; return; }
    if (t < 1.95) { q.alto = 460 * (1 - Math.pow((t - 1.75) / .2, 2)); q.emerge = .5; q.mira = { x: q.x, k: 1 }; return; }
    if (q.fx < 3) { q.fx = 3; q.alto = 0; q.emerge = 0; q.mira = null; PONTE.pousa(q); if (Math.abs(p.x - q.x) < 36 && Math.abs(p.y - q.y) < 44) hurtActor(p, bossDmg("leap"), Math.sign(p.x - q.x || 1) * 260); }
    q.agach = cl(1.4 - (t - 1.95) / .5, 0, 1); q.face = Math.sign(p.x - q.x) || 1; if (t > 2.65) { q.agach = 0; q.alto = 0; q.bs = "stalk"; q.bt = .7; q.step = 0; q.hitDone = 0; q.tell = 0; }
  }
  /** antenas do Rei Momo: uma por trecho do mapa e uma em cada andar de cima. Nenhuma nasce na frente de quem joga */
  function antenas(m) {
    const { a, b, fecha } = ARENA.area(V.z), L = b - a, r = m.rooms || [], AR_ = fecha && { x0: a, x1: b }, pts = AR_ ? [.1, .36, .64, .9].map((u) => [AR_.x0 + (AR_.x1 - AR_.x0) * u, 322]) : r.length > 2 ? r.map((q) => [(q.x0 + q.x1) / 2 + (q.i % 2 ? 90 : -90), 322]) : [.07, .24, .42, .6, .78, .94].map((u) => [a + L * u, 322]);
    for (const p of m.plats) if (p.andar && !p.st && (p.x1 + p.x2) / 2 > a + 24 && (p.x1 + p.x2) / 2 < b - 24) pts.push([(p.x1 + p.x2) / 2, p.y]); /* só no andar que fica dentro da arena: antena fora dela segurava a vida do chefe para sempre */
    for (let [x, y] of pts) {
      const cheio = [].concat(m.buys || [], m.perks || [], m.perksFull || [], m.stallSpots || [], m.box ? [m.box] : [], m.mesa ? [m.mesa] : [], (m.doors || []).map((d) => ({ x: d.x, y: d.y }))).filter((o) => o && Math.abs(o.y - y) < 50), pl = m.plats.find((p) => p.andar && !p.st && p.y === y), livre = (v) => (!pl || v > pl.x1 + 16 && v < pl.x2 - 16) && !cheio.some((o) => Math.abs(o.x - v) < 62); for (let k = 0; k < 40; k++) { const v = x + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 14; if (livre(v)) { x = v; break; } }
      if (!fecha && naVista(x) && y > 300) { const c = S.cam.x + VW / 2, l = x < c ? -1 : 1, d = VW / 2 + 44; x = c + l * d; if (x < a + 24 || x > b - 24) x = c - l * d; } x = cl(x, a + 24, b - 24);
      const q = nasce(x, "ze2", Math.round(zHP(S.round) * 2.2)); if (!q) continue; q.y = q.gy = y; q.vil = "antena"; q.capa = 1; q.w = 26; q.h = 62; q.nome = "ANTENA"; q.state = "in"; q.emerge = 0; V.bat.push(q);
    } V.nt = V.bat.length; let ab = 0; if (!fecha) for (const d of m.doors || []) if (!S.opened[d.id]) { S.opened[d.id] = 1; ab = 1; } if (ab) try { SFX.porta ? SFX.porta() : SFX.clang(); } catch (e) {}
  }
  /** a antena viva mais perto de quem joga */
  const antena = () => { const p = S.player; let r = null, d = 1e9; if (V) for (const b of V.bat) if (b.state !== "dead") { const e = Math.abs(b.x - p.x) + Math.abs(b.y - p.y) * 2; if (e < d) { d = e; r = b; } } return r; };
  function comeca(d, m, k = m.id) {
    const p = S.player, lr = k === "adega" && window.PORTAO && PORTAO.limite(), l = lr ? (p.x - lr[0] > 260 ? -1 : 1) : p.x > (m.inner[0] + m.inner[1]) / 2 ? -1 : 1, z = nasce(lr ? cl(fora(l), lr[0] + 20, lr[1] - 20) : fora(l), CORPO[k], Math.round(zHP(S.round) * (S.round >= 14 ? 30 : 13))); if (!z) return; if (lr) z._lim = lr; else if (wallBetween(z.x, p.x, p.gy != null ? p.gy : p.y)) { const q = lugarPerto(p, l, VW / 2 + 40, 20); if (Math.abs(q.y - 322) < 4) poeNo(z, q); } z.vil = k; if (SC[k]) z.sc = SC[k]; z.nome = d.nome; z.elite = 0; z.ab = null; z.scale = z.scale || 1; V = { z, d, id: k, esc: 1, st: "anda", tq: 0, pn: [], placa: 3, t: 0, cd: 3, lendo: 0, dor: 0, quebra: 0, mare: 0, mt: 0, agarra: 0, sol: 0, bat: [], tum: 0 };
    if (k === "lapa") antenas(m); if (k === "adega") { if (PONTE.trazChefe) PONTE.trazChefe(z); ADEMIR.arma(V); }
    CINE.chefe(z, d.nome, d.sub, HIST.camp() ? d.falas : null);
  }
  /** no começo do update: decide a entrada e a saída. Nunca para o mundo por conta própria */
  const vem = () => { const d = window.ROTEIRO && ROTEIRO.lapa && ROTEIRO.lapa.vilao; return !!(d && M().id === "lapa" && window.HIST && HIST.camp() && S.round === d.onda && !passo.feito && !V); };
  function passo(dt) { CHEFEON.passo(dt); if (window.DESPEDIDA) { DESPEDIDA.vigia(); if (DESPEDIDA.c) return; } if (window.DUVIDA) DUVIDA.passo(dt); if (window.HUMANO) HUMANO.passo(dt); if (window.RESPEITO) RESPEITO.passo(dt); if (window.GOLPES) GOLPES.passo(dt); if (window.ESTILO) ESTILO.passo(dt); if (window.LENTE) LENTE.passo(dt); if (window.ARENA) ARENA.passo(dt); if (window.MOTIVO) MOTIVO.passo(dt); if (window.MISSOES) MISSOES.passo(dt); if (window.AGENTE) AGENTE.passo(dt); if (window.MECHA) MECHA.passo(dt); if (window.GSOM) GSOM.passo(dt); if (window.LOJISTAS) LOJISTAS.passo(dt); if (window.FERIDAS) FERIDAS.passo(dt);
    if (CHEFEON.guest()) { if (V && CHEFEON.roda() && !CINE.on) { V.t += dt; if (V.id === "lava") pneus(dt); if (V.id === "adega") ADEMIR.discos(dt); } return; }
    if (!CHEFEON.roda() || !window.HIST || window.ETAPA && ETAPA.on || !HIST.camp() && !V) return; const m = M(), d = window.ROTEIRO && ROTEIRO[m.id] && ROTEIRO[m.id].vilao, k = S.runId + m.id; if (id !== k) { id = k; V = null; passo.feito = 0; } if (!d || CINE.on) return;
    if (!V) { /* só depois da horda inteira e da última parada */ if (vem() && !S.buyPhase.active && !S.player.dead && S.round === d.onda && S.spawned >= S.toSpawn && !S.zs.some((q) => q.state !== "dead") && !(window.PRECHEFE && PRECHEFE.segura(dt))) { passo.feito = 1; comeca(d, m); } return; }
    const z = V.z; V.t += dt; if (V.caiu) { if (V.caiu > 0 && (V.caiu -= dt) <= 0) { V.caiu = -1; } V.mare = Math.max(0, V.mare - dt * .5); return; }
    if (z.state === "dead" || !S.zs.includes(z)) { V.caiu = 1.3; V.agarra = 0; V.pn = []; if (z.premio) { z.premio = 0; try { bossDefeated(z); } catch (e) { console.error("chefe", e); } } for (const b of V.bat) if (b.state !== "dead") hurtZ(b, 1e9, false, "boom", 1); return; }
    if (V.id === "lava") pneus(dt); if (V.id === "copa") { V.mt += dt; const alta = V.mt % 17 < 8.5; if (alta !== V.alta) { V.alta = alta; CINE.som.toca(alta ? "assobio2" : "arrasta"); if (!V.disse && alta) { V.disse = 1; diz("DUDA", "Na água ele é forte! Espera a maré baixar!"); } } V.mare = cl(V.mare + (alta ? dt * .7 : -dt * .7), 0, 1); }
    if (V.id === "lapa") { const n = V.bat.filter((b) => b.state !== "dead").length; if (n !== V.n) { const antes = V.n; V.n = n; if (antes && n < antes) CINE.som.grava("antena", .95); if (!antes) diz("JUNINHO", "Bala não segura ele! Tem antena em volta dele! Derruba todas!"); else if (n) diz(n % 2 ? "JUNINHO" : "LUANA", n === 1 ? "Só falta uma!" : n === V.nt - 1 ? "Uma caiu! A armadura dele travou!" : "Faltam " + n + "!"); else diz("JUNINHO", "Acabou o sinal! A armadura travou! Agora!"); if (antes && z.ex) { z.ex.falha = 1; S.cam.shake = 8; GOLPES.toca("batida"); } } }
  }
  // ---------- Moacir Desmanche: pneu em chamas rolando. Chute devolve; cada pneu devolvido arranca uma placa ----------
  function pneus(dt) {
    const p = S.player, z = V.z, m = M(), dele = !CHEFEON.guest();
    for (const o of V.pn) { if (!o.i) o.i = ++num;
      o.t += dt; if (o.y > 0 || o.vy) { o.vy -= 900 * dt; o.y += o.vy * dt; if (o.y <= 0) { o.y = 0; o.vy = Math.abs(o.vy) > 120 ? -o.vy * .35 : 0; } } o.x += o.v * dt; o.a -= o.v * K / 22 * dt; const d = Math.abs(o.x - p.x);
      const ch = dele && !o.volta && CHEFEON.chuta(o.x, 42); if (ch) { o.volta = 1; o.v = (Math.sign(z.x - ch.x) || ch.face) * 340; o.vy = 130; o.y = Math.max(o.y, 1); S.cam.shake = 4; CINE.som.toca("batida"); }
      if (!o.volta && !o.foi && d < 13 && p.y > 322 - 15 - o.y && !(p.dodgeT > 0)) { o.foi = 1; hurtPlayer(20, Math.sign(o.v) * 220); }
      if (dele && o.volta && Math.abs(o.x - z.x) < 22 && z.state !== "dead") { o.t = 99; S.cam.shake = 8; CINE.som.toca("batida"); PONTE.pousa(z); z.stun = 0; V.st = "tonto"; V.tq = 1.9; if (V.placa > 0) { V.placa--; diz("JUNINHO", V.placa === 2 ? "Isso! Arrancou uma placa! Faltam duas!" : V.placa ? "Mais uma! Chuta de volta!" : "Tá sem lataria! Senta o dedo!"); } hurtZ(z, z.maxHp * .07, false, "melee", Math.sign(o.v), z.x, z.y - 50); }
      if (o.x < m.inner[0] + 8 || o.x > m.inner[1] - 8) o.t = 99;
    }
    V.pn = V.pn.filter((o) => o.t < 7);
  }
  /** parede ou porta fechada entre o vilão e quem ele caça por meio segundo: some na fumaça e aparece do lado certo (como chefeParede no index). Golpe já começado termina antes */
  function parede(q, dt) {
    const p = S.player, y = p.gy != null ? p.gy : p.y, ag = q.vil === "agente"; if (!ag && (!V || q !== V.z) || p.dead || q.alto > 4 || q.queda || q.emerge > 0 || CINE.on || !(wallBetween(q.x, p.x, q.y) || wallBetween(q.x, p.x, y))) { q.paT = 0; return; }
    q.paT = (q.paT || 0) + dt; if (q.paT < .5 || !ag && (!/^(anda|busca)$/.test(V.st) || V.agarra > 0 || V.lendo > 0)) return;
    q.paT = 0; fumaca(q); poeNo(q, lugarPerto(p, Math.sign(q.x - p.x) || 1, 150, 20)); q.vx = 0; q.face = Math.sign(p.x - q.x) || 1; if (!ag) { V.st = "anda"; V.cd = Math.max(V.cd, .9); V.corta = Math.max(V.corta || 0, 4); } fumaca(q); try { SFX.summon(cl((q.x - S.cam.x) / VW * 2 - 1, -1, 1)); } catch (e) {}
  }
  const fumaca = (q) => { for (let i = 0; i < 22; i++) PONTE.G.part.push({ x: q.x * K + rnd(-20, 20), y: (322 - q.y) * K + rnd(4, 96), z: rnd(4, 22), s: rnd(5, 11), c: [.16, .15, .15], a: .6, vx: rnd(-34, 34), vy: rnd(6, 34), vida: rnd(.5, 1.1), cres: 12 }); };
  /** o chefe está entre um golpe e outro da regra dele? Só aí entra um golpe do repertório (luta.js) */
  const livre = (q) => { const s = q.ex && q.ex.st || ""; if (V.id === "adega") return V.st === "anda" && V.modo !== "bt"; if (V.id === "lapa") return s === "anda" && !q.ex.falha; if (s) return false; return V.id === "lava" ? V.st === "anda" : V.id === "quadra" ? !(V.lendo > 0) : !(V.agarra > 0); };
  /** corpo do vilão a cada passo. true = eu mando, o jogo não mexe */
  function z(q, dt) { if (window.ARENA && ARENA.toma(q, dt)) return true; if (q.vil === "mecha") return MECHA.z(q, dt); parede(q, dt); if (q.vil === "agente" || q.vil === "drone") return AGENTE.z(q, dt); if (q.vil === "trem") { if (window.LUTA && !q.etapa && q.state === "in" && LUTA.toma(q, dt, !(q.ex && q.ex.st))) { phys(q, dt); return true; } return ESTILO.trem(q, dt); }
    if (!V) { q.vil = 0; return false; } const p = S.player, dx = p.x - q.x, ad = Math.abs(dx); if (q.vil === "antena") { q.stun = 0; q.anim = "Idle"; q.vx = q.vy = 0; return true; }
    if (window.LUTA && q === V.z && LUTA.toma(q, dt, livre(q))) { phys(q, dt); return true; }
    if (V.id !== "adega" && V.id !== "lapa" && ESTILO.extra(q, dt, V)) { phys(q, dt); return true; }
    if (V.id === "adega") return ADEMIR.z(q, dt);
    if (V.id === "lava") {
      const m = M(), furia = V.placa <= 0, anda = (v) => { q.x = cl(q.x + v * dt, m.inner[0] + 16, m.inner[1] - 16); q.anim = Math.abs(v) > 100 ? "Run" : v ? "Walk" : "Idle"; }; V.tq -= dt; q.vx = 0; q.agach = 0; if (V.st !== "tonto") q.face = Math.sign(dx) || 1;
      if (!V.pl) V.pl = pilhas(m, q); const P_ = V.pl.filter((o) => o.n > 0).sort((a, b) => Math.abs(a.x - q.x) - Math.abs(b.x - q.x))[0]; if (!P_) { for (const o of V.pl) if (Math.abs(o.x - p.x) > VW * .7) o.n = 4; }
      if (V.st === "anda") { V.cd -= dt; if (ad < 46) { V.st = "prepara"; V.tq = .4; } else if (V.cd < 0 && ad > 80 && P_) { V.st = "busca"; V.tq = 2.6; V.al = P_.x; } else anda(q.face * (furia ? 128 : ad > Math.min(165, PONTE.G.cam.mh * innerWidth / innerHeight / K * .34) ? 58 : ad < 88 ? -46 : 0)); }
      // vai até a pilha, tira um pneu, põe em pé no chão, encosta o maçarico até a borracha pegar e empurra
      else if (V.st === "busca") { const l = V.al - q.x; if (ad < 40) { V.st = "prepara"; V.tq = .4; } else if (Math.abs(l) > 14) { q.face = Math.sign(l) || 1; anda(q.face * (furia ? 170 : 125)); if (V.tq <= 0) { V.st = "anda"; V.cd = 1.2; } } else { const o = V.pl.find((o) => o.x === V.al); if (o) o.n--; V.st = "acende"; V.tq = V.tqa = furia ? .7 : .95; CINE.som.toca("arrasta"); } }
      else if (V.st === "acende") { anda(0); q.agach = .6; if (V.tq <= 0) { V.pn.push({ x: q.x + q.face * 34, y: 0, vy: 0, v: q.face * (furia ? 270 : 215), a: 0, t: 0 }); CINE.som.toca("arrasta"); V.st = "empurra"; V.tq = .3; V.cd = furia ? 1.4 : 2.1; if (!V.dica) { V.dica = 1; diz("JUNINHO", "Ele tacou fogo no pneu! Chuta de volta nele!"); } } }
      else if (V.st === "empurra") { anda(0); q.anim = "Attack"; if (V.tq <= 0) V.st = "anda"; }
      else if (V.st === "prepara") { anda(0); q.anim = "Attack"; if (V.tq <= 0) { V.st = "bate"; V.tq = .5; if (ad < 56 && Math.abs(p.y - q.y) < 50) hurtPlayer(22, q.face * 280); } }
      else if (V.st === "bate") { anda(0); if (V.tq <= 0) V.st = "anda"; }
      else if (V.st === "tonto") { anda(0); q.agach = .7; if (V.tq <= 0) V.st = "anda"; }
      phys(q, dt); return true; }
    if (V.id === "quadra") { // nunca briga: guarda distância e lê a lista. Machucar durante a leitura quebra o megafone em três vezes
      q.face = Math.sign(dx) || 1; if (V.quebra >= 3) { q.anim = "Idle"; q.vx = 0; phys(q, dt); return true; } V.cd -= dt;
      if (V.lendo > 0) { V.lendo -= dt; q.anim = "Idle"; q.vx = 0; if (V.lendo <= 0) { V.dor = 0; if (HIST.camp()) V.multa = 3; /* na campanha ninguém vem: quem deixou ele terminar a lista leva três cobranças seguidas */ else for (const l of [-1, 1]) { const x = fora(l); if (!naVista(x)) { const n = nasce(x, ["ze", "ze3", "vovo", "gari", "motoboy"][R() * 5 | 0]); if (n) n.run = true; } } } }
      else { if (V.cd < 0) { V.cd = 6.5; V.lendo = 2.4; V.dor = 0; diz("TONINHO RECIBO", NOMES[V.nn = ((V.nn || 0) + 1) % NOMES.length]); } const m = M(), al = ad < 120 ? -q.face : ad > 210 ? q.face : 0, x = q.x + al * 66 * dt; q.anim = al && x > m.inner[0] + 20 && x < m.inner[1] - 20 ? "Walk" : "Idle"; if (q.anim === "Walk") q.x = x; q.vx = 0; }
      phys(q, dt); return true; }
    if (V.id === "copa") { V.sol -= dt; if (V.agarra > 0) { V.agarra -= dt; q.vx = 0; q.anim = "Attack"; q.face = Math.sign(dx) || 1; p.vx = 0; p.x = cl(p.x - q.face * 0 + (V.lado || -1) * 34 * dt, M().inner[0] + 10, M().inner[1] - 10); q.x = cl(p.x - q.face * 17, M().inner[0], M().inner[1]); if ((V.dg = (V.dg || 0) - dt) < 0) { V.dg = .6; hurtPlayer(7); } if (V.agarra <= 0) V.sol = 3; phys(q, dt); return true; }
      if (V.alta && V.sol <= 0 && ad < 24 && Math.abs(p.y - q.y) < 20 && !(p.iT > 0)) { V.agarra = 3.2; V.dor = 0; V.lado = R() < .5 ? -1 : 1; diz("DUDA", "Ele te pegou! Bate nele que solta!"); return true; }
      q.run = !!V.alta; q.spd = V.s0 = V.s0 || q.spd; q.spd *= V.alta ? 1.45 : .5; q.spdM = 1; return false; }
    if (V.id === "lapa") { ESTILO.momo(q, dt, V); phys(q, dt); return true; }
    return false;
  }
  /** quanto do golpe entra */
  function dano(q, d, src) { if (CHEFEON.guest()) return d; if (q.vil === "mecha") return MECHA.dano(q, d, src); if (q.vil === "agente" || q.vil === "drone") return AGENTE.dano(q, d, src);
    if (!V || q !== V.z) return d;
    if (V.id === "adega") return ADEMIR.dano(q, d, src);
    if (V.id === "lava") return V.st === "tonto" ? d * 1.5 : V.st === "acende" ? d : d * [1, .6, .45, .32][V.placa];
    if (V.id === "quadra" && V.lendo > 0) { V.dor += d; if (V.dor > q.maxHp * .035) { V.lendo = 0; V.quebra++; V.cd = 5; CINE.som.toca("batida"); diz(V.quebra >= 3 ? "JUNINHO" : "TONINHO RECIBO", V.quebra >= 3 ? "Quebrou o megafone! Ele não chama mais ninguém!" : "Ei! Tem fila!"); } return d; }
    if (V.id === "quadra") return V.quebra >= 3 ? d * 1.5 : d * .55;
    if (V.id === "copa") { if (V.agarra > 0) { V.dor += d; if (/melee|kick|soco|chute/.test(src) || V.dor > q.maxHp * .02) { V.agarra = 0; V.sol = 3.4; q.vx = -q.face * 120; CINE.som.toca("assobio2"); } } return V.alta ? d * .35 : d * 1.25; }
    if (V.id === "lapa") if (V.n) { const piso = q.maxHp * (.4 + .55 * V.n / (V.nt || 1)); d *= q.ex && q.ex.st === "falha" ? .9 : .4; if (q.hp - d <= piso) { d = Math.max(0, q.hp - piso); if (R() < .3) GOLPES.estilhaco(q.x, q.y - 46, 4, [8, 5, 1.6]); if ((V.avT || 0) < V.t) { V.avT = V.t + 9; diz("DUDA", "Não entra bala! Enquanto tiver antena, ele não cai!"); } } return d; } if (V.id === "lapa") return q.ex && q.ex.st === "perdido" ? d * 1.8 : d * .9; return d;
  }
  /** quatro pilhas de pneu velho espalhadas pela área da luta: é daqui que sai cada pneu que ele joga */
  const pilhas = (m, q) => { const l = ARENA.area(q), a = l.a + 70, b = l.b - 70, c = cl(S.player.x, a + 260, b - 260); return [-300, -105, 105, 300].map((d) => ({ x: Math.round(cl(c + d, a, b)), n: 4 })); };
  /** pneu na mão do Moacir, ainda no chão. k = quanto a borracha já pegou fogo, de 0 a 1 */
  function acendendo(PL, LZ, q, k, dt, tempo) {
    const f = q.face || 1, x = (q.x + f * 34) * K, b = window.FIGURA && FIGURA.ponto(q, "bico"), bx = b ? b[0] : q.x * K + f * 26, by = b ? b[1] : 40, tx = x - f * 6, ty = 27, a = Math.atan2(ty - by, tx - bx), y0 = -3; pneu(PL, LZ, x, 22, 0, 0, tempo, 1);
    ESTILO.chama(PL, LZ, bx, by, 14, a, .34, tempo); const t = ATOR.obj("pneu-fogo" + (tempo * 12 & 3), 1, 1, () => {}); if (k > .3) { const e = (k - .3) / .7; if (e > .55 && t && t.w > 9) PL.push(ATOR.quad(t, x, y0, 15, 0, { d: -f, ax: 1 - 25 / t.w, ay: 0, cor: [1, 1, 1, .55], rug: 1 })); else for (let i = 0; i < 2; i++) { const a = -f * (.2 + R() * 1.5 * e * 1.8) + 1.57; PONTE.G.part.push({ x: x + Math.cos(a) * 20, y: 22 + Math.sin(a) * 20, z: 15, s: rnd(1.4, 3.4), cres: 3, c: R() < .5 ? [7, 2.8, .6] : [9, 5, 1.4], a: .95, vx: rnd(-8, 8), vy: rnd(24, 60), g: -40, vida: rnd(.14, .3) }); } LZ.push({ x, y: 40, z: 34, r: 60 + 120 * e, c: [1, .5, .16], i: 2.6 * e }); }
    if (R() < dt * 26) PONTE.G.part.push({ x: tx, y: ty, z: 16, s: .8, c: [9, 6, 2.4], a: 1, vx: -f * rnd(-40, 90), vy: rnd(20, 110), g: 260, vida: rnd(.2, .5) }); if (R() < dt * 9) PONTE.G.part.push({ x, y: 46, z: 10, s: 4, cres: 14, nuv: .5, c: [.04, .038, .04], a: .5, vx: rnd(-8, 8), vy: 34, g: -10, vida: 1.2 });
  }
  /** pneu pegando fogo: a roda gira, a chama não. O vento da corrida joga o fogo para trás */
  function pneu(PL, LZ, x, y, a, v, tempo, frio) {
    const t = ATOR.obj("pneu", 44, 44, (r) => { r(6, 0, 32, 44, "#17171a"); r(0, 6, 44, 32, "#17171a"); r(14, 14, 16, 16, "#6a4a3a"); }), k = (tempo * 12 | 0) % 4, f = ATOR.obj("pneu-fogo" + k, 1, 1, () => {}); if (t) PL.push(ATOR.quad(t, x, y, 13, a, { ax: .5, ay: .5, rug: .8 })); if (frio) return;
    if (f && f.w > 9) PL.push(ATOR.quad(f, x, y - 25, 15, 0, { d: v < 0 ? -1 : 1, ax: 1 - 25 / f.w, ay: 0, cor: [1, 1, 1, .55], rug: 1 })); if (R() < .4) PONTE.G.part.push({ x: x + rnd(-14, 14), y: y + 18, z: 16, s: 1, c: [7, 2.8, .6], a: 1, vx: -v * .3 + rnd(-10, 10), vy: rnd(20, 60), vida: .8, g: -4 });
    LZ.push({ x, y: y + 18, z: 34, r: 180, c: [1, .5, .16], i: 2.8 + Math.sin(tempo * 17 + x) * .5 });
  }
 function desenha(PL, LZ, dt, tempo) {
    if (!V) return; const G = PONTE.G, tex = G.tex, c = (S.cam.x + VW / 2) * K;
    if (V.id === "adega") ADEMIR.desenha(PL, LZ, dt, tempo);
    if (V.id === "lava") { const t0 = ATOR.obj("pneus-pilha", 46, 58, (r) => { for (let i = 0; i < 5; i++) r(1, i * 11 + 3, 44, 10, "#1b1b1f"); }); if (t0) for (const o of V.pl || []) { const f = (o.n + 1) / 5, h = t0.h * f; PL.push({ tex: t0, o: [o.x * K - t0.w / 2, 0, -14], u: [t0.w, 0, 0], w: [0, h, 0], n: [0, 0, 1], uv: [0, 1 - f, 1, 1], cor: [1, 1, 1, 0], rug: .85 }); } // cada pneu que ele pega some do alto da pilha
      if (V.z.state !== "dead" && V.st === "acende") acendendo(PL, LZ, V.z, 1 - V.tq / (V.tqa || 1), dt, tempo); if (V.z.state === "dead") while (V.placa > 0 && V.placaV === V.placa) { V.placa--; }
      for (const o of V.pn) pneu(PL, LZ, o.x * K, 22 + o.y * K, o.a, o.v, tempo);
      // a lataria faz parte do corpo dele (corpos.js). Aqui só a chapa que acabou de ser arrancada: voa, gira, quica e fica no chão
      const q = V.z, G0 = 322; if (V.placaV == null) V.placaV = V.placa; if (V.placa < V.placaV) { const k = ["coxa", "ombro", "peito"][2 - V.placa] || "peito"; V.placaV = V.placa; (V.lata = V.lata || []).push({ k, x: q.x * K, y: { coxa: 40, ombro: 96, peito: 78 }[k], vx: -(q.face || 1) * rnd(90, 150), vy: rnd(150, 220), a: 0, w: rnd(6, 10) * (R() < .5 ? -1 : 1), q: 0 }); GOLPES.estilhaco(q.x, q.y - 50, 14, [8, 6, 2.4]); }
      for (const o of V.lata || []) { if (o.q < 3) { o.vy -= 620 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.a += o.w * dt; if (o.y < 5 && o.vy < 0) { o.y = 5; o.q++; o.vy *= -.36; o.vx *= .5; o.w *= .5; if (o.q === 1) CINE.som.toca("batida"); if (o.q >= 3) o.a = Math.round(o.a / Math.PI) * Math.PI + 1.45; } } const t = ATOR.obj("moacir-placa-" + o.k, 24, 30, (r) => { r(0, 0, 24, 30, "#3d5268"); }); if (t) PL.push(ATOR.quad(t, o.x, o.y, 4, o.a, { ax: .5, ay: .5, rug: .4 })); } }
    for (const b of V.bat) { // antena de rua: manda no exoesqueleto do Rei Momo. Cada pulso vermelho é uma ordem
      const vivo = b.state !== "dead", f = b.hp / b.maxHp, t = ATOR.obj(vivo ? f < .55 ? "antena-exo-dano" : "antena-exo" : "antena-exo-caida", 40, 96, (r) => { r(18, 0, 3, 80, "#59626a"); r(8, 70, 24, 26, "#3a4238"); }), x = b.x * K, alt = (322 - b.gy) * K; if (!t) continue; const tr = b.hitT > 0 || b.flashT > 0 ? rnd(-1.5, 1.5) : 0;
      PL.push({ tex: t, o: [x - t.w / 2 + tr, alt, 5], u: [t.w, 0, 0], w: [0, t.h, 0], n: [0, 0, 1], uv: [0, 0, 1, 1], cor: [1.1, 1.1, 1.08, 0], rug: .45 }); if (!vivo) { if (R() < dt * 5) GOLPES.estilhaco(b.x, b.gy - 10, 3, [7, 4, 1.4]); continue; }
      const p = Math.max(0, Math.sin(tempo * 7 + b.x)), z = V.z; if (Math.abs(b.x - S.player.x) < VW) LZ.push({ x, y: alt + 86, z: 34, r: 90, c: [1, .16, .1], i: 1 + 2.4 * p }); if (f < .55 && R() < dt * 7) GOLPES.estilhaco(b.x, b.gy - 50, 3, [7, 4, 1.4]);
      const y = alt + 116 + Math.sin(tempo * 5) * 3; for (const s of [-1, 1]) G.linha.push({ x: x + s * 4, y, z: 30, s: 2, c: [3, .9, .3], a: .95, dx: s * 8, dy: 8 }); if (z.state === "dead" || CINE.on || Math.abs(b.x - z.x) > 420) continue;
      const zx = z.x * K, zy = 66 + (z.alto || 0); for (let i = 0; i < 5; i++) { const u = ((tempo * .9 + i / 5) % 1), a = [x + (zx - x) * u, alt + 90 + (zy - alt - 90) * u + Math.sin(u * 3.14) * 34], d = Math.sign(zx - x) || 1; for (const k of [-1, 0, 1]) G.linha.push({ x: a[0] - d * Math.abs(k) * 3, y: a[1] + k * 5, z: 26, s: 1.3, c: [5, .8, .5], a: .75 * Math.sin(u * 3.14), dx: -d * k * 3, dy: 5 }); }
    }
    if (V.id === "quadra" && V.lendo > 0 && V.z.state !== "dead") LZ.push({ x: V.z.x * K, y: 84, z: 30, r: 130, c: [1, .25, .15], i: 2 + Math.sin(tempo * 14) });
    if (V.mare > .02) { const y = V.mare * 11, w = 1500; PL.push({ tex: tex.t_cimento, o: [c - w / 2, y, -86], u: [w, 0, 0], w: [0, 0, 506], n: [Math.sin(tempo * 1.3) * .05, 1, 0], uv: [c / 900 + tempo * .012, 0, c / 900 + tempo * .012 + 1.6, .6], cheio: 1, cor: [.16, .27, .33, 0], rug: .08 }); for (let i = 0; i < 14; i++) { const x = c - w / 2 + (i * 113 + tempo * 26 * (i % 2 ? 1 : -1) + 9e3) % w; PL.push({ tex: tex.t_cimento, o: [x, y + .3, -60 + i * 53 % 230], u: [16 + i * 7 % 18, 0, 0], w: [0, 0, 1.6], n: [0, 1, 0], uv: [0, 0, .05, .02], cheio: 1, cor: [.6, .72, .75, 0], rug: .4 }); } }
  }
  return { vem, pneu, antena, passo, z, dano, desenha, salto, tipo, nome, chama, get V() { return V; }, /** convidado: o chefe vem pronto do anfitrião (rede.js) */ set V(v) { V = v; } };
})();
