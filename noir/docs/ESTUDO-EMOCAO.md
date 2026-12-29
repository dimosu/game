# Estudo: como despedir de um chefe

Base para `despedidas.js` e para toda cena de perda do jogo.

## O que foi lido e o que virou regra

| Quem | O que a fonte mostra | Regra no jogo |
|---|---|---|
| Fumito Ueda (Shadow of the Colossus) | Tocou música triste quando o colosso cai. A equipe achou que era defeito, de tão acostumada com fanfarra. Ele duvidou que vencer tivesse de dar só orgulho. | Nada de "CAIU!", rugido ou fanfarra na campanha. O dinheiro cai em silêncio. |
| Bong Joon-ho | Manter um tom só é a escolha errada; misturar é mais parecido com a vida. Frase terrível dita com naturalidade. | Uma linha comum ou engraçada perto da dor ("O teu cachorro me odiava"). |
| Hirokazu Kore-eda (Still Walking) | O roteiro mostra a ausência por detalhe: a escova de dentes guardada para o filho. Câmera parada. | Objeto no lugar de discurso: prato coberto, dobradiça com etiqueta, carta atrasada. Câmera lenta, sem corte. |
| Akira Kurosawa (Ikiru), na leitura da Offscreen | A morte chega por objetos, relatos e uma canção que volta. O balanço continua mexendo depois. | O eco: a dor chega no rádio, na onda seguinte. |
| Walter Murch | Emoção vem antes de história, ritmo e técnica. | Se a cena não faz sentir, muda a cena, não o efeito. |
| Aristóteles | O reconhecimento é mais forte quando nasce da própria trama e vira junto com a sorte. | O chefe volta a si no mesmo instante em que perde. |

## A segunda camada (segredo do roteiro: nunca dizer no jogo)

Oito vidas, oito dores, e no fundo todos entenderam a mesma coisa: **havia alguém esperando num dia comum, e eles deixaram para depois.**
O jogo não entrega essa frase. Quem junta as peças chega sozinho.

| Chefe | O tema na superfície | Quem esperava | Como ele pergunta as horas |
|---|---|---|---|
| Seu Ademir, faz-tudo | consertar | a mulher, com o prato coberto | "Que horas são?" |
| Seu Moacir, desmanche | quanto vale uma coisa inteira | a filha, que corria até o portão | "Já anoiteceu, Marcos?" |
| Toninho, burocrata | culpa dividida não some | ninguém: e ele só percebe ali | "Que horas... Espera." |
| Elias, cinegrafista | olhar de longe | a mulher, do outro lado da mesa | "Que horas são? ...Deixa." |
| Brito, militar | obedecer | as três, na mesa do jantar | "Que horas são? Quem tá no comando?" |
| Cláudio, salva-vidas | salvar todos menos a si | o irmão, que guardava uma cadeira | "Hoje é domingo?" |
| Seu Nilton, rei | glória e dinheiro | a terça-feira à toa | "Que dia é hoje, Marcos?" |
| Seu Valdir, maquinista | estar sempre a caminho | a luz acesa da cozinha | "Tô atrasado quanto?" |

O fio termina no Rafael: dois anos do outro lado da rua, com a porta aberta cinco minutos por noite, e ele não entrou.
A primeira fala dele na luta é "Tu demorou.". No final, alguém pergunta as horas ao Marcos, e ele responde "Cedo.".

Ao escrever fala nova: cada chefe fala só do próprio ofício. Se uma frase servir para outro chefe, está mastigada demais. Cortar.

## A dúvida do meio do jogo: "o vilão sou eu?"

Todo infectado ataca, e nenhum tem consciência do que faz. O jogador tem. A partir do Lava-rápido, quem cai pela mão do Marcos às vezes deixa um objeto de quem era, e alguém diz uma coisa pequena no rádio (`duvida.js`).

Duas perguntas, nunca respondidas:

- Quem faz o mal sem consciência é mau?
- E quem fere sabendo, certo de que faz o bem?

| Quem | Sabe o que faz? | Acha que faz o bem? |
|---|---|---|
| Infectados e chefes infectados | não | não acham nada |
| Capitão Brito, enquanto vivo | sabia | obedecia |
| Toninho | não sabe, e desconfia | insiste que todo mundo está no abrigo |
| Duda, com a avó e o remédio | sabe | sim, por amor |
| Dra. Helena | sabe | sim, um por milhões |
| Rafael | sabe | sim, milhões por um |
| Marcos, ou seja, quem joga | sabe | é a pergunta |

O laço: na Lapa o Marcos diz "O que for necessário.". No final, o Rafael diz "Era necessário.". Ninguém aponta a semelhança.
No fim, a Duda vira a página de uma segunda conta, sem nome. O jogo não diz de quem é.

## O Marcos é gente

Ele não é super-herói. Sente medo, remorso e tristeza, e isso aparece no corpo antes da fala (`humano.js`).

- **Medo:** cercado ou ferido, a arma treme na mão e o coração se ouve. O tiro continua indo para onde o jogador mira.
- **Cansaço:** parado depois da onda, ele olha o chão ou passa a mão na nuca. Se quase morreu, agacha para respirar.
- **Ele esconde:** muito ferido, alguém percebe no rádio e ele desconversa ("Tô de boa", "É o vento"). Ninguém vivo ouve a verdade.
- **Só conta para quem está morrendo:** medo, insônia e choro aparecem no respeito aos chefes amigos.
- **O fim:** o Rafael desaba primeiro. O Marcos segura, tenta a mentira de sempre, ela não sai, e ele conta tudo pela primeira vez a alguém. Os dois choram. O diálogo é quase o mesmo nos dois finais; num o irmão morre, no outro vive.
- **Conversas da pausa:** `roteiro.js`, campo `pensa`. Os amigos perguntam e ele foge: frio, sol no olho, maresia, cadarço solto.
- **Respeito (F):** depois de um chefe que era amigo (Ademir, Moacir, Cláudio, Nilton), o F faz ele parar ao lado, acender um cigarro, tragar, soltar a fumaça, pôr um joelho no chão e pedir desculpa. Deixa o cigarro aceso e segue. Alguns passos adiante, enxuga o rosto andando. Opcional, sem prêmio (`respeito.js`).

## Regras fixas

1. Nenhuma cena repete a estrutura de outra: muda gesto, câmera, morte e distância do Marcos.
2. Ninguém explica a moral. A última imagem pergunta.
3. **Nenhum discurso religioso** nas falas. Igreja, capela e o Cristo podem aparecer: são a cidade. O sentido fica com quem joga.
4. Vale rir no mesmo minuto. O jogo é montanha-russa.
5. Quem agradece, agradece por um motivo concreto, não por educação.

## Fontes

- https://gamedeveloper.com/design/fumito-ueda-on-weaving-empathy-into-victory-in-i-shadow-of-the-colossus-i-
- https://www.filmcomment.com/interview-bong-joon-ho/
- https://www.avclub.com/hirokazu-kore-eda-1798217759
- https://offscreen.com/view/ikiru_part_2
- https://www.studiobinder.com/blog/walter-murch-rule-of-six/ (lido só no resumo da busca)
- https://english.hawaii.edu/criticalink/aristotle/terms/anagnorisis.html (lido só no resumo da busca)
