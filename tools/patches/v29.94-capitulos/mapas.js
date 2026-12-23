// Gera os 6 mapas dos capítulos 2 a 7 (formato do CRIADOR DE MAPAS, qzmapa 2). Roda DENTRO da página do jogo:
// node tools/patches/v29.94-capitulos/gerar.js  -> escreve mapas/<id>.json. Depois de gerado, o dono pode abrir o .json no criador,
// mexer e trocar o arquivo: a missão acha as coisas pelo número do cômodo + x (missoes.js, campo "em").
(() => {
  const G = 322, W = 314;
  let sem = 11;
  const s = () => (sem = (sem * 7919 + 13) % 9973) + 1;
  const o = (t, x, y, e) => Object.assign({ k: "obj", t, x, y: y == null ? G : y, s: s() }, e);
  /** peça na frente do personagem, no piso */
  const f = (t, x, e) => o(t, x, G, Object.assign({ pf: 28 }, e));
  /** fachada ou coisa encostada no fundo */
  const p = (t, x, e) => o(t, x, W, e);
  const sai = (t, x) => ({ k: "saida", t, x, y: G });
  const perk = (x, y) => ({ k: "perk", t: "", x, y: y || G });
  const arma = (t, x, y) => ({ k: "arma", t, x, y: y || G, preco: 0 });
  const loja = (x) => ({ k: "loja", x, y: G });
  const expl = (t, x) => ({ k: "expl", t, x, y: G });
  const luz = (t, x, y, r, cor, e) => Object.assign({ k: "luz", t, x, y, r: r || 260, cor: cor || "#ffd58a", fio: "" }, e);
  const piso = (t, x, y, w, e) => Object.assign({ k: "piso", t, x, y, w, cor: "#8a857c", grade: "ferro", pilar: 0 }, e);
  const esc = (t, x, y, w, lado, e) => Object.assign({ k: "escada", t, x, y, w, lado, cor: "#8a857c", grade: "ferro", cheia: 0 }, e);
  const plat = (t, x, y, w) => ({ k: "plat", t, x, y, w });
  const fr = (t, x) => ({ k: "frente", t, x, y: G });
  const linha = (t, x, y, w, e) => o(t, x, y, Object.assign({ w, dy: 0, bar: 8 }, e));
  const fd = (longe, meio, perto, itens) => ({ longe, meio, perto, s: s(), itens: itens || [] });
  /** cômodo com a arte pronta do jogo: ficam as saídas e os explosivos dela, o resto é nosso */
  const pronto = (base, itens, e) => Object.assign({ base, itens: MAPA.itensDe(base).filter((q) => q.k === "saida" || q.k === "teto" || (q.k === "expl")).concat(itens) }, e);
  const mapa = (id, nome, sub, periodo, portas, salas, e) => Object.assign({ qzmapa: 2, id: "m_" + id, nome, sub, semente: 4100 + id.length * 37, visual: id, periodo, pontas: [id, id], inicio: 0,
    portas: portas.map((q) => ({ tipo: q[0], cor: q[1], placa: q[2] || "", preco: q[3] })), salas }, e);
  const M = {};

  // ---------------------------------------------------------------- 2. LAVA-RÁPIDO
  M.lava = mapa("lava", "LAVA-RÁPIDO DO JUNINHO", "O único carro que ainda anda está no elevador, e o motor dele acorda a rua inteira.", "noite",
    [["shutter", "#2f6fb0", "PÁTIO", 500], ["shutter", "#6d9cc7", "BOX", 750], ["door", "#6a4a2a", "ESCRITÓRIO", 1000], ["gate", "#4a4e56", "SAÍDA", 1000]], [
      { base: "", nome: "RUA DO LAVA-RÁPIDO", w: 860, fora: 1, parede: { tipo: "nada" }, chao: { tipo: "rua", cor: "#45454c", cor2: "#c9a83a" }, fundo: "favela", fd: fd("favelona", "morro", "ferrovelho"), nev: 1, itens: [
        p("oficina-motos", 120, { txt: "BORRACHARIA" }), p("beco", 262), p("casa-puxadinho", 400), p("muro-chapisco", 590), p("muro-chapisco", 752),
        sai("gap", 262), sai("tapume", 700), perk(500), arma("shotgun", 610), loja(330),
        o("poste-trafo", 210, W), o("carro-virado", 440, G), o("pneus-rack", 60, G), o("placa-rua", 820, W, { txt: "LAVA-RAPIDO" }), linha("fiacao-poste", 420, 86, 400, { bar: 14 }),
        o("gr-bloco", 750, 236, { txt: "Z.O." }), o("lambe-varios", 560, 244), o("sangue-parede", 640, 250), o("cone", 560, G), luz("refletor", 205, 142, 300, "#ffcf8a"), luz("brilho", 120, 236, 180, "#ffb45e"),
        f("pneus-rack", 40), f("barreira-new", 330, { pf: 30 }), f("lixeira-verde", 470), f("carro-queimado", 640, { pf: 34 }), f("entulho", 806), expl("gas", 380), o("v-neblina", 420, 300, { w: 800, pf: 1 }), o("v-moscas", 440, 250), fr("wires", 180), fr("pole", 500), fr("grassTall", 90), fr("grassTall", 560)] },
      { base: "", nome: "PÁTIO", w: 960, fora: 1, parede: { tipo: "muro", cor: "#8fa9c4", rodape: 0 }, chao: { tipo: "concrete", cor: "#8a8a86", cor2: "#54524e" }, fundo: "favela", fd: fd("morros", "morro", "lajes"), itens: [
        piso("metal", 170, 176, 260, { cor: "#6e757e" }), esc("metal", 372, 176, 150, "esq", { cor: "#6e757e" }), o("caixa-dagua-azul", 110, 176, { ew: 1700, eh: 1700, fis: 0 }), o("v-cano-vazando", 236, 190), o("tubulacao", 230, 210), o("faixa-rua", 600, 136, { txt: "LAVOU, TA NOVO", fio: "corda" }),
        p("portao-garagem", 880), o("letreiro-chapa", 610, 174, { w: 250, cor: "#1a5a9a", txt: "LAVA-RAPIDO JUNINHO" }), o("placa-preco", 760, 196, { txt: "R$ 25,00" }),
        sai("gap", 550), sai("cercado", 820), sai("rasgo", 60), perk(480), perk(300, 176), arma("p90", 676), loja(740),
        o("carro-hatch", 650, G, { imp: 1 }), o("compressor", 430, G), o("vassouras", 520, G), o("lava-frontal", 122, G), o("tanquinho", 170, G), linha("varal", 610, 220, 180, { bar: 5 }), linha("luzinhas", 480, 90, 900, { cor: "#8fd4ff", bar: 22 }),
        luz("fluoro", 170, 196, 240, "#bfe6ff"), luz("refletor", 610, 118, 330, "#dff0ff"), luz("refletor", 880, 150, 260, "#ffd58a"),
        f("ilha-gelo", 140, { txt: "CERA" }), f("pneus-rack", 300), f("cavalete", 470, { txt: "DUCHA R$15" }), f("carro-rebaixado", 660, { pf: 34 }), f("cones-treino", 830), expl("barrel", 560), fr("plant", 40), fr("wires", 420), o("fig-capivara", 740, 246)] },
      { base: "", nome: "BOX DE LAVAGEM", w: 1080, fora: 0, parede: { tipo: "azulejo", cor: "#b8c8d4", rodape: 32, r1: "#e9edf2", r2: "#4f8fc7" }, chao: { tipo: "metal", cor: "#6e757e", cor2: "#444a52" }, fundo: "favela", itens: [
        piso("metal", 880, 188, 400, { cor: "#5e6a78" }), esc("metal", 600, 188, 160, "dir", { cor: "#5e6a78" }), o("letreiro-chapa", 330, 92, { w: 300, cor: "#1a5a9a", txt: "LAVAGEM COMPLETA" }),
        plat("andaime", 330, 270, 210), o("coluna", 232, G, { c1: "#e0b020" }), o("coluna", 428, G, { c1: "#e0b020" }), o("v-vapor", 180, 240), o("v-cano-vazando", 140, 120), o("v-cano-vazando", 520, 120), o("v-goteira", 470, 80), linha("cano", 330, 74, 640, { cor: "#6a8aa8", bar: 0 }), linha("cano", 330, 82, 640, { cor: "#c9302c", bar: 0 }),
        o("ferramentas", 740, 220), o("mercadoria", 960, 206), o("bancada", 740, G), o("pneus-rack", 860, G), o("extintor", 1040, 250), o("escrivaninha", 800, 188), o("arquivo", 870, 188), o("armarios", 960, 188), o("cadeira-escritorio", 746, 188), o("lousa", 890, 96, { txt: "GOL 14H" }), o("janela", 1010, 92), o("relogio", 700, 96),
        sai("quebrado", 80), sai("shutter", 474), sai("hole", 930), perk(1010), perk(1040, 188), arma("rifle", 660, 322), loja(150), { k: "teto", t: "roof", x: 480, y: G },
        luz("fluoro", 180, 64, 300, "#d6ecff"), luz("fluoro", 460, 64, 300, "#d6ecff"), luz("fluoro", 880, 206, 260, "#ffe0a0"), luz("fluoro", 880, 64, 260, "#ffe0a0"), luz("giro", 330, 40, 220, "#ff9a3c"),
        f("compressor", 60), f("pneus-rack", 190, { pf: 30 }), f("bancada", 500, { pf: 28 }), f("isopor", 610, { txt: "SABAO" }), f("moto-desmontada", 780, { pf: 32 }), f("caixas-papelao", 960), f("pneus", 1036), expl("gas", 560), expl("barrel", 890), o("v-neblina", 330, 306, { w: 600, pf: 1 }), o("rachadura", 640, 120), o("sangue-parede", 480, 230), o("mancha-umidade", 250, 130)] },
      { base: "", nome: "ESCRITÓRIO", w: 760, fora: 0, parede: { tipo: "reboco", cor: "#a88f62", rodape: 32, r1: "#2f6fb0", r2: "#1a4a8a" }, chao: { tipo: "checker", cor: "#c9c0ae", cor2: "#3a3a40" }, fundo: "favela", itens: [
        o("caixa-registradora", 130, G), o("quadro-fiado", 150, 172, { txt: "JUNINHO PAGA" }), o("cofre", 214, G), o("sofa-3", 430, G), o("tv-parede", 430, 160), o("maquina-lanche", 540, G), o("bebedouro", 332, G), o("janela", 260, 140), o("calendario", 90, 180), o("retratos", 610, 180), o("trofeu-varzea", 214, 294), o("ventilador-teto", 320, 70), o("ar", 560, 110), o("v-tv-chiado", 260, G), o("poster", 510, 180), o("rachadura", 360, 120), o("sangue-parede", 470, 250), o("fios", 380, 74, { w: 500, dy: 0, bar: 12 }),
        sai("window", 60), sai("door", 680), perk(610), arma("spas", 386, 322), loja(370), luz("lampada", 150, 110, 300, "#ffd58a"), luz("lampada", 430, 100, 300, "#ffd58a"), luz("tv", 260, 270, 150, "#9ac4ff"), luz("lampada", 640, 110, 260, "#ffb060"),
        f("mesa-centro", 440, { pf: 26 }), f("poltrona", 330, { pf: 30 }), f("palmeira-vaso", 60), f("mesa-pc", 190, { pf: 30 }), f("caixas-papelao", 590), f("cadeira", 540), expl("gas", 480)] },
      { base: "", nome: "QUINTAL DA SAÍDA", w: 900, fora: 1, parede: { tipo: "tijolo", cor: "#a35a3c", rodape: 0 }, chao: { tipo: "dirt", cor: "#7a5636", cor2: "#5a3e28" }, fundo: "favela", fd: fd("cristo", "barranco", "casas"), nev: 1, itens: [
        p("casa-laje", 150), o("bananeira", 300, W), o("churrasqueira", 320, G), o("mesa-domino-rua", 420, G), p("portao-garagem", 800, { ew: 1300, eh: 1200 }), o("letreiro", 800, 178, { txt: "SAIDA", cor: "#a01c1c" }), o("v-tambor-fogo", 620, G), o("carrinho-mao", 500, G), o("caixa-dagua", 230, G), linha("varal", 400, 210, 220), linha("bandeirinhas", 560, 170, 420, { bar: 14 }), linha("luzinhas", 450, 130, 860, { cor: "#ffd27a", bar: 24 }), o("gr-pincel", 560, 226, { txt: "JUNINHO" }), o("fig-gato", 690, 240),
        sai("quebrado", 260), sai("mato", 480), sai("gap", 700), perk(90), perk(560), arma("m4", 640), loja(400), luz("fogo", 620, 262, 200, "#ff8a3c"), luz("refletor", 800, 120, 330, "#ffe0a0"), luz("lampada", 170, 180, 220, "#ffd58a"), 
        f("pneus-rack", 60), f("moto-tombada", 230), f("mesa-plastico", 380), f("cadeira-plastico", 340), f("barricada", 590, { pf: 32 }), f("vaso-pneu", 730), expl("gas", 350), expl("barrel", 520), fr("plant", 160), fr("grassTall", 450), fr("bush", 860)] }
    ]);

  // ---------------------------------------------------------------- 3. QUADRA
  M.quadra = mapa("quadra", "QUADRA DO MORRO", "Final do campeonato, dois a dois, e o apito nunca veio.", "noite",
    [["gate", "#4a4e56", "QUADRA", 500], ["shutter", "#c9302c", "VESTIARIO", 750], ["door", "#6a4a2a", "SEDE", 1000], ["gate", "#4a4e56", "CAMPINHO", 1000]], [
      { base: "", nome: "RUA DE CIMA", w: 820, fora: 1, parede: { tipo: "nada" }, chao: { tipo: "asphalt", cor: "#45454c", cor2: "#34343a" }, fundo: "favela", fd: fd("favelona", "morro", "casas", [{ t: "fogos", x: 200, y: 110, n: 0, s: 1 }]), nev: 1, itens: [
        p("sobrado", 110), p("casa-pintada", 310), p("beco", 440), p("mercadinho", 590, { txt: "MERCADO GOL" }), p("muro-chapisco", 770), o("faixa-rua", 330, 118, { txt: "HOJE A GRANDE FINAL", w: 260, fio: "corda" }), linha("bandeirinhas", 410, 120, 780, { bar: 20 }), linha("bandeirinhas", 380, 164, 620, { bar: 14 }), o("poste-simples", 700, W),
        sai("gap", 440), sai("gap", 210), perk(350), arma("shotgun", 262), loja(600), o("pipoca", 160, G), o("moto-trabalho", 500, G), o("carrinho-churros", 60, G), o("orelhao", 716, G), luz("refletor", 700, 110, 300, "#ffcf8a"), luz("brilho", 590, 230, 260, "#fff0c0"), luz("brilho", 300, 220, 160, "#ffb45e"),
        f("barraca-lanche", 120, { txt: "HOT DOG", pf: 32 }), f("grade-contencao", 330, { pf: 34 }), f("cadeira-plastico", 430), f("mesa-plastico", 476), f("moto-tombada", 610), f("grade-contencao", 740, { pf: 34 }), expl("gas", 390), fr("wires", 300), fr("grassTall", 540), o("copos-chao", 300, G), o("v-papel", 420, 280, { w: 800, pf: 1 })] },
      { base: "", nome: "QUADRA", w: 1340, fora: 1, parede: { tipo: "grade" }, chao: { tipo: "court", cor: "#2f7a4a", cor2: "#e8e4d8" }, fundo: "favela", fd: fd("cristo", "morro", "lajes"), itens: [
        o("arquibancada", 380, W, { ew: 1500, eh: 1300 }), o("arquibancada", 960, W, { ew: 1500, eh: 1300 }), o("refletor-quadra", 190, W), o("refletor-quadra", 670, W), o("refletor-quadra", 1150, W), o("trave", 92, G, { imp: 1 }), o("trave", 1248, G, { imp: 1 }), linha("bandeirinhas", 420, 112, 460, { bar: 16 }), linha("bandeirinhas", 930, 112, 460, { bar: 16 }),
        piso("metal", 670, 180, 210, { cor: "#4a5460", pilar: 1 }), esc("metal", 500, 180, 132, "dir", { cor: "#4a5460" }), o("placar", 670, 180, { txt: "2 X 2", ew: 1500, eh: 1100, fis: 0 }),
        sai("rasgo", 300), sai("rasgo", 860), sai("rasgo", 1060), sai("portao", 190), perk(780), perk(1130), arma("m4", 940), loja(420), o("escanteio", 40, G), o("escanteio", 1300, G), o("bola", 700, G, { mec: "chuta" }), o("faixa-rua", 330, 206, { txt: "UNIDOS DO MORRO", w: 210 }), o("faixa-rua", 1000, 206, { txt: "RAÇA E FE", w: 180 }),
        o("banco-reserva", 1010, G), o("cones-treino", 560, G),
        f("grade-contencao", 80, { pf: 34 }), f("banco-reserva", 260, { pf: 32 }), f("isopor", 380, { txt: "AGUA" }), f("torre-som", 560, { pf: 34 }), f("grade-contencao", 800, { pf: 34 }), f("grade-contencao", 954, { pf: 34 }), f("frigobar-balde", 1090), f("grade-contencao", 1260, { pf: 34 }), expl("barrel", 470), o("v-papel", 500, 300, { w: 900, pf: 1 }), o("v-neblina", 700, 304, { w: 1200, pf: 1 }), o("sangue-parede", 860, 250)] },
      { base: "", nome: "VESTIÁRIO", w: 760, fora: 0, parede: { tipo: "azulejo", cor: "#c8d4cc", rodape: 32, r1: "#e9edf2", r2: "#c0262a" }, chao: { tipo: "tile", cor: "#c9c4b8", cor2: "#8a867c" }, fundo: "favela", itens: [
        o("armarios", 90, G), o("armarios", 166, G), o("armarios", 242, G), linha("camisas-varal", 350, 150, 200, { bar: 6 }), o("escudo-time", 460, 120, { txt: "UNIDOS" }), o("quadro-negro", 470, 172, { txt: "4-3-3" }), o("box-banho", 620, G), o("box-banho", 690, G), o("espelho-banho", 380, 214), o("pia-coluna", 380, G), o("v-goteira", 640, 80), o("v-vapor", 690, 180), o("extintor", 30, 246), linha("cano", 380, 74, 740, { cor: "#8a8f98", bar: 0 }), o("rachadura", 560, 100), o("sangue-parede", 300, 210), o("pichacao", 170, 196, { txt: "VAI UNIDOS" }), o("mancha-umidade", 600, 100),
        sai("window", 290), sai("hole", 560), perk(470), arma("spas", 520), loja(420), luz("fluoro", 160, 64, 290, "#dcefe6"), luz("fluoro", 440, 64, 290, "#dcefe6"), luz("fluoro", 660, 64, 220, "#a8d8ff"), o("v-luz-piscando", 560, 74),
        f("mesa-longa", 130, { pf: 28 }), f("saco-dormir", 250), f("cesto-roupa", 330), f("mesa-longa", 460, { pf: 28 }), f("bola", 540), f("limpeza", 0), f("vassouras", 640), expl("gas", 340)].filter((q) => q.t !== "limpeza") },
      { base: "", nome: "SEDE DO TIME", w: 940, fora: 0, parede: { tipo: "madeira", cor: "#7a5232", rodape: 32, r1: "#5a3a22", r2: "#3a2416" }, chao: { tipo: "taco", cor: "#9a6236", cor2: "#6e4224" }, fundo: "favela", itens: [
        piso("madeira", 710, 188, 380, { cor: "#7a5232", grade: "madeira" }), esc("madeira", 448, 188, 150, "dir", { cor: "#7a5232", grade: "madeira" }), o("trofeus", 620, 188), o("trofeus", 696, 188), o("sofa-3", 800, 188), o("tv-jogo", 800, 104, { fio: "corrente" }), o("escudo-time", 640, 86, { txt: "UNIDOS" }), o("retratos", 720, 84),
        o("balcao-adega", 140, G), o("garrafas-prat", 140, 190, { w: 150 }), o("geladeira-dupla", 262, G, { txt: "GELADA" }), o("neon", 150, 130, { txt: "BAR DO CRIA", cor: "#ffce3d" }), o("sinuca", 620, G), o("fliperama", 730, G), o("tag-z", 360, 160), o("faixa-baile", 300, 96, { txt: "CAMPEOES 98", w: 220 }), o("ventilador-teto", 330, 70),
        sai("door", 330), sai("hole", 880), perk(820), perk(890, 188), arma("scar", 540, 322), loja(60), luz("pendente", 140, 110, 280, "#ffb45e"), luz("lampada", 330, 110, 280, "#ffd58a"), luz("lampada", 640, 206, 240, "#ffd58a"), luz("lampada", 720, 80, 280, "#ffb060"), 
        f("mesa-bistro", 90), f("mesa-bistro", 150), f("mesa-bistro", 210), f("pebolim", 400, { pf: 30 }), f("banqueta-alta", 520), f("sinuca", 640, { pf: 32 }), f("engradado-vazio", 800), f("isopor", 880), expl("bottles", 470), o("sangue-parede", 420, 240), o("copos-teto", 140, 108)] },
      { base: "", nome: "CAMPINHO", w: 860, fora: 1, parede: { tipo: "muro", cor: "#9a8f7c", rodape: 0 }, chao: { tipo: "dirt", cor: "#8a5f3a", cor2: "#5a3e28" }, fundo: "favela", fd: fd("morros", "barranco", "arvores"), nev: 1, itens: [
        o("gol", 80, G), o("gol", 780, G), o("mangueira", 260, W), o("mural-sol", 480, 236, { txt: "UNIDOS" }), p("casa-bloco", 720), o("balanco", 590, G), o("escorregador", 380, G), o("caixa-dagua-azul", 640, 172), linha("varal", 640, 200, 200), linha("luzinhas", 430, 150, 800, { bar: 24 }), o("v-tambor-fogo", 330, G), o("memorial", 200, G),
        sai("mato", 150), sai("quebrado", 480), sai("gap", 680), perk(530), arma("aug", 440), loja(270), luz("fogo", 330, 262, 200, "#ff8a3c"), luz("refletor", 560, 120, 330, "#ffe0a0"), 
        f("pneus-rack", 40), f("tronco-caido", 200), f("bicicleta-infantil", 320), f("mesa-domino-rua", 460), f("tijolos", 600), f("vaso-pneu", 720), f("cerca", 800, { pf: 30 }), expl("gas", 400), fr("bush", 120), fr("grassTall", 260), fr("grassTall", 540), fr("plant", 660)].filter((q) => !(q.t === "caixa-dagua-azul")) }
    ]);

  // ---------------------------------------------------------------- 4. LAJE
  M.laje = mapa("laje", "BAILE DA LAJE", "A nossa casa. Hoje o paredão toca para salvar gente.", "noite",
    [["gate", "#4a4e56", "BAILE", 500], ["shutter", "#b0307a", "BAR DA TIA", 750], ["door", "#6a4a2a", "DONA NENEM", 1000], ["gate", "#4a4e56", "BECO", 1000]], [
      { base: "", nome: "ENTRADA DA LAJE", w: 840, fora: 1, parede: { tipo: "nada" }, chao: { tipo: "asphalt", cor: "#4a4650", cor2: "#34343a" }, fundo: "favela", fd: fd("cristo", "morro", "casas"), nev: 1, itens: [
        p("casa-varanda", 110), p("escadaria", 290), p("sobreposta", 470), p("beco", 612), p("casa-reboco", 750), o("poste-trafo", 390, W), linha("fiacao-poste", 420, 90, 780, { bar: 20 }), linha("luzinhas", 420, 130, 760, { bar: 22, cor: "#ff9ad0" }), o("faixa-rua", 290, 116, { txt: "LAR DE 37", w: 170 }),
        sai("gap", 612), sai("beco", 290), perk(520), arma("shotgun", 430), loja(180), o("barricada", 60, G), o("sacos-areia", 760, G), o("bicicleta", 690, G), o("vaso-lata", 350, G), luz("refletor", 385, 150, 300, "#ffcf8a"), luz("brilho", 470, 250, 200, "#ffb45e"), luz("brilho", 110, 250, 180, "#ffb45e"), 
        f("sacos-areia", 70, { pf: 30 }), f("barricada", 250, { pf: 32 }), f("carrinho-feira", 340), f("scooter", 470), f("sacos-areia", 650, { pf: 30 }), f("espada-ogum", 730), f("caixote-feira", 800), expl("gas", 570), fr("wires", 220), fr("plant", 160), o("v-roupa-vento", 740, 200), o("numero-casa", 460, 240, { txt: "37" })] },
      { base: "", nome: "PISTA DO BAILE", w: 1260, fora: 1, parede: { tipo: "tijolo", cor: "#5e4a68", rodape: 0 }, chao: { tipo: "concrete", cor: "#5a5460", cor2: "#2e2a34" }, fundo: "baile", fd: fd("favelona", "morro", "baile", [{ t: "fogos", x: 300, y: 100, n: 0, s: 1 }]), itens: [
        o("paredao-gigante", 440, W, { txt: "PAREDAO DA LAJE" }), o("paredao-gigante", 626, W, { txt: "TREME TERRA" }), o("palco", 533, G, { ew: 1400 }), o("telao", 220, 150, { txt: "LAJE" }), o("telao", 850, 150, { txt: "BAILE" }), o("trelica-luz", 533, 66, { ew: 2300, fio: "corrente" }),
        piso("laje", 1060, 188, 380, { cor: "#7a7280" }), esc("laje", 810, 188, 150, "dir", { cor: "#7a7280" }), o("tenda-fluxo", 1010, 188, { txt: "CAMAROTE" }), o("sofa-capitone", 1120, 188), o("narguile", 1180, 188), o("caixa-led", 1220, 188), linha("luzinhas", 1060, 84, 380, { bar: 10, cor: "#ff5ad0" }),
        o("v-laser", 440, 62, { w: 300, h: 250, pf: 1 }), o("v-laser", 640, 62, { w: 300, h: 250, pf: 1 }), o("v-holofote", 270, 70, { pf: 1 }), o("mural-baile", 130, 250, { ew: 800, eh: 800 }), o("copos-chao", 300, G), o("copos-chao", 720, G), o("bar-caixote", 1010, G), o("geladeira-energetico", 1100, G),
        sai("tapume", 60), sai("gap", 300), sai("tapume", 910), perk(1172), perk(230), arma("rifle", 980, 188), loja(130), luz("canhao", 440, 70, 300, "#ff3d8b"), luz("canhao", 640, 70, 300, "#3dd4ff"), luz("lampada", 1060, 206, 260, "#ffb45e"), luz("globo", 860, 70, 240, "#c08aff"), 
        f("torre-som", 60, { pf: 34 }), f("grade-contencao", 330, { pf: 34 }), f("mesa-dj", 533, { pf: 25, txt: "DJ JUNINHO" }), f("grade-contencao", 740, { pf: 34 }), f("caixa-sub", 860, { pf: 30 }), f("ilha-gelo", 990, { pf: 26, txt: "GELADAO" }), f("mesa-bistro", 1080), f("mesa-bistro", 1140), f("torre-som", 1220, { pf: 34 }), expl("bottles", 960), expl("barrel", 760), o("v-neblina", 560, 302, { w: 1100, pf: 1 })] },
      { base: "", nome: "BAR DA TIA", w: 800, fora: 0, parede: { tipo: "reboco", cor: "#7a2f4a", rodape: 32, r1: "#f0e2d0", r2: "#b0307a" }, chao: { tipo: "hidraulico", cor: "#d9cfb4", cor2: "#8a2f4a" }, fundo: "favela", itens: [
        o("balcao", 170, G, { cor: "#b0307a", w: 180 }), o("garrafas-prat", 160, 186, { w: 170 }), o("geladeira-cerveja", 292, G), o("neon", 160, 104, { txt: "BAR DA TIA", cor: "#ff5ad0" }), o("jukebox", 340, G), o("lousa", 420, 150, { txt: "CALDO 5" }), o("sinuca", 660, G), o("oratorio", 540, 190), o("altar-velas", 0, 0), o("copos-teto", 180, 90), o("ventilador-teto", 420, 70), o("luminoso-bebida", 640, 150, { txt: "CERVEJA DO MORRO" }), linha("bandeirinhas", 400, 92, 740, { bar: 14 }), o("vitrine-doces", 100, 284, { fis: 0 }), o("sangue-parede", 480, 236), o("quadro-fiado", 300, 150, { txt: "FIADO NAO" }),
        sai("window", 60), sai("door", 580), perk(410), arma("spas", 500), loja(660), luz("pendente", 160, 110, 280, "#ff9ab0"), luz("pendente", 420, 100, 280, "#ffb45e"), luz("lampada", 660, 110, 280, "#ffd58a"), 
        f("mesa-bistro", 120), f("banqueta-alta", 176), f("mesa-bistro", 230), f("mesa-bar", 400), f("cadeira", 440), f("ilha-gelo", 560, { pf: 26, txt: "CALDO" }), f("engradados", 700), expl("bottles", 360), expl("gas", 740)].filter((q) => q.t !== "altar-velas") },
      { base: "", nome: "CASA DA DONA NENÉM", w: 1000, fora: 0, parede: { tipo: "listras", cor: "#a8a07a", rodape: 32, r1: "#d8ccb0", r2: "#6a8a6a" }, chao: { tipo: "taco", cor: "#8a5a34", cor2: "#5e3a20" }, fundo: "favela", itens: [
        o("cortina", 90, 140, { cor: "#8a5a7a" }), o("janela", 90, 142), o("sofa-3", 210, G), o("retratos", 210, 186), o("oratorio", 290, 190), o("tv-tubo", 330, G), o("estante", 440, G), o("abajur", 140, G), o("som-antigo", 440, 216, { fis: 0 }), o("filtro-barro", 520, G), o("fogao-4", 570, G), o("geladeira-imas", 626, G), o("armario-aereo", 580, 170), o("panelas-parede", 660, 190), o("calendario", 500, 170),
        o("painel-ripado", 800, G, { ew: 1500 }), p("porta-madeira", 780), o("numero-casa", 780, 220, { txt: "VO" }), o("cama-casal", 920, G, { imp: 1 }), o("retratos", 920, 190), o("altar-velas", 860, G, { ew: 600, eh: 600 }), o("ventilador-teto", 400, 70), linha("fios", 480, 72, 800, { bar: 10 }), o("rachadura", 700, 90), o("mancha-umidade", 860, 80), o("v-goteira", 700, 80),
        sai("window", 90), sai("window", 700), sai("hole", 380), perk(720), arma("m4", 480, 322), loja(260), luz("abajur", 140, 250, 200, "#ffc070"), luz("lampada", 330, 110, 290, "#ffd58a"), luz("lampada", 600, 110, 290, "#ffd58a"), luz("vela", 860, 280, 180, "#ffb45e"), 
        f("mesa-centro", 220, { pf: 26 }), f("poltrona", 110, { pf: 30 }), f("cadeira-fio", 330), f("mesa-formica", 560, { pf: 30 }), f("cadeira-rodas", 700, { pf: 26 }), f("mala", 880), expl("gas", 640)] },
      { base: "", nome: "BECO DA FUGA", w: 820, fora: 1, parede: { tipo: "nada" }, chao: { tipo: "lp_cobble", cor: "#77706c", cor2: "#3c3836" }, fundo: "favela", fd: fd("favelona", "barranco", "casas"), nev: 1, itens: [
        p("casa-bloco", 80), p("beco", 210), p("casa-puxadinho", 360), p("beco", 510), p("sobrado", 680), linha("varal", 210, 150, 160), linha("varal", 510, 160, 180), linha("fiacao-poste", 400, 84, 760, { bar: 20 }), o("poste-simples", 590, W), o("faixa-rua", 510, 122, { txt: "POR AQUI", w: 140 }), o("van", 720, G, { imp: 1, txt: "RESGATE" }), o("v-roupa-vento", 330, 128),
        sai("beco", 210), sai("gap", 580), perk(300), perk(440), arma("scar", 620), loja(110), luz("refletor", 585, 110, 300, "#ffcf8a"), luz("brilho", 360, 240, 200, "#ffb45e"), luz("brilho", 680, 240, 200, "#ffb45e"), 
        f("sacolas", 70), f("mala", 160), f("carrinho-feira", 220), f("cacamba", 400, { pf: 32 }), f("mala", 500), f("bicicleta", 640), f("lixeira-verde", 780), expl("gas", 380), fr("wires", 420), fr("grassTall", 300), o("lambe-varios", 440, 244), o("pixo", 340, 250, { txt: "37", ew: 700, eh: 700 })] }
    ]);

  // ---------------------------------------------------------------- 5. CRISTO
  M.cristo = mapa("cristo", "ALTO DO CRISTO", "Lá de cima dava para ver a cidade inteira. Hoje dá para ouvir quem mandou calar ela.", "noite",
    [["gate", "#4a4e56", "TRILHA", 500], ["gate", "#4a4e56", "BASE", 750], ["gate", "#4a4e56", "CRISTO", 1000], ["door", "#6a4a2a", "CAPELA", 1000]], [
      pronto("cr_estacao", [perk(340), arma("shotgun", 540), loja(440), o("mochilas-militar", 90, G), luz("lampada", 180, 130, 260, "#ffd58a"), luz("lampada", 450, 130, 300, "#ffd58a"), o("v-tv-chiado", 0, 0), 
        f("mala", 70), f("cavalete-policia", 190, { pf: 30 }), f("banco", 330, { pf: 28 }), f("caixas-papelao", 430), f("banco", 540, { pf: 28 }), f("sacolas", 610), o("v-neblina", 320, 304, { w: 620, pf: 1 }), o("placa-perigo", 610, G, { txt: "EVACUADO" })].filter((q) => q.t !== "v-tv-chiado")),
      { base: "", nome: "TRILHA DA MATA", w: 980, fora: 1, parede: { tipo: "nada" }, chao: { tipo: "cr_trilha", cor: "#6a5238", cor2: "#3f5a2e" }, fundo: "mata", fd: fd("agulhas", "cachoeira", "arvores"), nev: 1, itens: [
        o("arvore", 80, W), o("bambuzal", 210, W), o("mangueira", 340, W), o("bambuzal", 470, W), o("arvore", 600, W), o("ipe", 750, W), o("bambuzal", 860, W), o("arvore", 930, W), o("samambaia", 160, G), o("samambaia", 540, G), o("arbusto", 270, G), o("pedras", 690, G), o("tronco-caido", 420, G), o("barraca-camping", 560, G), o("v-fogueira", 480, G), o("placa-perigo", 260, G, { txt: "AREA MINADA" }), o("arame-farpado", 820, G), plat("madeira", 340, 262, 130),
        sai("mato", 140), sai("mato", 420), sai("mato", 760), perk(620), arma("p90", 330), loja(880), luz("fogo", 480, 270, 240, "#ff8a3c"), luz("lampiao", 620, 200, 200, "#ffd58a"), luz("lampiao", 220, 200, 200, "#ffd58a"), luz("lampiao", 850, 200, 200, "#ffd58a"), 
        f("tronco-caido", 80, { pf: 28 }), f("pedras", 240, { pf: 30 }), f("samambaia", 380), f("sacos-areia", 520, { pf: 30 }), f("girassois", 660), f("pedras", 780, { pf: 30 }), f("samambaia", 900), fr("bush", 40), fr("grassTall", 170), fr("bush", 460), fr("grassTall", 620), fr("bush", 840), expl("barrel", 720), o("v-moscas", 420, 250), o("v-esporos", 500, 180, { w: 900 })] },
      { base: "", nome: "BASE DA LIMPEZA", w: 1180, fora: 1, parede: { tipo: "nada" }, chao: { tipo: "cr_pedra", cor: "#8a8476", cor2: "#4c483e" }, fundo: "baia", fd: fd("pao", "nada", "nada"), nev: 1, itens: [
        o("rede-camuflagem", 150, W), o("barraca-comando", 330, W), o("barraca-militar", 560, W), o("torre-holofote", 700, W), o("blindado-pm", 890, G, { imp: 1, txt: "LIMPEZA" }), o("torre-holofote", 60, W), o("bandeira-mastro", 460, W), o("tambores-militar", 1080, G), o("mesa-mapa", 240, G), o("alvo-treino", 1030, G), linha("luzinhas", 560, 140, 700, { bar: 20 }), o("escudos-choque", 640, G),
        piso("metal", 560, 186, 230, { cor: "#5e6a48" }), esc("metal", 760, 186, 170, "esq", { cor: "#5e6a48" }), o("radio-campanha", 560, 186), o("caixa-municao", 636, 186),
        sai("rasgo", 130), sai("tapume", 420), sai("rasgo", 1000), perk(390), perk(480, 186), arma("scar", 960), loja(170), luz("refletor", 60, 150, 320, "#e8f4ff"), luz("refletor", 700, 150, 320, "#e8f4ff"), luz("lampada", 330, 240, 240, "#ffd58a"), luz("giroflex", 890, 236, 260, "#ff5050"), 
        f("sacos-areia", 70, { pf: 32 }), f("caixotes-militares", 230), f("cama-campanha", 370, { pf: 30 }), f("sacos-areia", 520, { pf: 32 }), f("ninho-metralhadora", 680, { pf: 32 }), f("ourico", 830, { pf: 30 }), f("mochilas-militar", 960), f("sacos-areia", 1100, { pf: 32 }), expl("barrel", 470), expl("gas", 800), o("v-papel", 500, 290, { w: 900, pf: 1 })] },
      pronto("cr_pedestal", [perk(150), perk(774), arma("awp", 450, 322), loja(640), o("memorial", 250, G), o("canteiro-flores", 700, G), luz("refletor", 300, 150, 340, "#fff0c0"), luz("refletor", 600, 150, 340, "#fff0c0"), o("v-neblina", 450, 304, { w: 860, pf: 1 }), 
        f("canteiro-flores", 80), f("banco-concreto", 210, { pf: 28 }), f("sacos-areia", 350, { pf: 32 }), f("altar-velas", 500, { pf: 28 }), f("sacos-areia", 650, { pf: 32 }), f("banco-concreto", 780, { pf: 28 }), f("canteiro-flores", 860), fr("grassTall", 420), fr("bush", 60)]),
      pronto("cr_capela", [perk(90), perk(330), arma("rifle", 520), loja(200), luz("vela", 600, 262, 240, "#ffb45e"), luz("lampada", 260, 120, 300, "#ffd58a"), luz("lampada", 480, 120, 300, "#ffd58a"), o("maca", 420, G), 
        f("banco-igreja", 120, { pf: 30 }), f("banco-igreja", 250, { pf: 30 }), f("banco-igreja", 380, { pf: 30 }), f("altar-velas", 560, { pf: 28 }), f("caixa-municao", 660), o("sangue-parede", 300, 230)])
    ]);

  // ---------------------------------------------------------------- 6. COPA
  M.copa = mapa("copa", "ORLA DE COPA", "O helicóptero caiu na areia. A maré decide o que devolve.", "noite",
    [["door", "#b89a5a", "CALÇADAO", 500], ["gate", "#4a4e56", "AREIA", 750], ["gate", "#4a4e56", "QUEDA", 750], ["gate", "#4a4e56", "POSTO", 1000]], [
      pronto("cp_hotel", [perk(90), arma("shotgun", 470), loja(560), o("mesa-longa", 0, 0), luz("lampada", 190, 110, 300, "#ffd58a"), luz("lampada", 470, 110, 300, "#ffd58a"), o("maca", 400, G), 
        f("palmeira-vaso", 50), f("sofa-3", 180, { pf: 30 }), f("mala", 270), f("mesa-centro", 330, { pf: 26 }), f("poltrona", 420, { pf: 30 }), f("mala", 500), f("palmeira-vaso", 600), o("sangue-parede", 330, 230), o("v-papel", 320, 296, { w: 600, pf: 1 })].filter((q) => q.t !== "mesa-longa")),
      pronto("cp_calcadao", [perk(230), perk(500), arma("p90", 350), loja(420), luz("refletor", 230, 150, 300, "#ffcf8a"), luz("refletor", 560, 150, 300, "#ffcf8a"), 
        f("mesa-plastico", 90), f("cadeira-plastico", 130), f("cadeira-plastico", 50), f("guarda-sol", 90, { pf: 30 }), f("agua-coco", 290, { pf: 32 }), f("banco-concreto", 420), f("bicicleta", 540), f("isopor", 640, { txt: "MATE" }), fr("plant", 200), o("v-neblina", 350, 304, { w: 660, pf: 1 })], { chao: { tipo: "wave", cor: "#d9d4c7", cor2: "#2f2e32" } }),
      pronto("cp_volei", [perk(300), perk(560), arma("rifle", 420), loja(180), luz("refletor", 90, 150, 300, "#e8f4ff"), luz("refletor", 640, 150, 300, "#e8f4ff"), luz("brilho", 360, 230, 300, "#a8c4ff"), o("v-tambor-fogo", 480, G), luz("fogo", 480, 262, 220, "#ff8a3c"),
        f("guarda-sol", 70, { pf: 32 }), f("cadeira-praia", 110), f("isopor", 160, { txt: "GELO" }), f("pedras", 290, { pf: 30 }), f("mala", 400), f("cadeira-praia", 520), f("agua-coco", 610, { pf: 32 }), o("v-papel", 360, 290, { w: 700, pf: 1 }), expl("gas", 370)]),
      pronto("cp_praia", [perk(90), perk(690), arma("awp", 780), loja(570), o("helicoptero", 400, G, { imp: 1, txt: "Z-22", ew: 1500, eh: 1500 }), o("v-fumaca", 330, 180, { ew: 1900, eh: 1900 }), o("v-fumaca", 400, 200, { ew: 1500, eh: 1500 }), o("v-fogo", 270, G), o("v-faisca", 430, 200), o("caixotes-militares", 640, G, { txt: "Z-22" }), o("placa-perigo", 180, G, { txt: "NAO TOQUE" }), luz("fogo", 280, 262, 320, "#ff8a3c"), luz("brilho", 620, 230, 300, "#a8c4ff"), luz("brilho", 420, 200, 260, "#ffd0a0"),
        f("tronco-caido", 70, { pf: 28 }), f("mala", 190), f("entulho", 310, { pf: 30 }), f("mochilas-militar", 500), f("pedras", 640, { pf: 30 }), f("cadeira-praia", 740), f("guarda-sol", 790, { pf: 32 }), o("v-neblina", 430, 304, { w: 820, pf: 1 }), expl("barrel", 720)]),
      pronto("cp_posto", [perk(520), perk(60), arma("scar", 290), loja(420), luz("lampada", 270, 230, 260, "#ffd58a"), luz("refletor", 560, 130, 300, "#e8f4ff"), o("maca", 200, G), o("armario-remedio", 350, G), 
        f("pedras", 60, { pf: 30 }), f("ilha-gelo", 180, { pf: 26, txt: "SOCORRO" }), f("maca", 330, { pf: 30 }), f("cadeira-rodas", 450), f("caixas-papelao", 540), f("pedras", 660, { pf: 30 })])
    ]);

  // ---------------------------------------------------------------- 7. LAPA
  M.lapa = mapa("lapa", "ARCOS DA LAPA", "Último capítulo no Rio. Quem carregou a maleta até aqui ainda está sentado na escada.", "noite",
    [["shutter", "#c9302c", "BOTECO", 500], ["shutter", "#6a4a2a", "ARCOS", 750], ["door", "#6a4a2a", "SOBRADO", 1000], ["gate", "#4a4e56", "ESCADARIA", 1000]], [
      pronto("lp_rua", [perk(598), arma("shotgun", 360), loja(130), luz("refletor", 240, 140, 300, "#ffcf8a"), luz("brilho", 130, 250, 240, "#ff9ab0"), luz("brilho", 560, 250, 240, "#ffd58a"), linha("luzinhas", 340, 104, 640, { bar: 20 }), 
        f("mesa-bar", 60), f("cadeira", 100), f("barraca-lanche", 200, { pf: 32, txt: "PASTEL" }), f("caixas-cerveja", 300), f("atabaques", 470, { pf: 28 }), f("cadeira", 636), f("cavalete", 650, { txt: "SAMBA 22H" }), o("v-papel", 340, 290, { w: 640, pf: 1 }), o("baloes", 420, G)]),
      pronto("lp_boteco", [perk(400), perk(640), arma("p90", 540), loja(100), luz("pendente", 120, 110, 280, "#ffb45e"), luz("pendente", 340, 110, 280, "#ffb45e"), luz("lampada", 560, 206, 240, "#ffd58a"), 
        f("mesa-bistro", 80), f("banqueta-alta", 130), f("mesa-bistro", 180), f("microfone-pe", 300, { pf: 28 }), f("atabaques", 370, { pf: 28 }), f("mesa-bistro", 470), f("mesa-bistro", 540), f("ilha-gelo", 630, { pf: 26, txt: "CHOPP" })]),
      pronto("lp_arcos", [perk(96), perk(760), arma("rifle", 470, 322), loja(330), luz("refletor", 200, 140, 320, "#ffcf8a"), luz("refletor", 520, 140, 320, "#fff0c0"), luz("refletor", 820, 140, 320, "#ffcf8a"), linha("bandeirinhas", 500, 130, 900, { bar: 26 }), o("carrinho-churros", 640, G), 
        f("cadeira-plastico", 890), f("grade-contencao", 260, { pf: 34 }), f("carrinho-churros", 420, { pf: 32 }), f("caixas-cerveja", 520), f("bateria", 650, { pf: 28 }), f("grade-contencao", 820, { pf: 34 }), f("mesa-plastico", 940), o("v-papel", 500, 290, { w: 950, pf: 1 }), o("copos-chao", 560, G), expl("gas", 560)]),
      pronto("lp_sobrado", [perk(600), perk(90), arma("m4", 450), loja(520), luz("lampada", 180, 230, 260, "#ff9ab0"), luz("lampada", 460, 230, 260, "#ffb45e"), luz("lampada", 360, 90, 300, "#ffd58a"), 
        f("mesa-bistro", 90), f("sofa-capitone", 220, { pf: 30 }), f("mesa-bistro", 330), f("bateria", 440, { pf: 28 }), f("microfone-pe", 520), f("mala", 590), f("palmeira-vaso", 670)]),
      pronto("lp_escadaria", [perk(70), arma("scar", 480), luz("refletor", 70, 130, 280, "#ffcf8a"), luz("refletor", 330, 80, 380, "#ffe0a0"), luz("vela", 200, 300, 200, "#ffb45e"), linha("bandeirinhas", 320, 100, 600, { bar: 20 }), o("memorial", 520, G, { imp: 1 }), 
        f("vaso-lata", 60), f("altar-velas", 170, { pf: 28 }), f("canteiro-flores", 300), f("banco-concreto", 420, { pf: 28 }), f("espada-ogum", 500), f("guitarra", 560), f("vaso-pneu", 610), o("v-papel", 320, 290, { w: 600, pf: 1 }), o("v-neblina", 320, 304, { w: 600, pf: 1 })])
    ]);

  // ---------------------------------------------------------------- acerto: nada que se usa fica em cima de outra coisa
  // saída de zumbi, escada e porta não saem do lugar; máquina, arma e loja vão para o vão livre mais perto;
  // enfeite de chão que ainda ficar em cima sai (peça da missão, com "imp", nunca sai).
  const meio = (q) => q.k === "perk" ? 26 : q.k === "loja" ? 46 : q.k === "saida" ? 20 : q.k === "arma" ? (() => { const g = MAPA.larguraArma(q.t || "shotgun"); return g.w * g.sc / 2 + 10; })() : 0;
  const larg = (q) => { const D = MAPA.O[q.t]; return MAPA.figObj(Object.assign({ w: D.w, h: D.h, cor: D.cor, cor2: D.cor2, txt: D.txt }, q)).w / 2 - 2; };
  for (const id in M) {
    const m = M[id];
    let n = m.salas.reduce((a, q) => a + q.itens.filter((i) => i.k === "perk").length, 0);
    const ordem = m.salas.slice().sort((a, b) => (b.w || ZONES[b.base].w) / (1 + b.itens.filter((i) => i.k === "perk").length) - (a.w || ZONES[a.base].w) / (1 + a.itens.filter((i) => i.k === "perk").length));
    for (let k = 0; n < 9; n++, k++) { const r = ordem[k % ordem.length]; r.itens.push(perk((r.w || ZONES[r.base].w) >> 1)); }
    m.salas.forEach((r) => {
      const w = r.w || ZONES[r.base].w, st = r.base && ZONES[r.base].stair, no = r.itens.filter((q) => q.k === "obj" && q.y === G && !q.pf && !MAPA.O[q.t].parede && !MAPA.O[q.t].tras && !MAPA.O[q.t].atras && !MAPA.O[q.t].soChao);
      const dura = r.itens.filter((q) => q.k === "saida").map((q) => [q.x - 20, q.x + 20]).concat(r.itens.filter((q) => q.k === "escada").map((q) => [q.x - q.w / 2 - 4, q.x + q.w / 2 + 4]), st ? [[Math.min(st.foot, st.top) - 4, Math.max(st.foot, st.top) + 4]] : [], no.filter((q) => q.imp).map((q) => [q.x - larg(q), q.x + larg(q)]));
      const usos = r.itens.filter((q) => (q.k === "perk" || q.k === "arma" || q.k === "loja") && q.y === G), feitos = [];
      const livre = (x, h, L) => x - h > 26 && x + h < w - 26 && !L.some((c) => x + h > c[0] && x - h < c[1]);
      for (const u of usos.sort((a, b) => meio(b) - meio(a))) {
        const h = meio(u), enf = no.filter((q) => !q.imp).map((q) => [q.x - larg(q), q.x + larg(q)]);
        let ok = 0;
        for (const [lim, L] of [[90, dura.concat(feitos, enf)], [w, dura.concat(feitos)]]) { for (let d = 0; d <= lim && !ok; d += 4) for (const x of [u.x + d, u.x - d]) if (livre(x, h, L)) { u.x = x; ok = 1; break; } if (ok) break; }
        if (!ok) console.log("mapa: sem vão para", u.k, u.t, id, r.nome || r.base);
        feitos.push([u.x - h, u.x + h]);
      }
      const T = dura.concat(feitos);
      r.itens = r.itens.filter((q) => no.indexOf(q) < 0 || q.imp || !T.some((c) => q.x + larg(q) - 4 > c[0] && q.x - larg(q) + 4 < c[1]));
      r.itens.forEach((q) => { delete q.imp; });
    });
  }
  // vão livre nos Arcos para a mesa de upgrade: o botijão da entrada sai
  M.lapa.salas[2].itens = M.lapa.salas[2].itens.filter((q) => q.k !== "expl" || q.x > 300);
  return M;
})()
