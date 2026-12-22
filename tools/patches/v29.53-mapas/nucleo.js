/* ==== MAPA v29.53: criador de mapas (núcleo) ====
   Um mapa do criador é um JSON pequeno (formato abaixo). Este módulo limpa o JSON (nada que vem de arquivo ou da rede é
   usado sem passar por MAPA.limpa), transforma em mapa do jogo pelo mesmo genLevelZ dos mapas da campanha, confere se dá
   para jogar (MAPA.confere) e abre a partida de teste. A tela do editor fica em editor.js.
   Formato: { qzmapa:1, id, nome, sub, semente, visual, periodo, pontas:[esq,dir], inicio, portas:[{tipo,cor,placa,preco}],
     salas:[{ base:"adega"|"", nome, w, fora, parede:{tipo,cor,rodape,r1,r2}, chao:{tipo,cor,cor2}, fundo, andar:{lado,larg}|null, itens:[{k,x,...}] }] }
   x de todo item é o CENTRO dele, medido da parede esquerda do cômodo. y é o pé (chão) ou o topo (coisa de parede). */
const MAPA = window.MAPA = (() => {
  const VERSAO = 1, ID = "criador", LIM = { salas: 12, itens: 70, wMin: 320, wMax: 1000 };
  /** Quem pode criar mapas. É a única chave: menu, endereço com ?mapas e MEUS MAPAS da sala online perguntam a ACESSO.pode().
      Hoje "admin" (o servidor diz quem é, igual ao Estúdio). Para abrir para todo mundo um dia: regra "todos".
      Jogar um mapa recebido na sala não depende disto. No computador de quem programa (localhost) o ?mapas abre sem conta, para os testes. */
  const ACESSO = {
    regra: "admin", admin: false,
    pede: /[?&]mapas\b/.test(location.search),
    local: /^(localhost|127\.0\.0\.1)$/.test(location.hostname),
    pode() { return this.regra === "todos" || this.admin || (this.local && this.pede); }
  };
  const PULO = 66; // altura que o jogador alcança num pulo (o teto físico é 74)
  const ANDARLIVRE = 150; // comprimento da escada do 2º andar
  const cor1 = (v, d) => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : d;
  const num = (v, a, b, d) => { v = +v; return isFinite(v) ? Math.round(clamp(v, a, b)) : d; };
  const txt = (v, n, d = "") => typeof v === "string" ? v.replace(/[<>&"'`\\\u0000-\u001f]/g, "").slice(0, n) : d;
  const um = (v, L, d) => L.indexOf(v) >= 0 ? v : d;
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
  /** Nome do mapa na sala online: muda quando o mapa muda, então o convidado sabe se tem a versão certa. */
  const idSala = (j) => "cm_" + hash(JSON.stringify(j)).toString(36);
  const novoId = () => "m" + Date.now().toString(36) + (Math.random() * 1296 | 0).toString(36);

  // ---------------------------------------------------------------- listas do que dá para escolher
  const VIS = LEVELS.map((L) => ({ id: L.id, nome: L.name }));
  const SCN_DE = { lapa: "centro", copa: "praia", cristo: "mata" };
  const FUNDOS = [["favela", "Favela"], ["praca", "Praça"], ["cidade", "Cidade"], ["quintal", "Quintal"], ["quadra", "Quadra"], ["baile", "Baile"], ["mata", "Mata"], ["baia", "Baía"], ["predios", "Prédios"], ["lapa", "Lapa"], ["arcos", "Arcos"]];
  const CHAO_D = [["concrete", "Concreto"], ["tile", "Azulejo"], ["checker", "Xadrez"], ["wood", "Madeira"]];
  const CHAO_F = [["wave", "Calçadão"], ["concrete", "Cimento"], ["asphalt", "Asfalto"], ["dirt", "Terra"], ["court", "Quadra"], ["cp_sand", "Areia"], ["lp_cobble", "Paralelepípedo"], ["cr_trilha", "Trilha"], ["cr_pedra", "Pedra"]];
  const PAREDE_D = [["reboco", "Reboco"], ["tijolo", "Tijolo"]];
  const PAREDE_F = [["nada", "Céu aberto"], ["muro", "Muro"], ["tijolo", "Parede de tijolo"], ["grade", "Alambrado"], ["casas", "Casinhas"]];
  const PORTAS = [["shutter", "Porta de aço"], ["door", "Porta de madeira"], ["gate", "Portão de grade"]];
  const SAIDAS = [["hole", "Buraco na parede"], ["door", "Porta arrombada"], ["window", "Janela quebrada"], ["shutter", "Porta de aço rasgada"], ["gap", "Vão"]];
  const FRENTES = [["bush", "Moita"], ["grassTall", "Mato alto"], ["rail", "Grade"], ["hydrant", "Hidrante"], ["cone", "Cone"], ["crates", "Engradados"], ["chair", "Cadeira"], ["bike", "Bicicleta"], ["pole", "Poste"], ["speaker", "Caixa de som"], ["tires", "Pneus"], ["barrier", "Barreira"], ["wires", "Fios"], ["plant", "Planta"]];
  const EXPL = [["gas", "Galão"], ["barrel", "Barril"], ["trash", "Lixeira"], ["bottles", "Garrafas"], ["screen", "Tela"]];
  const PLATS = [["laje", "Laje"], ["andaime", "Andaime"], ["caixote", "Caixotes"], ["madeira", "Tábua"]];
  const chaves = (L) => L.map((q) => q[0]);
  // som do passo: o módulo de som olha r.t (nome do cômodo); cada chão usa o nome de um cômodo que já tem aquele passo
  const PASSO = { concrete: "estoque", tile: "adega", checker: "adega", wood: "lounge", dirt: "quintal", cr_trilha: "cr_trilha", cp_sand: "cp_praia" };
  // cor do piso em profundidade (a faixa que vem até a câmera)
  const PISO = { wave: "#8f8a82", concrete: "#8a857c", asphalt: "#45454c", dirt: "#7a5636", court: "#3f7a58", cp_sand: "#d2b982", lp_cobble: "#6a6462", cr_trilha: "#6a5238", cr_pedra: "#7f796f" };
  const misto = (a, b) => "#" + [1, 3, 5].map((i) => (parseInt(a.substr(i, 2), 16) + parseInt(b.substr(i, 2), 16) >> 1).toString(16).padStart(2, "0")).join("");
  const armas = () => Object.keys(WEAP).filter((k) => (WALL_PRICE[k] || WEAP[k].price > 0) && GUNSPR[k] && GUNS[k] && !/^(deus|pistol)$/.test(k));
  const precoArma = (k) => WALL_PRICE[k] || WEAP[k] && WEAP[k].price || 1000;

  // ---------------------------------------------------------------- cômodos prontos (os dos 7 mapas)
  const PRONTOS = {};
  LEVELS.forEach((L) => (L.zones || []).forEach((z) => { if (ZONES[z] && !PRONTOS[z]) PRONTOS[z] = { z, mapa: L.id, mapaNome: L.name, nome: ZONES[z].name, w: ZONES[z].w, fora: ZONES[z].out ? 1 : 0 }; }));
  // o que o cômodo pronto já traz (perk, arma, saída...) vira item solto: dá para mexer, apagar e somar
  function itensDe(z) {
    const T = ZONES[z], o = [];
    for (const w of T.wins || []) o.push({ k: "saida", t: w.look || "hole", x: w.x, up: w.up ? 1 : 0, h: w.h || 0, placa: w.sign || "", kind: w.kind || "" });
    for (const q of T.open || []) o.push({ k: "teto", t: q.k === "roof" ? "roof" : "alley", x: q.x, up: q.up ? 1 : 0 });
    for (const p of T.perks || []) o.push({ k: "perk", t: "", x: p.x + 14, up: p.up ? 1 : 0 });
    if (T.gun) o.push({ k: "arma", t: "", x: T.gun.x, up: T.gun.up ? 1 : 0, cy: T.gun.cy || 0 });
    if (T.stall != null) o.push({ k: "loja", x: T.stall + 42 });
    for (const d of T.dyn || []) o.push({ k: "expl", t: d.k, x: d.x + (d.k === "bottles" ? (d.n || 3) * 3.5 : d.k === "barrel" ? 15 : 10), y: d.y == null ? G0 : d.y, n: d.n || 0, cor: d.col || "", cores: d.cols || null });
    for (const f of T.front || []) if (FRONT[f.k] && FRENTES.some((q) => q[0] === f.k)) o.push({ k: "frente", t: f.k, x: f.x });
    return o;
  }

  // ---------------------------------------------------------------- móveis e enfeites
  // fn(c, R, x, y, it): chão = y é o pé; parede = y é o topo. alt/larg são só para itens que esticam.
  const O = {};
  const def = (cat, id, nome, fn, o) => { O[id] = Object.assign({ id, cat, nome, fn }, o); };
  const ink = (id) => (c, R, x, y, it) => { const q = INK.R[id]; if (q && INK.ok) INK.desenha(c, id, x + q[4], y); };
  // --- bar e baile
  def("bar", "balcao", "Balcão", (c, R, x, y, it) => {
    P.r(c, x, y - 38, it.w, 38, O_); P.r(c, x + 1, y - 37, it.w - 2, 4, "#6b4426"); P.r(c, x + 1, y - 37, it.w - 2, 1, "#9a6a3a");
    P.tiles(c, R, x + 2, y - 32, it.w - 4, 31, "#f1efe6", it.cor, 6);
  }, { w: 140, wm: [60, 240], cor: "#c0392b", topo: 38 });
  def("bar", "geladeira-cerveja", "Freezer de cerveja", (c, R, x, y) => freezer(c, R, x, y), { sorte: 1 });
  def("bar", "sinuca", "Mesa de sinuca", (c, R, x, y) => poolTable(c, R, x, y, 72), { topo: 26 });
  def("bar", "mesa-bar", "Mesa de bar", ink("mesa-bar"));
  def("bar", "cadeira", "Cadeira de plástico", (c, R, x, y, it) => ink("cadeira." + INK.cor(it.cor, ["vermelho", "azul", "branco", "amarelo", "verde"]) + ".lado")(c, R, x, y), { cor: "#c0262a", vira: 1 });
  def("bar", "banqueta", "Banqueta", ink("banqueta"));
  def("bar", "engradados", "Engradados", (c, R, x, y) => crateStack(c, R, x, y, 3, 3), { sorte: 1 });
  def("bar", "jukebox", "Jukebox", (c, R, x, y) => jukebox(c, x, y));
  def("bar", "mesa-baixa", "Mesa baixa", (c, R, x, y) => lowTable(c, x, y));
  def("bar", "narguile", "Narguilé", (c, R, x, y) => narguile(c, x, y));
  def("bar", "sofa-l", "Sofá do lounge", (c, R, x, y, it) => lSofa(c, x, y, it.w, it.cor), { w: 84, wm: [60, 140], cor: "#5a1a4a" });
  def("bar", "caixas-som", "Caixas de som", (c, R, x, y) => speakerStack(c, x, y, 2, 26));
  def("bar", "paredao", "Paredão", (c, R, x, y) => paredao(c, R, x, y, 5, 3));
  def("bar", "globo", "Globo espelhado", (c, R, x, y) => mirrorBall(c, x + 12, y + 10), { parede: 1 });
  def("bar", "garrafas-prat", "Prateleira de garrafas", (c, R, x, y, it) => shelfBottles(c, R, x, y, it.w, 3), { parede: 1, w: 90, wm: [40, 200], sorte: 1 });
  def("bar", "neon", "Letreiro neon", (c, R, x, y, it) => neonSign(c, x, y, it.txt, it.cor, shade(it.cor, -0.6)), { parede: 1, txt: "ABERTO 24H", cor: "#ff3d8b", brilho: 1 });
  def("bar", "lousa", "Lousa de preços", (c, R, x, y, it) => chalkMenu(c, x, y, 66, 32, [it.txt]), { parede: 1, txt: "CERVA 8" });
  def("bar", "led", "Fita de LED", (c, R, x, y, it) => ledStrip(c, x, x + it.w, y, [it.cor]), { parede: 1, w: 160, wm: [40, 600], cor: "#3ee6ff" });
  // --- casa
  def("casa", "sofa", "Sofá", (c, R, x, y, it) => sofa(c, x + 3, y, it.cor), { cor: "#2b4a6b" });
  def("casa", "tv", "Rack com TV", (c, R, x, y) => tvRack(c, x, y));
  def("casa", "cama", "Cama", (c, R, x, y) => bed(c, x, y));
  def("casa", "guarda-roupa", "Guarda-roupa", (c, R, x, y) => wardrobe(c, x, y));
  def("casa", "mesa-cozinha", "Mesa de cozinha", (c, R, x, y) => kitchenTable(c, x, y));
  def("casa", "cadeira-madeira", "Cadeira de madeira", (c, R, x, y) => woodChair(c, x, y, 1), { vira: 1 });
  def("casa", "geladeira-casa", "Geladeira velha", (c, R, x, y) => fridge(c, x, y));
  def("casa", "fogao", "Fogão", (c, R, x, y) => stove(c, x, y));
  def("casa", "pia", "Pia", (c, R, x, y) => sinkCab(c, x, y));
  def("casa", "maquina-lavar", "Máquina de lavar", (c, R, x, y) => washer(c, x, y));
  def("casa", "tanque", "Tanque", (c, R, x, y) => tanque(c, x, y));
  def("casa", "ventilador", "Ventilador", (c, R, x, y) => floorFan(c, x, y));
  def("casa", "botijao", "Botijão", (c, R, x, y) => botijao(c, x, y));
  def("casa", "garrafao", "Garrafão de água", (c, R, x, y) => garrafao(c, x, y));
  def("casa", "vaso", "Vaso de planta", (c, R, x, y) => plantPot(c, R, x + 2, y));
  def("casa", "tapete", "Tapete", (c, R, x, y, it) => rug(c, x, x + it.w, it.cor), { w: 80, wm: [40, 200], cor: "#8a2a3a", soChao: 1 });
  def("casa", "janela", "Janela", (c, R, x, y) => windowGrid(c, R, x + 4, y, 40, 40, "#14204a", true), { parede: 1 });
  def("casa", "quadro", "Quadro", (c, R, x, y, it) => frame(c, x, y, 24, 18, it.cor), { parede: 1, cor: "#5a8ad0" });
  def("casa", "relogio", "Relógio", (c, R, x, y) => clock(c, x + 8, y + 8), { parede: 1 });
  def("casa", "armario", "Armário de parede", (c, R, x, y) => wallCab(c, x, y, 60), { parede: 1 });
  def("casa", "ventilador-teto", "Ventilador de teto", (c, R, x, y) => fan(c, x + 18, y), { parede: 1 });
  // --- trabalho
  def("trampo", "prateleira", "Estante de aço", (c, R, x, y) => steelShelf(c, R, x, y, 70, 74, (a, b, w) => { for (let q = a + 1; q < a + w - 14; q += R.i(15, 22)) if (R() < 0.8) cardboard(c, q, b, R.i(10, 14), R.i(8, 12), R); }), { sorte: 1 });
  def("trampo", "bancada", "Bancada", (c, R, x, y) => workbench(c, x, y, 80), { topo: 30 });
  def("trampo", "pneus-rack", "Rack de pneus", (c, R, x, y) => tireRack(c, x, y));
  def("trampo", "compressor", "Compressor", (c, R, x, y) => compressor(c, x, y));
  def("trampo", "gerador", "Gerador", (c, R, x, y) => generator(c, x, y));
  def("trampo", "arquivo", "Arquivo", (c, R, x, y) => arquivo(c, x, y));
  def("trampo", "cofre", "Cofre", (c, R, x, y) => cofre(c, x, y));
  def("trampo", "mesa-pc", "Mesa com computador", (c, R, x, y) => pcDesk(c, R, x, y));
  def("trampo", "cadeira-escritorio", "Cadeira de escritório", (c, R, x, y) => officeChair(c, x, y));
  def("trampo", "bebedouro", "Bebedouro", (c, R, x, y) => cooler(c, x, y));
  def("trampo", "barbeiro", "Cadeira de barbeiro", (c, R, x, y) => barberChair(c, x, y));
  def("trampo", "armarios", "Armários de vestiário", (c, R, x, y, it) => locker(c, R, x, y, 4, it.cor), { cor: "#3a6a9a" });
  def("trampo", "trofeus", "Estante de troféus", (c, R, x, y) => trophyCase(c, R, x, y, 70, 70), { sorte: 1 });
  def("trampo", "mesa-longa", "Mesa comprida", (c, R, x, y) => longTable(c, x, y, 110));
  def("trampo", "caixas-papelao", "Caixas de papelão", (c, R, x, y) => { cardboard(c, x, y, 26, 18, R); cardboard(c, x + 28, y, 20, 15, R); cardboard(c, x + 6, y - 18, 20, 14, R); }, { sorte: 1 });
  def("trampo", "palete", "Palete", (c, R, x, y) => pallet(c, x, y));
  def("trampo", "espelho", "Espelho", (c, R, x, y) => mirror(c, x + 2, y + 2, 30, 36), { parede: 1 });
  def("trampo", "mercadoria", "Prateleira de mercado", (c, R, x, y) => shelfGoods(c, R, x + 2, y + 2, 80, 3), { parede: 1, sorte: 1 });
  def("trampo", "ferramentas", "Painel de ferramentas", (c, R, x, y) => pegboard(c, R, x, y, 90, 40), { parede: 1, sorte: 1 });
  def("trampo", "ar", "Ar-condicionado", (c, R, x, y) => acUnit(c, x, y), { parede: 1 });
  // --- rua
  def("rua", "carro", "Carro", (c, R, x, y, it) => car(c, x, y, it.cor), { cor: "#8a2b2b", vira: 1 });
  def("rua", "carro-queimado", "Carro queimado", (c, R, x, y) => burnedCar(c, R, x, y), { sorte: 1 });
  def("rua", "carro-virado", "Carro capotado", (c, R, x, y) => flippedCar(c, R, x, y));
  def("rua", "moto", "Moto", ink("moto"), { vira: 1 });
  def("rua", "moto-tombada", "Moto tombada", ink("moto-tombada"), { vira: 1 });
  def("rua", "poste", "Poste com luz", (c, R, x, y) => lampPole(c, x, y - 164, y, 1), { vira: 1, luz: [24, -158, 120, "#ffb056", 0.9] });
  def("rua", "ponto-onibus", "Ponto de ônibus", (c, R, x, y) => busStop(c, R, x, y, 110));
  def("rua", "orelhao", "Orelhão", (c, R, x, y) => orelhao(c, x, y));
  def("rua", "hidrante", "Hidrante", (c, R, x, y) => hydrant(c, x, y));
  def("rua", "cone", "Cone", (c, R, x, y) => cone(c, x, y));
  def("rua", "banco", "Banco de praça", (c, R, x, y) => parkBench(c, x, y, 56));
  def("rua", "lixo", "Sacos de lixo", (c, R, x, y) => trashBags(c, R, x + 2, y), { sorte: 1 });
  def("rua", "pneu", "Pneu", ink("pneu"));
  def("rua", "pneus", "Pilha de pneus", (c, R, x, y) => tires(c, x + 2, y, 4));
  def("rua", "ambulante", "Barraca de ambulante", (c, R, x, y) => ambulante(c, R, x, y));
  def("rua", "tenda", "Tenda", (c, R, x, y, it) => tent(c, R, x, y, 110, [it.cor, "#f2efe6"]), { cor: "#c0262a" });
  def("rua", "pipoca", "Carrinho de pipoca", (c, R, x, y) => popcorn(c, x, y));
  def("rua", "gol", "Gol", (c, R, x, y) => goal(c, x, y, 1), { vira: 1 });
  def("rua", "domino", "Mesa de dominó", (c, R, x, y) => dominoTable(c, R, x + 12, y));
  def("rua", "balanco", "Balanço", (c, R, x, y) => swing(c, R, x, y));
  def("rua", "churrasqueira", "Churrasqueira", (c, R, x, y) => churrasqueira(c, x, y));
  def("rua", "cadeira-praia", "Cadeira de praia", (c, R, x, y, it) => beachChair(c, x, y, it.cor), { cor: "#2a7fc0" });
  def("rua", "piscina", "Piscina inflável", (c, R, x, y) => inflatablePool(c, x, y));
  def("rua", "casinha-cachorro", "Casinha de cachorro", (c, R, x, y) => dogHouse(c, x, y));
  def("rua", "tijolos", "Pilha de tijolos", (c, R, x, y) => bricksPile(c, R, x, y), { sorte: 1 });
  def("rua", "carrinho-mao", "Carrinho de mão", (c, R, x, y) => wheelbarrow(c, x, y));
  def("rua", "caixa-dagua", "Caixa d'água", (c, R, x, y) => waterTank(c, x + 3, y, 40, 26));
  def("rua", "antena", "Antena", (c, R, x, y) => antenna(c, x + 8, y));
  def("rua", "arvore", "Árvore", (c, R, x, y) => tree(c, R, x + 90, y - 6, { h: 150, tw: 9 }), { atras: 1, sorte: 1 });
  def("rua", "arbusto", "Arbusto", (c, R, x, y) => leaves(c, R, x + 26, y - 14, 24, 14), { atras: 1, sorte: 1 });
  def("rua", "capim", "Capim", (c, R, x, y) => { for (let i = 0; i < 9; i++) grass(c, R, x + 4 + i * 4, y, R.p(["#2f5a2a", "#4a7a3e", "#3b6a34"])); }, { atras: 1 });
  def("rua", "samambaia", "Samambaia", ink("samambaia"));
  // --- prédio (fica atrás de tudo)
  def("predio", "casinha", "Casinha", (c, R, x, y, it) => houseBox(c, R, x, y - it.h, it.w, it.cor, { yb: y, wins: [[14, 16, 12], [it.w - 28, 16, 12, "dark"], [14, Math.min(it.h - 30, 56), 12, "dark"]], tank: it.w > 90 ? it.w - 50 : 0 }), { atras: 1, w: 120, wm: [70, 260], h: 150, hm: [70, 220], cor: "#5f8a7c", tras: 1, sorte: 1 });
  def("predio", "muro", "Muro", (c, R, x, y, it) => muro(c, R, x, y - it.h, it.w, it.h, it.cor), { atras: 1, w: 160, wm: [40, 1000], h: 58, hm: [30, 160], cor: "#b8b0a0", tras: 1 });
  def("predio", "parede-tijolo", "Parede de tijolo", (c, R, x, y, it) => { P.bricks(c, R, x, y - it.h, it.w, it.h, "#8a4430", "#4b2c24", 10, 5); P.r(c, x - 1, y - it.h - 3, it.w + 2, 3, "#8a857c"); }, { atras: 1, w: 160, wm: [40, 1000], h: 120, hm: [40, 220], tras: 1 });
  def("predio", "alambrado", "Alambrado", (c, R, x, y, it) => chain(c, x, y - it.h, it.w, it.h), { atras: 1, w: 200, wm: [60, 1000], h: 90, hm: [40, 180], tras: 1 });
  def("predio", "cerca", "Cerca de madeira", (c, R, x, y, it) => woodFence(c, R, x, x + it.w, y, it.h), { atras: 1, w: 160, wm: [60, 1000], h: 50, hm: [30, 90], tras: 1 });
  def("predio", "porta-loja", "Porta de loja fechada", (c, R, x, y, it) => rollDoor(c, R, x, y - it.h, it.w, it.h), { atras: 1, w: 70, wm: [40, 140], h: 76, hm: [50, 110], tras: 1 });
  def("predio", "porta-casa", "Porta de casa", (c, R, x, y, it) => backDoor(c, x, y, it.cor), { atras: 1, cor: "#7a4a2a", tras: 1 });
  def("predio", "toldo", "Toldo", (c, R, x, y, it) => awning(c, x, y, it.w, [it.cor, "#f2efe6"]), { parede: 1, w: 80, wm: [40, 200], cor: "#c0262a" });
  // --- parede
  def("parede", "cartaz", "Cartaz", (c, R, x, y, it) => poster2(c, R, x, y, 30, 42, it.txt, [it.cor, shade(it.cor, -0.6), "#fff", shade(it.cor, 0.3)]), { parede: 1, txt: "MC", cor: "#ff3d8b" });
  def("parede", "grafite", "Grafite", (c, R, x, y) => graffitiBlob(c, R, x + 4, y + 2, 110, 40, ["#2f8a3a", "#7dff6a", "#fff", "#0e2a12"], null), { parede: 1, sorte: 1 });
  def("parede", "pixo", "Pixo", (c, R, x, y) => pixo(c, R, x, y, 80), { parede: 1, sorte: 1 });
  def("parede", "letreiro", "Letreiro pintado", (c, R, x, y, it) => { const w = textW(it.txt) + 12; P.r(c, x, y, w, 16, O_); P.r(c, x + 1, y + 1, w - 2, 14, it.cor); P.r(c, x + 1, y + 1, w - 2, 1, shade(it.cor, 0.3)); T(c, it.txt, x + 6, y + 5, "#f2efe6"); }, { parede: 1, txt: "BAR DO ZÉ", cor: "#1a4a8a" });
  def("parede", "varal", "Varal", (c, R, x, y, it) => clothesline(c, R, x, x + it.w, y + 4), { parede: 1, w: 130, wm: [60, 400], sorte: 1 });
  def("parede", "luzinhas", "Varal de luzinhas", (c, R, x, y, it) => bulbs(c, x, x + it.w, y + 2), { parede: 1, w: 200, wm: [60, 700] });
  def("parede", "bandeirinhas", "Bandeirinhas", (c, R, x, y, it) => flags(c, R, x, x + it.w, y + 2), { parede: 1, w: 160, wm: [60, 700] });
  def("parede", "fios", "Fiação", (c, R, x, y, it) => hangingWires(c, R, x, x + it.w, y + 2, 3), { parede: 1, w: 200, wm: [60, 700] });
  def("parede", "cano", "Cano", (c, R, x, y, it) => pipes(c, x, x + it.w, y + 2), { parede: 1, w: 160, wm: [40, 900] });
  const CATS = [["jogo", "JOGO"], ["bar", "BAR"], ["casa", "CASA"], ["trampo", "TRABALHO"], ["rua", "RUA"], ["predio", "PRÉDIOS"], ["parede", "PAREDE"], ["frente", "NA FRENTE"]];

  // ---------------------------------------------------------------- limpeza (arquivo, rede e versões antigas passam aqui)
  function limpaItem(i, w) {
    if (!i || typeof i !== "object") return null;
    const x = num(i.x, 0, w, null);
    if (x == null) return null;
    const up = i.up ? 1 : 0;
    switch (i.k) {
      case "saida": return { k: "saida", t: um(i.t, chaves(SAIDAS).concat("ladder"), "hole"), x, up, h: num(i.h, 0, 90, 0), placa: txt(i.placa, 6), kind: um(i.kind, ["buraco", "janela"], "") };
      case "teto": return { k: "teto", t: um(i.t, ["roof", "alley"], "roof"), x, up };
      case "perk": return { k: "perk", t: Object.prototype.hasOwnProperty.call(PERKS, i.t) ? i.t : "", x, up };
      case "arma": { const o = { k: "arma", t: armas().indexOf(i.t) >= 0 ? i.t : "", x, up, preco: num(i.preco, 0, 30000, 0) }; if (i.cy) o.cy = num(i.cy, 60, 250, 0); return o; }
      case "loja": return { k: "loja", x };
      case "geladeira": return { k: "geladeira", x };
      case "expl": {
        const o = { k: "expl", t: um(i.t, chaves(EXPL), "gas"), x, y: num(i.y, 90, G0, G0) };
        if (o.t === "bottles") { o.n = num(i.n, 1, 8, 3); if (Array.isArray(i.cores)) o.cores = i.cores.slice(0, 8).map((c) => cor1(c, "#2e6b2f")); }
        if (o.t === "barrel") o.cor = cor1(i.cor, "#c0262a");
        return o;
      }
      case "plat": return { k: "plat", t: um(i.t, chaves(PLATS), "laje"), x, y: num(i.y, 90, G0 - 14, G0 - 50), w: num(i.w, 40, 600, 110) };
      case "luz": return { k: "luz", t: um(i.t, ["lampada", "fluoro", "brilho"], "lampada"), x, y: num(i.y, 60, G0, 214), r: num(i.r, 30, 180, 100), cor: cor1(i.cor, "#ffd58a") };
      case "frente": return FRENTES.some((q) => q[0] === i.t) ? { k: "frente", t: i.t, x } : null;
      case "obj": {
        const D = Object.prototype.hasOwnProperty.call(O, i.t) ? O[i.t] : null;
        if (!D) return null;
        const o = { k: "obj", t: D.id, x, y: num(i.y, 50, G0, D.parede ? 214 : D.tras ? WB : G0), s: num(i.s, 0, 99999, 1) };
        if (D.w) o.w = num(i.w, D.wm[0], D.wm[1], D.w);
        if (D.h) o.h = num(i.h, D.hm[0], D.hm[1], D.h);
        if (D.cor) o.cor = cor1(i.cor, D.cor);
        if (D.txt != null) o.txt = txt(i.txt, 18, D.txt);
        if (D.vira && i.vira) o.vira = 1;
        return o;
      }
    }
    return null;
  }
  function limpaSala(s) {
    s = s && typeof s === "object" ? s : {};
    const base = typeof s.base === "string" && Object.prototype.hasOwnProperty.call(PRONTOS, s.base) ? s.base : "", Z = base && ZONES[base], fora = base ? (Z.out ? 1 : 0) : s.fora ? 1 : 0;
    const w = base ? Z.w : num(s.w, LIM.wMin, LIM.wMax, 520), pa = s.parede || {}, ch = s.chao || {}, o = { base, nome: txt(s.nome, 22, "") || (base ? Z.name : fora ? "RUA" : "SALA"), w, fora };
    if (!base) {
      o.parede = { tipo: um(pa.tipo, chaves(fora ? PAREDE_F : PAREDE_D), fora ? "muro" : "reboco"), cor: cor1(pa.cor, fora ? "#b8b0a0" : "#a8824a"), rodape: pa.rodape ? 1 : 0, r1: cor1(pa.r1, "#e9edf2"), r2: cor1(pa.r2, "#6d9cc7") };
      o.chao = { tipo: um(ch.tipo, chaves(fora ? CHAO_F : CHAO_D), fora ? "wave" : "tile"), cor: cor1(ch.cor, "#8a857c"), cor2: cor1(ch.cor2, "#3a3a40") };
      o.fundo = um(s.fundo, chaves(FUNDOS), "favela");
      o.andar = !fora && s.andar ? { lado: um(s.andar.lado, ["esq", "dir"], "esq"), larg: num(s.andar.larg, 120, Math.max(120, w - ANDARLIVRE - 60), 220) } : null;
    }
    o.itens = (Array.isArray(s.itens) ? s.itens : []).slice(0, LIM.itens).map((i) => limpaItem(i, w)).filter(Boolean);
    return o;
  }
  function limpa(j) {
    if (j && typeof j === "object" && Number.isInteger(j.qzmapa) && j.qzmapa > VERSAO) throw new Error("Este mapa foi feito numa versão mais nova do jogo. Atualize o jogo para abrir.");
    if (!j || typeof j !== "object" || j.qzmapa !== VERSAO) throw new Error("Este arquivo não é um mapa do criador do Quebrada Z.");
    if (!Array.isArray(j.salas) || !j.salas.length) throw new Error("O mapa não tem nenhum cômodo.");
    const salas = j.salas.slice(0, LIM.salas).map(limpaSala), pt = Array.isArray(j.pontas) ? j.pontas : [], vis = VIS.map((v) => v.id);
    const visual = um(j.visual, vis, "adega");
    return {
      qzmapa: VERSAO, id: /^m[a-z0-9]{4,20}$/.test(j.id) ? j.id : novoId(), nome: txt(j.nome, 28, "") || "MAPA SEM NOME", sub: txt(j.sub, 60, ""),
      semente: num(j.semente, 1, 999999, 101), visual, periodo: um(j.periodo, ["dia", "tarde", "noite"], "noite"),
      pontas: [um(pt[0], vis, visual), um(pt[1], vis, visual)], inicio: num(j.inicio, 0, salas.length - 1, 0),
      portas: salas.slice(1).map((_, i) => { const d = (Array.isArray(j.portas) ? j.portas : [])[i] || {}; return { tipo: um(d.tipo, chaves(PORTAS), "shutter"), cor: cor1(d.cor, "#7a4a2a"), placa: txt(d.placa, 5), preco: num(d.preco, 0, 20000, 0) }; }),
      salas
    };
  }
  /** Copia um mapa da campanha para o formato do criador. */
  function daCampanha(id) {
    const L = LEVELS.find((q) => q.id === id);
    return limpa({
      qzmapa: 1, id: novoId(), nome: "MEU " + L.name, sub: L.sub, semente: L.seed, visual: L.id, periodo: "noite", pontas: [L.id, L.id], inicio: L.start,
      portas: (L.doors || []).map((d) => typeof d === "string" ? { tipo: d } : { tipo: d.k, cor: d.col, placa: d.sign }), salas: L.zones.map((z) => ({ base: z, itens: itensDe(z) }))
    });
  }
  function salaNova(fora) {
    return limpaSala(fora ? { fora: 1, nome: "RUA", w: 560, parede: { tipo: "casas" }, chao: { tipo: "wave" }, itens: [{ k: "saida", t: "gap", x: 90 }, { k: "obj", t: "poste", x: 300, y: G0 }] }
      : { nome: "SALA", w: 520, chao: { tipo: "checker", cor: "#c9c4b8", cor2: "#3a3a40" }, parede: { tipo: "reboco", cor: "#c9a86a", rodape: 1 }, itens: [{ k: "saida", t: "hole", x: 90 }, { k: "luz", t: "lampada", x: 170, y: 206 }, { k: "luz", t: "lampada", x: 360, y: 206 }] });
  }
  /** Mapa inicial pequeno que já passa na conferência: rua, bar (começo) e quintal. */
  function comeco() {
    const S = salaNova(0), R1 = salaNova(1), R2 = salaNova(1);
    S.nome = "BAR"; S.w = 640;
    S.itens = [{ k: "saida", t: "door", x: 70, up: 0 }, { k: "saida", t: "hole", x: 560, up: 0 }, { k: "luz", t: "lampada", x: 170, y: 206 }, { k: "luz", t: "lampada", x: 440, y: 206 }, { k: "arma", t: "shotgun", x: 160 }, { k: "loja", x: 290 }, { k: "perk", t: "", x: 460 }, { k: "obj", t: "neon", x: 330, y: 196 }];
    R1.nome = "RUA"; R1.itens.push({ k: "perk", t: "", x: 470 }, { k: "arma", t: "", x: 200 }, { k: "loja", x: 380 });
    R2.nome = "QUINTAL"; R2.chao.tipo = "dirt"; R2.parede.tipo = "muro"; R2.itens.push({ k: "perk", t: "", x: 470 }, { k: "arma", t: "", x: 200 }, { k: "obj", t: "churrasqueira", x: 380, y: G0 }, { k: "expl", t: "gas", x: 420, y: G0 });
    return limpa({ qzmapa: 1, id: novoId(), nome: "MEU MAPA", semente: 1 + Math.random() * 99998 | 0, visual: "adega", inicio: 1, salas: [R1, S, R2] });
  }

  // ---------------------------------------------------------------- desenho das peças
  const FIG = new Map();
  let figInk = 0;
  /** Desenha a peça numa folha própria e corta no tamanho dela: { c, ox, oy, w, h } (ox/oy: do ponto pedido até o canto). */
  function recorta(chave, W, H, px, py, fn) {
    if (figInk !== (INK.ok ? 1 : 0)) { FIG.clear(); figInk = INK.ok ? 1 : 0; }
    let f = FIG.get(chave);
    if (f) return f;
    const [cv, x] = mkCanvas(W, H), foot = FOOT, monta = INK.monta;
    x.imageSmoothingEnabled = false;
    FOOT = null;
    INK.monta = { id: ID, rooms: [] };
    try { fn(x); } catch (e) { console.warn("mapa: peça", chave, e); } finally { FOOT = foot; INK.monta = monta; }
    const d = x.getImageData(0, 0, W, H).data;
    let a = W, b = 0, t = H, u = 0;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (d[(j * W + i) * 4 + 3] > 8) { if (i < a) a = i; if (i > b) b = i; if (j < t) t = j; if (j > u) u = j; }
    if (b < a) { a = px; b = px + 15; t = py - 15; u = py; }
    const w = b - a + 1, h = u - t + 1, [o, ox] = mkCanvas(w, h);
    ox.drawImage(cv, -a, -t);
    f = { c: o, ox: a - px, oy: t - py, w, h };
    if (FIG.size > 600) FIG.clear();
    FIG.set(chave, f);
    return f;
  }
  function figObj(it) {
    const D = O[it.t], W = (it.w || 260) + 160;
    return recorta("obj|" + it.t + "|" + (it.w || 0) + "|" + (it.h || 0) + "|" + (it.cor || "") + "|" + (it.txt || "") + "|" + it.s + "|" + (D.soChao ? 1 : 0) + "|" + DRAW_PERIOD, W, VH + 40, 80, D.parede ? 60 : D.soChao ? G0 : 300, (c) => D.fn(c, RNG(it.s * 97 + 13), 80, D.parede ? 60 : D.soChao ? G0 : 300, it));
  }
  // y do canto de cima da peça no cenário
  const topoObj = (it, f) => O[it.t].soChao ? G0 + f.oy : O[it.t].parede ? it.y : it.y + f.oy;
  function poeObj(c, it, X) {
    const f = figObj(it), x = Math.round(X + it.x - f.w / 2), y = Math.round(topoObj(it, f));
    if (it.vira) { c.save(); c.translate(x + f.w, y); c.scale(-1, 1); c.drawImage(f.c, 0, 0); c.restore(); } else c.drawImage(f.c, x, y);
    return [x, y, f.w, f.h];
  }
  function poePlat(c, it, X, R) {
    const x = Math.round(X + it.x - it.w / 2), y = it.y, w = it.w, pe = it._pe || G0;
    if (it.t === "caixote") {
      for (let yy = y; yy < pe; yy += 18) for (let xx = x; xx < x + w; xx += 24) { const q = Math.min(24, x + w - xx), h = Math.min(18, pe - yy); P.r(c, xx, yy, q, h, O_); P.r(c, xx + 1, yy + 1, q - 2, h - 2, "#7a5530"); P.r(c, xx + 1, yy + 1, q - 2, 1, "#a87a48"); for (let k = yy + 5; k < yy + h - 2; k += 5) P.r(c, xx + 1, k, q - 2, 1, "#5a3c20"); }
      return;
    }
    if (it.t === "andaime") {
      for (const q of [x + 3, x + w - 6]) { P.r(c, q, y, 3, pe - y, "#6a7078"); P.r(c, q, y, 1, pe - y, "#a8aeb6"); }
      for (let yy = y + 20; yy < pe - 8; yy += 30) P.line(c, x + 4, yy, x + w - 5, Math.min(pe - 2, yy + 24), "#4a4e56");
      P.r(c, x, y, w, 6, O_); P.r(c, x + 1, y + 1, w - 2, 3, "#8a9098"); P.r(c, x + 1, y, w - 2, 1, "#c0c6ce");
      return;
    }
    if (it.t === "madeira") {
      for (const q of [x + 4, x + w - 8]) { P.r(c, q, y, 4, pe - y, "#4a3020"); P.r(c, q, y, 1, pe - y, "#7a5230"); }
      P.r(c, x, y, w, 7, O_); P.r(c, x + 1, y + 1, w - 2, 4, "#8a5a32"); P.r(c, x + 1, y, w - 2, 1, "#b88450");
      return;
    }
    for (const q of [x + 4, x + w - 12]) { P.r(c, q, y + 9, 8, pe - y - 9, "#5a564e"); P.r(c, q + 1, y + 9, 6, pe - y - 9, "#7a756c"); }
    slab(c, R || RNG(it.x), x, x + w, y, 9);
  }
  function poeLuz(c, it, X, teto) {
    const x = Math.round(X + it.x);
    if (it.t === "lampada") { const foi = INK.monta; if (!foi) INK.monta = { id: ID }; try { hangingBulb(c, x, teto, Math.max(4, it.y - teto - 6)); } finally { INK.monta = foi; } }
    else if (it.t === "fluoro") tube(c, x - 15, it.y - 4, 30);
  }

  // ---------------------------------------------------------------- cômodo do zero
  function areaCima(s) {
    if (s.base) { const u = ZONES[s.base].up; return u ? [u.x0, u.x1] : null; }
    if (!s.andar) return null;
    return s.andar.lado === "esq" ? [0, s.andar.larg] : [s.w - s.andar.larg, s.w];
  }
  function escadaDe(s) {
    if (s.base) { const q = ZONES[s.base].stair; return q ? [Math.min(q.foot, q.top), Math.max(q.foot, q.top)] : null; }
    if (!s.andar) return null;
    return s.andar.lado === "esq" ? [s.andar.larg, s.andar.larg + ANDARLIVRE] : [s.w - s.andar.larg - ANDARLIVRE, s.w - s.andar.larg];
  }
  function desenhaSala(s, c, R, r) {
    const X = r.x0, w = r.w, p = s.parede;
    if (s.fora) {
      ground(c, R, X, X + w, s.chao.tipo);
      if (p.tipo === "muro") muro(c, R, X, WB - 64, w, 64, p.cor);
      else if (p.tipo === "tijolo") { P.bricks(c, R, X, 150, w, WB - 150, "#8a4430", "#4b2c24", 10, 5); P.grime(c, X, WB - 50, w, 50, "#120a08", 0.5); P.r(c, X, 147, w, 3, "#8a857c"); }
      else if (p.tipo === "grade") fence(c, X, X + w, WB, 120);
      else if (p.tipo === "casas") {
        const cores = ["#b07a6a", "#5f8a7c", "#c9a86a", "#8a6a9a", "#a8442a", "#6a8ab0"];
        for (let x = X; x < X + w - 40;) { const q = Math.min(R.i(84, 130), X + w - x), top = R.i(140, 200); houseBox(c, R, x, top, q, R.p(cores), { brick: R() < 0.25, wins: [[12, 16, 12], [q - 28, 16, 12, "dark"], [12, 52, 12, "dark"]], tank: R() < 0.4 ? 20 : 0, reb: R() < 0.4 }); x += q; }
      }
      return;
    }
    shell(c, R, X, X + w, { wall: p.cor, bricks: p.tipo === "tijolo" ? [p.cor, shade(p.cor, -0.5)] : null, dado: p.rodape ? [p.r1, p.r2, 32] : null, floor: s.chao.tipo, fcol: s.chao.cor, f2: s.chao.cor2, base: p.cor });
    if (r.up) {
      zoneSlab(c, R, r.up.x0, r.up.x1);
      P.r(c, r.up.x0, UP + 10, r.up.x1 - r.up.x0, 3, "rgba(0,0,0,.4)");
      if (r.stair) drawStair(c, R, r, "concrete");
    }
  }

  // ---------------------------------------------------------------- JSON -> mapa do jogo
  const larguraArma = (id) => { const G = GUNS[id] || GUNSPR[id]; return { sc: G.w > 28 ? 1 : 2, w: G.w, h: G.h }; };
  let soBase = 0; // o editor desenha a base uma vez e as peças soltas por cima
  function compila(j) {
    const N = j.salas.length, lv = LEVELS.find((q) => q.id === j.visual), chs = [], up = (s, x, u) => { const a = areaCima(s); return u && a && x >= a[0] && x <= a[1] ? 1 : 0; };
    j.salas.forEach((s, i) => {
      const B = s.base ? ZONES[s.base] : null, T = B ? Object.assign({}, B) : { w: s.w, out: s.fora ? 1 : 0, ground: s.fora ? s.chao.tipo : void 0 }, k = "mz" + i, I = (q) => s.itens.filter((o) => o.k === q);
      T.name = s.nome.toUpperCase();
      T.nomeBase = B ? B.name : "";
      T.mapaBase = B ? PRONTOS[s.base].mapa : "";
      T.bd = B ? roomBdKind({ id: T.mapaBase }, { T: { name: B.name } }) : s.fundo;
      if (!B) T.piso = s.fora ? PISO[s.chao.tipo] : s.chao.tipo === "checker" ? misto(s.chao.cor, s.chao.cor2) : s.chao.cor;
      if (!B && s.andar) {
        const L = s.andar.larg, e = s.andar.lado === "esq";
        T.up = e ? { x0: 0, x1: L } : { x0: s.w - L, x1: s.w };
        T.stair = e ? { foot: L + ANDARLIVRE, top: L, n: 14 } : { foot: s.w - L - ANDARLIVRE, top: s.w - L, n: 14 };
      }
      T.spawn = void 0;
      T.perks = []; T.gun = null; T.stall = null; T.box = null;
      T.wins = I("saida").map((o) => ({ x: o.x, look: o.t, up: up(s, o.x, o.up), h: o.h || (up(s, o.x, o.up) ? 58 : 66), sign: o.placa || void 0, kind: o.kind || void 0 }));
      T.open = I("teto").map((o) => ({ x: o.x, k: o.t, up: up(s, o.x, o.up) }));
      T.dyn = I("expl").map((o) => { const d = { k: o.t, x: o.x - (o.t === "bottles" ? o.n * 3.5 : o.t === "barrel" ? 15 : 10), y: o.y }; if (o.t === "bottles") { d.n = o.n; d.cols = o.cores && o.cores.length ? o.cores : ["#2e6b2f", "#7a4a12", "#c9a227"]; } if (o.cor) d.col = o.cor; return d; });
      T.front = I("frente").map((o) => ({ k: o.t, x: o.x }));
      T.lights = (B ? B.lights || [] : []).concat(I("luz").map((o) => ({ x: o.x, y: o.y, r: o.r, c: o.cor, i: 0.85, fl: o.t === "lampada" ? "bulb" : o.t === "fluoro" ? "fluoro" : void 0, neon: o.t === "brilho" ? 1 : void 0 })));
      T.plats = (B ? B.plats || [] : []).slice();
      T.links = (B ? B.links || [] : []).slice();
      const novas = [];
      for (const o of I("plat")) novas.push([o.x - o.w / 2, o.x + o.w / 2, o.y, o.t]);
      for (const o of I("obj")) {
        const D = O[o.t];
        if (D.topo) { const f = figObj(o); novas.push([o.x - f.w / 2 + 2, o.x + f.w / 2 - 2, o.y - D.topo, ""]); }
        if (D.brilho) T.lights.push({ x: o.x, y: o.y + 6, r: 50, c: o.cor, i: 0.7, neon: 1 });
        if (D.luz) T.lights.push({ x: o.x + (o.vira ? -1 : 1) * D.luz[0] / 2, y: Math.max(60, o.y + D.luz[1]), r: D.luz[2], c: D.luz[3], i: D.luz[4], fl: "bulb" });
      }
      for (const q of novas) T.plats.push([q[0], q[1], q[2]]);
      // por onde o zumbi sobe em cada plataforma: do chão ou de outra plataforma mais baixa que ele alcance
      for (const q of novas) {
        const baixo = [[0, T.w, G0]].concat(T.plats.filter((a) => a[2] > q[2] + 4), T.up ? [[T.up.x0, T.up.x1, UP]] : []).filter((a) => a[2] > q[2] + 4 && a[2] - q[2] <= 80);
        for (const a of baixo) for (const x of [q[0] + 10, q[1] - 10]) if (x > a[0] + 4 && x < a[1] - 4) T.links.push([Math.round(x), a[2], q[2]]);
      }
      T.draw = (c, R2, r, m) => {
        // a escada e o 2º andar do cômodo do zero ficam atrás das peças
        if (B) B.draw(c, R2, r, m); else desenhaSala(s, c, R2, r);
        if (soBase) return;
        const teto = (x, y) => y > UP && r.up && r.x0 + x >= r.up.x0 && r.x0 + x <= r.up.x1 ? UP + 10 : s.fora ? Math.max(40, y - 24) : (T.roofY != null ? T.roofY + 10 : CEIL + 12);
        for (const o of ordem(s.itens)) {
          if (o.k === "obj") {
            const b = poeObj(c, o, r.x0);
            const D = O[o.t];
            if (FOOT && !D.parede && !D.tras && !D.atras && !D.soChao && Math.abs(o.y - G0) < 6) FOOT.push([b[0], b[0] + b[2], o.t, b[3]]);
          } else if (o.k === "plat") poePlat(c, Object.assign({ _pe: peDaPlat(s, o) }, o), r.x0, R2);
          else if (o.k === "luz") poeLuz(c, o, r.x0, teto(o.x, o.y));
        }
      };
      ZONES[k] = T;
      chs.push(k);
    });
    let m;
    const fim = (id, l) => (LEVELS.find((q) => q.id === id) || lv).ends[l];
    try {
      m = genLevelZ({ id: ID, name: j.nome.toUpperCase(), sub: j.sub, seed: j.semente, dark: lv.dark, amb: lv.amb, mood: lv.mood, grade: lv.grade, skyDraw: lv.skyDraw, zones: chs, start: j.inicio, merchant: [], doors: j.portas.map((d) => ({ k: d.tipo, col: d.cor, sign: d.placa || void 0 })), ends: [fim(j.pontas[0], 0), fim(j.pontas[1], 1)], npcs: [] });
    } finally { for (const k of chs) delete ZONES[k]; }
    m.criador = j;
    m.scn = SCN_DE[j.visual] || "favela";
    m._portaOk = 1; // cada coisa fica onde o autor pôs; a conferência avisa o que está perto demais da porta
    m.perksFull = 1;
    j.portas.forEach((d, i) => { if (d.preco) m.doors[i].price = d.preco; });
    const R = RNG(j.semente * 7 + 3), usados = {}, S0 = j.inicio;
    m.buys = []; m.perks = []; m.stallSpots = []; m.lojaSalas = [];
    let caixa = null;
    j.salas.forEach((s, i) => { for (const o of s.itens) if (o.k === "perk" && o.t) usados[o.t] = 1; });
    const sobra = Object.keys(PERKS).filter((k) => !usados[k]);
    for (let i = sobra.length - 1; i > 0; i--) { const q = R.i(0, i); [sobra[i], sobra[q]] = [sobra[q], sobra[i]]; }
    j.salas.forEach((s, i) => {
      const r = m.rooms[i], X = r.x0, T = r.T;
      r.t = s.base || PASSO[s.chao.tipo] || "mz";
      s.itens.forEach((o, item) => {
        const u = up(s, o.x, o.up), y = u ? UP : G0;
        if (o.k === "perk") { const id = o.t || sobra.shift(); if (id) m.perks.push({ id, x: X + o.x - 14, y, room: i, item }); }
        else if (o.k === "arma") {
          const id = o.t || (i === S0 ? "shotgun" : R.p(WALL_GUNS[Math.min(4, Math.max(0, r.dist - 1))])), G = larguraArma(id), bh = G.h * G.sc + 30, lo = (T.roofY != null && !u ? T.roofY : CEIL) + 24;
          m.buys.push({ w: id, x: X + o.x, y, cx: X + o.x - Math.round(G.w * G.sc / 2), cy: o.cy || Math.max(u ? CEIL + 24 : lo, (u ? UP - 8 : 266) - bh + 7), price: o.preco || precoArma(id), room: i, item });
        } else if (o.k === "loja") { r.stall = X + o.x - 42; m.stallSpots.push({ room: i, x: r.stall }); if (m.lojaSalas.indexOf(i) < 0) m.lojaSalas.push(i); }
        else if (o.k === "geladeira" && !caixa) caixa = { x: X + o.x - BOX_W / 2, y: G0, room: i };
      });
    });
    if (caixa) { m.box = { x: caixa.x, y: G0 }; m.boxFixo = 1; m.boxSala = caixa.room; }
    else m.box = { x: m.rooms[S0].fx(0.2), y: G0 };
    return m;
  }
  // atrás -> frente: prédio, parede, plataforma, móvel
  const peso = (o) => o.k === "obj" ? O[o.t].tras ? 0 : O[o.t].atras ? 1 : O[o.t].parede ? 2 : O[o.t].soChao ? 3 : 6 : o.k === "luz" ? 4 : o.k === "plat" ? 5 : 7;
  const ordem = (L) => L.map((o, i) => [peso(o), i, o]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((q) => q[2]);
  // onde se pisa em x: [altura, ...] de cima para baixo
  function pisos(s, x, menos) {
    const out = [G0], a = areaCima(s), T = s.base && ZONES[s.base];
    if (a && x >= a[0] && x <= a[1]) out.push(UP);
    for (const p of T && T.plats || []) if (x >= p[0] && x <= p[1]) out.push(p[2]);
    for (const o of s.itens) {
      if (o === menos) continue;
      if (o.k === "plat" && Math.abs(x - o.x) <= o.w / 2) out.push(o.y);
      if (o.k === "obj" && O[o.t].topo && Math.abs(x - o.x) <= figObj(o).w / 2) out.push(o.y - O[o.t].topo);
    }
    return out.sort((p, q) => p - q);
  }
  const peDaPlat = (s, o) => { const L = pisos(s, o.x, o).filter((y) => y > o.y + 4 && (y === G0 || y === UP)); return L.length ? L[0] : G0; };

  // ---------------------------------------------------------------- conferência
  /** Confere se dá para jogar. Devolve [{ nivel: "erro"|"aviso", sala, item, msg }]. Erro impede publicar, aviso só alerta. */
  function confere(j) {
    const out = [], E = (sala, item, msg) => out.push({ nivel: "erro", sala, item, msg }), A = (sala, item, msg) => out.push({ nivel: "aviso", sala, item, msg });
    let m;
    try { m = compila(j); } catch (e) { E(-1, -1, "O mapa não monta: " + e.message); return out; }
    if (j.salas.length < 2) E(-1, -1, "Ponha pelo menos 2 cômodos.");
    const s0 = j.salas[j.inicio], ent = s0.itens.filter((o) => o.k === "saida" || o.k === "teto").length + (j.inicio === 0 || j.inicio === j.salas.length - 1 ? 1 : 0);
    if (!ent) E(j.inicio, -1, "O cômodo do começo precisa de uma saída de zumbi, senão a onda não anda.");
    else if (ent < 2) A(j.inicio, -1, "O começo só tem uma saída de zumbi. Com duas a horda vem dos dois lados.");
    const total = (k) => j.salas.reduce((n, s) => n + s.itens.filter((o) => o.k === k).length, 0);
    if (!total("perk")) A(-1, -1, "O mapa não tem máquina de perk.");
    if (!total("arma")) A(-1, -1, "O mapa não tem arma de parede.");
    if (total("perk") > Object.keys(PERKS).length) A(-1, -1, "Tem mais máquina do que perk (são " + Object.keys(PERKS).length + "). As que sobram não aparecem.");
    if (total("geladeira") > 1) A(-1, -1, "Só a primeira geladeira vale.");
    if (!total("loja")) A(-1, -1, "Sem lugar marcado para a loja: o jogo escolhe um.");
    const vistos = {};
    j.salas.forEach((s, i) => {
      const r = m.rooms[i], esc = escadaDe(s), cima = areaCima(s), nome = s.nome;
      if (!s.itens.some((o) => o.k === "saida" || o.k === "teto") && i !== j.inicio && i > 0 && i < j.salas.length - 1) A(i, -1, nome + ": nenhuma saída de zumbi aqui, fica um cômodo parado.");
      if (s.itens.length > 45) A(i, -1, nome + ": muita coisa num cômodo só pode pesar no celular.");
      if (!s.base && !s.fora && !s.itens.some((o) => o.k === "luz")) A(i, -1, nome + ": sem luz. De noite vai ficar um breu.");
      // o que o jogador usa ou o zumbi atravessa não pode ficar um em cima do outro
      const caixas = [];
      s.itens.forEach((o, n) => {
        const u = o.up && cima && o.x >= cima[0] && o.x <= cima[1] ? 1 : 0;
        let mw = 0, nm = "";
        if (o.k === "perk") { mw = 24; nm = "a máquina de perk"; if (o.t) { if (vistos[o.t]) A(i, n, nome + ": " + PERKS[o.t].name + " aparece mais de uma vez no mapa."); vistos[o.t] = 1; } }
        else if (o.k === "arma") { const G = larguraArma(o.t || "shotgun"); mw = G.w * G.sc / 2 + 8; nm = "a arma de parede"; }
        else if (o.k === "saida") { mw = 18; nm = "a saída de zumbi"; }
        else if (o.k === "geladeira") { mw = BOX_W / 2; nm = "a geladeira"; }
        else if (o.k === "loja") { mw = 44; nm = "a loja"; }
        if (o.up && !u && (o.k === "perk" || o.k === "arma" || o.k === "saida")) A(i, n, nome + ": " + nm + " estava no 2º andar, mas ali não tem piso. Ficou no térreo.");
        else if (o.k === "obj" && !O[o.t].parede && !O[o.t].tras && !O[o.t].atras && !O[o.t].soChao && (o.y === G0 || o.y === UP)) { caixas.push({ a: o.x - figObj(o).w / 2 + 3, b: o.x + figObj(o).w / 2 - 3, u: o.y === UP ? 1 : 0, nm: "a peça " + O[o.t].nome, n, obj: 1 }); return; }
        if (!mw) return;
        if (o.x - mw < 0 || o.x + mw > s.w) (o.k === "saida" ? E : A)(i, n, nome + ": " + nm + " está colada na parede do cômodo.");
        if (!u && esc && o.x + mw > esc[0] && o.x - mw < esc[1]) A(i, n, nome + ": " + nm + " está atrás da escada.");
        if (o.k !== "saida" && !u) for (const d of m.doors) if (Math.abs(d.x - r.x0 - o.x) < mw + 22) A(i, n, nome + ": " + nm + " está perto demais da porta.");
        caixas.push({ a: o.x - mw, b: o.x + mw, u, nm, n });
      });
      for (let a = 0; a < caixas.length; a++) for (let b = a + 1; b < caixas.length; b++) { const p = caixas[a], q = caixas[b]; if (!(p.obj && q.obj) && p.u === q.u && p.a < q.b - 2 && p.b > q.a + 2) A(i, q.n, nome + ": " + q.nm + " está em cima d" + p.nm.slice(0, 1) + p.nm.slice(1) + "."); }
      // plataforma alcançável no pulo
      s.itens.forEach((o, n) => {
        if (o.k !== "plat") return;
        const degraus = [G0].concat(m.plats.filter((p) => !p.st && p.y > o.y + 4 && p.x2 > r.x0 + o.x - o.w / 2 - 50 && p.x1 < r.x0 + o.x + o.w / 2 + 50).map((p) => p.y));
        if (!degraus.some((y) => y > o.y && y - o.y <= PULO)) A(i, n, nome + ": ninguém alcança essa plataforma. Baixe ou ponha um degrau até " + PULO + " px abaixo.");
      });
    });
    if (!m.boxFixo && !m.rooms.some((r) => freeFloorSlots(m, r.i).length)) E(-1, -1, "Não sobrou chão livre para a geladeira. Tire móveis ou marque o lugar dela.");
    if (!m.rooms.some((r) => stallSlots(m, r.i, 0, 0).length)) E(-1, -1, "Não sobrou chão livre para a loja. Tire móveis de algum cômodo.");
    if (JSON.stringify(j).length > 90000) E(-1, -1, "O arquivo ficou grande demais. Tire alguns enfeites.");
    return out;
  }

  // ---------------------------------------------------------------- entra e sai do jogo
  function instala(j) {
    ST.prev = JSON.stringify(j);
    const m = compila(j);
    let i = MAPS.findIndex((q) => q.id === ID);
    if (i < 0) { i = MAPS.length; MAPS.push(m); } else MAPS[i] = m;
    LAYERS[i] = null;
    PROF.ON[ID] = 1;
    NAVK = ""; NAVE = null; PLK = null; // caminhos do zumbi e pisos são guardados por número de mapa
    return i;
  }
  const ST = { on: 0, modo: "", bak: null, volta: null, onda: 0, prev: "" };
  // a partida do criador não vale nada na conta: nem moeda, nem XP, nem recorde, nem missão
  function entra(modo) {
    MAPA_ON = 1; // desde aqui nada é gravado (SAVE.save, SAVE.push e NET.startRun olham isto)
    if (!ST.on) { ST.bak = JSON.stringify(SAVE.d); ST.mi = S.mi; try { ST.bots = COOP.want(); COOP.setWant(0); } catch (e) {} }
    ST.on = 1; ST.modo = modo;
  }
  function sai() {
    if (!ST.on) return;
    ST.on = 0;
    try { COOP.setWant(ST.bots || 0); } catch (e) {}
    MAPA_ON = 0;
    const d = SAVE.d, b = JSON.parse(ST.bak || "{}");
    for (const k of Object.keys(d)) delete d[k];
    Object.assign(d, b);
    ST.bak = null;
    painel(0);
    fimTela(0);
    S.mi = MAPS[ST.mi] && MAPS[ST.mi].id !== ID ? ST.mi : 0;
    try { LOOK.apply(); } catch (e) {}
    try { TITLE.refresh(); } catch (e) {}
  }
  /** Abre a partida de teste do mapa. opt: { sala, volta } (sala: começa nela com as portas do caminho abertas). */
  function testa(j, opt = {}) {
    entra("teste");
    ST.volta = opt.volta || null; ST.j = j; ST.opt = opt;
    fimTela(0);
    const mi = instala(j);
    S.mi = mi;
    S.period = j.periodo;
    S.matchSeed = (Math.random() * 2147483646 | 0) + 1;
    startGame();
    try { TUT.on = 0; } catch (e) {}
    const m = MAPS[mi];
    if (opt.sala != null && opt.sala !== j.inicio) {
      const a = Math.min(opt.sala, j.inicio), b = Math.max(opt.sala, j.inicio);
      for (let i = a; i < b; i++) S.opened["d" + i] = 1;
      const r = m.rooms[opt.sala], p = S.player;
      p.x = r.fx(0.5); p.y = p.gy = G0;
      S.cam.x = clamp(p.x - VW / 2, 0, Math.max(0, m.w - VW));
    }
    painel(1);
  }
  /** Partida online num mapa do criador (o anfitrião manda o JSON). Devolve o número do mapa ou -1. */
  function online(j) {
    try { const l = limpa(j); if (confere(l).some((q) => q.nivel === "erro")) return -1; entra("online"); ST.volta = null; return instala(l); } catch (e) { console.warn("mapa online", e); return -1; }
  }
  /** Prévia na sala online (sem entrar no modo de teste). */
  function previa(j) {
    const k = JSON.stringify(j);
    let i = MAPS.findIndex((q) => q.id === ID);
    if (ST.prev !== k || i < 0) i = instala(j);
    return i;
  }

  /** Quadro do jogo de verdade (luz, fundo, névoa) no mapa mi com a câmera em camX. Usado na visão do jogo do editor e no validador. */
  function quadro(mi, camX, per) {
    const m = MAPS[mi], K = ["mi", "zs", "player", "bars", "opened", "box", "pows", "dyn", "parts", "projs", "tracers", "stall", "period", "mode"], bak = {}, cam = S.cam.x;
    for (const k of K) bak[k] = S[k];
    S.period = per || "noite";
    buildMap(mi);
    const [c, x] = mkCanvas(VW, VH), save = [low, g];
    Object.assign(S, { mi, zs: [], player: null, bars: m.barricades.map((b) => Object.assign({}, b, { planks: 6, max: 6 })), opened: {}, box: { state: "static", t: 0 }, pows: [], parts: [], projs: [], tracers: [], stall: null });
    S.dyn = m.dynp.map((d) => Object.assign({}, d, { hp: 1, broken: Array(d.n || 0).fill(0), tip: 0 }));
    const l = m.criador && m.lojaSalas.length ? m.lojaSalas[0] : -1;
    if (l >= 0) S.stall = { room: l, x: m.rooms[l].stall, open: 1, target: 1, pw: 0 };
    S.cam.x = camX;
    low = c;
    g = x;
    try { render(); } catch (e) { console.warn("mapa quadro", e); } finally { low = save[0]; g = save[1]; Object.assign(S, bak); S.cam.x = cam; }
    return c;
  }
  // ---------- painel do teste e tela de fim ----------
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  function painel(on) {
    let p = $("mzTeste");
    if (!on) { if (p) p.remove(); document.body.classList.remove("mzTestando"); return; }
    if (p) p.remove();
    p = el("div"); p.id = "mzTeste";
    document.body.classList.add("mzTestando");
    const b = (t, tip, fn) => { const q = el("button", "", t); q.type = "button"; q.title = tip; q.onclick = (e) => { e.stopPropagation(); fn(q); q.blur(); }; p.append(q); return q; };
    b("◀ EDITOR", "Parar o teste e voltar para o editor", () => toMenu());
    const mais = b("AJUDAS", "Atalhos para testar mais rápido", () => p.classList.toggle("aberto"));
    mais.className = "mzAj";
    b("+R$ 5000", "Dinheiro para testar compras", () => { if (S.player) S.player.cash = Math.min(cashMax(), S.player.cash + 5000); }).className = "ex";
    b("ABRIR TUDO", "Abre todas as portas", () => { for (const d of M().doors) S.opened[d.id] = 1; }).className = "ex";
    const im = b("IMORTAL", "Liga e desliga o dano no jogador", () => { ST.imortal = !ST.imortal; im.classList.toggle("on", !!ST.imortal); });
    im.className = "ex" + (ST.imortal ? " on" : "");
    b("PRÓXIMA ONDA", "Pula o preparo ou limpa a onda", () => { if (S.buyPhase.active) skipPause(); else { S.toSpawn = 0; for (const z of S.zs) if (z.state !== "dead" && !z.boss) killZ(z, false, "nuke"); } }).className = "ex";
    // o toque no painel não pode virar tiro
    for (const ev of ["pointerdown", "mousedown", "touchstart"]) p.addEventListener(ev, (e) => e.stopPropagation());
    document.body.append(p);
  }
  function fimTela(on, win) {
    let f = $("mzFim");
    if (f) f.remove();
    if (!on) return;
    f = el("div"); f.id = "mzFim";
    const c = el("div", "mzFimC");
    c.append(el("h2", "", win ? "MAPA VENCIDO" : "FIM DO TESTE"), el("p", "mzFimN", M().name), el("p", "mzFimS", "Onda " + S.round + " · " + S.stats.kills + " abates"), el("p", "mzFimO", "Mapa do criador não dá moeda, XP nem recorde."));
    const l = el("div", "mzFimB"), b = (t, fn, k) => { const q = el("button", k || "", t); q.type = "button"; q.onclick = fn; l.append(q); };
    if (ST.modo === "online") b("VOLTAR PRA SALA", () => { fimTela(0); ONL.backToLobby(); }, "go");
    else { b("JOGAR DE NOVO", () => { const o = ST.opt; testa(ST.j, o); }, "go"); b(ST.volta ? "VOLTAR PRO EDITOR" : "MENU", () => { fimTela(0); toMenu(); }); }
    c.append(l); f.append(c); document.body.append(f);
  }
  const overDoJogo = UI.over;
  UI.over = function (win) {
    if (!ST.on) return overDoJogo.apply(this, arguments);
    if (S.mode !== "play") return;
    S.mode = "over";
    try { ONL.over(win); } catch (e) {}
    try { UI.bossHide(true); } catch (e) {}
    $("hud").classList.add("hidden");
    $("touch").classList.add("hidden");
    painel(0);
    fimTela(1, win);
  };
  const dano = hurtPlayer;
  hurtPlayer = function () { if (ST.on && ST.modo === "teste" && ST.imortal) return; return dano.apply(this, arguments); };
  // chamado no fim do toMenu do jogo
  function saiu() {
    if (!ST.on) return;
    const v = ST.modo === "teste" ? ST.volta : null;
    sai();
    if (v) v();
  }

  // ---------------------------------------------------------------- mapas guardados neste aparelho
  const CHAVE = "qz_mapas";
  const GUARDA = {
    le() {
      let t = null;
      try { t = localStorage.getItem(CHAVE); const o = JSON.parse(t || "{}"); if (o && o.m && typeof o.m === "object") return o; if (!t) return { cur: "", m: {} }; } catch (e) {}
      // gravação estragada: guarda uma cópia antes que o próximo mapa salvo passe por cima
      try { if (t && !localStorage.getItem(CHAVE + "_ruim")) localStorage.setItem(CHAVE + "_ruim", t); } catch (e) {}
      return { cur: "", m: {} };
    },
    lista() { const o = this.le(); return Object.values(o.m).map((j) => { try { return Object.assign(limpa(j), { t: j.t || 0 }); } catch (e) { return null; } }).filter(Boolean).sort((a, b) => b.t - a.t); },
    grava(j) { const o = this.le(); o.m[j.id] = Object.assign({}, j, { t: Date.now() }); o.cur = j.id; try { localStorage.setItem(CHAVE, JSON.stringify(o)); return true; } catch (e) { return false; } },
    apaga(id) { const o = this.le(); delete o.m[id]; if (o.cur === id) o.cur = ""; try { localStorage.setItem(CHAVE, JSON.stringify(o)); } catch (e) {} }
  };
  /** Botões "MEUS MAPAS" da sala online (só quem é anfitrião e tem mapa guardado). */
  function chips(caixa, atual, escolhe) {
    const L = ACESSO.pode() ? GUARDA.lista() : [];
    if (!L.length) return;
    caixa.append(el("small", "mzChipT", "MEUS MAPAS"));
    for (const j of L.slice(0, 12)) {
      const ruim = confere(j).some((q) => q.nivel === "erro"), b = el("button", "lbChip mzChip" + (atual && atual.id === j.id ? " sel" : "") + (ruim ? " lock" : ""), j.nome.toUpperCase());
      b.disabled = ruim;
      b.title = ruim ? "Esse mapa tem erro. Conserte no criador." : "Mapa feito no criador. Não dá moeda nem XP.";
      b.onclick = () => { delete j.t; escolhe(j); };
      caixa.append(b);
    }
  }

  return { ID, LIM, PULO, VIS, FUNDOS, CHAO_D, CHAO_F, PAREDE_D, PAREDE_F, PORTAS, SAIDAS, FRENTES, EXPL, PLATS, CATS, O, PRONTOS, GUARDA, ACESSO, ST,
    limpa, limpaItem, limpaSala, daCampanha, comeco, salaNova, itensDe, compila, confere, instala, quadro, testa, online, previa, saiu, chips, armas, precoArma, larguraArma, novoId, idSala,
    areaCima, escadaDe, pisos, peDaPlat, figObj, topoObj, poeObj, poePlat, poeLuz, recorta, ordem, el, set soBase(v) { soBase = v; } };
})();
