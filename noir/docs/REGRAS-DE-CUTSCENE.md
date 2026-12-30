# Regras de cutscene

Todas saíram de correções do Diego. Ler antes de criar ou mexer em qualquer plano. O que o fiscal mede está marcado com [fiscal].

## Antes de montar
1. Dizer qual ferramenta vai gerar a arte. Personagem e cenário: modelo do Codex, reduzido ao pixel do jogo. Pixelcore foi reprovado.
2. Pixel art 2.5D, no nível do mapa do jogo. Nunca com cara de 3D.
3. Desenhar tudo por inteiro e com sobra: pessoa da cabeça aos pés, mesa com pernas até o chão, cadeira inteira, interior de carro com painel, coluna e volante, braço até o ombro. É melhor sobrar do que faltar: quem corta é a câmera, nunca o desenho. "Isso fica fora do quadro" não é desculpa. [fiscal]
4. Pensar em todas as telas desde o começo: monitor normal, ultra-wide e celular. A tela larga ganha cenário, nunca estica pessoa. [fiscal]
5. Conferir a história: quem está na cena, o que já sabe, com que roupa, com que objeto, em que lugar e hora.

## Proporção e anatomia
6. Medir cabeça contra cabeça quando há duas pessoas ou mais. Mais longe da câmera é menor. Olhos na altura coerente com a câmera.
7. Pessoa contra objeto: porta, carro, banco, cadeira, degrau e mão têm tamanho real.
8. Anatomia: dois braços, cinco dedos, perna com passo de verdade ao andar, olho vermelho do tamanho da pupila e centrado nela.
9. Cada personagem é sempre o mesmo: Marcos forte, barba cheia, lápis na orelha; esposas e figurantes nunca parecidos entre si; nunca dois zumbis iguais no mesmo plano.

## Contato com o cenário
10. Quem senta tem assento de verdade desenhado embaixo (cama, cadeira, banco, degrau): o quadril encosta, o colchão afunda, o pé pisa. Nunca sentado em nada. Ninguém flutua, nem ao fundo.
11. Volante sai do painel. Mão fecha no objeto que segura. Roupa e cabelo não vazam da janela do carro.
12. No Brasil o motorista fica à esquerda e o carona à direita. Visto pela janela do motorista, o carona está atrás dele e é menor. Van não tem porta de correr do lado do motorista.
13. Pano, cortina, parede e porta tapam o que está atrás.

## Câmera e fundo
14. Quem conversa no mesmo lugar nunca tem o mesmo fundo: cada pessoa ganha outro ângulo do mesmo cenário. [fiscal]
15. Quem conversa olha um para o outro: lados opostos e mesma linha dos olhos.
16. Rosto que fala: zoom lento ou dolly zoom. A câmera não anda de lado.
17. O fundo é o lugar onde a cena acontece. Veículo andando mostra rua passando.
18. Profundidade com camadas, parallax e desfoque.

## Luz
19. A luz tem dono na cena: lanterna, poste, farol, raio, janela. Vela não pisca; quem pisca é a lanterna.
20. Luz da cidade só nos prédios, nunca em pedra, mato ou céu.
21. Sombra volumétrica em personagem está recusada.
22. Silhueta é silhueta: nenhum traço de rosto aparece.

## Fala e som
23. Uma fala nunca atravessa outra. A boca mexe só em quem fala, pelo som da fala.
24. Falar como gente do Rio, curto, sem explicar o que o outro já sabe. Sem menção religiosa.
25. Todo gesto visível tem som, e todo som tem causa na cena.
26. Texto de apoio do jogo (sem filme) conta a mesma história do filme.

## História que não pode errar
27. Quem abre a porta do hospital é a falta de energia, não de luz.
28. O Dono do Escuro fica preso com corrente e cadeado, por causa da armadura pneumática. Nunca corda.
29. Os dois homens da TV são só silhueta: cabelo bem curto, pardos, camiseta; um de touca preta e óculos escuros, outro com piercings na orelha e tatuagem. No capítulo de São Paulo eles aparecem: o da touca é o Dimo (tem muita informação de dentro do FBP, mas não é um deles; nunca de terno; guia as missões de invasão) e o dos piercings é o Norduk (contatos na rua, guia parkour, tiroteio e ação). Rosto de cada um conforme o lugar: só pelo rádio ou em lugar seguro, o Dimo de touca enrolada e óculos escuros e o Norduk sem máscara; presentes em missão, o Dimo já equipado (balaclava, visão noturna, manga comprida, luva, coturno, joelheira, cotoveleira, ombreira) e o Norduk de máscara por cima da balaclava de rosto aberto (nunca com o gorro da blusa na cabeça). Sempre de preto e com mochila tática preta, cada um com seu equipamento. O LED do Dimo deixa rastro verde quando ele corre. Em toda missão de invasão o Dimo entrega ao Marcos, no começo, uma pistola com silenciador (uma só, pouca bala).
30. Proporção de gente se mede ao lado do Marcos da última versão (ATELIE.MARCOS), nunca do modelo antigo. Personagem novo leva `rig: 1` em ATOR.LOOK, que usa o mesmo esqueleto dele.
30. O Juninho fica com a van na parte do metrô.
31. Ordem do jogo: prólogo, adega, lava a jato, quadra, laje, van e posto, Cristo, Copacabana, metrô, Lapa.
32. Chefe: entrada, conversa, cutscene, luta, cutscene, corpo com prêmio, respeito com cigarro.

## Depois de montar
33. Rodar `fiscal.sh` e `lefundos.py`: zero acusação sem explicação.
34. Ver cada plano mexido grande, em 16:9 e em 21:9, no começo e no fim. Perguntar: está coerente, realista, com lógica? Se não, consertar antes do próximo.
35. Erro novo apontado pelo Diego: corrigir em todas as cenas que têm o mesmo caso e escrever a regra aqui.
36. Vídeo de revisão é um só, na ordem do jogo.

## Perto e longe da mesma pessoa
Quando o plano fecha no rosto, o fundo tem que ser o pedaço do cenário que estava atrás dessa pessoa no plano aberto. O lado de cada um fica anotado em `QUEM`, em `cine.js`.

## Câmera do Observador (luta)
- Tem parede atrás (cômodo fechado, comércio, fachada, muro alto): suporte preso na parede.
- Não tem parede: poste só da câmera, ou tripé.
- Algumas são drones, que voam e atiram.
- A luz vermelha das fixas varre o chão. Quem fica nela é visto e chama a horda de drones.
O jogo descobre sozinho se há parede (`temParede`, em `noir/fases.js`): mapa novo não precisa de tabela.

## Golpes dos chefes (luta)
- O repertório fica em `noir/luta.js`. Cada chefe tem três conjuntos e troca quando passa de 66% e de 33% da vida.
- Todo golpe tem tipo e um jeito de escapar: baixo, pule; alto, abaixe; médio, role ou saia; especial, leia o aviso.
- Golpe só começa com o chefe na tela. Longe demais, ele chega mais perto antes.
- Testar também na luta corrida, com o chefe andando sozinho, e não só golpe por golpe.

## Falas
- Quem lê ou segura uma coisa em cena é quem está com ela na mão, e não quem fala pelo rádio.
- Rubrica entre parênteses fica em linha separada. Junto da fala, a voz lê em voz alta.
- Sigla e número: conferir como a voz falou (FBP, 000).
