# Conferência dos pedidos (23/12/2026)

Tudo que o Diego pediu no chat, comparado com o código. "Feito" quer dizer que existe no jogo; a coluna Teste diz o que já foi visto rodando.

## Feito nesta rodada
- Prólogo: os figurantes da festa agora respondem ao E; o objetivo mostra o nome de quem ainda falta.
- Missões com a galera: Van sem fim, Hordas, Battle (10 chefes) e Defense (7 máquinas), com conversa no começo.
- Mira laser, pente estendido e mochila na banca; aparar golpe com coronhada (V) ou chute (F) no tempo certo.
- Marcos agacha para pegar arma do chão.
- Carrinho de controle remoto como mascote da van, além do drone.
- Trilhas novas de tensão, van, metrô, defesa, Rei Momo e Agente 000.
- Ambiência própria por lugar e efeitos gravados no lugar dos sintetizados.
- Capa de cada capítulo na tela de campanha.

## Feito depois
- Todos os modos fora da história jogam offline com 0 a 3 parceiros controlados pelo jogo. A sala online continua opcional.
- MEU PERSONAGEM (título e menu de missões): 8 rostos, pele, olhos, corpo, altura, 40 cabelos, 20 barbas, 20 óculos, 40 chapéus, 10 itens de ouvido, 10 máscaras, camisetas, blusas, calças, bermudas, meias, calçados e 24 uniformes, armaduras e fantasias. Uma fileira de cores para cada parte da peça, sorteio e 6 visuais guardados. A campanha continua com o Marcos.
- Van sem fim com posto: a van para, o tanque enche, a turma compra na conveniência e volta. Cada trecho é mais longo e a horda cresce. Visto rodando do trecho 1 ao 2.
- Sons gravados de antena caindo (Rei Momo) e da metralhadora do mecha.
- Loja do posto com arte própria em cada item e atendente gótica no balcão, que pisca, fuma e comenta a compra.
- Uniforme oficial sem troca de cor; camuflado estampado em verde, azul, cinza e marrom.
- Bebidas da geladeira em garrafa de vidro com rótulo na cor e no símbolo de cada uma.
- Cachorros, colete preto, geladeira, itens e loja do jogo original adaptados.
- Guia de destino, entrada própria de cada chefe, câmeras do Observador, Seu Ademir com maquita e placa.
- Diálogo de derrota de oito chefes, com eco no rádio. O do Maquinista foi visto fora do trem.
- Fogo novo; Guará-01 com cabeça no lugar, laje arrombada e câmera aberta.
- Dúvida moral no meio das ondas: oito momentos, do Lava-rápido à Lapa.

- Marcos humano: tremor, coração, descanso, conversas da pausa. F para respeitar o amigo caído, com cigarro, desculpa e a lágrima adiante.

- Checkpoint por ambiente, com botão CONTINUAR no título. Morte testada: mapa, metrô, vagão, teto do trem, túnel e posto.
- Missões com título, instrução, contagem de hordas, chamado no rádio e seta: 28 trechos nas 7 fases, mais as etapas da van, posto, metrô, trem e túnel. Trajeto de cada chamado andado com tecla de verdade nas 7 fases (sem zumbi no caminho). Na adega a seta leva à porta de ferro da fachada.

- Som próprio em cada golpe dos chefes: 62 golpes, 3 variações cada, disparo conferido chefe por chefe. Ninguém ouviu ainda.
- Link de teste para fora: `tools/serve-link.js` (só arquivos do jogo, com chave, sem falar com o servidor de verdade) mais um túnel.

- Van chega ao posto de verdade, todos descem, compram, consertam e voltam; bots também pagam e consertam.
- Vozes: rádio abafado para quem está longe, eco do lugar para quem está perto. Medido no jogo.
- Sons dos chefes medidos contra o dano: até 0,1 s. Corrigido o pulo do Rei Momo, que às vezes não saía.
- Rosto novo do Marcos e do irmão em 9 cenas e nos retratos. Marcos e Duda falam em pixel art, quadro a quadro. Vídeo do WAN desligado.

- Som de lugar em todas as cutscenes: 16 fundos gravados (chuva, oficina, carro, estática, vela, galpão, rodoviária, porta com horda, fogo, carnaval vazio, helicóptero, estrada, madrugada, manhã) mais os lugares do jogo. Cruzam de uma cena para a outra e baixam enquanto alguém fala. Conferido em 14 cenas.
- Volume das vozes: 374 de 1.521 estavam fora da faixa e foram ajustadas (`arte/fala/tools/nivela.py`). Praia e noite na rua subiram.
- Corrigido: cena com rosto animado travava quando a boca pedia o quadro "e", ou quando o Marcos falava numa cena que só tem o piscar.
- Corrigido: o Observador (e outro chefe do jogo original) ficava invisível na própria entrada.
- Entradas do Observador, do Capitão e do Dono, e entrada e derrota do Maquinista no trem, vistas na tela.
- Controle: passa fala, pula cena, volta do checkpoint, presta respeito e responde às reações rápidas, com o botão desenhado. Testado com controle simulado, falta um de verdade.
- Pausa, vitória, fim de jogo, itens recebidos, ajustes e ajuda no visual noir. A ajuda ensina os comandos desta versão.

## Parcial
- Sala online: Battle, Defense e Hordas viajam na partida; falta testar com duas pessoas de verdade.
- Van com amigos online: a estrada ainda não é sincronizada. Hoje a Duda atira junto; cada um joga na própria van.
- Decepar a mão sem matar: o corte de membros existe na morte e nos braços; a mão sozinha não.

## Falta
- Rosto novo e camadas nas outras cenas de `CENAS` (`arte/cut/tools/camadas.py tudo`, pula o que já existe). Parou no limite de imagens do Codex, que volta em 27/12/2026 às 10:49. Faltam também a gente e o fundo de g2 e g3.
- Quadros de boca para quem fala nas outras cenas (`rosto_quadros.py`), depois das camadas.
- Regravação de falas: `arte/fala/tools/refaz.py gera` (continua de onde parou), depois `audita.py` e `nivela.py arruma`. Rodar sozinho: com navegador de teste aberto ele enche o disco C:.
- Dublagem: adiada pelo Diego.
- Visual do parceiro na sala online: enviado e conferido no código, visto só com parceiro simulado.
- Conferir na tela: dano exato do disco da maquita, geladeira aberta, espinhos.

## Correções do teste do Diego (24/12)
- [x] Renascer com munição, dinheiro mínimo, caixa de munição e loja ao lado: mapa, metrô, posto, vagão, teto e túnel testados. Van: só munição e dinheiro (tem arsenal próprio), não testada.
- [x] Zumbi preso atrás da parede depois de arrancar a tábua (ficava 102 pixels para trás): 5 de 30 antes, 0 de 30 depois.
- [x] Zumbi atrás da tábua do beco não dá mais dano.
- [x] Soco, coronhada, chute e tiro na cabeça mais fortes; golpe corta o ataque do zumbi comum.
- [x] Walkie-talkie opaco.

- **Vozes (24/12):** 1525 falas gravadas, nenhuma sem arquivo ou muda. Regravação de 324 falas: 299 trocadas, 25 mantidas. Falas de uma palavra só são gravadas por `arte/fala/tools/curtas.py`, com o áudio um pouco mais longo que a legenda. Conferência por transcrição e medição; ninguém ouviu todas.
| Ajudantes, dentro/fora e mão da Duda (24/12) | Testado no jogo: sorteio nos 5 mapas, chamar ajudante, volta do checkpoint, zumbi de fora não fere quem está dentro, parceiro de fora só fere zumbi de fora, zumbis da casa ficam nela. Nome dos aliados na letra da HUD. Cena da contagem com as mãos dadas. 18 falas novas gravadas (conferidas por transcrição). |
| Fim de capítulo (24/12) | Botão PRÓXIMA MISSÃO na vitória da história; some na derrota e no último capítulo. Testado clicando: Adega leva ao Lava-rápido, Lava-rápido à Quadra. História não sorteia mais dia/tarde/noite; Horda continua sorteando. |
| Marcos andando sozinho depois da cena (24/12) | Tecla solta durante a cena chega ao jogo (`cinema.js`), e toda cena começa com `soltaTudo()`. Testado em conversa e filme. |
| Trailer (24/12) | `arte/trailer/Quebrada-Z-trailer.mp4`, 86 s, 1080p60. Remontar: `python monta.py corte.json saida.mp4`. |
| Som do menu (24/12) | Música grave em laço de 99 s, sem buraco na emenda, com helicóptero, tiros e explosões bem baixos e sorteados (`menusom.js`). Pela conta do volume, o fundo fica cerca de 10 dB abaixo da música. Ninguém ouviu ainda. |
| Travadas com upgrades (24/12) | Cada número de dano obrigava o navegador a recalcular a página. Tamanho da tela agora fica guardado (`ponte.js`, `motor.js`) e as regras `:has()` do body viraram as classes `comLoja`, `comTela`, `hudFixo` (`telas.js`). Recálculo em 4 s de tiroteio: de 2.400 ms para 79 ms. Não ler medida da tela nem usar `:has()` no body dentro do laço do jogo. |
