// ROTEIRO da campanha (só dados). Quem toca é o cinema.js. O porquê de cada escolha está em ROTEIRO.md.
// Fala = [quem, texto, expressão?, voz?]. Quem "" = ação, sem voz. Quadro = { img, cam:[x,y,zoom, x,y,zoom], falas, fx, sat, tom, troca, T }.
// falas[n]  = rádio, com o jogo andando.   trava[n] = o jogo para, na calmaria depois da onda n.   chefe[n] = entrada do chefe na onda n.
window.ROTEIRO = {
  // =================================================================== PRÓLOGO: a última tarde boa. Tudo que dói depois nasce aqui, sorrindo.
  prologo: {
    sat: 1.1,
    abre: [
      { img: "z1b_irmaos", alt: "z1_meninos", cam: [.5, .5, 1.04, .5, .46, 1.2], fx: "poeira", sat: 1.05, falas: [["MARCOS", "Meu irmão é cinco anos mais velho que eu. Quando a gente é pequeno, isso é um século."], ["", "(três notas, lá de cima)", "", "assobio"], ["MARCOS", "Minha mãe assobiava e os dois largavam a bola."]] },
      { img: "z2_protege", cam: [.5, .5, 1.04, .46, .44, 1.24], fx: "poeira", sat: .95, falas: [["MARCOS", "Eu era o menor da rua. Um dia três me cercaram no beco."], ["RAFAEL", "Fica atrás de mim."], ["MARCOS", "Ele abriu a sobrancelha nesse dia. E me botou o apelido: Marcão."], ["MARCOS", "Pra ver se eu crescia."]] },
      { img: "z3_adega_festa", cam: [.42, .5, 1.02, .58, .48, 1.16], fx: "poeira", sat: 1.12, falas: [["MARCOS", "Domingo. Festa de despedida da minha mãe."], ["MARCOS", "Eu achei que era só dela."]] }
    ],
    // conversas da festa: quem é obrigatório está em FALTA no etapas.js; os outros são para quem gosta de olhar
    festa: {
      nenem: [["DONA NENÉM", "Marquinho! Um guaraná."], ["MARCOS", "A senhora já deve quarenta."], ["DONA NENÉM", "Tô te dando motivo pra não esquecer de mim."]],
      duda: [["DUDA", "Trinta e duas pessoas nessa rua e nenhuma bebeu água."], ["MARCOS", "Tu conta todo mundo?"], ["DUDA", "Enfermeira conta. É costume."]],
      tiao: [["SEU TIÃO", "Vai chover."], ["MARCOS", "O céu tá limpo, seu Tião."], ["SEU TIÃO", "Trinta anos de vigia. Quando eu fico tranquilo é que dá errado."]],
      mae: [["DONA LÚCIA", "Cozinha do Butantan, meu filho. Carteira assinada. Tu acredita?"], ["MARCOS", "São Paulo é longe, mãe."], ["DONA LÚCIA", "Longe é quando não dá pra ouvir."], ["", "(ela assobia. três notas. ele ri)", "", "assobio"], ["DONA LÚCIA", "Tu com seis anos, quarenta dias de febre, e eu lavando prédio. Quem ficou foi ele."], ["DONA LÚCIA", "Cuida do teu irmão."], ["MARCOS", "Ele que é o mais velho."], ["DONA LÚCIA", "Por isso mesmo. Ninguém cuida do mais velho."]],
      jorge: [["SEU JORGE", "Rádio Laje, cento e quatro ponto nada! Pede uma música, Marcão!"], ["MARCOS", "Toca a da minha mãe."], ["SEU JORGE", "Essa eu toco todo dia. A placa dessa rádio só conhece ela."]],
      dede: [["DEDÉ", "Marcão, bota uma chuteira na conta."], ["MARCOS", "Aqui é adega, Dedé."], ["DEDÉ", "Então bota um guaraná. Hoje é a final, amanhã é o teste. Aí eu pago tudo."], ["MARCOS", "Amanhã tu paga."]],
      ademir: [["SEU ADEMIR", "Marcão, teu portão tá rangendo. Amanhã eu passo aí com o óleo."], ["MARCOS", "Faz três anos que é amanhã, seu Ademir."], ["SEU ADEMIR", "Então já tá quase. Primeiro eu retoco a onça do muro, que ela tá perdendo os dentes."]],
      wagner: [["WAGNER", "Um pedaço de carne e eu volto pro turno. Me chamaram na subestação."], ["MARCOS", "Num domingo?"], ["WAGNER", "Trocaram o cadeado de lá. E não fui eu."]],
      recibo: [["TONINHO RECIBO", "Boa tarde. Quantos moram nessa casa?"], ["MARCOS", "Quem quer saber?"], ["TONINHO RECIBO", "Pesquisa. Nome, idade, se já teve doença grave quando criança."], ["MARCOS", "Já tive fome."], ["TONINHO RECIBO", "Isso eu não anoto.", "sorriso"]],
      rafael: [["RAFAEL", "Encomenda pro senhor Marcão. Assina aqui."], ["MARCOS", "É um pão, Rafa."], ["RAFAEL", "Profissional é profissional."], ["", "(o Marcos tira o lápis da orelha e assina no saco de pão)", "", "lapis"], ["", "(a caixa de entrega da moto late)"], ["MARCOS", "Rafa. A tua caixa latiu."], ["RAFAEL", "É o Ralph. Achei no viaduto. Rafa e Ralph. Dupla."], ["MARCOS", "Tu deu o teu nome pro cachorro."], ["RAFAEL", "Quase. Ele escreve com PH."], ["RAFAEL", "Cadê a passageira? Ônibus não espera."]]
    },
    // ele cumpre a primeira promessa. É por isso que a segunda dói.
    leva: [
      { img: "z4a_rodoviaria", alt: "z3_adega_festa", cam: [.5, .5, 1.04, .54, .46, 1.2], fx: "poeira", sat: 1.02, falas: [["DONA LÚCIA", "Junta aqui, os dois. Sorri, Rafael."], ["", "(a máquina cospe a foto, ainda branca)", "", "foto"], ["RAFAEL", "Fica comigo. Tu perde tudo."], ["", "(ele guarda no bolso do peito)"]] },
      { img: "z4a_rodoviaria", alt: "z3_adega_festa", cam: [.54, .46, 1.2, .5, .42, 1.34], fx: "poeira", sat: 1, falas: [["RAFAEL", "Eu entrego ela na rodoviária e volto."], ["MARCOS", "Assina."], ["", "(ele ri. pega o lápis e assina no braço do irmão)", "", "lapis"]] },
      { img: "z4a_rodoviaria", alt: "z3_adega_festa", cam: [.42, .42, 1.4, .4, .4, 1.54], fx: "poeira", sat: .95, falas: [["", "(três notas, sumindo na descida)", "", "assobio"]] },
      { titulo: ["TRÊS HORAS DEPOIS", ""], T: 2.6, falas: [] }
    ],
    volta: [["RAFAEL", "Entregue. Janela, lado do sol."], ["MARCOS", "Três horas, Rafa. A rodoviária é quarenta minutos."], ["RAFAEL", "Trânsito."], ["MARCOS", "Chorou?"], ["RAFAEL", "Ela não."], ["MARCOS", "E tu?"], ["RAFAEL", "Capacete embaça."], ["MARCOS", "Obrigado por voltar."], ["RAFAEL", "Marcão. Eu sempre volto. É o trabalho."]],
    apaga: [["", "(o Rafael olha o relógio)"], ["", "(a luz da rua pisca. apaga. o morro inteiro apaga)", "", "apaga"], ["DUDA", "Marcos... olha a cidade.", "medo"], ["SEU TIÃO", "Isso não é queda de luz. Isso é a luz indo embora."], ["", "(o seu Ademir cai no fim da rua. e levanta errado)"], ["RAFAEL", "Fica atrás de mim."]],
    luta: [["RAFAEL", "Pega o que tiver na mão! Leva a Dona Neném pra dentro!"], ["MARCOS", "É o seu Ademir, Rafa! Ele ia ver o meu portão amanhã!"], ["RAFAEL", "Não é mais ele! Olha o olho!"], ["DUDA", "Pra dentro! Todo mundo pra dentro da adega!"]],
    muitos: [["DUDA", "Tem mais subindo. Marcos, é a rua inteira.", "medo"], ["RAFAEL", "Entra. Eu fecho."], ["MARCOS", "Fecha por dentro."], ["RAFAEL", "A trava é por fora, Marcão. Tu que não consertou."]],
    fim: [
      { img: "z4b_porta", alt: "z4_despedida", cam: [.5, .5, 1.04, .5, .56, 1.26], fx: "brasa", sat: .8, som: "horda", falas: [["MARCOS", "Rafa! Abre! RAFA!"], ["RAFAEL", "Quantos tem aí dentro?"], ["MARCOS", "Vinte e seis!"], ["RAFAEL", "Então são vinte e seis que eu entrego."]] },
      { img: "z4b_porta", alt: "z4_despedida", cam: [.5, .66, 1.5, .5, .7, 1.7], fx: "brasa", sat: .7, som: "nada", falas: [["", "(a mão dele fica um segundo na porta. aberta)"], ["RAFAEL", "Fica atrás da porta. Eu volto."], ["MARCOS", "Assina!"], ["", "(ninguém responde)"]] },
      { img: "z4c_isca", alt: "z5_moto", cam: [.5, .55, 1.04, .5, .5, 1.24], fx: "brasa", sat: .72, falas: [["", "(a moto acelera. e ele assobia. três notas, bem alto)", "", "assobio"], ["", "(a rua inteira vira para o som. e desce atrás dele)"]] },
      { img: "z5b_manha", alt: "z5_moto", cam: [.5, .55, 1.2, .5, .5, 1.02], fx: "poeira", sat: .5, som: "nada", falas: [["MARCOS", "De manhã a gente arrombou a porta."], ["MARCOS", "A moto tava no pé da ladeira. Ligada. Sem sangue. Sem ele."], ["MARCOS", "Ninguém viu. Ninguém ouviu. Meu irmão sumiu como quem vira a esquina."]] },
      { titulo: ["DOIS ANOS DEPOIS", ""], T: 3.4, falas: [] }
    ]
  },
  // =================================================================== 1. CONTAR GENTE
  adega: {
    vilao: { onda: 14, nome: "SEU ADEMIR", sub: "Quem se trancava, ele abria.", falas: [["SEU ADEMIR", "...amanhã..."], ["MARCOS", "Não. Hoje."]], cai: [["", "(a maquita engasga e para. chuva. ele cai de joelhos)"], ["SEU ADEMIR", "Desligou."], ["MARCOS", "Fica no chão.", "raiva"], ["SEU ADEMIR", "Marcão? Que dia é hoje?"], ["MARCOS", "Faz dois anos, seu Ademir."], ["SEU ADEMIR", "Dois anos. E eu te falei amanhã."], ["MARCOS", "Foram vinte e três.", "raiva"], ["SEU ADEMIR", "Vinte e quatro. Tu pulou a primeira.", "pesar"], ["MARCOS", "Eu não pulei. Eu não quis falar.", "pesar"], ["SEU ADEMIR", "É que nem mau contato, filho. Acende, apaga. Quando acendia, eu tava no meio do serviço."], ["SEU ADEMIR", "Eu via a minha mão. Mandava ela parar. Ela não era mais minha."], ["SEU ADEMIR", "Aí apagava de novo. E eu ficava aliviado. Isso é o que eu tenho mais vergonha.", "pesar"], ["MARCOS", "E agora?"], ["SEU ADEMIR", "Agora tá aceso. Firme. Nunca ficou tanto tempo."], ["SEU ADEMIR", "É porque tá acabando, né?"], ["", "(o Marcos abaixa a arma. não responde)"], ["SEU ADEMIR", "Na porta dela eu tava aceso.", "pesar"], ["SEU ADEMIR", "Eu vi ela ajeitar o cabelo. Quarenta anos de casado, e ela ajeitou o cabelo pra mim.", "pesar"], ["SEU ADEMIR", "Eu tinha uma palavra só pra dizer. E a boca não obedeceu.", "pesar"], ["SEU ADEMIR", "O relógio da cozinha parou às nove. Ela pediu pra eu ver. Eu falei: amanhã."], ["SEU ADEMIR", "Ela nunca mais pediu. Falou: deixa assim. Assim tu nunca chega atrasado.", "pesar"], ["MARCOS", "Ela sabia, seu Ademir.", "pesar"], ["SEU ADEMIR", "Sabia. O relógio ela esperou oito anos. A palavra, quarenta.", "pesar"], ["", "(ele leva a mão ao cinto)"], ["MARCOS", "Tira a mão daí!", "raiva"], ["", "(não é uma arma. é uma roldana, ainda no saquinho da loja)"], ["SEU ADEMIR", "Do teu portão. Comprei na véspera da festa. Dois anos no meu cinto."], ["SEU ADEMIR", "Vinte minutos de serviço, Marcão. Se esse portão corresse, o teu irmão tinha entrado junto.", "pesar"], ["SEU ADEMIR", "O Rafael tava vivo.", "pesar"], ["MARCOS", "Ele tá vivo."], ["MARCOS", "A moto tava ligada. Não tinha sangue. Ele falou que voltava."], ["DUDA", "Marcos."], ["MARCOS", "Ele nunca foi pontual."], ["DUDA", "Ele não vai voltar.", "pesar"], ["DUDA", "Toda noite você deixa a porta aberta e fala a mesma palavra que ele. Amanhã.", "pesar"], ["", "(só a chuva)"], ["SEU ADEMIR", "Deixa a porta do rapaz aberta, menina. A Dalva deixava a minha."], ["SEU ADEMIR", "Mas quem tá do lado de dentro, Marcão, tu fala hoje."], ["SEU ADEMIR", "Se tiver outro lugar depois daqui, eu vou atrás dela. Não é pra ela me perdoar. É só pra pedir.", "pesar"], ["SEU ADEMIR", "Primeiro eu arrumo o relógio. Depois eu falo."], ["MARCOS", "Não, seu Ademir. Primeiro o senhor fala.", "pesar"], ["SEU ADEMIR", "É. Primeiro eu falo.", "pesar"], ["", "(ele tira o capacete. ajeita o cabelo, do jeito que ela ajeitou)"], ["SEU ADEMIR", "Dalva. Cheguei.", "pesar"], ["", "(a mão desce. a chuva continua)"], ["MARCOS", "Descansa em paz, seu Ademir.", "pesar"]] },
    sat: .84,
    abre: [
      { img: "p01_morro", cam: [.5, .42, 1.02, .5, .55, 1.16], fx: "chuva", falas: [["MARCOS", "Faz dois anos que a luz caiu no Rio inteiro.", "", "n1"]] },
      { img: "p02b_beco", cam: [.5, .6, 1.04, .5, .5, 1.2], fx: "chuva", falas: [["MARCOS", "Na mesma noite, as pessoas começaram a apagar. O corpo continuava andando... mas quem morava ali dentro já tinha ido embora.", "", "n2"]] },
      { img: "p03_caderno", cam: [.42, .5, 1.05, .58, .5, 1.18], fx: "vela", falas: [["MARCOS", "Na Laje, sobraram trinta e sete. A gente conta toda noite. Comida, remédio e bala. Tudo dividido no caderno.", "", "n3"]] },
      { img: "p04_adega", cam: [.5, .5, 1, .56, .44, 1.2], fx: "chuva", falas: [["MARCOS", "Quem guarda o estoque sou eu. Marcos. O povo me chama de Marcão.", "", "n4"]] },
      { img: "p05b_solda", cam: [.42, .55, 1.05, .56, .42, 1.18], fx: "faisca", falas: [["MARCOS", "O que ninguém sabe é que eu quebrei a minha própria regra. Faz meses que eu tiro peça do estoque, escondido, pra montar esse rádio.", "", "n5"]] },
      { img: "p06_foto", cam: [.6, .5, 1.02, .3, .55, 1.32], fx: "poeira", sat: .7, falas: [["MARCOS", "Minha mãe foi trabalhar em São Paulo antes de tudo acabar. Eu nunca soube... se ela tá viva.", "", "n6"], ["MARCOS", "E do meu irmão sobrou uma moto ligada no pé da ladeira."]] },
      { img: "p08b_duda", cam: [.5, .45, 1.25, .5, .4, 1.34], fx: "chuva", raio: .15, boca: "p08", falas: [["DUDA", "Marcos! O vigia sumiu.", "", "d1"]] },
      { img: "p10_marcos_fala", cam: [.47, .3, 1.03, .42, .3, 1.12], fx: "poeira", boca: "p10", falas: [["MARCOS", "Tranca a porta, Duda! Eles vão vir por tudo quanto é buraco. Esse rádio não pode cair.", "", "m1"]] }
    ],
    falas: {
      1: [["DUDA", "O seu Tião não voltou da ronda e tem barulho na rua. Segura a adega que eu seguro o posto."]],
      2: [["DONA NENÉM", "Marquinho, bota um guaraná na conta."], ["MARCOS", "Dona Neném, a senhora já deve quarenta e um."], ["DONA NENÉM", "Então bota quarenta e dois."]],
      3: [["RÁDIO", "...um... dois... três..."], ["MARCOS", "Duda, é você contando?"], ["DUDA", "Eu conto em silêncio, Marcos."]],
      5: [["RÁDIO", "...dezenove... vinte... vinte e um..."], ["DONA NENÉM", "Apaga a luz, minha filha. É ele."]],
      6: [["RÁDIO", "...trinta e cinco... trinta e seis..."], ["MARCOS", "Parou. Ele parou no trinta e seis."], ["DUDA", "Falta um."]],
      7: [],
      8: [["DONA NENÉM", "Que barulheira. Tem gente querendo dormir."], ["MARCOS", "Desculpa, Dona Neném."], ["DONA NENÉM", "Desculpa não. Guaraná."]],
      9: [["MARCOS", "A chuva parou?"], ["DUDA", "Não. Os bichos é que pararam."]],
      10: [["DUDA", "Trinta e seis. Contei duas vezes."], ["MARCOS", "Por que duas?"], ["DUDA", "Porque da primeira eu queria ter errado."]],
      12: [["DUDA", "Tem um na esquina. Faz dez minutos que ele não se mexe."], ["MARCOS", "Morto?"], ["DUDA", "Não. Olhando."]],
      13: [["MARCOS", "Tem dois pontos vermelhos dentro do capuz dele. Não piscam."], ["DUDA", "Tá olhando pra onde?"], ["MARCOS", "Pra adega. Como se conhecesse."]],
      14: [],
      antena: [["MARCOS", "A antena voou pra laje do quintal. Sem ela esse rádio é uma caixa de sapato."]],
      antenaOk: [["MARCOS", "Antena na mão."], ["DUDA", "Então volta com a mão inteira."]],
      chave: [["MARCOS", "Ele tava com a chave do gerador do baile. Fechada na mão. Por que alguém guarda uma chave dois anos?"]],
      gerador: [["DUDA", "Isso vai acordar o morro inteiro! Não deixa ele parar, Marcos!"]],
      bateria: [["MARCOS", "Bateria carregada. Falta a placa de memória."]],
      15: [["DUDA", "Aquele é o Seu Jorge. Da rádio."], ["MARCOS", "Ele tá com a placa no bolso. Levou a rádio junto."], ["DUDA", "Então vai com calma, Marcos. Era gente boa."]],
      placa: [["MARCOS", "Desculpa, Seu Jorge. Prometo que vai tocar de novo."]]
    },
    // reflexões do Marcos sozinho, dentro do jogo
    pensa: { 10: [["", "(a mão dele treme. ele segura o pulso com a outra)"], ["DUDA", "Que foi?"], ["MARCOS", "Frio."]], 2: [["MARCOS", "Dois anos fechando essa porta."], ["MARCOS", "Toda noite eu acho que ouvi a moto dele.", "pesar"]], 13: [["MARCOS", "Trinta e sete nomes no caderno."], ["MARCOS", "Eu sei o aniversário de todos. Ninguém comemora mais.", "pesar"]] },
    trava: {
      4: [["DUDA", "Essa voz contando no rádio... eu conheço.", "medo"], ["DUDA", "Logo depois do Apagão um capitão subiu aqui. Botava todo mundo em fila e contava em voz alta.", "pesar"], ["MARCOS", "E quando acabava de contar?"], ["DUDA", "...", "engole"], ["DUDA", "É por isso que eu conto baixo.", "pesar"]],
      11: [["DONA NENÉM", "Marquinho. Tua mãe te chamava lá de cima da laje. Não gritava. Assobiava."], ["", "(três notas)", "", "assobio"], ["DONA NENÉM", "Tu largava a bola na hora."], ["MARCOS", "...Ainda largo, Dona Neném.", "sorriso"]],
      8: [["DUDA", "Toda noite você deixa a porta cinco minutos destrancada. Eu conto."], ["MARCOS", "Ele ficou de voltar.", "olhos"], ["DUDA", "Faz dois anos, Marcos."], ["MARCOS", "Ele nunca foi pontual.", "sorriso"], ["", "(ela não ri. e também não tranca)"]]
    },
    fim: [
      { img: "p05b_solda", cam: [.6, .5, 1.3, .62, .5, 1.5], fx: "faisca", falas: [["RÁDIO", "...kssh... aqui é o Instituto Butantan, em São Paulo... alguém na escuta?"]] },
      { img: "p10_marcos_fala", cam: [.45, .4, 1.2, .42, .36, 1.34], fx: "poeira", boca: "p10", falas: [["MARCOS", "Aqui! Aqui é o Marcos, favela da Laje, no Rio! Tem gente viva aqui!"]] },
      { img: "b1_otavio", cam: [.5, .5, 1.04, .5, .42, 1.24], fx: "estatica", falas: [["DR. OTÁVIO", "Faz dois anos que eu faço essa pergunta."], ["DR. OTÁVIO", "Escuta. A cura existe. A gente mandou pro Rio de helicóptero, faz três noites. Ele caiu."], ["DR. OTÁVIO", "Tá em algum lugar dessa cidade, numa maleta. E a cidade tá no escuro."], ["DR. OTÁVIO", "Ela saiu do sangue de um menino. Do Rio. Faz mais de vinte anos."]] },
      { img: "b1_otavio", cam: [.7, .4, 1.5, .78, .38, 1.7], fx: "estatica", sat: .55, falas: [["", "(atrás dele, no corredor, alguém assobia. três notas)", "", "assobio"]] },
      { img: "p07_marcos_vira", cam: [.5, .36, 1.4, .5, .34, 1.62], fx: "poeira", sat: .7, som: "nada", falas: [["", "(o Marcos para de respirar)"]] },
      { img: "b2_explosao", cam: [.5, .5, 1.1, .5, .5, 1.02], fx: "estatica", treme: 1, som: "boom", falas: [["DR. OTÁVIO", "Se vocês acharem, tragam. É a única que... Fecha a porta! FECHA A PORTA!"], ["RÁDIO", "...kssshhhhhh... SINAL PERDIDO"]] },
      { img: "p08b_duda", cam: [.5, .4, 1.2, .5, .38, 1.36], fx: "chuva", boca: "p08", falas: [["DUDA", "Marcos? Que foi?"]] },
      { img: "p06_foto", cam: [.45, .5, 1.1, .28, .55, 1.5], fx: "poeira", sat: .75, falas: [["MARCOS", "Nada. Interferência."]] },
      { img: "p08b_duda", cam: [.5, .4, 1.3, .5, .4, 1.36], fx: "chuva", boca: "p08", falas: [["DUDA", "O Rio é grande demais pra procurar a pé. A gente precisa de um carro."], ["MARCOS", "E de juízo."], ["DUDA", "Carro é mais fácil."]] }
    ]
  },
  // =================================================================== 2. CONTAR O QUE VIU
  lava: {
    vilao: { onda: 14, nome: "MOACIR DESMANCHE", sub: "Tudo que some na rua aparece com ele.", falas: [["", "(lataria batendo. cheiro de borracha queimada)"], ["JUNINHO", "Seu Moacir. Do desmanche.", "susto"], ["MARCOS", "Ele tá vestido de carro?"], ["JUNINHO", "Ele desmontou metade dos carros dessa rua."], ["MARCOS", "E a outra metade?"], ["JUNINHO", "Eu escondi."]], cai: [["", "(a última chapa cai no chão molhado. embaixo dela tem só um homem de macacão)"], ["SEU MOACIR", "Juninho. Me passa a chave dez."], ["MARCOS", "Não chega perto dele.", "raiva"], ["JUNINHO", "Tá aqui, seu Moacir.", "pesar"], ["SEU MOACIR", "Isso é a doze."], ["JUNINHO", "Eu sempre confundia."], ["SEU MOACIR", "Confundia nada. Tu queria que eu explicasse de novo."], ["", "(o Juninho não consegue responder)"], ["MARCOS", "O senhor sabe o que fez aqui?"], ["SEU MOACIR", "Sei. Fala baixo, que o moleque tá ouvindo."], ["SEU MOACIR", "Falta uma roda. Aro dezesseis. Ela faz sete na sexta."], ["JUNINHO", "Seu Moacir.", "pesar"], ["SEU MOACIR", "Eu sei. Eu sei que não faz. Me deixa falar assim mais um pouco.", "pesar"], ["SEU MOACIR", "Eu chegava preto de graxa e ela vinha correndo. Eu falava: espera, filha. Deixa o pai lavar a mão."], ["SEU MOACIR", "Toda noite ela esperava. Pulando num pé só."], ["SEU MOACIR", "Ela desenhou a bicicleta pra mim. Com as duas rodas. Pra eu não esquecer.", "pesar"], ["SEU MOACIR", "Nessa noite eu não mandei esperar.", "pesar"], ["JUNINHO", "Eu achei a roda.", "pesar"], ["JUNINHO", "Faz um ano. Tá embaixo do banco da Jurema. Eu não tive coragem de vir aqui trazer.", "pesar"], ["SEU MOACIR", "Aro dezesseis?"], ["JUNINHO", "Dezesseis."], ["SEU MOACIR", "Então põe. Não precisa pintar. Só deixa ela em pé.", "pesar"], ["JUNINHO", "Eu ponho.", "pesar"], ["", "(no alto da pilha, um pneu que ele mesmo acendeu escorrega. e desce, em chamas, na direção do menino)"], ["DUDA", "O pneu! Juninho!", "susto"], ["SEU MOACIR", "Sai da frente, moleque."], ["", "(ele fica de pé entre os dois. a chuva escorre pelas mãos dele. ele olha. estão limpas)"], ["", "(ele se abaixa e abre os braços, do jeito que se abre para uma criança)"], ["SEU MOACIR", "Vem. O pai já lavou a mão.", "pesar"], ["", "(o fogo entra no abraço. ele não solta)"], ["JUNINHO", "Era a doze mesmo.", "pesar"]] },
    sat: .78,
    abre: [
      { img: "l1_ruas", cam: [.5, .55, 1.02, .5, .5, 1.16], fx: "chuva", falas: [["MARCOS", "Três ruas até o Juninho. De dia dava o tempo de um cigarro."], ["DUDA", "Você não fuma."], ["MARCOS", "Parei. Faltou cigarro."]] },
      { img: "l2_fresta", cam: [.5, .5, 1.05, .52, .45, 1.24], fx: "chuva", falas: [["JUNINHO", "Vocês são loucos."], ["MARCOS", "A gente precisa de um carro."], ["JUNINHO", "Todo mundo precisava."]] },
      { img: "l3_jurema", cam: [.4, .5, 1.02, .58, .5, 1.18], fx: "poeira", falas: [["JUNINHO", "Essa é a Jurema. Fala baixo que ela se magoa."], ["DUDA", "Ela anda?"], ["JUNINHO", "Ela pensa no assunto."]] },
      { img: "l3_jurema", cam: [.7, .35, 1.5, .8, .3, 1.7], fx: "poeira", sat: .55, som: "batida", falas: [["", "(três batidas. uma pausa. três batidas)"], ["DUDA", "Esse é o toque da Laje."]] }
    ],
    falas: {
      1: [["JUNINHO", "Fala baixo e corre rápido. A rua daqui escuta."]],
      2: [["DUDA", "Três batidas, de novo. Vem de dentro da caixa d'água."]],
      4: [["MARCOS", "Juninho, cadê o teu pessoal?"], ["JUNINHO", "Viajou."], ["MARCOS", "Pra onde?"], ["JUNINHO", "Depois eu conto."]],
      5: [["RÁDIO", "...um... dois... três..."], ["SEU TIÃO", "Desliga isso! Era essa voz do lado de fora da caixa. A noite toda."]],
      6: [["JUNINHO", "Uma bota forte, uma arrastada. Se eu ouvir esse passo eu corro. Tô avisando."]],
      7: [],
      8: [["SEU TIÃO", "Da caixa d'água eu ouvi eles no rádio. Obedecem um tal de Dono do Escuro."], ["JUNINHO", "Isso é lenda."], ["SEU TIÃO", "Lenda não dá ordem."]],
      9: [["SEU TIÃO", "Dois dias no escuro e a primeira coisa que eu vejo é a cara do Marcão."], ["MARCOS", "De nada, seu Tião."]],
      12: [["SEU TIÃO", "Aquele ali passou por mim na rua. Me viu. E foi embora."], ["DUDA", "Eles não vão embora."], ["SEU TIÃO", "Esse foi."]],
      13: [["MARCOS", "O olho daquele ali é vermelho. Aceso."], ["DUDA", "Isso não é doença. Alguém pôs."]],
      14: []
    },
    // reflexões do Marcos sozinho, dentro do jogo
    pensa: { 1: [["", "(ele lava a mão. lava de novo. lava de novo)"], ["JUNINHO", "Já tá limpo, Marcão."], ["MARCOS", "Quase."]], 3: [["MARCOS", "O Juninho fala com carro. A Duda fala com número."], ["MARCOS", "E eu, com um rádio quebrado, achando os dois esquisitos.", "sorriso"]] },
    trava: {
      5: [["SEU TIÃO", "Trinta anos de vigia. Dormi uma vez. Dez minutos."], ["JUNINHO", "E o que aconteceu?"], ["SEU TIÃO", "Nada. Não roubaram nada. Não morreu ninguém."], ["SEU TIÃO", "Faz dezoito anos que eu espero a conta chegar.", "pesar"]],
      10: [["JUNINHO", "Dois anos eu durmo do lado da Jurema. Nunca virei a chave."], ["DUDA", "Medo de não pegar?"], ["JUNINHO", "Medo de pegar.", "pesar"], ["JUNINHO", "Se ela pega, eu não tenho mais desculpa pra ficar.", "pesar"]]
    },
    atos: {
      3: [{ fala: [["DUDA", "Agora! Sobe a escada do pátio e abre a caixa d'água!"]], ok: [["SEU TIÃO", "Não atira! É o Tião!"], ["DUDA", "Dois dias aí dentro, seu Tião?"], ["SEU TIÃO", "Olha o lado bom. Tomei banho."], ["DUDA", "Trinta e sete. Marcos, são trinta e sete."]] }],
      7: [{ fala: [["JUNINHO", "Eles param, mas eles voltam. Eles sempre voltam. Faltam três peças pra Jurema: bateria, bobina e óleo."]], meio: { 1: [["JUNINHO", "Ela gostou dessa. Faltam duas."]], 2: [["JUNINHO", "Mais uma e ela acorda."]] }, ok: [["JUNINHO", "Montada. Quando eu virar a chave, a rua inteira vai saber."]] }],
      14: [{ fala: [["JUNINHO", "Vou dar partida! Não deixa encostarem nela!"]], falhou: [["JUNINHO", "Não... era a última. Era tudo que eu tinha."]], meio: { .3: [["JUNINHO", "Marcos. Eu preciso contar uma coisa."], ["JUNINHO", "Farda preta. Operação Limpeza. Botaram a minha rua em fila."]], .62: [["JUNINHO", "Eles não atiravam só nos mortos. A minha irmã tava viva. Eu tava debaixo do carro. Eu não saí."]], .85: [["MARCOS", "Quantos anos tu tinha?"], ["JUNINHO", "Dezessete."], ["MARCOS", "Então sai agora."]] }, ok: [["JUNINHO", "...Saí."]] }],
      15: [{ fala: [["JUNINHO", "Se eu ligar aqui eles escutam. Empurra até a rua de trás!"]], meio: { .3: [["DUDA", "Tá indo! Não para!"]], .7: [["JUNINHO", "Força, Jurema! Quer dizer, força, gente!"]] } }]
    },
    fim: [
      { img: "l4_volante", cam: [.5, .5, 1.05, .46, .42, 1.24], fx: "chuva", falas: [["JUNINHO", "Vai, Jurema. Só mais uma vez."], ["", "(o motor tosse. falha. tosse de novo)", "", "motor"], ["", "(e pega)"]] },
      { img: "l4_volante", cam: [.44, .4, 1.4, .44, .38, 1.55], fx: "chuva", sat: .7, som: "nada", falas: [["MARCOS", "Como chamava a tua irmã?"], ["JUNINHO", "..."], ["JUNINHO", "Jurema."]] },
      { img: "l5_partida", cam: [.4, .5, 1.02, .6, .5, 1.16], fx: "chuva", falas: [["SEU TIÃO", "Vão. Eu volto pra Laje e conto pra todo mundo: tem um carro na rua!"], ["DUDA", "Tem luz na quadra. Refletor. Alguém ligou ontem."]] }
    ]
  },
  // =================================================================== 3. CONTAR OS DIAS
  quadra: {
    agente: { onda: 8, fase: 1, falas: [["", "(passos. sapato social no cimento molhado)"], ["LUANA", "Quem vem de terno num lugar desses?", "medo"], ["HOMEM DE TERNO", "Boa noite. Quem são vocês?"], ["JUNINHO", "Depende de quem quer saber."], ["", "(a Duda não responde. só olha a maleta)"], ["MARCOS", "E tu quer saber pra quê? O que tu veio fazer aqui?"], ["", "(ele olha um por um)"], ["HOMEM DE TERNO", "Bom. Vocês não devem ser tão importantes assim."], ["HOMEM DE TERNO", "Acho que não são vocês que eu estou procurando."]], some: [["DUDA", "Cadê ele?", "susto"], ["MARCOS", "Foi embora. Sem um amassado no terno."], ["MARCOS", "Caiu um negócio do bolso dele. É um cartão de acesso."], ["MARCOS", "Agente 000. F, B, P. O que será que deve ser isso?", "", "", "cartao"], ["JUNINHO", "Deve ser filho da puta.", "", "", "cartao"], ["MARCOS", "Não. É com B de bola.", "", "", "cartao"], ["JUNINHO", "Pra mim ele continua sendo um filho da puta.", "", "", "cartao"], ["DUDA", "Federação Brasileira do Poder.", "", "", "cartao"], ["DUDA", "É tipo o FBI, só que daqui."], ["DUDA", "Eles investigam gente grande e não prestam conta pra ninguém."], ["DUDA", "Só aparecem quando o problema é muito sério."], ["LUANA", "E o que um cara desses veio fazer aqui?", "medo"], ["MARCOS", "Ele disse que não era a gente que ele procurava."], ["DUDA", "Então quem ele tá procurando?"], ["", "(ninguém responde. o Marcos guarda o cartão no bolso)"]] },
    sat: .86,
    vilao: { onda: 14, nome: "TONINHO RECIBO", sub: "Ele achou que estava salvando todo mundo.", falas: [["TONINHO RECIBO", "Boa noite. Nome completo, por favor. Ainda tem vaga no abrigo.", "sorriso"], ["MARCOS", "Eu te conheço. Tu tava na festa.", "olhos"], ["TONINHO RECIBO", "Eu tava em todas as festas. Lá tem cama, comida e luz. É só entrar na fila."], ["JUNINHO", "Minha irmã entrou nessa fila.", "medo"], ["TONINHO RECIBO", "Então ela tá salva, garoto. Fica tranquilo.", "sorriso"]], cai: [["", "(os refletores caem um por um. sobra um só, em cima dele)"], ["TONINHO RECIBO", "Calma, gente. Tem vaga pra todo mundo. Eu consigo encaixar vocês."], ["MARCOS", "Dezessete pessoas, Toninho.", "raiva"], ["TONINHO RECIBO", "Dezessete salvos. Eu levei um por um até a porta.", "sorriso"], ["TONINHO RECIBO", "Vinha gente da rua de baixo pedir pra entrar na lista. Eu botava. Não deixei ninguém de fora."], ["JUNINHO", "Minha irmã te deu café.", "raiva"], ["TONINHO RECIBO", "Deu. Sem açúcar. Eu arrumei pra ela uma cama do lado da janela.", "sorriso"], ["TONINHO RECIBO", "Ela tá lá dentro, garoto. Tá todo mundo lá dentro.", "sorriso"], ["", "(o refletor pisca. no escuro, em volta da quadra, tem gente parada)"], ["TONINHO RECIBO", "Quem é que tá aí?"], ["MARCOS", "Tu que chama eles pelo nome. Pergunta."], ["TONINHO RECIBO", "Não pode ser. Eles tão no abrigo. Tá tudo na prancheta. Cadê a minha prancheta?", "medo"], ["", "(a prancheta está com o Juninho)"], ["JUNINHO", "Dona Célia. Beto da padaria. Seu Arlindo.", "pesar"], ["", "(a cada nome, alguém no escuro dá um passo)"], ["TONINHO RECIBO", "Para. Para de ler.", "medo"], ["JUNINHO", "Eu não tô lendo."], ["", "(a prancheta está virada para baixo)"], ["JUNINHO", "Os gêmeos do trinta e dois. Kelly. O bebê da Kelly.", "pesar"], ["TONINHO RECIBO", "Eu vi eles entrarem! Tinha luz lá dentro! Tinha comida na mesa!", "medo"], ["JUNINHO", "Jurema.", "pesar"], ["", "(embaixo de todas as folhas tem um recibo dobrado em quatro)"], ["JUNINHO", "Tem mais um. Tá embaixo de todos. A letra é caprichada."], ["JUNINHO", "Manuela. Sete anos. Uma mala.", "pesar"], ["TONINHO RECIBO", "Essa não. Essa aí tu não lê.", "medo"], ["MARCOS", "Quem é Manuela?"], ["TONINHO RECIBO", "É a minha filha. A primeira que eu levei. Caprichei na letra.", "pesar"], ["TONINHO RECIBO", "Falaram que lá ela ficava boa. Aí eu pensei: se tem lugar pra minha, tem lugar pra rua inteira.", "pesar"], ["MARCOS", "E tu viu ela de novo?"], ["TONINHO RECIBO", "Só quando fechasse a cota. Toda semana faltava mais um.", "pesar"], ["TONINHO RECIBO", "Quando fechou, eu voltei lá. De camisa passada. A maca já tava pronta. Com o meu nome. Antônio.", "pesar"], ["", "(o último refletor apaga. no escuro, um passo pequeno)"], ["TONINHO RECIBO", "Manu? É o pai, filha. Eu guardei o teu recibo.", "pesar"], ["", "(silêncio. quando a luz volta, só tem papel no chão)"], ["DUDA", "Você escreveu o nome dele?", "pesar"], ["JUNINHO", "Escrevi. Antônio. Do lado do dela.", "pesar"]] },
    abre: [
      { img: "q1_torcida", cam: [.5, .35, 1.3, .5, .5, 1.02], fx: "poeira", falas: [["MARCOS", "Final do campeonato. Dois a dois, quarenta e quatro do segundo tempo. Da festa dava pra ouvir a torcida. Aí a luz do Rio acabou."], ["JUNINHO", "Eles ainda tão torcendo?"], ["MARCOS", "Ainda tão esperando."]] },
      { img: "q2_luana", cam: [.5, .5, 1.05, .52, .42, 1.26], fx: "poeira", falas: [["LUANA", "Ei! Vocês do carro! Tão dois anos atrasados!"]] }
    ],
    falas: {
      1: [["LUANA", "A porta travou por fora. Tô aqui faz dois dias. Avaliação do lugar: uma estrela."]],
      2: [["DUDA", "Quem é você?"], ["LUANA", "Luana. Motogirl. Já entreguei pizza em tiroteio. Quente."]],
      3: [["LUANA", "Tenho um mapa. Lugar riscado não existe mais."], ["MARCOS", "E a Laje?"], ["LUANA", "A Laje eu circulei."]],
      5: [["RÁDIO", "...sete... oito... nove..."], ["LUANA", "Tem alguém contando nessa frequência."], ["JUNINHO", "Ele achou a gente."]],
      6: [["JUNINHO", "Se a gente faz barulho ele acha. Se faz silêncio ele acha também."], ["MARCOS", "Então faz barulho."]],
      7: [],
      8: [["LUANA", "Motoboy fala dele. O Dono do Escuro. Máscara preta. Não tira nem pra comer."], ["MARCOS", "Por que esse nome?"], ["LUANA", "Dizem que foi ele que desligou o Rio. Ninguém perguntou duas vezes."]],
      10: [["LUANA", "Dois dias olhando esse placar. Sabe o que é ruim de empate? Ninguém vai pra casa."]],
      13: [["MARCOS", "Ele tá na arquibancada. Todo mundo em pé e ele sentado."]],
      14: []
    },
    // reflexões do Marcos sozinho, dentro do jogo
    pensa: { 6: [["DUDA", "Você tá bem?"], ["MARCOS", "Tô de boa sozinho."], ["", "(ele passa o polegar no lápis)"], ["DUDA", "Você mexe nesse lápis toda vez que mente."], ["MARCOS", "Que lápis?"]], 8: [["MARCOS", "Dois a dois. Única final que eu perdi. Eu tava na festa da minha mãe."], ["MARCOS", "Meu irmão gritava tanto que perdia a voz. Voltava pra casa assobiando.", "pesar"]] },
    trava: {
      4: [["JUNINHO", "O camisa 10 ali é o Dedé. Eu que lavei a chuteira dele pro teste."], ["LUANA", "Passou?"], ["JUNINHO", "Era na segunda. A luz caiu no domingo.", "pesar"], ["MARCOS", "Ele ainda me deve um guaraná."]],
      11: [["DUDA", "Quem é Bia?"], ["LUANA", "Onde tu viu esse nome?", "susto"], ["DUDA", "Tá escrito no seu capacete."], ["LUANA", "É meu tipo sanguíneo.", "sorriso"], ["", "(ninguém ri. ela vira o capacete de lado)"]]
    },
    atos: {
      7: [{ fala: [["LUANA", "Eles odeiam luz forte! Liga os três refletores que eles ficam lentos!"]], meio: { 1: [["LUANA", "Um! Tão tapando a cara!"]], 2: [["LUANA", "Dois! Falta um!"]] }, ok: [["JUNINHO", "Olha isso. Parece noite de final."]] }],
      14: [{ fala: [["LUANA", "Tão vindo pelos dois gols! Segura o meio de campo!"]], meio: { .33: [["LUANA", "Bia não é tipo sanguíneo."]], .66: [["LUANA", "É a minha filha. Tinha sete anos. Hoje tem nove. Tá em São Paulo. Ou tava."], ["MARCOS", "Então a gente vai lá perguntar."]] }, ok: [["LUANA", "Se essa cura existe, eu levo vocês até o fim do mundo. Sem taxa."]] }],
      15: [{ fala: [["LUANA", "A chave tá no pescoço do camisa 10."], ["JUNINHO", "Desculpa, Dedé. Jogou muito."]] }, { ok: [["LUANA", "Ar!"], ["LUANA", "Agora me dá uma arma e cinco estrelas."]] }, { fala: [["LUANA", "Esse jogo termina hoje!"]] }]
    },
    fim: [
      { img: "q1_torcida", cam: [.5, .3, 1.5, .5, .24, 1.7], fx: "poeira", sat: .6, som: "nada", falas: [["", "(o último cai. a quadra fica em silêncio)"], ["", "(o placar estala, treme... e vira sozinho)", "", "placar"]] },
      { img: "q3_placar", cam: [.5, .3, 1.3, .5, .55, 1.04], fx: "poeira", sat: 1, falas: [["JUNINHO", "Três a dois. Pra quem?"], ["LUANA", "Pra quem vai pra casa."]] },
      { img: "q3_placar", cam: [.5, .65, 1.3, .5, .62, 1.42], fx: "poeira", falas: [["MARCOS", "Então somos quatro."], ["JUNINHO", "Cinco. Com a Jurema."]] },
      { img: "p01_morro", cam: [.5, .5, 1.1, .4, .6, 1.4], fx: "chuva", sat: .55, falas: [["RÁDIO", "...Marcos... é o Tião... eles tão subindo... todos eles... kssshh"]] }
    ]
  },
  // =================================================================== 4. A CONTA QUE NÃO FECHA
  laje: {
    sat: .7,
    abre: [
      { img: "p02b_beco", cam: [.5, .5, 1.1, .5, .5, 1.3], fx: "chuva", falas: [["MARCOS", "Foi a transmissão. A gente chamou o mundo. O mundo errado escutou."]] },
      { img: "j1_paredao", cam: [.5, .6, 1.04, .5, .42, 1.18], fx: "chuva", falas: [["LUANA", "Isso aí toca?"], ["MARCOS", "Tocava até em Niterói."]] },
      { img: "j2_nenem", cam: [.5, .5, 1.04, .46, .42, 1.3], fx: "vela", falas: [["DONA NENÉM", "Que dia é hoje, minha filha?"], ["DUDA", "Sexta, vó."], ["DONA NENÉM", "Então tem baile."], ["", "(a Duda não responde. dobra a coberta de novo)"]] }
    ],
    falas: {
      1: [["DUDA", "Trinta e sete. A gente tira os trinta e sete daqui."]],
      2: [["SEU TIÃO", "Marcão! Eu falei do carro pra todo mundo. Ninguém acreditou no carro."], ["JUNINHO", "Ela tem nome."]],
      3: [["DONA NENÉM", "Marquinho, quanto eu tô devendo?"], ["MARCOS", "Quarenta e três guaranás."], ["DONA NENÉM", "Então ainda não posso morrer."]],
      5: [["JUNINHO", "Sumiu remédio do posto. Quase tudo."], ["DUDA", "Depois eu vejo isso."], ["JUNINHO", "Duda, quem..."], ["DUDA", "Depois."]],
      6: [["MARCOS", "Tua mão tá tremendo."], ["DUDA", "É frio."], ["MARCOS", "Tá trinta graus, Duda."]],
      7: [],
      8: [["DONA NENÉM", "Que música boa."], ["JUNINHO", "Não tem música, Dona Neném."], ["DONA NENÉM", "Ainda não."]],
      10: [["DONA NENÉM", "Fecha a janela, Duda, que tá entrando um frio..."], ["MARCOS", "Duda. A janela tá fechada."]],
      12: [["RÁDIO", "...a Laje não. Repito. Na Laje ninguém encosta..."], ["DUDA", "Quem deu essa ordem?"], ["MARCOS", "Alguém que conhece a gente."]],
      13: [["MARCOS", "A tua avó tá com febre?"], ["DUDA", "Ela tá bem."], ["MARCOS", "Duda."], ["DUDA", "Ela tá bem, Marcos."]],
      14: []
    },
    // reflexões do Marcos sozinho, dentro do jogo
    pensa: { 3: [["JUNINHO", "Tu nunca tem medo, né?"], ["MARCOS", "Medo de quê?"], ["", "(ele põe a mão no bolso, pra ela parar de tremer)"]], 8: [["MARCOS", "Quarenta e três guaranás."], ["MARCOS", "Se eu perdoar essa dívida, ela vai achar que eu desisti dela.", "pesar"]] },
    trava: {
      5: [["DONA NENÉM", "Criei nove. Enterrei quatro. Essa aí veio de brinde."], ["DUDA", "Vó."], ["DONA NENÉM", "A mãe dela deixou comigo pra eu olhar uma tarde. Faz vinte e seis anos."], ["DONA NENÉM", "Tarde boa.", "sorriso"]],
      11: [["MARCOS", "Eu tirei peça do estoque. Meses. A bateria do posto fui eu.", "pesar"], ["DUDA", "Eu sei."], ["MARCOS", "Desde quando?"], ["DUDA", "Desde a primeira."], ["MARCOS", "E por que não falou?"], ["DUDA", "Porque eu também tirei uma coisa.", "pesar"], ["", "(ela sai antes que ele pergunte o quê)"]]
    },
    chefe: {
      14: { nome: "O OBSERVADOR", sub: "Tudo que ele vê, alguém assiste.", falas: [["", "(dois pontos vermelhos correm pelas lajes. saltam de um telhado para o outro)"], ["LUANA", "Tem alguém em cima da casa da Dona Neném.", "medo"], ["", "(ele desce na frente da porta dela. põe a mão no trinco)"], ["DUDA", "Sai da porta da minha avó.", "raiva"], ["", "(a cabeça vira. dentro do capuz, dois olhos acesos)"], ["ELIAS", "Ela tá aí dentro?"], ["DUDA", "Ela quem?", "medo"], ["ELIAS", "Não. Também não."]], cai: [["", "(ele está de joelhos, sem o capuz. os olhos falham: acendem, apagam, acendem)"], ["ELIAS", "Fica parado. Eu tô te perdendo."], ["MARCOS", "Acabou, Elias."], ["ELIAS", "Dois anos que ninguém fala o meu nome."], ["MARCOS", "Por que tu botou esse olho?"], ["ELIAS", "Pra enxergar no escuro. Falaram que assim eu achava ela."], ["DUDA", "Achava quem?"], ["ELIAS", "A Sônia. Ela segurava a luz pra mim."], ["ELIAS", "O transformador estourou na minha frente. Um clarão. E depois, mais nada.", "pesar"], ["ELIAS", "Eu falei: Sônia, acende. Achei que era a cidade que tinha apagado. Era eu.", "pesar"], ["ELIAS", "Aí ela começou a gritar.", "pesar"], ["ELIAS", "Não gritou socorro. Gritou o meu nome.", "pesar"], ["ELIAS", "Eu fui. Bati num banco, caí, levantei. Eu ia pra um lado e o grito vinha do outro.", "medo"], ["DUDA", "Ela tava longe?", "pesar"], ["ELIAS", "Dois metros. Eu medi depois, pela fita.", "pesar"], ["ELIAS", "Quando ela parou de gritar, eu ainda tava com o braço esticado.", "pesar"], ["MARCOS", "E as casas? Catorze casas, Elias.", "raiva"], ["ELIAS", "Eu abria a porta e procurava ela. Não era. Eu ia pra próxima."], ["ELIAS", "Nunca fechei nenhuma.", "pesar"], ["ELIAS", "Esse olho só enxerga o que tá quente."], ["MARCOS", "Ela não tá mais quente, Elias.", "pesar"], ["ELIAS", "Eu sei. Eu sei disso desde a primeira casa.", "pesar"], ["ELIAS", "Tá apagando. Vai ficar escuro de novo.", "medo"], ["MARCOS", "Quer que eu deixe a lanterna acesa?", "pesar"], ["ELIAS", "Não. Apaga. No escuro eu escuto ela."], ["", "(o Marcos apaga a lanterna. só o vento. o vermelho apaga, primeiro um olho, depois o outro. ele estica o braço)"], ["ELIAS", "Sônia? Fala de novo.", "pesar"], ["", "(ele escuta. sorri)"], ["ELIAS", "Isso. Continua falando. Eu tô chegando.", "sorriso"], ["DUDA", "Marcos. Esse olho transmitia. Tinha alguém assistindo.", "medo"]] }
    },
    atos: {
      7: [{ fala: [["MARCOS", "Eles vieram pelo som. Então a gente dá som pra eles. Acha os três cabos do paredão!"]], meio: { 1: [["JUNINHO", "Um lado já fala. Faltam dois."]], 2: [["JUNINHO", "Falta o do grave. O mais importante."]] }, ok: [["JUNINHO", "Testando... um, dois. Tá vivo!"]] }],
      14: [{ fala: [["MARCOS", "Volume no máximo! Seu Tião, leva o povo pelo beco, pra escola! Eu seguro aqui!"]], falhou: [["DUDA", "O som parou... eles viraram pro beco! Não!"]], meio: { .3: [["SEU TIÃO", "Primeira leva na escola! Porta de ferro, poço e tudo! Continua!"]], .5: [["DONA NENÉM", "Eu falei que tinha baile."]], .75: [["JUNINHO", "Tem criança ainda! Não desliga, Marcos!"]] }, ok: [["SEU TIÃO", "Trinta e quatro na escola, comigo. Com vocês dois, trinta e seis. Falta uma."], ["DUDA", "A minha avó."]] }],
      15: [{ fala: [["DUDA", "Ela foi mordida, Marcos. Faz três dias. Eu dei pra ela o remédio de todo mundo."], ["DUDA", "Não serviu pra nada. Me dá trinta segundos."]], meio: { .3: [["DONA NENÉM", "Moça... você viu a minha neta?"]], .6: [["DONA NENÉM", "Ela é brava. Mas é boa."], ["DUDA", "Eu vi sim, dona. Ela já tá chegando."]] } }]
    },
    fim: [
      { img: "j3_porta", cam: [.5, .5, 1.02, .5, .48, 1.1], fx: "chuva", sat: .3, som: "nada", T: 5, falas: [["", ""]] },
      { img: "j3_porta", cam: [.5, .42, 1.3, .5, .4, 1.46], fx: "chuva", sat: .3, som: "nada", falas: [["DUDA", "Trinta e seis."]] },
      { img: "j4_caderno", cam: [.5, .5, 1.05, .52, .52, 1.3], fx: "vela", sat: .5, falas: [["MARCOS", "Dona Neném. Quarenta e três guaranás."], ["", "(ele risca a linha inteira, devagar)", "", "lapis"], ["MARCOS", "Tá pago."]] },
      { img: "j5_van", cam: [.5, .5, 1.04, .48, .44, 1.2], fx: "chuva", sat: .5, falas: [["MARCOS", "Eu nunca vou contar pra ninguém do remédio."], ["DUDA", "Conta. Conta o nome dela também."], ["MARCOS", "Qual era o nome dela?"], ["DUDA", "Maria Aparecida. Era a caçula de nove. Ficou Neném pra sempre."]] },
      { img: "j5_van", cam: [.7, .45, 1.3, .74, .44, 1.4], fx: "chuva", sat: .55, falas: [["LUANA", "Do alto do Corcovado dá pra achar o sinal do helicóptero. Mas o tanque tá na reserva."], ["JUNINHO", "Tem um posto na avenida. São oito quilômetros."], ["LUANA", "Oito quilômetros com a pista cheia."]] }
    ]
  },
  // =================================================================== 4,5. A AVENIDA: contar quilômetro. Alívio depois do luto, com o pé no fundo
  // a saída do lava-rápido: três pessoas, uma van e dois quilômetros. Curta e engraçada, porque a próxima estrada não vai ser
  jurema: {
    radio: {
      ini: [["DUDA", "Cadê o cinto?"], ["JUNINHO", "Virou coleira do Pitoco. Segura no que tiver."]],
      avportao: [["MARCOS", "Juninho. O portão tá fechado."], ["JUNINHO", "Eu sei. Quem fechou fui eu."]],
      portao: [["JUNINHO", "Dois anos dormindo encostado nesse portão!"], ["DUDA", "Ele também não vai sentir falta de você."]],
      moto: [["DUDA", "Moto! Eles vão pular na gente!"], ["JUNINHO", "Na lataria não! Eu lavei ela hoje!"]],
      pula: [["DUDA", "Tem um pendurado!"], ["JUNINHO", "Tira ele daí antes que ele risque!"]],
      porta: [["DUDA", "Arrancaram a porta!"]],
      avsalto: [["DUDA", "A rua acabou! Tem um buraco ali!"], ["JUNINHO", "Se segura no banco!"]],
      voa: [["DUDA", "JUNINHOOO!", "medo"]],
      jeito: [["MARCOS", "Ela tá puxando pra esquerda."], ["JUNINHO", "É o jeito dela. Dança, mas não cai."]],
      quadra: [["MARCOS", "Olha lá. O refletor da quadra."], ["DUDA", "Ninguém deixa luz acesa à toa."], ["JUNINHO", "Então tem alguém querendo ser achado."]]
    }
  },
  van: {
    sat: .8,
    vilao: { onda: 0, nome: "SHEILA PEDÁGIO", sub: "Aqui é organizado.", falas: [["SHEILA PEDÁGIO", "Boa noite, família! Categoria utilitário. Vai ser tudo que vocês têm."], ["LUANA", "Sheila? Do guichê sete?", "susto"], ["SHEILA PEDÁGIO", "Doze anos tu passou por mim. Nunca perguntou o meu nome."], ["LUANA", "Tá no crachá, Sheila."]], cai: [["LUANA", "Toma. É o capacete da minha filha. É tudo que eu tenho.", "pesar"], ["SHEILA PEDÁGIO", "..."], ["SHEILA PEDÁGIO", "Passa. E leva o troco."], ["", "(ela devolve o capacete)"]] },
    abre: [
      { img: "v1_van_dentro", cam: [.4, .5, 1.04, .58, .48, 1.18], fx: "chuva", falas: [["JUNINHO", "A Jurema ficou escorando o portão da escola. Se eu tiro ela de lá, o povo dorme sem porta."], ["JUNINHO", "Essa aqui fazia lotação. Dois anos parada na garagem. Ainda não tem nome."], ["LUANA", "É só uma van, Juninho."], ["JUNINHO", "Não escuta ela não, moça."]] },
      { img: "v2_avenida", cam: [.5, .55, 1.02, .5, .46, 1.24], fx: "chuva", falas: [["JUNINHO", "Cada um que eu atropelo é um pedaço dela que fica. Abre a pista pra mim!"], ["MARCOS", "Dirige reto."], ["JUNINHO", "Reto não vai dar."]] }
    ],
    radio: {
      ini: [["JUNINHO", "Porta aberta, Marcos! Limpa a pista que eu desvio do resto!"]],
      km1: [["LUANA", "Ainda faltam seis quilômetros! Segura a curva!"], ["JUNINHO", "Ela dança, mas não cai!"]],
      km2: [["DUDA", "Tem ônibus atravessado! Pela esquerda!"]],
      km3: [["JUNINHO", "Último quilômetro! Quando eu era pequeno minha irmã contava poste comigo!"], ["MARCOS", "Conta!"], ["JUNINHO", "UM!"]],
      ruim: [["JUNINHO", "O motor tá pegando fogo! Mais uma pancada dessas e ela explode!"]],
      lab: [["JUNINHO", "Fogo na pista! Me fala o lado, Marcos!"]],
      queima: [["DUDA", "Os pneus pegaram fogo!"], ["JUNINHO", "Um vai estourar! Segura!"]],
      fogo: [["DUDA", "Tá queimando atrás!"], ["JUNINHO", "A chuva apaga! Eu acho!"]],
      pula: [["LUANA", "Tem um pendurado na van!"], ["JUNINHO", "Tira ele daí!"]],
      pneu: [["JUNINHO", "Estourou o pneu! Segura que ela puxa!"]],
      murcho: [["JUNINHO", "Furou! Tá murchando!"]],
      aro: [["JUNINHO", "Acabou a borracha! Tô no aro!"]],
      pneu2: [["JUNINHO", "Foi outro! Ela não vai aguentar!"]],
      porta: [["LUANA", "Arrancaram a porta!"]],
      puxa: [["DUDA", "Marcos! Ele te pegou!", "susto"]],
      solto: [["MARCOS", "Me larga!", "raiva"]],
      caiu: [["DUDA", "O MARCOS CAIU! PARA! PARA!", "susto"], ["JUNINHO", "Parei! Corre, irmão!"]],
      voltou: [["MARCOS", "Vai. Vai!"], ["DUDA", "Nunca mais faz isso."]],
      bate: [["JUNINHO", "Desculpa, moça!"]],
      portao: [["JUNINHO", "Portão! Abaixa! ABAIXA!"]],
      salto: [["DUDA", "A rua acabou! Tem um buraco ali!"], ["JUNINHO", "Se segura no banco!"]],
      voa: [["LUANA", "JUNINHOOO!", "medo"]],
      pouso: [["JUNINHO", "Inteira! ...Quase inteira."]],
      precipicio: [["DUDA", "Juninho. A ponte. Cadê a ponte?"], ["JUNINHO", "Se segura. Se segura em qualquer coisa!"]],
      caiuvan: [["LUANA", "...Todo mundo aí?"], ["MARCOS", "Fala de novo que ela dança e não cai."]],
      quebra: [["JUNINHO", "Esse viaduto tá torto."]],
      quebrou: [["DUDA", "ELE TÁ CAINDO!", "susto"]],
      ponte: [["LUANA", "Tem moto até onde eu enxergo!"], ["MARCOS", "Juninho. Esse galão é o quê?"], ["JUNINHO", "É a nossa gasolina de reserva!"]],
      joga: [["MARCOS", "Era."]],
      cai: [["DUDA", "Marcos... a ponte tá vindo atrás da gente.", "susto"]],
      quase: [["LUANA", "PISA, JUNINHO! PISA!"], ["JUNINHO", "EU TÔ PISANDO!"]],
      passou: [["JUNINHO", "...Alguém olha pra trás. Eu não vou olhar."], ["DUDA", "Não tem mais nada pra olhar."]]
    },
    perde: [["JUNINHO", "Ela parou. Não... não para agora."], ["LUANA", "Eles tão vindo dos dois lados."]],
    fim: [{ img: "v3_posto", cam: [.4, .5, 1.02, .6, .48, 1.18], fx: "chuva", falas: [["JUNINHO", "Chegou no cheiro da gasolina."], ["LUANA", "Eu encho o tanque. Vocês olham a conveniência."], ["DUDA", "Cinco minutos, Marcos."]] }]
  },
  // =================================================================== 4,6. O POSTO: respiro curto. O alicate é a promessa: quem olha, leva
  posto: {
    sat: .7,
    falas: {
      ini: [["LUANA", "A bomba tá travada. Preciso da chave dela. Deve tar no caixa."]],
      dentro: [["DUDA", "Alguém arrumou as prateleiras. Depois."], ["MARCOS", "Tem gente que precisa arrumar alguma coisa."]],
      alicate: [["MARCOS", "Alicate de cadeado."], ["DUDA", "Pra quê?"], ["MARCOS", "Não sei. Minha mãe dizia: leva casaco."]],
      chave: [["", "(a moça do caixa aponta o gancho da chave com o cigarro, sem olhar)"], ["MARCOS", "Quanto é?"], ["", "(ela solta a fumaça)"], ["MARCOS", "...Valeu."]],
      bomba: [["LUANA", "Enchendo! O motor da bomba faz barulho, segura eles!"]],
      semAlicate: [["DUDA", "Pegou tudo que servia lá dentro?"]],
      pronto: [["LUANA", "Cheio! Todo mundo dentro!"], ["JUNINHO", "Escolhi o nome. Vai ser Bia."], ["LUANA", "...Dirige, Juninho.", "sorriso"]]
    }
  },
  // =================================================================== 5. CONTAR PARA TODO MUNDO
  cristo: {
    sat: .62,
    abre: [
      { img: "c1_trem", cam: [.5, .6, 1.04, .5, .42, 1.18], fx: "poeira", falas: [["MARCOS", "Ninguém falou no nome dela o caminho todo. Todo mundo quis."]] },
      { img: "c4_escuro", cam: [.5, .5, 1.02, .5, .56, 1.16], fx: "poeira", sat: .4, falas: [["JUNINHO", "Dá pra ver a minha casa daqui."], ["LUANA", "Não dá pra ver nada, Juninho."], ["JUNINHO", "Eu sei onde ela fica."]] },
      { img: "c2_base", cam: [.5, .4, 1.02, .5, .6, 1.24], fx: "poeira", falas: [["MARCOS", "Operação Limpeza. Eles montaram a base aos pés do Cristo. E o rádio deles ainda tá ligado."]] }
    ],
    falas: {
      1: [["LUANA", "Eu já entreguei açaí aqui em cima. Chegou sopa."], ["DUDA", "E reclamaram?"], ["LUANA", "Com essa vista? Deram cinco estrelas pra ela."]],
      2: [["JUNINHO", "Quanto degrau. A Jurema ia odiar isso."]],
      3: [["JUNINHO", "Farda preta no varal. Dobrada. Eles dobravam a roupa depois."]],
      5: [["", "(o Marcos assobia sem perceber. três notas)", "", "assobio"], ["LUANA", "Gente. Os zumbis pararam. Todos."], ["MARCOS", "Coincidência."]],
      6: [["DUDA", "Marca de pneu na estrada. Fresca."], ["MARCOS", "Moto. Tem alguém andando na frente da gente."]],
      7: [],
      9: [["LUANA", "Dona Neném me cobrou uma entrega de oitenta e nove. Eu nasci em noventa e um."], ["DUDA", "...Ela cobrou de todo mundo."], ["", "(é a primeira vez que a Duda ri)"]],
      12: [["RÁDIO", "...um... dois... três..."], ["JUNINHO", "Quatro. Cinco. Seis."], ["DUDA", "Juninho?"], ["JUNINHO", "Tô contando junto. Assim eu não tenho medo do próximo."]],
      13: [["JUNINHO", "Uma bota forte, uma arrastada. Ele vem. Dessa vez eu não corro."]],
      14: []
    },
    // reflexões do Marcos sozinho, dentro do jogo
    // o robô da Operação Limpeza. A escolha volta na Lapa
    mecha: { onda: 8,
      falas: [["GUARÁ-01", "Cidadão. Permaneça em casa. Esta área está sendo limpa."], ["JUNINHO", "Ele falou cidadão! Ele é do bem!", "sorriso"], ["GUARÁ-01", "Regra um: eliminar infectados. Regra dois: arquivo corrompido."], ["GUARÁ-01", "Temperatura: trinta e seis e meio. Classificação: infectado."], ["DUDA", "Trinta e seis e meio é gente viva!", "susto"], ["MARCOS", "Fala isso pra ele."]],
      cai: [["GUARÁ-01", "Erro. Erro. Civis protegidos hoje: zero."], ["DUDA", "Tem o registro dele aqui. Na noite do Apagão ele tirou quarenta e uma pessoas da rua."], ["DUDA", "Aí a base ficou sem força e ele reiniciou. Voltou sem a regra dois."], ["JUNINHO", "O que é que dizia a regra dois?"], ["DUDA", "Proteger quem tá vivo.", "pesar"], ["LUANA", "Quantos ele já matou, Juninho?", "pesar"], ["JUNINHO", "Ele anotou todo mundo. Tem até a hora.", "pesar"], ["MARCOS", "O painel abriu sozinho. Parece que ele tá pedindo."]],
      salva: [["JUNINHO", "Trinta e seis e meio é gente. Gravei três vezes, pra não esquecer."], ["GUARÁ-01", "Regra dois restaurada. Cidadão identificado."], ["GUARÁ-01", "Desculpe o transtorno."], ["MARCOS", "Vai. Ainda tem muito infectado nessa cidade."]],
      destroi: [["GUARÁ-01", "Regra um: eliminar a ameaça. Ameaça localizada: esta unidade."], ["JUNINHO", "Ele concordou com a gente.", "pesar"], ["MARCOS", "Então ninguém liga ele de novo. Nunca mais."]] },
    pensa: { 2: [["", "(ele acha no bolso uma tampinha de guaraná. fica olhando)"], ["DUDA", "Que isso?"], ["MARCOS", "Nada. Lixo."], ["", "(ele guarda de volta)"]], 11: [["MARCOS", "Daqui de cima não dá pra ver ninguém."], ["MARCOS", "Deve ser por isso que eles escolheram esse lugar.", "olhos"]] },
    trava: {
      4: [["DUDA", "Uma ficha velha. Paciente Um. Menino. Seis anos. Sobreviveu."], ["MARCOS", "Tem nome?"], ["DUDA", "Riscaram. Com tanta força que furou o papel."], ["MARCOS", "Quem risca assim tá com raiva."], ["DUDA", "Ou com medo.", "olhos"]],
      5: [["LUANA", "Sete da noite eu parava a moto onde fosse e ligava pra Bia."], ["LUANA", "Ela perguntava: mãe, já tá vindo? Eu falava: tô na esquina."], ["LUANA", "Dois anos que eu tô na esquina.", "pesar"]],
      10: [["LUANA", "Achei a foto dele. Capitão Brito. A mulher e duas meninas."], ["LUANA", "Atrás tá escrito: volta inteiro.", "pesar"], ["JUNINHO", "A minha irmã também tinha foto.", "raiva"], ["MARCOS", "Então guarda a dele junto."]]
    },
    chefe: {
      14: { nome: "CAPITÃO BRITO", sub: "A última contagem.", falas: [["JUNINHO", "Capitão! Rua dos Ipês! Tu matou a Jurema!", "raiva"], ["CAPITÃO", "...sete... oito..."], ["JUNINHO", "Olha pra mim!", "raiva"], ["CAPITÃO", "...no...ve."], ["JUNINHO", "Eu tava debaixo do carro.", "raiva"]], cai: [["CAPITÃO", "Dezessete."], ["", "(ele para de contar. pela primeira vez olha para alguém)"], ["CAPITÃO", "Quem tá no comando aqui?"], ["MARCOS", "Ninguém."], ["CAPITÃO", "Alguém tem que estar."], ["JUNINHO", "Rua dos Ipês. A nona da fila. Como era o nome dela?", "raiva"], ["CAPITÃO", "Eu não sei."], ["JUNINHO", "Fala que lembra dela!", "raiva"], ["CAPITÃO", "Eu podia mentir pra você, garoto. Você merece mais que isso."], ["CAPITÃO", "Eles falavam o nome. Todos falavam. Eu contava alto pra não ouvir.", "pesar"], ["", "(o Juninho levanta a arma. o Marcos não impede)"], ["CAPITÃO", "A nona pediu pra amarrar o tênis.", "pesar"], ["CAPITÃO", "Eu deixei. Fiquei esperando ela amarrar.", "pesar"], ["JUNINHO", "Ela dava dois nós.", "pesar"], ["CAPITÃO", "Dois nós.", "pesar"], ["", "(o Juninho não consegue respirar)"], ["MARCOS", "Tu esperou ela amarrar o tênis. E continuou.", "raiva"], ["CAPITÃO", "Já eram oito. Se eu parasse na nona, o que é que eu fazia com os oito?", "pesar"], ["DUDA", "E na sua casa?"], ["CAPITÃO", "Tinha mesa posta. Eu entrei contando.", "pesar"], ["CAPITÃO", "A caçula correu pra me abraçar. Eu falei: um.", "pesar"], ["CAPITÃO", "Eram três.", "pesar"], ["", "(uma foto no chão. uma mulher e duas meninas. atrás: volta inteiro)"], ["JUNINHO", "Eu não vou te perdoar. Nunca.", "raiva"], ["CAPITÃO", "Não. Nem deve."], ["", "(ele tenta ficar em pé. ele fica em posição de sentido e espera)"], ["CAPITÃO", "Estou aguardando a ordem."], ["MARCOS", "Juninho. É tua."], ["", "(a arma treme. o menino abaixa a arma)"], ["JUNINHO", "Capitão.", "raiva"], ["JUNINHO", "Descansar.", "pesar"], ["", "(o corpo dele obedece. os ombros caem, depois os joelhos, depois tudo)"], ["JUNINHO", "Dois anos esperando isso. Eu achei que ia ser bom.", "pesar"], ["", "(o Juninho se abaixa e aperta o cadarço. dois nós)"]] }
    },
    atos: {
      7: [{ fala: [["DUDA", "Tem três pontos com sinal aqui em cima. O medidor apita quando chega perto."]], meio: { 1: [["RÁDIO", "...bip... bip... Aurora Um... caindo... bip..."]], 2: [["LUANA", "Tá cruzando! Falta um!"]] }, ok: [["LUANA", "Copacabana. Ele caiu na areia de Copacabana."], ["MARCOS", "E quem derrubou? Aquele rádio da base sabe."]] }],
      14: [{ fala: [["JUNINHO", "Acabou?"], ["MARCOS", "Ele parou de contar."], ["DUDA", "O rádio no peito dele tá chiando a frequência da base."]] }, { fala: [["DUDA", "A gravação tá baixando. Segura os pontos de antena!"]], meio: { .34: [["RÁDIO", "...aqui Limpeza Comando. Aeronave não autorizada saindo do Butantan..."]], .67: [["RÁDIO", "...Capitão Brito, a ordem é impedir o pouso. Repito: impedir..."]] }, ok: [["MARCOS", "Impedir o pouso. Eles sabiam o que tinha dentro."]] }],
      15: [{ fala: [["LUANA", "Dois bloqueadores calando a cidade inteira. Arranca os dois e todo mundo escuta!"]], meio: { 1: [["LUANA", "Um já foi! Falta o outro!"]] } }, {}]
    },
    fim: [
      { img: "c2_base", cam: [.5, .6, 1.3, .52, .6, 1.5], fx: "estatica", sat: .45, falas: [["RÁDIO", "...Capitão Brito, vinte e três e quarenta. Alvo na mira. Derrubem o helicóptero."], ["DUDA", "Isso é de uma semana. Ele ainda falava. Depois só sobrou a conta.", "pesar"], ["MARCOS", "A cura não se perdeu. Ela foi derrubada."]] },
      { img: "c3_microfone", cam: [.5, .5, 1.05, .46, .42, 1.3], fx: "poeira", sat: .6, falas: [["", "(o microfone está aberto. ninguém pega. o Juninho pega)"], ["JUNINHO", "Alô, Rio. Meu nome é Juninho. Eu sou da Rua dos Ipês."], ["JUNINHO", "Eu vou contar o que eu vi."]] },
      { img: "c4_escuro", cam: [.5, .5, 1.1, .5, .52, 1.06], fx: "poeira", sat: .35, som: "nada", T: 5, falas: [["", "(lá embaixo, a cidade não responde)"]] },
      { img: "c5_luzes", cam: [.5, .56, 1.3, .5, .5, 1.02], fx: "poeira", sat: .95, som: "esperanca", falas: [["DUDA", "Olha. Ali."], ["LUANA", "Outra. No Catumbi."], ["DUDA", "Uma. Duas. Cinco. Nove... Marcos, eu não consigo contar.", ""], ["MARCOS", "Não precisa."]] }
    ]
  },
  // =================================================================== 6. O QUE FALTOU CONTAR
  copa: {
    agente: { onda: 8, fase: 2, falas: [["", "(um elevador do hotel chega no térreo. ninguém chamou)"], ["JUNINHO", "Olha o filho da puta aí de novo! Voltou até de muleta!"], ["JUNINHO", "Quem foi que te arregaçou desse jeito? Te abriram na massa e fizeram de pizza?"], ["AGENTE 000", "Qual de vocês é o Marcos?"], ["MARCOS", "Você não faz meu tipo."], ["AGENTE 000", "Desta vez eu não vou pegar leve."], ["AGENTE 000", "O que eu estou procurando está aqui. E eu vou levar."]], cai: [["AGENTE 000", "O terno... rasgou?"], ["DUDA", "Só um pouco. Na manga.", "pesar"], ["AGENTE 000", "Botaram uma amostra no meu sangue, pra eu ficar forte. Fiquei curioso pra saber de quem era."], ["MARCOS", "De quem era?"], ["AGENTE 000", "Então foi uma boa noite. Prazer em conhecer a família."], ["MARCOS", "Que família?", "olhos"], ["", "(ele ajeita a gravata pela última vez. a maleta faz um clique)"]] },
    sat: .58,
    vilao: { onda: 14, nome: "O AFOGADO", sub: "Ele ainda está salvando gente.", falas: [["", "(um apito, cheio de água)"], ["DUDA", "É salva-vidas. Olha a camisa."], ["JUNINHO", "Por que ele tá puxando o povo pro fundo?", "medo"], ["DUDA", "Ele acha que tá tirando.", "pesar"]], cai: [["", "(ele cai de joelhos na areia, cospe água e olha para o mar)"], ["CLÁUDIO", "Cadu. Pode parar de apitar. O pai já tá indo."], ["DUDA", "Ninguém tá apitando, Cláudio.", "pesar"], ["CLÁUDIO", "Eu escuto daqui. Ele apita quando eu demoro."], ["MARCOS", "Faz dois anos, Cláudio.", "pesar"], ["CLÁUDIO", "Eu falei pra Rita: eu já volto. Falei doze vezes naquela noite.", "pesar"], ["CLÁUDIO", "Onze voltaram comigo. O outro tava com medo. Subiu em cima de mim pra respirar. Eu não culpo ele.", "pesar"], ["CLÁUDIO", "Lá embaixo eu escutava o apito. Cada vez mais perto. Eu pensava: não, filho. Fica aí. Fica aí.", "medo"], ["MARCOS", "Eles entraram.", "pesar"], ["CLÁUDIO", "De mão dada. A Rita não soltou a mão dele. Nem lá no fundo.", "pesar"], ["CLÁUDIO", "Eu cheguei neles. Só que eu não tinha mais ar pra subir com ninguém.", "pesar"], ["DUDA", "E as pessoas do posto? Trinta e uma.", "raiva"], ["CLÁUDIO", "Eu achava que ainda dava tempo de salvar. Pegava no colo, falava calma, e levava pro lugar errado.", "pesar"], ["CLÁUDIO", "Toda noite eu acordava na areia, com a mão vazia.", "pesar"], ["MARCOS", "O meu irmão também falou que já voltava.", "pesar"], ["CLÁUDIO", "E tu esperou?"], ["MARCOS", "Tô esperando.", "pesar"], ["CLÁUDIO", "Então tu sabe como é ficar do lado de fora."], ["MARCOS", "Senta aí. A gente te leva.", "pesar"], ["", "(ele levanta. olha a água)"], ["CLÁUDIO", "Me leva pra onde? A minha casa é ali."], ["JUNINHO", "Ali é o mar, moço.", "medo"], ["CLÁUDIO", "Eu preciso voltar pra minha família. Eu falei que já voltava.", "pesar"], ["MARCOS", "Vai. Eu fico olhando a água.", "pesar"], ["CLÁUDIO", "Dezoito anos de posto. Nunca ninguém ficou olhando pra mim.", "sorriso"], ["JUNINHO", "Ele vai voltar?", "pesar"], ["", "(ele entra no mar de roupa e tudo. não olha para trás. a água fecha)"], ["MARCOS", "Ele já voltou.", "pesar"]] },
    abre: [
      { img: "o1_helicoptero", cam: [.4, .5, 1.02, .58, .5, 1.18], fx: "poeira", falas: [["LUANA", "Aurora Um. Partido em dois."], ["DUDA", "Sem tripulação. Sem maleta."]] },
      { img: "o2_pegadas", cam: [.5, .7, 1.2, .5, .4, 1.06], fx: "poeira", falas: [["JUNINHO", "Só tem uma pegada saindo daqui. Pisou no óleo. Óleo a maré não apaga."], ["MARCOS", "E é funda. Quem saiu, saiu carregando peso."]] }
    ],
    falas: {
      1: [["LUANA", "Olho na maré. Quando a água sobe ninguém corre. Nem eles, nem a gente."]],
      2: [["JUNINHO", "Dois anos sem ver o mar. Achei que era maior."], ["LUANA", "É que da última vez tu era pequeno."]],
      3: [["DUDA", "Os cintos foram cortados. Com cuidado. Depois da queda."], ["MARCOS", "Quem derruba não volta pra soltar."], ["LUANA", "Esse voltou."]],
      5: [["JUNINHO", "Duas covas na restinga. Com pedra em cima."], ["DUDA", "Quem derrubou enterrou?"], ["MARCOS", "Sete palmos. Isso leva a noite toda."]],
      7: [],
      10: [["LUANA", "Óleo no calçadão. Moto parada, esperando. Uma só."]],
      13: [["DUDA", "Tem alguém no Arpoador. Parado, do lado de uma moto."], ["MARCOS", "Olhei de novo e não tinha ninguém."]],
      14: []
    },
    // reflexões do Marcos sozinho, dentro do jogo
    pensa: { 3: [["LUANA", "Tu errou um fácil hoje."], ["MARCOS", "Sol no olho."], ["LUANA", "Que sol?"], ["", "(ele já tá andando)"]], 8: [["JUNINHO", "Tu tá chorando?"], ["MARCOS", "É maresia."], ["JUNINHO", "O mar tá pro outro lado."], ["MARCOS", "...É maresia, Juninho.", "pesar"]], 7: [["MARCOS", "Minha mãe morou trinta anos do lado desse mar."], ["MARCOS", "Entrou duas vezes. Nas duas ela tava trabalhando.", "pesar"]] },
    trava: {
      5: [["JUNINHO", "A Jurema prometeu me trazer aqui quando eu fizesse dezoito."], ["DUDA", "E você fez?"], ["JUNINHO", "Fiz. Debaixo de um carro.", "pesar"], ["", "(ele molha a mão no mar e passa no volante da van)"]],
      9: [["DUDA", "Num plantão de enchente tinha quarenta macas no corredor. Fui buscar água."], ["DUDA", "Quando voltei faltava uma. Ninguém soube dizer o nome.", "pesar"], ["MARCOS", "Por isso tu conta."], ["DUDA", "Por isso eu pergunto o nome antes."]],
      12: [["LUANA", "Quem levou essa maleta sabia levar. Não arrastou. Trocou de braço três vezes."], ["MARCOS", "Dá pra ver isso numa pegada?"], ["LUANA", "Dá pra ver que é da minha profissão.", "olhos"]]
    },
    atos: {
      7: [{ fala: [["LUANA", "A caixa-preta tá enterrada por aqui. Cava quando a água baixar!"]], meio: { 1: [["DUDA", "Um pedaço da porta. Continua."]], 2: [["JUNINHO", "Um capacete. Tem uma foto dentro. Continua."]], 3: [["DUDA", "A guia da carga. Amostra Um. Origem: menino, seis anos, Rio de Janeiro."], ["MARCOS", "Sempre esse menino."]] }, ok: [["MARCOS", "Achei! Laranja e pesada. É ela."]] }],
      14: [{ fala: [["DUDA", "O posto salva-vidas ainda tem bateria. Leva a caixa pra lá!"]] }, { fala: [["RÁDIO", "...Aurora Um, gravação de cabine. Reproduzindo."]], meio: { .25: [["RÁDIO", "Piloto: aeronave médica! Não atira! A gente leva a cura!"]], .58: [["RÁDIO", "Comando: eu sei o que vocês levam. Derruba."], ["RÁDIO", "Brito: Tem gente a bordo, senhor."]], .88: [["RÁDIO", "Comando: ...eu sei. Derruba."]] }, ok: [["DUDA", "Essa voz de lata... não é do Capitão."], ["LUANA", "É ele. O Dono do Escuro."], ["MARCOS", "Ele sabia que era a cura."]] }],
      15: [{ fala: [["LUANA", "O rastro de óleo sai pelo calçadão. Segue antes que a chuva lave!"]], meio: { 2: [["LUANA", "Aqui tinha uma moto esperando."]], 4: [["DUDA", "Vai pra Lapa. Tudo vai pra Lapa."]] } }, {}]
    },
    fim: [
      { img: "o3b_ficha", alt: "o4_calcadao", cam: [.5, .5, 1.05, .5, .46, 1.24], fx: "vela", falas: [["DUDA", "Amostra Um. Guardada vinte e cinco anos. É dela que sai a cura."], ["MARCOS", "E o menino?"], ["DUDA", "Não diz. Só diz que eles precisam dele de novo."], ["DUDA", "Dele inteiro.", "medo"]] },
      { img: "o3b_ficha", alt: "o4_calcadao", cam: [.4, .36, 1.5, .38, .34, 1.66], fx: "vela", sat: .4, som: "nada", falas: [["MARCOS", "Esse Dono do Escuro apagou o Rio. Matou essa gente toda."], ["MARCOS", "Eu só quero ver a cara dele."]] },
      { img: "o4b_calcadao", alt: "o4_calcadao", cam: [.5, .5, 1.02, .56, .48, 1.2], fx: "poeira", sat: .5, falas: [["LUANA", "A Operação fechou a Lapa com contêiner. Dois andares de parede. Carro não entra."], ["MARCOS", "E a carga deles entra por onde?"], ["LUANA", "Por baixo. O trilho do metrô sai lá dentro."]] }
    ]
  },
  // =================================================================== 6,5. O METRÔ: contar vagão. Toda ação dá certo e o resultado foge do controle
  metro: {
    sat: .6,
    vilao: { onda: 0, nome: "DRA. HELENA SARTI", sub: "É só um. São milhões.", falas: [["DRA. HELENA", "Boa noite. Não encostem no vidro, por favor."], ["DUDA", "A senhora é da Operação."], ["DRA. HELENA", "A Operação era minha. Até um homem de máscara tomar o meu rádio."], ["MARCOS", "Eu quero a cabeça desse homem."], ["DRA. HELENA", "Então nós queremos a mesma coisa. Chegue mais perto da luz."]], cai: [["", "(ela olha o Marcos. a prancheta cai)"], ["DRA. HELENA", "Quantos anos você tem?"], ["MARCOS", "Trinta e um. Por quê?"], ["DRA. HELENA", "Por nada. Você cresceu.", "pesar"], ["", "(a luz do vidro se apaga. quando volta, ela não está mais lá)"]] },
    abre: [
      { img: "t1_escada", cam: [.5, .3, 1.04, .5, .62, 1.3], fx: "poeira", falas: [["LUANA", "Siqueira Campos. Daqui até a Lapa é uma linha só."], ["MARCOS", "E a van?"], ["JUNINHO", "A van não desce escada. E eu não largo ela aqui."], ["JUNINHO", "É a única coisa que ainda anda nessa cidade. Sem ela, ninguém busca água, nem remédio, nem gente machucada."], ["LUANA", "Eu vou com ele. A gente dá a volta por cima e procura ajuda. Alguém tem que abrir aquela parede por fora."], ["MARCOS", "E se o trem não andar?"], ["JUNINHO", "Trem é só um carro que não erra a rua."]] },
      { img: "t2_plataforma", cam: [.35, .5, 1.05, .62, .48, 1.2], fx: "poeira", sat: .45, falas: [["DUDA", "Trinta e duas pessoas dormiram aqui embaixo. Tá escrito na parede."], ["MARCOS", "Quantas saíram?"], ["DUDA", "Isso não tá escrito."]] }
    ],
    falas: {
      ini: [["DUDA", "O trem tá parado sem força. A sala de comando fica no fim da plataforma."]],
      painel: [["DUDA", "Arrancaram as peças do painel. Fusível, relé e cabo."], ["MARCOS", "Três peças. Ninguém carrega isso longe."]],
      peca1: [["MARCOS", "Uma."]], peca2: [["MARCOS", "Duas. Falta uma."]], peca3: [["MARCOS", "É tudo."]],
      late: [["", "(um latido, atrás da grade)"], ["DUDA", "Marcos. Zumbi não late."]],
      conserto: [["DUDA", "Tem luz! Tem luz no painel!"], ["MARCOS", "Desce. Eu mando ele andar."]],
      comando: [["", "(o alto-falante estala)"], ["RÁDIO", "Próxima estação... Glória."], ["DUDA", "Ela parece tão calma."]],
      embarca: [["DUDA", "Último vagão! Corre!"]],
      vagao2: [["MARCOS", "A cabine fica na frente. Vagão por vagão."]],
      range: [["DUDA", "Marcos... o teto. SAI DAÍ!", "susto"]],
      teto: [["DUDA", "A porta travou. O teto veio abaixo."], ["MARCOS", "Então a gente vai por cima."], ["DUDA", "Por cima do quê?", "susto"]],
      teto2: [["DUDA", "Luz vermelha! Placa! ABAIXA!"]],
      teto3: [["MARCOS", "Escotilha! Desce, desce!"]],
      socos: [["", "(na cabine, alguém bate. bate. bate)"], ["MAQUINISTA", "...próxima... estação..."], ["", "(o painel se apaga, uma luz de cada vez)"]],
      vagao4: [["DUDA", "Ouviu? Tem alguém quebrando a cabine."], ["MARCOS", "Então a gente chega antes de acabar."]],
      solta: [["DUDA", "Soltou! Marcos, SOLTOU! CORRE!", "susto"]],
      pula: [["DUDA", "PULA! Eu te pego!", "susto"]],
      segura: [["DUDA", "Peguei! Peguei. Não me solta!", "raiva"]],
      mira: [["DUDA", "Marcos? Que isso? Abaixa essa ARMA!", "susto"]],
      ouvido: [["DUDA", "AI! No meu OUVIDO, Marcos?!", "raiva"], ["MARCOS", "Olha pra trás."], ["DUDA", "...tá. Tá bom. Sobe logo."]],
      subiu: [["DUDA", "Avisa da próxima vez."], ["MARCOS", "Você não ia me ouvir."], ["DUDA", "Agora é que não vou mesmo."]],
      porta: [["DUDA", "Parou de bater."], ["MARCOS", "Não parou. Trocou de parede."], ["", "(a porta de aço incha para o lado de cá)"]],
      freio: [["MARCOS", "Ele quebrou tudo. O freio tá na mão dele.", "medo"], ["DUDA", "A gente tá acelerando, Marcos!"]],
      chave: [["MARCOS", "A chave da cabine!"]],
      cabine: [["MARCOS", "Freia... freia... FREIA!", "raiva"], ["DUDA", "Não tem mais freio."], ["MARCOS", "Se segura em mim."]],
      acorda: [["", "(silêncio. água pingando)"], ["", "(longe, alguém assobia três notas e vai embora)"], ["MARCOS", "Duda?"], ["", "(nada)"], ["DUDA", "...tô contando os dedos."], ["DUDA", "Dez. Tô inteira."]],
      tunel: [["MARCOS", "Sempre em frente. Túnel só tem dois lados."]],
      tunel2: [["DUDA", "O teto desceu inteiro. O trilho acabou."], ["MARCOS", "A plataforma não. Sobe."]],
      torre: [["DUDA", "A cabine da estação. Se tem luz, tem rádio."]],
      chama: [["MARCOS", "Luana? Juninho? Alguém?"], ["RÁDIO", "(chiado)... Glória... repete..."], ["DUDA", "Aqui embaixo não pega. Lá em cima pega."]]
    },
    ralph: {
      semAlicate: [["DUDA", "É um cachorro. Tá preso com corrente e cadeado."], ["MARCOS", "Não quebra. Eu precisava de um alicate."], ["", "(ele deita e olha. como quem já esperou antes)"], ["MARCOS", "Eu conheço esse cachorro.", "olhos"], ["MARCOS", "Eu volto. Eu juro que eu volto.", "pesar"]],
      comAlicate: [["DUDA", "É um cachorro. Tá preso com corrente e cadeado."], ["MARCOS", "O alicate.", "sorriso"], ["", "(a corrente cai)"], ["DUDA", "Tem nome na coleira."], ["MARCOS", "Ralph. Com PH.", "olhos"], ["MARCOS", "É o cachorro do meu irmão.", "pesar"], ["DUDA", "Marcos... a água dele tá limpa. Alguém cuida dele. Todo dia.", "medo"]],
      ajuda: [["DUDA", "Ele tá farejando! Vai atrás dele!"]],
      fica: [["MARCOS", "Vem, Ralph! Pula!"], ["", "(ele fica na porta. cheira o túnel. e corre para o outro lado)"], ["DUDA", "Pra onde ele vai?"], ["MARCOS", "Procurar o dono."]]
    },
    chefe: { nome: "O MAQUINISTA", sub: "Dois anos sem parar em estação nenhuma.", falas: [["", "(ele está de uniforme. a mão ainda segura uma alavanca que não existe)"], ["MAQUINISTA", "...próxima... estação..."], ["MARCOS", "Moço. Para esse trem."], ["MAQUINISTA", "...não... tem... próxima..."]], cai: [["", "(o trem ainda corre no escuro. a mão dele procura a alavanca)"], ["MAQUINISTA", "Tô atrasado quanto?", "medo"], ["MARCOS", "Dois anos, seu Valdir.", "pesar"], ["MAQUINISTA", "Dá pra tirar. Na reta eu tiro.", "medo"], ["MARCOS", "Para o trem, seu Valdir."], ["MAQUINISTA", "Não posso. Se eu parar, a porta abre. Se a porta abre, eles saem.", "medo"], ["MAQUINISTA", "O homem subiu em Botafogo com a mão enrolada. Eu vi pelo espelho. Achei que era corte.", "pesar"], ["MAQUINISTA", "Em toda estação tinha gente me esperando. Tinha criança. E eu acelerava.", "pesar"], ["MAQUINISTA", "A Lourdes tava na plataforma, de lanterna. Piscou pra mim. Assim. Duas vezes.", "pesar"], ["MAQUINISTA", "Eu passei direto.", "pesar"], ["MAQUINISTA", "Trinta anos, moço. Eu nunca deixei ela sem resposta.", "pesar"], ["MAQUINISTA", "Aí entraram na cabine. Eu segurei a alavanca com as duas mãos. É a última coisa que eu lembro.", "medo"], ["DUDA", "Seu Valdir. Olha o vagão.", "pesar"], ["MAQUINISTA", "Tá vazio.", "susto"], ["MARCOS", "Não sobrou nenhum. Ninguém mais vai sair daqui doente.", "pesar"], ["MAQUINISTA", "Ninguém?", "pesar"], ["MARCOS", "Ninguém. O senhor pode parar.", "sorriso"], ["MAQUINISTA", "Então tudo bem. Então tudo bem, moço. Vamos fazer isso.", "sorriso"], ["MAQUINISTA", "Senhores passageiros. Próxima estação, Glória. Desembarque.", "pesar"], ["", "(os olhos dele viram. ele tenta fechar a mão e não consegue)"], ["MAQUINISTA", "Não. Agora não. Espera. Falta tão pouco.", "medo"], ["DUDA", "Marcos, os olhos dele!", "susto"], ["", "(ele destrói os controles a socos. o freio trava de uma vez e o trem inteiro grita)"], ["MARCOS", "Seu Valdir! Larga o painel! LARGA!", "raiva"], ["MAQUINISTA", "Desculpa, moço. A mão não me obedece.", "pesar"], ["MARCOS", "Duda! Se segura em mim!", "susto"], ["", "(o vagão tomba. tudo apaga)"]] },
    fim: [
      { img: "t5_torre", cam: [.45, .5, 1.04, .55, .46, 1.24], fx: "estatica", sat: .55, falas: [["RÁDIO", "...aqui é a Luana... se alguém ouvir... a gente chegou na Lapa..."], ["MARCOS", "Luana! A gente tá na Glória. A pé."], ["RÁDIO", "Marcos! Que bom te ouvir. Escuta. Ele existe. O Dono do Escuro."]] },
      { img: "t5_torre", cam: [.58, .44, 1.4, .6, .42, 1.56], fx: "estatica", sat: .45, falas: [["RÁDIO", "Máscara preta, dread até a cintura, vestido de ferro. No alto da escadaria."], ["RÁDIO", "A horda passa do lado dele e não encosta. Ele tá esperando alguém."], ["MARCOS", "Ninguém atira. Esse é meu.", "raiva"]] }
    ]
  },
  // =================================================================== 7. CONTAR COM ALGUÉM
  lapa: {
    sat: .72,
    // só acontece para quem reprogramou o robô no Cristo
    mecha: { chega: [["", "(o chão treme. não é ele)", "", "batida"], ["LUANA", "Vem mais um! E é maior!"], ["GUARÁ-01", "Cidadão identificado. Proteger."], ["JUNINHO", "É O GUARÁ! ELE VOLTOU!", "sorriso"]], fim: [["GUARÁ-01", "Área limpa. Aguardando ordem."], ["JUNINHO", "Tem trinta e quatro pessoas numa escola. Cuida delas."], ["GUARÁ-01", "Trinta e quatro. Proteger."], ["MARCOS", "Daqui pra cima é comigo."]] },
    vilao: { onda: 13, nome: "REI MOMO", sub: "Alguém está mexendo os fios.", falas: [["", "(ferro rangendo. um passo. uma pausa. outro passo)"], ["LUANA", "Seu Nilton? Ele era meu carteiro.", "susto"], ["JUNINHO", "O carteiro era o Rei Momo?"], ["LUANA", "O Rei Momo era o carteiro."], ["DUDA", "Olha as pernas. Ele não tá andando. Tão andando ele.", "medo"], ["JUNINHO", "Isso no corpo dele é da Operação Limpeza. E tem antena nova na Lapa inteira."]], cai: [["", "(os cabos se soltam. ele cai sentado. apalpa o bolso, procurando os óculos)"], ["LUANA", "Tá aqui, seu Nilton.", "pesar"], ["SEU NILTON", "Luana. Portão azul. O teu cachorro me odiava."], ["LUANA", "Ele odiava o uniforme.", "sorriso"], ["SEU NILTON", "Falta uma entrega."], ["MARCOS", "O senhor pode descansar agora.", "pesar"], ["SEU NILTON", "Não posso, filho. Tá no meu bolso faz dois anos."], ["", "(ele tira um envelope amassado. letra de criança)"], ["SEU NILTON", "Chegou na sexta. Eu ia entregar na segunda. São Paulo. Remetente, Bia."], ["SEU NILTON", "Atrás ela escreveu pra mim. Moço do correio, corre.", "pesar"], ["SEU NILTON", "Eu não corri.", "pesar"], ["", "(a Luana não pega)"], ["LUANA", "Lê pra mim.", "medo"], ["SEU NILTON", "Carteiro não abre carta. Só entrega. Assina aqui, Luana."], ["", "(ela assina no envelope. a mão não para. ela guarda no peito, fechado)"], ["LUANA", "Obrigada, seu Nilton.", "pesar"], ["SEU NILTON", "Quarenta e dois, Marcos. Eu sabia o nome de todos. Eu levava a conta de luz deles.", "pesar"], ["SEU NILTON", "Eu pisava e sorria. Tentei parar a perna. Tentei cair. O ferro não deixava nem cair.", "pesar"], ["MARCOS", "Agora deixa.", "pesar"], ["SEU NILTON", "Agora deixa. Que coisa boa."], ["SEU NILTON", "Eu queria sair daqui andando. Mas eu desaprendi sem música."], ["", "(silêncio. o Juninho bate na lata. devagar. a Duda bate no corrimão. a Luana, no capacete)"], ["", "(ele levanta. sem fio nenhum. e samba, pequeno, de carteiro, com a bolsa no ombro)"], ["LUANA", "Olha ele.", "sorriso"], ["", "(ele desce um degrau. outro. a mão procura o corrimão e não acha)"], ["SEU NILTON", "Que dia é hoje?"], ["MARCOS", "Terça."], ["SEU NILTON", "Terça a dona Cida passa café.", "sorriso"], ["", "(ele senta no degrau, como quem descansa no meio da entrega. o Juninho continua batendo. ninguém tem coragem de parar)"]] },
    abre: [
      { img: "a1_carnaval", cam: [.5, .4, 1.02, .5, .55, 1.16], fx: "confete", falas: [["JUNINHO", "Era Carnaval?"], ["LUANA", "Era ensaio. Faltava um mês. Ninguém avisou que acabou."]] },
      { img: "a2_bonde", cam: [.4, .45, 1.04, .6, .45, 1.16], fx: "confete", falas: [["JUNINHO", "Se aquele bonde andar de novo, varre a rua inteira."], ["DUDA", "E você sabe ligar um bonde?"], ["JUNINHO", "Eu sei falar com ele."]] },
      { img: "a3b_escadaria", alt: "a2_bonde", cam: [.5, .65, 1.06, .5, .34, 1.36], fx: "confete", sat: .5, falas: [["MARCOS", "Eu conheço essa escada. Meu irmão matava aula pra me trazer aqui."], ["MARCOS", "E logo aqui esse desgraçado senta."]] }
    ],
    falas: {
      1: [["DUDA", "Última rua. Sobraram quatro curativos."], ["JUNINHO", "Um pra cada. Tá ótimo."]],
      2: [["DUDA", "Pega ele vivo, Marcos. Só ele sabe por que isso aconteceu."], ["MARCOS", "Não prometo."], ["DUDA", "Eu sei. Por isso eu pedi."]],
      3: [["JUNINHO", "Se eu ligar o bonde e ele quebrar, foi a Jurema."]],
      7: [],
      10: [["DUDA", "Ele teve três chances de te acertar lá de cima. Errou as três."], ["MARCOS", "Atira mal."], ["DUDA", "Acertou o resto todo."]],
      6: [["DONO DO ESCURO", "Eu te vi na laje. Pelo olho do Elias. Tu apagou a lanterna pra ele."], ["MARCOS", "Então olha pra mim agora."]],
      13: [["LUANA", "É o bloco inteiro. E tá vindo pra cá."]]
    },
    // reflexões do Marcos sozinho, dentro do jogo
    pensa: { 4: [["LUANA", "Quer falar alguma coisa antes de subir?"], ["MARCOS", "Quero."], ["MARCOS", "Teu cadarço tá solto."]], 10: [["", "(ele fica um degrau pra trás. ninguém ouve)"], ["MARCOS", "Eu queria que fosse outra pessoa. Qualquer outra.", "pesar"], ["DUDA", "Falou alguma coisa?"], ["MARCOS", "Não. Vamos."]], 7: [["MARCOS", "Eu contava os degraus dessa escada pra não pensar na bronca que esperava em casa."], ["MARCOS", "Ele nunca contou. Ele já sabia que ia levar por nós dois.", "pesar"]] },
    trava: {
      5: [["LUANA", "Se eu não voltar: o nome é Bia. Nove anos. Tem medo de trovão."], ["MARCOS", "Você mesma fala pra ela."], ["LUANA", "Marcos. Repete.", "pesar"], ["MARCOS", "Bia. Nove anos. Medo de trovão.", "pesar"]],
      9: [["DUDA", "Você dirigiu até aqui sem carteira?"], ["JUNINHO", "A Jurema ia me ensinar. Ela reprovou três vezes."], ["DUDA", "Três?"], ["JUNINHO", "Ela falava que o carro é que não tava pronto.", "sorriso"]],
      11: [["DUDA", "Quando a minha avó esqueceu o meu nome, ela ainda me fez carinho.", "pesar"], ["MARCOS", "Meu irmão assobiava quando tinha medo. Achava que ninguém sabia.", "pesar"]]
    },
    chefe: {
      15: { nome: "O DONO DO ESCURO", sub: "O homem que apagou o Rio.", ralph: { chega: [["", "(um latido, no pé da escada)"], ["MARCOS", "Ralph?", "susto"], ["", "(o Ralph voa no braço dele. e no meio da mordida, para. cheira a luva)"], ["", "(o homem da máscara também para)"]], salva: [["DUDA", "Ele travou! AGORA, Marcos!"]], morre: [["", "(assustado com o vulto, ele atira sem olhar)"], ["MARCOS", "NÃO!", "raiva"], ["", "(ele olha a coleira. a arma dele começa a tremer)"]] }, falas: [["DONO DO ESCURO", "Tu demorou."], ["MARCOS", "Foi tu que apagou o Rio?", "raiva"], ["DONO DO ESCURO", "Foi."], ["MARCOS", "Meu irmão morreu naquela noite.", "pesar"], ["", "(ele demora para responder)"], ["DONO DO ESCURO", "Morreu."], ["DONO DO ESCURO", "Vira as costas e desce. É a última vez que eu peço."]] }
    },
    atos: {
      7: [{ fala: [["MARCOS", "Ele tá lá em cima esperando. Juninho, faz esse bonde andar!"]], meio: { 1: [["JUNINHO", "Uma fase! Faltam duas!"]], 2: [["JUNINHO", "Tá zumbindo! Só mais uma!"]] }, ok: [["JUNINHO", "O bonde tá vivo! Puxa a alavanca e sai da frente!"]] }],
      14: [{ fala: [["LUANA", "É a Lapa inteira! Não deixa derrubarem o controle do bonde!"]], falhou: [["JUNINHO", "Cortaram a força! A gente tá cercado!"]], meio: { .35: [["JUNINHO", "Eu não corri! Alguém anota aí!"], ["DUDA", "Tá anotado!"]], /* só volta para quem ganhou o troco dela na avenida */ .52: () => { if (localStorage.getItem("noirSheila") !== "1") return []; GOLPES.som("motor", S.player.x + 300, 1); return [["LUANA", "Sheila? Tu veio cobrar de novo?", "susto"], ["SHEILA PEDÁGIO", "Hoje é de cortesia. Sobe. Essa rua fica comigo."]]; }, .7: [["DUDA", "Trinta e quatro pessoas esperando. A gente volta pra elas."]] }, ok: [["MARCOS", "A escadaria tá livre. Só falta ele."]] }],
      15: [{ fala: [], ok: [["DUDA", "Ele caiu, Marcos."]] }, {}]
    },
    // FINAL RUIM: o Ralph não estava lá, ou morreu. Sobrou o tiro.
    fim: [
      { preto: 1, som: "tiro", T: 2.6, falas: [] },
      { img: "f1_joelhos", alt: "a4_ajoelha", cam: [.5, .5, 1.04, .5, .46, 1.24], fx: "confete", sat: .55, som: "nada", falas: [["", "(a armadura já estava aberta. o tiro entra no peito. ele cai de joelhos)"], ["", "(os motores do exoesqueleto engasgam. ele tenta puxar o ar e o ar não vem)"], ["", "(o sangue escorre por baixo da máscara. ele cai de lado)"]] },
      { img: "f2_arma", alt: "a4_ajoelha", cam: [.5, .5, 1.08, .46, .44, 1.34], fx: "confete", sat: .5, falas: [["MARCOS", "Isso é pela Dona Neném. Pelo seu Jorge. Pelo Dedé."], ["MARCOS", "Isso é pelo meu irmão.", "raiva"], ["", "(o homem leva a mão ao peito)"], ["MARCOS", "Tira a mão daí! TIRA!", "raiva"]] },
      { img: "f3_foto", alt: "a5_lapis", cam: [.5, .5, 1.05, .5, .5, 1.4], fx: "poeira", sat: .5, som: "nada", T: 5, falas: [["", "(não é uma arma. é uma foto)"], ["", "(dois irmãos numa festa. o furo da bala passou no peito do mais velho)"]] },
      { img: "f3_foto", alt: "a5_lapis", cam: [.4, .44, 1.7, .4, .42, 1.86], fx: "poeira", sat: .4, som: "nada", falas: [["DONO DO ESCURO", "...Eu falei... que tu perde tudo."], ["", "(a arma do Marcos cai na escada)", "", "arma"]] },
      { img: "f4_rosto", alt: "a7_olhos", cam: [.5, .46, 1.06, .5, .42, 1.3], fx: "confete", sat: .6, som: "nada", falas: [["", "(o Marcos tira a máscara dele. devagar. a sobrancelha tem um corte antigo)"], ["MARCOS", "Não. Não, não, não..."], ["RAFAEL", "Oi, Marcão."], ["MARCOS", "Tu tá chorando."], ["RAFAEL", "Máscara... também embaça."]] },
      { img: "f5_choro", alt: "a7_olhos", cam: [.5, .5, 1.1, .48, .46, 1.3], fx: "confete", sat: .6, falas: [["RAFAEL", "Tu tinha seis anos. Quarenta dias de febre. O posto mandou a gente pra casa."], ["RAFAEL", "Uma doutora tinha um remédio sem nome. Precisava de assinatura."], ["RAFAEL", "A mãe tava no serviço. Eu assinei o nome dela. Eu tinha onze."], ["RAFAEL", "Tu sarou. E o que tiraram de ti ficou guardado num vidro."], ["RAFAEL", "Num hospital. Atrás de uma porta que só trancava com energia."]] },
      { img: "f5_choro", alt: "a7_olhos", cam: [.44, .44, 1.4, .44, .42, 1.54], fx: "confete", sat: .55, falas: [["RAFAEL", "Naquele domingo eles vinham te buscar. E queimar o morro atrás."], ["RAFAEL", "Sem energia não tinha portão. Nem radar. Nem lista. Eu apaguei tudo, pra eles não te acharem."], ["RAFAEL", "Aí eles abriram o vidro. Em cima da cidade inteira. Quem não virasse, era tu."], ["MARCOS", "Morreu uma cidade inteira, Rafa."], ["RAFAEL", "Eu sei. Se eu te entregasse, eles paravam."]] },
      { img: "f5_choro", alt: "a7_olhos", cam: [0.56, 0.42, 1.5, 0.56, 0.4, 1.66], fx: "confete", sat: 0.5, som: "nada", falas: [["MARCOS", "Ninguém te pediu isso!"], ["RAFAEL", "Pediu. Com seis anos. Tu pediu pra não morrer."], ["MARCOS", "Por que tu não voltou?"], ["RAFAEL", "Voltei na primeira noite. Eu tava com a mão no teu portão."], ["RAFAEL", "Aí eu olhei pra trás. A rua tava cheia. Eles tinham vindo atrás de mim."], ["RAFAEL", "Me morderam na esquina. Eu não virei. Metade do meu sangue é igual ao teu."], ["RAFAEL", "Só que eles acham que eu sou um deles. Onde eu paro, eles param."], ["MARCOS", "E por que tu não gritou?"], ["RAFAEL", "Porque tu ia atravessar a rua."], ["MARCOS", "Eu ia."]] },
      { img: "f6_rafa_desaba", alt: "f5_choro", cam: [0.5, 0.12, 1.02, 0.46, 0.06, 1.12], fx: "confete", sat: 0.5, som: "nada", falas: [["RAFAEL", "Por isso eu assobiava e ia embora. Toda noite. E levava eles comigo."], ["", "(a voz dele quebra. o irmão mais velho chora como criança, alto, sem esconder o rosto)"], ["RAFAEL", "Eu tinha onze anos. Eu não sabia assinar. Eu nunca soube o que eu tava fazendo. Eu só não queria ficar sem tu."]] },
      { img: "f6_rafa_desaba", alt: "f5_choro", cam: [0.4, 0.06, 1.3, 0.38, 0.04, 1.45], fx: "confete", sat: 0.45, som: "nada", falas: [["", "(o Marcos nunca tinha visto ele chorar. o queixo dele treme. ele segura)"], ["RAFAEL", "E tu? Tu tá bem?"], ["MARCOS", "Tô de boa..."], ["", "(o polegar procura o lápis. o lápis caiu na escada)"], ["MARCOS", "Não. Eu não tô."]] },
      { img: "f5_choro", alt: "a7_olhos", cam: [0.5, 0.5, 1.1, 0.48, 0.46, 1.34], fx: "confete", sat: 0.45, som: "nada", falas: [["MARCOS", "Eu matei o seu Ademir, Rafa. O seu Moacir. O Cláudio. O seu Nilton."], ["MARCOS", "Eu tenho medo todo dia. Eu acordo com medo. E eu não contei pra ninguém."], ["RAFAEL", "Conta pra mim."], ["", "(e o Marcos desaba. dois anos de uma vez. os dois choram agarrados, sem falar nada)"], ["", "(a Duda para no meio da escada. não sobe)"]] },
      { img: "f5_choro", alt: "a7_olhos", cam: [0.44, 0.42, 1.5, 0.44, 0.4, 1.66], fx: "confete", sat: 0.42, som: "nada", falas: [["MARCOS", "Agora eu te achei. A gente vai pra casa."], ["RAFAEL", "Vai tu na frente."], ["MARCOS", "Não faz isso. Não faz isso comigo de novo."], ["RAFAEL", "Fala qualquer coisa. Fala da festa."], ["MARCOS", "...A mãe guardou um pedaço de bolo pra ti."], ["RAFAEL", "De quê?"], ["MARCOS", "De coco."]] },
      { img: "f5_choro", alt: "a7_olhos", cam: [.5, .42, 1.6, .5, .42, 1.76], fx: "confete", sat: .45, som: "nada", falas: [["", "(ele empurra a maleta com o pé)"], ["RAFAEL", "Entrega... pro senhor Marcão... Assina aqui."], ["", "(o Marcos assina atrás da foto. a mão não para)", "", "lapis"], ["RAFAEL", "Fica atrás de mim."], ["MARCOS", "Não. Agora sou eu."]], gatilho: "SEGURE A MÃO DELE" },
      { preto: 1, som: "assobio", T: 5, falas: [] },
      { img: "a6_descanso", alt: "f5_choro", cam: [.5, .5, 1.02, .5, .46, 1.14], fx: "confete", sat: .45, som: "nada", falas: [["", "(o Marcos fica sentado na escada com ele, até clarear)"], ["DUDA", "Marcos... que horas são?"], ["MARCOS", "Cedo.", "pesar"]] },
      { img: "a6_descanso", alt: "f5_choro", cam: [.5, .42, 1.3, .5, .4, 1.42], fx: "poeira", sat: .6, falas: [["DUDA", "Como escreve o nome dele inteiro?"], ["MARCOS", "Igual ao meu. Só troca Marcos por Rafael."], ["", "(ela escreve)", "", "lapis"]] },
      { img: "a8_radio", cam: [.5, .5, 1.04, .5, .45, 1.2], fx: "poeira", sat: .7, falas: [["RÁDIO", "Butantan na escuta. O doutor Otávio não voltou. Quem fala?"], ["MARCOS", "Marcos. Da Laje, no Rio. A gente tá com a maleta."], ["MARCOS", "E com o menino."], ["", "(silêncio)"]] },
      { img: "a8_radio", cam: [.5, .42, 1.5, .5, .4, 1.72], fx: "poeira", sat: .8, som: "nada", falas: [["", "(três notas)", "", "assobio"], ["", "(o Marcos tenta falar. não consegue. então ele assobia de volta)", "", "assobio2"], ["DONA LÚCIA", "...Marquinho? Meu filho?"], ["MARCOS", "Mãe."], ["DONA LÚCIA", "E o Rafa? Ele tá contigo?"], ["", "(ele olha a foto)"], ["MARCOS", "Tá, mãe. Ele tá comigo."]] },
      { img: "a9_caderno37", cam: [.5, .5, 1.1, .56, .52, 1.4], fx: "vela", sat: .95, som: "esperanca", falas: [["", "(a Duda abre o caderno. faz mais um risco)", "", "lapis"], ["", "(na última página tem outra conta, sem nome nenhum. a Duda vira a folha antes que o Marcos leia)"], ["DUDA", "Trinta e sete. A tua mãe conta."]] },
      { img: "a10_estrada", cam: [.5, .6, 1.3, .5, .48, 1.02], fx: "poeira", sat: 1.12, som: "esperanca", falas: [["LUANA", "Tu sabe o que eles vão querer de ti lá."], ["MARCOS", "Sei."], ["MARCOS", "Dessa vez quem assina sou eu."]] },
      { titulo: ["HELL DE JANEIRO", "FIM DA CAMPANHA 1"], T: 6, falas: [] }
    ],
    // FINAL BOM: o Ralph segurou, a pessoa foi rápida, e ele caiu vivo
    salva: [
      { img: "g1_caido", alt: "a4_ajoelha", cam: [.5, .5, 1.04, .5, .54, 1.24], fx: "confete", sat: .65, som: "nada", falas: [["", "(ele está no chão. respirando. o Ralph não sai de perto. do lado, a maleta do helicóptero)"], ["MARCOS", "Agora eu quero ver a tua cara."], ["DUDA", "Marcos. Vivo. Ele tem que responder."], ["DUDA", "Corda não segura ele. Passa a corrente. Ele vai com a gente."], ["", "(na van, a Duda abre a maleta no colo. dois lugares na espuma. um frasco só, com o lacre inteiro)"]] },
      { img: "g4_fala", alt: "a5_lapis", cam: [0.4, 0.5, 1.04, 0.38, 0.46, 1.2], fx: "poeira", sat: 0.6, som: "nada", falas: [["", "(uma cadeira. corrente e cadeado por cima da armadura. uma lâmpada)"], ["MARCOS", "Quem é tu? FALA!", "raiva"], ["DONO DO ESCURO", "Três cadeados. E a chave no bolso direito. Tu sempre guarda no mesmo lugar."], ["MARCOS", "Cala a boca.", "raiva"], ["", "(o Marcos dá um soco na máscara. ela racha)"], ["MARCOS", "Olha pra mim. OLHA PRA MIM!", "raiva"]] },
      { img: "g2_mascara", alt: "f4_rosto", cam: [.5, .5, 1.1, .5, .46, 1.44], fx: "confete", sat: .55, som: "nada", T: 5, falas: [["", "(a trava da máscara estala. ele afasta os dreads)"], ["", "(uma sobrancelha cortada)"], ["", "(o Marcos solta a máscara. ela bate no chão. é o irmão dele)", "", "arma"], ["RAFAEL", "Oi, Marcão. Bateu forte."], ["MARCOS", "Não. Não, não, não...", "pesar"]] },
      { img: "g4_fala", alt: "a5_lapis", cam: [0.5, 0.46, 1.1, 0.5, 0.42, 1.3], fx: "poeira", sat: 0.62, falas: [["RAFAEL", "Tu tinha seis anos. Quarenta dias de febre. O posto mandou a gente pra casa."], ["RAFAEL", "Uma doutora tinha um remédio sem nome. Precisava de assinatura."], ["RAFAEL", "A mãe tava no serviço. Eu assinei o nome dela. Eu tinha onze."], ["RAFAEL", "O que tiraram de ti ficou num vidro, dentro de um hospital."]] },
      { img: "g4_fala", alt: "a5_lapis", cam: [0.46, 0.44, 1.34, 0.46, 0.42, 1.5], fx: "poeira", sat: 0.6, falas: [["RAFAEL", "Naquele domingo eles vinham te buscar. E queimar o morro atrás."], ["RAFAEL", "Deixei a mãe no ônibus e fui na subestação. Três horas, lembra?"], ["MARCOS", "Trânsito.", "pesar"], ["RAFAEL", "Sem energia eles não tinham câmera, nem radar, nem lista. Não tinham como te achar."]] },
      { img: "g4_fala", alt: "a5_lapis", cam: [0.56, 0.42, 1.5, 0.56, 0.4, 1.66], fx: "poeira", sat: 0.55, som: "nada", falas: [["MARCOS", "Tu matou uma cidade."], ["RAFAEL", "Eu apaguei a cidade. Quem matou foram eles."], ["MARCOS", "Eles quem?"], ["RAFAEL", "Gente grande. Gente que não aparece. Eles abriram o vidro em cima do Rio. Quem não virasse, era tu."], ["RAFAEL", "Vivo ou morto, tanto faz. O que eles querem tá no teu sangue."], ["", "(ninguém fala. o Ralph deita no pé da cadeira)"]] },
      { img: "g4_fala", alt: "a5_lapis", cam: [0.46, 0.44, 1.3, 0.46, 0.42, 1.46], fx: "poeira", sat: 0.55, som: "nada", falas: [["RAFAEL", "Como tu não apareceu, botaram isca. O Capitão. O Elias. O seu Nilton. Gente que tu conhecia."], ["MARCOS", "E eu fui em todos.", "pesar"], ["DUDA", "O olho do Elias. Era pra isso que ele transmitia.", "medo"], ["RAFAEL", "Agora eles têm a tua cara. Sabem por onde tu anda. E com quem."], ["MARCOS", "E tu ia me contar quando?", "raiva"], ["RAFAEL", "Se eu chegasse em tu, eles chegavam junto. Todo agente que achou a Laje, eu tirei do caminho."], ["RAFAEL", "Por isso a máscara. Quem visse a minha cara, achava a tua."]] },
      { img: "g4_fala", alt: "a5_lapis", cam: [0.5, 0.42, 1.4, 0.5, 0.4, 1.56], fx: "poeira", sat: 0.55, som: "nada", falas: [["DUDA", "E no trem? Alguém tirou a gente do vagão."], ["RAFAEL", "No trem eu cheguei tarde. Teu coração tava parado.", "pesar"], ["RAFAEL", "Eu apertei o teu peito e contei. Trinta. Soprei. Trinta. Soprei. Eu não parava de contar.", "pesar"], ["RAFAEL", "Aí veio o pulso. Tu puxou o ar. E eu tive que correr."], ["MARCOS", "Eu escutei um assobio.", "pesar"]] },
      { img: "g5_foto", alt: "a5_lapis", cam: [0.5, 0.5, 1.1, 0.5, 0.48, 1.4], fx: "poeira", sat: 0.65, som: "nada", falas: [["", "(a Duda tira uma foto do bolso do peito dele. dois irmãos numa festa. ela deixa na mesa e sai)"], ["MARCOS", "Dois anos eu deixei a porta aberta pra ti."], ["RAFAEL", "Cinco minutos. Toda noite. Eu ficava do outro lado da rua."], ["MARCOS", "Tu via? E não entrou?"]] },
      { img: "g6_rafa_teto", alt: "g6_rafa_desaba", cam: [0.48, 0.62, 1.15, 0.45, 0.6, 1.35], fx: "poeira", sat: 0.55, som: "nada", falas: [["RAFAEL", "Na primeira noite eu tava com a mão no teu portão. Aí eu olhei pra trás. A rua tava cheia."], ["RAFAEL", "Me morderam na esquina. Eu não virei. Metade do meu sangue é igual ao teu."], ["RAFAEL", "Só que eles acham que eu sou um deles. Onde eu paro, eles param."], ["MARCOS", "E por que tu não gritou?"], ["RAFAEL", "Porque tu ia atravessar a rua."], ["MARCOS", "Eu ia."], ["RAFAEL", "Por isso eu assobiava e ia embora. Toda noite. E levava eles comigo."], ["", "(a voz dele quebra. o irmão mais velho chora como criança, dobrado em cima da corrente)"], ["RAFAEL", "Eu tinha onze anos, Marcão. Ninguém me perguntou se eu sabia. Eu só não queria ficar sem tu."]] },
      { img: "g6_rafa_teto", alt: "g6_rafa_desaba", cam: [0.42, 0.56, 1.5, 0.38, 0.5, 1.75], fx: "poeira", sat: 0.5, som: "nada", falas: [["", "(o Marcos nunca tinha visto ele chorar. o queixo dele treme. ele segura)"], ["RAFAEL", "E tu? Quem é que cuidou de tu?"], ["MARCOS", "Eu tô de boa sozi..."], ["", "(o polegar para no lápis. a frase não termina)"], ["MARCOS", "Ninguém. Eu não deixei."]] },
      { img: "g7_abraco", alt: "g3_cadeira", cam: [0.5, 0.42, 1.04, 0.5, 0.36, 1.22], fx: "poeira", sat: 0.5, som: "nada", falas: [["MARCOS", "Eu matei o seu Ademir, Rafa. O seu Moacir. O Cláudio. O seu Nilton."], ["MARCOS", "Eu acordo com medo todo dia. E eu não contei pra ninguém."], ["RAFAEL", "Conta pra mim."], ["", "(e o Marcos desaba. dois anos de uma vez. ele abraça o irmão com corrente e tudo, e os dois choram sem falar nada)"], ["", "(do lado de fora, a Duda segura a porta fechada)"]] },
      { img: "g3_cadeira", alt: "a5_lapis", cam: [0.44, 0.42, 1.4, 0.42, 0.4, 1.56], fx: "poeira", sat: 0.65, som: "nada", falas: [["RAFAEL", "Me solta."], ["MARCOS", "Não."], ["RAFAEL", "É pra eu te abraçar, idiota."], ["", "(ele demora no cadeado. as mãos não param. a corrente cai)"], ["MARCOS", "Eu tive raiva de ti morto. Agora eu tenho raiva de ti vivo."], ["RAFAEL", "É melhor?"], ["MARCOS", "...É."], ["DUDA", "Tem uma dose na maleta. Com ela no sangue, eles param de te seguir."], ["MARCOS", "Agora tu pode atravessar a rua."], ["RAFAEL", "A mãe guardou bolo?"], ["MARCOS", "De coco. Dois anos atrás."]] },
      { img: "a8_radio", cam: [.5, .42, 1.5, .5, .4, 1.72], fx: "poeira", sat: .9, som: "nada", falas: [["", "(três notas)", "", "assobio"], ["DONA LÚCIA", "...Marquinho? Meu filho?"], ["MARCOS", "Mãe. O Rafa tá aqui."], ["DONA LÚCIA", "Demorou, esse menino."], ["", "(o Rafael tapa a boca com a mão. o Marcos segura o ombro dele)"], ["RAFAEL", "Trânsito, mãe."]] },
      { img: "a9_caderno37", cam: [.5, .5, 1.1, .56, .52, 1.4], fx: "vela", sat: 1, som: "esperanca", falas: [["", "(na última página tem outra conta, sem nome nenhum. a Duda vira a folha antes que o Marcos leia)"], ["RAFAEL", "Que horas são?"], ["MARCOS", "Cedo."], ["DUDA", "Trinta e sete, com a tua mãe."], ["DUDA", "Ele entra na conta?"], ["", "(o Marcos demora)"], ["MARCOS", "Escreve. A lápis."]] },
      { img: "s4_estrada_ralph", cam: [.5, .6, 1.3, .5, .48, 1.02], fx: "poeira", sat: 1.14, som: "esperanca", falas: [["LUANA", "Tu sabe o que eles vão querer de ti lá."], ["MARCOS", "Sei. Dessa vez quem assina sou eu."], ["JUNINHO", "Bora, Bia."]] },
      { img: "a8_radio", cam: [.5, .42, 1.4, .5, .4, 1.6], fx: "poeira", sat: .9, som: "nada", falas: [["DUDA", "Teve um homem de terno. O cartão dele era do FBP."], ["RAFAEL", "Então é maior do que eu pensava. Tem gente poderosa metida nisso. Eu ainda não entendi direito até onde vai."], ["RAFAEL", "Daqui pra frente não vai ser fácil. Tem muita sujeira. Tem gente muito grande pisando em cima dela."], ["", "(o rádio chia. duas vozes que ninguém conhece)"], ["VOZ 1", "Alguém na escuta? Aqui é São Paulo. Zona leste. A gente tá em dois."], ["VOZ 2", "Fala logo, mano. Vai cair."], ["VOZ 1", "Se vocês tão vindo pro Butantan, não vem. Tá ouvindo? Não vem pro Butan"], ["", "(a ligação cai)"], ["MARCOS", "São Paulo? Repete. SÃO PAULO!", "susto"], ["DUDA", "Caiu.", "medo"], ["MARCOS", "A minha mãe tá no Butantan.", "medo"]] },
      { titulo: ["HELL DE JANEIRO", "FIM DA CAMPANHA 1"], T: 6, falas: [] }
    ],
    // o Ralph veio e não voltou: entra antes do final ruim
    ralphMorto: [
      { img: "s5_ralph_chao", cam: [.5, .5, 1.05, .5, .54, 1.3], fx: "confete", sat: .35, som: "nada", falas: [["", "(a coleira está no chão. RALPH, com PH)"], ["DONO DO ESCURO", "...Levanta. Levanta, garoto."], ["MARCOS", "Como é que tu sabe que ele é meu?", "raiva"], ["", "(o homem da máscara não responde)"]] }
    ]
  }
};
