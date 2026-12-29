// BRIGA DE VILÃO, as regras: dois lutadores, 60 passos por segundo, sem tela nenhuma aqui dentro. A tela e a rede ficam em rinha.js.
// Medidas em pontos do motor (gente = 112 de altura, chão = 0). O mundo é um objeto simples, para poder ir pela rede inteiro.
// Cada vilão tem os golpes de corpo (soco, chute, rasteira, gancho, voadora, agarrão), três combos próprios e oito poderes, um para cada direção.
"use strict";
window.RINHAJ = (() => {
  const T = { E: 1, D: 2, C: 4, B: 8, S: 16, K: 32, P: 64, F: 128, X: 256 }, LADO = 316, GRAV = .44, VIDA = 1000, ESCUDO = 450, DANO = 1.14, VIRA = 230, VIROU = 128, cl = (v, a, b) => v < a ? a : v > b ? b : v;
  // ---------- os dez ----------
  // vel anda, pulo, forca (dano), vida, l = meia largura do corpo; cor = luz dos poderes; m = mapa de casa
  // pod: 0 reto, 1 frente, 2 rasteiro, 3 para cima, 4 no ar para baixo, 5 prisão, 6 em volta, 7 especial. Cada um só diz o que tem de diferente.
  const VIL = {
    ademir: { n: "SEU ADEMIR", ap: "O homem da maquita", vel: 2.5, pulo: 9.6, forca: 1.03, vida: 1.05, l: 19, cor: [1, .55, .18], m: "adega",
      pod: [{ n: "Cometa de aço", gira: 26, v: 5.6 }, { n: "Meia-lua derretida" }, { n: "Espinhaço de laje" }, { n: "Pilar em brasa" }, { n: "Prego broca", v: 7 }, { n: "Caixão de concreto", muro: 1 }, { n: "Ciclone da obra" }, { n: "BOLA DE DEMOLIÇÃO", t: "cai", q: 3 }] },
    moacir: { n: "SEU MOACIR", ap: "Desmanche", vel: 2.15, pulo: 9, forca: 1.01, vida: 1.02, l: 22, cor: [1, .42, .1], m: "lava",
      pod: [{ n: "Pneu fera", rola: 1, gira: 20, v: 4.6, d: 88 }, { n: "Punho de motor" }, { n: "Garras de óleo" }, { n: "Oito cilindros" }, { n: "Porta meteoro", gira: 14 }, { n: "Muro de tijolo", muro: 1 }, { n: "Furacão de fogo" }, { n: "PERDA TOTAL", t: "cai", q: 3 }] },
    toninho: { n: "TONINHO RECIBO", ap: "O cartório é dele", vel: 3, pulo: 10, forca: 0.94, vida: 0.93, l: 15, cor: [1, .86, .55], m: "quadra",
      pod: [{ n: "Pássaro de recibo", q: 3, v: 6, d: 34 }, { n: "Carimbo: NEGADO" }, { n: "Fila de mãos", v: 5 }, { n: "Torre de processos" }, { n: "Pena do dragão", v: 8 }, { n: "Casulo de fita" }, { n: "Redemoinho de papel" }, { n: "LIVRO DE REGISTRO", t: "cai", q: 4 }] },
    afogado: { n: "CLÁUDIO, O AFOGADO", ap: "A maré é dele", vel: 2.7, pulo: 9.9, forca: 1.05, vida: 1.04, l: 16, cor: [.25, .75, 1], m: "copa",
      pod: [{ n: "Dragão do mar", onda: 1 }, { n: "Punho de água" }, { n: "Onda de garras" }, { n: "Gêiser" }, { n: "Tubarão vivo" }, { n: "Bolha da maré", v: 3.8, preso: 96 }, { n: "Tromba-d'água" }, { n: "RESSACA", t: "atravessa" }] },
    momo: { n: "REI MOMO", ap: "O carnaval não acabou", vel: 2, pulo: 8.8, forca: 1.21, vida: 1.22, l: 27, cor: [1, .8, .25], m: "lapa",
      pod: [{ n: "Coroa cortante", volta: 1, gira: 18, v: 6.4 }, { n: "Punho dourado" }, { n: "Cobras de serpentina" }, { n: "Queima de fogos" }, { n: "Surdo de primeira", gira: 10 }, { n: "Nó de serpentina" }, { n: "Giro das baianas" }, { n: "O LEÃO ABRE-ALAS", t: "atravessa" }] },
    dono: { n: "DONO DO ESCURO", ap: "Apaga a luz", vel: 2.8, pulo: 10, forca: 1.09, vida: 1.03, l: 19, cor: [1, .85, .15], m: "lapa",
      pod: [{ n: "Onça caçadora", segue: 1, v: 4.4 }, { n: "Três garras" }, { n: "Floresta do breu" }, { n: "Raio amarelo" }, { n: "Boca da onça" }, { n: "Mãos da fumaça" }, { n: "Furacão do breu" }, { n: "A ONÇA", t: "atravessa" }] },
    maquinista: { n: "O MAQUINISTA", ap: "Última estação", vel: 2.45, pulo: 9.5, forca: 0.96, vida: 0.94, l: 17, cor: [.45, .75, 1], m: "laje",
      pod: [{ n: "Roda de trem", rola: 1, gira: 24, v: 5.8 }, { n: "Pistão a vapor" }, { n: "Terceiro trilho", v: 6 }, { n: "Grito de vapor" }, { n: "Meteoro de carvão" }, { n: "Grade da estação" }, { n: "Furacão da caldeira" }, { n: "TREM DAS DEZ", t: "atravessa", v: 11 }] },
    observador: { n: "ELIAS, O OBSERVADOR", ap: "Vê todos os lados", vel: 3.0, pulo: 10.2, forca: 0.99, vida: 0.97, l: 15, cor: [1, .12, .08], m: "laje",
      pod: [{ n: "Olho a laser", v: 8, d: 66 }, { n: "Mão de cabo" }, { n: "Tentáculos de cabo" }, { n: "Grade de laser" }, { n: "Drone suicida", segue: 1 }, { n: "Sala de monitores", preso: 92 }, { n: "Tempestade de estática" }, { n: "O OLHO", t: "feixe" }] },
    capitao: { n: "CAPITÃO BRITO", ap: "Ninguém passa", vel: 2.6, pulo: 9.4, forca: 1.08, vida: 1.11, l: 18, cor: [1, .3, .15], m: "cristo",
      pod: [{ n: "Caveira em fogo", q: 2, v: 6 }, { n: "Punho de ferro" }, { n: "Serpentes de arame" }, { n: "Campo minado" }, { n: "Míssil", v: 7.6 }, { n: "Algema" }, { n: "Furacão da capa" }, { n: "CAVEIRÃO", t: "atravessa" }] },
    agente: { n: "AGENTE 000", ap: "Não consta em relatório", vel: 3.1, pulo: 10.2, forca: 0.95, vida: 0.94, l: 15, cor: [1, .82, .4], m: "copa",
      pod: [{ n: "Pulso dourado", v: 7.4 }, { n: "Punho de luz", corre: 5 }, { n: "Lâmina de energia", v: 5.4 }, { n: "Luz orbital" }, { n: "Maleta faminta" }, { n: "Campo de força" }, { n: "Gravatas cortantes" }, { n: "SATÉLITE", t: "orbita", q: 4 }] } };
  const QUEM = Object.keys(VIL); // chefe de São Paulo entra aqui na lista VIL com c: "SÃO PAULO" e m: o mapa dele; a tela, o cadeado e a rede já pegam sozinhos
  // a segunda forma: quem perde um round levanta assim
  const SEG = {"ademir": {"n": "ADEMIR DUAS MAQUITAS", "pod": {"0": {"n": "Dois cometas"}, "1": {"n": "Meia-lua dupla"}}}, "moacir": {"n": "MOACIR LANÇA-CHAMAS", "pod": {"3": {"n": "Oito cilindros em brasa"}, "1": {"n": "LANÇA-CHAMAS", "art": 8, "jato": 1, "v": 0, "gruda": 1, "vezes": 4, "cada": 8, "vida": 42, "d": 33, "l": 156, "a": 84, "x": 118, "y": 60, "t": 62, "st": 18, "bk": 5}}}, "toninho": {"n": "TONINHO INDEFERIDO"}, "afogado": {"n": "CLÁUDIO DO FUNDO"}, "momo": {"n": "REI MOMO DE OURO"}, "dono": {"n": "A ONÇA SOLTA"}, "maquinista": {"n": "LOCOMOTIVA"}, "observador": {"n": "ELIAS, MIL OLHOS"}, "capitao": {"n": "BRITO, A CAVEIRA"}, "agente": {"n": "AGENTE 000 DE OURO"}}; for (const n in SEG) { const K_ = RINHAG.KIT[n]; VIL[n].seg = { n: SEG[n].n, pod: K_.seg || {} }; Object.assign(VIL[n], { pod: K_.pod, combo: K_.combo, jeito: K_.jeito, rit: K_.rit, danoB: K_.dano, alc: K_.alc }); } // golpes, combos e jeito de cada um: rinha-golpes.js
  // ---------- o personagem do jogador: em cada direção, uma skill do jogo no lugar do poder ----------
  // arte = desenhos em noir/pecas/ (mais de um = passos de corrida); s = som; e = tamanho do desenho
  const L_ = "luta/pw-eu-", E_ = "etapas/", RM = "remaster/arma-";
  // Fora daqui, de propósito: GAMBIARRA, FALA COM DEUS, BAZUCA, RPG, BARRETT, M249 e M60. Arma especial desequilibra o Marcos.
  // ---------- armas do jogo na briga: k = família, d = força dentro da família (tirada do dano e da cadência do jogo) ----------
  const FAM = { pistol: { q: 3, cad: 8, i: 11, d: 25, v: 24, st: 15 }, smg: { q: 8, cad: 4, i: 10, d: 11, v: 24, st: 13 }, rifle: { q: 5, cad: 6, i: 12, d: 17, v: 27, st: 15 }, shotgun: { q: 1, cad: 1, i: 14, d: 92, v: 26, st: 24, alc: 11, derr: 1 }, sniper: { q: 1, cad: 1, i: 22, d: 98, v: 40, st: 26, derr: 1 } };
  const ARMAS = Object.fromEntries([["pistol", "OITÃO .38", "pistol", 1.02], ["quadrada", "QUADRADA", "pistol", .98], ["glock", "GLOCK-18", "pistol", .96], ["uspb", "USP", "pistol", 1], ["usp", "USP-S", "pistol", 1.02], ["fiveseven", "FIVE-SEVEN", "pistol", 1], ["deagle", "DESERT EAGLE", "pistol", 1.1], ["smg", "MAC-10", "smg", 1], ["skorpion", "SKORPION", "smg", .97], ["uzi", "UZI", "smg", 1.02], ["mp5", "MP5", "smg", 1.05], ["p90", "P90", "smg", 1.05], ["shotgun", "DOZE", "shotgun", .98], ["serrada", "CANO SERRADO", "shotgun", 1.05], ["spas", "SPAS-12", "shotgun", 1], ["pump", "SHOTGUN", "shotgun", 1], ["tatica", "TÁTICA", "shotgun", 1], ["akcurta", "AK CURTA", "rifle", .97], ["rifle", "AK-74", "rifle", 1.02], ["ia2", "IA2", "rifle", 1], ["g36", "G36", "rifle", 1], ["m4", "M4A1", "rifle", 1], ["galil", "GALIL", "rifle", 1], ["aug", "AUG", "rifle", 1.02], ["fal", "FAL", "rifle", 1.08], ["g3", "G3", "rifle", 1.05], ["scar", "SCAR-H", "rifle", 1.07], ["caca", "RIFLE DE CAÇA", "sniper", .96], ["mosquetao", "MOSQUETÃO", "sniper", 1], ["papo", "PAPO AMARELO", "sniper", .94], ["dragunov", "DRAGUNOV", "sniper", .97], ["awp", "AWP", "sniper", 1.05]].map(([id, n, k, d]) => [id, { id, n, k, ...FAM[k], d: Math.round(FAM[k].d * d) }]));
  const BALAS = [{ n: "Bala comum" }, { n: "Bala explosiva", id: "boom" }, { n: "Bala incendiária", id: "fogo", q: 180, dot: .42 }, { n: "Bala venenosa", id: "veneno", q: 300, dot: .5 }];
  // o cachorro da mordida: quanto tempo ele segura e quanto tira por aperto
  const CAES = [{ id: "caramelo", n: "RALPH", q: 84, d: 9, v: 7 }, { id: "robo", n: "RALPH ROBÔ", q: 94, d: 11, v: 7.4 }, { id: "turbo", n: "RALPH MASTER", q: 104, d: 14, v: 8.4 }], cao = (i, a) => i ? "ralph/" + CAES[i].id + "-" + a : E_ + "ralph-" + a;
  // u = o que a skill faz (função MEUS lá embaixo). Nada aqui é poder: é arma, bicho, máquina e rojão
  const MORDE = { n: "Mordida", u: "cao", s: "cachorro", i: 12, t: 32, p: 10, cd: 230 }, BOTE = { n: "Bote", u: "bote", s: "cachorro", i: 12, t: 36, p: 22, d: 82, cd: 130 }, LASER = { n: "Laser", u: "laser", s: "laser", i: 20, t: 60, p: 22, d: 25, cd: 190, m: 3, arte: [RM + "usp"] }, DRONES = { n: "Drones atiradores", u: "drones", s: "dronetiro", i: 14, t: 34, p: 18, q: 3, cd: 520, arte: [E_ + "drone"] }, ROJAO = { n: "Rojão na cara", u: "rojao", s: "rojao", i: 18, t: 46, p: 22, d: 98, v: 8.4, cd: 150, m: 2, arte: [L_ + 0] };
  const gran = (n, id, x) => ({ n, u: "granada", id, s: "granada", i: 8, t: 30, p: 12, d: 84, r: 66, cd: 110, arte: [RM + id], ...x });
  const SK = [
    [{ n: "Arma", u: "arma", p: 22, m: 1 }],
    [ROJAO, LASER, { n: "Taco de prego", s: "taco", arte: [L_ + 1] }, BOTE],
    [MORDE, BOTE, { ...ROJAO, n: "Rojão rasteiro", baixo: 1, p: 22 }],
    [{ n: "Caixa de rojão", s: "caixa", arte: [L_ + 3] }, DRONES, LASER],
    [gran("Garrafa em chamas", "molotov", { s: "molotov", fogo: 1, d: 58 }), gran("Abacaxi", "frag"), gran("Granada quicante", "quica", { pula: 2 }), gran("Térmica", "termica", { fogo: 1, d: 62 }), gran("Cacho", "cacho", { d: 60, r: 92, kids: 1 })],
    [DRONES, { n: "Pó na cara", u: "nuvem", s: "nuvem", i: 12, t: 34, p: 22, d: 14, cd: 260 }, MORDE],
    [{ n: "Pó mágico", u: "po", s: "anel", i: 16, t: 34, p: 23, cd: 620 }, { n: "Pó na cara", u: "nuvem", s: "nuvem", i: 12, t: 34, p: 22, d: 14, cd: 260 }, DRONES],
    [{ n: "GUARÁ-01", s: "robo", arte: [E_ + "mecha-cabeca-verde"], t: "robo", esc: 1.4 }, { n: "PENTE CHEIO", u: "pente", s: "carga", i: 12, t: 96, p: 22, m: 1 }, { n: "ENXAME DE DRONES", u: "drones", s: "enxame", i: 12, t: 40, p: 18, q: 7, arte: [L_ + 7] }, { n: "MATILHA", u: "matilha", s: "matilha", i: 12, t: 50, p: 22 }, { n: "CHUVA DE ROJÃO", s: "chuva", arte: [L_ + 0], t: "cai", q: 4, esc: 2, ang: -1.57 }]];
  const SEQ = ["SSS", "SSK", "SKK", "KSK"], FIM = [0, 1, 3, 2, 6], cab = (v, n) => Number.isInteger(v) && v >= 0 && v < n ? v : 0;
  const limpaMeu = (c) => { c = c || {}; return { arma: Object.hasOwn(ARMAS, c.arma) ? c.arma : "m4", bala: cab(c.bala, 4), cao: cab(c.cao, 3), sk: SK.map((l, i) => cab(c.sk && c.sk[i], l.length)), cb: SEQ.map((_, i) => FIM.includes(c.cb && c.cb[i]) ? c.cb[i] : [0, 1, 2, 3][i]) }; };
  /** a skill de uma direção, já com a arma e o cachorro escolhidos */
  function skill(m, i) { const o = SK[i][m.sk[i]]; if (o.u === "arma") { const a = ARMAS[m.arma]; return { ...o, n: a.n, s: "", arte: [RM + a.id], i: a.i, t: a.i + a.q * a.cad + 14, cd: a.i + a.q * a.cad + 44 }; } if (o.u === "pente") return { ...o, arte: [RM + m.arma] }; if (o.u === "cao" || o.u === "bote" || o.u === "matilha") return { ...o, n: o.u === "matilha" ? o.n : o.n + " do " + CAES[m.cao].n, arte: o.u === "bote" ? [cao(m.cao, "pula")] : [0, 1, 2, 3].map((k) => cao(m.cao, "corre" + k)) }; return o; }
  /** põe (ou troca) um lutador do jogador na lista. id = eu, eu0, eu1... */
  function registra(id, c, nome) { const m = limpaMeu(c); VIL[id] = { n: String(nome || "VOCÊ").toUpperCase(), ap: "Cria da quebrada", eu: 1, cfg: m, vel: 2.85, pulo: 10, forca: 1.07, vida: 1.07, l: 16, cor: [1, .8, .45], m: "adega", seg: { n: "NA ADRENALINA" }, pod: SK.map((_, i) => skill(m, i)), combo: Object.fromEntries(SEQ.map((q, i) => [q, m.cb[i]])) }; return VIL[id]; }
  // o que todo poder daquela direção faz. l, a = tamanho do desenho; i = quadro em que nasce; t = quadros do golpe
  const POD = [
    { i: 12, t: 34, p: 22, d: 72, l: 62, a: 46, v: 5.2, y: 62, vida: 110, st: 20, bk: 13, e: 4 },
    { i: 15, t: 46, p: 22, d: 124, l: 128, a: 96, v: 9, y: 58, vida: 17, st: 26, bk: 18, e: 8, derr: 1, corre: 2.5 },
    { i: 13, t: 40, p: 10, d: 76, l: 128, a: 44, v: 4.6, y: 20, vida: 62, st: 22, bk: 14, e: 3, derr: 1, alt: "b" },
    { i: 9, t: 46, p: 18, d: 108, l: 70, a: 158, v: 0, y: 78, vida: 24, st: 26, bk: 18, e: 2, sobe: 11.5, x: 46 },
    { i: 8, t: 30, p: 12, d: 82, l: 92, a: 84, v: 5.6, vy: -5, y: 40, vida: 60, st: 20, bk: 14, e: 4, derr: 1, alt: "c" },
    { i: 17, t: 42, p: 22, d: 20, l: 60, a: 60, v: 3.3, y: 56, vida: 90, st: 20, bk: 14, e: 1, preso: 84 },
    { i: 7, t: 50, p: 19, d: 30, l: 150, a: 138, v: 0, y: 66, vida: 36, st: 15, bk: 10, e: 3, gruda: 1, vezes: 4, cada: 9 },
    { i: 10, t: 60, p: 22, d: 62, st: 26, bk: 18, e: 5 }];
  const _po = {}, poder = (n, k, f2) => { // golpe próprio (u) vale como está escrito; os de molde antigo completam com POD
    const seg = f2 && VIL[n].seg && VIL[n].seg.pod && VIL[n].seg.pod[k], eu = VIL[n].eu, ch = n + k + (f2 ? "b" : "a"); if (!eu && _po[ch]) return _po[ch]; const m = { ...VIL[n].pod[k], ...seg };
    if (m.u) return eu ? { ...POD[k], ...m, k } : (_po[ch] = { p: 22, e: 4, st: 20, bk: 14, ...m, k }); const o = { ...POD[k], ...m, k };
    if (f2) { if (k === 0) o.q = (o.q || 1) + 1; else if (k === 1 && !o.jato) { o.l *= 1.2; o.a *= 1.2; o.corre = 4; } else if (k === 2) { o.vezes = 2; o.cada = 12; o.v *= 1.15; } else if (k === 3) o.duplo = 1; else if (k === 4) o.q = 2; else if (k === 5) { o.preso = 108; o.v *= 1.3; } else if (k === 6) { o.vezes = 5; o.vida = 44; } else if (o.t === "atravessa") o.v = (o.v || 8.6) * 1.12; } return o; };
  // golpes de corpo: i começa a bater, a = quantos quadros bate, x0..x1 e y0..y1 = onde pega, alt b = rasteiro (defende agachado), c = por cima (defende em pé)
  const NOR = {
    soco: { t: 19, i: 5, a: 3, d: 40, x: 64, y0: 50, y1: 94, st: 17, bk: 11, e: 2.4, p: [[0, 8], [4, 9], [13, 8]], som: "soco" },
    soco2: { t: 21, i: 6, a: 3, d: 44, x: 66, y0: 50, y1: 100, st: 19, bk: 12, e: 2.4, p: [[0, 8], [5, 12], [14, 8]], som: "soco" },
    chute: { t: 30, i: 9, a: 4, d: 76, x: 78, y0: 56, y1: 112, st: 23, bk: 15, e: 5, p: [[0, 8], [7, 16], [20, 8]], som: "chute" },
    rasteira: { t: 32, i: 8, a: 4, d: 58, x: 76, y0: 0, y1: 26, st: 20, bk: 14, e: 3, derr: 1, alt: "b", p: [[0, 10], [6, 17], [20, 10]], som: "chute" },
    gancho: { t: 40, i: 6, a: 6, d: 88, x: 46, y0: 36, y1: 150, st: 26, bk: 16, e: 1.6, sobe: 9.6, p: [[0, 10], [5, 18], [22, 8]], som: "chute" },
    voadora: { t: 60, i: 5, a: 40, d: 70, x: 62, y0: -14, y1: 62, st: 22, bk: 15, e: 4.4, alt: "c", ar: 1, p: [[0, 11], [4, 21]], som: "chute" },
    socoar: { t: 60, i: 4, a: 12, d: 46, x: 54, y0: 0, y1: 84, st: 18, bk: 12, e: 2.6, alt: "c", ar: 1, p: [[0, 11], [3, 12], [18, 11]], som: "soco" },
    agarra: { t: 34, i: 6, a: 2, d: 0, x: 48, y0: 0, y1: 200, p: [[0, 8], [5, 22], [20, 12]] } };
  /** o mesmo soco sai diferente em cada um: ritmo, peso e alcance próprios */
  const _nor = {}, norDe = (n, g, f2) => { const v = VIL[n]; if (v.eu) return NOR[g]; const c = n + g + (f2 ? 2 : 1); if (_nor[c]) return _nor[c]; const z = NOR[g], k = (v.rit || 1) * (f2 && n === "afogado" ? 1.08 : f2 && n === "toninho" ? 1.14 : 1), d = (v.danoB || 1) * (f2 && n === "toninho" ? 1.3 : 1), R_ = Math.round; return _nor[c] = { ...z, rit: k, t: R_(z.t * k), i: Math.max(3, R_(z.i * k)), a: Math.max(2, R_(z.a * k)), d: R_(z.d * d), x: z.x + (g === "agarra" ? 0 : v.alc || 0), p: z.p.map(([t, q]) => [R_(t * k), q]) }; };
  // três combos de botão: soco, soco e mais um. O último solta o poder em tamanho menor, por isso cada vilão termina do seu jeito
  const COMBO = { "SSS": 1, "SSK": 3, "SKK": 2, "KSK": 6 };

  const novoF = (n, i, f2 = 0) => { const v = VIL[n]; return { n, i, x: i ? 92 : -92, y: 0, vx: 0, vy: 0, d: i ? -1 : 1, hp: VIDA, en: 0, st: "livre", t: 0, g: null, bateu: 0, inv: 0, seq: "", seqT: 0, cd: [0, 0, 0, 0, 0, 0, 0, 0], buf: 0, bufT: 0, ant: 0, ent: 0, fase: 0, p: 0, a: 0, co: 0, coD: 0, preso: 0, fl: 0, v: v.vida, esp: 0, rec: VIDA, es: ESCUDO, f2, sta: null, po: 0, mord: 0, m: 0, muro: 0, mt: 0, lento: 0, nega: 0, breu: 0, some: 0, arm: 0, esc: 0, contra: 0, fraco: 0, gi: 0, anc: null }; };
  function novo(a, b, o = {}) { return { q: 0, f: [novoF(a, 0), novoF(b, 1)], pj: [], ev: [], ne: 0, np: 0, fase: "entra", ft: 0, tempo: 99 * 60, round: 1, pl: [0, 0], par: 0, gelo: 0, quem: -1, len: 0, treme: 0, venc: -1, treino: o.treino ? 1 : 0, melhor: o.rounds || 2, perf: 0 }; }
  /** tira vida: o escudo apanha primeiro. Só golpe de verdade nocauteia; fogo, veneno e aperto param em 1 */
  function tira(w, f, d, min = 0) { if (w.fase !== "briga") return; if (f.es > 0) { f.es -= d; if (f.es > 0) return; d = -f.es; f.es = 0; ev(w, "quebrou", f.x, f.y + 60, f.i); } f.hp = Math.max(min, f.hp - d); }
  const ev = (w, t, x = 0, y = 0, a = 0, b = 0) => { w.ev.push([++w.ne, t, Math.round(x), Math.round(y), a, b]); if (w.ev.length > 14) w.ev.shift(); };
  const chao = (f) => f.y <= 0, outro = (w, f) => w.f[1 - f.i], muda = (f, st) => { f.st = st; f.t = 0; };
  const baixo = (f) => f.st === "livre" && f.ent & T.B && chao(f), altura = (f) => f.st === "chao" ? 0 : baixo(f) || f.st === "defesa" && f.ent & T.B || f.g === "rasteira" ? 62 : f.y > 0 ? 88 : 104;
  const costas = (f) => f.d > 0 ? T.E : T.D, frente = (f) => f.d > 0 ? T.D : T.E;
  /** está defendendo este golpe? Segurar para trás ou o botão de defesa; rasteiro pede agachado, o que vem de cima pede em pé */
  function defende(f, alt, dx) { if (!chao(f) || !(f.st === "livre" || f.st === "defesa")) return false; const tr = dx > 0 ? T.E : T.D; if (!(f.ent & (T.F | tr))) return false; const b = !!(f.ent & T.B); return alt === "b" ? b : alt === "c" ? !b : true; }
  /** alguém leva um golpe. o = números do golpe, dx = para que lado ele empurra */
  function leva(w, f, o, dx, x, y, esp) {
    const q = outro(w, f); if (f.inv > 0 || f.st === "ko") return 0; const lado = dx || q.d; if (f.muro) return racha(w, f, q, lado, x, y); if (f.some) return 0;
    if (f.contra > 0 && esp !== 2 && chao(f)) { f.contra = 0; f.nb = 1; f.inv = 20; muda(q, "dor"); q.dur = 34; q.vx = -lado * 1; ev(w, "defesa", x, y); w.par = 12; return 1; }
    if (f.esc > 0 && lado === -f.d) { ev(w, "defesa", x, y); w.par = 4; q.vx -= esp ? 0 : lado * 2.4; return 1; }
    if (f.arm > 0 && esp !== 2 && !o.preso) { tira(w, f, Math.round(o.d * VIL[q.n].forca * DANO / f.v * .62), 1); f.fl = 7; w.par = 5; ev(w, "bate", x, y, 0, q.i); return 2; }
    if (f.st !== "preso" && defende(f, o.alt, lado)) { muda(f, "defesa"); f.dur = o.bk || 12; f.vx = lado * (o.e || 2) * .9; q.vx -= chao(q) && !esp ? lado * 1.2 : 0; if (esp) tira(w, f, o.d * DANO * .14, 1); f.en = Math.min(100, f.en + 2.5); w.par = 5; ev(w, "defesa", x, y); return 1; }
    const caindo = f.st === "cai" || f.y > 0; f.co = f.st === "dor" || f.st === "cai" || f.st === "preso" ? f.co + 1 : 1; if (f.co === 1) f.coD = 0; if (f.co > 14 && f.st === "cai") return 0;
    const esc = Math.max(.32, Math.pow(.88, f.co - 1)), d = Math.round(o.d * (q.po > 0 && o.som === "chute" ? 1.5 : 1) * VIL[q.n].forca * (q.f2 ? 1.02 : 1) * (q.breu > 0 ? 1.14 : 1) * DANO / f.v * esc); tira(w, f, d); f.coD += d; f.fl = 7; q.en = Math.min(100, q.en + (esp === 2 ? 0 : o.eng != null ? o.eng : 3 + o.d * .055)); f.en = Math.min(100, f.en + 2 + o.d * .03); f.d = -lado;
    if (o.muro && f.hp > 0 && f.co < 9) { muda(f, "preso"); f.preso = 190; f.mord = 0; f.muro = 1; f.mt = 0; f.pk = q.n; f.vx = 0; f.vy = Math.min(0, f.vy); ev(w, "muro", f.x, 0, q.i); }
    else if (o.preso && f.hp > 0 && f.co < 9) { muda(f, "preso"); f.preso = o.preso; f.mord = o.morde || 0; f.pk = q.n; f.vx = f.vy = 0; if (!f.mord) ev(w, "prende", f.x, f.y + 50, q.i); }
    else if (o.sobe || o.derr || caindo || f.hp <= 0) { muda(f, "cai"); f.vy = Math.max(o.sobe || (o.derr ? 5.4 : 4.4), f.hp <= 0 ? 7 : 0) * (f.co > 5 ? .8 : 1); f.vx = lado * (o.e || 3) * (f.hp <= 0 ? .8 : .62); f.y = Math.max(f.y, 1); }
    else { muda(f, "dor"); f.dur = o.st || 18; f.vx = lado * (o.e || 2.4); if (Math.abs(f.x) > LADO - 24 && chao(q) && !esp) q.vx = -lado * 3; }
    w.par = o.par != null ? o.par : esp ? 7 : o.d > 60 ? 8 : 5; w.treme = Math.max(w.treme, o.d > 60 ? 7 : 3); ev(w, "bate", x, y, o.d > 60 ? 1 : o.eng != null ? 2 : 0, q.i); if (f.co > 1) ev(w, "combo", f.x, f.y + 120, f.co, f.i); if (f.hp <= 0) nocaute(w, f); return 2;
  }
  /** o muro: três pancadas do dono racham e derrubam, e só a queda dele tira vida. 1 inteiro, 2 rachado, 3 cedendo */
  const MURO = { d: 205, derr: 1, sobe: 7.4, e: 6.4, par: 12, eng: 6 };
  function racha(w, f, q, lado, x, y) {
    if (f.mt < 12) return 0; f.mt = 4; w.par = 7; w.treme = Math.max(w.treme, 8); f.preso = Math.max(f.preso, 70); q.en = Math.min(100, q.en + 3);
    if (++f.muro <= 3) { ev(w, "racha", x, y, q.i, f.muro); return 2; }
    f.muro = 0; f.co = 0; muda(f, "livre"); f.ent = 0; ev(w, "desaba", f.x, 0, q.i, 1); w.treme = 16; leva(w, f, MURO, lado, f.x, f.y + 60, 2); w.par = 12; return 2;
  }
  function nocaute(w, f) { if (w.fase !== "briga") return; w.fase = "ko"; w.ft = 0; w.len = 70; w.venc = 1 - f.i; ev(w, "ko", f.x, f.y + 60, f.i); w.pj = w.pj.filter((p) => p.dono !== f.i); }
  // ---------- poderes ----------
  function solta(w, f, o, esc = 1, dir = 0) {
    if (o.u) { ev(w, "solta", f.x + f.d * 40, f.y + 50, o.k, f.i); return usa(w, f, o, esc, 1); }
    const n = o.q && (o.k === 0 || o.k === 4) ? o.q : o.duplo ? 2 : 1, v = VIL[f.n];
    for (let j = 0; j < n; j++) { const an = dir ? .72 : n > 1 ? (j - (n - 1) / 2) * .16 : 0, vx = o.v * Math.cos(an) * f.d, vy = (o.vy || 0) + o.v * Math.sin(an);
      w.pj.push({ id: ++w.np, n: f.n, k: o.k, dono: f.i, x: f.x + f.d * (o.duplo ? j * 98 : 0) + f.d * (o.gruda ? 0 : o.x || (o.k === 1 ? 52 : 38)), y: (o.k === 2 || o.k === 3 ? 0 : f.y) + (o.rola ? o.a / 2 - 2 : o.y * (o.gruda || o.k === 3 ? 1 : 1)), vx, vy, t: 0, vida: Math.round(o.vida * (esc < 1 ? .8 : 1)), e: esc, d: f.d, a: 0, bt: 0, nb: 0, o: { d: Math.round(o.d * (esc < 1 ? .5 : 1)), l: o.l * esc, a: o.a * esc, st: o.st, bk: o.bk, e: o.e, derr: o.derr, sobe: o.sobe, alt: o.alt, preso: esc < 1 ? 0 : o.preso, muro: esc < 1 ? 0 : o.muro || 0, vezes: o.vezes || 1, cada: o.cada || 0, gruda: o.gruda || 0, gira: o.gira || 0, onda: o.onda || 0, volta: o.volta || 0, segue: o.segue || 0, rola: o.rola || 0, art: o.art || 0, jato: o.jato || 0 } }); }
    ev(w, "solta", f.x + f.d * 40, f.y + 50, o.k, f.i); if (o.corre && esc === 1) f.vx = f.d * o.corre * 2; void v;
  }
  function especial(w, f, o) { // o grande: atravessa a tela, cai do céu, feixe do olho ou satélite
    if (o.u) return usa(w, f, o, 1, 2); const q = outro(w, f), b = { n: f.n, k: 7, dono: f.i, a: 0, bt: 0, nb: 0, d: f.d, e: 1, t: 0, vy: 0, g: o.g || "" }, p = (x) => w.pj.push({ id: ++w.np, ...b, ...x });
    if (o.t === "atravessa") p({ x: f.x - f.d * 150, y: 92, vx: f.d * (o.v || 8.6), vida: 92, o: { d: 58, l: 250, a: 184, st: 24, bk: 9, e: 6, vezes: 5, cada: 7, sobe: 3.4, gruda: 0, tipo: "atravessa" } });
    else if (o.t === "cai") for (let j = 0; j < o.q; j++) p({ x: 0, y: 420, vx: 0, t: -14 - j * 34, vida: 60, mira: 1, o: { d: 250 / o.q + 20, l: 150, a: 140, st: 26, bk: 18, e: 4, sobe: 6.5, vezes: 1, tipo: "cai" } });
    else if (o.t === "feixe") p({ x: f.x + f.d * 10, y: 150, vx: 0, vida: 86, o: { d: 52, l: 128, a: 128, st: 18, bk: 9, e: 3.4, vezes: 8, cada: 8, tipo: "feixe" } });
    else if (o.t === "robo") p({ x: cl(f.x - f.d * 62, -LADO, LADO), y: 0, vx: 0, vida: 236, o: { d: 0, l: 0, a: 0, vezes: 0, tipo: "robo" } });
    else for (let j = 0; j < o.q; j++) p({ x: 0, y: 0, vx: 0, t: -20 - j * 30, vida: 24, mira: 1, o: { d: 74, l: 74, a: 330, st: 26, bk: 16, e: 2, sobe: 7, vezes: 1, tipo: "orbita" } });
    void q;
  }
  // ---------- o que o personagem do jogador usa: arma, rojão, laser, drone, cachorro, granada e pó ----------
  const MY = 78, PRESA = /dor|cai|preso|ko|chao|agarrado/;
  function usa(w, f, o, esc, sup) {
    if (!VIL[f.n].eu) return GG.usa(w, f, o, esc);
    const c = VIL[f.n].cfg, a = ARMAS[c.arma], q = outro(w, f), p = (tipo, x) => w.pj.push({ id: ++w.np, n: f.n, k: o.k, dono: f.i, x: f.x, y: f.y + MY, vx: 0, vy: 0, t: 0, vida: 60, e: 1, d: f.d, a: 0, bt: 0, nb: 0, sup, ...x, o: { tipo, l: 20, a: 20, ...x.o } });
    if (o.u === "arma" || o.u === "pente") { const pente = o.u === "pente", n = pente ? Math.round(74 / Math.max(a.cad, a.k === "rocket" ? 24 : a.q === 1 ? 15 : 4)) : esc < 1 ? Math.min(a.q, 3) : a.q + (f.f2 && a.q > 1 ? Math.ceil(a.q * .3) : 0), cad = pente ? 74 / n : a.cad; for (let j = 0; j < n; j++) if (a.k === "rocket") p("rojao", { t: Math.round(-j * cad), vida: 80, v: 9, bz: 1, o: { d: Math.round((pente ? 100 : a.d) * esc), r: 56 } }); else p("bala", { t: Math.round(-j * cad), vida: a.alc || 34, v: a.v, mun: c.bala, o: { d: Math.round((pente ? 330 / n + 6 : a.d) * (esc < 1 ? .7 : 1)), st: a.st, derr: a.derr || j === n - 1 && a.q > 1 && (esc < 1 || pente) ? 1 : 0, cai: a.alc ? 1 : 0, ult: j === n - 1 } }); }
    else if (o.u === "rojao") p("rojao", { vida: 80, v: o.v, y: o.baixo ? 18 : f.y + MY, bx: o.baixo, o: { d: Math.round(o.d * esc), r: 58, alt: o.baixo ? "b" : 0 } });
    else if (o.u === "laser") p("laser", { vida: esc < 1 ? 16 : 34, o: { d: Math.round(o.d * (esc < 1 ? .8 : 1)) } });
    else if (o.u === "drones") { w.pj.forEach((z) => { if (z.dono === f.i && z.o.tipo === "drone") z.fora = 1; }); const n = esc < 1 ? 1 : o.q + (f.f2 ? 1 : 0); for (let j = 0; j < n; j++) p("drone", { j, x: f.x - f.d * (60 + j * 26), y: 190 + j * 8, vida: sup === 2 ? 270 : esc < 1 ? 150 : 330, o: { d: sup === 2 ? 17 : 14 } }); }
    else if (o.u === "cao") p("cao", { x: f.x - f.d * 40, y: 0, cao: c.cao, vida: 110, vx: f.d * CAES[c.cao].v, o: { d: 26, q: esc < 1 ? 40 : CAES[c.cao].q, m: CAES[c.cao].d } });
    else if (o.u === "bote") p("bote", { x: f.x - f.d * 20, y: 24, cao: c.cao, vida: 60, vx: f.d * (CAES[c.cao].v + 1), vy: 4.6, o: { d: Math.round((o.d + c.cao * 6) * esc) } });
    else if (o.u === "matilha") [1, 2, 0, 1, 2].forEach((k, j) => p(j < 4 ? "bote" : "cao", { x: f.x - f.d * 190, y: j < 4 ? 24 : 0, cao: k, vida: 110, t: -j * 15, esp: 1, vx: f.d * 10, vy: 3.8, o: j < 4 ? { d: 66, leve: j < 3 ? 1 : 0 } : { d: 40, q: 70, m: 14 } }));
    else if (o.u === "granada") { const T0 = 26, X = cl(q.x + q.vx * 8, f.x - 260, f.x + 260); p("granada", { y: f.y + 70, vx: (X - f.x) / T0, vy: (10 - f.y - 70 + .5 * .5 * T0 * T0) / T0, vida: 130, pula: o.pula || 0, kids: o.kids || 0, o: { d: Math.round(o.d * esc), r: o.r, fogo: o.fogo || 0 } }); }
    else if (o.u === "nuvem") p("nuvem", { x: f.x + f.d * 74, vida: 26, o: { d: o.d } });
    else if (o.u === "po") { f.po = esc < 1 ? 120 : 380; ev(w, "po", f.x, 60, f.i); }
  }
  const bate_ = (w, p, q, o, dx) => { const r = leva(w, q, { st: 18, bk: 11, e: 2.6, ...o }, dx || Math.sign(p.vx) || p.d, q.x - (dx || p.d) * 8, cl(p.y, q.y + 20, q.y + 92), p.sup || 1); return r; };
  const queima = (q, t, d) => { if (q.st !== "ko") q.sta = { t, q: t === 1 ? 180 : 300, d: Math.max(1, Math.round(Math.max(d, q.sta && q.sta.t === t ? q.sta.d : 0))) }; };
  function estoura(w, p, q, o) { p.fora = 1; w.treme = Math.max(w.treme, 11); ev(w, "boom", p.x, Math.max(10, p.y), p.dono, Math.round(o.r)); if (Math.abs(q.x - p.x) < o.r + VIL[q.n].l * .5 && q.y + altura(q) > p.y - o.r && q.y < p.y + o.r && bate_(w, p, q, { d: o.d, st: 24, bk: 17, e: 5, derr: 1, sobe: 6.4, alt: o.alt }, Math.sign(q.x - p.x) || p.d) === 2 && o.fogo) queima(q, 1, 5); }
  const encosta = (p, q, m = 0) => Math.abs(q.x - p.x) < VIL[q.n].l + m && p.y < q.y + altura(q) && p.y > q.y - 6 && q.inv <= 0 && q.st !== "ko" && altura(q) > 0;
  const MEUS = {
    bala(w, p, f, q) {
      const o = p.o; if (p.t < 0) { if (PRESA.test(f.st)) p.fora = 1; p.x = f.x; return; } if (!p.vx) { if (PRESA.test(f.st)) { p.fora = 1; return; } p.d = f.d; p.x = f.x + f.d * 66; p.y = f.y + MY; { const al = q.y > 14 || f.y > 14 ? cl((q.y + 50 - p.y) / Math.max(40, Math.abs(q.x - p.x)), -.6, .6) : 0; p.vx = p.d * p.v; p.vy = p.v * al; p.a = al; ev(w, "tiro", p.x, p.y, p.dono, 1); } return; }
      for (let k = 0; k < 2 && !p.fora; k++) { p.x += p.vx / 2; p.y += p.vy / 2; if (p.y < 2) p.fora = 1; else if (encosta(p, q, p.v / 4 + 2)) { const d = Math.round(o.d * (o.cai ? cl(1.15 - p.t * .055, .5, 1) : 1)), b = p.mun, r = bate_(w, p, q, { d, st: o.st || 14, par: o.d > 50 ? 6 : 1, eng: o.d > 50 ? 7 : 1.6, bk: 9, e: o.d > 50 ? 5 : 1.1, derr: o.derr || b === 1 && o.ult && o.d < 50 ? 1 : 0 }); p.fora = 1; if (b === 1 && r) { ev(w, "boom", p.x, p.y, p.dono, o.d > 50 ? 40 : 22); if (r === 2 && w.fase === "briga") tira(w, q, Math.round(d * .16), 1); } if (b > 1 && r === 2) queima(q, b - 1, o.d > 50 ? 4 : b === 2 ? 3.4 : 2.6); } }
      if (p.t >= p.vida || Math.abs(p.x) > LADO + 220) p.fora = 1;
    },
    rojao(w, p, f, q) {
      if (p.t <= 0) { if (PRESA.test(f.st)) { p.fora = 1; return; } p.d = f.d; p.x = f.x + f.d * 60; p.y = p.bx ? 16 : f.y + MY; if (p.t < 0) return; } if (!p.vx) { const al = p.bx ? 0 : cl((q.y + 58 - p.y) / Math.max(60, Math.abs(q.x - p.x)), -.7, .7); p.vx = p.d * p.v; p.vy = p.v * al; p.a = Math.atan(al) * p.d; ev(w, "tiro", p.x, p.y, p.dono, p.bz ? 1 : 2); }
      p.x += p.vx; p.y += p.vy; if (encosta(p, q, 12) || p.y < 8 || p.t >= p.vida || Math.abs(p.x) > LADO + 40) estoura(w, p, q, p.o);
    },
    laser(w, p, f, q) { if (PRESA.test(f.st) || p.t >= p.vida) { p.fora = 1; return; } p.d = f.d; p.x = f.x + f.d * 62; p.y = f.y + MY; const dx = (q.x - p.x) * p.d; if (p.t % 7 === 1 && dx > -20 && dx < 620 && encosta({ x: q.x, y: p.y }, q)) { if (bate_(w, p, q, { d: p.o.d, st: 16, par: 2, eng: 2.4, e: 1.2 }) === 2 && p.t > 14) queima(q, 1, 2); } },
    drone(w, p, f, q) { // cada um voa e atira por conta própria. Um soco ou chute perto derruba
      if (p.t >= p.vida || f.st === "ko") { p.fora = 1; ev(w, "some", p.x, p.y, p.dono); return; } const u = p.t, X = q.x + Math.sin(u * (.016 + p.j * .003) + p.j * 2.1) * (120 + p.j * 14), Y = 112 + p.j % 3 * 13 + Math.sin(u * .06 + p.j * 1.7) * 9; p.x += cl((X - p.x) * .05, -5.5, 5.5); p.y += (Y - p.y) * .07; p.d = q.x >= p.x ? 1 : -1; p.a = Math.sin(u * .11 + p.j) * .08;
      if (u > 26 && (u + p.j * 19) % 57 === 0 && w.fase === "briga") { const dx = q.x - p.x, dy = q.y + 58 - p.y, L = Math.hypot(dx, dy) || 1; w.pj.push({ id: ++w.np, n: f.n, k: p.k, dono: f.i, x: p.x, y: p.y - 6, vx: dx / L * 10, vy: dy / L * 10, v: 10, t: 0, vida: 60, e: 1, d: p.d, a: dy / Math.max(20, Math.abs(dx)), bt: 0, nb: 0, sup: p.sup, mun: 0, dr: 1, o: { tipo: "tirodrone", d: p.o.d, st: 13, l: 10, a: 10 } }); ev(w, "tiro", p.x, p.y, p.dono, 3); }
      if (q.st === "golpe" && NOR[q.g] && q.t < 14 && Math.abs(p.x - q.x) < 74 && p.y < q.y + 170) { p.fora = 1; ev(w, "boom", p.x, p.y, p.dono, 26); }
    },
    tirodrone(w, p, f, q) { p.x += p.vx; p.y += p.vy; if (p.y < 3) { p.fora = 1; ev(w, "some", p.x, 4, p.dono); } else if (encosta(p, q, 6)) { bate_(w, p, q, { d: p.o.d, st: 13, par: 1, eng: 1.4, e: 1 }); p.fora = 1; } else if (p.t > p.vida) p.fora = 1; },
    cao(w, p, f, q) { // corre, morde a perna e segura. O outro não anda até ele soltar
      if (p.t <= 0) return; if (p.mx) { p.x = q.x - p.d * 26; if (q.st !== "preso" || !q.mord) { p.fora = 1; ev(w, "some", p.x, 14, p.dono); } return; } if (p.t === 1) ev(w, "late", p.x, 20, p.dono); p.x += p.vx;
      if (Math.abs(q.x - p.x) < 30 && q.y < 16 && !p.bt && q.inv <= 0 && !/cai|chao|ko|agarrado/.test(q.st)) { p.bt = 1; const r = bate_(w, { ...p, y: 30 }, q, { d: p.o.d, preso: p.o.q, morde: p.o.m, alt: "b", bk: 14, e: 2 }); if (r === 2 && q.st === "preso") { p.mx = 1; p.vida = 9999; ev(w, "morde", q.x, 40, p.dono); } } if (p.t > p.vida || Math.abs(p.x) > LADO + 90) p.fora = 1;
    },
    bote(w, p, f, q) { if (p.t <= 0) return; if (p.t === 1) ev(w, "late", p.x, 30, p.dono); p.x += p.vx; if (p.t > 6 || !p.esp) { p.y += p.vy; p.vy -= .3; } p.a = cl(p.vy * .06, -.4, .4) * p.d; if (p.y < 12) { p.y = 12; p.vy = p.esp ? 4 : 0; } if (!p.bt && encosta({ x: p.x, y: Math.max(20, p.y) }, q, 18)) { p.bt = 1; bate_(w, p, q, { d: p.o.d, derr: p.o.leve ? 0 : 1, st: 26, bk: 15, e: p.o.leve ? 1 : 5 }); ev(w, "morde", q.x, 50, p.dono); } if (p.t > p.vida || Math.abs(p.x) > LADO + 110) { p.fora = 1; if (Math.abs(p.x) < LADO) ev(w, "some", p.x, 14, p.dono); } },
    granada(w, p, f, q) { p.vy -= .5; p.x += p.vx; p.y += p.vy; p.a -= .2 * p.d; if (encosta(p, q, 8)) estoura(w, p, q, p.o); else if (p.y < 8) { if (p.pula-- > 0) { p.y = 8; p.vy = 5.6; p.vx = cl((q.x - p.x) / 22, -7, 7); ev(w, "pisa", p.x, 0); } else { p.y = 10; estoura(w, p, q, p.o); if (p.kids) for (const s of [-1, 0, 1]) w.pj.push({ ...p, id: ++w.np, fora: 0, kids: 0, pula: 0, t: 0, y: 14, vx: s * 3.1, vy: 5.2 + (s ? 0 : 1.4), o: { ...p.o, d: 34, r: 42, fogo: 0 } }); } } if (p.t > p.vida) p.fora = 1; },
    nuvem(w, p, f, q) { if (p.t > p.vida) { p.fora = 1; return; } if (!p.bt && p.t > 2 && Math.abs(q.x - p.x) < 62 && q.y < 70 && altura(q) > 0 && q.inv <= 0 && q.st !== "ko") { p.bt = 1; bate_(w, p, q, { d: p.o.d, preso: q.y > 0 ? 0 : 62, morde: 1, bk: 12, e: 2 }); } }
  };
  const GG = RINHAG.liga({ VIL, LADO, ev, tira, muda, chao, outro, altura, encosta, estoura, queima, leva }); Object.assign(MEUS, GG.POR);
  /** o Guará-01 na briga: cai do céu, metralha, corre com a serra, solta um míssil e vai embora. Pouco menos de quatro segundos */
  function guara(w, p, f, q) {
    const t = p.t, dx = (q.x - p.x) * p.d, bate = (d, o, y) => leva(w, q, { d, st: 20, bk: 12, e: 2.4, ...o }, p.d, q.x - p.d * 8, cl(y, q.y + 20, q.y + 90), 2);
    if (t < 50 || t > 116 && t < 124) p.d = q.x >= p.x ? 1 : -1; if (t === 1) ev(w, "robo", p.x, 0, p.dono, 1);
    if (t === 26) { w.treme = 14; ev(w, "robo", p.x, 0, p.dono, 5); if (Math.abs(q.x - p.x) < 76 && q.y < 24) bate(46, { derr: 1, e: 5, alt: "b" }, 20); }
    if (t >= 56 && t <= 116 && (t - 56) % 10 === 0) { ev(w, "robo", p.x + p.d * 118, 104, p.dono, 2); if (dx > 50 && q.y < 96 && altura(q) + q.y > 52) bate(30, {}, 78); }
    if (t === 124) ev(w, "robo", p.x, 0, p.dono, 3); if (t > 124 && t < 148) p.x = cl(p.x + p.d * 7.5, -LADO, LADO); if ((t === 136 || t === 147) && dx > -20 && dx < 150 && q.y < 110) bate(68, t === 147 ? { derr: 1, sobe: 6, e: 6 } : {}, 60);
    if (t === 160) { p.mx = cl(q.x + q.vx * 5, -LADO, LADO); ev(w, "robo", p.mx, 0, p.dono, 4); ev(w, "marca", p.mx, 0, p.dono); }
    if (t === 197) { w.treme = 14; ev(w, "robo", p.mx, 0, p.dono, 6); if (Math.abs(q.x - p.mx) < 72 && q.y < 130) leva(w, q, { d: 140, st: 26, bk: 20, e: 4, sobe: 8 }, Math.sign(q.x - p.mx) || p.d, q.x, q.y + 40, 2); }
    if (t >= p.vida) p.fora = 1;
  }
  const caixa = (p) => { const o = p.o; if (o.tipo === "robo" || MEUS[o.tipo]) return null; if (o.tipo === "feixe") return p.t < 22 ? null : p.d > 0 ? [p.x + 30, p.x + 760, 44, 92] : [p.x - 760, p.x - 30, 44, 92]; if (o.tipo === "orbita") return p.t < 0 ? null : [p.x - 34, p.x + 34, 0, 330]; if (o.jato) return p.d > 0 ? [p.x - 166, p.x + 80, p.y - 38, p.y + 38] : [p.x - 80, p.x + 166, p.y - 38, p.y + 38]; const k = o.gruda ? .46 : .4; return [p.x - o.l * k, p.x + o.l * k, p.y - o.a * .44, p.y + o.a * .44]; };
  function passaPj(w) {
    for (const p of w.pj) { const o = p.o, f = w.f[p.dono], q = w.f[1 - p.dono]; p.t++; if (o.tipo === "robo") { guara(w, p, f, q); continue; } if (MEUS[o.tipo]) { MEUS[o.tipo](w, p, f, q); continue; } if (p.mira && p.t <= 0) { if (p.t < -8) p.x = cl(q.x + q.vx * 6, -LADO, LADO); if (p.t === -13) ev(w, "marca", p.x, 0, p.dono); if (p.t === 0) ev(w, "cai", p.x, 0, p.dono); if (p.t < 0) continue; }
      if (o.tipo === "cai") { p.vy -= 1.6; p.y += p.vy; if (p.y < o.a / 2) { p.y = o.a / 2; if (!p.solo) { p.solo = 1; p.vida = Math.min(p.vida, p.t + 16); w.treme = 12; ev(w, "impacto", p.x, 0, p.dono); } p.vy = 0; } }
      else if (o.gruda) { p.x = f.x + (o.jato ? f.d * 174 : 0); p.y = f.y + (o.jato ? 94 : 66); p.d = f.d; if (/dor|cai|preso|ko|chao/.test(f.st)) p.vida = 0; }
      else { if (o.segue && p.t > 6) { const dy = q.y + 56 - p.y; p.vy += cl(dy * .01, -.16, .16); p.vy *= .95; } if (o.volta && p.t > 34) p.vx -= p.d * .38; p.x += p.vx; p.y += p.vy + (o.onda ? Math.sin(p.t * .22) * 1.6 : 0); if (p.k === 4 && p.y < 14) { p.vida = 0; w.treme = Math.max(w.treme, 5); ev(w, "impacto", p.x, 0, p.dono, 1); } }
      p.a += (o.gira || 0) * .0125 * p.d; if (o.tipo !== "atravessa" && Math.abs(p.x) > LADO + 90) p.vida = 0; if (p.t >= p.vida) { p.fora = 1; if (o.preso) ev(w, "some", p.x, p.y, p.dono); continue; }
      if (p.nb < o.vezes && p.t - p.bt >= (p.nb ? o.cada : 0)) { const c = caixa(p); if (c && c[0] < q.x + VIL[q.n].l && c[1] > q.x - VIL[q.n].l && c[2] < q.y + altura(q) && c[3] > q.y && altura(q) > 0) { const r = leva(w, q, o, o.gruda ? Math.sign(q.x - f.x) || f.d : p.vx ? Math.sign(p.vx) : p.d, q.x - p.d * 8, cl(p.y, q.y + 20, q.y + 90), p.k === 7 ? 2 : 1); if (r) { p.nb++; p.bt = p.t; if (o.vezes < 2 && (p.k === 0 || p.k === 4 || p.k === 5)) { p.fora = 1; ev(w, "some", p.x, p.y, p.dono); } } } }
    }
    // poder contra poder: os dois somem; o que está girando em volta do corpo apaga tiro
    for (const a of w.pj) for (const b of w.pj) if (a.dono < b.dono && !a.fora && !b.fora && a.k !== 7 && b.k !== 7 && a.k !== 1 && b.k !== 1 && a.k !== 3 && b.k !== 3) { const A = caixa(a), B = caixa(b); if (A && B && A[0] < B[1] && A[1] > B[0] && A[2] < B[3] && A[3] > B[2]) { if (!a.o.gruda) a.fora = 1; if (!b.o.gruda) b.fora = 1; if (a.fora || b.fora) ev(w, "choque", (a.x + b.x) / 2, (a.y + b.y) / 2); } }
    for (const a of w.pj) if (a.dono === 0 && VOA.has(a.o.tipo) && a.t > 0 && !a.fora) for (const b of w.pj) if (b.dono === 1 && VOA.has(b.o.tipo) && b.t > 0 && !b.fora && !a.fora && Math.hypot(a.x - b.x, a.y + (a.o.chao ? 20 : 0) - b.y - (b.o.chao ? 20 : 0)) < 30) { a.fora = b.fora = 1; ev(w, "choque", (a.x + b.x) / 2, (a.y + b.y) / 2); }
    w.pj = w.pj.filter((p) => !p.fora);
  }
  const VOA = new Set(["lanca", "corre", "rico", "bume", "rojao", "bala"]);
  // ---------- o lutador ----------
  function comeca(f, g) { f.g = g; f.bateu = 0; muda(f, "golpe"); }
  function pede(w, f) { // o que o botão guardado vira, na posição em que ele está
    const b = f.buf, e = f.ent | f.bdir; if (!b) return false; const ar = f.y > 0, q = outro(w, f), usa = () => { f.buf = 0; return true; };
    const cancela = f.st === "golpe" && f.bateu && !f.esp, livre = f.st === "livre"; if (!livre && !cancela) return false;
    if (b & T.X && f.en >= 100 && !ar) { f.en = 0; f.esp = 8; comeca(f, "p7"); w.gelo = 46; w.quem = f.i; ev(w, "super", f.x, f.y + 60, f.i); f.inv = 14; return usa(); }
    if (b & (T.P | T.X)) { if (b & T.X && !(b & T.P)) { f.buf = 0; return false; } if (f.nega > 0) { f.buf = 0; ev(w, "nega", f.x, f.y + 118, f.i); return false; } let k = 0, dir = 0; const ergue = ar && f.vy > 0 && f.y < 52 && e & T.C && !(e & (T.E | T.D)); if (ergue) { f.y = f.vy = 0; k = 3; } else if (ar) k = 4; else if (e & T.F) k = 6; else if (e & T.B) k = 2; else if (e & T.C && e & frente(f)) dir = 1; else if (e & T.C) k = 3; else if (e & frente(f)) k = 1; else if (e & costas(f)) k = 5; if (f.cd[k] > 0 || k === 0 && !VIL[f.n].eu && w.pj.filter((p) => p.dono === f.i && p.k === 0).length > 2) { if (f.bufT < 2) f.buf = 0; return false; } f.esp = 1 + k; f.dir = dir; f.cd[k] = VIL[f.n].pod[k].cd || [46, 80, 66, 90, 40, 300, 170][k]; comeca(f, "p" + k); f.seq = ""; if (k === 3) f.inv = 11; return usa(); }
    const S = b & T.S; if (ar) { if (!livre) return false; comeca(f, S ? "socoar" : "voadora"); return usa(); }
    if (e & T.B) { if (cancela && (f.g === "gancho" || f.g === "rasteira")) return false; comeca(f, S ? "gancho" : "rasteira"); f.seq = ""; return usa(); }
    if (!S && livre && e & frente(f) && Math.abs(q.x - f.x) < 52 && chao(q) && !/cai|chao|preso|dor/.test(q.st)) { comeca(f, "agarra"); return usa(); }
    f.seq = (f.seqT > 0 && (cancela || livre) ? f.seq : "") + (S ? "S" : "K"); if (f.seq.length > 3) f.seq = S ? "S" : "K"; f.seqT = 46; const fin = (VIL[f.n].combo || COMBO)[f.seq]; if (cancela && f.seq.length < 2) return false;
    if (fin && cancela) { f.esp = 9; f.fin = fin; comeca(f, S ? "soco2" : "chute"); f.final = 1; f.seq = ""; ev(w, "final", f.x, f.y + 126, fin, f.i); } else comeca(f, S ? (f.seq.length === 2 ? "soco2" : "soco") : "chute"); return usa();
  }
  function passaF(w, f) {
    const q = outro(w, f), v0 = VIL[f.n], v = f.f2 || f.po > 0 || f.sta && f.sta.t === 2 ? { ...v0, vel: v0.vel * (f.f2 ? f.n === "afogado" ? .9 : 1.05 : 1) * (f.po > 0 ? 1.3 : 1) * (f.sta && f.sta.t === 2 ? .7 : 1) } : v0, e = f.ent, ar = f.y > 0; for (const k of ["nega", "breu", "arm", "esc", "contra", "sob"]) if (f[k] > 0) f[k]--; if (f.st !== "golpe") { f.some = 0; f.gi = 0; f.fraco = 0; f.quic = 0; } if (f.lento > 0 && --f.lento && w.q % (f.lento > 20 ? 2 : 3) === 0) return; f.t++; f.m = 0; if (f.inv > 0) f.inv--; if (f.fl > 0) f.fl--; if (f.seqT > 0) f.seqT--; for (let i = 0; i < 8; i++) if (f.cd[i] > 0) f.cd[i]--; if (f.rec > f.hp) f.rec += (f.hp - f.rec) * (/dor|cai|preso/.test(f.st) ? .004 : .07);
    if (f.st === "livre" || f.st === "defesa") if (!ar) f.d = q.x >= f.x ? 1 : -1;
    if (f.bufT > 0 && --f.bufT === 0) f.buf = 0; if (f.po > 0) f.po--; if (f.sta && (--f.sta.q <= 0 || f.st === "ko")) f.sta = null; if (f.sta && f.sta.q % 20 === 0) tira(w, f, f.sta.d * .8, 1);
    if (w.fase === "briga" && f.buf) pede(w, f);
    if (f.st === "livre") {
      if (!ar) { const a = (e & T.D ? 1 : 0) - (e & T.E ? 1 : 0), ag = e & T.B, def = e & T.F; f.vx = ag || def ? 0 : a * v.vel * (f.breu > 0 ? 1.28 : 1) * (a === f.d ? 1 : .82); if (w.fase !== "briga") f.vx = 0; else if (e & T.C && !(f.antp & T.C) && !def) { f.vy = v.pulo; f.y = 1; f.vx = a * v.vel * 1.25; ev(w, "pulo", f.x, 0, f.i); }
        f.fase += Math.abs(f.vx) / 74; f.p = ag ? (def ? 20 : 10) : def ? 19 : Math.abs(f.vx) > .1 ? 2 + ((a === f.d ? Math.floor(f.fase * 6) : 600 - Math.floor(f.fase * 6)) % 6 + 6) % 6 : w.q % 60 < 34 ? 0 : 1; if (!f.vx) f.fase = 0; if (!ag && !def && f.p < 2 && w.fase === "briga" && Math.abs(q.x - f.x) < 210) f.p = w.q % 44 < 24 ? 19 : 8, f.p = f.p === 8 ? 19 : f.p; }
      else f.p = 11; f.a = 0;
    } else if (f.st === "golpe") golpe(w, f, q);
    else if (f.st === "dor") { f.p = 13; f.a = 0; f.vx *= .86; if (f.t > f.dur) { muda(f, "livre"); f.co = 0; } }
    else if (f.st === "defesa") { f.p = e & T.B ? 20 : 19; f.vx *= .82; if (f.t > f.dur) muda(f, "livre"); }
    else if (f.st === "cai") { f.p = f.vy > -2 ? 13 : 15; f.a = f.p === 13 ? cl(.12 * f.t * .5, 0, .7) * f.d : 0; if (f.y <= 0 && f.t > 3) { if (f.vy < -7 && !f.quicou) { f.quicou = 1; f.vy = 3.4; f.y = 1; f.vx *= .6; ev(w, "tombo", f.x, 0); } else { f.quicou = 0; muda(f, f.hp <= 0 ? "ko" : "chao"); f.co = 0; ev(w, "tombo", f.x, 0); } } }
    else if (f.st === "chao") { f.vx *= .8; f.a = 0; f.p = f.t < 20 ? 15 : f.t < 32 ? 14 : 10; f.inv = 2; if (f.t > 38) { muda(f, "livre"); f.inv = 18; } }
    else if (f.st === "ko") { f.vx *= .85; f.a = 0; f.p = 15; }
    else if (f.st === "preso" && f.mord) { f.p = 13; f.a = Math.sin(w.q * .5) * .05; f.y = Math.max(0, f.y - 6); f.vx = f.vy = 0; if (e & ~f.antp & (T.S | T.K | T.P | T.E | T.D)) f.preso -= 4; if (--f.preso <= 0) { f.mord = 0; f.a = 0; muda(f, "livre"); f.inv = 24; f.co = 0; } else if (f.mord > 1 && f.preso % 14 === 0 && w.fase === "briga") { tira(w, f, f.mord * .8, 1); f.fl = 5; ev(w, "morde", f.x, 40, 1 - f.i); } }
    else if (f.st === "preso" && f.muro) { f.p = 13; f.a = 0; f.vx = f.vy = 0; f.y = Math.max(0, f.y - 9); f.mt++; if (e & ~f.antp & (T.S | T.K | T.P | T.E | T.D)) f.preso -= 4; if (--f.preso <= 0) { f.muro = 0; muda(f, "livre"); f.inv = 26; f.co = 0; ev(w, "desaba", f.x, 0, 1 - f.i, 0); } }
    else if (f.st === "preso") { f.p = 13; f.a = Math.sin(w.q * .09) * .16; f.y += (24 + Math.sin(w.q * .07) * 5 - f.y) * .09; f.vy = 0; f.vx = 0; if (e & ~f.antp & (T.S | T.K | T.P | T.E | T.D)) f.preso -= 5; if (--f.preso <= 0) { muda(f, "cai"); f.vy = 2; f.t = 0; ev(w, "solto", f.x, f.y + 50, 1 - f.i); } else if (f.preso % 20 === 0) tira(w, f, 5, 1); }
    else if (f.st === "agarrado") { f.p = 13; if (q.st !== "golpe" || q.g !== "agarra" && q.g[0] !== "p" || f.t > 120) { f.a = 0; f.y = Math.max(f.y, 1); f.vx = 0; f.vy = 0; muda(f, "cai"); } } /* quem segurava caiu ou apanhou: solta */ else if (f.st === "vence") f.p = f.t < 14 ? 0 : 23;
    if (f.st !== "preso" && f.st !== "agarrado") { if (f.y > 0 || f.vy > 0) { f.vy -= GRAV * (f.st === "cai" ? .82 : 1); f.y += f.vy; if (f.y <= 0) { if (f.st !== "cai") { f.y = 0; f.vy = 0; ev(w, "pisa", f.x, 0); if (f.st === "golpe" && !(f.g === "p4" && !VIL[f.n].eu && GG.pousa(w, f, q, poder(f.n, 4, f.f2)))) { f.esp = 0; muda(f, "livre"); } } else f.y = 0; } } f.x += f.vx; }
    f.x = cl(f.x, -LADO, LADO); f.antp = e;
  }
  function golpe(w, f, q) {
    if (f.g[0] === "p" && !VIL[f.n].eu && poder(f.n, +f.g[1], f.f2).u) { const o = poder(f.n, +f.g[1], f.f2); if (!f.y) f.vx *= .84; else if (o.k === 4 && o.u !== "ar" && o.u !== "anc") { f.vx *= .97; f.vy = Math.max(f.vy, f.t < o.i + 6 ? .3 : -9); } f.a = 0; f.p = o.po ? conta_(o.po, f.t) : 24;
      if (GG.CORPO.has(o.u)) GG.corpo(w, f, q, o); else if (f.t === o.i) { solta(w, f, o, 1, 0); f.dir = 0; } if (f.gi) f.p = f.gi; if (f.t > o.t) { f.esp = 0; f.some = 0; muda(f, "livre"); } return; }
    if (f.g[0] === "p") { const k = +f.g[1], o = poder(f.n, k, f.f2); if (!f.y) f.vx *= .84; else if (k === 4) { f.vx *= .97; f.vy = Math.max(f.vy, f.t < o.i + 6 ? .3 : -9); } f.a = 0; if (o.u) { f.p = f.t < Math.min(8, o.i - 4) ? (o.p === 10 ? 10 : 8) : f.t < o.t - 7 ? o.p : 8; f.m = f.p === 22 ? o.m || 0 : 0; if (k === 4 && f.p === 8) f.p = 11; } else f.p = f.t < o.i - 3 ? (k === 3 || k === 2 ? 10 : 8) : f.t < o.t - 8 ? o.p === 22 && k !== 1 ? 22 : k === 1 ? 9 : k === 2 ? 17 : k === 3 ? 18 : k === 4 ? 21 : k === 6 ? (f.t % 8 < 4 ? 22 : 12) : 22 : 8;
      if (k === 6 && f.t > o.i && !o.u) f.vx = ((f.ent & T.D ? 1 : 0) - (f.ent & T.E ? 1 : 0)) * 1.7; if (f.t === o.i) { if (k === 7) especial(w, f, o); else { solta(w, f, o, 1, f.dir); f.dir = 0; } if (k !== 7) f.bateu = 0; } if (f.t > o.t) { f.esp = 0; muda(f, "livre"); } return; }
    const g = norDe(f.n, f.g, f.f2), u = f.t; let p = g.p[0][1]; for (const [a, b] of g.p) if (u >= a) p = b; f.p = p; f.a = 0; if (!f.y) f.vx *= .8; if (!g.ar && u === g.i - 1) f.vx = f.d * (f.g === "gancho" ? 1.4 : 2.2); if (u === 2) ev(w, "vento", f.x + f.d * 30, f.y + 60, g.d > 60 ? 1 : 0);
    if (u >= g.i && u < g.i + g.a && !f.bateu) { const dx = (q.x - f.x) * f.d, y = f.y; if (dx > -14 && dx - VIL[q.n].l < g.x && y + g.y0 < q.y + altura(q) && y + g.y1 > q.y && altura(q) > 0) {
      if (f.g === "agarra") { if (chao(q) && /livre|defesa/.test(q.st) && q.inv <= 0) { f.bateu = 1; f.t = g.i + 2; muda(q, "agarrado"); q.vx = q.vy = 0; ev(w, "agarra", q.x, 60); } }
      else { const r = leva(w, q, g, f.d, f.x + f.d * Math.min(g.x - 10, dx), y + (g.y0 + Math.min(g.y1, 100)) / 2, 0); if (r) f.bateu = r; } } }
    if (f.final && u === g.i + 1) { f.final = 0; const o = poder(f.n, f.fin, f.f2); if (!VIL[f.n].eu && GG.CORPO.has(o.u) || o.u === "mao") { comeca(f, "p" + f.fin); f.fraco = 1; f.esp = 1 + f.fin; f.t = o.u === "anc" ? 0 : Math.max(0, o.i - 6); return; } solta(w, f, o, f.f2 ? .85 : .62); }
    if (f.g === "agarra" && q.st === "agarrado") { if (u < 20) { q.x = f.x + f.d * 34; q.y = Math.min(26, q.y + 3); q.d = -f.d; } else { muda(q, "livre"); q.y = Math.max(q.y, 1); q.x = f.x + f.d * 30; const o = { d: 104, derr: 1, sobe: 6.4, e: 9 }; q.ent = 0; leva(w, q, o, f.d, q.x, q.y + 50, 0); w.treme = 8; } }
    if (u > g.t && !(g.ar && f.y > 0)) { f.esp = 0; f.final = 0; muda(f, "livre"); }
  }
  // ---------- animação: escolhe o quadro. Não mexe em regra nenhuma: só troca f.p ----------
  // 24 e 25 guarda; 26 jab; 27 volta do soco; 28 joelho; 29 volta do chute; 30 arma a rasteira; 31 arma o gancho; 32 pouso; 33 carga; 34 agarrão;
  // 35 golpe na barriga; 36 voa para trás; 37 levanta; 38 corre; 39 recua no pulo; 40 e 41 giro; 42 pancada no chão; 43 invoca; 44 urro; 45 solta tudo; 46 provoca; 47 arma na frente
  const QUADROS = { soco: [[0, 24], [3, 26], [9, 27], [14, 24]], soco2: [[0, 8], [4, 9], [10, 27], [16, 25]], chute: [[0, 28], [6, 16], [14, 29], [22, 24]], rasteira: [[0, 30], [6, 17], [16, 30], [25, 10]], gancho: [[0, 31], [5, 18], [24, 11]], voadora: [[0, 28], [4, 21]], socoar: [[0, 11], [3, 12], [18, 11]] };
  // o quadro do disparo de cada poder: 0 longe, 1 perto, 2 chão, 3 coluna, 4 no ar, 5 prende, 6 em volta, 7 especial
  const DISPARO = [22, 9, 42, 43, 21, 47, 40, 45], ARMA = [33, 8, 31, 33, 28, 33, 33, 44], MIRA = /agente|observador|capitao/;
  const conta_ = (L, t) => { let p = L[0][1]; for (const [a, b] of L) if (t >= a) p = b; return p; }, guarda = (w, f) => (w.q + f.i * 17) % 46 < 24 ? 24 : 25;
  function anima(w, f) {
    const q = outro(w, f), st = f.st; if (f.y > 0) f.noar = 1; else if (f.noar) { f.noar = 0; f.pousa = 9; } if (f.pousa > 0) f.pousa--;
    if (st === "livre") {
      if (w.fase === "entra" && w.round === 1) { const eu = f.i ? 78 : 26; f.p = w.ft < 26 ? 38 : w.ft >= eu && w.ft < eu + 52 ? w.ft < eu + 14 ? 33 : 44 : guarda(w, f); return; }
      if (f.y > 0) { f.p = f.vy > 6.5 ? 32 : 11; return; } if (f.pousa > 0 && !f.vx) { f.p = 32; return; } if (f.p < 2 || f.p === 19 && !(f.ent & T.F)) f.p = w.fase === "briga" || w.fase === "entra" ? guarda(w, f) : f.p; return;
    }
    if (st === "dor") { f.p = f.t > f.dur - 4 ? 24 : f.co % 2 ? 13 : 35; return; }
    if (st === "defesa") { if (f.t > f.dur - 3 && !(f.ent & T.B)) f.p = 25; return; }
    if (st === "cai") { f.p = f.vy > 2.5 ? 13 : f.vy > -5 || f.y > 26 ? 36 : 15; f.a = f.p === 36 ? cl((1.5 - f.vy) * .04, -.12, .3) * f.d : f.p === 13 ? f.a : 0; return; }
    if (st === "chao") { f.p = f.t < 17 ? 15 : f.t < 29 ? 37 : f.t < 35 ? 32 : 24; return; }
    if (st === "agarrado") { f.p = f.t < 8 ? 35 : 36; return; }
    if (st === "preso") { f.p = f.muro ? f.mt < 8 ? 13 : 24 : f.mord ? w.q % 20 < 10 ? 35 : 13 : w.q % 60 < 30 ? 36 : 11; return; }
    if (st === "vence" && w.fase !== "vira") { f.p = f.t < 14 ? 24 : f.t < 46 ? 44 : f.t < 110 ? 23 : 46; return; }
    if (st !== "golpe") return; const t = f.t;
    if (f.g[0] !== "p") { if (f.g === "agarra") f.p = q.st !== "agarrado" ? t < 12 ? 34 : 27 : t < 14 ? 34 : t < 20 ? 33 : t < 30 ? 45 : 27; else if (QUADROS[f.g]) f.p = conta_(QUADROS[f.g], t / (norDe(f.n, f.g, f.f2).rit || 1)); return; }
    const k = +f.g[1], o = poder(f.n, k, f.f2), fim = o.t - 7; if (o.u && !VIL[f.n].eu) { if (f.y > 0 && o.k !== 4 && o.u === "some") f.p = f.vy > 0 ? 18 : 11; return; } if (o.u) { if (o.p === 22) { if (t < 8 && k !== 4) f.p = 24; } else if (k !== 4 && t >= fim) f.p = 27; return; }
    if (t < o.i - 3) f.p = k === 1 && o.corre ? 38 : k === 6 && t > 5 ? 41 : o.jato ? 33 : ARMA[k]; else if (t < fim) f.p = o.jato ? 47 : k === 0 && MIRA.test(f.n) ? 47 : k === 6 ? [40, 41][(t >> 2) & 1] : k === 7 && o.tipo === "cai" ? 43 : DISPARO[k]; else f.p = k === 4 ? 11 : k === 2 ? 10 : 27;
  }
  // quem é buscado de carro leva mais tempo: o carro para, a porta abre, dois descem, trabalham nele e vão embora
  const CARRO = { agente: 1, capitao: 1, maquinista: 1 }, tempos = (w) => (w.vira || []).some((i) => CARRO[w.f[i].n]) ? [214, 344] : [VIROU, VIRA];
  // ---------- um passo do mundo. e = [botões de um, botões do outro] ----------
  function passo(w, e) {
    w.q++; for (const f of w.f) { const b = e[f.i] | 0, ap = b & ~f.ant & (T.S | T.K | T.P | T.X); if (ap) { f.buf = f.bufT > 0 && ap & (T.S | T.K) && f.buf & (T.P | T.X) ? f.buf : ap; f.bufT = 11; f.bdir = b & 143; } f.ant = b; f.ent = w.fase === "briga" ? b : 0; }
    if (w.treme > 0) w.treme *= .9; if (w.gelo > 0) { w.gelo--; const f = w.f[w.quem]; f.p = w.gelo > 28 ? 33 : 44; return; } if (w.par > 0) { w.par--; return; } if (w.len > 0) { w.len--; if (w.q % 3) return; }
    w.ft++; const [a, b] = w.f; passaF(w, a); passaF(w, b); passaPj(w); anima(w, a); anima(w, b); for (const f of w.f) if (f.f2 && f.n === "afogado") GG.ancora(w, f, outro(w, f));
    { const m = VIL[a.n].l + VIL[b.n].l, dx = b.x - a.x; if (Math.abs(dx) < m && Math.abs(a.y - b.y) < 70 && !a.some && !b.some && !/chao|ko|agarrado|preso/.test(a.st + b.st)) { const s = (m - Math.abs(dx)) / 2 * (dx >= 0 ? 1 : -1) * .5; a.x = cl(a.x - s, -LADO, LADO); b.x = cl(b.x + s, -LADO, LADO); } const lim = 520; if (Math.abs(b.x - a.x) > lim) { const c = (a.x + b.x) / 2, s = Math.sign(b.x - a.x); a.x = c - s * lim / 2; b.x = c + s * lim / 2; } }
    if (w.fase === "entra") { if (w.ft === 1) ev(w, "round", 0, 0, w.round, w.pl[0] === w.melhor - 1 && w.pl[1] === w.melhor - 1 ? 1 : 0); if (w.round === 1 && (w.ft === 40 || w.ft === 92)) ev(w, "pose", w.f[w.ft === 40 ? 0 : 1].x, 0, w.ft === 40 ? 0 : 1); if (w.ft === (w.round === 1 ? 150 : 100)) ev(w, "briga"); if (w.ft >= (w.round === 1 ? 170 : 120)) { w.fase = "briga"; w.ft = 0; } }
    else if (w.fase === "briga") { if (--w.tempo <= 0) { w.fase = "ko"; w.ft = 0; const d = a.hp + a.es - b.hp - b.es; w.venc = Math.abs(d) < 2 ? 2 : d > 0 ? 0 : 1; ev(w, "tempo"); } }
    else if (w.fase === "ko") { if (w.ft > 95 && w.f.every((f) => f.y <= 0)) { w.fase = "vence"; w.ft = 0; w.pj = []; if (w.venc < 2) { w.pl[w.venc]++; const f = w.f[w.venc]; muda(f, "vence"); f.vx = 0; w.perf = f.hp >= VIDA && f.es > ESCUDO * .5 ? 1 : 0; ev(w, "vence", f.x, 0, w.venc, w.perf); } else { w.pl[0]++; w.pl[1]++; ev(w, "empate"); } } }
    else if (w.fase === "vence") { if (w.ft > (w.pl[0] >= w.melhor || w.pl[1] >= w.melhor ? 210 : 150)) { if (w.pl[0] >= w.melhor || w.pl[1] >= w.melhor) { w.fase = "fim"; w.ft = 0; w.ganhou = w.pl[0] === w.pl[1] ? 2 : w.pl[0] > w.pl[1] ? 0 : 1; ev(w, "fim", 0, 0, w.ganhou); } else { w.vira = [0, 1].filter((i) => i !== w.venc && !w.f[i].f2); w.fase = "vira"; w.ft = 0; w.pj = []; } } }
    else if (w.fase === "vira") { // quem perdeu o round levanta transformado. Quem ganhou fica como está
      const [VU, VA] = tempos(w); for (const i of w.vira) { const f = w.f[i]; f.sta = null; if (w.ft === 1) { f.st = "ko"; f.y = 0; f.vx = f.vy = 0; f.x = cl(f.x, -LADO + 60, LADO - 60); ev(w, "vira", f.x, 0, i); } if (w.ft < VU) { f.p = CARRO[f.n] ? w.ft < 170 ? 15 : w.ft < 190 ? 14 : w.ft < 204 ? 37 : 33 : f.n === "toninho" || w.ft < (f.n === "ademir" ? 38 : 58) ? 15 : w.ft < (/ademir|moacir/.test(f.n) ? VU : 84) ? 14 : w.ft < 110 ? 37 : 33; f.a = 0; } else if (f.n === "toninho") f.p = w.ft < VU + 40 ? 18 : w.ft < VU + 66 ? 44 : w.ft < VU + 92 ? 46 : 24; else f.p = f.n === "moacir" && w.ft < VU + 34 ? 14 : w.ft < VU + (f.n === "moacir" ? 46 : 10) ? 37 : w.ft < VU + 62 ? 44 : w.ft < VU + 90 ? 46 : 24; if (w.ft === VU) { f.f2 = 1; f.hp = VIDA; f.es = ESCUDO; f.rec = VIDA; muda(f, "vence"); w.treme = 16; ev(w, "virou", f.x, 60, i); } }
      if (w.venc < 2) w.f[w.venc].p = w.ft % 60 < 34 ? 0 : 1; if (w.ft >= VA || !w.vira.length) { { const en = w.f.map((f) => f.en), f0 = w.f; w.f = [novoF(f0[0].n, 0, f0[0].f2), novoF(f0[1].n, 1, f0[1].f2)]; w.f.forEach((f, i) => { f.en = en[i]; f.ant = f0[i].ant; }); w.fase = "entra"; w.ft = 0; w.round++; w.tempo = 5940; w.venc = -1; w.pj = []; } } }
    if (w.treino) { for (const f of w.f) { if (f.st === "livre" && f.hp < VIDA) f.hp = Math.min(VIDA, f.hp + 12); f.en = 100; } w.tempo = 5940; }
  }
  // ---------- quem joga sozinho ----------
  const NIV = [{ n: "FÁCIL", def: .22, atk: .3, ré: 26, anti: .1 }, { n: "NORMAL", def: .5, atk: .52, ré: 17, anti: .35 }, { n: "DIFÍCIL", def: .74, atk: .74, ré: 10, anti: .65 }, { n: "CHEFÃO", def: .9, atk: .92, ré: 5, anti: .9 }];
  const QUIETO = new Set(["zona", "mina", "relogio", "enfeite", "junto", "boia", "copia", "drone", "mira", "breu"]);
  function robo(i, niv, R = Math.random) {
    const N = NIV[niv]; let b = 0, t = 0, fila = [], olho = 0, vai = 0;
    return (w) => {
      const f = w.f[i], q = w.f[1 - i]; if (w.fase !== "briga") { fila = []; return 0; } if (w.par > 0 || w.gelo > 0) return b; const fr = q.x > f.x ? T.D : T.E, tr = q.x > f.x ? T.E : T.D, dx = Math.abs(q.x - f.x);
      if (f.st === "preso") return w.q % (12 - niv * 2) < 2 ? T.S : 0; if (q.muro && f.st !== "dor") { fila = []; return b = dx > 62 ? fr : w.q % 14 < 3 ? w.q % 42 < 28 ? T.S : T.K : 0; }
      // defesa: decide uma vez por golpe que vê, com o atraso do nível
      const pj = w.pj.find((p) => p.dono !== i && p.t > 0 && !QUIETO.has(p.o.tipo) && Math.abs(p.x - f.x) < 150 + p.o.l / 2 && (p.o.gruda || p.k === 1 || p.k === 3 || p.k === 7 || Math.sign(f.x - p.x) === Math.sign(p.vx || 1))), am = q.st === "golpe" && dx < 120 || pj, ch = pj ? "p" + pj.id : q.st === "golpe" ? q.g + (w.q - q.t) : "";
      if (am && ch !== olho) { olho = ch; vai = R() < N.def ? w.q + N.ré * .5 : 0; if (R() < N.anti && q.y > 20 && dx < 110) fila = [[T.C | T.P, 3]]; else if (R() < N.anti * .4 && pj && pj.k === 0 && chao(f)) { fila = [[fr | T.C, 3], [fr, 16], [T.P, 3]]; vai = 0; } }
      if (am && vai && w.q >= vai && chao(f) && f.st !== "golpe") { const alt = pj ? pj.o.alt : NOR[q.g] && NOR[q.g].alt; return b = T.F | (alt === "b" ? T.B : 0); }
      if (fila.length) { b = fila[0][0]; if (--fila[0][1] <= 0) fila.shift(); return b; } if (--t > 0) return b;
      t = N.ré * (.5 + R()); const r = R(), P = (d) => [d | T.P, 3], S = [T.S, 3], K = [T.K, 3], o = [0, 5];
      if (r > N.atk) { b = dx > 170 ? fr : dx < 70 && R() < .5 ? tr : R() < .55 ? fr : 0; t = 8 + R() * 22; return b; }
      if (f.en >= 100 && dx < 330 && R() < .3 + niv * .2) { fila = [[T.X, 3]]; return b = 0; }
      const perto = [[S, o, S, o, S], [S, o, S, o, K], [S, o, K, o, K], [K], [[T.B | T.K, 3]], [[T.B | T.S, 3], [0, 9], [T.C | fr, 3], [fr, 8], K], [P(T.F)], [P(T.C)], [[fr | T.K, 3]], [S, o, S, o, P(fr)]], meio = [[P(fr)], [P(T.B)], [P(fr)], [[fr | T.C, 3], [fr, 14], K], [[fr | T.C, 3], [fr, 12], P(0)], [[fr, 14], S, o, S, o, S], [P(tr)], [P(0)]], longe = [[P(0)], [P(0)], [P(T.B)], [P(tr)], [[fr, 26]], [[fr, 22]], [P(fr | T.C)], [[fr | T.C, 3], [fr, 20], P(0)]];
      const eu = VIL[f.n].eu, meus = eu ? 0 : [[P(0)], [P(fr)], [P(T.B)], [P(T.C)], [[T.C | fr, 3], [fr, dx > 120 ? 16 : 9], P(0)], [P(tr)], [P(T.F)]].filter((_, k) => { const al = poder(f.n, k, f.f2).al; return f.cd[k] <= 0 && f.nega <= 0 && al && dx >= al[0] - 10 && dx <= al[1] + 10; });
      const corpo_ = dx < 84 ? [[S, o, S, o, S], [S, o, S, o, K], [S, o, K, o, K], [K], [[T.B | T.K, 3]], [[T.B | T.S, 3], [0, 9], [T.C | fr, 3], [fr, 8], K], [[fr | T.K, 3]]] : dx < 190 ? [[[fr | T.C, 3], [fr, 14], K], [[fr, 14], S, o, S, o, S], [[fr, 12], [T.B | T.K, 3]]] : [[[fr, 26]], [[fr, 20]], [[fr | T.C, 3], [fr, 20], K]];
      const L = eu ? dx < 78 ? perto : dx < 190 ? meio : longe : meus.length && R() < (dx < 84 ? .42 : .74) ? meus : corpo_; fila = L[R() * L.length | 0].map((z) => z.slice()); if (q.y > 30 && dx < 150 && R() < .5) fila = [P(eu ? fr | T.C : T.C)]; b = 0; return 0;
    };
  }
  /** o mundo pela rede: só o que a tela precisa, com números curtos */
  const r1 = (v) => Math.round(v * 10) / 10, r2 = (v) => Math.round(v * 100) / 100;
  const leva_ = (w) => [w.q, w.fase, Math.ceil(w.tempo / 60), w.round, w.pl, w.gelo, w.quem, r1(w.treme), w.venc, w.ganhou == null ? -1 : w.ganhou, w.f.map((f) => [f.n, r1(f.x), r1(f.y), f.d, Math.round(f.hp), Math.round(f.rec), Math.round(f.en), f.p, r1(f.a), f.st === "preso" ? f.mord ? 2 : f.muro ? 2 + f.muro : 1 : 0, f.fl, f.inv > 0 ? 1 : 0, f.co, Math.round(f.coD), f.st === "ko" ? 1 : 0, f.sta ? f.sta.t : 0, f.m || 0, f.po > 0 ? 1 : 0, Math.round(f.es), f.f2, f.nega, f.lento, f.breu, f.some, f.arm > 0 ? 1 : 0, f.anc ? [r1(f.anc.x), r1(f.anc.y), r2(f.anc.a), r1(f.anc.z), f.anc.m ? 1 : 0] : 0, f.sob || 0]), w.pj.map((p) => [p.id, p.n, p.k, p.dono, r1(p.x), r1(p.y), p.d, r2(p.a), p.t, p.vida, r2(p.e), p.o.tipo || 0, Math.round(p.mx || 0), p.cao || 0, p.bz ? 1 : 0, p.mun || 0, p.g || 0, p.s || 0, Math.round(p.px || 0), Math.round(p.py || 0), p.j || 0, Math.round(p.o.l || 0), r1(p.vx || 0), r1(p.vy || 0)]), w.ev, w.len, w.ft, w.vira || []];
  const traz = (a) => ({ q: a[0], fase: a[1], tempo: a[2] * 60, round: a[3], pl: a[4], gelo: a[5], quem: a[6], treme: a[7], venc: a[8], ganhou: a[9], len: a[13], ft: a[14], vira: a[15], f: a[10].map((f, i) => ({ i, n: f[0], x: f[1], y: f[2], d: f[3], hp: f[4], rec: f[5], en: f[6], p: f[7], a: f[8], st: f[9] ? "preso" : f[14] ? "ko" : "", fl: f[10], inv: f[11], co: f[12], coD: f[13], mord: f[9] === 2 ? 1 : 0, muro: f[9] > 2 ? f[9] - 2 : 0, sta: f[15] ? { t: f[15] } : null, m: f[16], po: f[17], es: f[18], f2: f[19], nega: f[20], lento: f[21], breu: f[22], some: f[23], arm: f[24], anc: f[25] ? { x: f[25][0], y: f[25][1], a: f[25][2], z: f[25][3], m: f[25][4] } : null, sob: f[26] })), pj: a[11].map((p) => { const o = poder(p[1], p[2], VIL[p[1]].seg && a[10][p[3]][19]); return { id: p[0], n: p[1], k: p[2], dono: p[3], x: p[4], y: p[5], d: p[6], a: p[7], t: p[8], vida: p[9], e: p[10], mx: p[12], cao: p[13], bz: p[14], mun: p[15], g: p[16] || "", s: p[17], px: p[18], py: p[19], j: p[20], vx: p[22], vy: p[23], o: { ...(o.u ? o : 0), l: MEUS[p[11]] && !VIL[p[1]].eu ? p[21] : p[11] === "cai" ? 150 : p[11] === "feixe" ? 128 : p[11] === "atravessa" ? 250 : p[11] === "orbita" ? 74 : o.l * p[10], a: p[11] === "cai" ? 140 : p[11] === "feixe" ? 128 : p[11] === "atravessa" ? 184 : p[11] === "orbita" ? 330 : o.a * p[10], tipo: p[11] || "", gruda: o.gruda, preso: o.preso, muro: o.muro, jato: o.jato, art: o.art } }; }), ev: a[12] });
  return { T, VIL, QUEM, ARMAS, BALAS, CAES, cao, skill, SK, SEQ, FIM, limpaMeu, registra, POD, NOR, COMBO, NIV, LADO, VIDA, ESCUDO, tempos, poder, novo, passo, robo, leva: leva_, traz };
})();
