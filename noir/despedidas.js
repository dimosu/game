// DESPEDIDAS: a derrota de cada chefe é uma cena própria. Nenhuma repete a outra: muda o gesto, a câmera, a morte e a dor.
// Quem era gente volta por um minuto, lembra de quem matou sem querer e agradece. Não tem grito de vitória: o prêmio cai em silêncio
// e quem joga decide se comemora. Regra: cada cena é uma lista de batidas { d, f, i, p, cam, l, tecla }.
//   Ademir morre de joelhos, onde parou.           Moacir abraça o pneu em chamas para salvar os dois.
//   Toninho não agradece: some no escuro da lista.  Elias pede que o jogador apague a lanterna.
//   Brito morre em pé, sem perdão.                  Cláudio volta andando para o mar.
//   Seu Nilton dança a última.                      Seu Valdir anuncia a estação e chega.
// Agente 000 e Guará-01 têm a própria saída (agente.js, mecha.js). O Dono do Escuro termina no filme do fim.
"use strict";
window.DESPEDIDA = (() => {
  const K = 90 / 62, R = Math.random, rnd = (a, b) => a + R() * (b - a), cl = (v, a, b) => v < a ? a : v > b ? b : v; let c = null; const FEITO = new WeakSet();
  const som = (n, v) => { try { if (v == null || !CINE.som.grava(n, v, c && c.z.x)) CINE.som.toca(n); } catch (e) {} }, pt = (o) => PONTE.G.part.push(o), uma = (k, t) => c.t >= t && !c.f[k] && (c.f[k] = 1), luz = (e, s) => { CINE.clima.aExp = e; CINE.clima.aSat = s; };
  const brasa = (x, y, cor, n = 1) => { for (let i = 0; i < n; i++) pt({ x: x * K + rnd(-16, 16), y: y + rnd(0, 20), z: rnd(-6, 24), s: rnd(.6, 1.5), c: cor, a: .9, vx: rnd(-10, 10), vy: rnd(16, 46), g: -10, vida: rnd(1.2, 2.6) }); }, papel = (x) => pt({ x: x * K + rnd(-190, 190), y: rnd(150, 230), z: rnd(-20, 40), s: rnd(1.6, 2.6), c: [.8, .77, .68], a: .8, vx: rnd(-14, 14), vy: rnd(-44, -24), vida: rnd(3, 5), gira: rnd(2, 5), luz: 1, dx: 3, dy: 1.6 });
  // eco: a dor que só chega depois, no rádio, no meio da onda seguinte. Curta, às vezes engraçada, nunca explica a cena
  const ECO = {
    adega: [["DUDA", "Troquei a roldana do portão."], ["MARCOS", "Demorou quanto?"], ["DUDA", "Vinte minutos."]], lava: [["JUNINHO", "Pus a roda na bicicleta."], ["MARCOS", "E aí?"], ["JUNINHO", "Fica em pé sozinha."]], quadra: [["JUNINHO", "Antônio. Escrevi no fim da folha."], ["MARCOS", "Por que no fim?"], ["JUNINHO", "Porque depois dele não tem mais ninguém."]], obs: [["JUNINHO", "Dois milhões assistindo. Será que alguém trocou de canal?"]],
    cap: [["JUNINHO", "Eu tava contando os tiros. Por que eu tava contando?"]], copa: [["LUANA", "Um apito. Vocês ouviram?"], ["MARCOS", "É o vento."]], lapa: [["MARCOS", "Não vai abrir a carta?"], ["LUANA", "Amanhã."], ["MARCOS", "Luana. Hoje."]] }; let eco = null;
  const SO = { // fora da campanha: só a última palavra
    adega: [["SEU ADEMIR", "Eu via tudo, filho. Só não conseguia parar a mão."], ["SEU ADEMIR", "Obrigado por desligar."]], lava: [["SEU MOACIR", "Foi a minha mão. Obrigado por parar ela."]], quadra: [["TONINHO RECIBO", "Manu? O pai chegou."]], copa: [["CLÁUDIO", "Obrigado por me tirar da água."]], lapa: [["SEU NILTON", "Obrigado por cortar os fios."]], obs: [["ELIAS", "Obrigado... por desligar."]], cap: [["CAPITÃO", "Obrigado... por me deixar parar de contar."]], trem: [["MAQUINISTA", "Obrigado, moço. Estação... terminal."]] };
  const X = () => c.z.x, P = () => S.player, meio = () => (X() + P().x) / 2, gota = (n, l = 40) => { for (let i = 0; i < n; i++) pt({ x: X() * K + rnd(-l, l), y: rnd(2, 60), z: rnd(6, 22), s: rnd(.6, 1.3), c: [.5, .8, .95], a: .6, vx: rnd(-12, 12), vy: rnd(-10, 30), g: 220, vida: rnd(.4, .8) }); };
  /** o chefe anda sozinho dentro da cena, com o passo desenhado dele */
  const zanda = (dt, v, d) => { const z = c.z; z.x += d * v * dt; z.face = d; c.fz = (c.fz || 0) + v * dt * K / 74; z.desp = 2 + Math.floor((c.fz % 1) * 6) % 6; if ((c.pz = (c.pz || 0) - dt) < 0) { c.pz = 30 / v; som("arrasta", .5); } };
  const vem = (dt, x, v = 70) => { const p = P(), d = x - p.x; if (Math.abs(d) < 2) return true; const w = Math.sign(d) * Math.min(v, Math.abs(d) / Math.max(dt, .001)); p.x += w * dt; p.vx = w; p.face = Math.sign(d); return false; }, baixa = (v) => { P().agacha = v ? 1 : 0; };
  const tomba = (q) => { c.z.desp = q; som("corpo", .9); som("impacto", .4); S.cam.shake = Math.max(S.cam.shake, 4); for (let i = 0; i < 12; i++) pt({ x: X() * K + rnd(-14, 14), y: 3, z: 16, s: 2, c: [.24, .23, .22], a: .4, vx: rnd(-70, 70), vy: rnd(8, 40), g: 60, vida: .9, cres: 4, luz: 1 }); };
  const E = {
    // Dor: uma vida inteira deixada para amanhã. A maquita desliga e a cabeça dele clareia. Ele não cai: morre de joelhos, onde parou
    adega: { cor: [1, .62, .28], nome: ["SEU ADEMIR", "Faz-tudo do morro. Chegou."], cai() { ADEMIR.limpa(); c.z.figT = "ademirmq"; }, B: [
      { d: 1.7, l: [.4, .35], i() { c.z.desp = 13; som("serra", .7); }, p(dt, u) { if (R() < 1 - u) ADEMIR.faisca(X() + c.z.face * 22, 30, 2, -c.z.face, .6 * (1 - u)); if (uma("s", 1)) som("serra", .25); }, cam: () => [X(), 96, 4] },
      { d: 2.4, l: [.46, .38], i() { tomba(14); }, p(dt, u) { vem(dt, X() + c.l * 50, 44); if (R() < dt * 4 * (1 - u)) ADEMIR.faisca(X() + c.z.face * 38, 8, 1, c.z.face, .25); if (uma("k", 1.2)) som("k_botao", .4); }, cam: () => [X() + c.l * 10, 88, 1.3] },
      { f: 0, n: 9, l: [.5, .42], cam: () => [X() + c.l * 12, 74, 1.1] },
      { f: 1, n: 5, l: [.55, .55], i() { baixa(1); }, cam: () => [X() + c.l * 6, 66, .8] },
      { f: 2, n: 9, l: [.46, .4], cam: () => [meio(), 78, .9] },
      { f: 3, n: 4, l: [.6, .6], cam: () => [X() + c.l * 8, 68, .7] },
      { d: 1.6, cam: () => [X(), 72, .6] },
      { f: 4, n: 99, l: [.62, .62], cam: () => [X(), 62, .5] },
      { d: 4.6, fim: 1, l: [.4, .3], i() { c.br = .8; }, p(dt, u) { c.br = .8 * (1 - u); if (u > .55) baixa(0); }, cam: () => [X(), 64 + 76 * c.u, .8] }] },
    // Dor: o abraço que matou a filha. Um pneu em chamas vem por trás; ele levanta e abraça o fogo no lugar dos dois
    lava: { cor: [1, .5, .2], nome: ["SEU MOACIR", "Pai de uma menina que correu para ele."], cai() { if (VILOES.V) VILOES.V.pn = []; }, B: [
      { d: 1.1, l: [.42, .4], i() { c.z.desp = 13; }, cam: () => [X(), 104, 5] },
      { f: 0, n: 15, l: [.6, .55], i() { tomba(14); }, p(dt) { vem(dt, X() + c.l * 58, 60); if (R() < dt * 6) brasa(X(), 8, [6, 2.2, .5]); }, cam: () => [X() + c.l * 16, 78, 1.4] },
      { f: 1, n: 1, i() { c.o = { x: P().x + c.l * 250, a: 0 }; som("arrasta", 1); }, p: rola, cam: () => [P().x + c.l * 70, 132, 3] },
      { d: 9, ate: () => c.pego, p(dt) { rola(dt); const m = P().x + c.l * 34; P().face = c.l; if ((m - X()) * c.l > 2) zanda(dt, 190, c.l); else { c.z.desp = 10; c.z.x = m; } if ((c.o.x - X()) * c.l < 20) { c.pego = 1; c.o.x = X() + c.l * 14; tomba(10); S.cam.shake = 12; CINE.clima.exp = 1.8; som("fogo", 1); brasa(X(), 10, [8, 3, .7], 40); } }, cam: () => [P().x + c.l * 40, 104, 3] },
      { f: 2, n: 2, p(dt) { arde(dt, 1); P().face = c.l; }, cam: () => [X(), 74, 1.6] },
      { d: 2.2, i() { tomba(15); }, p(dt, u) { arde(dt, 1 - u); if (u > .3) baixa(1); }, cam: () => [X(), 84, 1.2] },
      { f: 3, n: 99, cam: () => [meio(), 80, 1.1] },
      { d: 3, fim: 1, p(dt, u) { arde(dt, .25 * (1 - u)); }, cam: () => [X(), 84 + 50 * c.u, 1] }] },
    // Dor nenhuma, e é isso que incomoda. Ele não pede perdão nem agradece: as luzes apagam uma a uma e os nomes da lista vêm buscar
    quadra: { cor: [1, .95, .8], foco: 1, nome: ["TONINHO RECIBO", "Não consta na lista."], B: [
      { d: 1.4, l: [.4, .3], i() { c.z.desp = 13; }, p: chove, cam: () => [X(), 100, 4] },
      { f: 0, n: 12, i() { c.z.desp = 0; }, p: chove, cam: () => [meio(), 88, 1.5] },
      { f: 1, n: 1, i() { P().face = c.l; som("apaga"); c.br = .55; }, p(dt) { chove(dt); P().face = c.l; }, cam: () => [meio(), 96, 1.4] },
      { d: 3.2, i() { c.x0 = P().x; som("apaga"); c.br = .3; }, p(dt, u) { chove(dt); P().x += c.l * 34 * dt; P().vx = c.l * 34; P().face = c.l; c.z.face = c.l; c.z.desp = u > .4 ? 1 : 0; if (uma("a", .6)) som("arrasta", .5); if (uma("b", 1.4)) som("arrasta", .8); if (uma("d", 2.1)) som("arrasta", 1); }, cam: () => [X() + c.l * 20, 118, 1.2] },
      { f: 2, n: 99, i() { c.z.face = -c.l; }, p: chove, cam: () => [X(), 72, 1.2] },
      { d: 1.8, i() { som("apaga"); c.br = 0; c.z.some = 1; CINE.clima.aExp = .1; }, p(dt) { chove(dt); if (uma("g", .3)) som("arrasta", 1); if (uma("h", .7)) som("porrada", .6); }, cam: () => [X(), 96, 1] },
      { d: 3.2, fim: 1, l: [.4, .2], i() { c.br = .35; }, p: chove, cam: () => [X(), 90, .9] }] },
    // Dor: ver e não ajudar. A cena passa pelo olho dele. Quem apaga a luz é o jogador
    obs: { cor: [1, .1, .06], nome: ["ELIAS", "Segurou a câmera."], B: [
      { d: 1.5, l: [.36, .2], i() { tomba(14); }, p: pisca, cam: () => [X(), 92, 4] },
      { f: 0, n: 15, l: [.55, .12], p(dt) { pisca(); vem(dt, X() + c.l * 40, 50); }, cam: () => [X() + Math.sin(c.tt * 1.3) * 3, 62 + Math.sin(c.tt * .9) * 3, 1.3] },
      { d: 16, tecla: "E  APAGAR A LANTERNA", l: [.5, .08], p: pisca, cam: () => [X(), 50, .8] },
      { d: 1.5, l: [.03, 0], i() { som("k_botao", 1); som("apaga"); CINE.clima.exp = 2.2; c.br = 0; }, p() { if (uma("c", .8)) tomba(15); }, cam: () => [X(), 50, 1] },
      { f: 1, n: 99, l: [.6, .5], i() { baixa(1); }, cam: () => [meio(), 82, 1] },
      { d: 3, fim: 1, i() { baixa(0); }, cam: () => [X(), 84 + 50 * c.u, 1] }] },
    // Dor: obedeceu. Marcos não chega perto e o Juninho não perdoa. Ele morre em pé, contando a si mesmo
    cap: { cor: [1, .2, .1], nome: ["CAPITÃO BRITO", "Volta inteiro."], B: [
      { d: 1.4, l: [.4, .5], i() { c.z.desp = 13; }, p: fumaca, cam: () => [X(), 100, 4] },
      { f: 0, n: 3, l: [.55, .4], i() { c.z.desp = 0; }, p: fumaca, cam: () => [X(), 84, 1.3] },
      { f: 1, n: 18, p: fumaca, cam: () => [meio(), 122, 1.1] },
      { d: 2.6, i() { c.z.desp = 1; c.z.face = -c.l; som("passo"); }, p(dt, u) { fumaca(dt); c.br = 1 - u * .6; if (uma("t", 1.2)) som("passo"); }, cam: () => [X(), 74, 1] },
      { f: 2, n: 1, p: fumaca, cam: () => [X(), 66, 1] },
      { d: 1.8, i() { tomba(15); c.br = .2; }, cam: () => [X(), 110, 2.2] },
      { f: 3, n: 99, l: [.5, .3], cam: () => [P().x - c.l * 10, 80, 1] },
      { d: 3, fim: 1, cam: () => [X(), 120, .9] }] },
    // Dor: salvou onze e afogou quem veio buscar ele. Ele mesmo volta para o mar; o último apito vem de longe
    copa: { cor: [.4, .85, 1], nome: ["CLÁUDIO", "Salva-vidas. Doze."], B: [
      { d: 1.5, l: [.42, .5], i() { tomba(14); }, p(dt) { gota(R() < .4 ? 1 : 0); }, cam: () => [X(), 98, 4] },
      { f: 0, n: 16, l: [.6, .6], p(dt) { vem(dt, X() + c.l * 48, 54); if (R() < dt * 8) gota(1); }, cam: () => [X() + c.l * 12, 78, 1.3] },
      { f: 1, n: 1, i() { c.z.desp = 0; som("agua", .8); }, p(dt) { mar(dt, .5); }, cam: () => [meio(), 90, 1.2] },
      { d: 4.6, p(dt, u) { mar(dt, .5 + u * .5); zanda(dt, 24, -c.l); c.z.afunda = Math.max(0, u - .15) * 150; gota(R() < .5 ? 2 : 0, 26); if (uma("a", 1)) som("agua", 1); if (u > .97) c.z.some = 1; }, cam: () => [X() + c.l * 20, 120, 1] },
      { f: 2, n: 99, p(dt) { mar(dt, 1); }, cam: () => [P().x - c.l * 30, 116, 1] },
      { d: 3.8, fim: 1, p(dt) { mar(dt, .7); if (uma("w", 1)) CINE.som.toca("assobio2"); }, cam: () => [P().x - c.l * 60, 140, .8] }] },
    // Dor: foi levado a matar a própria bateria, sorrindo. Livre do ferro, ele dança a última. É a cena mais bonita e a mais triste
    lapa: { cor: [1, .8, .35], nome: ["SEU NILTON", "Carteiro. Rei por onze anos."], B: [
      { d: 1.3, l: [.4, .4], i() { tomba(14); }, cam: () => [X(), 104, 4] },
      { f: 0, n: 17, l: [.66, .7], p(dt) { vem(dt, X() + c.l * 52, 60); }, cam: () => [X() + c.l * 12, 76, 1.3] },
      { d: 5.4, l: [.95, 1.15], i() { c.xd = X(); c.br = 1.5; }, p(dt) { const f = c.t * 3.6, k = Math.floor(f) % 8, z = c.z; confete(R() < .7 ? 1 : 0); z.desp = [0, 2, 4, 2, 1, 5, 7, 5][k]; z.face = Math.floor(c.t / 1.1) % 2 ? c.l : -c.l; z.x = c.xd + Math.sin(c.t * 2.8) * 13; z.alto = Math.abs(Math.sin(f * 1.57)) * 3; const b = Math.floor(f / 2); if (b !== c.bt) { c.bt = b; som(b % 4 === 3 ? "batida" : "passo", .5); } }, cam: () => [c.xd, 104, 1.5] },
      { f: 1, n: 2, l: [.7, .8], i() { c.z.alto = 0; c.z.desp = 0; c.z.face = c.l; c.br = 1; }, p() { confete(R() < .2 ? 1 : 0); }, cam: () => [X() + c.l * 14, 72, 1.2] },
      { f: 2, n: 99, i() { c.z.desp = 12; }, p() { confete(R() < .1 ? 1 : 0); }, cam: () => [meio(), 74, 1.1] },
      { d: 3.6, fim: 1, l: [.4, .35], i() { tomba(14); }, p() { if (uma("c", 1.2)) som("impacto", .3); }, cam: () => [X(), 78 + 60 * c.u, 1] }] },
    // Dor: chegou tarde à única estação que importava. Volta ao posto, de costas para o Marcos, e a luz da plataforma entra
    trem: { cor: [.7, .9, 1], nome: ["SEU VALDIR", "Fim da linha."], B: [
      { d: 1.3, l: [.42, .4], i() { c.z.desp = 13; }, p: lampada, cam: () => [X(), 92, 4] },
      { d: 2.2, i() { c.z.face = -c.l; }, p(dt) { lampada(); zanda(dt, 16, -c.l); }, cam: () => [X(), 96, 1.4] },
      { f: 0, n: 14, l: [.55, .45], i() { c.z.desp = 0; }, p: lampada, cam: () => [X() - c.l * 8, 70, 1.2] },
      { d: 3, l: [1.1, .3], p(dt, u) { c.br = 1 + u * 3; if (uma("s", .3)) som("lampada", .8); }, cam: () => [X() - c.l * 20, 84, 1] },
      { f: 1, n: 99, i() { c.br = 4; }, cam: () => [X(), 64, 1] },
      { d: 3, fim: 1, l: [.3, .2], i() { tomba(14); }, p(dt, u) { c.br = 3 * (1 - u); }, cam: () => [X(), 72 + 26 * c.u, 1] }] },
    dono: { cor: [1, .55, .2], B: [{ d: 1.6, l: [.4, .3], i() { tomba(13); }, cam: () => [X(), 92, 4] }, { d: 2, l: [.5, .4], i() { tomba(14); }, cam: () => [X(), 74, 1.2] }] }
  };
  function rola(dt) { const o = c.o; o.x -= c.l * 150 * dt; o.a += c.l * 150 * K / 22 * dt; if (!c.pego && (o.x - P().x) * c.l < 70) o.x = P().x + c.l * 70; }
  function arde(dt, k) { c.fg = k; if (R() < dt * 40 * k) brasa(X(), 10, [7, 2.6, .6], 2); if (R() < dt * 10 * k) pt({ x: X() * K, y: 40, z: -8, s: 6, c: [.1, .09, .09], a: .3, vx: rnd(-8, 8), vy: rnd(30, 50), vida: 1.6, cres: 12, luz: 1 }); }
  function chove(dt) { if (R() < dt * 9) papel(X()); }
  function pisca() { c.br = Math.sin(c.tt * 5) > 0 ? 1 : .15; }
  function lampada() { c.br = R() < .06 ? .3 : 1; }
  function fumaca(dt) { if (R() < dt * 5) pt({ x: X() * K + rnd(-50, 50), y: 4, z: -16, s: 5, c: [.4, .08, .06], a: .22, vx: rnd(-8, 8), vy: rnd(10, 26), vida: 2, cres: 9, luz: 1 }); }
  function mar(dt, v) { const V = window.VILOES && VILOES.V; if (V) V.mare += (v - V.mare) * (1 - Math.exp(-dt * 1.4)); }
  const confete = (n) => { if (!n) return; const C = [[1.4, 1.1, .3], [1.2, .3, .3], [.4, .9, 1.3], [.5, 1.1, .5]]; pt({ x: c.z.x * K + rnd(-160, 160), y: rnd(130, 210), z: rnd(-20, 40), s: rnd(1, 1.8), c: C[R() * 4 | 0], a: .9, vx: rnd(-14, 14), vy: rnd(-40, -22), vida: rnd(3, 5), gira: rnd(3, 7), luz: 1, dx: 2, dy: 1.2 }); };
  const tipo = (z) => z.vil === "agente" || z.vil === "mecha" || z.vil === "antena" || z.vil === "drone" ? "" : z.vil ? (E[z.vil] ? z.vil : "") : !z.boss ? "" : z.cap ? "cap" : window.HIST && HIST.camp() && M().id === "lapa" && !(window.ETAPA && ETAPA.on) ? "dono" : z.etapa ? "" : "obs";
  function falas(k, z) { if (k === "dono") return []; if (!HIST.camp()) return SO[k]; const r = window.ROTEIRO || {}, m = r[M().id] || {}; if (k === "trem") return r.metro && r.metro.chefe && r.metro.chefe.cai || achaTrem() || SO.trem; const f = k === "obs" || k === "cap" ? m.chefe && m.chefe[14] && m.chefe[14].cai : m.vilao && m.vilao.cai; return f || SO[k]; }
  const achaTrem = () => { for (const k in ROTEIRO) { const q = ROTEIRO[k] && ROTEIRO[k].chefe; if (q && /MAQUINISTA/.test(q.nome || "") && q.cai) return q.cai; } };
  const online = () => typeof ONL !== "undefined" && ONL.live && ONL.live();
  /** a cada passo do jogo: um chefe acabou de morrer? */
  function vigia() {
    if (pend.length && !c && !CINE.on && (FEITO.has(pend[0]) || !S.zs.includes(pend[0]))) entrega();
    if (eco && eco.run !== S.runId) eco = null; if (eco && !CINE.on && !HIST.X.falando && S.t > eco.t && !(S.buyPhase && S.buyPhase.active) && S.player && !S.player.dead) { const f = eco.l[eco.i++]; if (f) { eco.t = S.t + 3.4; try { HIST.X.diz(f[0], f[1]); } catch (e) {} } else eco = null; }
    if (c || S.mode !== "play" || S.attract || !S.player || CINE.on || !window.PONTE || !PONTE.on) return; for (const z of S.zs) if (z.state === "dead" && !FEITO.has(z)) { const k = tipo(z); if (!k) continue; FEITO.add(z); if (online() || S.player.dead) return; comeca(z, k); return; }
  }
  /** chefes cuja queda o filme já contou até o fim (o trem que tomba) */
  const VIU = new Set();
  function comeca(z, k) { if (window.RINHA) RINHA.libera(k);
    const p = S.player, l = Math.sign(p.x - z.x) || 1, on = window.ETAPA && ETAPA.on; z.alto = 0; z.agach = 0; z.mira = null; z.face = l; if (z.ex) z.ex.pose = null; if (window.GOLPES && GOLPES.limpa) GOLPES.limpa(() => true); S.bwaves = []; S.bspikes = []; S.beam = null;
    c = { z, k, e: E[k], l, t: 0, tt: 0, f: {}, i: -1, u: 0, br: 1, on, pt: 0, falas: falas(k, z), curta: !HIST.camp() }; for (const o of S.zs) if (o !== z) o._cala = 1; if (c.e.cai) c.e.cai();
    const id = window.CINE && CINE.filmeDe && CINE.filmeDe(z, "cai"); if (id) { z.desp = 13; S.cam.shake = 14; som("impacto", 1); const b = () => { if (!c) return; const p = S.player; if (Math.abs(p.x - z.x) < 60) p.x = z.x + c.l * 60; p.face = -c.l; if (window.ARENA) ARENA.solta(); if (id === "metro.cai") VIU.add(z); acaba(); }; if (CINE.cena(id, b, () => { const q = c; c = null; tocaVelha(q); })) return; }
    tocaVelha(c); }
  /** sem filme (aparelho fraco, outro personagem, fora da campanha): a despedida dentro do jogo */
  function tocaVelha(q) { c = q; const z = c.z; c.inteira = 1;
    z.desp = 13; CINE.trava([["", "..."]], { x: z.x, mh: 96, cena: passo, fim: acaba }); S.cam.shake = 12; som("impacto", 1); CINE.clima.exp = 1.7;
  }
  /** fala de número f: cada batida leva n linhas; fora da campanha a primeira leva tudo e o resto se cala */
  function trecho(b) { if (c.curta || c.inteira) return c.pt++ ? [] : c.falas; const r = c.falas.slice(c.pt, c.pt + b.n); c.pt += b.n; return r; }
  let q0 = null, resto = null, paga = null; const pend = [];
  const DELE = /ADEMIR|MOACIR|RECIBO|CLÁUDIO|NILTON|ELIAS|CAPIT|MAQUIN/;
  /** chamado pelo cinema no lugar da conversa comum. true = acabou */
  function passo(dt, q) {
    const z = c.z, p = S.player; q0 = q; c.tt += dt; p.vx = 0; if (q.pular) return true;
    if (!c.b || c.fimB) { const b = c.b = c.e.B[++c.i]; if (!b) return true; c.t = 0; c.f = {}; c.fimB = 0; c.ok = 0; c.fl = 0; c.u = 0; if (b.l) luz(b.l[0], b.l[1]); if (b.i) b.i(); if (b.f != null) { const r = trecho(b); if (r.length) { q.fala(r); c.fl = 1; } else if (!b.d) { c.fimB = 1; return false; } } if (b.tecla) { q.dica(b.tecla); q.toque(); } if (b.fim && c.e.nome && !c.curta) q.nome(c.e.nome[0], c.e.nome[1]); }
    const b = c.b, D = b.d || 0; c.t += dt; if (b.tecla && q.toque() && c.t > .4) c.ok = 1; { const al = p.face > 0 ? .55 : Math.PI - .55; p.aim += Math.atan2(Math.sin(al - p.aim), Math.cos(al - p.aim)) * (1 - Math.exp(-dt * 4)); } c.u = D ? cl(c.t / D, 0, 1) : 0; p.face = Math.sign(z.x - p.x) || c.l; if (b.p) b.p(dt, c.u); const g = b.cam(); if (c.fl) { const f = q.agora(); if (f !== c.f0) { c.f0 = f; c.ft = 0; c.qm = f && f[0]; } c.ft += dt; const x = c.qm === "MARCOS" ? p.x : DELE.test(c.qm || "") ? z.x : g[0]; g[0] += (x - g[0]) * .5; g[1] *= (f && f[2] === "pesar" ? .84 : .95) - Math.min(.1, c.ft * .018); g[1] = Math.max(g[1], 66); }
    q.cx(c.on ? g[0] : cl(g[0], 70, M().w - 70), g[1], g[2]);
    if (c.fl) { const f = q.agora(), eu = f && f[0] === "MARCOS"; p.ges = { k: eu ? "ouve" : "chao", fala: eu ? 1 : 0 }; if (q.segue(dt)) { c.fl = 0; q.cala(); } } else p.ges = null;
    if (!c.fl && (b.ate ? b.ate() || c.t > D : b.tecla ? c.ok || c.t > D : c.t >= D)) { c.fimB = 1; if (b.tecla) q.dica(""); } return false;
  }
  /** corpo como a cena o deixa, mesmo quando alguém pula */
  const FICA = { dono: 14 };
  function acaba() { if (c && !c.curta && ECO[c.k]) eco = { run: S.runId, t: S.t + 24, l: ECO[c.k], i: 0 }; const z = c && c.z, p = S.player; if (z) { z.alto = 0; z.desp = FICA[c.k] || 15; z.some = 0; z.afunda = 0; if (z.x < 40 || z.x > M().w - 40) z.x = p.x - c.l * 60; } if (p) { p.agacha = 0; p.ges = null; p.vx = 0; } if (q0) q0.nome(null); if (c && c.o) resto = { x: c.o.x, a: c.o.a, run: S.runId, m: S.mi }; for (const o of S.zs) o._cala = 0; if (c && z && window.RESPEITO && !VIU.has(z)) RESPEITO.arma(c.k, z, c.l); /* no trem que tombou não dá tempo de cigarro */ c = null; entrega(); }
  /** o prêmio espera a cena acabar: arma e dinheiro não flutuam em cima da conversa */
  function entrega() { /* o trem tombou: o prêmio espera ele ficar de pé no túnel e cai do lado dele */ if (pend.length && VIU.has(pend[0]) && S.player) { if (window.ETAPA && ETAPA.on && /^(boss|fim|acorda|fala)$/.test(ETAPA.fase)) return; pend[0].x = S.player.x + 60; pend[0].y = S.player.y; } while (pend.length) { const z = pend.shift(); try { paga(z); } catch (e) { console.error("premio", e); } } }
  /** luz: a dele, quente ou fria, que vai sumindo; e um contraluz para os dois nunca virarem mancha */
  function desenha(PL, LZ) {
    if (resto && (resto.run !== S.runId || resto.m !== S.mi)) resto = null; if (resto) VILOES.pneu(PL, LZ, resto.x * K, 22, resto.a, 0, S.t, 1); if (!c) return; const some = c.b && c.b.fim ? 1 - c.u : 1, x = X() * K, k = c.e.cor, i = c.br * some, l = c.l; if (c.e.foco) LZ.push({ x, y: 300, z: 30, r: 560, c: k, i: 7 * i, dir: [0, -1, -.06], cone: .93, som: 1, limpo: 1 });
    LZ.push({ x: x + l * 26, y: 66, z: 44, r: 170, c: k, i: 2.4 * i, limpo: 1 }, { x: x - l * 60, y: 120, z: -34, r: 220, c: k, i: 4.4 * i, limpo: 1 }, { x: P().x * K + l * 40, y: 110, z: 60, r: 170, c: [.62, .74, 1], i: 1.2, limpo: 1 });
    if (c.o) { const g = c.pego ? c.fg || 0 : 1; VILOES.pneu(PL, LZ, c.o.x * K, 22, c.o.a, c.pego ? 0 : -l * 150, S.t, g < .12); }
  }
  // o prêmio cai calado: na campanha, nada de "CAIU!" nem rugido em cima de quem acabou de agradecer
  if (typeof bossDefeated === "function") {
    const b0 = bossDefeated; paga = (z) => { if (!(window.HIST && HIST.camp())) return b0(z); const t = UI.toast, r = SFX.roar; UI.toast = function (m) { if (!/CAIU/.test(m)) return t.apply(UI, arguments); }; SFX.roar = () => {}; try { return b0(z); } finally { UI.toast = t; SFX.roar = r; } };
    bossDefeated = window.bossDefeated = (z) => { if (!tipo(z)) return b0(z); if (online() || !S.player || S.player.dead || FEITO.has(z) && !(c && c.z === z)) return paga(z); pend.push(z); };
  }
  return { vigia, desenha, tipo, E, viuFilme: (z) => VIU.has(z), feita: (z) => online() || FEITO.has(z) && !(c && c.z === z), get c() { return c; } };
})();
