// ==== v29.94: roteiro e missões dos capítulos 2 a 7 (dados). O motor é o MIS, logo abaixo. ====
// Lugar = [cômodo, x dentro dele, y (sem y = chão)]. Atos: a chave é a onda; 15 começa junto com a onda, os outros na pausa dela.
// Tipos de passo: segs (segurar AÇÃO em pontos), leva (carregar uma peça por vez), defesa (alvo com vida), zona (ficar na área),
// foge (zumbi que foge com uma peça), trilha (seguir pistas em ordem), empurra (carro), limpa (acabar com a onda), chefe.
var CAPS = {
  // ------------------------------------------------------------------ CAPÍTULO 2
  lava: {
    quadros: [
      { sala: 0, x: 430, t: "O bairro do lava-rápido fica a três ruas da Laje. Três ruas demoram uma noite inteira.", at: [{ q: "marcos", x: 380 }, { q: "duda", x: 420, face: -1 }] },
      { sala: 2, x: 330, t: "O Juninho atende pela fresta: \"Vocês são loucos de andar a essa hora.\" No elevador, o único carro que ainda anda.", at: [{ q: "juninho", x: 300 }, { q: "marcos", x: 380, face: -1 }], carro: 1 },
      { sala: 1, x: 170, t: "Do pátio vem uma batida. Três toques, uma pausa, três toques. Vem de dentro da caixa d'água.", at: [{ q: "duda", x: 200, face: -1 }] }
    ],
    falas: {
      1: [["JUNINHO", "Fala baixo, corre rápido. Se der barulho, a rua inteira vem."]],
      2: [["DUDA", "Tá ouvindo? Tem alguém batendo dentro da caixa d'água do pátio. Segura a onda que a gente vai lá."]],
      6: [["MARCOS", "Juninho, por que você tá sozinho aqui? Cadê todo mundo?"], ["JUNINHO", "Depois eu conto. Depois."]],
      7: [["DUDA", "É ele de novo. O Capitão. Ele tá seguindo a gente, Marcos."]],
      10: [["JUNINHO", "Dois anos eu durmo do lado desse carro. Nunca tive coragem de ligar."]],
      13: [["MARCOS", "O Observador tá no telhado. Não atira, não foge. Só conta quantos a gente é."]]
    },
    atos: {
      3: [
        { t: "segs", obj: "ABRA A CAIXA D'ÁGUA DO PÁTIO", dica: "Suba a escada do pátio e segure AÇÃO na tampa.", pts: [[1, 110, 176]], dur: 2.4, nome: "ABRIR A TAMPA", des: "tampa",
          fala: [["DUDA", "Agora! Sobe a escada do pátio e abre a caixa d'água!"]],
          ok: [["VIGIA", "Não atira! Não atira... sou eu, o vigia da Laje. Dois dias aqui dentro."], ["DUDA", "Trinta e sete. Marcos, são trinta e sete de novo."]], av: "O VIGIA DA LAJE ESTÁ VIVO" }
      ],
      7: [
        { t: "leva", obj: "LEVE AS PEÇAS DO MOTOR ATÉ O ELEVADOR", dica: "Uma peça por pessoa. A seta mostra a mais perto.", itens: [["bateriac", 0, 560], ["bobina", 3, 520], ["oleo", 4, 190]], dest: [2, 330], nome: "ELEVADOR",
          fala: [["JUNINHO", "O Capitão caiu e levantou, sumiu na fumaça. Aproveita! Faltam três peças: bateria, bobina e óleo."]],
          meio: { 1: [["JUNINHO", "Essa serve. Faltam duas."]], 2: [["JUNINHO", "Boa! Mais uma e ele acorda."]] },
          ok: [["JUNINHO", "Tá montado. Quando eu ligar pra testar, vai acordar a rua toda. Se preparem."]], av: "MOTOR MONTADO" }
      ],
      14: [
        { t: "defesa", obj: "DEFENDA O CARRO NO ELEVADOR", sub: "O MOTOR ACORDOU A RUA", dica: "A alavanca da DUCHA joga água e empurra a horda do box.", alvo: [2, 330], hp: 1700, nome: "CARRO", des: "elevador", mul: 1.15, caiu: "O CARRO FOI DESTRUÍDO",
          fala: [["JUNINHO", "Vou dar partida! Não deixa eles encostarem no carro!"]],
          falhou: [["JUNINHO", "Não... era o último. Era o último carro."]],
          meio: { 0.35: [["JUNINHO", "Marcos, eu preciso falar. Eu vi. Soldado de farda preta, da Operação Limpeza."]], 0.7: [["JUNINHO", "Eles não atiravam só nos mortos. Eu vi atirarem em gente viva. Dois anos eu guardo isso."]] },
          ok: [["MARCOS", "Você guardou sozinho tempo demais. Agora é da gente também."], ["JUNINHO", "Então bora. Alguém tem que dirigir direito."]], av: "O MOTOR PEGOU" }
      ],
      15: [
        { t: "empurra", obj: "EMPURRE O CARRO ATÉ O PORTÃO DE SAÍDA", dica: "Segure AÇÃO ao lado do carro. Em dois ele anda mais rápido.", de: [2, 330], ate: [4, 790], v: 82,
          fala: [["JUNINHO", "Pra não chamar mais gente, a gente empurra até a rua de trás. No portão eu ligo!"]],
          meio: { 0.3: [["DUDA", "Tá indo! Não para!"]], 0.7: [["JUNINHO", "Mais um pouco! Tô vendo o portão!"]] }, av: "CHEGARAM NO PORTÃO" }
      ]
    },
    arma: { nome: "DUCHA", p: [2, 548], cor: "#6ad0ff", salas: [2], dur: 5, cd: 38, tipo: "empurra", des: "agua", dica: "JATO D'ÁGUA NO BOX" },
    npcs: [
      { q: "juninho", p: [2, 455], ate: 1500, face: -1 },
      { q: "vigia", p: [1, 180, 176], de: 399, ate: 799 }, { q: "vigia", p: [3, 330], de: 800, ate: 1599, face: -1 }
    ],
    cena: [
      { sala: 4, x: 720, T: 11.5, fx: "fumaca", at: [{ carro: 1, x: 760 }, { q: "juninho", x: 690 }, { q: "marcos", x: 640 }, { q: "duda", x: 600 }], falas: [[0.6, 3.8, "JUNINHO", "Dois anos... Vai, velho. Só mais uma vez."], [4, 6.2, "", "(o motor tosse, falha, tosse de novo e pega)"], [6.6, 10.8, "MARCOS", "Olha pra mim, Juninho. O que você viu não foi culpa sua. O que a gente fizer agora, é."]] },
      { sala: 4, x: 620, T: 10, at: [{ carro: 1, x: 560, x2: 860, ini: 3.6 }, { q: "vigia", x: 470 }], falas: [[0.5, 3.6, "VIGIA", "Vão. Eu volto pra Laje e conto pra todo mundo: tem um carro na rua."], [4.4, 8.4, "DUDA", "Próxima parada: a quadra. Alguém ligou o refletor lá ontem à noite."]] }
    ]
  },
  // ------------------------------------------------------------------ CAPÍTULO 3
  quadra: {
    quadros: [
      { sala: 1, x: 670, t: "Final do campeonato da favela. Dois a dois. Foi aí que a luz do Rio acabou, e o apito nunca veio.", at: [] },
      { sala: 0, x: 420, t: "Dois anos depois, a torcida continua lá. O carro para na rua de cima, com o farol apagado.", at: [{ q: "juninho", x: 330 }, { q: "marcos", x: 400 }, { q: "duda", x: 440 }] },
      { sala: 1, x: 640, t: "Uma lanterna pisca na cabine do placar. Alguém está preso lá em cima, com o jogo inteiro embaixo.", at: [{ q: "luana", x: 640, y: 180 }] }
    ],
    falas: {
      1: [["LUANA", "Ei! Vocês do carro! Tô na cabine do placar, a porta travou por fora!"]],
      3: [["DUDA", "Quem é você?"], ["LUANA", "Luana. Motogirl. Ou era, quando tinha entrega."]],
      5: [["LUANA", "Tenho um mapa do Rio inteiro. Os lugares riscados são os que não existem mais."]],
      7: [["JUNINHO", "Capitão Caveira no meio da quadra! Isso não é jogo, é execução!"]],
      10: [["LUANA", "Sabe o que é ruim? Ficar dois dias olhando um placar que não acaba."]],
      13: [["MARCOS", "O Observador tá na arquibancada. Sentado. Parece torcedor."]]
    },
    atos: {
      7: [
        { t: "segs", obj: "LIGUE OS REFLETORES DA QUADRA", dica: "São três, um em cada canto e um no meio. Refletor aceso deixa a horda da quadra lenta.", pts: [[1, 240], [1, 720], [1, 1105]], dur: 2.6, nome: "LIGAR O REFLETOR", des: "chave",
          fala: [["LUANA", "Eles odeiam luz forte! Liga os três refletores que eles ficam lentos aqui embaixo!"]],
          meio: { 1: [["LUANA", "Um! Eles tão tapando a cara!"]], 2: [["LUANA", "Dois! Falta só um!"]] },
          ok: [["JUNINHO", "Olha isso. Parece noite de final."]], av: "REFLETORES ACESOS" }
      ],
      14: [
        { t: "zona", obj: "SEGURE O MEIO DE CAMPO", sub: "PRORROGAÇÃO", dica: "Fique dentro do círculo do meio. Se todos saírem, o tempo para.", areas: [[1, 500, 840]], T: 42, mul: 1.1,
          fala: [["LUANA", "Tão vindo pelos dois gols! Segura o meio de campo, não deixa fecharem vocês!"]],
          meio: { 0.33: [["LUANA", "Eu tenho uma filha. Em São Paulo. Dois anos sem saber se ela tá viva."]], 0.66: [["MARCOS", "A cura tá indo pra São Paulo. A gente também."]] },
          ok: [["LUANA", "Se essa cura existe, eu levo vocês até o inferno."]], av: "O MEIO DE CAMPO É NOSSO" }
      ],
      15: [
        { t: "foge", obj: "PEGUE A CHAVE COM O CAMISA 10", nome: "CAMISA 10", item: "chave", dica: "Ele corre de você. Encurrale na ponta da quadra.",
          fala: [["LUANA", "A chave da cabine! Tá no pescoço do camisa 10. E ele não para de correr!"]], av: "CHAVE DA CABINE" },
        { t: "segs", obj: "ABRA A CABINE DO PLACAR", dica: "Suba a escada da quadra e segure AÇÃO na porta.", pts: [[1, 610, 180]], dur: 2.4, nome: "ABRIR A CABINE", des: "porta",
          ok: [["LUANA", "Ar! Valeu. Agora me dá uma arma e sai da frente."]], av: "LUANA ESTÁ LIVRE" },
        { t: "limpa", obj: "ACABE COM O JOGO", dica: "Derrube os últimos zumbis da onda.", fala: [["LUANA", "Esse jogo termina hoje!"]] }
      ]
    },
    lenta: [{ salas: [1], k: 0.62, de: 799 }],
    npcs: [{ q: "luana", p: [1, 648, 180], ate: 1501, face: -1 }, { q: "luana", p: [1, 720], de: 1502, face: 1 }],
    cena: [
      { sala: 1, x: 670, T: 12, placar: 1, zoom: 1.05, y: 250, at: [{ q: "luana", x: 590 }, { q: "marcos", x: 640 }, { q: "duda", x: 760, face: -1 }, { q: "juninho", x: 800, face: -1 }], falas: [[0.6, 3.6, "", "(o último cai. a quadra fica em silêncio)"], [4, 7, "", "(o placar estala, treme... e vira sozinho)"], [7.4, 11.4, "JUNINHO", "Três a dois. Pra quem?"]] },
      { sala: 0, x: 420, T: 12, at: [{ q: "luana", x: 440, face: -1 }, { q: "marcos", x: 390 }, { q: "duda", x: 350 }, { carro: 1, x: 560 }], falas: [[0.5, 4, "LUANA", "A Lapa tá riscada no meu mapa. Eu passo por lugar riscado, mas não de noite e não sozinha."], [4.3, 7, "MARCOS", "Então são quatro."], [7.4, 11.4, "RÁDIO", "...Marcos... é da Laje... eles tão subindo... todos eles... kssshh"]] }
    ]
  },
  // ------------------------------------------------------------------ CAPÍTULO 4
  laje: {
    quadros: [
      { sala: 0, x: 420, t: "Foi a transmissão. O mesmo rádio que trouxe esperança mostrou para a horda onde fica a Laje.", at: [{ q: "marcos", x: 380 }, { q: "duda", x: 420 }] },
      { sala: 1, x: 530, t: "O paredão do baile está mudo há dois anos. Ligado no máximo, dá para ouvir da Baixada.", at: [{ q: "juninho", x: 440 }, { q: "luana", x: 640, face: -1 }] },
      { sala: 3, x: 880, t: "Na última porta, a Dona Neném pergunta três vezes que dia é hoje. A Duda já percebeu. Não contou para ninguém.", at: [{ q: "nenem", x: 900, face: -1 }, { q: "duda", x: 850 }] }
    ],
    falas: {
      1: [["DUDA", "São trinta e sete, Marcos. Trinta e sete! A gente tira todo mundo daqui."]],
      3: [["MORADOR", "Marcos voltou! O Marcos voltou!"]],
      5: [["JUNINHO", "Sumiu remédio do posto. Quase tudo. Alguém sabe disso?"], ["DUDA", "...Depois a gente vê isso."]],
      7: [["LUANA", "O Capitão subiu junto com eles. Ele tá guiando a horda!"]],
      10: [["DONA NENÉM", "Duda? Minha filha, fecha a janela que tá entrando um frio..."]],
      13: [["MARCOS", "Duda, a sua avó tá com febre?"], ["DUDA", "Ela tá bem. Ela tá bem, Marcos."]]
    },
    atos: {
      7: [
        { t: "leva", obj: "LEVE OS CABOS DE SOM ATÉ O PAREDÃO", dica: "Uma bobina de cabo por pessoa.", itens: [["cabo", 0, 700], ["cabo", 2, 330], ["cabo", 3, 420]], dest: [1, 533], nome: "PAREDÃO",
          fala: [["MARCOS", "Eles vieram pelo som. Então a gente dá som pra eles. Acha os três cabos do paredão!"]],
          meio: { 1: [["JUNINHO", "Um lado já fala. Faltam dois."]], 2: [["JUNINHO", "Falta o do grave!"]] },
          ok: [["JUNINHO", "Testando... um, dois. Tá vivo! A alavanca do lado dá uma pancada de grave, usa!"]], av: "PAREDÃO LIGADO" }
      ],
      14: [
        { t: "defesa", obj: "DEFENDA O PAREDÃO", sub: "OS MORADORES ESTÃO FUGINDO", dica: "Enquanto o som toca, a horda esquece os moradores. A alavanca do GRAVE atordoa.", alvo: [1, 533], hp: 2000, nome: "PAREDÃO", mul: 1.2, caiu: "O PAREDÃO CAIU", povo: { n: 34, de: [2, 60], ate: [4, 740] },
          fala: [["MARCOS", "Volume no máximo! Luana, leva o povo pelo beco! Eu seguro eles aqui!"]],
          falhou: [["DUDA", "O som parou... eles viraram pro beco! Não!"]],
          meio: { 0.3: [["LUANA", "Primeira leva na van! Continua!"]], 0.65: [["JUNINHO", "Tem criança ainda! Não desliga, Marcos!"]] },
          ok: [["LUANA", "Trinta e quatro na van. Com vocês, trinta e seis. Falta uma."], ["DUDA", "A minha avó."]], av: "34 MORADORES A SALVO" }
      ],
      15: [
        { t: "zona", obj: "SEGURE A PORTA DA DONA NENÉM", dica: "Fique na frente da porta. Trinta segundos.", areas: [[3, 640, 860]], T: 30, silencio: 1, chuva: 1,
          fala: [["DUDA", "Eu escondi, Marcos. Ela foi mordida. Eu dei pra ela o remédio de todo mundo."], ["DUDA", "Ela não sabe mais quem eu sou. Me dá trinta segundos, Marcos."]],
          meio: { 0.5: [["DUDA", "Vó... sou eu. É a Duda. Fecha o olho, vó. Já vai passar o frio."]] } }
      ]
    },
    arma: { nome: "GRAVE", p: [1, 700], cor: "#ff5ad0", salas: [1], de: 799, dur: 3, cd: 42, tipo: "choque", des: "som", dica: "PANCADA DE GRAVE NA PISTA" },
    npcs: [
      { q: "nenem", p: [3, 905], ate: 1499, face: -1 }, { q: "duda", p: [3, 860], de: 1500, ate: 1500, face: 1 },
      { q: "juninho", p: [1, 390], de: 700, ate: 1499 }, { q: "morador", p: [2, 600], ate: 1399, face: -1 }, { q: "menino", p: [2, 570], ate: 1399 }
    ],
    cena: [
      { sala: 3, x: 800, T: 13, fx: "chuva", mudo: 1, at: [{ q: "marcos", x: 720 }, { q: "duda", x: 850, x2: 770, face: -1, ini: 5 }], falas: [[0.8, 4.2, "", "(a música para. só tem a chuva)"], [6.8, 9.2, "DUDA", "..."], [9.4, 12.6, "DUDA", "Trinta e seis."]] },
      { sala: 4, x: 600, T: 12, fx: "chuva", mudo: 1, at: [{ q: "duda", x: 620, face: -1 }, { q: "marcos", x: 580 }, { q: "luana", x: 520 }, { q: "juninho", x: 480 }], falas: [[0.6, 4.4, "MARCOS", "Eu nunca vou contar pra ninguém do remédio."], [4.6, 7.2, "DUDA", "Conta. Eu quero que saibam o nome dela."], [7.6, 11.4, "LUANA", "O helicóptero caiu com a amostra. Do alto do Corcovado dá pra pegar o sinal dele."]] }
    ]
  },
  // ------------------------------------------------------------------ CAPÍTULO 5
  cristo: {
    quadros: [
      { sala: 0, x: 330, t: "O trenzinho do Corcovado parou no meio da subida. O resto do caminho é a pé, no escuro, no mato.", at: [{ q: "marcos", x: 300 }, { q: "duda", x: 340 }] },
      { sala: 3, x: 450, t: "Lá de cima dava para ver a cidade inteira. Hoje não tem uma luz acesa. Mas dá para ouvir.", at: [{ q: "luana", x: 400 }, { q: "juninho", x: 440 }] },
      { sala: 2, x: 620, t: "A Operação Limpeza montou a base aos pés do Cristo. O rádio deles ainda está ligado.", at: [{ z: "observador", x: 760, face: -1 }] }
    ],
    chefes: { 7: "obs", 14: "cap" },
    falas: {
      1: [["LUANA", "Quem subia aqui vinha pedir. Vamos pedir um sinal."]],
      3: [["JUNINHO", "Farda preta. É daqui que eles saíam. É daqui, Marcos."]],
      5: [["DUDA", "Tem vela acesa na capela. Vela nova. Tem alguém passando por aqui."]],
      7: [["MARCOS", "O Observador... Ele veio na frente. Parece que quer mostrar o caminho."]],
      10: [["LUANA", "Capitão Brito. Tá escrito no uniforme da foto. É ele, o Caveira."]],
      13: [["JUNINHO", "Ele vem. Eu conheço o passo. Dessa vez eu não corro."]]
    },
    atos: {
      7: [
        { t: "segs", obj: "PROCURE O SINAL DO HELICÓPTERO", dica: "Ande com a antena: quanto mais forte o apito, mais perto. Segure AÇÃO quando pegar.", escondido: 1, pts: [[1, 405, 262], [3, 300], [0, 200]], dur: 2.2, nome: "FIXAR O SINAL", des: "antena",
          fala: [["DUDA", "Tem três pontos com sinal aqui em cima. Usa o medidor, ele apita quando chega perto."]],
          meio: { 1: [["RÁDIO", "...bip... bip... Aurora Um... caindo... bip..."]], 2: [["LUANA", "Tá cruzando! Falta um ponto pra achar no mapa."]] },
          ok: [["LUANA", "Copacabana. Ele caiu na areia de Copacabana!"], ["MARCOS", "E quem derrubou? Aquele rádio da base sabe."]], av: "SINAL LOCALIZADO" }
      ],
      14: [
        { t: "segs", obj: "LIGUE O RÁDIO MILITAR", dica: "Fica no alto da base da Operação Limpeza.", pts: [[2, 560, 186]], dur: 2.6, nome: "LIGAR O RÁDIO", des: "radio",
          fala: [["JUNINHO", "O Capitão caiu. Dessa vez caiu mesmo. O rádio no peito dele tá chiando a frequência da base!"]] },
        { t: "zona", obj: "SEGURE O PONTO DE SINAL", sub: "A BASE ACORDOU", dica: "O ponto muda de lugar três vezes. Siga a luz no chão.", areas: [[2, 380, 700], [3, 280, 620], [1, 420, 760]], T: 45, mul: 1.15,
          fala: [["DUDA", "A gravação tá criptografada. Segura os pontos de antena enquanto ela baixa!"]],
          meio: { 0.34: [["RÁDIO", "...aqui Limpeza Comando. Aeronave não autorizada saindo do Butantan..."]], 0.67: [["RÁDIO", "...Capitão Brito, a ordem é impedir o pouso. Repito, impedir..."]] },
          ok: [["MARCOS", "Impedir o pouso. Eles sabiam o que tinha dentro."]], av: "GRAVAÇÃO COMPLETA" }
      ],
      15: [
        { t: "segs", obj: "DESLIGUE OS BLOQUEADORES DE SINAL", dica: "São dois, na base e no pedestal.", pts: [[2, 1040], [3, 700]], dur: 2.6, nome: "ARRANCAR O BLOQUEADOR", des: "bloqueador",
          fala: [["LUANA", "Tem dois bloqueadores calando a cidade. Desliga e todo mundo escuta essa gravação!"]],
          meio: { 1: [["LUANA", "Um já foi! Falta o outro!"]] }, av: "BLOQUEADORES DESLIGADOS" },
        { t: "segs", obj: "TRANSMITA A VERDADE NO RÁDIO", dica: "De volta ao rádio militar, no alto da base.", pts: [[2, 560, 186]], dur: 4, nome: "TRANSMITIR", des: "radio" }
      ]
    },
    arma: { nome: "SINO", p: [4, 400], cor: "#ffd84a", salas: [0, 1, 2, 3, 4], dur: 4.5, cd: 60, tipo: "atordoa", des: "sino", dica: "O SINO PARALISA A HORDA" },
    npcs: [{ q: "luana", p: [2, 610, 186], de: 799, face: -1 }, { q: "juninho", p: [2, 830], de: 800, ate: 1500, face: -1 }],
    cena: [
      { sala: 2, x: 560, y: 190, T: 15, at: [{ q: "marcos", x: 530, y: 186 }, { q: "luana", x: 610, y: 186, face: -1 }], falas: [[0.6, 4, "RÁDIO", "...última ordem de Brito, vinte e três e quarenta. Alvo na mira. Derrubem o helicóptero."], [4.2, 6.6, "RÁDIO", "...Aurora Um caindo. A amostra... kssshh..."], [7, 10.4, "MARCOS", "A cura não se perdeu. Ela foi abatida."], [10.8, 14.4, "JUNINHO", "Eu falei que vi. Agora o Rio inteiro ouviu."]] },
      { sala: 3, x: 450, T: 9.5, at: [{ q: "duda", x: 420 }, { q: "marcos", x: 470 }, { z: "observador", x: 740, face: -1, ate: 6 }], falas: [[0.6, 4.2, "DUDA", "Olha lá. Ele de novo. Por que ele nunca ataca primeiro?"], [5, 9, "MARCOS", "Porque ele tá indo pro mesmo lugar que a gente. Bora. Copacabana."]] }
    ]
  },
  // ------------------------------------------------------------------ CAPÍTULO 6
  copa: {
    quadros: [
      { sala: 3, x: 400, t: "Aurora Um está partido em dois na areia. Dentro dele não tem piloto. E não tem maleta.", at: [{ q: "marcos", x: 250 }, { q: "duda", x: 290 }] },
      { sala: 2, x: 360, t: "A maré sobe e desce em cima dos destroços. Toda vez que ela desce, devolve alguma coisa.", at: [{ q: "luana", x: 330 }] },
      { sala: 1, x: 340, t: "Do calçadão até a areia tem uma pegada só. De alguém que saiu andando.", at: [{ q: "juninho", x: 300 }, { q: "marcos", x: 360 }] }
    ],
    chefes: { 7: "obs", 14: "obs" },
    falas: {
      1: [["LUANA", "Olho na maré. Quando a água sobe, ninguém corre. Nem eles, nem a gente."]],
      3: [["DUDA", "O assento do meio tá com o cinto cortado. Cortado por dentro."]],
      5: [["JUNINHO", "Alguém sobreviveu a isso?"], ["MARCOS", "Alguém saiu andando disso."]],
      7: [["DUDA", "O Observador. Ele tá parado do lado do helicóptero. Como se fosse dele."]],
      10: [["LUANA", "Tem curativo no lixo do posto. Sangue seco. Ele passou aqui."]],
      13: [["MARCOS", "Toda vez que a gente chega perto de uma resposta, ele aparece."]]
    },
    mare: { salas: [2, 3], T: 44, alta: 15 },
    lenta: [{ salas: [2, 3], k: 0.6, mare: 1 }],
    atos: {
      7: [
        { t: "segs", obj: "CAVE OS DESTROÇOS NA AREIA", dica: "Só dá para cavar com a maré baixa. Use o medidor para achar.", escondido: 1, cava: 1, pts: [[2, 400], [3, 230], [3, 620], [2, 110]], dur: 2.4, nome: "CAVAR", des: "monte",
          fala: [["LUANA", "A caixa-preta tá enterrada por aqui. Cava quando a água baixar!"]],
          meio: { 1: [["DUDA", "Um pedaço da porta. Continua."]], 2: [["JUNINHO", "Um capacete. Não é esse. Continua."]], 3: [["DUDA", "Um crachá: Rafael, mensageiro. Falta um lugar."]] },
          ok: [["MARCOS", "Achei! Laranja, pesada, é ela. A caixa-preta."]], av: "CAIXA-PRETA ENCONTRADA" }
      ],
      14: [
        { t: "leva", obj: "LEVE A CAIXA-PRETA AO POSTO", dica: "No posto salva-vidas tem bateria para ligar ela.", itens: [["caixa", 3, 620]], dest: [4, 250], nome: "POSTO",
          fala: [["DUDA", "O posto salva-vidas ainda tem bateria. Leva a caixa pra lá!"]] },
        { t: "zona", obj: "PROTEJA A CAIXA-PRETA TOCANDO", sub: "A GRAVAÇÃO CHAMOU A HORDA", dica: "Fique perto da caixa-preta até a gravação acabar.", areas: [[4, 120, 420]], T: 44, mul: 1.15, som: [4, 250],
          fala: [["RÁDIO", "...Aurora Um, gravação de cabine. Reproduzindo."]],
          meio: { 0.3: [["RÁDIO", "Piloto: fomos atingidos! Rafael, segura a maleta! SEGURA!"]], 0.62: [["RÁDIO", "...(respiração)... tô vivo... eu tô vivo. A maleta tá inteira."]], 0.9: [["RÁDIO", "...eles me morderam. Vou andando até a Lapa. Se alguém ouvir... Lapa."]] },
          ok: [["DUDA", "Ele tava ferido e foi andando. Com a maleta. Até a Lapa."]], av: "GRAVAÇÃO COMPLETA" }
      ],
      15: [
        { t: "trilha", obj: "SIGA O RASTRO DO MENSAGEIRO", dica: "As marcas no chão levam até o próximo ponto.", itens: [["marca", 1, 350], ["marca", 2, 210], ["marca", 3, 160], ["marca", 3, 760], ["marca", 4, 330]],
          fala: [["LUANA", "Tem um rastro saindo do calçadão. Segue ele antes que a maré apague!"]],
          meio: { 2: [["LUANA", "Aqui ele caiu. E levantou."]], 4: [["DUDA", "Ele parou no posto. Entrou pra se cuidar sozinho."]] } },
        { t: "segs", obj: "LEIA O BILHETE NO POSTO", dica: "Tem um papel preso na parede do posto.", pts: [[4, 470]], dur: 2, nome: "LER O BILHETE", des: "bilhete" }
      ]
    },
    npcs: [{ q: "luana", p: [1, 460], ate: 1400, face: -1 }, { q: "duda", p: [4, 210], de: 1401, ate: 1499 }],
    cena: [
      { sala: 4, x: 470, T: 15, at: [{ q: "marcos", x: 440 }, { q: "duda", x: 400 }], bilhete: 1, falas: [[0.8, 4.2, "BILHETE", "Meu nome é Rafael. A maleta está comigo. Fui mordido."], [4.5, 8.6, "BILHETE", "Se alguém achar isso, não me deixe virar um deles com ela."], [9.4, 11.6, "DUDA", "Marcos... que foi?"], [11.8, 14.6, "MARCOS", "O casaco dele. A altura. O jeito de ficar parado olhando."]] },
      { sala: 1, x: 340, T: 11, at: [{ q: "marcos", x: 260 }, { q: "duda", x: 220 }, { z: "observador", x: 520, face: -1, ate: 6.4 }], falas: [[0.8, 4.4, "MARCOS", "Ele nunca tava caçando a gente. Ele tava esperando alguém chegar."], [6.8, 10.4, "LUANA", "A Lapa tá riscada no mapa. Vou apagar o risco."]] }
    ]
  },
  // ------------------------------------------------------------------ CAPÍTULO 7
  lapa: {
    quadros: [
      { sala: 0, x: 340, t: "Era Carnaval quando a luz acabou. As bandeirinhas ainda estão lá. A música é que não.", at: [{ q: "marcos", x: 290 }, { q: "duda", x: 330 }, { q: "luana", x: 390 }, { q: "juninho", x: 430 }] },
      { sala: 2, x: 500, t: "O bonde parou lotado em cima dos Arcos. Se ele andar de novo, varre a rua inteira.", at: [{ q: "juninho", x: 450 }] },
      { sala: 4, x: 420, t: "No alto da escadaria, alguém está sentado com uma maleta no colo. Está ali há dois anos.", at: [{ z: "observador", x: 480, face: -1 }] }
    ],
    chefes: { 7: "obs", 14: null, 15: "obs" },
    falas: {
      1: [["DUDA", "Última rua. Depois dela, ou a gente tem a cura, ou a gente tem um ao outro."]],
      3: [["JUNINHO", "Se eu ligar o bonde, vocês prometem que não contam que fui eu que quebrei?"]],
      5: [["LUANA", "Minha filha chama Bia. Se eu não voltar, alguém tem que saber o nome."]],
      7: [["MARCOS", "Rafael! A gente leu o bilhete! Rafael, escuta!"]],
      10: [["DUDA", "Ele parou por um segundo quando você falou o nome. Você viu?"]],
      13: [["LUANA", "Tá vindo gente demais. É tudo que sobrou do Carnaval."]]
    },
    atos: {
      7: [
        { t: "segs", obj: "LIGUE A ENERGIA DO BONDE", dica: "Três alavancas: na rua, nos Arcos e no sobrado.", pts: [[0, 455], [2, 560], [3, 300]], dur: 2.4, nome: "PUXAR A ALAVANCA", des: "alavanca",
          fala: [["MARCOS", "Ele recuou pra escadaria. Ele tá esperando a gente. Juninho, faz esse bonde andar!"]],
          meio: { 1: [["JUNINHO", "Uma fase! Faltam duas!"]], 2: [["JUNINHO", "Tá zumbindo! Só mais uma!"]] },
          ok: [["JUNINHO", "O bonde tá vivo! Puxa a alavanca nos Arcos e sai da frente!"]], av: "BONDE COM ENERGIA" }
      ],
      14: [
        { t: "defesa", obj: "DEFENDA O CONTROLE DO BONDE", sub: "O ÚLTIMO BLOCO", dica: "A alavanca do BONDE varre os Arcos.", alvo: [2, 640], hp: 2200, nome: "CONTROLE", des: "controle", mul: 1.35, caiu: "O BONDE PAROU",
          fala: [["LUANA", "É a Lapa inteira! Não deixa eles derrubarem o controle do bonde!"]],
          falhou: [["JUNINHO", "Cortaram a força! A gente tá cercado!"]],
          meio: { 0.35: [["JUNINHO", "Eu não vou correr. Não hoje."]], 0.7: [["DUDA", "Trinta e seis pessoas esperando. A gente volta pra elas."]] },
          ok: [["MARCOS", "A escadaria tá livre. Só falta ele."]], av: "A RUA ESTÁ LIVRE" }
      ],
      15: [
        { t: "chefe", obj: "ENFRENTE O MENSAGEIRO", dica: "Ele não quer brigar. Mas não consegue parar.", fala: [["MARCOS", "Rafael. Eu sei que você tá aí dentro. Deixa a gente terminar o que você começou."]], ok: [["DUDA", "Ele parou. Marcos, ele parou..."]], av: "ELE SE AJOELHOU" },
        { t: "segs", obj: "CHEGUE ATÉ ELE NA ESCADARIA", dica: "Suba até a escadaria e segure AÇÃO.", pts: [[4, 400]], dur: 1.8, nome: "CHEGAR PERTO", des: "mensageiro" }
      ]
    },
    arma: { nome: "BONDE", p: [2, 430], cor: "#ffd84a", salas: [2], de: 799, dur: 3.4, cd: 55, tipo: "bonde", des: "bonde", dica: "O BONDE VARRE OS ARCOS" },
    npcs: [{ q: "juninho", p: [2, 690], de: 800, ate: 1500, face: -1 }],
    cena: [
      { sala: 4, x: 420, T: 13.5, fx: "carnaval", at: [{ z: "observador", x: 470, face: -1, maleta: 1 }, { q: "marcos", x: 390 }, { q: "duda", x: 350 }], falas: [[0.8, 4, "", "(ele se ajoelha. empurra a maleta com as duas mãos)"], [4.4, 7.4, "RAFAEL", "...le...va..."], [7.8, 10.4, "DUDA", "Ele guardou. Dois anos, virado naquilo, e ele guardou."], [10.8, 13.2, "MARCOS", "Rafael..."]],
        escolha: { q: "O QUE FAZER COM O RAFAEL?", op: [["descanso", "DAR DESCANSO A ELE"], ["livre", "DEIXAR ELE IR"]] } },
      { sala: 4, x: 420, T: 8.5, fx: "carnaval", se: "descanso", at: [{ q: "marcos", x: 400 }, { q: "duda", x: 360 }], luz: "#fff4d0", falas: [[0.6, 3.6, "MARCOS", "Você entregou, mensageiro. Pode descansar."], [4.2, 8, "", "(a Duda escreve um nome na parede: RAFAEL)"]] },
      { sala: 4, x: 420, T: 8.5, fx: "carnaval", se: "livre", at: [{ z: "observador", x: 480, x2: 640, face: 1, ini: 2.6, anda: 1 }, { q: "marcos", x: 400 }, { q: "duda", x: 360 }], falas: [[0.6, 3.6, "MARCOS", "Vai. Você já fez a sua parte."], [4.2, 8, "DUDA", "Ele olhou pra trás. Você viu? Ele olhou pra trás."]] },
      { sala: 2, x: 500, T: 25, at: [{ q: "marcos", x: 470, maleta: 1 }, { q: "duda", x: 505 }, { q: "luana", x: 580, face: -1 }, { q: "juninho", x: 620, face: -1 }], falas: [[0.8, 4.8, "RÁDIO", "Butantan na escuta. O doutor Otávio não voltou. Quem fala?"], [5.2, 9.4, "MARCOS", "Marcos. Da Laje, no Rio. A gente está com a cura."], [9.8, 13, "", "(silêncio no rádio)"], [13.4, 16.6, "RÁDIO", "Marcos? ...Meu filho?"], [17.4, 20.4, "", "(a Duda segura a mão dele. o Juninho liga o motor)"], [20.8, 24.4, "LUANA", "Esse caminho aqui não tá riscado. São Paulo."]] },
      { preto: 1, T: 6.5, falas: [], titulo: ["HELL DE JANEIRO", "FIM DA CAMPANHA 1"] }
    ]
  }
};
