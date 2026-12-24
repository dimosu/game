# Registro de updates do Quebrada Z

> ## ⚠️ REGRA OBRIGATÓRIA (vale para TODO Claude e TODA pessoa que mexe neste repositório)
>
> 1. **Antes de começar qualquer trabalho:** `git fetch origin main`, trazer a main para a sua branch e **ler este arquivo inteiro**. Ele diz qual é a última versão no ar, o que mudou, que SQL já foi aplicado e o que está pendente.
> 2. **Toda vez que lançar um update ou subir algo pronto** (abrir PR para publicar, mesclar na main, aplicar SQL, publicar app), **escreva uma entrada nova no topo da lista abaixo, NO MESMO PR, antes de mesclar.** Sem entrada aqui, o PR não está pronto. Nunca pode passar batido.
> 3. Antes de abrir ou publicar o PR, puxe a main **de novo** e releia este arquivo: se alguém lançou uma versão enquanto você trabalhava, renumere a sua (QZ_VERSION, QZ_NOTE no `index.html` e CACHE no `sw.js`) e ajuste a sua entrada.
> 4. Se o conflito for com trabalho de outra pessoa, **não sobrescreva**: pare e avise quem pediu o trabalho.
> 5. Ao mesclar, atualize a entrada de "ABERTO" para "NO AR" com o hash do merge (pode ser no PR seguinte, mas não esqueça).

## Modelo de entrada (copie e preencha)

```
### vXX.YY — AAAA-MM-DD — título curto
- Quem: dono | amigo (nome do Claude/thread se quiser)
- Status: ABERTO (PR #NN, branch tal) | NO AR (merge abc1234) | FECHADO sem publicar
- O que mudou: 2 a 5 linhas, do jeito que o jogador percebe
- Arquivos principais: tools/patches/vXX.YY-nome.js, ...
- SQL: nenhum | supabase/migrations/vXX_YY_nome.sql — PENDENTE (quem aplica: dono) | APLICADO em AAAA-MM-DD
- Versão: QZ_VERSION XX.YY, CACHE qz-vXX.YY
- Pendências / cuidados para quem vem depois: ...
```

---

## Entradas (mais nova primeiro)

### Demo noir — 2026-12-24 — jogo completo no visual noir, para o dono testar (não é versão)
- Quem: amigo (Diego / dimosu)
- Status: ABERTO (PR #131, branch dimosu:claude/demo-noir)
- O que mudou: **nada no jogo dos jogadores.** Jogo completo em `prototypes/noir/`: história (prólogo, 7 capítulos, van, posto, metrô, trem, túnel, dois finais), Van sem fim, Hordas, Battle, Defense, criação de personagem, vozes, trilhas e menu com música nova. O dono testa e decide se entra no jogo.
- Isolado: não faz login, não fala com o servidor, guarda o progresso com prefixo próprio (`noir:`) e não registra service worker.
- Arquivos principais: prototypes/noir/ (README.md com como abrir; CONTINUACAO.md com tudo para continuar a programação)
- SQL: nenhum
- Versão: não muda. Base da demo: v30.00, sem o criador de mapas da v30.01.
- Pendências / cuidados: uns 190 MB no repositório. Não testado: campanha inteira nesta pasta, controle de verdade, celular, Firefox, Safari. Online desligado na demo.

### v30.01 — 2026-12-23 — criador de mapas: todo cômodo muda de tamanho e tudo no cenário é solto
- Quem: dono (thread "Criar editor de mapas do zero")
- Status: NO AR (PR #130, 23/12), publicado com ok do dono
- O que mudou: no CRIADOR DE MAPAS (só quem tem acesso): 1) os 43 cômodos prontos (lava-rápido, quadra, laje, hotel, Lapa...) abrem com tudo solto: carro na ducha, carro parado, placa, janela, poste, casa, muro, grade, lâmpada, andar e escada viraram 889 peças que dá para mover, apagar, esticar, pintar e copiar. Mapa antigo já guardado é convertido ao abrir, com a mesma cara. 2) todo cômodo aumenta e diminui, pela alça amarela na beira ou em CÔMODO > Largura. Aumentando, a parede e o chão continuam e as peças ficam onde estão (ou se espalham, no botão "Espalhar as peças junto"); diminuindo, as peças se juntam para caber, sem sumir. 3) Parede e Chão ganham a opção "Original"; andar, escada e plataforma ganham "Sem desenho: só o lugar de pisar".
- **Para quem joga nada muda:** os 7 mapas da campanha têm o mesmo desenho, pixel a pixel, e os mesmos lugares de missão.
- Online: o mapa já vai inteiro pela rede; o convidado recebe o cômodo com o tamanho e as peças novas (checagem nova em tools/qa/multi.js --criador). Convidado com versão antiga não vê as peças novas.
- Arquivos principais: tools/patches/v30.01-tudo-editavel.js + tools/patches/v30.01-tudo-editavel/ (instrumenta.js marca os desenhos, gerar.js separa as peças em pecas.json, solta.js = SOLTA, pecas.js liga no MAPA); QA tools/qa/tudo-editavel.js <saida> [--celular] [--so=dados|tela|jogo]; prints production/qa/evidence/tudo-editavel-v30.01/
- SQL: nenhum
- Versão: QZ_VERSION 30.01, CACHE qz-v30.01
- Pendências / cuidados: roda depois do v29.94-capitulos.js. O patch põe `c = SOLTA.marca(c, n)` antes de cada comando do draw e do fg de ZONES.x; fora do criador a marca só devolve o mesmo canvas. **Mudou o desenho de um cômodo em ZONES: rodar gerar.js no index de antes deste patch e aplicar o patch de novo**; os ids (z-comando) vão nos mapas salvos, então comando novo entra no fim do draw. A campanha continua com `base`; só o criador converte (MAPA.solta, MAPA.soltaSala, MAPA.comLargura). Campos novos: `parede.z`, `chao.z`, `mov` no cômodo e `inv` em piso, escada e plat. Missão em mapa da campanha trocado por um do criador: o lugar fica preso dentro da largura do cômodo, mas se ele mudar muito é preciso conferir em missoes.js. Corrimão e laje de alguns cômodos prontos usam o desenho do criador, um pouco diferente do original. Já falhavam na main: "admin vê os estúdios" (tools/qa/mapas.js), 6 checagens das partes chave, ondas e luz do tools/qa/mapas-extra.js e os 2 erros "reading 'items'" do tools/qa/multi.js. Não testado em celular nem em dois aparelhos de verdade.

### v30.00 — 2026-12-23 — capítulos 2 a 7 da campanha refeitos: mapas, missões, quadrinhos, rádio e cenas
- Quem: dono (thread "Refazer mapas 2 a 7 da campanha")
- Status: NO AR (PR #129, 23/12), publicado com ok do dono (liberou publicar direto)
- O que mudou: **vale para todos os jogadores:** LAVA-RÁPIDO, QUADRA, LAJE, CRISTO, COPACABANA e LAPA são mapas novos no jeito da Adega (5 cômodos, coisas na frente do personagem, 3 lojas ou mais e os 9 perks). Cada capítulo tem quadrinho de abertura, falas no walkie-talkie, dica embaixo do objetivo, missões próprias e cena final. **Cap 2:** soltar o vigia, levar 3 peças do motor, defender o carro no elevador e empurrar até o portão. **Cap 3:** ligar os refletores (deixam a horda lenta), segurar o meio de campo, pegar a chave do CAMISA 10 e soltar a Luana. **Cap 4:** levar os cabos, defender o paredão enquanto os moradores fogem e segurar a porta da Dona Neném. **Cap 5:** achar o sinal com a antena, rádio militar, 3 pontos de sinal e 2 bloqueadores. **Cap 6:** a maré sobe e desce; cavar os destroços, proteger a caixa-preta e seguir o rastro. **Cap 7:** ligar e defender o bonde, enfrentar o mensageiro e escolher o que fazer com ele. Alavancas que machucam ou param a horda: DUCHA, GRAVE, SINO e BONDE.
- No modo infinito os 6 mapas também são os novos, sem as missões. Recorde e fase vencida continuam valendo.
- Online: tudo aparece para os dois e qualquer um faz qualquer missão; só o anfitrião passa o quadrinho e escolhe o final.
- Arquivos principais: tools/patches/v29.94-capitulos.js + tools/patches/v29.94-capitulos/ (missao.js = MIS, o motor; missoes.js = CAPS, textos e missões; mapas.js e gerar.js fazem mapas/*.json); QA tools/qa/capitulos.js <saida> [--celular] [--so=id] e tools/qa/capitulos-multi.js <saida> --so=id; prints production/qa/evidence/capitulos-v30.00/
- SQL: nenhum
- Versão: QZ_VERSION 30.00, CACHE qz-v30.00 (feita como v29.94; os arquivos guardam o número antigo)
- Pendências / cuidados: roda depois do patch da v29.99 (`node tools/patches/v29.94-capitulos.js index.html 30.00`). Mudar fala, missão ou lugar = missoes.js; mudar mapa = mapas.js e rodar gerar.js. Na rede vai na mensagem "hi" (s = ["mx", estado], u = "p<i>", "car" ou "arm", e = escolha, c = cena). MIS.usar(m) diz os lugares de usar da missão e a mesa de upgrade foge deles. Na Lapa a mesa só cabe em 2 dos 5 cômodos. As peças da missão são desenho em código, provisórias. A história trata como fato a morte da Dona Neném (cap 4) e o Observador ser o Rafael (cap 7), que o dono ainda não confirmou. tools/qa/multi.js segue com os 2 erros de página ("reading 'items'") que já existem na main. Não testado em celular nem em dois aparelhos de verdade; dificuldade das missões não medida com gente jogando.

### v29.99 — 2026-12-23 — menus certos em todo monitor e rolagem em todos os menus
- Quem: dono (thread "Ajustar menus para todos os monitores")
- Status: NO AR (PR #127, 23/12), publicado com ok do dono
- O que mudou: **vale para todos os jogadores:** 1) os menus acompanham a tela em qualquer formato (21:9, 32:9, 16:10, 4:3, 4K, janela do navegador, escala do Windows). Em ultrawide baixo o COMEÇAR / TÔ PRONTO da sala online ficava escondido embaixo: agora fica sempre à vista, assim como o título e os botões finais de AJUSTES, PERFIL, AJUDA e do painel do mapa. HABILIDADES não corta mais o MELHORAR. Em 1440p e 4K a sala, o vestiário e os popups cresceram (ficavam minúsculos). 2) Todo menu com mais coisa do que cabe tem barra laranja, setas ▲▼ (clicar rola, segurar continua) e roda do mouse, mesmo com o ponteiro fora do painel. Nas pontas a seta some e a lista para.
- Online: só muda a tela de cada um, nada vai pela rede.
- Arquivos principais: tools/patches/v29.98-monitores.js + tools/patches/v29.98-monitores/ (monitores.css, rola.js = window.ROLA); QA tools/qa/monitores.js <saida> [index.html] [--so=uw,suw] [--telas=sala] (28 tamanhos x 43 telas, confere cada botão; uns 15 min inteiro) e tools/qa/rolagem.js; prints production/qa/evidence/monitores-v29.98/
- SQL: nenhum
- Versão: QZ_VERSION 29.99, CACHE qz-v29.99 (feita como v29.98 e renumerada: a 29.98 é a luz nova; os arquivos guardam o número antigo)
- Pendências / cuidados: roda depois do patch da v29.98 (`node tools/patches/v29.98-monitores.js index.html 29.99`). --auto, --auto2, --auto3 e --vz agora vêm do JS (ROLA.escala), não dos @media: tela nova usa `zoom:var(--auto3)` e divide 100vh/100vw pela mesma variável. Lista nova com overflow-y:auto dentro de uma .screen ganha barra e setas sozinha; outra raiz entra em RAIZ (rola.js). Os três editores têm rolagem própria. O launcher foi conferido em 16:9, 21:9, 32:9 e 4:3 e já estava certo. Dentro da partida, em 32:9 a câmera mostra menos altura do cenário (já era assim). Não testado em monitor de verdade.

### v29.98 — 2026-12-23 — luz nova na partida (do protótipo do Diego)
- Quem: ideia e protótipo do amigo (Diego, PR #121); posto no jogo pelo dono (thread "Publicar o PR do Dimo")
- Status: NO AR (PR #128, 23/12), publicado com ok do dono
- O que mudou: a partida ganhou luz com volume: tiro, explosão, fogo, poste, máquina de bebida e roupa rara iluminam parede, chão e gente; reflexo no chão molhado, no piso polido, em vidro e em lataria; fundo desfocado. Nenhum desenho mudou. **Vem ligada no computador e desligada no celular e em vídeo integrado antigo.** Botão novo em AJUSTES > Luz nova. Se pesar por uns 4 s, desliga sozinha e avisa ali, sem baixar a qualidade do resto. Sem WebGL2 fica o visual de sempre.
- Online: nada vai pela rede; cada aparelho usa a sua escolha, e a roupa rara, o tiro e a granada do parceiro também iluminam.
- Arquivos principais: tools/patches/v29.98-luz.js + tools/patches/v29.98-luz/ (luz.js = window.LUZ3, vidro.js = window.VIDRO); QA tools/qa/luz.js <saida> [--so=regras|mapas] [--mapas=0,1] e trecho novo em tools/qa/multi.js; prints production/qa/evidence/luz-v29.98/. prototypes/luz/ ficou como estava.
- SQL: nenhum
- Versão: QZ_VERSION 29.98, CACHE qz-v29.98
- Pendências / cuidados: roda depois do patch da v29.97. render() agora chama cena(luz), e dentro dela `V(camada, t)` troca a camada: 0 céu, 1 fundo, 2 cenário, 3 gente e coisas, 4 frente, 5 brilho, 6 mira e texto. **Desenho novo em cena() tem que ficar depois do V() da camada certa.** Vidro, espelho ou lataria nova: marcar com VIDRO.ret. A escolha fica no aparelho em localStorage `qz_luz` (1, 0 ou p = desligou sozinha). O botão LUZ do criador de mapas continua mostrando a luz de antes. tools/qa/multi.js segue com os 2 erros de página ("reading 'items'") que já existem na main. Testado só no Chromium com vídeo por software: falta placa de vídeo de verdade (desempenho), celular, Firefox, Safari e app de PC.

### v29.97 — 2026-12-23 — personagem sem o cinto marrom
- Quem: dono (thread "Remover cinto marrom do personagem")
- Status: NO AR (PR #126, 23/12), publicado com ok do dono
- O que mudou: **vale para todos os jogadores:** o corpo não vem mais com o cinto marrom desenhado por cima da roupa. Cinto só aparece se o jogador equipar um acessório de CINTURA; esses (cinto de utilidades, pochete, coldre e os de baú) continuam iguais. Vale na partida, menu, vestiário, foto, bots e parceiro.
- Online: nada novo na rede; cada aparelho desenha o parceiro sem o cinto.
- Arquivos principais: tools/patches/v29.97-sem-cinto.js; QA tools/qa/cinto.js <saida> [index.html] [index-antigo.html] e checagem nova em tools/qa/multi.js; prints production/qa/evidence/sem-cinto-v29.97/
- SQL: nenhum
- Versão: QZ_VERSION 29.97, CACHE qz-v29.97 (29.96 é o PR #124)
- Pendências / cuidados: roda depois do v29.94-armario-sala.js. O item "cinto" segue em RIG_ITEMS, sem uso. tools/qa/multi.js segue com os 2 erros de página ("reading 'items'") que já existem na main; as checagens de LEVANTAR falharam em 1 de 4 rodadas e passaram nas outras. Não testado em celular de verdade. Quem estiver com versão antiga ainda vê o cinto até atualizar.

### v29.96 — 2026-12-23 — personagem dentro da sala online e ARMÁRIO no meio da partida
- Quem: dono (thread "Abrir armário e personagem no online")
- Status: NO AR (PR #124, 23/12), publicado com ok do dono
- O que mudou: 1) SALA ONLINE: botão PERSONAGEM (ou tocar no próprio boneco) abre o vestiário e volta para a sala, sem sair dela. Os outros veem a troca na hora, com a tinta spray. Convidado que estava PRONTO deixa de estar enquanto se troca. Durante a partida o personagem não muda. 2) PARTIDA: a pausa tem ARMÁRIO, para trocar skin e kit das armas a qualquer hora. No online o jogo não para, e a vida aparece no topo do armário. ACESSÓRIOS não aparece ali: continua só no menu e na loja.
- Corrigido junto: na segunda partida com a mesma pessoa, o boneco dela saía com a roupa da primeira; a tinta spray do parceiro não aparecia para os outros; em HABILIDADES os botões PRONTO e CANCELAR não recebiam o clique, porque a grade ficava por cima.
- Online: mensagem nova "lk" (visual e tinta de cada um, na sala, quando muda e a cada 8 s); a skin de arma segue pela "wsk" da v29.49. Quem está em versão antiga vê a troca quando o save sobe para o servidor.
- Arquivos principais: tools/patches/v29.94-armario-sala.js + tools/patches/v29.94-armario-sala/modulo.js; QA `tools/qa/multi.js <saida> --so-sala [--relay] [--small]`; prints production/qa/evidence/armario-sala-v29.94/
- SQL: nenhum
- Versão: QZ_VERSION 29.96, CACHE qz-v29.96 (feita como v29.94 e renumerada: a 29.95 entrou antes; os arquivos guardam o número antigo)
- Pendências / cuidados: roda depois do patch da v29.95 (`node tools/patches/v29.94-armario-sala.js index.html 29.96`). ONL.st.vest = 1 enquanto a pessoa está no personagem vindo da sala: nesse estado UI.show("title") volta para a sala. COOP.lookAs agora refaz o boneco "net:" quando a roupa muda. tools/qa/multi.js segue com os 2 erros de página ("reading 'items'") que já existem na main. Não testado em celular nem em dois aparelhos de verdade.

### v29.95 — 2026-12-23 — letras e números novos e troca de rodada pintada de spray
- Quem: dono (thread "Refazer as fontes ilegíveis do jogo")
- Status: NO AR (PR #123, 23/12), publicado com ok do dono
- O que mudou: **vale para todos os jogadores:** a letra gótica saiu do jogo (entrada da onda, porta da loja, avisos, LOJA, horário da partida, fim de jogo) e entrou uma letra de pixel própria, grossa, com todos os acentos. O 8 do dinheiro, da vida e da munição parecia G: os números foram refeitos no HUD, nos preços, nos botões e nos textos. A entrada da onda virou uma pincelada com letra de spray escorrendo e uma fita amarela com o aviso; a porta de aço da loja ganhou o mesmo spray, faixa de perigo e ferrugem.
- Online: os dois veem o mesmo letreiro (sai da rodada que o anfitrião já manda); nada novo vai pela rede.
- Arquivos principais: tools/patches/v29.95-fontes.js + tools/patches/v29.95-fontes/ (letra.js = window.LETRA, letra.css, glifos.json); tools/fontes/glifos.py (desenho das letras) e gerar.py -> media/fontes/*.ttf; QA tools/qa/fontes.js <saida> e checagem nova em tools/qa/multi.js; prints production/qa/evidence/fontes-v29.95/
- SQL: nenhum
- Versão: QZ_VERSION 29.95, CACHE qz-v29.95 (29.93 é o PR #120, mesa de upgrade; 29.94 foi reservada pelo PR #124, que renumera se entrar depois)
- Pendências / cuidados: roda depois da v29.93. Para mudar uma letra: editar glifos.py, rodar gerar.py e o patch. --fg = letreiro (só caixa alta; minúscula sai maiúscula) e --fo = números do HUD. Os algarismos da Yoster e da Pixelzone são trocados por unicode-range, então quem escreve com elas já ganha o número novo; o da Pixelzone é 1 px mais largo. A Oxygene (licença não comercial) e a GothicByte foram apagadas de media/a. UI.toast agora escapa HTML. tools/qa/multi.js segue com os 2 erros de página ("reading 'items'") que já existem na main. Não testado em celular de verdade.

### v29.93 — 2026-12-23 — mesa de upgrade nunca na frente de saída de zumbi, perk ou outra coisa de usar
- Quem: dono (thread "Separar mesa de upgrade da loja")
- Status: NO AR (PR #120, 23/12), publicado com ok do dono
- O que mudou: **vale para todos os jogadores:** a MESA DE UPGRADE não aparece mais na frente de saída de zumbi, perk, geladeira, arma da parede, loja, porta, interruptor, rádio, antena ou gerador, e o botão de usar dela não se cruza com o de nenhum deles. Na v29.86 ela ignorava as passagens de beco: em LAJE, CRISTO, COPA e LAPA caía na frente de uma em 37% a 65% dos sorteios.
- Criador de mapas: mesa marcada em cima de uma dessas coisas avisa na conferência, e na partida o jogo sorteia outro lugar para ela.
- Online: nada novo na rede; os dois continuam vendo a mesa no mesmo lugar.
- Arquivos principais: tools/patches/v29.93-mesa-livre.js; QA tools/qa/mesa.js <saida> [--celular] (7 mapas x 150 sorteios + mapa novo); prints production/qa/evidence/mesa-livre-v29.93/
- SQL: nenhum
- Versão: QZ_VERSION 29.93, CACHE qz-v29.93 (29.92 é dos zumbis no online)
- Pendências / cuidados: roda depois da v29.92. A regra é `usaveis(m, y)` + `mesaFolga`, lida do mapa montado, então vale sozinha em mapa novo, sem marcar lugar; **coisa nova de usar no mapa: acrescentar em `usaveis`**. Deixar chão livre: a mesa precisa de uns 140 px entre duas coisas; o CRISTO de hoje só tem isso em 2 dos 6 cômodos. Se um mapa não tiver nenhum lugar livre, ela vai para o ponto mais afastado. A geladeira sorteada continua com a regra dela. tools/qa/multi.js segue com os 2 erros de página ("reading 'items'") que já existem na main. Não testado em celular nem em dois aparelhos de verdade.

### 2026-12-23 — passe de skins para contas escolhidas pelo dono (sem versão de jogo)
- Quem: dono (thread "Liberar todas as skins para três contas")
- Status: NO AR (PR #118, 23/12), mesclado com ok do dono; já valia no servidor antes, o PR só guarda o SQL, o teste e o registro
- O que mudou: contas na lista skin_vip têm todas as skins (roupa, arma e granada), inclusive as que forem lançadas depois. Três contas liberadas pelo dono. Para os outros jogadores nada muda. Não dá Z-Coin, moedas, nível, passe premium nem admin.
- Online: as skins entram em items_owned, então o parceiro vê como qualquer skin comprada; nada novo vai pela rede.
- Arquivos principais: supabase/migrations/passe_skins.sql; teste tests/integration/passe-skins/run.sh
- SQL: supabase/migrations/passe_skins.sql — APLICADO em 2026-12-23 a pedido do dono (conferido: as três contas têm as 614 skins do jogo e as 4 do estúdio; jogador não lê nem escreve na lista)
- Versão: não muda
- Pendências / cuidados: gatilho skin_vip_sync em coin_prices, shop_items, pass_rewards, studio_items e arm_skins entrega a skin nova sozinho. Roupa que só existe no index.html (de nível ou de fase, sem preço no servidor) precisa ser inserida em skin_extras. Dar e tirar acesso é por SQL, comandos no começo do arquivo; os nomes não entram no repositório.

### 2026-12-23 — protótipo de luz volumétrica no jogo original (sem versão de jogo)
- Quem: amigo (Diego)
- Status: mesclado na main em 23/12 a pedido do dono (PR #121), só como protótipo; conferido em cima da v29.93, abre nos 7 mapas sem erro. Entrou no jogo na v29.98.
- O que mudou: **nada no jogo dos jogadores.** Protótipo em `prototypes/luz/` que abre o jogo do repositório com luz dinâmica, ar com volume, fumaça que guarda o clarão, poças na rua, piso interno polido, reflexo leve em vidro e lataria, contorno de luz no tiro e skins que iluminam o cenário. Nenhum desenho foi alterado. Tecla L compara com o visual de hoje.
- Arquivos principais: prototypes/luz/ (README com como abrir, como funciona e o caminho para virar patch); prévias em prototypes/luz/previa/
- SQL: nenhum
- Versão: não muda (QZ_VERSION e CACHE iguais aos da main)
- Pendências / cuidados: não testado em celular, placa integrada, Firefox, Safari, app de PC nem online. Só abre no servidor local (`node tools/serve.js`). Para ir ao jogo precisa ser reescrito como patch, ligado aos perfis de aparelho e com opção em AJUSTES.

### v29.92 — 2026-12-23 — no online a horda se divide entre todos e zumbi não some mais da tela
- Quem: dono (thread "Corrigir zumbis sumindo no online")
- Status: NO AR (PR #119, 23/12), publicado com ok do dono
- O que mudou: **vale para todas as partidas online:** com os jogadores longe um do outro, os zumbis perto dos amigos sumiam e voltavam perto do anfitrião, e quase toda a horda nascia perto dele (90% no teste). Agora os zumbis se dividem por pessoa (2 separados = metade para cada; 1 sozinho e 2 juntos = um terço e dois terços), zumbi que está na tela de alguém nunca é reposicionado, e o que se perde fora da tela de todos volta perto de quem ele caça. O total de zumbis da onda não muda. Sozinho e com bots nada muda.
- Arquivos principais: tools/patches/v29.92-horda-dividida.js (módulo TROPA); QA `tools/qa/multi.js <saida> --longe [--three]` (--three também é novo no multi.js); prints production/qa/evidence/horda-dividida-v29.92/
- SQL: nenhum
- Versão: QZ_VERSION 29.92, CACHE qz-v29.92 (29.91 é o PR #117)
- Pendências / cuidados: roda depois do patch da v29.90. Quem criar regra nova de nascer ou tirar zumbi deve usar TROPA.foco() (quem recebe) e telaDeAlguem(x, y) (alguém está vendo?), não S.player e onScreen. A mensagem "P" do convidado leva "v" = [câmera, largura da tela]; com convidado em versão antiga vale uma tela em volta dele. ZDYN ganhou "bar" no fim da lista: campo novo ali vai sempre no fim (e cabe só mais um, a máscara tem 32 bits). O chefe continua nascendo perto do anfitrião. tools/qa/multi.js segue com os 2 erros de página ("reading 'items'") que já existem na main. Não testado em aparelhos de verdade.

### v29.91 — 2026-12-23 — botão de fechar o jogo no app de PC
- Quem: dono (thread "Criar launcher do jogo para PC")
- Status: NO AR (PR #117, 23/12), publicado com ok do dono
- O que mudou: no app de PC o jogo abre em tela cheia e não tinha como sair. Agora o menu tem SAIR DO JOGO (do lado de AJUSTES), a tela de ENTRAR COM GOOGLE também, e a pausa tem FECHAR JOGO (o SAIR de lá continua só saindo da partida). Fechar volta para o launcher, ou fecha o app se o jogador marcou isso nos AJUSTES do launcher. No navegador e no celular nada muda.
- Online: nada vai pela rede; fechar no meio da sala é o mesmo que fechar a janela.
- Arquivos principais: tools/patches/v29.89-sair-pc.js + tools/patches/v29.89-sair-pc/sair.js (window.QZ_SAIR); QA tools/qa/sair-pc.js <saida>; prints production/qa/evidence/sair-pc-v29.89/
- SQL: nenhum
- Versão: QZ_VERSION 29.91, CACHE qz-v29.91 (feita como v29.89 e renumerada: a 29.89 é da thread "Corrigir zumbis sumindo no online" e a 29.90 entrou antes; os arquivos guardam o número antigo)
- Pendências / cuidados: roda depois do v29.90-chefe-parede.js (`node tools/patches/v29.89-sair-pc.js index.html 29.91`). Detecta o app por window.qzDesktop ou "Electron/" no navegador; funciona com o app 1.0 e 1.1 sem instalador novo (usa window.close(), e o app devolve o launcher quando a janela do jogo fecha). Conferido no Electron de verdade (o launcher volta) e com tools/qa/multi.js (só os 2 erros de página "reading 'items'" que já existem na main).

### v29.90 — 2026-12-23 — chefes e Ralph não ficam mais presos na parede
- Quem: dono (thread "Corrigir chefes presos na parede")
- Status: NO AR (PR #116, 23/12), publicado com ok do dono
- O que mudou: **vale para todos os jogadores:** 1) OBSERVADOR e CAPITÃO CAVEIRA: com parede ou porta fechada entre o chefe e quem ele caça por meio segundo, ele some na fumaça e aparece do lado do jogador, no mesmo andar. Antes ele podia nascer ou reaparecer do outro lado da parede e ficar parado levando tiro. 2) O Capitão não atravessa mais porta fechada (antes atravessava de propósito): ele se teletransporta. 3) RALPH (os três) para na parede, não caça nem busca nada do outro lado e, se uma parede separar vocês, some e aparece perto do dono.
- Online: o anfitrião decide o teleporte e os outros veem o chefe no mesmo lugar, agora com a fumaça; o Ralph do parceiro também não desliza mais por dentro da parede.
- Arquivos principais: tools/patches/v29.90-chefe-parede.js; QA tools/qa/chefe-parede.js <saida> [--celular] [--mapas=0,1] (7 mapas, 60 situações por chefe e 80 do Ralph em cada um) e trecho novo em tools/qa/multi.js; prints production/qa/evidence/chefe-parede-v29.90/
- SQL: nenhum
- Versão: QZ_VERSION 29.90, CACHE qz-v29.90 (29.89 é da thread "Corrigir zumbis sumindo no online")
- Pendências / cuidados: roda depois do patch da v29.88. `lugarPerto(p, lado, dist, meia)` acha um ponto com chão e sem parede perto de alguém: usar para qualquer coisa que apareça ao lado do jogador. `chefeParede(z, p, dt)` conta o tempo em z.wallT; golpe já começado termina antes do teleporte. `thruDoors` continua no código, mas nenhum chefe usa. Zumbi comum não mudou. tools/qa/multi.js segue com os 2 erros de página ("reading 'items'") que já existem na main. Não testado em celular nem em dois aparelhos de verdade.

### v29.88 — 2026-12-23 — cursor do mouse vira mira
- Quem: dono (thread "Trocar cursor do mouse por mira")
- Status: NO AR (PR #115, 23/12), publicado com ok do dono
- O que mudou: no PC a seta e a mãozinha viraram uma mira em pixel. Menus: mira redonda, que fecha e fica amarela em cima do que dá para clicar. Partida: cruz clara, vermelha em cima do zumbi e amarela na cabeça; abre quando atira e mostra um X quando a bala acerta. Campos de texto, criador de mapas e os dois estúdios ficam com o cursor normal. Com controle a mira some da partida. No celular nada muda.
- Online: cada um vê a sua mira, nada vai pela rede; ela acende também no zumbi que o convidado recebe do anfitrião (checado em tools/qa/multi.js, direto e --relay).
- Arquivos principais: tools/patches/v29.88-mira.js + tools/patches/v29.88-mira/mira.js (window.MIRA); QA tools/qa/mira.js <saida>; prints production/qa/evidence/mira-v29.88/
- SQL: nenhum
- Versão: QZ_VERSION 29.88, CACHE qz-v29.88
- Pendências / cuidados: roda depois da v29.87. É o cursor do navegador com outro desenho, sem atraso; por isso não aparece em print. Tela nova continua escrevendo `cursor:pointer` no CSS: o módulo troca sozinho por var(--miP) ao carregar. Em `style.cursor` por JS usar "var(--miP,pointer)". Tela de desenho nova que precise do cursor normal: pôr a classe do body em SVA (mira.js). Cores e tamanhos no começo do mira.js; não passar de 32 px, senão o Chrome troca pelo cursor comum na beira da janela. tools/qa/multi.js segue com os 2 erros de página ("reading 'items'") que já existem na main. Conferido no Chromium; não testado em Firefox, Safari nem no app de PC.

### v29.87 — 2026-12-23 — convidado sempre entra no modo história do anfitrião
- Quem: dono (thread "Sugerir mecânicas e história da campanha")
- Status: NO AR (PR #114, merge a334f6f, 23/12), publicado com ok do dono
- O que mudou: **vale para todos os jogadores:** no online, às vezes o convidado entrava na Adega sem o modo história (sem falas, quadrinho e cena) e sem a dificuldade do anfitrião. Acontecia quando a atualização da sala avisava que a partida começou antes da mensagem "go". Agora ele usa a escolha que o anfitrião já tinha mostrado na sala. Conferido também com dois jogadores: quadrinho, as 8 falas do rádio do capítulo 1 e as legendas da cena do Butantan aparecem iguais nos dois.
- Arquivos principais: tools/patches/v29.87-historia-sala.js; QA tools/qa/historia-multi.js (agora grava e compara o que cada um vê no rádio e na cena, e testa a entrada pela sala antes do "go")
- SQL: nenhum
- Versão: QZ_VERSION 29.87, CACHE qz-v29.87
- Pendências / cuidados: roda depois do v29.86-mesa-solta.js. A v29.86 trocou dentro do HIST: a função sala(m, nome) virou comodo(m, nome) e HIST.lugares ficou exposto (em tools/patches/v29.86-mesa-solta.js, não no hist.js da pasta v29.78): quem trocar o módulo inteiro precisa manter isso. Falas que ainda estão na fila quando o capítulo acaba não tocam (vale para os dois).

### v29.86 — 2026-12-23 — mesa de upgrade solta da loja, uma por mapa em lugar sorteado
- Quem: dono (thread "Separar mesa de upgrade da loja")
- Status: NO AR (PR #113, 23/12), publicado com ok do dono
- O que mudou: **vale para todos os jogadores:** a MESA DE UPGRADE saiu do lado da loja. Agora existe uma só em cada mapa, sozinha no chão, num lugar sorteado a cada partida como a geladeira do fiado. Fica ali a partida inteira, funciona desde a 1ª onda e aparece marcada no Nokia e no mapa. A loja continua mudando de lugar, sem a mesa. Preço e cores não mudam, e a aba EVOLUIR da loja continua.
- Criador de mapas: peça nova "Mesa de upgrade" (uma por mapa). Se o autor puser, ela fica no lugar marcado; se não puser, o jogo sorteia.
- Online: os dois veem a mesa no mesmo lugar (sai da semente da sala e o anfitrião confirma) e ela acende nos dois quando um evolui a arma.
- Corrigido junto (v29.85): na campanha online da Adega a dificuldade escolhida pelo anfitrião se perdia quando a partida começava (duas funções `sala` no módulo HIST; a primeira virou `comodo`).
- Arquivos principais: tools/patches/v29.86-mesa-solta.js; QA tools/qa/mesa.js <saida> [--celular] (7 mapas x 150 sorteios) e trecho novo em tools/qa/multi.js; prints production/qa/evidence/mesa-solta-v29.86/
- SQL: nenhum
- Versão: QZ_VERSION 29.86, CACHE qz-v29.86
- Pendências / cuidados: roda depois do v29.78-historia-online.js (v29.85). O lugar é `m.mesa` = {x, y, room}, feito por sorteiaMesa(m) no fim do rollMatch; `m.mesaFixo` = marcado pelo autor (item `k:"mesa"`). Foge de portas, saídas, perks, armas, geladeira, rádio, antena, gerador e de peça alta na frente do personagem; na Adega sai na RUA, no BAR ou no QUINTAL (o MERCADINHO não tem chão livre à vista). HIST passou a expor `lugares`. A foto completa da rede leva `mg` (mesa e geladeira do anfitrião). tools/qa/multi.js segue com os 2 erros de página ("reading 'items'") que já existem na main; "chefe caça quem está mais perto" falhou em algumas rodadas durante o trabalho e passou nas últimas. Já existia na v29.85 e não foi mexido: se o convidado descobre pelo servidor que a partida começou antes de chegar a mensagem "go" do anfitrião (refresh da sala chama goMatch sem hm/hd), ele entra sem o modo história; aconteceu em 1 de 5 rodadas do tools/qa/historia-multi.js. Não testado em celular nem em dois aparelhos de verdade.

### desktop 1.1.0 — 2026-12-23 — launcher do app de PC: conta, novidades, pastas, atalhos e painel admin (sem versão de jogo)
- Quem: dono (thread "Criar launcher do jogo para PC")
- Status: NO AR (PR #66, 23/12), mesclado com ok do dono; instalador v1.1.0 no rascunho de release até o dono publicar
- O que mudou: o app de PC (desktop/) abre um LAUNCHER antes do jogo, com a cara do menu: novidades em cards, conta Google (login pelo navegador), versão do jogo e do launcher e o JOGAR. Se o jogo mudou, mostra a nota da versão e baixa tudo antes de liberar o JOGAR; se o launcher tem versão nova, avisa e oferece reiniciar. O launcher roda sempre em janela; JOGAR abre o jogo numa janela própria, em tela cheia (vem ligado, dá para desmarcar "Jogo em tela cheia"; F11 alterna), e o launcher volta em janela quando o jogo fecha. AJUSTES: conta (sair, trocar), pastas (jogo, dados, imagens, com MUDAR a das imagens), atalhos na Área de Trabalho e no Menu Iniciar, abrir com o computador, reparar (baixa o jogo de novo sem apagar conta e progresso), desinstalar, tela cheia e fechar tudo ao sair do jogo. PAINEL ADMIN (só para crm_admins): resumo do CRM (jogadores, ativos, partidas, pedidos, Z-Coin do mês), abrir o CRIADOR DE MAPAS e o ESTÚDIO direto, CRM, painel e registro de updates, editar as novidades. Quem só tem o criador de mapas (map_creators) vê só o botão CRIADOR DE MAPAS.
- Site: pasta nova `launcher/` (index.html, launcher.js, news.json, img/) servida em https://quebradaz.github.io/game/launcher/. Não muda nada no jogo; aberta num navegador comum, manda para o jogo.
- Arquivos principais: launcher/*; desktop/main.js, preload.js, settings.js (atalhos e pastas), login.js; testes `cd desktop && npm test`; prints production/qa/evidence/launcher-desktop-1.1/
- SQL: nenhum (usa studio_is_admin, map_can_create e crm_resumo que já existem; o servidor confere a permissão)
- Versão: jogo não muda (QZ_VERSION e CACHE da main); app desktop 1.0.0 → 1.1.0
- Pendências / cuidados: novidades = editar launcher/news.json e mesclar (não precisa de app novo). O launcher lê a versão do jogo no CACHE do sw.js e as mídias pelo texto "media/..." do index.html: manter esses formatos. Depois do merge o workflow `desktop` cria o rascunho v1.1.0 no GitHub Releases; **quem publica é o dono** (esta sessão não pode mexer em releases). Mudar a pasta de instalação no Windows = reinstalar. Mac fora (precisa de conta Apple). Não testado no Windows de verdade (só o build no Actions).

### v29.85 — 2026-12-23 — modo história no online, dificuldade na campanha, rádio novo e entrega das peças
- Quem: dono (thread "Sugerir mecânicas e história da campanha")
- Status: NO AR (PR #110, 23/12), publicado com ok do dono
- O que mudou: **vale para todos os jogadores:** 1) ONLINE: na SALA o anfitrião escolhe MODO: CAMPANHA ou INFINITO e a DIFICULDADE; o convidado vê a escolha. Na campanha online os dois jogam o capítulo inteiro (qualquer um pega as peças, liga o gerador, persegue o técnico e segura AÇÃO no rádio); quadrinho e cena do Instituto Butantan nos dois; gerador caiu = acaba para todos; capítulo vencido conta para todos. 2) DIFICULDADE também na campanha (FÁCIL, NORMAL, DIFÍCIL, PESADELO), sozinho e online. 3) As falas aparecem num WALKIE-TALKIE (sprite do dono) com o canal, sinal, chiado sintonizando antes da fala, voz picotada e "câmbio" no fim; cor por personagem. No celular fica no meio de baixo, sem cobrir o ANDAR. 4) Peças vão até o RÁDIO: pegar a ANTENA não começa a onda, tem que levar até o rádio; depois da rodada do gerador a BATERIA aparece no gerador e também tem que ir até o rádio. A pausa fica parada até entregar. 5) A placa que o técnico derruba usa a arte do dono (placa de vídeo). 6) CRIADOR DE MAPAS: aba HISTÓRIA com RÁDIO, ANTENA e GERADOR; num mapa da campanha, onde elas estiverem é onde o capítulo põe as coisas (na partida elas não aparecem, o capítulo desenha as dele).
- Arquivos principais: tools/patches/v29.78-historia-online.js + tools/patches/v29.78-historia-online/{hist.js,online.css,radinho.png,placa.png} (troca o módulo HIST da v29.72; módulo novo RADIO = sons do rádio); QA tools/qa/historia.js <saida> [--celular] (27 checagens) e tools/qa/historia-multi.js <saida> [--relay] (33 checagens com dois jogadores); tools/qa/multi.js, multi-efeitos.js e coop-online.js pulam o quadrinho; prints production/qa/evidence/historia-online-v29.78/
- SQL: nenhum (o da v29.77 já vale para o online)
- Versão: QZ_VERSION 29.85, CACHE qz-v29.85 (feita como v29.78 e renumerada: 29.78 a 29.81 e 29.83 entraram antes e 29.84 é o PR #112, térmica e molotov; os arquivos guardam o número antigo)
- Pendências / cuidados: roda depois do v29.72-historia.js (`node tools/patches/v29.78-historia-online.js index.html 29.85`). Mensagem nova na rede "hi": m = modo na sala, q = página do quadrinho, s = estado do capítulo (anfitrião, ~8/s quando muda e a cada 2 s), f/d = falas, t = aviso, c = cena, u = convidado usou gerador ("g") ou segura no rádio ("r"). O "go" leva hm (modo) e hd (dificuldade). Fases novas: entregaA, bateria, entregaB. Peças do criador `hist-radio`, `hist-antena`, `hist-gerador` (marca: 1): MAPA.compila tira elas do cenário pintado na partida, HIST lê de m.criador. A Adega ainda não tem as peças: o dono põe no criador (copiar a Adega da campanha), exporta e o .json entra no lugar de tools/patches/v29.65-adega/adega.json; sem elas vale o lugar de antes. Sala com aparelho na versão antiga: quem estiver na antiga joga o modo de sempre. Mapa do criador no online segue sem história. tools/qa/multi.js segue com os 2 erros de página ("reading 'items'") que já existem na main. Música da Adega conferida: toca na versão no ar; o dono disse que sumiu, falta saber em que tela. Não testado em dois aparelhos de verdade, só em duas janelas do Chromium com WebRTC.

### v29.84 — 2026-12-23 — TÉRMICA explode e espalha fogo; MOLOTOV quebra no zumbi e na parede
- Quem: dono (thread "Adicionar granadas novas e skins")
- Status: NO AR (PR #112, 23/12), publicado com ok do dono
- O que mudou: **vale para todos os jogadores:** 1) TÉRMICA: gruda no zumbi, na parede ou no chão, solta faísca branca por 0,6 s, explode (300 de dano) e joga 8 brasas que espalham fogo pelo chão por 7 s. Zumbi que encosta no fogo dela continua queimando uns 4 s depois de sair (180 por segundo). Antes só grudava e queimava num ponto. Preço igual (R$ 1.500). 2) MOLOTOV: quebra também no zumbi e na parede (antes atravessava o zumbi e quicava na parede). 3) Fogo no chão não passa mais para o outro lado de parede ou porta fechada (vale também para galão e tambor). ABACAXI, QUICANTE e CACHO foram conferidos e não mudaram.
- Online: o parceiro vê a térmica grudar, explodir, as mesmas poças no mesmo lugar e o zumbi em chamas; o dano conta uma vez só.
- Arquivos principais: tools/patches/v29.84-termica.js; QA tools/qa/granadas.js [--so=pc|celular] (parede e andar de cima novos) e tools/qa/granadas-multi.js [--relay]; prints production/qa/evidence/granadas-v29.84/
- SQL: nenhum
- Versão: QZ_VERSION 29.84, CACHE qz-v29.84 (29.82 é o PR #110; se a ordem mudar, renumerar com o 2º argumento do patch)
- Pendências / cuidados: roda depois do v29.83-sampa-em-breve.js. Os números ficam em NADES.termica (pavio, poca, brasas, arde, gruda). A mensagem "gr" não mudou de formato: em "x" da térmica a lista leva as brasas, e "a" agora quer dizer "grudou, vai explodir". Poça de fogo com `tm: 1` é da térmica: põe fogo no zumbi (GRAN.pega, z.tmFogo) em vez de dar o dano do molotov, e várias poças juntas não somam. Parceiro com versão antiga não vê as brasas. tools/qa/multi.js segue com os 2 erros de página ("reading 'items'") que já existem na main. Não testado em celular nem em dois aparelhos de verdade.

### v29.83 — 2026-12-23 — cartão da campanha 2, SAMPA APAGÃO, na tela de campanhas
- Quem: dono (thread "Criar PDF da história da campanha")
- Status: NO AR (PR #111, 23/12), publicado com ok do dono
- O que mudou: na tela CAMPANHAS, o cartão "EM BREVE / nova campanha" virou CAMPANHA 2: SAMPA APAGÃO, com cartaz em pixel do centro de São Paulo apagado, "São Paulo, 16 episódios" e a frase "O Rio nos ensinou a sobreviver." Só anuncia: tocar nele não abre nada e nenhum mapa novo entrou.
- História: a campanha 2 segue a bíblia narrativa do dono (16 episódios), na aba "Campanha 2: SAMPA APAGÃO" de https://claude.ai/artifact/FQw2Bd1bKv7KxFknNtArd2. O cartão não conta o final.
- Online: nada muda nem vai pela rede (é tela de menu; a sala continua só com HELL DE JANEIRO).
- Arquivos principais: tools/patches/v29.83-sampa-em-breve.js + tools/patches/v29.83-sampa-em-breve/arte.py (desenha media/campanha/sampa.png); QA tools/qa/sampa-em-breve.js; prints production/qa/evidence/sampa-em-breve-v29.83/
- SQL: nenhum
- Versão: QZ_VERSION 29.83, CACHE qz-v29.83 (29.82 é o PR #110, história no online)
- Pendências / cuidados: roda depois do v29.81-som-armas.js. Os textos ficam em NEXT_CAMPAIGN, ao lado de CAMPAIGNS; quando a campanha 2 abrir, ela vira uma entrada de CAMPAIGNS. A fonte Yoster não tem Ã: o til do nome é desenhado em CSS (.cpTil). Não testado em celular de verdade.

### v29.81 — 2026-12-23 — som de arma novo, sem chiado
- Quem: dono (thread "Aprimorar efeitos visuais do jogo")
- Status: NO AR (PR #109, 23/12), publicado com ok do dono ("crie só o necessário e já dá upload agora")
- O que mudou: **vale para todos os jogadores:** tiro de todas as armas, pente saindo e entrando, ferrolho e bomba da escopeta são gravações no lugar do som feito por código, que chiava. Armas parecidas dividem o mesmo som (15 famílias, 1 a 3 versões de cada, para não repetir igual). Cartucho, gatilho seco, cápsula, RPG, GAMBIARRA, VAI FALAR COM DEUS, explosão, portões e músicas não mudam.
- Online: o tiro do parceiro usa o mesmo som novo (nada novo vai pela rede).
- Arquivos principais: tools/patches/v29.81-som-armas.js (só sobe a versão); media/sfx/{tiro_,arma_}*.mp3 (577 KB) + index.json, por tools/som/armas.py <pasta dos .flac>; textos em tools/som/armas.json; gerados com tools/som/comfy_gerar.py --lista armas.json (Stable Audio 3 no ComfyUI do dono)
- SQL: nenhum
- Versão: QZ_VERSION 29.81, CACHE qz-v29.81 (a 29.80 é da permissão do criador de mapas, outra thread)
- Pendências / cuidados: gerar sempre com `--db -12` (padrão agora): sem isso o FLAC corta o topo da onda. Volume de cada família em FORCA e de cada peça em PICO_PECA, no armas.py; arma sem gravação própria sai de uma parecida, em PARECIDA. A pancada de lata e de madeira na porta foi gerada e ficou de fora (estalo e zumbido). Conferido por medida (pico, corte, chiado na cauda), não de ouvido. Brutos fora do repo: project files som-armas-v29.81/bruto-armas.zip.

### v29.80 — 2026-12-23 — permissão separada só para o CRIADOR DE MAPAS
- Quem: dono (thread "Liberar só criador de mapas para OGJAMENY")
- Status: NO AR (PR #108, 23/12), publicado com ok do dono
- O que mudou: o dono pode liberar o CRIADOR DE MAPAS para uma conta sem fazer dela admin. Quem recebe vê o botão no menu, o endereço com `?mapas` e MEUS MAPAS na sala online. ESTÚDIO, ESTÚDIO DE ARMAS, loja do dia e CRM continuam só para admin. Admin continua com tudo; para os outros jogadores nada muda.
- Online: quem tem a permissão é anfitrião com um mapa dele e o convidado recebe o mapa como antes, sem precisar de permissão.
- Arquivos principais: tools/patches/v29.80-criador-acesso.js; QA tools/qa/mapas.js [--celular] (jogador, criador e admin) e tools/qa/multi.js --criador (o anfitrião do teste agora não é admin); SQL testado em tests/integration/criador-mapas/run.sh; prints production/qa/evidence/criador-acesso-v29.80/
- SQL: supabase/migrations/v29_80_criador_mapas.sql (tabela map_creators e função map_can_create) — APLICADO em 2026-12-23 com ok do dono (conferido: a conta liberada abre só o criador, admins continuam com tudo, RLS ligada, anon sem acesso)
- Versão: QZ_VERSION 29.80, CACHE qz-v29.80
- Pendências / cuidados: roda depois da v29.79. Dar e tirar acesso é por SQL, os comandos estão no começo da migração; o nome de quem recebe não entra no repositório. Quem perde o acesso deixa de ver o criador na próxima vez que abrir o jogo. Mapa do criador segue só no aparelho e não dá moeda, XP nem recorde. tools/qa/multi.js segue com os 2 erros de página ("reading 'items'") que já existem na main. Não testado em celular de verdade.

### v29.79 — 2026-12-23 — criador de mapas: sem música, cor em toda peça, grafites refeitos e 86 peças novas
- Quem: dono (thread "Criar editor de mapas do zero")
- Status: NO AR (PR #106, 22/12 22h35 de Brasília), publicado com ok do dono
- O que mudou: no CRIADOR DE MAPAS (só admin): 1) a tela do criador e o TESTAR não tocam música (sons e ambiente continuam; campanha e sala online tocam normal). 2) COR: toda peça parada troca de cor numa paleta de 20 cores, com cor livre, ORIGINAL e SORTEAR CORES, e a maioria tem também "Cor do detalhe". Consertado o que bugava: cadeira e sofá do lounge só aceitavam algumas cores, luzinhas e mural ignoravam a cor, e a escrita sumia em placa clara ou escura (agora muda de tom sozinha). 3) GRAFITES (aba nova): 5 estilos de letra com texto próprio, 17 figuras e 5 murais; "Grafite" e "É nóis" antigos foram redesenhados com o mesmo id. 4) 59 peças em 5 abas: SERVIÇO DE RUA, MÚSICA E FESTA, ESCOLA, SAÚDE E FÉ, SOBREVIVÊNCIA, ÁRVORES E NATUREZA. 5) Aba MILITAR com 27 peças (blindados da PM, camburão, tanque, blindado com canhão, caminhão, jipe, barracas, rede de camuflagem, torre com holofote e outras) e três cômodos prontos: Acampamento militar, Barreira da PM e Pátio dos blindados, que juntos já têm as 3 lojas e os 9 perks. O sofá do lounge agora também estica.
- Mapa solto do criador não ganha mais grafite sorteado na partida (a tela do criador não mostrava): só tem o que o autor pôs.
- **Vale para todos os jogadores:** só na ADEGA DO MARCÃO (feita no criador), o grafite sorteado das paredes e dos muros passa a ser dos novos. As outras 6 fases não mudam.
- Arquivos principais: tools/patches/v29.74-cores.js + tools/patches/v29.74-cores/ (tinta.js = TINTA, grafite.js = GRA, pecas.js, militar.js, mudancas.diff); tools/grafite/figuras.js e gerar.js -> media/grafite/ e tools/grafite/atlas.json; QA tools/qa/mapas-extra.js --so=musica,cores,grafites,pecas74,militar [--celular] e checagem nova em tools/qa/multi.js --criador; prints production/qa/evidence/mapas-v29.74/
- SQL: nenhum
- Versão: QZ_VERSION 29.79, CACHE qz-v29.79 (feita como v29.74 e renumerada porque a v29.77 e a v29.78 entraram antes; os arquivos guardam o número 29.74)
- Pendências / cuidados: roda depois do patch da v29.78 (v29.67-efeitos.js). Campos novos da peça: `c1` (cor principal, só em peça sem `cor`) e `c2` (detalhe, só em peça sem `cor2`), validados em MAPA.limpa, vão na rede com o mapa. `D.tc` = arte de uma cor só, pintada por troca; `D.letraFixa` = a escrita é pintada junto. MAPA.mediaPronta() entra na chave das figuras guardadas. Peça nova não precisa de nada para trocar de cor. Peças de MOVIMENTO e luzes de LED/neon ficam como estavam. Letras das fontes livres (OFL) Modak, Sigmar One, Sedgwick Ave Display, New Rocker e Knewave, já convertidas em imagem. tools/qa/adega.js passa inteiro. tools/qa/mapas-extra.js segue com 6 falhas que já existem na main (partes chave e fogo) e tools/qa/multi.js com os 2 erros de página ("reading 'items'"). Não testado em celular nem em dois aparelhos de verdade.

### v29.78 — 2026-12-23 — efeitos em sprite, portas no chute e sons novos
- Quem: dono (thread "Aprimorar efeitos visuais do jogo")
- Status: NO AR (PR #100, 22/12 22h de Brasília), publicado com ok do dono
- O que mudou: **vale para todos os jogadores:** 1) explosão, fogo, clarão do tiro, sangue, crítico, chute, corte, arranhão, poeira, bebida, seringa, arma evoluída, geladeira, bônus, KABUM, missão cumprida, parceiro levantado, zumbi queimando ou envenenado e chefe derrotado (com fogos) têm animação em pixel. 2) A porta comprada abre de 4 jeitos: na mão (calmaria), no chute (zumbi a menos de 300 px), no ombro (chegou correndo) e erguendo (porta de aço), cada um com poeira e lascas. 3) Sons novos de bebida, seringa, upgrade, geladeira, fogo, veneno, interruptores, loja, vestir roupa, missão e chefe. O portão de ferro que corre e a porta de aço que sobe ficam com o som de antes, a pedido do dono. Dano, preço, física, som das armas, som de explosão e músicas não mudam.
- Online: o parceiro vê acerto, golpe, chute, bebida, seringa, upgrade, poeira, zumbi em chamas e o jeito que a porta foi aberta.
- Arte: Super Pixel Effects Gigapack (Free Version), Will Tice / unTied Games, com crédito em AJUSTES > CRÉDITOS, que a licença exige. **O pacote original não pode entrar neste repositório público**, só o atlas do jogo; e a arte não pode treinar IA. Sons: 400 Sounds Pack, Chequered Ink (domínio público, CC0; crédito por cortesia).
- Arquivos principais: tools/patches/v29.67-efeitos.js + tools/patches/v29.67-efeitos/{fxp.js,atlas.json} (window.FXP); media/fx/efeitos.webp (136 KB, 46 animações) por tools/efeitos/gerar.py <pasta PNG do pacote>; media/sfx/k_*.mp3 por tools/som/pacote400.py <pasta do pacote>;  QA tools/qa/efeitos.js, tools/qa/multi-efeitos.js; prints production/qa/evidence/efeitos-v29.78/
- SQL: nenhum
- Versão: QZ_VERSION 29.78, CACHE qz-v29.78 (feita como v29.67; renumerada porque v29.69 a v29.73 e depois v29.74 e v29.77 entraram antes. Os arquivos guardam o número antigo)
- Pendências / cuidados: roda depois do v29.72-historia.js. Mensagem nova na rede "fx" (h = acerto, k = chute, s = corte, d = poeira, e = zumbi em chamas/veneno, p = bebida, u = upgrade, r = levantou, o = porta e o jeito, c = seringa), até 10 pacotes por segundo. Efeito novo: `FXP.toca(nome, x, y, {dir, s, esp, col, fps, em, atraso, chao})`. Quem chama explode(), boom(), S.fires ou muzzleFlash() já ganha o desenho novo. `SFX.banco(k, L)` põe gravações no lugar de um som feito por código; se o atlas ou o som não carregar, vale o antigo. **Próxima versão (mesma thread):** gravações de tiro, recarga, cápsula e pancada na porta (Stable Audio 3 no ComfyUI do dono), porque ele achou que algumas armas chiam. O jogo já lê media/sfx/{tiro_,arma_,porta_}*.mp3 se estiverem no index.json; falta tratar com tools/som/armas.py e o dono ouvir. Com a violência desligada não sai sangue. tools/qa/multi.js segue com os 2 erros de página ("reading 'items'"); "botão LEVANTAR escondido longe" falha às vezes, também na main. Não testado em celular nem em dois aparelhos de verdade.

### v29.77 — 2026-12-23 — MODO HISTÓRIA: campanha com o rádio do Marcos e modo infinito sem limite
- Quem: dono (thread "Sugerir mecânicas e história da campanha")
- Status: NO AR (PR #107, 23/12), publicado com ok do dono (só para um jogador; o online veio na v29.85)
- O que mudou: **vale para todos os jogadores:** o painel de cada mapa tem MODO: CAMPANHA ou INFINITO. **Campanha** = capítulo com três fases do rádio (estrutura do dono): depois do 1º chefe (onda 7) a pausa não tem relógio e uma seta leva até a ANTENA; pegar começa a onda 8. O 2º chefe (onda 14) solta a CHAVE do gerador; ligar o gerador abre uma RODADA EXTRA em que os zumbis atacam o gerador (barra de vida em cima dele); se ele cair, o capítulo acaba e recomeça. Aguentou: bateria carregada. Na onda 15 o TÉCNICO apagado foge com a PLACA DE MEMÓRIA; pegar a placa e segurar AÇÃO no RÁDIO vence o capítulo e libera o próximo mapa. Capítulo 1 (Adega) tem quadrinho de abertura de 3 quadros, falas de Marcos e Duda num rádio no canto da tela e, ao instalar a placa, a cena da transmissão do Instituto Butantan (o Dr. Otávio conta da cura e da amostra caída nos Arcos da Lapa, algo explode, ele foge e o sinal cai). Os outros 6 capítulos usam a mesma estrutura com falas genéricas até ganharem roteiro. **Infinito** = o jogo de sempre, sem as fases da história e sem o limite da onda 20 (chefe a cada 7 ondas, vida dos zumbis sobe 4% por onda depois da 20), com dificuldade FÁCIL, NORMAL, DIFÍCIL ou PESADELO; só abre nos mapas vencidos na campanha (quem já tinha vencido um mapa antes continua com ele aberto). Chegar na onda 14 não libera mais o mapa seguinte: só vencer o capítulo.
- Arquivos principais: tools/patches/v29.72-historia.js + tools/patches/v29.72-historia/{hist.js,hist.css} (HIST, HQ, CENA); QA tools/qa/historia.js <saida> [--celular]; prints production/qa/evidence/historia-v29.72/; lore em https://claude.ai/artifact/FQw2Bd1bKv7KxFknNtArd2
- SQL: supabase/migrations/v29_72_infinito.sql (submit_run aceita onda até 200 e chefes até onda/7+1) — APLICADO em 2026-12-23 com ok do dono (conferido: onda até 200, chefes até onda/7+1, anon sem acesso)
- Versão: QZ_VERSION 29.77, CACHE qz-v29.77 (feita como v29.72 e renumerada: 29.73 e 29.74 entraram antes e 29.75 e 29.76 são dos PRs #100 e #106; os arquivos guardam o número antigo)
- Pendências / cuidados: roda em cima da main v29.74 (`node tools/patches/v29.72-historia.js index.html 29.77`). Só vale fora do online: na sala online a partida segue como antes (limite 20, sem fases). Capítulo vencido manda `won: false` ao servidor (ele só aceita vitória na onda 20); o capítulo fica em SAVE.d.hist.cap e em SAVE.d.won. Lugar do rádio, antena e gerador: na Adega, fixo por cômodo (BAR, laje do QUINTAL, QUINTAL); nos outros mapas é calculado (1º cômodo, plataforma mais alta, 3º cômodo) e é provisório até o dono marcar no criador. Peças, rádio, gerador e a cena são desenho provisório em código, até chegarem os assets do dono (placas de memória e itens tecnológicos). Gerador e rádio são `DIRETO` no INSP (um aperto, sem popup). Não testado em celular de verdade nem com controle.

### v29.74 — 2026-12-23 — ESTÚDIO DE ARMAS com animação, ghost e camadas mais completas
- Quem: dono (thread "Criar estúdio de armas e skins")
- Status: NO AR (PR #105, 22/12 22h de Brasília), publicado com ok do dono
- O que mudou: no ESTÚDIO DE ARMAS (só admin, como antes): linha do tempo com até 12 quadros (copiar, vazio, mover, apagar, duração de cada um, velocidade, TOCAR); GHOST dos quadros vizinhos (vermelho = antes, azul = depois, atrás ou na frente) e da arma original; 5 animações prontas (brilho que passa, arco-íris, pulsar, faíscas, energia correndo), no desenho todo ou só na seleção; abrir e baixar folha de quadros em PNG; elipse e pontilhado; camada com TRANCAR, FORÇA e IGUAL EM TODOS os quadros. A animação toca sempre, vai e volta, só quando atira (ou golpeia) ou acompanha a recarga.
- **Vale para todos os jogadores:** skin e arma nova publicadas com animação aparecem se mexendo na mão, no chão, na loja, no ARMÁRIO e na tela do parceiro online. Nada muda nas armas e skins que já existem.
- Arquivos principais: tools/patches/v29.74-arma-animada.js + tools/patches/v29.74-arma-animada/ (nucleo.js, tela.js, estudio.css no lugar dos da v29.68; extras.json continua lá); QA tools/qa/arma-animada.js <saida> [--celular] e tools/qa/multi.js --so-armas; SQL testado em tests/integration/estudio-armas/run.sh; prints production/qa/evidence/arma-animada-v29.74/
- SQL: supabase/migrations/v29_74_arma_animada.sql — APLICADO em 2026-12-22 (22h de Brasília) com ok do dono, conferido no banco. Só ensina arm_arte_ok e arm_arte_so sobre o campo anim.
- Versão: QZ_VERSION 29.74, CACHE qz-v29.74 (feita como v29.73 e renumerada porque a das armas novas entrou antes; a 29.72 é o PR #100, efeitos)
- Pendências / cuidados: roda depois do v29.68-estudio-armas.js e do v29.73-armas-novas.js (o núcleo novo inclui a linha do semi que ela pôs). Arma animada é um canvas que troca de conteúdo no lugar (canvas.__an, ARM.vivo): quem desenha GUNS[id].img todo quadro já anima; quem copia a imagem uma vez para a tela deve chamar ARM.espelha(copia, imagem). Animação de tiro e recarga sai de drawPlayer, por quem segura; nada novo vai pela rede. A sombra da segunda pistola (akimbo) e a arma pintada na parede ficam no 1º quadro. Limites (12 quadros, 50 a 1000 ms) ficam em LIM (nucleo.js) e no SQL: mudar nos dois. tools/qa/multi.js segue com os 2 erros de página ("reading 'items'") que já existem na main. Não testado em celular nem em dois aparelhos de verdade.

### v29.73 — 2026-12-23 — 9 armas novas, GLOCK redesenhada e fuzis com a cor da AK-74
- Quem: dono (thread "Corrigir VAI FALAR COM DEUS na loja")
- Status: NO AR (PR #104, merge 2dac9e0, 23/12), publicado com ok do dono
- O que mudou: 5 fuzis novos (FAL, G3, IA2, GALIL, AK CURTA) e 4 rifles de precisão (RIFLE DE CAÇA, MOSQUETÃO, PAPO AMARELO, DRAGUNOV), desenhados no traço da folha. Estão na loja da partida e no ARMÁRIO com 6 skins e kit cada, XP e acessórios; 7 delas também saem na geladeira. GLOCK-18 refeita sem o contorno preto. M4A1, G36, AUG e SCAR-H no PADRÃO agora têm a madeira vermelha da AK-74 (as outras skins deles não mudam um pixel).
- Online: as armas novas aparecem iguais no parceiro e o dano do convidado chega no anfitrião (tools/qa/multi.js).
- Arquivos principais: tools/patches/v29.73-armas-novas.js, tools/armas/desenhos.py (desenho das 10 armas) -> extra/ -> gerar.py, tools/armas/armas.json, media/armas/; QA tools/qa/armas-novas.js e trecho novo em tools/qa/multi.js; prints production/qa/evidence/armas-novas-v29.73/
- SQL: supabase/migrations/v29_73_armas_novas.sql (só preços: 63 skins e os kits CAMUFLADO DA MATA e CROMADO) — APLICADO em 2026-12-23 com ok do dono (63 preços e os 2 kits conferidos no banco)
- Versão: QZ_VERSION 29.73, CACHE qz-v29.73 (29.72 fica para os efeitos do PR #100; se a ordem mudar, renumerar)
- Pendências / cuidados: roda depois do v29.68-estudio-armas.js. gerar.py não reescreve mais a migração v29_43 (só escreve SQL com --sql e, com --desde, só as armas da versão). A régua de luz das skins ("faixa" no armas.json) ficou travada: arma nova não muda a cor das skins à venda. Quem tem o kit de fuzis ou o de precisão vê o kit incompleto, porque entraram armas novas nele. `semi: 1` na WEAP = precisão que não puxa ferrolho a cada tiro. Armas novas ainda não entram na parede pelo criador de mapas (falta GUNSPR, igual às da v29.43). Quem estiver online com versão antiga não vê a arma nova do parceiro. Na main já falham: os 2 erros "reading 'items'" do tools/qa/multi.js e "mesa evolui em degraus" do tools/qa/hub-armas.js (desde o inspecionar da v29.59). Não testado em celular nem em dois aparelhos de verdade.

### v29.71 — 2026-12-22 — ESTÚDIO DE ARMAS novo: skin de desenho livre e ARMA NOVA feita no jogo
- Quem: dono (thread "Criar estúdio de armas e skins")
- Status: NO AR (PR #103, merge 1d50905, 22/12), publicado com ok do dono
- O que mudou: o ESTÚDIO DE ARMAS (só admin; botão no ARMÁRIO e aba ARMAS do ESTÚDIO) foi refeito no nível do estúdio de roupa: cor livre, camadas, zoom, seleção, linha, luz e sombra, contorno, desfazer, 31 paletas do jogo e 3 tiradas dos sprites do dono. Começa do zero, de qualquer arma do jogo ou de um dos 9 sprites extras do dono; dá para montar com coronha, corpo e cano de armas diferentes e importar PNG. O mesmo desenho sai como SKIN DE ARMA ou como ARMA NOVA (de fogo ou corpo a corpo), com nome, números, preço, loja e geladeira. TESTAR NO JOGO abre uma partida que não vale moeda. Exporta arquivo (.json com camadas) e PNG.
- **Vale para todos os jogadores:** arma nova publicada aparece na loja da partida, na geladeira (se marcada), na mesa de upgrade, no ARMÁRIO e no online, sem publicar versão nova do jogo. Corrigido: skin feita no estúdio não aparecia para o parceiro no online.
- Arquivos principais: tools/patches/v29.68-estudio-armas.js + tools/patches/v29.68-estudio-armas/ (nucleo.js = ARM.NOVA, tela.js = AEST, estudio.css, extras.json); QA tools/qa/estudio-armas.js <saida> [--celular] e tools/qa/multi.js --so-armas; SQL testado em tests/integration/estudio-armas/run.sh; prints production/qa/evidence/estudio-armas-v29.68/
- SQL: supabase/migrations/v29_68_arma_nova.sql (tabela arm_weapons e arm_studio_save aceitando desenho) — APLICADO em 2026-12-22 com ok do dono; conferido: RLS ligado, anon só lê o catálogo
- Versão: QZ_VERSION 29.71, CACHE qz-v29.71 (feita como v29.68 e renumerada porque a 29.69 e a 29.70 entraram antes; os arquivos guardam o número antigo)
- Pendências / cuidados: roda depois do v29.66-granadas.js, com o número como 2º argumento (`node tools/patches/v29.68-estudio-armas.js index.html 29.71`). Troca o módulo da v29.43 inteiro (nucleo.js no lugar de estudio-armas.js). Arma do estúdio tem id `n...` e `estudio:1` em WEAP/MELEE; som, clarão e pose vêm de `modelo`: código que compara id de arma deve usar `W.modelo || id`. Quem recebe pela rede um id que não conhece chama ARM.falta(id), que busca o catálogo (no máximo a cada 10 s). Arma publicada não é apagada, só sai de venda. Limites dos números ficam em CAMPOS (nucleo.js) e no SQL: mudar nos dois. Arma nova ainda não pode ser posta na parede pelo criador de mapas e não tem animação de quadros. tools/qa/multi.js segue com os 2 erros de página ("reading 'items'"), que já existem na main. Não testado em celular nem em dois aparelhos de verdade.

### v29.70 — 2026-12-22 — cinco granadas novas com a arte do dono e skins no ARMÁRIO
- Quem: dono (thread "Adicionar granadas novas e skins")
- Status: NO AR (PR #101, 22/12), publicado com ok do dono
- O que mudou: **vale para todos os jogadores:** a GRANADA e o MOLOTOV antigos saíram e entraram cinco, com a arte que o dono mandou. ABACAXI (R$ 600, mesmos números da antiga), MOLOTOV (R$ 500, igual ao antigo), QUICANTE (R$ 800, pula e explode ao tocar no zumbi), TÉRMICA (R$ 1.500, gruda no zumbi ou no chão e queima 7 s) e CACHO (R$ 1.800, explode e solta 6 bombinhas). O HUD só mostra as que o jogador tem.
- ARMÁRIO: aba GRANADAS, cada uma com 5 skins e mais o kit SÃO JOÃO (30 skins). 300, 600 ou 1.200 moedas; kit 1.000. Lendária deixa rastro colorido.
- Controles: G, botão JOGAR ou L1 joga; H, tocar na fileira de granadas ou segurar L1 troca de tipo. **O L1 agora joga ao soltar**, não ao apertar.
- Online: o parceiro vê a granada certa, com a skin de quem jogou, voando e estourando no mesmo lugar; o dano conta uma vez só.
- Arquivos principais: tools/patches/v29.66-granadas.js + tools/patches/v29.66-granadas/ (GRAN); tools/granadas/ (folha do dono, granadas.json e gerar.py, que faz o atlas e o SQL); QA tools/qa/granadas.js <saida> [index.html] [--so=pc|celular], tools/qa/granadas-multi.js [--relay], tests/integration/granadas/run.sh; prints production/qa/evidence/granadas-v29.66/
- SQL: supabase/migrations/v29_66_granadas.sql — APLICADO em 2026-12-22 com ok do dono (30 preços e o kit conferidos no banco)
- Versão: QZ_VERSION 29.70, CACHE qz-v29.70 (feita como v29.66; renumerada porque a v29.69 entrou antes. Os arquivos guardam o número antigo)
- Pendências / cuidados: roda depois do v29.69-deus-loja.js, com o número como 2º argumento: `node tools/patches/v29.66-granadas.js index.html 29.70`. Tipos em `NADES`; granada entra em ARM.meta.classes, GUNS e ARM.cut como se fosse arma, então quem percorre essas listas pode precisar pular os ids de NADES. Mensagem nova na rede "gr" (t = jogou, a = térmica acendeu, x = estourou). `S.fires[].fx` = fogo só de desenho, não machuca. Parceiro com versão antiga não vê as granadas. A mesa de upgrade no tools/qa/hub-armas.js falhava na main desde a v29.59 (o 1º aperto só inspeciona): teste corrigido. tools/qa/multi.js segue com os 2 erros de página ("reading 'items'") que já existem na main. Não testado em celular, controle nem em dois aparelhos de verdade.

### v29.69 — 2026-12-22 — VAI FALAR COM DEUS igual às outras armas (loja e desenho)
- Quem: dono (thread "Corrigir VAI FALAR COM DEUS na loja")
- Status: NO AR (PR #102, 22/12), publicado com ok do dono
- O que mudou: na LOJA DA QUEBRADA a arma fica apagada e com o preço vermelho enquanto falta dinheiro, como as outras (antes ficava acesa sempre). Desenho refeito no traço da folha de armas: mesmas cores, sem contorno preto, mesmo comprimento das outras pesadas. Vale na loja, na mão, no HUD e no parceiro online. O cano continua girando e avermelhando.
- Só visual: preço, dano, giro, calor, munição e sons da v29.48 (do amigo) não mudam.
- Arquivos principais: tools/patches/v29.69-deus-loja.js + tools/patches/v29.69-deus-loja/sprite.js; QA tools/qa/deus-loja.js e checagem nova em tools/qa/multi.js; prints production/qa/evidence/deus-loja-v29.69/
- SQL: nenhum
- Versão: QZ_VERSION 29.69, CACHE qz-v29.69 (29.66 granadas, 29.67 efeitos e 29.68 estúdio de armas são de outras threads do dono; se a ordem de publicação mudar, renumerar)
- Pendências / cuidados: troca o bloco do sprite dentro do módulo DEUS (roda em qualquer ordem com 29.66 a 29.68, depois do v29.48). shopState pode devolver `semGrana: 1` junto com `dis` para o cartão apagar mesmo com o botão travado. O giro e o calor do cano do parceiro não vão pela rede (já era assim). tools/qa/multi.js segue com os 2 erros de página ("reading 'items'") que já existem na main. Não testado em celular nem em dois aparelhos de verdade.

### v29.65 — 2026-12-22 — ADEGA DO MARCÃO nova: a primeira fase agora é o mapa que o dono fez no criador
- Quem: dono (thread "Trocar Adega do Marcão na campanha")
- Status: NO AR (PR #99, 22/12), publicado com ok do dono
- O que mudou: **vale para todos os jogadores:** a primeira fase da campanha foi trocada pela Adega que o dono montou no CRIADOR DE MAPAS: RUA (começo), BAR com 2º andar, QUINTAL do baile com laje, e MERCADINHO. 9 perks, 3 lugares de loja, doze na RUA (R$ 500, posta com ok do dono porque o começo não tinha arma), Five-Seven e SPAS-12 na parede, portas a R$ 500, 750 e 1000. Vale como fase normal (moeda, XP, missão, recorde, desafio do dia, online e bots). Recorde e fase vencida da Adega antiga continuam valendo.
- Online: galão empurrado pela explosão do convidado agora anda nos dois aparelhos (antes só no dele).
- Arquivos principais: tools/patches/v29.65-adega.js + tools/patches/v29.65-adega/adega.json (o arquivo do dono; só nome, frase da fase e a doze da RUA foram postos); QA tools/qa/adega.js <saida> [--celular], checagens novas em tools/qa/multi.js; prints production/qa/evidence/adega-v29.65/
- SQL: nenhum
- Versão: QZ_VERSION 29.65, CACHE qz-v29.65
- Pendências / cuidados: roda depois do v29.64-buraco.js. `MAPA.campanha(id, json)` põe um mapa do criador no lugar de uma fase, com o MESMO id; para trocar a Adega de novo, substituir o adega.json. A fase tem `m.criador`, então `m.criador` não quer mais dizer "partida que não vale": para isso é `MAPA_ON`; o mapa solto do criador é `m.id === MAPA.ID`. Os cômodos antigos seguem em LEVELS[0]/ZONES e no criador como cômodos prontos; "copiar mapa da campanha" agora copia a Adega nova. O NPC Marcão ficava na adega antiga e não está no mapa novo. Sala online com um aparelho ainda na versão antiga mostra mapas diferentes: os dois precisam atualizar. tools/qa/multi.js segue com os 2 erros de página ("reading 'items'") e tools/qa/mapas-extra.js com as mesmas 9 falhas que já existem na main. Não testado em celular nem em dois aparelhos de verdade.

### v29.64 — 2026-12-22 — entradas dos zumbis: borda inteira e o modelo escolhido vale sempre
- Quem: dono (thread da biblioteca de cenários)
- Status: NO AR (PR #97, 22/12), publicado com ok do dono
- O que mudou: **vale para todos os jogadores:** nos buracos por onde o zumbi entra (tijolo, porta de aço rasgada e grade rasgada) a parede agora chega até a beira. Antes os cantos ficavam sem parede e os tijolos da borda pareciam flutuar. A borda de tijolo foi redesenhada em fiadas inteiras.
- No CRIADOR DE MAPAS (só admin): o modelo de entrada escolhido aparece sempre, em qualquer parede e andar. Antes o criador trocava pelo mais parecido com a parede e parecia que a escolha não funcionava. Só "Automática" olha a parede, e o painel diz qual modelo ela pôs. Onde não há parede que segure o modelo, vem um pedaço de parede ou de grade junto. "Porta arrombada" ganhou desenho próprio (era igual ao da janela quebrada).
- Arquivos principais: tools/patches/v29.64-buraco.js; QA tools/qa/buraco.js [--so=rua-grade,...]; prints production/qa/evidence/buraco-v29.64/
- SQL: nenhum
- Versão: QZ_VERSION 29.64, CACHE qz-v29.64
- Pendências / cuidados: o patch roda depois do v29.63-luz.js. P.vgrad grava pixels direto e ignora clip: para recortar, pintar numa folha à parte. Mapa já salvo com um modelo que era trocado passa a mostrar o modelo escolhido. `door` do criador vira o look "porta" (entra pelo chão); a campanha não muda de "door". Campo `ap` na saída = pedaço de parede de apoio, calculado no aparelho, não vai pela rede. tools/qa/multi.js segue acusando os 2 erros de página ("reading 'items'") que já existem na main. Não testado em celular nem em dois aparelhos de verdade.

### v29.63 — 2026-12-22 — criador de mapas: hub de iluminação, camadas, tamanho livre e fogo que cai
- Quem: dono (thread "Criar editor de mapas do zero")
- Status: NO AR (PR #98, merge df196d0, 22/12), publicado com ok do dono
- O que mudou: no CRIADOR DE MAPAS (só admin): 1) TAMANHO: toda peça estica pelos lados, topo, base ou canto (20% a 400%); poste e placa crescem só no meio, sem deformar. 2) HUB DE LUZ (aba LUZ): 17 tipos (refletor, canhão, pendente, janela de lua, vela, giroflex, globo, laser...), 15 climas prontos, escuro e cor da sombra por cômodo, e botão LUZ (tecla L) que mostra a luz de verdade enquanto monta. No jogo a luz fica igual à do editor. 3) CAMADAS: 4 camadas (atrás de tudo, normal, na frente das coisas, na frente do personagem) e a aba CAMADAS, uma lista para escolher, arrastar para mudar a ordem e trancar. 4) Fio único no meio ou dois fios. 5) Correções: peça virada que desvirava no teste; arrastar peça para outro cômodo puxava outra junto; o clique agora pega quem aparece na frente (tocar de novo pega a de trás).
- **Vale para todos os jogadores:** fogo não fica mais no ar. O fogo de molotov, galão e tambor cai até o piso, degrau ou andar embaixo de cada labareda e queima (e machuca) ali. No criador, fogo e vela sempre descem até o chão, andar ou tampo de móvel.
- Os 7 mapas da campanha não mudam.
- Arquivos principais: tools/patches/v29.63-luz.js + tools/patches/v29.63-luz/ (luzes.js = MAPA.LUZES, mudancas.diff); QA tools/qa/mapas-extra.js --so=tamanho,fio,virada,camada,luzes,pilha,fogo [--celular] e tools/qa/multi.js --criador; prints production/qa/evidence/mapas-v29.63/
- SQL: nenhum
- Versão: QZ_VERSION 29.63, CACHE qz-v29.63
- Pendências / cuidados: roda depois da v29.62. Campos novos (passam por MAPA.limpa e vão na rede com o mapa): peça `ew`/`eh` (‰), `ei`, `nf`, `cam`, `lc`/`lf`, `tranca`; `z` agora vai de -999 a 999 e de -1000 para baixo é "atrás de tudo", e vale também para andar, escada, plataforma e luz; luz `ang`, `ab`, `fe`, `f`, `cor2`, `vel`, `so`; cômodo `esc` e `tom`. No mapa do criador o apagão da noite não baixa as luzes e não nascem velas sozinhas. Peça parada que está na frente de uma animada sai do cenário pintado (m.acima, MAPA.drawAcima). S.fires tem `c` (labaredas); quem criar fogo novo só dá push com x, y, w e t. tools/qa/multi.js segue acusando os 2 erros de página ("reading 'items'") que já existem na main, e "chute do convidado empurra o zumbi" falhou numa rodada e passou na seguinte. Não testado em celular nem em dois aparelhos de verdade.

### v29.62 — 2026-12-22 — letra do ícone e do popup de compra mais fácil de ler
- Quem: dono (thread "Refazer HUD de compra e ajustar loja")
- Status: NO AR (PR #96, merge 582d28e, 22/12)
- O que mudou: o "E" do ícone de inspecionar (v29.59) era letra preta bem grossa sobre amarelo, com sombra, e virava um borrão; o "VER" também estava pesado. Agora a tecla é um quadradinho escuro com borda na cor do objeto e letra branca média, e o texto do lado ficou mais leve. A tecla "APERTE E PRA COMPRAR" do popup aberto ganhou o mesmo desenho.
- Arquivos principais: tools/patches/v29.62-letra-popup.js + tools/patches/v29.62-letra-popup/letra.css (só CSS); QA tools/qa/inspecionar.js; prints production/qa/evidence/popup-clique-v29.59/letra-antes-depois-v29.62.png
- SQL: nenhum
- Versão: QZ_VERSION 29.62, CACHE qz-v29.62 (29.63 reservada para a thread do criador de mapas)
- Pendências / cuidados: roda depois do v29.59-popup-clique.js. Nada vai pela rede.

### v29.61 — 2026-12-22 — criador de mapas: peças na perspectiva do chão e simetria
- Quem: dono (thread "Criar editor de mapas do zero")
- Status: NO AR (PR #94, merge 4042eb8, 22/12), publicado com ok do dono logo depois da v29.60
- O que mudou: no CRIADOR DE MAPAS (só admin): 1) arrastar a peça para baixo da linha do chão traz ela para a frente, andando na perspectiva do piso; na linha ela fica atrás do personagem, à frente dela fica na frente dele. Também tem a régua "Profundidade" e as setas para cima e para baixo. Peça alta na frente fica translúcida quando alguém passa atrás. 2) SIMETRIA (botão ou tecla S): o que se põe, move ou apaga de um lado do cômodo acontece do outro. 3) CÓPIA ESPELHADA, NO MEIO DO CÔMODO, ALINHAR, MESMA PROFUNDIDADE, ESPELHAR CÔMODO e repetir um lado no outro.
- Os 7 mapas da campanha não mudam.
- Arquivos principais: tools/patches/v29.61-fundo.js + tools/patches/v29.61-fundo/mudancas.diff (roda depois do v29.57-lotes.js, da v29.60); QA tools/qa/mapas-extra.js --so=fundo,simetria [--celular] e checagem nova em tools/qa/multi.js --criador; prints production/qa/evidence/mapas-v29.61/
- SQL: nenhum
- Versão: QZ_VERSION 29.61, CACHE qz-v29.61
- Pendências / cuidados: campo novo da peça `pf` (px à frente da linha dos pés; 0 = atrás do personagem; até 3 = só passa para a frente, usado em parede e andar de cima), que passa por MAPA.limpa e vai na rede com o mapa. Peça com `pf` sai do cenário pintado e vai para `m.frentes`, desenhada por MAPA.drawFrentes depois dos personagens e antes da luz (as animadas `vivo` da v29.60 também). Não vale para peça que empurra ou quebra, luz de LED/neon nem tapete, e a peça da frente não serve de piso. tools/qa/multi.js segue acusando os 2 erros de página ("reading 'items'") que já existem na main. Com a v29.59 o 1º aperto em interruptor e alavanca só inspeciona: os testes já apertam duas vezes. Não testado em celular nem em dois aparelhos de verdade.

### v29.60 — 2026-12-22 — criador de mapas: interiores, adega, fluxo, esporte, fundos e zumbi vindo do fundo
- Quem: dono (thread da biblioteca de cenários)
- Status: NO AR (PR #93, merge 275e723, 22/12), publicado com ok do dono
- O que mudou: no CRIADOR DE MAPAS (só admin), 139 peças novas em 9 abas (SALA, COZINHA, QUARTO, BANHEIRO E ÁREA, ADEGA, FLUXO E SOM, CARROS E MOTOS, ESPORTE E LAZER, MOVIMENTO), todas em 4 estados; as de MOVIMENTO se mexem na partida (fogo, fumaça, laser, varal, neblina). 21 cômodos prontos e Setores 01 a 04, cada um com 3 lojas ou mais e os 9 perks. FUNDO editável por cômodo: 28 prontos, 3 planos, neblina, cor, itens soltos e 9 céus. Placas e letreiros crescem com a escrita (antes o texto vazava para fora).
- **Vale para todos os jogadores:** nos 7 mapas da campanha e no online o zumbi vem andando do fundo do cenário até a saída (1,5 s), em vez de aparecer transparente no buraco. Onde a parede é grade, a saída virou rasgo na grade, portão ou cerca caída (pátio do lava-rápido, quadra, campinho).
- Arquivos principais: tools/patches/v29.57-lotes.js + tools/patches/v29.57-lotes/ (saidas.js = SAI, fundo.js e fundo-tela.js = FUNDO, texto.js = TXT, base2.js, pecas-*.js, setores2.js); docs/BIBLIOTECA-DE-CENARIOS.md; assets/cenarios/ (968 PNG, o jogo não lê); QA tools/qa/cenarios.js [--celular] e tools/qa/multi.js --criador; prints production/qa/evidence/lotes-v29.57/
- SQL: nenhum
- Versão: QZ_VERSION 29.60, CACHE qz-v29.60 (feita como v29.57; renumerada porque a v29.59 entrou antes. Os arquivos guardam o número antigo)
- Pendências / cuidados: o patch roda depois do v29.59-popup-clique.js. Campos novos no mapa: `fd` (fundo do cômodo) e `ceu` (mapa). Zumbi chegando tem z.emerge > 0 e fica atrás da parede; a entrada dos chefes e a queda do telhado não mudaram. tools/qa/multi.js segue acusando os 2 erros de página ("reading 'items'") que já existem na main. Não testado em celular nem em dois aparelhos de verdade. A profundidade e simetria (era v29.58, PR #94, vira v29.61) é da thread do criador de mapas.

### v29.59 — 2026-12-22 — popup de compra só abre quando o jogador inspeciona, GAMBIARRA só até ROXA
- Quem: dono (thread "Refazer HUD de compra e ajustar loja")
- Status: NO AR (PR #95, merge 8e918ea, 22/12), publicado com ok do dono
- O que mudou: o popup de compra da v29.50 não abre mais sozinho ao passar perto. Em cima de cada coisa aparece só um ícone pequeno: arma da parede = desenho da arma, máquina de bebida = garrafinha na cor da bebida, geladeira = arma com "?" em cima, porta = porta, mesa de upgrade = seta subindo, botão/alavanca/interruptor do criador de mapas = alavanca (porta trancada = porta). Enquanto o jogador nunca viu aquele tipo de coisa, o ícone tem um "?" amarelo. 1º aperto (E, □/X do controle, ou tocar no ícone) INSPECIONA: abre o popup com tudo, sem comprar. 2º aperto com o popup aberto compra/usa. Afastou, fecha e volta a ser só o ícone; o que já foi visto mostra o preço no lugar do "?". Pegar arma do chão, pegar a arma que saiu da geladeira, abrir a loja do mercador e segurar pra pregar tábua/levantar parceiro continuam de um aperto só, sem popup.
- **GAMBIARRA evolui só até ROXA** (pedido do dono): a mesa de upgrade recusa e explica, a aba EVOLUIR da loja mostra "MÁX ROXA", e se ela vier de outro jeito acima de roxa (chão, parceiro) entra roxa.
- Arquivos principais: tools/patches/v29.59-popup-clique.js + tools/patches/v29.59-popup-clique/{inspeciona.js,inspeciona.css} (window.INSP, RK_MAX); QA tools/qa/inspecionar.js (50 checagens PC/celular); tools/qa/hud-compra.js e tools/qa/multi.js ajustados para inspecionar antes de apertar; prints production/qa/evidence/popup-clique-v29.59/
- SQL: nenhum
- Versão: QZ_VERSION 29.59, CACHE qz-v29.59 (29.57 e 29.58 estão nos PRs #93 e #94)
- Pendências / cuidados: roda depois do v29.50-hud-compra.js (usa BUYPOP). doInteract é embrulhado: aperto ("edge") num objeto que precisa de inspeção e cujo popup não está aberto só abre o popup. O que já foi visto fica no aparelho em localStorage `qz_insp` (INSP.esquece() limpa). Limite de cor por arma em `RK_MAX` (hoje só `ray: "purple"`). Nada novo vai pela rede: é tela de quem joga; tools/qa/multi.js e multi.js --criador passam (alavanca do convidado abre a porta nos dois) fora os 2 erros de página "reading 'items'" que já existem na main. Interruptor de luz também pede inspecionar antes (alavanca, como pedido). Não testado em celular de verdade.

### v29.56 — 2026-12-22 — criador de mapas: seis novidades e mínimo de todo mapa
- Quem: dono (thread "Criar editor de mapas do zero")
- Status: NO AR (PR #92, merge c4cb147, 22/12), publicado com ok do dono
- O que mudou: no CRIADOR DE MAPAS (só admin): 1) botão VÁRIAS (ou Shift) escolhe várias peças e move, copia e apaga juntas; 2) LED, neon e luzinhas piscam, trocam de cor, correm ou seguem a música (no máximo 2,6 vezes por segundo, por segurança); 3) ZUMBIS E CHEFES do mapa: quais vêm, quantos, vida, velocidade, onda do primeiro chefe, intervalo e última onda; 4) interruptor, botão e alavanca que apagam a luz do cômodo ou do mapa, ou abrem uma porta trancada (que não se compra); 5) peças que o jogador empurra, chuta ou quebra (soco, tiro, explosão); 6) clima fixo, neblina e som de fundo por cômodo.
- **Mínimo de todo mapa (decisão do dono): 3 lugares de loja e todos os 9 perks.** O editor mostra FALTA PÔR e tem o botão PÔR O QUE FALTA; dá para testar sem, mas `tools/mapas/validar.js` não aprova.
- Os 7 mapas da campanha não mudam.
- Arquivos principais: tools/patches/v29.56-vida.js + tools/patches/v29.56-vida/ (vida.js = window.MAPA.VIDA; mudancas.diff = trocas no index, cada trecho aplicado por texto exato e único); QA tools/qa/mapas-extra.js [--celular] [--so=grupo,luz,ondas,chave,mexe,minimo,clima] e tools/qa/multi.js --criador; prints production/qa/evidence/mapas-v29.56/
- SQL: nenhum
- Versão: QZ_VERSION 29.56, CACHE qz-v29.56
- Pendências / cuidados: campos novos (todos passam por MAPA.limpa e vão na rede com o mapa): peça `anim`, `vel`, `cor2`, `mec`; item `k:"chave"`; porta `id`, `trava`; cômodo `som`, `nev`; mapa `ondas`, `clima`, `neblina`. Mensagem nova na rede "mz": c = interruptor, d = dano na peça, q = quebrou, s = posição de peça empurrada. MAPA.confere tem o nível novo "falta"; `MAPA.completa(j)` põe lojas e perks que faltam. MAPA.VIDA.ondas embrulha zCount, zHP, pickVariant, spawnZombie, bossLevel e startRound só durante o mapa do criador. tools/qa/multi.js segue acusando os 2 erros de página ("reading 'items'") que já existem na main. Não testado em celular nem em dois aparelhos de verdade.

### v29.55 — 2026-12-22 — biblioteca de cenários da quebrada e Setor 01
- Quem: dono (thread da biblioteca de cenários)
- Status: NO AR (PR #91, merge fc6f2ab, 22/12), publicado com ok do dono logo depois da v29.54
- O que mudou: no CRIADOR DE MAPAS (só admin), 103 peças novas em 7 abas (FACHADAS, ESTRUTURA, INFRA, COMÉRCIO, DIA A DIA, PLANTAS, GRAFISMO). Toda peça, inclusive as antigas, pode ficar em 4 estados: habitado, abandono, apocalipse e contaminado, uma por uma ou o cômodo inteiro ("Estado de tudo"). SETOR 01, rua residencial com boteco, mercadinho, beco e escadaria, pronto para abrir e mexer em qualquer estado. Os 7 mapas da campanha não mudam.
- Arquivos principais: tools/patches/v29.55-cenarios.js + tools/patches/v29.55-cenarios/ (window.CEN); docs/BIBLIOTECA-DE-CENARIOS.md (padrão e catálogo); assets/cenarios/ (412 PNG + catalogo.json, gerados por tools/cenarios/exportar.js; o jogo não lê); QA tools/qa/cenarios.js [--celular] e checagem nova em tools/qa/multi.js --criador; prints production/qa/evidence/cenarios-v29.55/
- SQL: nenhum
- Versão: QZ_VERSION 29.55, CACHE qz-v29.55
- Pendências / cuidados: roda depois do v29.54-mapas.js. Campo novo `est` (b, c, d na peça; a, b, c, d no cômodo), que passa por MAPA.limpa e vai na rede junto com o mapa. Nunca renomear id de peça. Se a #90 mudar, refazer o index.html rodando os dois patches. tools/qa/multi.js segue acusando os 2 erros de página ("reading 'items'") que já existem na main. Não testado em celular nem em dois aparelhos de verdade. Faltam: residencial, fluxo, esporte, peças que se mexem e Setores 02 a 04.

### v29.54 — 2026-12-22 — criador de mapas bem mais livre e escada nova
- Quem: dono (thread "Criar editor de mapas do zero")
- Status: NO AR (PR #90, merge 9f73ae4, 22/12), publicado com ok do dono
- O que mudou: no CRIADOR DE MAPAS (só admin), andares e escadas viraram peças livres: qualquer altura, largura, material (concreto, madeira, metal, vidro) e corrimão, com pontas de puxar e botão + ANDAR / + ESCADA; a escada tem o mesmo material do andar. Toda peça vai para qualquer andar ou fica no ar, e **quando a partida começa a física derruba**, quica e empilha (cada móvel pode ser preso; explosão perto faz pular). Loja, mesa de upgrade, geladeira e perks funcionam em qualquer andar. LED, luzinhas, varal, fios, canos e bandeirinhas esticam pelas pontas, inclinam, fazem barriga e podem ficar presos por fio, corrente, corda ou cano. 20 pisos com textura projetada em perspectiva, iguais no editor e no jogo. Até 60 cômodos, 12.000 px por cômodo e 30.000 px por mapa. Copiar e colar, MEUS CÔMODOS (guardar um cômodo e usar em outro mapa), encaixe liga/desliga (tecla G), mapa anda sozinho ao arrastar até a beira.
- **Vale para todos os jogadores:** a escada de concreto da campanha foi redesenhada para combinar com o 2º andar (só o desenho, o caminho é o mesmo).
- Arquivos principais: tools/patches/v29.54-mapas.js + tools/patches/v29.54-mapas/{nucleo.js,editor.js,escada.js,mapas.css} (troca os blocos da v29.53); QA tools/qa/mapas.js [--celular] e tools/qa/multi.js --criador; prints production/qa/evidence/mapas-v29.54/
- SQL: nenhum
- Versão: QZ_VERSION 29.54, CACHE qz-v29.54
- Pendências / cuidados: formato do arquivo agora é `qzmapa: 2`; mapa antigo é convertido ao abrir (MAPA.limpa). `MAPA.compila(j)` monta já com as peças no lugar onde caem; `MAPA.compila(j, 1)` é o da tela do editor, com cada peça onde o autor pôs. A queda é só desenho e sai do relógio da partida (S.queda0), então nada vai pela rede. Online o mapa vai em pedaços de 9.000 caracteres (mensagem "map" com i/n/p). Peça nova: `MAPA.def(cat, id, nome, fn, opções)` e `MAPA.CATS.push([id, "NOME"])`; nunca renomear id (mapas salvos usam). A v29.55 (biblioteca de cenários, outra thread do dono) monta em cima desta. Mapa acima de 14.000 px avisa que pode não abrir em celular fraco/iPhone. tools/qa/multi.js segue acusando 2 erros de página ("reading 'items'") que já existem na main. Não testado em celular nem em dois aparelhos de verdade.

### v29.53 — 2026-12-22 — CRIADOR DE MAPAS (protótipo)
- Quem: dono (thread "Criar editor de mapas do zero")
- Status: NO AR (PR #89, merge 0a1e70f, 22/12), publicado com ok do dono
- O que mudou: tela nova que monta um mapa do zero. Cômodos vazios (dentro ou na rua, com 2º andar) ou qualquer um dos 43 cômodos dos 7 mapas; perks, armas de parede, loja, geladeira, saídas de zumbi, portas com preço, plataformas, explosivos, luzes e 108 móveis e enfeites. Toque para pôr, arraste para mover, desfazer, avisos do que está errado, VER NO JOGO, ▶ TESTAR (joga na hora, com dinheiro, imortal, abrir tudo e próxima onda) e EXPORTAR/abrir arquivo .json. Os mapas ficam no aparelho. Só admin cria: botão no menu, endereço com `?mapas` e MEUS MAPAS da sala (decisão do dono: por enquanto só ele). **Online:** o anfitrião escolhe um mapa dele em MEUS MAPAS na sala e o convidado recebe pela rede.
- Mapa do criador não dá moeda, XP, missão nem recorde (nem no teste, nem online).
- Arquivos principais: tools/patches/v29.53-mapas.js + tools/patches/v29.53-mapas/{nucleo.js,editor.js,mapas.css} (window.MAPA); validador `node tools/mapas/validar.js mapa.json saida/`; exemplo em tools/mapas/exemplo.json; QA tools/qa/mapas.js [--celular] e tools/qa/multi.js --criador; prints production/qa/evidence/mapas-v29.53/
- SQL: nenhum
- Versão: QZ_VERSION 29.53, CACHE qz-v29.53
- Pendências / cuidados: quem pode criar é decidido num lugar só, `MAPA.ACESSO` no nucleo.js (regra "admin"; trocar para "todos" quando o dono abrir para os jogadores). Todo JSON (arquivo ou rede) passa por MAPA.limpa antes de ser usado. O mapa ocupa uma vaga extra em MAPS (id "criador"); `m.criador` marca. Na sala, o servidor guarda só o nome `cm_<resumo>` com camp 9 e o mapa vai na mensagem "map" (convidado pede com "mapq"). `MAPA_ON` impede SAVE.save/push e NET.startRun. Convidado com versão antiga vê "esse mapa não existe nesta versão". tools/qa/multi.js acusa 2 erros de página ("reading 'items'") que já existem na main (resposta vazia do servidor falso). Não testado em dois aparelhos de verdade.

### v29.52 — 2026-12-21 — som novo: passos por chão, zumbis, perks e ambiente
- Quem: dono (thread "Reformular sons e imersão sonora")
- Status: ABERTO (PR #87, branch claude/project-thread-kgkeht), esperando ok do dono
- O que mudou: banco de efeitos novo (299 sons em media/sfx/, gerados no ComfyUI do PC do dono com Stable Audio 3 e tratados). Passos do jogador mudam com o chão do cômodo (concreto, azulejo, madeira, terra, areia, metal, poça na chuva), com pouso e roupa ao correr. Zumbis têm passos por tipo (arrasta, corre, brutão que treme a tela, cão, rastejante) com distância, lado e parede no meio abafando, e todos gemem ao levar tiro (antes só bruta/brutão). Tiro na carne/cabeça, corpo caindo, mordida, socos na barricada e tábua arrancada novos. Perk comprado: lata abrindo, gole e som próprio de cada um. Eco de sala dentro de casa e de rua fora, ambiente de fundo (dia, noite, praia, interior) e sons distantes (cão, sirene, moto, fogos, helicóptero), coração com pouca vida, respiração cansada, música abaixa no estouro de explosão. **Armas (tiro, recarga, cápsula, troca, ricochete) e explosão continuam com o som de antes, a pedido do dono. Músicas não mudam.**
- Arquivos principais: tools/patches/v29.52-som.js + tools/patches/v29.52-som/som.js (window.SOM); tools/som/ (sons.py -> sons.json, comfy_gerar.py, processar.py, procedural.py); media/sfx/; QA tools/qa/som.js; prints production/qa/evidence/som-v29.52/
- SQL: nenhum
- Versão: QZ_VERSION 29.52, CACHE qz-v29.52
- Pendências / cuidados: SFX ganhou ctx/buses/prof(id)/duck(v,s); o módulo troca métodos do SFX em tempo de execução (hit, head, zdie, melee, punch, glass, buy, deny, hurt, nail, perk, explode só soma o abafar) e cria SFX.tabua e SFX.zdano; textos: SFX.perk(it.pk.id) na compra de perk, SFX.perk("arma") ao pegar arma, SFX.tabua na barricada, gemido de dano. Chão por tema do cômodo na tabela CHAO do som.js. Para gerar de novo: ComfyUI separado em E:\ComfyUI-QZ (porta 8189, torch cu126 para a GTX 1060), `python comfy_gerar.py --saida bruto2` (euler/80/cfg 5) e `python3 tools/som/processar.py <bruto> media/sfx`. Os brutos ficam fora do repo (zip nos arquivos do projeto). tools/qa/musica-clima.js já falha em 2 checagens de clima na main (não é desta versão). Não testado de ouvido em celular de verdade.

### v29.51 — 2026-12-21 — galão, tiro e aura do parceiro no multijogador
- Quem: dono (thread "Corrigir galões, tiros e aura no multijogador")
- Status: NO AR (PR #85, merge ffa9ef5, 21/12 09:46), publicado com ok do dono
- O que mudou: no online o galão chutado voa, rola e para igual nos dois aparelhos (antes ficava parado no online). Quem chuta manda o estado do galão pra todos; o ANFITRIÃO manda nas explosões (tiro/explosão do convidado num galão vira pedido pro anfitrião, que acende o pavio e explode; o convidado só mostra, sem mandar dano em dobro, nem do fogo que sobra). Tiro do parceiro agora tem o clarão de verdade na boca do cano, rastro na cor da arma (roxa, dourada, diamante = laser azul), um rastro por chumbo da escopeta, cápsula e fumaça; RPG/bazuca/gambiarra do parceiro aparecem voando e explodem só no visual. Parceiro com item raro/lendário aparece com a aura roxa/dourada.
- Arquivos principais: tools/patches/v29.51-multi-efeitos.js, QA tools/qa/multi-efeitos.js (13 checagens com 2 jogadores), prints em production/qa/evidence/multi-v29.51/
- SQL: nenhum
- Versão: QZ_VERSION 29.51, CACHE qz-v29.51
- Pendências / cuidados: mensagem nova "dyn" no ONL (k = chute, h = pedido de tiro, f = pavio, x = explodiu, s = correção 3x/s dos galões rolando). Garrafas, lixeira e telas seguem cada aparelho com as suas. Munição especial (v29.47) do parceiro não muda o rastro. Não testado em dois aparelhos de verdade, só em duas janelas do Chromium com WebRTC.

### v29.50 — 2026-12-21 — compra em popup que sai do objeto, miniaturas iguais na loja e ROJÃO 12 TIROS
- Quem: dono (thread "Refazer HUD de compra e ajustar loja")
- Status: NO AR (PR #84, merge da23755, 21/12), publicado com ok do dono logo depois do #77.
- O que mudou: o aviso de compra do topo (que cortava com "..." e não explicava o perk) virou um popup que nasce em cima do próprio objeto (máquina de bebida, arma da parede, porta, geladeira, mesa de upgrade, mercador, barricada, arma no chão), com bico apontando pra ele, texto inteiro (efeito completo do perk, números da arma, o que a mesa melhora), etiquetas, preço e "APERTE E" / "TOQUE AQUI PRA COMPRAR" / "FALTA R$ X". No celular tocar no popup compra, como antes. Na LOJA DA QUEBRADA as miniaturas das armas ficam todas encaixadas na mesma caixa (antes umas gigantes e outras minúsculas). Arma nova só da GELADEIRA: ROJÃO 12 TIROS (fogos coloridos que estouram em área); evolui na mesa/EVOLUIR como as outras e na dourada cada estouro solta 3 estrelinhas, na diamante 5.
- Arquivos principais: tools/patches/v29.50-hud-compra.js + tools/patches/v29.50-hud-compra/{popup.js,popup.css,rojao.js}; QA tools/qa/hud-compra.js; prints production/qa/evidence/hud-compra-v29.50/
- SQL: nenhum (R$ da partida).
- Versão: QZ_VERSION 29.50, CACHE qz-v29.50
- Pendências / cuidados: o #bAct saiu de dentro do #topC (agora fica em #actPop, posicionado em cima do objeto a cada quadro); o editor de HUD não move mais o aviso. Rojão desenhado por código (não está no atlas: sem skins no ARMÁRIO). Ganchos em tempo de execução: fire(), updateProjs() e explode() embrulhados; texto só no pool da geladeira, WSND, MF_KIND e no desenho dos projéteis. Online não testado em sala real.

### v29.49 — 2026-12-21 — prévia limpa no estúdio, ARMÁRIO e EVOLUIR na loja da partida, skins de arma no online
- Quem: dono (thread "Limpar personagem da prévia do estúdio")
- Status: NO AR (PR #77, merge b6dc6ac, 21/12 09:31)
- O que mudou: no ESTÚDIO o boneco da prévia veste só regata e bermuda, descalço (antes usava chapéu, óculos e roupa do jogador por cima do desenho). Na LOJA DA QUEBRADA: botão ARMÁRIO embaixo de SEU EQUIPAMENTO abre o armário por cima da loja (VOLTAR/ESC voltam pra loja; sozinho o relógio da pausa para; no online fecha junto com a loja; sem Estúdio de armas dentro da partida). Aba EVOLUIR: as armas que você tem sobem de cor pelo mesmo preço da mesa de upgrade (ARM.mesaPreco), sem a alta de 30% da loja nem lábia. Online: cada um manda as skins de arma equipadas (mensagem "wsk") e o parceiro aparece com as skins DELE (antes aparecia com as suas).
- Arquivos principais: tools/patches/v29.45-armario-na-loja.js (nome antigo, roda depois do v29.44), eqBase/EQ_LIMPO no estúdio, tools/qa/armario-loja.js, checagem nova em tools/qa/multi.js
- SQL: nenhum. (Fora do PR, 2026-12-21: com pedido do dono, o perfil Norduk ganhou todas as skins em items_owned, source 'admin'.)
- Versão: QZ_VERSION 29.49, CACHE qz-v29.49
- Pendências / cuidados: acessórios do parceiro ainda não vão pela rede. A VAI FALAR COM DEUS não tem skins, então aparece igual pros dois. ONL é const global (window.ONL é undefined).

### v29.48 — 2026-12-21 — VAI FALAR COM DEUS (metralhadora giratória)
- Quem: amigo (Diego)
- Status: NO AR (PR #82, merge e009c1e, 21/12 06:18)
- O que mudou: arma nova na LOJA DA QUEBRADA > ESPECIAIS, a mais cara do jogo: custa a carteira cheia (cashMax, hoje R$ 35.000) e só compra quem estiver com o dinheiro no máximo (senão o cartão mostra "SÓ COM R$35000"). Sem recarga: 750 balas num pente só, atira até acabar; a munição se recompra na loja por R$ 8.000 fixos (sem o aumento de 30% por recompra da loja, que passaria do teto da carteira na 5ª compra). Segurando o gatilho o cano gira 2 s e só então dispara (~28 tiros/s, dano 62, atravessa 1). Esquenta a cada tiro: a ponta do cano vai ficando vermelha, o vermelho sobe até o cano todo e sai fumaça; superaquece em ~5 s seguidos (140 tiros), trava, solta vapor e volta quando esfria. Sem coronhada com ela na mão. Sprite pixel art por código com o cano girando; sons realistas gerados no Stable Audio 3 local, tocados por WebAudio próprio (volume Geral x Efeitos do mixer): motor do cano em loop com o tom subindo nos 2 s de giro e descendo ao soltar, disparo em loop contínuo sem emenda, chiado de metal quente que cresce com o calor, motor parando quando superaquece ou acaba a munição (o cano desacelera mesmo com o gatilho apertado) e vapor no superaquecimento.
- Arquivos principais: tools/patches/v29.48-vai-falar-com-deus.js + tools/patches/v29.48-vai-falar-com-deus/deus.js; sons em media/deus/
- SQL: nenhum (R$ da partida).
- Versão: QZ_VERSION 29.48, CACHE qz-v29.48
- Pendências / cuidados: ganchos de texto no começo de fire() (gira/trava), na coronhada e no SFX.shot (o som dela é o loop próprio). Não está no atlas de armas do dono (o ARMÁRIO abre normal, sem skins para ela). Testado no navegador (Adega, solo): sem carteira cheia não compra; com R$ 35.000 compra e zera; primeiro tiro em 2,02 s; 141 tiros até superaquecer; trava e esfria; cano avermelha da ponta até o cano todo. Som e online não testados de ouvido/em sala real.

### v29.47 — 2026-12-21 — poeira mágica e munição preparada
- Quem: amigo (Diego)
- Status: NO AR (PR #81, merge ed0d317, 21/12 06:17)
- O que mudou: na LOJA DA QUEBRADA, **POEIRA MÁGICA** em EQUIPAMENTO (R$ 5.000, 2 min, comprar de novo renova): +5% de velocidade, chute tira 95% da vida máxima de zumbi comum (chefe: 3x o chute), recarga instantânea e todo tiro sai com a munição preparada que tiver. Aba nova **MUNIÇÃO** com munição preparada em 3 níveis de cadência (NV1 = 1 tiro preparado a cada 10, NV2 = 1 a cada 5, NV3 = intercala): **explosiva** só de escopeta (R$ 2.500/4.000/6.000; estoura e acerta todo mundo em volta com 40% do dano total do tiro), **incendiária** em qualquer arma (R$ 2.000/3.200/4.800; 30% do dano/s por 3 s), **venenosa** em qualquer arma (R$ 1.800/2.800/4.200; 15%/s por 5 s e 30% mais lento). **Perfurante** só de sniper (R$ 2.000/3.500/5.000), mesma cadência: o tiro preparado atravessa 2/3/5 inimigos sem perder dano. A preparada tem **estoque próprio** (40; perfurante 25): cada tiro preparado gasta 1 da munição normal e 1 do estoque, e recarregar uma não enche a outra. Recarga da preparada é mais cara que a normal (R$ 600): explosiva R$ 1.800, incendiária R$ 1.500, venenosa R$ 1.200, perfurante R$ 1.500. HUD no topo mostra poeira, níveis e estoques.
- Arquivos principais: tools/patches/v29.47-poeira-municao.js + tools/patches/v29.47-poeira-municao/municao.js
- SQL: nenhum (R$ da partida).
- Versão: QZ_VERSION 29.47, CACHE qz-v29.47
- Pendências / cuidados: loja estendida por embrulho (mesmo jeito da #77 e da v29.46). Ganchos de texto: velocidade do jogador, kickHit, reload, fire (tiro, perfuração, acerto). A poeira é um saquinho de pó branco com brilho: num jogo para público jovem, o dono decide se o visual fica assim. Testado no navegador (Adega, solo): cadência 10/5/intercala certa, explosiva só na escopeta, com poeira todo tiro preparado, recarga R$ 1.800 enche o estoque sem mexer na normal, estoque zerado volta a tiro normal, perfurante na mesma cadência (NV3: tiro normal perde 40% por zumbi, o preparado atravessa 5 com dano cheio). Online não testado.

### v29.46 — 2026-12-21 — Ralph, o cachorro parceiro (à venda na loja)
- Quem: amigo (Diego)
- Status: NO AR (PR #80, merge a741178, 21/12 06:17)
- O que mudou: aba nova **CACHORRO** na LOJA DA QUEBRADA com três Ralphs, todos mais caros que a arma mais forte (BAZUCA R$ 6.800): **caramelo R$ 7.500** (mordida de 25% da vida de um zumbi da onda a cada 1,6 s), **robô R$ 12.000** (50% a cada 1,4 s) e **turbo R$ 20.000** (pitbull: mata qualquer zumbi que não seja chefe numa mordida, um a cada 2,0 s). No chefe a mordida tira 0,5% / 0,75% / 1,5% da vida máxima (o turbo sozinho levaria ~2 min para derrubar o Observador). Ele também busca o que cai no chão (grana e power-ups; arma não): o caramelo só o que está perto de você (~90 px), o robô tudo que está na tela, e o turbo tudo da tela e ainda traz a MUNIÇÃO CHEIA que zumbi derruba, mas só com metade (soma metade da reserva de cada arma); caramelo e robô não pegam munição. Trocar por um melhor substitui o atual. Cada versão tem latido e rosnado próprios e realistas, gerados no Stable Audio 3 Medium local (caramelo: vira-lata médio; robô: cachorro robótico metálico; turbo: pitbull, ~3 semitons mais grave): rosna ao avistar zumbi, late depois e tem som de mordida. O Ralph segue você, late, pula degrau e reaparece em outro andar. Vale só para a partida; abate e grana contam como seus. **Funciona no online**: cada jogador compra o seu na loja da partida e todo mundo vê o Ralph dos outros (mensagem "pet" com posição e animação, ~10 por segundo; latido, rosnado e mordida dos outros tocam mais baixo). Mordida de convidado vai pelo caminho normal de dano até o anfitrião. No online, power-up pego pelo Ralph é dividido como o de qualquer jogador (munição do turbo enche para todos, regra do co-op); a "metade" vale só no solo.
- Arquivos principais: tools/patches/v29.46-pet-ralph.js + tools/patches/v29.46-pet-ralph/pet.js; arte e sons em media/pet/ (pixel art 48x32 feita por código; parado, andar, correr, latir, morder).
- SQL: nenhum (R$ da partida, não é moeda do servidor).
- Versão: QZ_VERSION 29.46, CACHE qz-v29.46 (a #77 ocupa a 29.45; se ela não entrar antes, renumerar).
- Pendências / cuidados: a loja é estendida embrulhando shopItems/shopState/shopBuy em tempo de execução (mesmo jeito da #77), então não conflita no texto com a #77. No online, os ganchos de rede (case "pet" e ONL.petSend) ficam em linhas diferentes das que a v29.45 usa. Online testado só por simulação (duas pontas de uma sala real não foram testadas). Testado no navegador: compra desconta o valor, turbo mata 1 zumbi a cada 2,0 s, chefe leva 1,5% por mordida; caramelo pegou a nota a 65 px e deixou a de 200 px, robô buscou as duas a 150 px, turbo levou a reserva de 0 para 24 de 48 e o robô não tocou na munição. Sem script de QA em Playwright ainda.

### 2026-12-21 — painel de updates da dupla (sem versão de jogo)
- Quem: dono
- Status: NO AR (PR #79, entrou junto com o merge do PR #80)
- O que mudou: página nova e separada do jogo em `painel/` (no ar: https://quebradaz.github.io/game/painel/). Mostra a versão no ar (lida do `sw.js` do site) e a hora do último deploy, cada PR com quem pediu (dono ou amigo, pela linha "Requested by" do PR), data e hora de abertura e de publicação (horário de Brasília), status NO AR / ABERTO / FECHADO, descrição, tamanho, quem mesclou e commits; filtros por status e por pessoa, busca, e uma aba com este registro. Não muda nada no jogo.
- Arquivos principais: painel/index.html; prints em production/qa/evidence/painel-updates/
- SQL: nenhum
- Versão: não muda (jogo continua 29.44; CACHE do sw.js igual)
- Cuidados: o painel lê a API pública do GitHub (60 consultas/hora por rede; guarda 3 min). Todo login que não seja `symbiozyy` aparece como Amigo. Para o update do amigo aparecer certo, o PR dele precisa ter a linha "Requested by" (o Claude dele já põe) ou ser aberto pela conta dele.

### 2026-12-21 — guia de entrada do segundo programador (sem versão de jogo)
- Quem: dono
- Status: NO AR (PR #78, entrou junto com o merge do PR #80)
- O que mudou: criados `docs/CONTEXTO-QUEBRADA-Z.md` e este registro; topo do `CLAUDE.md` aponta para os dois. Não muda nada no jogo.
- SQL: nenhum
- Versão: não muda (jogo continua 29.44)

### PRs abertos em 21/12/2026 (ainda não estão no ar) — revisto às 06:20 depois da 29.48
- **#77** (era v29.45) — prévia limpa no estúdio, ARMÁRIO e EVOLUIR na loja da partida, skins de arma no online. Esperando ok do dono. Sem SQL. **Agora conflita com a main e precisa virar v29.49** (a main foi para 29.48 com os PRs do amigo em 21/12).
- **#66 desktop 1.1.0** — MESCLADO 23/12; ver a entrada desktop 1.1.0 no topo.
- **#48** evoluir arma na loja + HUD (antigo, conflita; boa parte já entrou por outros PRs).
- **#44** termos de uso/LGPD/aceite/baú 18+ (antigo, precisa renumerar e juntar com a main).
- **#30** foto de perfil com roupa equipada (antigo).
- Quem pegar qualquer um deles precisa juntar com a main e renumerar para a próxima versão livre.

### v29.44 — 2026-12-19 — hub de armas
- Status: NO AR (PR #76, merge 28f166b)
- O que mudou: XP e nível por arma, acessórios da folha no ARMÁRIO (liberam por nível, equipados antes da partida), mesa de upgrade em degraus azul → roxa → dourada → diamante; arma da geladeira sai azul.
- Arquivos: tools/patches/v29.44-hub-armas.js (+ pasta v29.44-hub-armas/), QA tools/qa/hub-armas.js
- SQL: nenhum. Versão: QZ_VERSION 29.44, CACHE qz-v29.44

### v29.43 — 2026-12-19 — armas da folha do dono
- Status: NO AR (PR #74, merge 3d4fc1c)
- O que mudou: arte da folha de pixel do dono vira o asset das armas, 9 armas novas, AK-74, 6 skins por arma, kits, Estúdio de armas (só admin).
- Arquivos: tools/armas/ (armas.json + gerar.py), tools/patches/v29.43-armas.js, QA tools/qa/armas.js
- SQL: v29_43_armas.sql e v29_43_estudio_armas.sql — APLICADOS 19/12

### v29.42 — 2026-12-19 — otimização Android/PC
- Status: NO AR (PR #75, merge dd429cb)
- O que mudou: perfil por aparelho, ritmo de quadros pela tela (144 Hz), acentos na fonte de pixel, correções da auditoria.
- SQL: nenhum

### v29.41 — 2026-12-19 — estúdio v2 + loja do dia
- Status: NO AR (PR #67, merge b29f625)
- SQL: v29_31_loja_dia.sql — APLICADO

### v29.40 — 2026-12-17 — controle imersivo
- Status: NO AR (PR #73, merge 4640c78). Vibração por evento, HUD de botões, ícones Xbox. SQL: nenhum

### v29.38 — 2026-12-16 — zumbi rápido atravessa os lentos
- Status: NO AR (PR #72, merge 50c3750). SQL: nenhum

### v29.37 / v29.35 / v29.33 / v29.32 — 2026-12-15 — mapas 2.5D
- Status: NO AR (PRs #71, #70, #69, #68). Adega e depois os 7 mapas em 2.5D, gore, física, portas, zumbi que desmonta, tiro não atravessa parede. Skill `.claude/skills/mapa-25d`, QA tools/qa/mapas-25d.js. SQL: nenhum

### v29.30 — 2026-12-13 — app de computador (Electron, pasta desktop/) — NO AR (PR #65, merge 74201f7)
### v29.29 — 2026-12-13 — estúdio de pixel (só admin) — NO AR (PR #64), SQL v29_29_estudio.sql APLICADO

### Antes da v29.29
Todas as migrações em `supabase/migrations/` até a v29_21 já estão aplicadas. O histórico antigo está no `git log` e no `README.md`.
