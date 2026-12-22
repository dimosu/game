/* ==== MAPA v29.54: criador de mapas (núcleo) ====
   Um mapa do criador é um JSON pequeno (formato abaixo). Este módulo limpa o JSON (nada que vem de arquivo ou da rede é
   usado sem passar por MAPA.limpa), transforma em mapa do jogo pelo mesmo genLevelZ dos mapas da campanha, confere se dá
   para jogar (MAPA.confere) e abre a partida de teste. A tela do editor fica em editor.js.
   Formato: { qzmapa:2, id, nome, sub, semente, visual, periodo, pontas:[esq,dir], inicio, portas:[{tipo,cor,placa,preco}],
     salas:[{ base:"adega"|"", nome, w, fora, parede:{tipo,cor,rodape,r1,r2}, chao:{tipo,cor,cor2}, fundo, itens:[{k,x,...}] }] }
   x de todo item é o CENTRO dele, medido da parede esquerda do cômodo. y é o pé (chão) ou o topo (coisa de parede).
   Piso de andar é item "piso" (y = onde se pisa) e escada é item "escada" (y = topo; o pé cai no piso que houver embaixo). */
const MAPA = window.MAPA = (() => {
  const VERSAO = 2, ID = "criador";
  // folga grande de propósito (pedido do dono: sem trava). O total existe porque o cenário vira uma imagem só e o navegador não passa disso.
  const LIM = { salas: 60, itens: 500, wMin: 160, wMax: 12000, total: 30000, pesado: 14000, json: 900000 };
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
  // qualquer chão vale dentro e fora. [id, nome, cor, segunda cor, som do passo (nome de um cômodo que já tem aquele passo)]
  const CHAOS = [["concrete", "Concreto", "#8a857c", "#5a564e", "estoque"], ["porcelanato", "Porcelanato", "#d6d2c8", "#a8a49a", "adega"], ["tile", "Azulejo", "#c9c4b8", "#8a867c", "adega"], ["checker", "Xadrez", "#d8d2c4", "#3a3a40", "adega"],
    ["hidraulico", "Ladrilho hidráulico", "#d9cfb4", "#2f6a7a", "adega"], ["ceramica", "Cerâmica", "#a8553a", "#6a3222", "adega"], ["wood", "Tábua corrida", "#8a5a34", "#4a2e1a", "lounge"], ["taco", "Taco", "#9a6236", "#6e4224", "lounge"], ["carpete", "Carpete", "#6a2436", "#4a1826", "lounge"], ["metal", "Chapa de metal", "#6e757e", "#444a52", "lava"],
    ["wave", "Calçadão", "#d9d4c7", "#2f2e32", "avenida"], ["asphalt", "Asfalto", "#45454c", "#34343a", "avenida"], ["rua", "Rua com faixa", "#45454c", "#c9a83a", "avenida"], ["lp_cobble", "Paralelepípedo", "#77706c", "#3c3836", "avenida"], ["cr_pedra", "Pedra", "#8a8476", "#4c483e", "avenida"],
    ["dirt", "Terra", "#7a5636", "#5a3e28", "quintal"], ["cr_trilha", "Trilha", "#6a5238", "#3f5a2e", "cr_trilha"], ["grama", "Grama", "#4a7a3a", "#33592a", "quintal"], ["cp_sand", "Areia", "#d2b982", "#b89a62", "cp_praia"], ["court", "Quadra", "#3f7a58", "#e8ece8", "quadra"]];
  const chaoDe = (t) => CHAOS.find((q) => q[0] === t) || CHAOS[0];
  const PAREDE_D = [["reboco", "Reboco"], ["tijolo", "Tijolo"], ["azulejo", "Azulejo inteiro"], ["madeira", "Madeira"], ["cimento", "Cimento"], ["listras", "Papel de parede"]];
  const PAREDE_F = [["nada", "Céu aberto"], ["muro", "Muro"], ["tijolo", "Parede de tijolo"], ["grade", "Alambrado"], ["casas", "Casinhas"]];
  const PORTAS = [["shutter", "Porta de aço"], ["door", "Porta de madeira"], ["gate", "Portão de grade"]];
  const SAIDAS = [["hole", "Buraco na parede"], ["door", "Porta arrombada"], ["window", "Janela quebrada"], ["shutter", "Porta de aço rasgada"], ["gap", "Vão"]];
  const FRENTES = [["bush", "Moita"], ["grassTall", "Mato alto"], ["rail", "Grade"], ["hydrant", "Hidrante"], ["cone", "Cone"], ["crates", "Engradados"], ["chair", "Cadeira"], ["bike", "Bicicleta"], ["pole", "Poste"], ["speaker", "Caixa de som"], ["tires", "Pneus"], ["barrier", "Barreira"], ["wires", "Fios"], ["plant", "Planta"]];
  const EXPL = [["gas", "Galão"], ["barrel", "Barril"], ["trash", "Lixeira"], ["bottles", "Garrafas"], ["screen", "Tela"]];
  const MATS = [["laje", "Concreto"], ["madeira", "Madeira"], ["metal", "Metal"], ["vidro", "Vidro"]];
  const GRADES = [["", "Sem corrimão"], ["ferro", "Ferro"], ["madeira", "Madeira"]];
  const FIOS = [["", "Preso na parede"], ["fio", "Fio"], ["corrente", "Corrente"], ["corda", "Corda"], ["cano", "Cano"]];
  const PLATS = [["laje", "Laje"], ["andaime", "Andaime"], ["caixote", "Caixotes"], ["madeira", "Tábua"]];
  const chaves = (L) => L.map((q) => q[0]);
  const armas = () => Object.keys(WEAP).filter((k) => (WALL_PRICE[k] || WEAP[k].price > 0) && GUNSPR[k] && GUNS[k] && !/^(deus|pistol)$/.test(k));
  const precoArma = (k) => WALL_PRICE[k] || WEAP[k] && WEAP[k].price || 1000;

  // ---------------------------------------------------------------- cômodos prontos (os dos 7 mapas)
  const PRONTOS = {};
  LEVELS.forEach((L) => (L.zones || []).forEach((z) => { if (ZONES[z] && !PRONTOS[z]) PRONTOS[z] = { z, mapa: L.id, mapaNome: L.name, nome: ZONES[z].name, w: ZONES[z].w, fora: ZONES[z].out ? 1 : 0 }; }));
  // o que o cômodo pronto já traz (perk, arma, saída...) vira item solto: dá para mexer, apagar e somar
  function itensDe(z) {
    const T = ZONES[z], o = [];
    for (const w of T.wins || []) o.push({ k: "saida", t: w.look || "hole", x: w.x, y: w.up ? UP : G0, h: w.h || 0, placa: w.sign || "", kind: w.kind || "" });
    for (const q of T.open || []) o.push({ k: "teto", t: q.k === "roof" ? "roof" : "alley", x: q.x, y: q.up ? UP : G0 });
    for (const p of T.perks || []) o.push({ k: "perk", t: "", x: p.x + 14, y: p.up ? UP : G0 });
    if (T.gun) o.push({ k: "arma", t: "", x: T.gun.x, y: T.gun.up ? UP : G0, cy: T.gun.cy || 0 });
    if (T.stall != null) o.push({ k: "loja", x: T.stall + 42 });
    for (const d of T.dyn || []) o.push({ k: "expl", t: d.k, x: d.x + (d.k === "bottles" ? (d.n || 3) * 3.5 : d.k === "barrel" ? 15 : 10), y: d.y == null ? G0 : d.y, n: d.n || 0, cor: d.col || "", cores: d.cols || null });
    for (const f of T.front || []) if (FRONT[f.k] && FRENTES.some((q) => q[0] === f.k)) o.push({ k: "frente", t: f.k, x: f.x });
    return o;
  }

  // ---------------------------------------------------------------- móveis e enfeites
  // fn(c, R, x, y, it): chão = y é o pé; parede = y é o topo. alt/larg são só para itens que esticam.
  const O = {};
  const def = (cat, id, nome, fn, o) => { O[id] = Object.assign({ id, cat, nome, fn }, o); };
  // --- coisas de ponta a ponta (LED, varal, fiação): x é o meio, y a ponta esquerda, dy o quanto a direita desce, bar a barriga
  const altura = (it, t) => (it.dy || 0) * t + Math.sin(Math.PI * t) * (it.bar || 0);
  /** Pixels da linha: [[x, y]...] a partir da ponta esquerda, sem buraco nem quando ela é quase em pé. */
  function curva(it) {
    const n = Math.max(1, Math.ceil(Math.hypot(it.w, Math.abs(it.dy || 0) + (it.bar || 0) * 3.2))), o = [];
    let a = null;
    for (let i = 0; i <= n; i++) { const t = i / n, x = Math.round(it.w * t), y = Math.round(altura(it, t)); if (!a || a[0] !== x || a[1] !== y) o.push(a = [x, y]); }
    return o;
  }
  const risca = (c, x, y, it, cor, dy = 0) => { for (const [a, b] of curva(it)) P.r(c, x + a, y + b + dy, 1, 1, cor); };
  /** Desenha reto numa folha e entorta coluna por coluna, para bandeirinha e roupa seguirem a linha. */
  function torta(c, x, y, it, alt, fn) {
    const [f, g] = mkCanvas(it.w + 24, alt + 12);
    fn(g, 12, 8);
    for (let i = 0; i < f.width; i++) c.drawImage(f, i, 0, 1, f.height, x - 12 + i, Math.round(y - 8 + altura(it, clamp((i - 12) / it.w, 0, 1))), 1, f.height);
  }
  const ink = (id) => (c, R, x, y, it) => { const q = INK.R[id]; if (q && INK.ok) INK.desenha(c, id, x + q[4], y); };
  // --- bar e baile
  def("bar", "balcao", "Balcão", (c, R, x, y, it) => {
    P.r(c, x, y - 38, it.w, 38, O_); P.r(c, x + 1, y - 37, it.w - 2, 4, "#6b4426"); P.r(c, x + 1, y - 37, it.w - 2, 1, "#9a6a3a");
    P.tiles(c, R, x + 2, y - 32, it.w - 4, 31, "#f1efe6", it.cor, 6);
  }, { w: 140, wm: [60, 2000], cor: "#c0392b", topo: 38 });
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
  def("bar", "garrafas-prat", "Prateleira de garrafas", (c, R, x, y, it) => shelfBottles(c, R, x, y, it.w, 3), { pilha: 1, parede: 1, w: 90, wm: [40, 1200], sorte: 1 });
  def("bar", "neon", "Letreiro neon", (c, R, x, y, it) => neonSign(c, x, y, it.txt, it.cor, shade(it.cor, -0.6)), { parede: 1, txt: "ABERTO 24H", cor: "#ff3d8b", brilho: 1 });
  def("bar", "lousa", "Lousa de preços", (c, R, x, y, it) => chalkMenu(c, x, y, 66, 32, [it.txt]), { parede: 1, txt: "CERVA 8" });
  def("bar", "led", "Fita de LED", (c, R, x, y, it) => {
    const L = curva(it), q = Math.max(1, L.length >> 3), liso = !it.cor2 || it.cor2 === it.cor;
    L.forEach(([a, b], i) => { const k = liso || (i >> 3) % 2 === 0 ? it.cor : it.cor2; P.r(c, x + a, y + b, 1, 2, k); if (i % 4 < 2) P.r(c, x + a, y + b, 1, 1, shade(k, 0.55)); });
    c.globalAlpha = 0.2; L.forEach(([a, b], i) => P.r(c, x + a, y + b - 1, 1, 4, liso || (i >> 3) % 2 === 0 ? it.cor : it.cor2)); c.globalAlpha = 1;
  }, { linha: 1, parede: 1, w: 160, wm: [2, 12000], cor: "#3ee6ff", cor2: 1, brilho: 1 });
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
  def("casa", "tapete", "Tapete", (c, R, x, y, it) => rug(c, x, x + it.w, it.cor), { w: 80, wm: [40, 2000], cor: "#8a2a3a", soChao: 1 });
  def("casa", "janela", "Janela", (c, R, x, y) => windowGrid(c, R, x + 4, y, 40, 40, "#14204a", true), { parede: 1 });
  def("casa", "quadro", "Quadro", (c, R, x, y, it) => frame(c, x, y, 24, 18, it.cor), { parede: 1, cor: "#5a8ad0" });
  def("casa", "relogio", "Relógio", (c, R, x, y) => clock(c, x + 8, y + 8), { parede: 1 });
  def("casa", "armario", "Armário de parede", (c, R, x, y) => wallCab(c, x, y, 60), { pilha: 1, parede: 1 });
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
  def("trampo", "mercadoria", "Prateleira de mercado", (c, R, x, y) => shelfGoods(c, R, x + 2, y + 2, 80, 3), { pilha: 1, parede: 1, sorte: 1 });
  def("trampo", "ferramentas", "Painel de ferramentas", (c, R, x, y) => pegboard(c, R, x, y, 90, 40), { parede: 1, sorte: 1 });
  def("trampo", "ar", "Ar-condicionado", (c, R, x, y) => acUnit(c, x, y), { pilha: 1, parede: 1 });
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
  def("predio", "muro", "Muro", (c, R, x, y, it) => muro(c, R, x, y - it.h, it.w, it.h, it.cor), { atras: 1, w: 160, wm: [40, 12000], h: 58, hm: [30, 160], cor: "#b8b0a0", tras: 1 });
  def("predio", "parede-tijolo", "Parede de tijolo", (c, R, x, y, it) => { P.bricks(c, R, x, y - it.h, it.w, it.h, "#8a4430", "#4b2c24", 10, 5); P.r(c, x - 1, y - it.h - 3, it.w + 2, 3, "#8a857c"); }, { atras: 1, w: 160, wm: [40, 12000], h: 120, hm: [40, 220], tras: 1 });
  def("predio", "alambrado", "Alambrado", (c, R, x, y, it) => chain(c, x, y - it.h, it.w, it.h), { atras: 1, w: 200, wm: [60, 12000], h: 90, hm: [40, 180], tras: 1 });
  def("predio", "cerca", "Cerca de madeira", (c, R, x, y, it) => woodFence(c, R, x, x + it.w, y, it.h), { atras: 1, w: 160, wm: [60, 12000], h: 50, hm: [30, 90], tras: 1 });
  def("predio", "porta-loja", "Porta de loja fechada", (c, R, x, y, it) => rollDoor(c, R, x, y - it.h, it.w, it.h), { atras: 1, w: 70, wm: [40, 140], h: 76, hm: [50, 110], tras: 1 });
  def("predio", "porta-casa", "Porta de casa", (c, R, x, y, it) => backDoor(c, x, y, it.cor), { atras: 1, cor: "#7a4a2a", tras: 1 });
  def("predio", "toldo", "Toldo", (c, R, x, y, it) => awning(c, x, y, it.w, [it.cor, "#f2efe6"]), { parede: 1, w: 80, wm: [40, 1200], cor: "#c0262a" });
  // --- parede
  def("parede", "cartaz", "Cartaz", (c, R, x, y, it) => poster2(c, R, x, y, 30, 42, it.txt, [it.cor, shade(it.cor, -0.6), "#fff", shade(it.cor, 0.3)]), { parede: 1, txt: "MC", cor: "#ff3d8b" });
  def("parede", "grafite", "Grafite", (c, R, x, y) => graffitiBlob(c, R, x + 4, y + 2, 110, 40, ["#2f8a3a", "#7dff6a", "#fff", "#0e2a12"], null), { parede: 1, sorte: 1 });
  def("parede", "pixo", "Pixo", (c, R, x, y) => pixo(c, R, x, y, 80), { parede: 1, sorte: 1 });
  def("parede", "letreiro", "Letreiro pintado", (c, R, x, y, it) => { const w = textW(it.txt) + 12; P.r(c, x, y, w, 16, O_); P.r(c, x + 1, y + 1, w - 2, 14, it.cor); P.r(c, x + 1, y + 1, w - 2, 1, shade(it.cor, 0.3)); T(c, it.txt, x + 6, y + 5, "#f2efe6"); }, { parede: 1, txt: "BAR DO ZÉ", cor: "#1a4a8a" });
  def("parede", "varal", "Varal", (c, R, x, y, it) => torta(c, x, y, it, 20, (g, a, b) => {
    P.r(g, a, b, it.w, 1, "#c9c5bb");
    const L = ["#e74c3c", "#ecf0f1", "#3498db", "#f1c40f", "#27ae60", "#8e44ad", "#2a2a2e"];
    for (let q = a + 6; q < a + it.w - 10; q += R.i(12, 18)) {
      const k = R.p(L), t = R.i(0, 2);
      if (t === 0) { P.r(g, q, b, 11, 10, k); P.r(g, q - 2, b, 3, 4, k); P.r(g, q + 10, b, 3, 4, k); P.r(g, q + 4, b, 3, 2, shade(k, -0.3)); } else if (t === 1) { P.r(g, q, b, 8, 4, k); P.r(g, q, b + 4, 3, 8, k); P.r(g, q + 5, b + 4, 3, 8, k); } else { P.r(g, q, b, 9, 7, k); P.r(g, q, b, 9, 1, shade(k, 0.3)); }
      P.r(g, q + 1, b - 1, 1, 2, "#d8a32a"); P.r(g, q + 7, b - 1, 1, 2, "#d8a32a");
    }
  }), { linha: 1, bar: 4, parede: 1, w: 130, wm: [30, 12000], sorte: 1 });
  def("parede", "luzinhas", "Varal de luzinhas", (c, R, x, y, it) => {
    risca(c, x, y, it, "#1a1a1a");
    const L = it.cor2 ? [it.cor, it.cor2] : ["#ffd27a", "#ff6a6a", "#7ad0ff", "#7dff6a"], C = curva(it);
    for (let i = 8, k = 0; i < C.length - 3; i += 14, k++) { P.r(c, x + C[i][0], y + C[i][1] + 1, 2, 3, L[k % L.length]); P.r(c, x + C[i][0], y + C[i][1] + 1, 1, 1, "#fff"); }
  }, { linha: 1, bar: 8, parede: 1, w: 200, wm: [20, 12000], cor: "#ffd27a", cor2: 1, brilho: 1, fraco: 1 });
  def("parede", "bandeirinhas", "Bandeirinhas", (c, R, x, y, it) => torta(c, x, y, it, 10, (g, a, b) => {
    P.r(g, a, b, it.w, 1, "#c9c5bb");
    const L = ["#e74c3c", "#f1c40f", "#27ae60", "#3498db", "#ecf0f1", "#e67e22"];
    for (let q = a + 4; q < a + it.w - 6; q += 9) { const k = R.p(L); for (let j = 0; j < 6; j++) P.r(g, q + (j >> 1), b + j, 6 - j, 1, k); }
  }), { linha: 1, bar: 6, parede: 1, w: 160, wm: [30, 12000] });
  def("parede", "fios", "Fiação", (c, R, x, y, it) => { for (let i = 0; i < 3; i++) risca(c, x, y, Object.assign({}, it, { bar: Math.max(0, it.bar + R.i(-6, 6)), dy: it.dy + R.i(-4, 4) }), it.cor, R.i(-4, 5)); }, { linha: 1, bar: 12, parede: 1, w: 200, wm: [20, 12000], cor: "#141414", sorte: 1 });
  def("parede", "cano", "Cano", (c, R, x, y, it) => { risca(c, x, y, it, shade(it.cor, 0.35)); risca(c, x, y, it, it.cor, 1); risca(c, x, y, it, shade(it.cor, -0.3), 2); const C = curva(it); for (let i = 10; i < C.length; i += 40) P.r(c, x + C[i][0], y + C[i][1] - 2, 3, 7, shade(it.cor, -0.35)); }, { linha: 1, parede: 1, w: 160, wm: [4, 12000], cor: "#6a6e76" });
  const CATS = [["jogo", "JOGO"], ["andar", "ANDARES"], ["bar", "BAR"], ["casa", "CASA"], ["trampo", "TRABALHO"], ["rua", "RUA"], ["predio", "PRÉDIOS"], ["parede", "PAREDE"], ["frente", "NA FRENTE"]];

  // ---------------------------------------------------------------- limpeza (arquivo, rede e versões antigas passam aqui)
  // versão 1: quem ficava no 2º andar tinha up:1; agora todo item sabe a altura em que pisa
  const pisaEm = (i) => num(i.y, 90, G0, i.up ? UP : G0);
  /** Peça que, sem o autor mexer, cai quando a partida começa: tudo que fica de pé. O que é de parede, prédio ou fio fica preso. */
  const caiDe = (D) => D.parede || D.tras || D.atras || D.linha ? 0 : 1;
  const cai = (o) => o.k === "obj" ? o.fis != null ? o.fis : caiDe(O[o.t]) : /^(perk|loja|geladeira|expl|frente)$/.test(o.k) ? 1 : 0;
  function limpaItem(i, w) {
    if (!i || typeof i !== "object") return null;
    const x = i.x == null ? null : num(i.x, 0, w, null);
    if (x == null) return null;
    const mat = um(i.t, chaves(MATS), "laje");
    switch (i.k) {
      case "saida": return { k: "saida", t: um(i.t, chaves(SAIDAS).concat("ladder"), "hole"), x, y: pisaEm(i), h: num(i.h, 0, 90, 0), placa: txt(i.placa, 6), kind: um(i.kind, ["buraco", "janela"], "") };
      case "teto": return { k: "teto", t: um(i.t, ["roof", "alley"], "roof"), x, y: pisaEm(i) };
      case "perk": return { k: "perk", t: Object.prototype.hasOwnProperty.call(PERKS, i.t) ? i.t : "", x, y: num(i.y, 60, G0, i.up ? UP : G0) };
      case "arma": { const o = { k: "arma", t: armas().indexOf(i.t) >= 0 ? i.t : "", x, y: pisaEm(i), preco: num(i.preco, 0, 30000, 0) }; if (i.cy) o.cy = num(i.cy, 60, 250, 0); return o; }
      case "piso": return { k: "piso", t: mat, x, y: num(i.y, 100, G0 - 30, UP), w: num(i.w, 30, LIM.wMax, 220), cor: cor1(i.cor, ANDAR.COR[mat]), grade: um(i.grade, chaves(GRADES), ""), pilar: i.pilar ? 1 : 0 };
      case "escada": return { k: "escada", t: mat, x, y: num(i.y, 100, G0 - 16, UP), w: num(i.w, 20, 800, 150), lado: i.lado === "esq" ? "esq" : "dir", cor: cor1(i.cor, ANDAR.COR[mat]), grade: um(i.grade, chaves(GRADES), ""), cheia: i.cheia ? 1 : 0 };
      case "loja": return { k: "loja", x, y: num(i.y, 60, G0, G0) };
      case "geladeira": return { k: "geladeira", x, y: num(i.y, 60, G0, G0) };
      case "expl": {
        const o = { k: "expl", t: um(i.t, chaves(EXPL), "gas"), x, y: num(i.y, 90, G0, G0) };
        if (o.t === "bottles") { o.n = num(i.n, 1, 8, 3); if (Array.isArray(i.cores)) o.cores = i.cores.slice(0, 8).map((c) => cor1(c, "#2e6b2f")); }
        if (o.t === "barrel") o.cor = cor1(i.cor, "#c0262a");
        return o;
      }
      case "plat": return { k: "plat", t: um(i.t, chaves(PLATS), "laje"), x, y: num(i.y, 90, G0 - 14, G0 - 50), w: num(i.w, 20, LIM.wMax, 110) };
      case "luz": return { k: "luz", t: um(i.t, ["lampada", "fluoro", "brilho"], "lampada"), x, y: num(i.y, 60, G0, 214), r: num(i.r, 20, 400, 100), cor: cor1(i.cor, "#ffd58a"), fio: um(i.fio, chaves(FIOS), "") };
      case "frente": return FRENTES.some((q) => q[0] === i.t) ? { k: "frente", t: i.t, x, y: num(i.y, 60, G0, G0) } : null;
      case "obj": {
        const D = Object.prototype.hasOwnProperty.call(O, i.t) ? O[i.t] : null;
        if (!D) return null;
        const o = { k: "obj", t: D.id, x, y: num(i.y, 50, G0, D.parede ? 214 : D.tras ? WB : G0), s: num(i.s, 0, 99999, 1) };
        if (D.w) o.w = num(i.w, D.wm[0], D.wm[1], D.w);
        if (D.h) o.h = num(i.h, D.hm[0], D.hm[1], D.h);
        if (D.cor) o.cor = cor1(i.cor, D.cor);
        if (D.cor2 && /^#[0-9a-f]{6}$/i.test(i.cor2)) o.cor2 = i.cor2.toLowerCase();
        if (D.txt != null) o.txt = txt(i.txt, 40, D.txt);
        if (D.linha) { o.dy = num(i.dy, -250, 250, 0); o.bar = num(i.bar, 0, 120, D.bar || 0); }
        if (D.parede && i.fio) o.fio = um(i.fio, chaves(FIOS), "");
        if (i.vira) o.vira = 1;
        if (!D.linha && i.fis != null && (i.fis ? 1 : 0) !== caiDe(D)) o.fis = i.fis ? 1 : 0;
        if (i.z) o.z = num(i.z, -3, 3, 0);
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
      o.parede = { tipo: um(pa.tipo, chaves(fora ? PAREDE_F : PAREDE_D), fora ? "muro" : "reboco"), cor: cor1(pa.cor, fora ? "#b8b0a0" : "#a8824a"), rodape: pa.rodape ? num(pa.rodape, 1, 200, 32) : 0, r1: cor1(pa.r1, "#e9edf2"), r2: cor1(pa.r2, "#6d9cc7") };
      const ct = um(ch.tipo, chaves(CHAOS), fora ? "wave" : "tile"), cd = chaoDe(ct);
      o.chao = { tipo: ct, cor: cor1(ch.cor, cd[2]), cor2: cor1(ch.cor2, cd[3]) };
      o.fundo = um(s.fundo, chaves(FUNDOS), "favela");
    }
    o.itens = (Array.isArray(s.itens) ? s.itens : []).slice(0, LIM.itens).map((i) => limpaItem(i, w)).filter(Boolean);
    return o;
  }
  /** Mapa da versão 1 (v29.53): o 2º andar era do cômodo e virou um piso e uma escada soltos; o chão da rua não tinha cor. */
  function converte1(j) {
    const c = JSON.parse(JSON.stringify(j));
    c.qzmapa = VERSAO;
    if (Array.isArray(c.salas)) for (const s of c.salas) {
      if (!s || typeof s !== "object" || s.base) continue;
      if (s.fora && s.chao) { delete s.chao.cor; delete s.chao.cor2; }
      if (s.parede && s.parede.rodape) s.parede.rodape = 32;
      const w = num(s.w, 320, 1000, 520);
      if (!s.fora && s.andar && typeof s.andar === "object") {
        const L = num(s.andar.larg, 120, Math.max(120, w - 210), 220), e = s.andar.lado !== "dir";
        s.itens = [{ k: "piso", t: "laje", x: e ? L / 2 : w - L / 2, y: UP, w: L }, { k: "escada", t: "laje", x: e ? L + 75 : w - L - 75, y: UP, w: 150, lado: e ? "esq" : "dir", grade: "ferro" }].concat(Array.isArray(s.itens) ? s.itens : []);
      }
      delete s.andar;
    }
    return c;
  }
  function limpa(j) {
    if (j && typeof j === "object" && j.qzmapa === 1) j = converte1(j);
    if (j && typeof j === "object" && Number.isInteger(j.qzmapa) && j.qzmapa > VERSAO) throw new Error("Este mapa foi feito numa versão mais nova do jogo. Atualize o jogo para abrir.");
    if (!j || typeof j !== "object" || j.qzmapa !== VERSAO) throw new Error("Este arquivo não é um mapa do criador do Quebrada Z.");
    if (!Array.isArray(j.salas) || !j.salas.length) throw new Error("O mapa não tem nenhum cômodo.");
    let soma = 0;
    const salas = j.salas.slice(0, LIM.salas).map(limpaSala).filter((s, i) => (soma += s.w + 12) <= LIM.total || !i), pt = Array.isArray(j.pontas) ? j.pontas : [], vis = VIS.map((v) => v.id);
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
      qzmapa: VERSAO, id: novoId(), nome: "MEU " + L.name, sub: L.sub, semente: L.seed, visual: L.id, periodo: "noite", pontas: [L.id, L.id], inicio: L.start,
      portas: (L.doors || []).map((d) => typeof d === "string" ? { tipo: d } : { tipo: d.k, cor: d.col, placa: d.sign }), salas: L.zones.map((z) => ({ base: z, itens: itensDe(z) }))
    });
  }
  function salaNova(fora) {
    return limpaSala(fora ? { fora: 1, nome: "RUA", w: 800, parede: { tipo: "casas" }, chao: { tipo: "wave" }, itens: [{ k: "saida", t: "gap", x: 90 }, { k: "obj", t: "poste", x: 300, y: G0 }] }
      : { nome: "SALA", w: 520, chao: { tipo: "checker" }, parede: { tipo: "reboco", cor: "#c9a86a", rodape: 32 }, itens: [{ k: "saida", t: "hole", x: 90 }, { k: "luz", t: "lampada", x: 170, y: 206 }, { k: "luz", t: "lampada", x: 360, y: 206 }] });
  }
  /** Mapa inicial pequeno que já passa na conferência: rua, bar (começo) e quintal. */
  function comeco() {
    const S = salaNova(0), R1 = salaNova(1), R2 = salaNova(1);
    S.nome = "BAR"; S.w = 640;
    S.itens = [{ k: "saida", t: "door", x: 70 }, { k: "saida", t: "hole", x: 560 }, { k: "luz", t: "lampada", x: 170, y: 206 }, { k: "luz", t: "lampada", x: 440, y: 206 }, { k: "arma", t: "shotgun", x: 160 }, { k: "loja", x: 290 }, { k: "perk", t: "", x: 460 }, { k: "obj", t: "neon", x: 330, y: 196 }];
    R1.nome = "RUA"; R1.itens.push({ k: "perk", t: "", x: 470 }, { k: "arma", t: "", x: 200 }, { k: "loja", x: 380 });
    R2.nome = "QUINTAL"; R2.chao = { tipo: "dirt" }; R2.parede.tipo = "muro"; R2.itens.push({ k: "perk", t: "", x: 470 }, { k: "arma", t: "", x: 200 }, { k: "obj", t: "churrasqueira", x: 380, y: G0 }, { k: "expl", t: "gas", x: 420, y: G0 });
    return limpa({ qzmapa: VERSAO, id: novoId(), nome: "MEU MAPA", semente: 1 + Math.random() * 99998 | 0, visual: "adega", inicio: 1, salas: [R1, S, R2] });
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
    // quanto do topo é reto: é o que diz se dá para empilhar coisa em cima
    let reto = 0;
    for (let i = a; i <= b; i++) for (let j = t; j < t + 4 && j < H; j++) if (d[(j * W + i) * 4 + 3] > 8) { reto++; break; }
    f = { c: o, ox: a - px, oy: t - py, w, h, reto: reto / w };
    if (FIG.size > 600 || w * h > 1.5e6 && FIG.size > 60) FIG.clear();
    FIG.set(chave, f);
    return f;
  }
  function figObj(it) {
    const D = O[it.t], W = (it.w || 260) + 160, sobe = D.linha ? Math.max(0, -it.dy) + 12 : 0, desce = D.linha ? Math.max(0, it.dy) + it.bar + 44 : 0, py = D.linha ? sobe : D.parede ? 60 : D.soChao ? G0 : 300;
    return recorta("obj|" + it.t + "|" + (it.w || 0) + "|" + (it.h || 0) + "|" + (it.cor || "") + "|" + (it.cor2 || "") + "|" + (it.dy || 0) + "|" + (it.bar || 0) + "|" + (it.txt || "") + "|" + it.s + "|" + (D.soChao ? 1 : 0) + "|" + DRAW_PERIOD, W, D.linha ? sobe + desce : VH + 40, 80, py, (c) => D.fn(c, RNG(it.s * 97 + 13), 80, py, it));
  }
  // y do canto de cima da peça no cenário
  const topoObj = (it, f) => O[it.t].linha ? it.y + f.oy : O[it.t].parede ? it.y : it.y + f.oy;
  function poeObj(c, it, X) {
    const f = figObj(it), x = Math.round(O[it.t].linha ? X + it.x - it.w / 2 + f.ox : X + it.x - f.w / 2), y = Math.round(topoObj(it, f));
    if (it.vira && !O[it.t].linha) { c.save(); c.translate(x + f.w, y); c.scale(-1, 1); c.drawImage(f.c, 0, 0); c.restore(); } else c.drawImage(f.c, x, y);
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
    else if (it.t === "fluoro") { if (it.fio) for (const q of [x - 11, x + 11]) poeFio(c, it.fio, q, teto, it.y - 3); tube(c, x - 15, it.y - 4, 30); }
  }

  /** Fio, corrente, corda ou cano que segura uma peça pendurada. */
  function poeFio(c, tipo, x, y0, y1) {
    if (y1 - y0 < 1) return;
    x = Math.round(x);
    if (tipo === "corrente") for (let y = y0; y < y1; y += 3) { P.r(c, x, y, 1, 2, "#9aa0a8"); P.r(c, x + (((y - y0) / 3 | 0) % 2 ? 1 : -1), y + 1, 1, 1, "#4a4e56"); }
    else if (tipo === "corda") for (let y = y0; y < y1; y++) P.r(c, x, y, 2, 1, (y >> 1) % 2 ? "#a8844e" : "#7a5c32");
    else if (tipo === "cano") { P.r(c, x - 1, y0, 3, y1 - y0, "#3a3e46"); P.r(c, x, y0, 1, y1 - y0, "#8a9098"); }
    else P.r(c, x, y0, 1, y1 - y0, "#1a1a1a");
    P.r(c, x - 2, y0, 5, 2, "#3a3a3e");
  }
  /** De onde uma coisa em (x, y) pende: o andar logo acima dela ou o teto do cômodo. */
  function tetoEm(s, x, y) {
    const L = pisos(s, x, null, 1).filter((p) => p + ANDAR.H <= y);
    if (L.length) return Math.max(...L) + ANDAR.H;
    const Z = s.base && ZONES[s.base];
    return s.fora ? Math.max(40, y - 24) : Z && Z.roofY != null ? Z.roofY + 10 : CEIL + 12;
  }
  function penduraObj(c, o, X, s) {
    if (!o.fio) return;
    const D = O[o.t], f = figObj(o), x0 = X + o.x - (D.linha ? o.w : f.w) / 2, w = D.linha ? o.w : f.w, pts = w < 30 ? [0.5] : D.linha ? [0, 1] : [0.14, 0.86];
    for (const t of pts) { const x = x0 + w * t, y = D.linha ? o.y + altura(o, t) : o.y; poeFio(c, o.fio, x, tetoEm(s, x - X, y), y + 1); }
  }
  /** Escadas do cômodo já resolvidas: onde o pé encosta e em que andar o topo chega. */
  function escadas(s) {
    return s.itens.map((o, n) => {
      if (o.k !== "escada") return null;
      const dir = o.lado === "dir" ? 1 : -1, tx = o.x + dir * o.w / 2, fx = o.x - dir * o.w / 2, L = pisos(s, clamp(fx, 1, s.w - 1), o).filter((y) => y > o.y + 12), yb = L.length ? L[0] : G0;
      return { n, o, dir, tx, fx, yb, yt: o.y, run: o.w, deg: Math.max(2, Math.round((yb - o.y) / 9)), chega: s.itens.some((q) => (q.k === "piso" || q.k === "plat") && Math.abs(q.y - o.y) < 4 && Math.abs(tx - q.x) <= q.w / 2 + 14) || !!(s.base && ZONES[s.base].up && Math.abs(o.y - UP) < 4 && tx >= ZONES[s.base].up.x0 - 14 && tx <= ZONES[s.base].up.x1 + 14) };
    }).filter(Boolean);
  }
  // ---- chão: textura projetada na mesma perspectiva do piso do jogo ----
  // Cada linha j abaixo dos pés é uma distância diferente: a escala cresce em linha reta (1 + K z), então a profundidade é D (1 - 1/s).
  const PROFUND = 118, rgb = (c) => [1, 3, 5].map((i) => parseInt(c.substr(i, 2), 16) / 255);
  const ruido = (a, b) => { let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296 - 0.5; };
  const fundura = (j, FH) => PROFUND * (1 - 1 / (1 + PROF.CFG.K * j / FH));
  /** Função de cor do chão: (x no cômodo, linha j, altura FH) -> [r, g, b] de 0 a 1. */
  function texChao(ch) {
    const A = rgb(ch.cor), B = rgb(ch.cor2), t = ch.tipo, M = Math.floor, vz = (c, k) => [c[0] * k, c[1] * k, c[2] * k], mix = (k) => [0, 1, 2].map((i) => A[i] + (B[i] - A[i]) * k);
    const mod = (a, n) => ((a % n) + n) % n, liso = t === "wood" || t === "taco" || t === "carpete";
    return (x, j, FH) => {
      const v0 = fundura(j, FH), v1 = fundura(j + 1, FH), v = (v0 + v1) / 2, corta = (n, d = 0) => M((v0 + d) / n) !== M((v1 + d) / n), g = ruido(x, j + 50), grao = 1 + g * (liso ? 0.07 : 0.11);
      const caixa = (a, b, meia) => { const l = M(v / b), u = x + (meia && mod(l, 2) ? a / 2 : 0); return [M(u / a), l, mod(u, a) < 1 || corta(b), mod(u, a), mod(v, b)]; };
      switch (t) {
        case "tile": { const q = caixa(16, 16); return q[2] ? B : vz(A, 1 + ruido(q[0], q[1]) * 0.12); }
        case "porcelanato": { const q = caixa(44, 44); return q[2] ? B : vz(A, 1 + ruido(q[0], q[1]) * 0.05 + (mod(x + v * 2, 44) < 5 ? 0.05 : 0)); }
        case "checker": { const q = caixa(18, 18); return vz(mod(q[0] + q[1], 2) ? A : B, 1 + g * 0.05); }
        case "hidraulico": { const q = caixa(22, 22), d = Math.abs(q[3] - 11) + Math.abs(q[4] - 11); return q[2] ? vz(B, 0.8) : d < 4 ? A : d < 9 ? B : d > 17 ? vz(B, 1.25) : A; }
        case "ceramica": { const q = caixa(20, 20, 1); return q[2] ? B : vz(A, (1 + ruido(q[0], q[1]) * 0.2) * (1 + g * 0.06)); }
        case "wood": { const l = M(v / 9), u = x + (ruido(l, 9) + 0.5) * 90, q = M(u / 90); return corta(9) || mod(u, 90) < 1 ? B : vz(A, (1 + ruido(q, l) * 0.22) * (1 + ruido(M(x / 9), l * 7 + M(v / 2)) * 0.12)); }
        case "taco": { const q = caixa(24, 24), deita = mod(q[0] + q[1], 2), k = deita ? M(q[4] / 6) : M(q[3] / 6), risco = deita ? corta(6) : mod(q[3], 6) < 1; return q[2] || risco ? B : vz(A, 1 + ruido(q[0] * 5 + k, q[1] * 3 + deita) * 0.26); }
        case "carpete": return mix(clamp(0.18 + g * 0.7, 0, 1));
        case "metal": { const q = caixa(64, 64), a = mod(x + M(v), 8), b = mod(x - M(v), 8), d = mod(M(v / 4) + M(x / 8), 2); return q[2] ? B : (d ? a < 2 : b < 2) && mod(v, 4) > 1 ? vz(A, 1.28) : vz(A, 1 + g * 0.05); }
        case "wave": return Math.sin(v * 0.3 + Math.sin(x * 0.095) * 1.9) > 0 ? vz(A, 1 + g * 0.08) : vz(B, 1 + g * 0.1);
        case "rua": if (v > 21 && v < 26 && mod(x, 74) < 40) return vz(B, 1 + g * 0.2); return vz(A, 1 + g * 0.3);
        case "asphalt": return mix(clamp(0.35 + g * 1.1 + ruido(M(x / 26), M(v / 14)) * 0.5, 0, 1));
        case "lp_cobble": { const q = caixa(13, 9, 1); return q[2] ? B : vz(A, (1 + ruido(q[0], q[1]) * 0.3) * (q[4] < 2.5 ? 1.12 : 1)); }
        case "cr_pedra": { const l = M(v / 15), u = x + ruido(l, 3) * 40, a = 30 + M(ruido(l, 8) * 12); return corta(15) || mod(u + ruido(M(v / 4), 5) * 3, a) < 1.2 ? B : vz(A, (1 + ruido(M(u / a), l) * 0.24) * grao); }
        case "dirt": return mix(clamp(0.3 + g * 0.55 + ruido(M(x / 19), M(v / 8)) * 0.6, 0, 1));
        case "cr_trilha": return ruido(M(x / 3), M(v / 2) + 99) > 0.42 ? B : vz(A, 1 + g * 0.24 + ruido(M(x / 17), M(v / 8)) * 0.2);
        case "grama": return ruido(M(x / 2), M(v / 3)) > 0.12 ? B : vz(A, 1 + g * 0.3 + (ruido(x, M(v / 5)) > 0.4 ? 0.3 : 0));
        case "cp_sand": return mix(clamp(0.2 + g * 0.35 + (Math.sin(v * 0.55 + Math.sin(x * 0.05) * 2) > 0.7 ? 0.35 : 0), 0, 1));
        case "court": return v > 17 && v < 21 || mod(x, 360) < 4 ? vz(B, 1 + g * 0.06) : vz(A, 1 + g * 0.09);
        default: { const q = caixa(72, 48); return q[2] ? B : vz(A, (1 + ruido(q[0], q[1]) * 0.08) * (1 + g * 0.14) * (ruido(M(x / 11), M(v / 7)) > 0.44 ? 0.9 : 1)); }
      }
    };
  }
  /** Mesmo piso liso que o jogo faz nos cômodos prontos (a cor é a mediana do chão deles). */
  function texPronto(cor, out, dirt) {
    const band = (j, FH) => Math.floor(4.2 * Math.pow(Math.max(0, j) / FH, 0.62));
    return (x, j, FH) => {
      const b = band(j, FH), tw = out ? 34 : 22, u = x + (b % 2) * (tw >> 1), junta = !dirt && (j > 0 && band(j - 1, FH) !== b || ((u % tw) + tw) % tw === 0), v = dirt ? ruido(x, j) * 0.22 : ruido(Math.floor(u / tw), b) * (out ? 0.14 : 0.1);
      return cor.map((c) => c * (1 + v) * (junta ? 0.5 : 1));
    };
  }
  /** Folha do chão de x0 a x1 (medidos do cômodo), linhas j0..j1. */
  function folhaChao(tex, x0, x1, j0, j1) {
    const W = Math.max(1, x1 - x0), Hh = j1 - j0, FH = VH - G0, [c, x] = mkCanvas(W, Hh), im = x.createImageData(W, Hh), d = im.data;
    for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) { const q = tex(x0 + i, j0 + j, FH), k = (j * W + i) * 4; d[k] = Math.min(255, q[0] * 255); d[k + 1] = Math.min(255, q[1] * 255); d[k + 2] = Math.min(255, q[2] * 255); d[k + 3] = 255; }
    x.putImageData(im, 0, 0);
    return c;
  }
  function desenhaSala(s, c, R, r) {
    const X = r.x0, w = r.w, p = s.parede;
    if (s.fora) {
      if (p.tipo === "muro") muro(c, R, X, WB - 64, w, 64, p.cor);
      else if (p.tipo === "tijolo") { P.bricks(c, R, X, 150, w, WB - 150, "#8a4430", "#4b2c24", 10, 5); P.grime(c, X, WB - 50, w, 50, "#120a08", 0.5); P.r(c, X, 147, w, 3, "#8a857c"); }
      else if (p.tipo === "grade") fence(c, X, X + w, WB, 120);
      else if (p.tipo === "casas") {
        const cores = ["#b07a6a", "#5f8a7c", "#c9a86a", "#8a6a9a", "#a8442a", "#6a8ab0"];
        for (let x = X; x < X + w - 40;) { const q = Math.min(R.i(84, 130), X + w - x), top = R.i(140, 200); houseBox(c, R, x, top, q, R.p(cores), { brick: R() < 0.25, wins: [[12, 16, 12], [q - 28, 16, 12, "dark"], [12, 52, 12, "dark"]], tank: R() < 0.4 ? 20 : 0, reb: R() < 0.4 }); x += q; }
      }
    } else {
      const top = CEIL + 12, rod = Math.min(p.rodape, WB - top - 20);
      shell(c, R, X, X + w, { wall: p.cor, bricks: p.tipo === "tijolo" ? [p.cor, shade(p.cor, -0.5)] : null, floor: "concrete", fcol: s.chao.cor, base: p.cor });
      if (p.tipo === "azulejo") { P.tiles(c, R, X, top, w, WB - top - 3, p.cor, shade(p.cor, -0.1), 10); P.grime(c, X, top, w, 22, "#05040a", 0.4, false); }
      else if (p.tipo === "madeira") {
        P.r(c, X, top, w, WB - top - 3, p.cor);
        for (let x = X; x < X + w; x += 12) { const k = shade(p.cor, R.r(-0.12, 0.08)); P.r(c, x, top, 12, WB - top - 3, k); P.r(c, x, top, 1, WB - top - 3, shade(p.cor, -0.4)); P.r(c, x + 1, top, 1, WB - top - 3, shade(k, 0.12)); for (let q = 0; q < 3; q++) P.r(c, x + R.i(3, 9), R.i(top, WB - 30), 1, R.i(8, 24), shade(k, -0.14)); }
        P.grime(c, X, top, w, 22, "#05040a", 0.45, false);
      } else if (p.tipo === "listras") {
        for (let x = X; x < X + w; x += 20) { P.r(c, x, top, 10, WB - top - 3, shade(p.cor, 0.1)); P.r(c, x + 14, top, 2, WB - top - 3, shade(p.cor, -0.2)); }
        P.grime(c, X, top, w, 26, "#05040a", 0.45, false); P.grime(c, X, WB - 30, w, 28, "#05040a", 0.3);
      } else if (p.tipo === "cimento") {
        P.r(c, X, top, w, WB - top - 3, p.cor); P.speck(c, R, X, top, w, WB - top - 3, [shade(p.cor, -0.07), shade(p.cor, 0.05)], w * 6);
        for (let x = X; x < X + w; x += 96) { P.r(c, x, top, 1, WB - top - 3, shade(p.cor, -0.3)); for (const y of [100, 180, 260]) for (const q of [8, 84]) P.r(c, x + q, y, 3, 3, shade(p.cor, -0.35)); }
        P.r(c, X, 150, w, 1, shade(p.cor, -0.3)); P.r(c, X, 230, w, 1, shade(p.cor, -0.3)); P.grime(c, X, top, w, 26, "#05040a", 0.5, false);
      }
      if (rod) { P.tiles(c, R, X, WB - rod, w, rod, p.r1, p.r2, 6); P.r(c, X, WB - rod - 1, w, 1, shade(p.r2, -0.5)); P.r(c, X, WB - rod - 2, w, 1, shade(p.r1, 0.2)); }
      if (p.tipo !== "reboco" && p.tipo !== "tijolo" || rod) { P.r(c, X, WB - 3, w, 3, shade(p.cor, -0.55)); P.r(c, X, WB - 3, w, 1, shade(p.cor, -0.3)); }
    }
    c.clearRect(X, G0, w, VH - G0); // o piso em perspectiva entra aqui embaixo (PROF no jogo, a tela no editor)
    c.drawImage(folhaChao(texChao(s.chao), 0, w, WB - G0, 0), X, WB);
    P.r(c, X, WB, w, 1, shade(s.chao.cor, -0.45));
    if (s.fora && /^(grama|dirt|cr_trilha)$/.test(s.chao.tipo)) for (let x = X + R.i(0, 30); x < X + w; x += R.i(s.chao.tipo === "grama" ? 8 : 30, s.chao.tipo === "grama" ? 24 : 90)) grass(c, R, x, WB + 2);
  }

  // ---------------------------------------------------------------- JSON -> mapa do jogo
  const larguraArma = (id) => { const G = GUNS[id] || GUNSPR[id]; return { sc: G.w > 28 ? 1 : 2, w: G.w, h: G.h }; };
  let soBase = 0; // o editor desenha a base uma vez e as peças soltas por cima
  /** Tampo reto o bastante para outra peça parar em cima: [x0, x1, y] ou nada. */
  function apoio(s, o, y) {
    if (o.k !== "obj" || O[o.t].linha || O[o.t].tras || O[o.t].atras || O[o.t].soChao || O[o.t].parede && !O[o.t].pilha) return null;
    const f = figObj(o);
    return O[o.t].topo || O[o.t].pilha || f.reto > 0.6 ? [o.x - f.w / 2, o.x + f.w / 2, O[o.t].topo ? y - O[o.t].topo : topoObj(Object.assign({}, o, { y }), f)] : null;
  }
  /** Do y da peça até o pé dela: peça de parede é guardada pelo canto de cima. */
  const pe = (o) => o.k === "obj" && O[o.t].parede && !O[o.t].linha ? figObj(o).h : 0;
  /** Física do começo da partida: onde cada peça solta para, de baixo para cima, contando as que já pararam. Devolve Map item -> y. */
  function pousos(s) {
    const P = new Map(), T = s.itens.map((o) => cai(o) ? null : apoio(s, o, o.y)).filter(Boolean), so = { base: s.base, itens: s.itens.filter((o) => o.k !== "obj") };
    for (const o of s.itens.filter(cai).sort((a, b) => b.y + pe(b) - a.y - pe(a))) {
      const h = pe(o), y = -h + Math.min(...pisos(so, o.x, o).concat(T.filter((t) => o.x >= t[0] && o.x <= t[1]).map((t) => t[2])).filter((q) => q >= Math.min(G0, o.y + h) - 4));
      P.set(o, y);
      const t = apoio(s, o, y);
      if (t) T.push(t);
    }
    return P;
  }
  /** Alturas em que uma peça pode parar em x: chão, andares e o que dá para empilhar. */
  function paradas(s, x, menos) { return pisos(s, x, menos).concat(s.itens.filter((o) => o !== menos).map((o) => apoio(s, o, o.y)).filter((t) => t && x >= t[0] && x <= t[1]).map((t) => t[2])); }
  /** O cômodo depois da queda: o mesmo, com cada peça no lugar onde ela para e q = quanto ela cai. */
  function assentada(s) {
    const P = pousos(s);
    return Object.assign({}, s, { itens: s.itens.map((o) => P.has(o) && Math.abs(P.get(o) - o.y) > 1 ? Object.assign({}, o, { y: P.get(o), q: P.get(o) - o.y }) : o) });
  }
  // ---- a queda na tela. Só depende do relógio da partida: nos dois aparelhos do online termina igual
  const GQ = 1000, ATRASO = 0.8;
  let vezQ = 0;
  /** Quanto a peça ainda está acima do lugar dela agora. */
  function altura0(o) {
    let a = 0;
    if (o.q > 1) {
      if (S.queda0 == null) { S.queda0 = S.t + ATRASO; vezQ++; }
      let t = S.t - S.queda0 - (Math.abs(Math.round(o.x)) % 7) * 0.05, v = Math.sqrt(2 * GQ * o.q);
      if (t < 0) return o.q;
      if (t < v / GQ) return o.q - GQ * t * t / 2;
      if (o.bateu !== vezQ) { o.bateu = vezQ; if (t < v / GQ + 0.5) baque(o); }
      t -= v / GQ;
      for (let n = 0; n < 2; n++) { v *= 0.28; if (t < 2 * v / GQ) { a = v * t - GQ * t * t / 2; break; } t -= 2 * v / GQ; }
    }
    if (o.pulo) { const t = S.t - o.pulo[0], h = o.pulo[1] * t - GQ * t * t / 2; if (h > 0 && t >= 0) a = Math.max(a, h); else o.pulo = null; }
    return a;
  }
  function baque(o) {
    if (o.x < S.cam.x - 40 || o.x > S.cam.x + VW + 40) return;
    for (let i = 0; i < 5; i++) S.parts.push({ x: o.x + rnd(-9, 9), y: (o.pe || o.y) - 1, vx: rnd(-34, 34), vy: rnd(-22, -4), life: 0.4, max: 0.4, col: "#8a8378", sz: 1, g: 90, smoke: 1 });
    if (S.t - (S.quedaSom || -1) > 0.07) { S.quedaSom = S.t; try { o.k === "gas" || o.k === "barrel" ? SFX.clang() : SFX.plank && SFX.plank((o.x - S.cam.x) / VW * 2 - 1); } catch (e) {} }
  }
  /** Peças soltas: ficam fora do cenário pintado para poder cair e pular com explosão. */
  function drawSoltos(c) {
    const m = M();
    if (!m.soltos) return;
    for (const o of m.soltos) {
      if (o.x + o.w < S.cam.x || o.x - o.w > S.cam.x + VW) continue;
      const a = altura0(o), f = o.fig();
      if (o.vira) { c.save(); c.translate(Math.round(o.x0) + f.w, Math.round(o.y0 - a)); c.scale(-1, 1); c.drawImage(f.c, 0, 0); c.restore(); } else c.drawImage(f.c, Math.round(o.x0), Math.round(o.y0 - a));
    }
  }
  /** Explosão perto faz a peça solta dar um pulo (só visual, volta para o mesmo lugar). */
  function sacode(x, y, r) { const m = M(); for (const o of m.criador && m.soltos || []) { const d = Math.hypot(o.x - x, o.y - y); if (d < r * 1.6 && !o.pulo) o.pulo = [S.t, 230 * (1 - d / (r * 1.6)) + 60]; } }
  /** compila(j, 1): para a tela do criador, com cada peça onde o autor pôs, sem cair. */
  function compila(j, tela) {
    const autor = j;
    if (!tela) j = Object.assign({}, j, { salas: j.salas.map(assentada) });
    const lv = LEVELS.find((q) => q.id === j.visual), chs = [];
    /** Altura em que um item realmente pisa: a que ele pede, se tiver piso ali; senão cai no que houver embaixo. */
    j.salas.forEach((s, i) => {
      const B = s.base ? ZONES[s.base] : null, T = B ? Object.assign({}, B) : { w: s.w, out: s.fora ? 1 : 0, ground: s.fora ? "concrete" : void 0 }, k = "mz" + i, I = (q) => s.itens.filter((o) => o.k === q);
      T.name = s.nome.toUpperCase();
      T.nomeBase = B ? B.name : "";
      T.mapaBase = B ? PRONTOS[s.base].mapa : "";
      T.bd = B ? roomBdKind({ id: T.mapaBase }, { T: { name: B.name } }) : s.fundo;
      if (!B) { T.piso = s.chao.cor; T.piso2 = s.chao.cor2; T.tex = texChao(s.chao); }
      T.spawn = void 0;
      T.perks = []; T.gun = null; T.stall = null; T.box = null;
      T.wins = I("saida").map((o) => { const y = assenta(s, o); return { x: o.x, look: o.t, yb: y, up: y < G0 ? 1 : 0, h: o.h || (y < G0 ? 58 : 66), sign: o.placa || void 0, kind: o.kind || void 0 }; });
      T.open = I("teto").map((o) => { const y = assenta(s, o); return { x: o.x, k: o.t, yb: y, up: y < G0 ? 1 : 0 }; });
      T.dyn = I("expl").map((o) => { const d = { k: o.t, x: o.x - (o.t === "bottles" ? o.n * 3.5 : o.t === "barrel" ? 15 : 10), y: o.y }; if (o.t === "bottles") { d.n = o.n; d.cols = o.cores && o.cores.length ? o.cores : ["#2e6b2f", "#7a4a12", "#c9a227"]; } if (o.cor) d.col = o.cor; if (o.q) d.q = o.q; return d; });
      T.front = I("frente").map((o) => ({ k: o.t, x: o.x, y: o.y, q: o.q || 0, sobe: G0 - o.y }));
      T.lights = (B ? B.lights || [] : []).concat(I("luz").map((o) => ({ x: o.x, y: o.y, r: o.r, c: o.cor, i: 0.85, fl: o.t === "lampada" ? "bulb" : o.t === "fluoro" ? "fluoro" : void 0, neon: o.t === "brilho" ? 1 : void 0 })));
      T.plats = (B ? B.plats || [] : []).slice();
      T.links = (B ? B.links || [] : []).slice();
      for (const o of I("obj")) {
        const D = O[o.t];
        // LED e varal de luz iluminam a linha inteira: uma luz a cada pedaço
        if (D.linha && D.brilho) { const n = clamp(Math.round(Math.hypot(o.w, o.dy) / 90), 1, 40); for (let q = 0; q < n; q++) { const t = (q + 0.5) / n; T.lights.push({ x: Math.round(o.x - o.w / 2 + o.w * t), y: Math.round(o.y + altura(o, t)), r: D.fraco ? 44 : 62, c: q % 2 && o.cor2 ? o.cor2 : o.cor, i: D.fraco ? 0.4 : 0.6, neon: 1 }); } }
        else if (D.brilho) T.lights.push({ x: o.x, y: o.y + 6, r: 50, c: o.cor, i: 0.7, neon: 1 });
        if (D.luz) T.lights.push({ x: o.x + (o.vira ? -1 : 1) * D.luz[0] / 2, y: Math.max(60, o.y + D.luz[1]), r: D.luz[2], c: D.luz[3], i: D.luz[4], fl: "bulb" });
      }
      const E = escadas(s);
      /** Peças do cômodo, de trás para a frente. */
      T.pecas = (c, X) => {
        for (const o of ordem(s.itens)) {
          if (o.k === "obj") {
            if (!o.q) penduraObj(c, o, X, s);
            const D = O[o.t], f = figObj(o), b = o.q ? [Math.round(X + o.x - f.w / 2), Math.round(topoObj(o, f)), f.w, f.h] : poeObj(c, o, X);
            if (FOOT && !D.parede && !D.tras && !D.atras && !D.soChao && Math.abs(o.y - G0) < 6) FOOT.push([b[0], b[0] + b[2], o.t, b[3]]);
          } else if (o.k === "plat") poePlat(c, Object.assign({ _pe: peDaPlat(s, o) }, o), X, RNG(o.x + 7));
          else if (o.k === "piso") poePiso(c, o, X, s, E);
          else if (o.k === "escada") { const e = E.find((q) => q.o === o); ANDAR.escada(c, RNG(o.x + 5), { fx: X + e.fx, tx: X + e.tx, yb: e.yb, yt: e.yt, n: e.deg }, { mat: o.t, cor: o.cor, grade: o.grade, cheia: o.cheia }); }
          else if (o.k === "luz") poeLuz(c, o, X, tetoEm(s, o.x, o.y));
        }
      };
      T.draw = (c, R2, r, m) => {
        if (B) B.draw(c, R2, r, m); else desenhaSala(s, c, R2, r);
        if (!soBase) T.pecas(c, r.x0);
      };
      ZONES[k] = T;
      chs.push(k);
    });
    let m;
    const fim = (id, l) => (LEVELS.find((q) => q.id === id) || lv).ends[l];
    try {
      m = genLevelZ({ id: ID, name: j.nome.toUpperCase(), sub: j.sub, seed: j.semente, dark: lv.dark, amb: lv.amb, mood: lv.mood, grade: lv.grade, skyDraw: lv.skyDraw, zones: chs, start: j.inicio, merchant: [], doors: j.portas.map((d) => ({ k: d.tipo, col: d.cor, sign: d.placa || void 0 })), ends: [fim(j.pontas[0], 0), fim(j.pontas[1], 1)], npcs: [] });
    } finally { for (const k of chs) delete ZONES[k]; }
    m.criador = autor;
    m.soltos = [];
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
      const r = m.rooms[i], X = r.x0;
      andares(m, r, s);
      r.t = s.base || chaoDe(s.chao.tipo)[4];
      s.itens.forEach((o, item) => {
        const y = o.y == null ? G0 : cai(o) ? o.y : assenta(s, o), solta = (fig, f) => m.soltos.push({ k: o.k, pe: y + pe(o), x: X + o.x, y, w: f.w, q: o.q, vira: o.vira, x0: o.k === "obj" ? X + o.x - f.w / 2 : X + o.x - 14 + f.ox, y0: o.k === "obj" ? topoObj(o, f) : y + f.oy, fig });
        if (o.k === "obj" && o.q) solta(() => figObj(o), figObj(o));
        else if (o.k === "perk") { const id = o.t || sobra.shift(); if (id) { m.perks.push({ id, x: X + o.x - 14, y, room: i, item, solto: o.q ? 1 : 0 }); if (o.q) { const g = () => recorta("perk|" + id + "|" + DRAW_PERIOD, 160, 260, 60, 200, (c) => perkMachine(c, RNG(o.x), 60, 200, id)); solta(g, g()); } } }
        else if (o.k === "arma") {
          const id = o.t || (i === S0 ? "shotgun" : R.p(WALL_GUNS[Math.min(4, Math.max(0, r.dist - 1))])), G = larguraArma(id), bh = G.h * G.sc + 30, lo = tetoEm(s, o.x, y - 40) + 12;
          m.buys.push({ w: id, x: X + o.x, y, cx: X + o.x - Math.round(G.w * G.sc / 2), cy: o.cy || Math.max(s.fora ? 60 : lo, (y < G0 ? y - 8 : 266) - bh + 7), price: o.preco || precoArma(id), room: i, item });
        } else if (o.k === "loja") { r.stall = X + o.x - 42; m.stallSpots.push({ room: i, x: r.stall, y, q: o.q || 0, pw: papLado(s, o) }); if (m.lojaSalas.indexOf(i) < 0) m.lojaSalas.push(i); }
        else if (o.k === "geladeira" && !caixa) caixa = { x: X + o.x - BOX_W / 2, y, q: o.q || 0, room: i };
      });
    });
    if (caixa) { m.box = { x: caixa.x, y: caixa.y, q: caixa.q }; m.boxFixo = 1; m.boxSala = caixa.room; }
    else m.box = { x: m.rooms[S0].fx(0.2), y: G0 };
    return m;
  }
  /** De que lado da loja a mesa de upgrade cabe pisando no mesmo andar: 1 direita, 0 esquerda. */
  function papLado(s, o) { const ok = (a) => a - 26 >= 0 && a + 26 <= s.w && [a - 20, a + 20].every((x) => pisos(s, x, o).some((y) => Math.abs(y - o.y) < 3)); return ok(o.x + 86) || !ok(o.x - 74) ? 1 : 0; }
  // atrás -> frente: prédio, parede, piso, escada, plataforma, móvel. o.z empurra a peça camadas para trás ou para a frente
  const peso = (o) => (o.k === "obj" ? O[o.t].tras ? 0 : O[o.t].atras ? 1 : O[o.t].parede ? 2 : O[o.t].soChao ? 3 : 8 : o.k === "luz" ? 4 : o.k === "piso" ? 5 : o.k === "escada" ? 6 : o.k === "plat" ? 7 : 9) + (o.z || 0) * 10;
  const ordem = (L) => L.map((o, i) => [peso(o), i, o]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((q) => q[2]);
  /** Onde se pisa em x: [altura, ...] de cima para baixo. soTeto: só o que serve de teto (andar e laje). */
  function pisos(s, x, menos, soTeto) {
    const out = soTeto ? [] : [G0], T = s.base && ZONES[s.base];
    if (T && T.up && x >= T.up.x0 && x <= T.up.x1) out.push(UP);
    if (!soTeto) for (const p of T && T.plats || []) if (x >= p[0] && x <= p[1]) out.push(p[2]);
    for (const o of s.itens) {
      if (o === menos) continue;
      if ((o.k === "piso" || o.k === "plat" && !soTeto) && Math.abs(x - o.x) <= o.w / 2) out.push(o.y);
      if (!soTeto && o.k === "obj" && O[o.t].topo && Math.abs(x - o.x) <= figObj(o).w / 2) out.push(o.y - O[o.t].topo);
    }
    return out.sort((p, q) => p - q);
  }
  /** Altura em que o item pisa de verdade: a pedida, se tiver piso ali; senão cai no que houver embaixo. */
  const assenta = (s, o) => pisos(s, o.x, o).find((y) => y >= o.y - 4);
  const peDaPlat = (s, o) => { const L = pisos(s, o.x, o).filter((y) => y > o.y + 4); const f = L.find((y) => y === G0 || s.itens.some((q) => q.k === "piso" && q.y === y) || y === UP); return f == null ? G0 : f; };
  function poePiso(c, o, X, s, E) {
    const a = Math.round(X + o.x - o.w / 2), b = Math.round(X + o.x + o.w / 2);
    // escada que atravessa este piso (chega num andar mais alto) ou que chega no meio dele abre um vão
    const vaos = E.filter((e) => e.yt <= o.y + 3 && e.yb > o.y + 4 && Math.min(e.fx, e.tx) < o.x + o.w / 2 - 6 && Math.max(e.fx, e.tx) > o.x - o.w / 2 + 6).map((e) => { const h = (y) => e.fx + e.dir * (e.yb - y) / (e.yb - e.yt) * e.run, p = h(Math.min(e.yb, o.y + 62)), q = h(o.y); return [Math.round(X + Math.min(p, q)), Math.round(X + Math.max(p, q))]; });
    if (o.pilar) { const n = Math.max(1, Math.round(o.w / 170)); for (let k = 0; k <= n; k++) { const x = clamp(a + (b - a) * k / n, a + 6, b - 6), pe = pisos(s, x - X, o).find((y) => y > o.y + 4); ANDAR.pilar(c, Math.round(x), o.y + ANDAR.H, pe == null ? G0 : pe, o.t, o.cor); } }
    ANDAR.piso(c, RNG(o.x * 3 + o.w), a, b, o.y, { mat: o.t, cor: o.cor, vaos });
    ANDAR.grade(c, a, b, o.y, o.grade);
  }
  /** Põe no mapa os pisos, plataformas, tampos e escadas do cômodo, com o caminho dos zumbis e parceiros entre eles. */
  function andares(m, r, s) {
    const X = r.x0, req = r.req, chao = m.floor, sup = m.plats.filter((p) => !p.st && p !== chao && p.x2 > r.x0 && p.x1 < r.x1 && p.x1 >= r.x0 - 20), novos = [];
    r.escs = []; r.andares = [];
    const soma = (a, b, y, andar) => {
      // piso encostado em outro da mesma altura vira um só: o caminho não quebra na emenda
      for (;;) {
        const q = sup.find((p) => Math.abs(p.y - y) < 1 && p.x1 <= b + 4 && p.x2 >= a - 4);
        if (!q) break;
        a = Math.min(a, q.x1); b = Math.max(b, q.x2); andar = andar || q.andar;
        if (novos.indexOf(q) < 0) { q.x1 = a; q.x2 = b; q.andar = andar; return q; }
        sup.splice(sup.indexOf(q), 1); novos.splice(novos.indexOf(q), 1);
      }
      const p = { x1: a, x2: b, y, ow: 1, req, andar };
      sup.push(p); novos.push(p);
      return p;
    };
    for (const o of s.itens) {
      if (o.k === "piso") { soma(X + o.x - o.w / 2, X + o.x + o.w / 2, o.y, 1); r.andares.push({ x0: X + o.x - o.w / 2, x1: X + o.x + o.w / 2, y: o.y }); }
      else if (o.k === "plat") soma(X + o.x - o.w / 2, X + o.x + o.w / 2, o.y, 0);
      else if (o.k === "obj" && O[o.t].topo) { const f = figObj(o); soma(X + o.x - f.w / 2 + 2, X + o.x + f.w / 2 - 2, o.y - O[o.t].topo, 0); }
    }
    m.plats.push(...novos);
    for (const e of escadas(s)) {
      const fx = X + e.fx, tx = X + e.tx, dir = e.dir, rh = (e.yb - e.yt) / e.deg, tw = e.run / e.deg, xb = fx + dir * tw / 2, xt = tx - dir * tw / 2, y0 = e.yb - rh, inc = (y0 - e.yt) / Math.max(1, Math.abs(xt - xb));
      const sp = dir > 0 ? { x1: xb, x2: xt, y: y0, s: -inc } : { x1: xt, x2: xb, y: e.yt, s: inc };
      Object.assign(sp, { ow: 1, st: 1, req });
      const pe = e.yb === G0 ? chao : sup.filter((p) => Math.abs(p.y - e.yb) < 3 && fx >= p.x1 - 6 && fx <= p.x2 + 6)[0] || chao, topo = sup.find((p) => Math.abs(p.y - e.yt) < 4 && tx >= p.x1 - 14 && tx <= p.x2 + 14);
      m.plats.push(sp);
      r.escs.push({ fx, tx, dir, n: e.deg, run: e.run, yb: e.yb, yt: e.yt, sp });
      m.links.push({ x: xb + dir * Math.min(9, tw), loP: pe, hiP: sp, mount: 1, dir, req });
      if (topo) { topo.x1 = Math.min(topo.x1, xt); topo.x2 = Math.max(topo.x2, xt); m.links.push({ x: xt, loP: sp, hiP: topo, walk: 1, dir, req }); }
      if (e.yb === G0) m.openings.push({ x: Math.min(fx, tx), y: e.yt, w: e.run, h: e.yb - e.yt, kind: "escada", barr: false, room: r.i });
    }
    // por onde o zumbi sobe pulando: do chão ou de um piso mais baixo que ele alcance
    for (const q of novos) for (const a of [chao].concat(sup)) if (a.y > q.y + 4 && a.y - q.y <= 80) for (const x of [q.x1 + 10, q.x2 - 10]) if (x > Math.max(a.x1, r.x0) + 4 && x < Math.min(a.x2, r.x1) - 4) m.links.push({ x: Math.round(x), lo: a.y, hi: q.y, loP: a, hiP: q, req });
  }
  /** Altura do andar (ou do chão) logo abaixo de um ponto do mapa pronto. */
  function pisoAbaixo(m, x, y) { let b = G0; for (const r of m.rooms) if (x >= r.x0 && x <= r.x1) { if (r.up && x >= r.up.x0 && x <= r.up.x1 && UP >= y - 6) b = Math.min(b, UP); for (const q of r.andares || []) if (x >= q.x0 && x <= q.x1 && q.y >= y - 6) b = Math.min(b, q.y); } return b; }
  /** Pisos onde dá para chegar andando, por escada ou pulando, saindo do chão. */
  function alcanca(m) {
    const ok = new Set([m.floor]), L = m.links.map((l) => [l.loP || m.plats.find((p) => !p.st && l.x >= p.x1 && l.x <= p.x2 && Math.abs(p.y - l.lo) < 3), l.hiP || m.plats.find((p) => !p.st && l.x >= p.x1 && l.x <= p.x2 && Math.abs(p.y - l.hi) < 3)]).filter((q) => q[0] && q[1]);
    for (let n = -1; n !== ok.size;) { n = ok.size; for (const [a, b] of L) if (ok.has(a)) ok.add(b); }
    return ok;
  }

  // ---------------------------------------------------------------- conferência
  /** Confere se dá para jogar. Devolve [{ nivel: "erro"|"aviso", sala, item, msg }]. Erro impede publicar, aviso só alerta. */
  function confere(j) {
    const out = [], E = (sala, item, msg) => out.push({ nivel: "erro", sala, item, msg }), A = (sala, item, msg) => out.push({ nivel: "aviso", sala, item, msg });
    let m;
    try { m = compila(j); } catch (e) { E(-1, -1, "O mapa não monta: " + e.message); return out; }
    j = Object.assign({}, j, { salas: j.salas.map(assentada) }); // vale onde a peça para, não onde ela foi solta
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
    const vistos = {}, pode = alcanca(m);
    if (m.w > LIM.pesado) A(-1, -1, "Mapa muito comprido (" + m.w + " px). No PC roda; celular fraco e iPhone podem não abrir.");
    j.salas.forEach((s, i) => {
      const r = m.rooms[i], nome = s.nome, Eb = s.base && ZONES[s.base].stair, esc = escadas(s).filter((e) => e.yb === G0).map((e) => [Math.min(e.fx, e.tx), Math.max(e.fx, e.tx)]).concat(Eb ? [[Math.min(Eb.foot, Eb.top), Math.max(Eb.foot, Eb.top)]] : []);
      if (!s.itens.some((o) => o.k === "saida" || o.k === "teto") && i !== j.inicio && i > 0 && i < j.salas.length - 1) A(i, -1, nome + ": nenhuma saída de zumbi aqui, fica um cômodo parado.");
      if (s.itens.length > Math.max(60, s.w / 9)) A(i, -1, nome + ": muita coisa num cômodo só pode pesar no celular.");
      if (!s.base && !s.fora && !s.itens.some((o) => o.k === "luz")) A(i, -1, nome + ": sem luz. De noite vai ficar um breu.");
      // o que o jogador usa ou o zumbi atravessa não pode ficar um em cima do outro
      const caixas = [];
      s.itens.forEach((o, n) => {
        const y = o.y != null && o.k !== "obj" ? assenta(s, o) : G0;
        let mw = 0, nm = "";
        if (o.k === "perk") { mw = 24; nm = "a máquina de perk"; if (o.t) { if (vistos[o.t]) A(i, n, nome + ": " + PERKS[o.t].name + " aparece mais de uma vez no mapa."); vistos[o.t] = 1; } }
        else if (o.k === "arma") { const G = larguraArma(o.t || "shotgun"); mw = G.w * G.sc / 2 + 8; nm = "a arma de parede"; }
        else if (o.k === "saida") { mw = 18; nm = "a saída de zumbi"; }
        else if (o.k === "geladeira") { mw = BOX_W / 2; nm = "a geladeira"; }
        else if (o.k === "loja") { mw = 44; nm = "a loja"; }
        if (o.k === "obj" && !O[o.t].parede && !O[o.t].tras && !O[o.t].atras && !O[o.t].soChao && pisos(s, o.x, o).indexOf(o.y) >= 0) { caixas.push({ a: o.x - figObj(o).w / 2 + 3, b: o.x + figObj(o).w / 2 - 3, u: o.y, nm: "a peça " + O[o.t].nome, n, obj: 1 }); return; }
        if (!mw) return;
        if (o.x - mw < 0 || o.x + mw > s.w) (o.k === "saida" ? E : A)(i, n, nome + ": " + nm + " está colada na parede do cômodo.");
        if (y === G0 && esc.some((e) => o.x + mw > e[0] && o.x - mw < e[1])) A(i, n, nome + ": " + nm + " está atrás da escada.");
        if (o.k !== "saida" && y === G0) for (const d of m.doors) if (Math.abs(d.x - r.x0 - o.x) < mw + 22) A(i, n, nome + ": " + nm + " está perto demais da porta.");
        caixas.push({ a: o.x - mw, b: o.x + mw, u: y, nm, n });
      });
      for (let a = 0; a < caixas.length; a++) for (let b = a + 1; b < caixas.length; b++) { const p = caixas[a], q = caixas[b]; if (!(p.obj && q.obj) && p.u === q.u && p.a < q.b - 2 && p.b > q.a + 2) A(i, q.n, nome + ": " + q.nm + " está em cima d" + p.nm.slice(0, 1) + p.nm.slice(1) + "."); }
      // andar e plataforma: tem como chegar?
      s.itens.forEach((o, n) => {
        if (o.k === "escada") { if (!escadas(s).find((e) => e.o === o).chega) A(i, n, nome + ": o topo da escada não chega em nenhum andar. Encoste nele."); if (o.w < (G0 - o.y) * 0.55) A(i, n, nome + ": escada muito em pé. Estique um pouco."); }
        if (o.k !== "plat" && o.k !== "piso") return;
        const X = r.x0 + o.x, p = m.plats.find((q) => !q.st && Math.abs(q.y - o.y) < 1 && X >= q.x1 && X <= q.x2);
        if (p && !pode.has(p)) A(i, n, nome + (o.k === "piso" ? ": ninguém chega nesse andar. Ponha uma escada." : ": ninguém alcança essa plataforma. Baixe ou ponha um degrau até " + PULO + " px abaixo."));
      });
    });
    if (!m.boxFixo && !m.rooms.some((r) => freeFloorSlots(m, r.i).length)) E(-1, -1, "Não sobrou chão livre para a geladeira. Tire móveis ou marque o lugar dela.");
    if (!m.stallSpots.length && !m.rooms.some((r) => stallSlots(m, r.i, 0, 0).length)) E(-1, -1, "Não sobrou chão livre para a loja. Tire móveis de algum cômodo.");
    if (JSON.stringify(j).length > LIM.json) E(-1, -1, "O arquivo ficou grande demais. Tire alguns enfeites.");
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
    const m = MAPS[mi], K = ["mi", "zs", "player", "bars", "opened", "box", "pows", "dyn", "parts", "projs", "tracers", "stall", "period", "mode", "queda0"], bak = {}, cam = S.cam.x;
    for (const k of K) bak[k] = S[k];
    S.period = per || "noite";
    buildMap(mi);
    const [c, x] = mkCanvas(VW, VH), save = [low, g];
    Object.assign(S, { mi, zs: [], player: null, bars: m.barricades.map((b) => Object.assign({}, b, { planks: 6, max: 6 })), opened: {}, box: { state: "static", t: 0 }, pows: [], parts: [], projs: [], tracers: [], stall: null, queda0: -1e4 }); // a foto é de depois da queda
    S.dyn = m.dynp.map((d) => Object.assign({}, d, { hp: 1, broken: Array(d.n || 0).fill(0), tip: 0 }));
    const l = m.criador && m.stallSpots[0];
    if (l) S.stall = { room: l.room, x: l.x, y: l.y, open: 1, target: 1, pw: l.pw };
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

  // ---------------------------------------------------------------- cômodos guardados para usar em outro mapa
  const MEUS = {
    le() { try { const L = JSON.parse(localStorage.getItem("qz_comodos") || "[]"); return Array.isArray(L) ? L.map((s) => { try { return limpaSala(s); } catch (e) { return null; } }).filter(Boolean) : []; } catch (e) { return []; } },
    grava(L) { try { localStorage.setItem("qz_comodos", JSON.stringify(L.slice(0, 60))); return true; } catch (e) { return false; } }
  };

  return { ID, LIM, PULO, VIS, FUNDOS, CHAOS, chaoDe, PAREDE_D, PAREDE_F, PORTAS, SAIDAS, FRENTES, EXPL, PLATS, MATS, GRADES, FIOS, CATS, O, def, PRONTOS, GUARDA, MEUS, ACESSO, ST,
    limpa, limpaItem, limpaSala, daCampanha, comeco, salaNova, itensDe, compila, confere, instala, quadro, testa, online, previa, saiu, chips, armas, precoArma, larguraArma, novoId, idSala,
    pisos, assenta, pisoAbaixo, escadas, tetoEm, altura, cai, pe, pousos, paradas, altura0, drawSoltos, sacode, peDaPlat, figObj, topoObj, poeObj, penduraObj, poePlat, poePiso, poeLuz, poeFio, texChao, texPronto, folhaChao, recorta, ordem, el, set soBase(v) { soBase = v; } };
})();
