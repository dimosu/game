/* CEN v29.55: setores montados só com peças da biblioteca. Entram na aba CÔMODOS e em COMEÇAR DE UM SETOR, tudo solto para mexer. */
(() => {
  const o = (t, x, m) => Object.assign({ k: "obj", t, x, s: 3 + (x * 7) % 900 }, m);
  const p = (t, x, m) => o(t, x, Object.assign({ y: G0 }, m)); // em pé no chão
  /** Setor 01: rua residencial com boteco, mercadinho, beco e escadaria. */
  const rua = () => ({
    fora: 1, nome: "RUA DA PAZ", w: 2030, est: "a", parede: { tipo: "nada" }, chao: { tipo: "asphalt" }, fundo: "favela", itens: [
      // fachadas, da esquerda para a direita. Os dois muros são os respiros da rua: é neles que ficam arma e máquina
      o("casa-reboco", 105, { w: 170, h: 112 }), o("beco", 228, { h: 176 }), o("sobrado", 350, { w: 170, h: 206 }), o("boteco", 531, { w: 190, h: 120 }), o("muro-chapisco", 708, { w: 160, h: 88 }), o("casa-laje", 884, { w: 190, h: 108 }),
      o("escadaria", 1046, { w: 132, h: 170 }), o("sobreposta", 1208, { w: 190, h: 222 }), o("casa-bloco", 1379, { w: 150, h: 196 }), o("mercadinho", 1555, { w: 200, h: 120 }), o("muro-chapisco", 1738, { w: 160, h: 80, cor: "#b8a88a" }), o("casa-varanda", 1913, { w: 180, h: 104 }),
      p("calcada", 1015, { w: 2030 }),
      // postes e fiação ligando tudo
      p("poste-trafo", 268, { y: WB }), p("poste-trafo", 974, { y: WB }), p("poste-trafo", 1646, { y: WB }),
      o("fiacao-poste", 134, { w: 268, y: 86, bar: 14 }), o("fiacao-poste", 621, { w: 706, y: 86, bar: 30 }), o("fiacao-poste", 1310, { w: 672, y: 86, bar: 28 }), o("fiacao-poste", 1838, { w: 384, y: 86, bar: 18 }), o("pipa", 690, { y: 112 }),
      // grafismo e plantas de parede
      o("tag-z", 340, { y: 250 }), o("faixa-rua", 1046, { y: 132, w: 150, txt: "FESTA JUNINA DA RUA" }), o("lambe-varios", 1290, { y: 246 }), o("anuncio-pintado", 1706, { y: 200, txt: "GELADINHO" }), o("primavera", 690, { y: 218, w: 60 }),
      // calçada do boteco
      p("mesa-plastico", 484), p("cadeira-plastico", 446), p("cadeira-plastico", 522, { vira: 1 }), p("caixas-cerveja", 594), p("cavalete", 552),
      // o resto da rua, em grupos, com chão livre entre eles
      p("lixeira-verde", 26), p("bicicleta", 150), p("vaso-lata", 398), p("espada-ogum", 1168), p("moto", 890), p("carretel", 1006), p("bola", 1030), p("mesa-domino-rua", 1226), p("vaso-pneu", 1338, { cor: "#e0486a" }),
      p("caixote-feira", 1500), p("carrinho-feira", 1572), p("sacolas", 1602), p("botijoes", 1846), p("bicicleta-infantil", 1916), p("placa-rua", 822, { txt: "RUA DA PAZ" }), o("mato-rachadura", 690, { y: WB + 1, w: 60 }),
      // jogo
      { k: "teto", t: "alley", x: 228 }, { k: "teto", t: "alley", x: 1062 }, { k: "saida", t: "door", x: 1960 }, { k: "perk", t: "", x: 654 }, { k: "arma", t: "shotgun", x: 734 }, { k: "loja", x: 320 }, { k: "geladeira", x: 1400 }, { k: "perk", t: "", x: 1680 }, { k: "arma", t: "", x: 1762 }, { k: "expl", t: "gas", x: 1640, y: G0 }
    ]
  });
  /** Dentro da adega: prateleira, balcão, freezer e ponto de encontro. Porta de entrada para o Setor 02. */
  const adega = () => ({
    nome: "ADEGA DO MORRO", w: 700, est: "a", parede: { tipo: "reboco", cor: "#5a3a4a", rodape: 34, r1: "#ece6d8", r2: "#8a2420" }, chao: { tipo: "ceramica" }, itens: [
      o("led", 350, { y: 92, w: 620, cor: "#ff3d8b" }), o("garrafas-prat", 170, { y: 182, w: 150 }), p("caixa-registradora", 112), p("balcao", 206, { w: 110, cor: "#8a2420" }), p("expositora", 300), p("expositora", 346, { cor: "#3f74b0", txt: "ENERGY" }), p("freezer-horizontal", 560, { txt: "GELO" }), p("saco-gelo", 624), p("caixas-cerveja", 42), p("prateleira-mercado", 484),
      o("placa-preco", 400, { y: 150, txt: "R$ 5,00" }), o("cartaz-baile", 560, { y: 170 }), o("escudo-time", 60, { y: 160 }), p("mesa-plastico", 410, { cor: "#c0262a" }),
      { k: "saida", t: "door", x: 660 }, { k: "luz", t: "lampada", x: 200, y: 150 }, { k: "luz", t: "lampada", x: 480, y: 150 }
    ]
  });
  /** Aplica um estado em todas as peças de um cômodo. */
  const noEstado = (s, e) => { s.est = e; if (e !== "a") for (const q of s.itens) if (q.k === "obj") q.est = e; return s; };
  const ruina = (e) => e === "a" ? [] : e === "b" ? [o("entulho", 800, { y: G0, w: 60, est: e })] : [o("barricada", 1110, { y: G0, est: e }), o("entulho", 66, { y: G0, w: 60, est: e }), o("entulho", 806, { y: G0, w: 70, est: e }), o("sangue-parede", 880, { y: 240 }), { k: "obj", t: "carro-queimado", x: 1290, y: G0, s: 5 }];
  /** Mapa pequeno e jogável com o Setor 01 no estado pedido. */
  CEN.mapa = (e = "a") => { const r = noEstado(rua(), e); r.itens.push(...ruina(e)); return MAPA.limpa({ qzmapa: 2, id: MAPA.novoId(), nome: "RUA DA PAZ", sub: "Setor 01 da quebrada", semente: 101, visual: "adega", periodo: "dia", inicio: 0, salas: [r, noEstado(adega(), e)], portas: [{ tipo: "shutter", placa: "ADEGA" }] }); };
  CEN.SETORES = [{ id: "rua", nome: "Setor 01: rua residencial", sala: () => MAPA.limpaSala(rua()) }, { id: "adega", nome: "Adega por dentro", sala: () => MAPA.limpaSala(adega()) }];
})();
