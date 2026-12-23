/* Mapa de demonstração: rua montada só com peças noir. Aparece em MEUS MAPAS como "RUA DA NENA NOIR".
   Com ?luz no endereço, a partida usa também a luz dinâmica de prototypes/luz. */
(async () => {
  while (!(window.NOIR && NOIR.pronto)) await new Promise((r) => setTimeout(r, 100));
  const O = MAPA.O, B = 314, G = 322;
  const o = (t, x, y = G, mais) => { const id = O["nz-" + t] ? "nz-" + t : O["nr-" + t] ? "nr-" + t : t; return Object.assign({ k: "obj", t: id, x, y, s: Math.round(x * 7) % 9000 + 1 }, mais); };
  const saida = (t, x) => ({ k: "saida", t, x, y: G }), perk = (x) => ({ k: "perk", t: "", x, y: G }), luz = (t, x, y, mais) => Object.assign({ k: "luz", t, x, y }, mais);
  const rua = { tipo: "wave", cor: "#8f8a80", cor2: "#2f2e32" };
  const A = { nome: "RUA DA NENA", w: 980, fora: 1, parede: { tipo: "nada" }, chao: rua, fd: { longe: "cristo", meio: "morro", perto: "casas", s: 7 }, itens: [
    o("sobrado", 96, B), o("boteco", 300, B), o("beco", 446, B), o("comercio-fechado", 572, B), o("casinha", 722, B, { w: 128, h: 150, cor: "#7a8f86" }), o("casa-varanda", 890, B),
    saida("shutter", 722),
    o("mesa-bar", 262), o("cadeira", 236), o("cadeira", 288, G, { vira: 1 }), o("engradados", 372), o("botijao", 408),
    o("carro-queimado", 540), o("v-tambor-fogo", 474, G, { lf: 55 }), o("moto-tombada", 896), o("lixo", 432), o("orelhao-morto", 806), o("cone", 760), o("hidrante-quebrado", 508), o("cruz-beira", 30), o("caixa-correio", 178),
    o("poste-luz-noir", 200), o("poste-luz-noir", 520), o("poste-luz-noir", 846), o("caixa-luz-gato", 398, 180), o("cartaz-procura", 640, 210), o("placa-neon-seta", 412, 150), o("trepadeira", 936, 150),
    luz("lampada", 238, 236, { r: 90, cor: "#ffc070", f: 55 }), luz("lampada", 338, 236, { r: 90, cor: "#ffc070", f: 55 }), luz("brilho", 412, 172, { r: 80, cor: "#ff5a4a" }), perk(646), { k: "arma", t: "shotgun", x: 126, y: G, preco: 0 } ] };
  const C = { nome: "LARGO DA FEIRA", w: 980, fora: 1, parede: { tipo: "nada" }, chao: rua, fd: { longe: "cristo", meio: "morro", perto: "casas", s: 7 }, itens: [
    o("oficina-motos", 108, B), o("escadaria", 284, B), o("igrejinha", 434, B), o("mercadinho", 622, B), o("casa-laje", 878, B),
    saida("shutter", 926),
    o("moto", 60), o("pneus", 196), o("compressor", 150), o("pipoca", 356), o("domino", 284), o("proto-kombi", 700), o("arvore-seca", 760, B), o("carrinho-mercado", 588), o("banco", 430), o("latao-fogo", 222), o("v-fogo", 222, 292, { lf: 45 }), o("caixas-papelao", 626), o("fardo-jornal", 552), o("placa-evacuacao", 794),
    o("poste-luz-noir", 212), o("poste-luz-noir", 530), o("poste-luz-noir", 786), o("ar-cond-ferrugem", 178, 190),
    luz("lampada", 90, 250, { r: 100, cor: "#dfe8ff", f: 55 }), luz("lampada", 560, 240, { r: 90, cor: "#ffd090", f: 55 }), luz("lampada", 660, 240, { r: 90, cor: "#ffd090", f: 55 }), luz("arandela", 434, 226, { r: 80, cor: "#ffc98a", f: 50 }), perk(510), { k: "loja", x: 836, y: G } ] };
  const D = { nome: "ABRIGO", w: 1000, fora: 0, parede: { tipo: "reboco", cor: "#8f8a74" }, chao: { tipo: "porcelanato" }, itens: [
    saida("shutter", 64), o("radio-amador", 150), o("quadro-pistas", 150, 180), o("galoes-agua", 206), o("fogareiro", 236), o("bau-mantimento", 266), o("cama-papelao", 320), o("varal-carne", 372), o("santo-nicho", 320, 180), o("proto-sinuca", 450), o("jukebox-quebrada", 552), o("armario-arma", 604), o("cadeira-roda-improv", 808), o("mesa-cartas", 510), o("lampiao-mesa", 412), o("riscos-dias", 230, 170), o("horta-garrafa", 420, 180), o("kit-medico", 540, 200),
    luz("pendente", 450, 120, { r: 200 }), luz("lampiao", 200, 120), luz("lampada", 620, 110, { r: 130, cor: "#ffc078" }), perk(690), { k: "geladeira", x: 750, y: G }, { k: "mesa", x: 880, y: G }, luz("lampada", 840, 110, { r: 130, cor: "#ffc078" }) ] };
  const base = () => ({ qzmapa: 2, id: MAPA.novoId ? MAPA.novoId() : "mnena", nome: "RUA DA NENA NOIR", sub: "Só peças noir.", semente: 4242, visual: "adega", periodo: "noite", pontas: ["adega", "adega"], inicio: 0, portas: [0, 1].map(() => ({ tipo: "door", cor: "#6a645a", placa: "", preco: 0 })), salas: JSON.parse(JSON.stringify([A, C, D])) });
  NOIR.MAPAS.unshift({ id: "nena", nome: "RUA DA NENA", copia() { if (!NOIR.on) NOIR.liga(true); return MAPA.limpa(base()); } });
  if (window.LUZ3) Object.assign(LUZ3.HORA.noite, { dens: .4, amb: 1, cl: .82, tom: [1.08, 1.06, 1.12], vg: .58 }); // ar mais limpo: a textura das peças aparece
  NOIR.demo = 1;
})();
