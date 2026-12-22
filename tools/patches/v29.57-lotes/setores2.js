/* CEN v29.57: cômodos prontos (interiores com variações, adega, fluxo, esporte) e os Setores 01 a 04 nos 4 estados.
   Todo setor tem 3 lugares de loja e as 9 máquinas de perk. Cada cômodo é uma fila da esquerda para a direita: a largura sai da soma das peças. */
(() => {
  const JOGO = { loja: 172, perk: 44, arma: 76, geladeira: 84, saida: 74, expl: 26 };
  /**
   * Monta um cômodo a partir de uma fila.
   * Item da fila: número = vão livre; "!loja", "!perk", "!arma:shotgun", "!saida:door", "!expl:gas" = coisa do jogo;
   * "id" ou ["id", {campos}, [["id de parede", y, {campos}], ...]] = peça no chão com enfeites na parede em cima dela.
   */
  function comodo(nome, o, fila) {
    const itens = [], vaos = [];
    let x = o.fora ? 60 : 50, n = 7;
    const peca = (t, X, y, m) => { const D = MAPA.O[t], q = { k: "obj", t, x: Math.round(X), y, s: 3 + (n = n * 31 % 887) }; for (const c of ["w", "h", "cor", "cor2", "txt"]) if (D[c] != null) q[c] = D[c]; if (D.linha) { q.dy = 0; q.bar = 10; } return Object.assign(q, m); };
    const larg = (q) => MAPA.O[q.t].linha ? q.w : MAPA.figObj(q).w;
    const cima = (L, X) => { for (const [t, y, m, dx] of L || []) itens.push(t === "luz" ? { k: "luz", t: m || "lampada", x: Math.round(X + (dx || 0)), y } : peca(t, X + (dx || 0), y, m)); };
    for (const f of fila) {
      if (typeof f === "number") { if (f >= 40) vaos.push(x + f / 2); x += f; continue; }
      const [t, m, L] = Array.isArray(f) ? f : [f];
      if (t[0] === "!") { const [k, id] = t.slice(1).split(":"), w = JOGO[k]; itens.push(Object.assign({ k, x: Math.round(x + (k === "loja" ? 50 : w / 2)) }, k === "loja" || k === "geladeira" ? null : { t: id || "" }, k === "expl" ? { y: G0 } : null, m)); cima(L, x + w / 2); x += w + 6; continue; }
      const q = peca(t, 0, G0, m), w = larg(q);
      q.x = Math.round(x + w / 2); itens.push(q); cima(L, q.x); x += w + 6;
    }
    const w = Math.round(x + (o.fora ? 60 : 50));
    const s = { nome, w, est: "a", parede: o.parede, chao: o.chao, itens: [], _vaos: vaos };
    if (o.fora) s.fora = 1;
    if (o.fundo) s.fundo = o.fundo;
    if (o.fd) s.fd = o.fd;
    // enfeites que atravessam o cômodo inteiro, atrás da mobília
    for (const [t, y, m] of o.geral || []) s.itens.push(peca(t, w / 2, y, Object.assign({ w: w - (o.fora ? 0 : 60) }, m)));
    for (const [t, f, y, m] of o.pontos || []) s.itens.push(t === "luz" ? { k: "luz", t: m || "lampada", x: Math.round(w * f), y } : peca(t, w * f, y, m));
    s.itens.push(...itens);
    return s;
  }
  const RB = (cor, r1, r2, rodape = 34) => ({ tipo: "reboco", cor, rodape: r1 ? rodape : 0, r1: r1 || "#e9edf2", r2: r2 || r1 || "#6d9cc7" }), LS = (cor, r1, r2) => ({ tipo: "listras", cor, rodape: r1 ? 30 : 0, r1: r1 || "#e9edf2", r2: r2 || "#6d9cc7" }), AZ = (cor, r1, r2) => ({ tipo: "azulejo", cor, rodape: 0, r1: r1 || "#e9edf2", r2: r2 || "#6d9cc7" });
  const CH = (tipo, cor, cor2) => Object.assign({ tipo }, cor ? { cor, cor2 } : null), G2 = [["luz", 0.25, 150], ["luz", 0.72, 150]];

  // ================================================================ interiores, com variações
  const C = {
    salaFamilia: () => comodo("SALA DA FAMÍLIA", { parede: RB("#c9a86a", "#8a5a34", "#7a4c2a"), chao: CH("ceramica"), pontos: G2 }, ["!saida:door", 10, ["estante"], 14, ["sofa-3", 0, [["retratos", 160]]], ["abajur"], 40, "!perk", ["tv-tubo", 0, [["quadro", 170]]], 50, "!loja", "!arma", ["poltrona", { vira: 1 }, [["oratorio", 176]]], 12, "!saida:window"]),
    salaAzul: () => comodo("SALA AZUL", { parede: RB("#6f97b0", "#e6e0d0", "#d8d0bc"), chao: CH("taco"), pontos: G2 }, ["!saida:window", 8, ["tv-parede", { cor: "#17181d" }], 60, ["sofa-3", { cor: "#8a2f3a" }, [["cortina", 142]]], "!perk", 40, ["mesa-centro"], 46, "!perk", ["som-antigo", 0, [["poster", 170]]], 30, "!arma", ["cadeira-fio", { vira: 1 }], 10, "!saida:door"]),
    salaPapel: () => comodo("SALA DA VÓ", { parede: LS("#a8745a", "#6a4028", "#5a3420"), chao: CH("wood"), pontos: G2 }, ["!saida:door", 8, ["poltrona", { cor: "#3f6a4e" }, [["relogio", 170]]], ["abajur"], 40, ["oratorio", { y: 170 }], "!loja", 30, ["estante"], 44, "!perk", ["cadeira-fio", { cor: "#c0562a" }, [["retratos", 150]]], ["v-ventilador", { y: 92 }], 12, "!saida:window"]),
    cozinhaBranca: () => comodo("COZINHA", { parede: AZ("#e6e4dc"), chao: CH("checker"), pontos: G2 }, ["!saida:door", 8, "geladeira-imas", ["pia-azulejo", 0, [["armario-aereo", 150]]], ["fogao-4", 0, [["panelas-parede", 180]]], 44, "!perk", ["mesa-formica", 0, [["calendario", 170]]], 44, "!perk", ["filtro-barro"], ["fruteira", 0, [["prateleira-potes", 158]]], 40, "!loja", 14, "!saida:window"]),
    cozinhaAmarela: () => comodo("COZINHA AMARELA", { parede: RB("#d8b04a", "#e9e4d2", "#c0a878", 60), chao: CH("hidraulico"), pontos: G2 }, ["!saida:window", 10, ["pia-azulejo", 0, [["armario-aereo", 146, { cor: "#7a9a8a" }]]], ["fogao-4"], ["geladeira-imas", { cor: "#8ab0a0" }], 50, "!arma", "!perk", 40, ["balcao-americano", 0, [["panelas-parede", 160]]], 40, "!perk", ["mesa-formica", { cor: "#3f7a4e" }], 10, "!saida:door"]),
    quartoCasal: () => comodo("QUARTO DO CASAL", { parede: RB("#a8849a", "#6a4a5a", "#5a3a4a"), chao: CH("wood"), pontos: G2 }, ["!saida:window", 10, ["roupeiro"], 12, ["cama-casal", 0, [["cortina", 132, { cor: "#8a5a8a" }]]], ["comoda"], 44, "!perk", ["berco", 0, [["retratos", 160]]], 44, "!loja", 30, ["ventilador-coluna"], ["mala"], 10, "!saida:door"]),
    quartoCriancas: () => comodo("QUARTO DAS CRIANÇAS", { parede: RB("#7ab09a", "#e8dcb8", "#d8c89a"), chao: CH("ceramica"), pontos: G2 }, ["!saida:door", 10, ["beliche"], 12, ["escrivaninha", 0, [["pipa", 160]]], 44, "!perk", "bola", ["comoda", { cor: "#d8a05a" }], 40, "!perk", ["cama-solteiro", 0, [["quadro", 168]]], 40, "!arma", 10, "!saida:window"]),
    quartoJovem: () => comodo("QUARTO DO MLK", { parede: { tipo: "tijolo", cor: "#a8583a", rodape: 0, r1: "#e9edf2", r2: "#6d9cc7" }, chao: CH("concrete"), pontos: G2, geral: [["led", 96, { cor: "#b06bff" }]] }, ["!saida:hole", 10, ["colchao-chao", 0, [["poster", 170], ["tag-z", 190, 0, 60]]], ["ventilador-coluna"], 44, "!perk", ["escrivaninha"], ["skate"], 44, "!arma", ["arara"], "!perk", 40, ["caixas-som", 0, [["poster", 164, { cor: "#3f74b0" }]]], 10, "!saida:window"]),
    banheiro: () => comodo("BANHEIRO", { parede: AZ("#a8c8c4"), chao: CH("tile"), pontos: [["luz", 0.5, 150]] }, ["!saida:window", 8, ["box-banho"], 10, ["privada"], ["pia-coluna", 0, [["espelho-banho", 200]]], 40, "!perk", ["toalheiro", { y: 210 }], ["cesto-roupa"], 40, "!perk", 10, "!saida:door"]),
    lavanderia: () => comodo("ÁREA DE SERVIÇO", { parede: RB("#b8b4a6", "#d8dcdc", "#9ab0b4", 70), chao: CH("tile"), pontos: G2 }, ["!saida:window", 8, ["tanque"], "tanquinho", ["lava-frontal", 0, [["limpeza", 190]]], 40, "!perk", ["tabua-passar"], "cesto-roupa", 40, "!loja", 20, ["vassouras"], ["varal-chao"], "botijao", "!geladeira", 10, "!saida:door"]),
    laje: () => comodo("LAJE", { fora: 1, parede: { tipo: "nada" }, chao: CH("concrete"), fundo: "favela", fd: { longe: "morros", meio: "morro", perto: "lajes" } }, ["!saida:cercado", 8, ["caixa-dagua"], ["v-roupa-vento", { y: 214 }], "!perk", 40, ["churrasco-tambor"], ["mesa-plastico"], ["cadeira-plastico", { vira: 1 }], 44, "!loja", 20, ["v-bandeira"], "!arma", 40, ["piscina"], ["cadeira-praia"], 40, "!perk", ["parabolica", { y: 250 }], 10, "!saida:cercado"]),
    // ------------------------------------------------------------ adega
    adegaRua: () => comodo("FRENTE DA ADEGA", { fora: 1, parede: { tipo: "nada" }, chao: CH("asphalt"), fundo: "favela", geral: [["calcada", G0]], pontos: [["poste-trafo", 0.335, WB], ["poste-trafo", 0.8, WB], ["fiacao-poste", 0.567, 86, { w: 560, bar: 26 }]] }, [["muro-chapisco", { w: 90, h: 96 }], ["adega", { w: 210 }], ["casa-pintada", { w: 170 }], ["muro-chapisco", { w: 430, h: 92, cor: "#8a7a86" }], ["sobrado", { w: 170, h: 206 }]]),
    adegaSalao: () => comodo("SALÃO", { parede: RB("#4a2f42", "#ece6d8", "#8a2420"), chao: CH("checker"), geral: [["led", 92, { cor: "#ff3d8b" }]], pontos: G2.concat([["luz", 0.48, 150]]) }, ["!saida:door", 8, ["parede-bebidas", { w: 120 }], ["balcao-adega", { w: 150 }, [["copos-teto", 120, { w: 110 }], ["luminoso-bebida", 168]]], ["geladeira-dupla"], ["geladeira-dupla", { cor: "#3f74b0", txt: "ENERGY" }], 44, "!perk", ["mesa-bistro", 0, [["tv-jogo", 150]]], ["banqueta-alta"], 40, "!loja", 14, ["ilha-gelo"], "!perk", 40, ["vitrine-doces", 0, [["quadro-fiado", 176]]], "!arma:shotgun", ["mesa-bistro", 0, [["neon", 166, { txt: "GELADA" }]]], ["banqueta-alta", { cor: "#d9a52e" }], 14, "!saida:window"]),
    adegaDeposito: () => comodo("DEPÓSITO", { parede: { tipo: "cimento", cor: "#77736c", rodape: 0, r1: "#e9edf2", r2: "#6d9cc7" }, chao: CH("concrete"), pontos: [["v-luz-piscando", 0.3, 150], ["luz", 0.66, 150]] }, ["!saida:shutter", 10, ["fardos"], ["engradado-vazio"], ["barril-chopp"], ["barril-chopp"], 44, "!perk", ["prateleira"], 40, "!loja", 20, ["fardos"], "!perk", 40, "!arma", "!perk", ["engradado-vazio", { cor: "#c0262a" }], ["freezer-horizontal", { txt: "GELO" }], 40, "!geladeira", 12, "!saida:hole"]),
    adegaCamarote: () => comodo("CAMAROTE", { parede: { tipo: "madeira", cor: "#5a3a2c", rodape: 0, r1: "#e9edf2", r2: "#6d9cc7" }, chao: CH("carpete"), geral: [["led", 94, { cor: "#b06bff" }]], pontos: [["globo", 0.5, 104], ["luz", 0.2, 150], ["luz", 0.8, 150]] }, ["!saida:door", 10, ["sofa-capitone", 0, [["neon", 176, { txt: "CAMAROTE", cor: "#b06bff" }]]], ["mesa-baixa"], 40, "!perk", ["sofa-capitone", { cor: "#1a3a4a" }, [["escudo-time", 170]]], 40, "!loja", 14, ["jukebox"], "!perk", 40, ["chopeira", { cor: "#d9a52e" }], "!arma", ["mesa-bistro"], ["banqueta-alta"], 12, "!saida:window"]),
    // ------------------------------------------------------------ fluxo
    fluxoRua: () => comodo("RUA DO FLUXO", { fora: 1, parede: { tipo: "nada" }, chao: CH("asphalt"), fundo: "baile", fd: { longe: "favelona", meio: "morro", perto: "baile" }, geral: [["calcada", G0], ["copos-chao", G0, { w: 600 }]], pontos: [["v-laser", 0.2, 96], ["v-laser", 0.72, 96], ["faixa-baile", 0.42, 150, { txt: "HOJE TEM FLUXO", w: 200 }], ["trelica-luz", 0.2, 92, { w: 220 }], ["trelica-luz", 0.72, 92, { w: 260 }]] }, ["!saida:tapume", 6, ["paredao-gigante"], ["mesa-dj"], ["paredao-gigante", { cor: "#3ee6ff", txt: "TREMEDÃO" }], 40, "!perk", ["tenda-fluxo"], 20, "!loja", 14, ["carro-som"], ["moto-grau"], 44, "!perk", ["carrinho-churros"], "!arma", 40, ["bar-caixote"], ["isopor"], ["torre-som"], "!perk", 44, ["kombi-lanche"], ["moto-esporte", { vira: 1 }], ["scooter"], 30, "!geladeira", 10, "!saida:portao"]),
    fluxoEstac: () => comodo("ESTACIONAMENTO", { fora: 1, parede: { tipo: "muro", cor: "#8a7a70" }, chao: CH("rua"), fundo: "favela", pontos: [["grafite", 0.35, 236], ["tag-z", 0.6, 240]] }, ["!saida:quebrado", 8, ["carro-rebaixado"], ["carro-hatch"], 40, "!perk", ["moto-trabalho"], ["moto-desmontada"], 40, "!loja", 20, ["v-tambor-fogo"], "!arma", "!perk", 44, ["carro-som", { cor: "#3f74b0", vira: 1 }], ["pneus"], "!expl:gas", 10, "!saida:portao"]),
    fluxoPalco: () => comodo("PRAÇA DO BAILE", { fora: 1, parede: { tipo: "grade" }, chao: CH("concrete"), fundo: "baile", fd: { longe: "morros", meio: "conjunto", perto: "sobrados" }, pontos: [["telao", 0.3, 130, { w: 170 }], ["v-holofote", 0.6, 100]] }, ["!saida:rasgo", 8, ["strobo-tripe"], ["palco", { w: 220 }], ["caixa-sub"], ["torre-som"], 40, "!perk", ["grade-contencao"], 40, "!loja", 14, ["canhao-luz"], "!perk", 40, ["tenda-fluxo", { cor: "#3f74b0", txt: "ÁGUA E GELO" }], "!arma", ["isopor"], "!perk", 12, "!saida:rasgo"]),
    // ------------------------------------------------------------ esporte e lazer
    campinho: () => comodo("CAMPINHO", { fora: 1, parede: { tipo: "grade" }, chao: CH("dirt"), fundo: "favela", fd: { longe: "morros", meio: "barranco", perto: "arvores" }, pontos: [["refletor-quadra", 0.36, G0]] }, ["!saida:rasgo", 8, ["trave", { w: 150 }], "bola", 44, "!perk", ["placar"], ["banco-reserva"], 44, "!loja", 20, ["arquibancada", { w: 220 }, [["camisas-varal", 200]]], "!perk", 40, "!arma", ["cones-treino"], ["trave", { w: 110 }], 10, "!saida:mato"]),
    academia: () => comodo("ACADEMIA DA LAJE", { parede: { tipo: "tijolo", cor: "#9a5a40", rodape: 0, r1: "#e9edf2", r2: "#6d9cc7" }, chao: CH("concrete"), pontos: G2 }, ["!saida:hole", 10, ["supino"], ["halteres", 0, [["espelho", 170]]], 40, "!perk", ["barra-fixa"], ["saco-pancada", { y: 200 }], 44, "!loja", 14, ["ping-pong", { cor: "#3f7a4e" }], "!perk", 40, "!arma", ["bebedouro"], 10, "!saida:window"]),
    pracinha: () => comodo("PRACINHA", { fora: 1, parede: { tipo: "muro", cor: "#b8a88a" }, chao: CH("wave"), fundo: "praca", fd: { longe: "morros", meio: "morro", perto: "arvores" }, pontos: [["mural-morro", 0.5, 220]] }, ["!saida:mato", 8, ["escorregador"], ["gangorra"], 44, "!perk", ["gira-gira"], ["banco-concreto"], 40, "!loja", 14, ["bebedouro-praca"], ["rampa-skate"], "!perk", 44, ["cesta-basquete"], "!arma", ["mesa-domino-rua"], ["arvore"], 10, "!saida:quebrado"])
  };
  // a frente da adega é feita de fachadas: o que é do jogo fica na frente do muro, com posição própria
  const frente = C.adegaRua;
  C.adegaRua = () => { const s = frente(); const at = (t) => s.itens.filter((q) => q.t === t).pop().x, m = at("muro-chapisco"); s.itens.push({ k: "saida", t: "portao", x: 105 }, { k: "teto", t: "alley", x: s.w - 30 > at("sobrado") + 100 ? s.w - 60 : at("sobrado") }, { k: "loja", x: m - 150 }, { k: "perk", t: "", x: m + 8 }, { k: "arma", t: "shotgun", x: m + 78 }, { k: "perk", t: "", x: m + 150 }); for (const [t, x, o] of [["mesa-plastico", at("adega") - 60], ["cadeira-plastico", at("adega") - 100], ["cavalete", at("adega") + 62, { txt: "CERVA GELADA 5" }], ["moto-trabalho", at("casa-pintada") + 20], ["placa-rua", at("casa-pintada") + 90, { txt: "RUA DO GELO" }]]) { const D = MAPA.O[t], q = { k: "obj", t, x, y: G0, s: 11 }; if (D.cor) q.cor = D.cor; if (D.txt != null) q.txt = D.txt; s.itens.push(Object.assign(q, o)); } return s; };

  // ================================================================ estados
  const solto = (t, x, y, m) => { const D = MAPA.O[t], q = { k: "obj", t, x, y, s: 5 + x % 700 }; for (const c of ["w", "h", "cor", "cor2", "txt"]) if (D[c] != null) q[c] = D[c]; return Object.assign(q, m); };
  /** Põe o cômodo no estado pedido: gasta as peças e espalha nos vãos livres o que aquele estado deixa para trás. */
  function noEstado(s, e) {
    const V = s._vaos || []; delete s._vaos; s.est = e;
    if (e === "a") return s;
    for (const q of s.itens) if (q.k === "obj") q.est = e;
    V.forEach((x, i) => {
      if (e === "b" && i % 2 === 0) s.itens.push(solto(i % 4 ? "sacolas" : "entulho", x, G0, { est: e, w: i % 4 ? void 0 : 40 }));
      if (e === "c") s.itens.push(i % 3 === 1 ? solto("sangue-parede", x, 226) : i % 3 === 2 ? solto("v-fogo", x, G0 - 28, { w: 22, h: 26 }) : solto("entulho", x, G0, { est: e, w: 40 }));
      if (e === "d") s.itens.push(solto("v-esporos", x, 226, { w: 90 }));
    });
    if (e === "b") s.itens.push(solto("v-poeira", s.w / 2, 130, { w: Math.min(900, s.w - 80) }));
    if (e === "d") s.itens.push(solto("v-neblina", s.w / 2, G0 - 26, { w: Math.min(3000, s.w - 60), cor: "#9ac08a" }));
    return s;
  }
  CEN.noEstado = noEstado;
  /** Deixa o mapa com 9 máquinas de perk: tira as que sobram dos cômodos que têm mais. */
  const nove = (salas) => { const n = (s) => s.itens.filter((q) => q.k === "perk").length; while (salas.reduce((a, s) => a + n(s), 0) > 9) { const s = salas.reduce((a, q) => n(q) >= n(a) ? q : a); s.itens.splice(s.itens.map((q) => q.k).lastIndexOf("perk"), 1); } return salas; };
  const mapa = (nome, sub, semente, visual, periodo, inicio, salas, portas) => (e = "a") => MAPA.limpa({ qzmapa: 2, id: MAPA.novoId(), nome, sub, semente, visual, periodo, inicio, salas: nove(salas.map((q) => noEstado(C[q](), e))), portas });

  // ---------------------------------------------------------------- Setor 01: a rua da v29.55 ganha a adega maior e a casa da vizinha
  const rua01 = CEN.mapa;
  CEN.mapa = (e = "a") => { const j = rua01(e); j.salas = [j.salas[0], noEstado(C.adegaSalao(), e), noEstado(C.salaFamilia(), e), noEstado(C.cozinhaBranca(), e), noEstado(C.laje(), e)]; j.portas = [{ tipo: "shutter", placa: "ADEGA" }, { tipo: "door", preco: 750 }, { tipo: "door" }, { tipo: "door", placa: "LAJE", preco: 1000 }]; nove(j.salas); return MAPA.limpa(j); };
  CEN.MAPAS = [
    { id: "s1", nome: "SETOR 01 · RUA RESIDENCIAL", mapa: CEN.mapa },
    { id: "s2", nome: "SETOR 02 · ADEGA", mapa: mapa("ADEGA DO MORRO", "Setor 02 da quebrada", 202, "adega", "noite", 0, ["adegaRua", "adegaSalao", "adegaDeposito", "adegaCamarote"], [{ tipo: "shutter", placa: "ADEGA" }, { tipo: "door", placa: "FUNDO", preco: 750 }, { tipo: "door", placa: "VIP", preco: 1250 }]) },
    { id: "s3", nome: "SETOR 03 · FLUXO", mapa: mapa("FLUXO DO MORRO", "Setor 03 da quebrada", 303, "adega", "noite", 1, ["fluxoEstac", "fluxoRua", "fluxoPalco", "campinho"], [{ tipo: "gate", preco: 750 }, { tipo: "gate", preco: 1000 }, { tipo: "gate", preco: 1250 }]) },
    { id: "s4", nome: "SETOR 04 · CASA", mapa: mapa("CASA DA FAMÍLIA", "Setor 04 da quebrada", 404, "adega", "noite", 0, ["salaFamilia", "cozinhaBranca", "quartoCasal", "quartoCriancas", "banheiro", "lavanderia", "laje"], [{ tipo: "door" }, { tipo: "door", preco: 750 }, { tipo: "door" }, { tipo: "door", preco: 750 }, { tipo: "door" }, { tipo: "door", placa: "LAJE", preco: 1000 }]) }
  ];
  const NOMES = { salaFamilia: "Sala da família", salaAzul: "Sala azul", salaPapel: "Sala da vó", cozinhaBranca: "Cozinha branca", cozinhaAmarela: "Cozinha amarela", quartoCasal: "Quarto do casal", quartoCriancas: "Quarto das crianças", quartoJovem: "Quarto do mlk", banheiro: "Banheiro", lavanderia: "Área de serviço", laje: "Laje", adegaRua: "Frente da adega", adegaSalao: "Adega: salão", adegaDeposito: "Adega: depósito", adegaCamarote: "Adega: camarote", fluxoRua: "Rua do fluxo", fluxoEstac: "Estacionamento", fluxoPalco: "Praça do baile", campinho: "Campinho", academia: "Academia", pracinha: "Pracinha" };
  const feito = {};
  CEN.SETORES = CEN.SETORES.slice(0, 1).concat(Object.keys(NOMES).map((id) => ({ id, nome: NOMES[id], sala: () => JSON.parse(feito[id] || (feito[id] = JSON.stringify(MAPA.limpaSala(noEstado(C[id](), "a"))))) })));
})();
