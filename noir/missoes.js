// MISSÕES: Van sem fim, Hordas, Battle e Defense. Usa as mesmas regras da partida, sozinho, com parceiros ou na sala online.
// Cada missão abre com a turma conversando dentro do jogo (PALCO) sobre o que precisa ser feito.
"use strict";
window.MISSOES = (() => {
  const K = 90 / 62, R = Math.random, cl = (v, a, b) => v < a ? a : v > b ? b : v, NM = { adega: "ADEGA DO MARCÃO", lava: "LAVA-RÁPIDO", quadra: "QUADRA DO MORRO", laje: "A LAJE", cristo: "PÉ DO CRISTO", copa: "COPACABANA", lapa: "ARCOS DA LAPA" };
  const BATTLE = [
    { k: "adega", m: "adega", n: "ADEMIR DA MAQUITA", f: [["DUDA", "É o seu Ademir. Ele ainda acha que tem serviço pra terminar."], ["MARCOS", "Então a gente limpa a rua primeiro. Depois a gente fala com ele."], ["DUDA", "Ele não vai ouvir, Marcos."]] },
    { k: "lava", m: "lava", n: "MOACIR DESMANCHE", f: [["JUNINHO", "O Moacir tá usando os meus pneus de arma. Os MEUS pneus."], ["MARCOS", "Ele se protege com sucata. Tem que quebrar a proteção antes."], ["JUNINHO", "Quebra tudo. Só não encosta no Opala."]] },
    { k: "quadra", m: "quadra", n: "TONINHO RECIBO", f: [["DUDA", "O Toninho ainda tá chamando a lista. Trouxe a fila inteira."], ["MARCOS", "Hoje essa fila acaba. Fica atrás do gol e não para de atirar."]] },
    { k: "obs", m: "laje", n: "O OBSERVADOR", f: [["DUDA", "O olho dele é da Operação. Enxerga no escuro."], ["MARCOS", "E de costas?"], ["DUDA", "De costas ele usa as câmeras. Tem na laje inteira. Quebra uma por uma e ele só vê o que tá na frente."]] },
    { k: "cap", m: "cristo", n: "CAPITÃO BRITO", f: [["LUANA", "Ele trancou a subida inteira. Fuzil, escudo e farda."], ["MARCOS", "Ninguém fica parado na linha dele. Cada um por um lado."], ["LUANA", "E quem cair, a gente levanta. Ninguém fica no Cristo."]] },
    { k: "copa", m: "copa", n: "O AFOGADO", f: [["DUDA", "Quando a maré sobe ele fica forte. Olha a água no pé."], ["MARCOS", "Maré baixa a gente bate. Maré alta a gente corre."]] },
    { k: "lapa", m: "lapa", n: "REI MOMO", f: [["JUNINHO", "São sete antenas mandando naquela armadura. Sete."], ["MARCOS", "Enquanto tiver uma de pé, bala nele é desperdício?"], ["JUNINHO", "É confete. Derruba as antenas, aí sim ele cai."]] },
    { k: "agente1", m: "lava", n: "AGENTE 000", f: [["LUANA", "Terno, maleta e óculos escuro. De noite."], ["MARCOS", "Ele não corre. Ele não erra. Então não fica na frente."]] },
    { k: "agente2", m: "copa", n: "AGENTE 000: O RETORNO", f: [["LUANA", "Ele voltou. Agora tem satélite."], ["MARCOS", "Satélite?"], ["LUANA", "Olha o risco vermelho no chão. Se ele parar em você, sai."]] },
    { k: "mecha", m: "cristo", n: "GUARÁ-01", f: [["JUNINHO", "É um robô do governo. Ele não sabe mais quem é gente e quem não é."], ["MARCOS", "Dá pra consertar?"], ["JUNINHO", "Dá. Mas primeiro ele tem que parar de atirar na gente."]] }];
  const DEFESA = {
    adega: { o: "def-radio", n: "TRANSMISSÃO DO RÁDIO", f: [["JUNINHO", "O chamado tem que ir inteiro. Se o rádio parar no meio, volta do zero."], ["MARCOS", "Quanto tempo?"], ["JUNINHO", "O tempo de você descobrir quantos deles escutaram também."]] },
    lava: { o: "def-gerador", n: "CARGA DA BATERIA DA VAN", f: [["JUNINHO", "O gerador carrega a bateria da van. Só que ele faz barulho."], ["MARCOS", "Muito barulho?"], ["JUNINHO", "Do tipo que acorda o bairro. Fica perto dele."]] },
    quadra: { o: "def-gerador", n: "LUZ DA QUADRA", f: [["DUDA", "Tem gente escondida no vestiário. Só sai se a luz da quadra acender."], ["MARCOS", "Então a gente segura o gerador até acender."]] },
    laje: { o: "def-servidor", n: "CÓPIA DAS CÂMERAS", f: [["LUANA", "Tudo que ele viu tá nesse servidor. Preciso copiar antes que apague."], ["MARCOS", "Copia. Aqui em cima não passa ninguém."]] },
    cristo: { o: "def-servidor", n: "PROGRAMA DA ANTENA", f: [["JUNINHO", "O programa é do governo. Anda na velocidade do governo."], ["MARCOS", "Eu seguro. Só não deixa travar."], ["JUNINHO", "Se eles baterem na máquina, trava. Aí você conserta e eu choro."]] },
    copa: { o: "def-bomba", n: "BOMBA DE ÁGUA LIMPA", f: [["DUDA", "Essa bomba enche a caixa de trezentas pessoas."], ["MARCOS", "Então ela não para."], ["DUDA", "Não para, Marcos. Nem se a gente parar."]] },
    lapa: { o: "def-vacina", n: "SEPARAÇÃO DA AMOSTRA", f: [["DUDA", "É a amostra do helicóptero. A centrífuga precisa girar sem parar."], ["MARCOS", "E se quebrar?"], ["DUDA", "Não tem outra."]] } };
  const HORDA = [["DUDA", "Dessa vez não tem missão, não tem rádio, não tem saída marcada."], ["MARCOS", "Tem munição?"], ["DUDA", "Tem você. E tem eles, até amanhecer."]];
  const VAN = [["JUNINHO", "Eu dirijo. Vocês atiram. Ninguém pergunta quanto falta."], ["DUDA", "Falta pra onde?"], ["JUNINHO", "É isso. Não tem onde. A gente roda enquanto ela rodar."], ["MARCOS", "E quando ela parar?"], ["JUNINHO", "Aí você pergunta quanto falta."]];
  let q = null, A = null; // q: missão escolhida; A: missão em andamento
  const net = () => typeof ONL !== "undefined" && ONL.live(), anf = () => !net() || ONL.isHost(), recs = () => { try { return JSON.parse(localStorage.getItem("noirRecordes") || "{}"); } catch (e) { return {}; } }, rec = (k, v) => { const r = recs(); if (!(r[k] >= v)) { r[k] = v; try { localStorage.setItem("noirRecordes", JSON.stringify(r)); } catch (e) {} return 1; } return 0; };
  const mapa = (id) => MAPS.findIndex((m) => m.id === id), limpa = (o) => o && /^(horda|battle|defesa|luta)$/.test(o.k) ? { k: o.k, i: o.i | 0, m: String(o.m || "").slice(0, 12) } : null;
  /** começa sozinho ou com parceiros de bordo */
  function inicia(o, bots = 0) {
    if (window.PONTE && PONTE.falta(() => inicia(o, bots))) return;
    q = { ...o }; if (o.k === "van") { TITLE.stop(); S.mi = 0; S.mzVan = { pontos: 0 }; COOP.setWant && COOP.setWant(bots); UI.show(null); ETAPA.so("van", () => {}); return; }
    if (o.k === "battle") q.m = BATTLE[o.i].m; S.mi = mapa(q.m); COOP.setWant && COOP.setWant(bots); SFX.init(); SFX.resume(); if (o.k === "horda") roulette(); else { S.period = "noite"; startGame(); }
  }
  /** chamado pelo começo da partida, depois das regras da história */
  function comeca() {
    A = null; if (!q || M().id !== q.m || window.ETAPA && ETAPA.on) return; A = { ...q, t: 0, p: 0, hp: 1000, fala: 0, run: S.runId }; const p = S.player; if (A.k === "luta") { A = null; RINHA.abre({ rede: 1 }); return; }
    if (A.k === "battle") { A.b = BATTLE[A.i]; S.round = 9; for (const a of S.players && S.players.length ? S.players : [p]) a.cash = Math.max(a.cash || 0, 9000); try { giveWeapon("m4", "white"); } catch (e) {} }
    if (A.k === "defesa") { A.d = DEFESA[A.m]; const r = M().rooms.find((s) => p.x >= s.x0 && p.x < s.x1) || M().rooms[0]; const m = M(), L = (k, a = 0) => (m[k] || []).map((b) => (b && b.x != null ? b.x : b) + a), oc = [...L("buys"), ...L("perks"), ...L("openings", 14), ...L("stallSpots", 40), ...L("dynp"), ...L("doors"), m.mesa && (m.mesa.x != null ? m.mesa.x : m.mesa), m.box && m.box.x + 14, S.box && S.box.x].filter((x) => x > 0); /* nada cobre a máquina e ela não cobre porta nem banca */ let x = p.x + 60, d = -1; for (let i = r.x0 + 70; i < r.x1 - 70; i += 7) { const l = Math.min(95, ...oc.map((a) => Math.abs(a - i))) - Math.abs(i - (r.x0 + r.x1) / 2) * .12; if (l > d) { d = l; x = i; } } A.x = x; A.alvo = { x, y: p.y, gy: p.y, onGround: true, plat: null, dead: false, down: 0, gen: 1, mz: 1, vx: 0, vy: 0 }; p.cash = Math.max(p.cash || 0, 2500); }
  }
  const falas = () => A.k === "battle" ? A.b.f : A.k === "defesa" ? A.d.f : HORDA;
  function passo(dt) {
    if (!A || S.mode !== "play" || !S.player) return; if (A.run !== S.runId) { A = null; return; } A.t += dt;
    if (!A.fala && A.t > .5 && !CINE.on) { A.fala = 1; if (!net()) { try { ETAPA.preparaGente(); PALCO.conversa(falas(), () => { A.pronto = 1; }); } catch (e) { console.warn("missao", e); A.pronto = 1; } } else { falas().forEach((f, i) => setTimeout(() => { try { HIST.X.diz(f[0], f[1]); } catch (e) {} }, i * 2600)); A.pronto = 1; } }
    const vivo = S.zs.some((z) => z.state !== "dead"), onda = S.round > 0 && !S.buyPhase.active && !(S.inter > 0);
    if (A.k === "defesa" && !A.fim) { A.hit = Math.max(0, (A.hit || 0) - dt); if (onda && (vivo || S.toSpawn > S.spawned)) A.p = Math.min(1, A.p + dt / 330); if (net()) { A.env = (A.env || 0) - dt; if (anf() && A.env < 0) { A.env = .5; ONL.mz && ONL.mz(["qzd", Math.round(A.p * 1e4), Math.round(A.hp)]); } } if (anf()) { if (A.p >= 1) fim(1); else if (A.hp <= 0) fim(0); } }
    if (A.k === "battle" && !A.fim && S.round >= 14) { if (S.boss && S.boss.state !== "dead") A.viu = S.boss; const V = window.VILOES && VILOES.V; if (A.viu && (A.viu.state === "dead" || !S.zs.includes(A.viu)) && !(V && V.z && V.z.state !== "dead" && S.zs.includes(V.z))) { A.esp = (A.esp || 0) + dt; if (A.esp > (window.MECHA && MECHA.A || window.AGENTE && AGENTE.A ? 16 : 3.5) && anf()) fim(1); } else A.esp = 0; }
  }
  function fim(v) { if (A.fim) return; A.fim = 1; if (v) { rec(A.k + ":" + (A.k === "battle" ? A.b.k : A.m), 1); try { HIST.X.diz("DUDA", A.k === "battle" ? "Caiu. Acabou. Respira." : "Terminou! Deu certo! Vem todo mundo pra dentro!"); } catch (e) {} S.won = 1; S.winT = 3; } else { try { SFX.explode(0); GOLPES.estilhaco(A.x, A.alvo.y - 30, 40, [3, 2, 1]); } catch (e) {} S.cam.shake = 16; setTimeout(() => { if (S.mode === "play") UI.over(false); }, 1600); } }
  // ---------- respostas às regras do jogo ----------
  const vale = () => A && !window.ETAPA?.on && A.run === S.runId;
  const nivel = (n) => !vale() || A.k === "horda" ? undefined : A.k === "battle" ? n === 14 ? 2 : 0 : 0;
  const tipo = () => vale() && A.k === "battle" ? A.b.k : "";
  const alvo = (z) => { if (!vale() || A.k !== "defesa" || A.fim || z.boss) return null; if (z.mzq == null) z.mzq = R() < .5 ? 1 : 0; return z.mzq && Math.abs(z.x - S.player.x) > 46 ? A.alvo : null; };
  function hit(d) { if (!A || A.fim || !anf()) return; A.hp -= d * .55; A.hit = .15; if (!A.av || S.t - A.av > 14) { A.av = S.t; try { HIST.X.diz("JUNINHO", A.hp < 400 ? "A máquina tá morrendo! Corre pra ela!" : "Eles tão batendo na máquina!"); } catch (e) {} } }
  const perto = (p) => vale() && A.k === "defesa" && !A.fim && Math.abs(p.x - A.x) < 34 && Math.abs(p.y - A.alvo.y) < 30 && A.hp < 990 ? { k: "mz", b: A, x: A.x } : null;
  const info = () => ({ icon: "hammer", top: A.d.n, main: "SEGURE PARA CONSERTAR", price: null, hold: 1 });
  function usa(dt) { A.hp = Math.min(1000, A.hp + 170 * (dt || .016)); if (net() && !anf()) ONL.mz && ONL.mz(["qzc", 1]); if (R() < .3) try { GOLPES.estilhaco(A.x + (R() - .5) * 20, A.alvo.y - 20 - R() * 20, 2, [6, 4, 1.5]); } catch (e) {} }
  function rede(m) { if (!A || A.k !== "defesa") return; if (m[0] === "qzd" && !anf()) { A.p = m[1] / 1e4; if (m[2] < A.hp - 3) A.hit = .15; A.hp = m[2]; } if (m[0] === "qzc" && anf()) A.hp = Math.min(1000, A.hp + 5); }
  function html() {
    if (!vale()) return ""; if (window.LENTE && LENTE.z) return LENTE.html(); if (A.k === "horda") return "<small>HORDAS</small>AGUENTE O MÁXIMO QUE PUDER" + (recs()["horda:" + A.m] ? '<em class="hiDica">Seu recorde: onda ' + recs()["horda:" + A.m] + "</em>" : "");
    if (A.k === "battle") { const V = VILOES.V; if (A.b.k === "lapa" && V && V.z.state !== "dead") { const c = V.bat.filter((b) => b.state === "dead").length; return "<small>REI MOMO</small>" + (c < V.nt ? "DERRUBE AS ANTENAS <i>" + c + "/" + V.nt + '</i><em class="hiDica">' + MOTIVO.seta(VILOES.antena()) + "</em>" : "DERRUBE O REI MOMO"); } return "<small>BATTLE</small>" + (S.round < 14 ? "LIMPE O CAMINHO ATÉ " + A.b.n + ' <i>' + cl(S.round - 9, 0, 4) + "/4</i>" : "DERRUBE " + A.b.n); }
    const c = A.hp / 10 | 0; return "<small>" + A.d.n + "</small>PROTEJA A MÁQUINA <i>" + (A.p * 100 | 0) + '%</i><em class="hiDica">Estado: ' + c + "%. " + (c < 99 ? "Segure E perto dela para consertar. " : "") + MOTIVO.seta({ x: A.x, y: A.alvo.y }) + "</em>";
  }
  function desenha(PL, LZ, ve) {
    if (!vale() || A.k !== "defesa") return; const T = PONTE.G.tex["e_" + A.d.o], x = A.x * K, y = (322 - A.alvo.y) * K; if (!T || ve && !ve(x - 60, 120, 0)) return; const tr = A.hit > 0 ? (R() - .5) * 3 : 0, q = cl(A.hp / 1000, 0, 1), c = .55 + q * .45; PL.push(ATOR.quad(T, x + tr, y, -9, 0, { ay: 0, cor: [c, c, c, 0] })); LZ.push({ x, y: y + 46, z: 18, r: 150, c: q > .4 ? [.5, 1, .7] : [1, .3, .15], i: (q > .4 ? 1.8 : 1.4 + Math.sin(S.t * 14)) * (A.fim ? .2 : 1) });
    if (q < .55 && R() < .2) PONTE.G.part.push({ x: x + (R() - .5) * 24, y: y + 50, z: 2, s: 5, c: [.1, .1, .1], a: .5, vx: 0, vy: 30, vida: 1.4, cres: 16, luz: 1, nuv: .4 }); for (const [w, cc] of [[56, [.05, .05, .05]], [56 * A.p, [.45, 1, .6]]]) if (w > 1) PL.push({ tex: PONTE.G.tex.t_cimento, o: [x - 28, y + T.h + 8, 6 + w / 100], u: [w, 0, 0], w: [0, 3, 0], n: [0, 0, 1], uv: [0, .1, .05, .16], cheio: 1, cor: [...cc, .9], rug: .6 });
  }
  /** resultado: guarda o recorde de onda ou de distância */
  function acabou() { if (A && A.k === "horda") rec("horda:" + A.m, S.round); }
  /** frase da tela final, sobre o que aconteceu de verdade nesta missão */
  function resumo(v) { if (!A) return ""; if (A.k === "battle") return v ? A.b.n + " caiu." : "Você caiu antes de derrubar " + A.b.n + "."; if (A.k === "defesa") return v ? A.d.n + ": serviço terminado. A máquina aguentou." : A.hp <= 0 ? A.d.n + ": quebraram a máquina com " + (A.p * 100 | 0) + "% do serviço feito." : "Você caiu com " + (A.p * 100 | 0) + "% do serviço feito."; return ""; }
  function vanFim(km, ab) { const n = rec("van:km", Math.round(km * 10) / 10); return { km, ab, novo: n, rec: recs()["van:km"] }; }
  // ---------- sala online: o anfitrião escolhe a missão do mapa da sala ----------
  let sala = "";
  /** Hordas, Battle e Defense abrem no mapa já vencido na campanha, a mesma regra do infinito. A van é livre */
  const livre = (m) => { try { return HIST.infOk(MAPS.find((x) => x.id === m)); } catch (e) { return false; } }, nomeSala = (v, m) => (doMapa(m, 1).find((x) => x[0] === v) || [])[1] || "";
  const doMapa = (m, tudo) => { const l = []; if (!tudo && !livre(m)) return [["luta:0", "BRIGA DE VILÃO"]]; BATTLE.forEach((b, i) => { if (b.m === m) l.push(["battle:" + i, "BATTLE: " + b.n]); }); if (DEFESA[m]) l.push(["defesa:0", "DEFENSE: " + DEFESA[m].n]); l.push(["horda:0", "HORDAS"]); l.push(["luta:0", "BRIGA DE VILÃO"]); return l; };
  function vaiNaSala(d) { const p = sala.split(":"); if (!p[0] || !doMapa(d.map).some((x) => x[0] === sala)) return; d.qz = { k: p[0], i: +p[1], m: d.map }; d.hm = "inf"; }
  function salaHtml(m) { if (sala && !doMapa(m).some((x) => x[0] === sala)) sala = ""; return '<div class="lbRow"><span class="mzK">MISSÃO</span><div class="lbChips hiSM">' + [["", "NENHUMA"], ...doMapa(m)].map((x) => '<button class="lbChip' + (sala === x[0] ? " sel" : "") + '" data-qz="' + x[0] + '">' + x[1] + "</button>").join("") + "</div></div>"; }
  return { livre, nomeSala, vaiNaSala, salaHtml, get sala() { return sala; }, set sala(v) { sala = v; }, vanTela: (km, ab) => window.QZMENU && QZMENU.fimVan(vanFim(km, ab)), BATTLE, DEFESA, NM, VAN, HORDA, inicia, comeca, passo, nivel, tipo, alvo, hit, perto, info, usa, html, desenha, acabou, resumo, vanFim, recs, rede, limpa, escolhe(o) { q = o ? { ...o } : null; if (q && q.k === "battle") q.m = BATTLE[q.i].m; }, larga() { q = A = null; }, get q() { return q; }, get A() { return A && A.run === S.runId ? A : null; }, get van() { return q && q.k === "van"; } };
})();
