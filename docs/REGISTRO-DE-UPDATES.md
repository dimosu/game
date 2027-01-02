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
- Status: ABERTO (PR #145, branch tal) | NO AR (merge abc1234) | FECHADO sem publicar
- O que mudou: 2 a 5 linhas, do jeito que o jogador percebe
- Arquivos principais: tools/patches/vXX.YY-nome.js, ...
- SQL: nenhum | supabase/migrations/vXX_YY_nome.sql — PENDENTE (quem aplica: dono) | APLICADO em AAAA-MM-DD
- Versão: QZ_VERSION XX.YY, CACHE qz-vXX.YY
- Pendências / cuidados para quem vem depois: ...
```

---

## Entradas (mais nova primeiro)

### v30.53 — 2027-01-02 — Rei Momo da história volta a poder ser vencido
- Quem: amigo (Diego / dimosu)
- Status: ABERTO (rascunho, branch claude/corrige-rei-momo)
- O que mudou: na campanha, a luta do Rei Momo fecha a sala dos Arcos desde a v30.51, mas 2 das 6 antenas nasciam nos andares das salas vizinhas. Com antena de pé ele não perde vida, então a luta não tinha fim. Agora antenas e pilhas de pneu só nascem dentro da sala fechada (4 antenas). Na sobrevivência e no online, onde a sala não fecha, nada muda.
- Arquivos principais: noir/arena.js (ARENA.area: limites do que é obrigatório na luta), noir/viloes.js, tools/patches/v30.53-rei-momo.js, tools/qa/vence-chefes.js (novo: o robô anda, mira e atira até vencer)
- SQL: nenhum
- Versão: QZ_VERSION 30.53, CACHE qz-v30.53 (para renumerar: `node tools/patches/v30.53-rei-momo.js index.html 30.XX` e depois monta.js)
- Pendências / cuidados: todo objeto obrigatório de chefe deve usar ARENA.area(z), nunca M().inner. Testado por robô no PC; não testado em celular, controle nem no online.

### v30.52 — 2027-01-02 — VESTIÁRIO: TRAJES ganhou um lugar só dele, separado do TRONCO
- Quem: dono (thread "Criar área de trajes no vestiário")
- Status: NO AR (PR #185, 02/01), publicado com ok do dono
- O que mudou: 1) O VESTIÁRIO tem o lugar TRAJES, com uniformes, fantasias, armaduras e as skins de corpo inteiro (vilões e São Paulo). Eles saíram da lista do TRONCO. 2) "Nada" em TRAJES tira o traje e devolve a roupa de antes: tronco, camadas, chapéu, óculos e fone. Antes voltava sempre a jaqueta preta, sem chapéu nem óculos. 3) De traje, o TRONCO aparece como "Coberto"; escolher tronco, calça, tênis ou luva tira o traje. 4) O DADO sorteia traje só de vez em quando.
- Preços e quem tem cada traje não mudam. Na LOJA eles continuam na aba PEITO.
- Online: nada novo vai pela rede. O traje continua guardado em eq.chest e o outro jogador vê como antes (checagem nova em tools/qa/multi.js --so-sala).
- Arquivos principais: tools/patches/v30.52-trajes.js; QA tools/qa/trajes.js <saida> [--celular] [--pequeno]; prints production/qa/evidence/trajes-v30.52/
- SQL: nenhum
- Versão: QZ_VERSION 30.52, CACHE qz-v30.52 (para renumerar: `node tools/patches/v30.52-trajes.js index.html 30.XX` sobre o index da main, e depois monta.js)
- Pendências / cuidados: a roupa de baixo fica em `SAVE.d.baixo`, refeita pelo sanitize sempre que a pessoa está sem traje. O lugar "traje" só existe na tela (SL, em VST): não está em LOOK.SLOTS. Traje é quem passa em LOOK.isFan. A checagem do balanço da roupa no multi.js falha às vezes, como na main. Não testado em celular de verdade.

### v30.51 — 2027-01-01 — revisão dos dois arcos, primeira parte
- Quem: amigo (Diego / dimosu)
- Status: NO AR (PR #186, 01/01, traz o PR #184 inteiro), publicado a pedido do dono, que leu o aviso de rascunho do PR antes de pedir
- O que mudou no Rio:
  1. Lapa: o bonde não atravessa mais o boteco nem a casa de show. Ele sai do ponto, recua até uma ponta, varre a rua, freia no para-choque e volta devagar.
  2. Van: no salto, o Marcos se segura por dentro. A lataria passa na frente dele.
  3. Metrô: o maquinista quebra o painel com animação (arma, bate, o painel abre no terceiro soco), dentro da cabine e sem o quepe voltar. O texto agora diz que o trem freia, como na cena.
  4. Metrô: ligar os relés virou puzzle em primeira pessoa, com a Duda explicando. Sair no meio não perde o painel.
  5. Final bom: a maleta do helicóptero aparece ao lado do Rafael, e a Duda abre na van. É assim que eles sabem da dose.
  6. Chefes (só na história, sem outras pessoas na sala): caiu o último zumbi, cai munição no chão e a loja abre sem relógio. Sair dela ou ENFRENTAR O CHEFE começa a entrada (noir/prechefe.js).
  7. Capitão aos pés do Cristo, Rei Momo nos Arcos, Dono do Escuro na escadaria, Moacir, Toninho e Cláudio nos lugares deles, também para quem pula a conversa. A arena fecha até acabar (noir/arena.js).
  8. Rei Momo só entra depois da horda inteira, e as antenas dele ficam dentro dos Arcos.
  9. Trem: plano da frente com corrimão e alças, sanfona entre os vagões, luz do túnel entrando pela janela. O teto do segundo vagão rasga e cai sem pilar embaixo. No túnel, o vagão descarrilado é desenho, e não mais uma caixa lisa (noir/fases.js).
- O que mudou em São Paulo (beta):
  1. Cada andar declara que lugar é (tabela `T` em noir/blocos-arte.js). Acabou o bar dentro do FBP e a janela no subsolo.
  2. Ginásio de ginástica olímpica, Marginal com rio e ponte estaiada, oficina de costura do Brás, monotrilho com trem, viga, pilares e estação, Minhocão de concreto, quatro subsolos diferentes na Sede.
  3. Horário fixo por fase (campo `per`) e sorteio de prédio e letreiro próprio de cada fase.
  4. Dimo só some atrás de pilar ou quando a luz cai. No helicóptero, o Marcos fica sentado na beira.
- Arquivos principais: tools/patches/v30.51-dois-arcos.js; noir/puzzle.js e prechefe.js (novos), arena.js, viloes.js, cinema.js, blocos-arte.js, blocos-sp.js, blocos.js, historia.js, viagem.js, parkour.js, cine/filmes3.js, cine/filmes5.js; noir/pecas/etapas/ (sp-i-*, sp-x-mono-*, gin-*, ct-*, fb-*, lb-*, mg-*, vd-*, pz-*)
- SQL: nenhum
- Versão: QZ_VERSION 30.51, CACHE qz-v30.51
- Conferido: node tools/qa/puzzle.js (2.000 painéis por caso, todos com solução), 14 fases de São Paulo abrindo, andando e fechando sem erro, painel do metrô até a horda, filmes em 16:9. Só o filme do maquinista foi visto também em 21:9.
- Ajustes na conferência: 1) sair da partida pelo menu na parada antes do chefe deixava a parada ligada, e na partida seguinte o relógio não andava e nenhuma onda vinha (noir/prechefe.js: a parada agora é da partida em que abriu). 2) Nessa parada a HUD dizia "ONDA 15, COMEÇA EM 32, ADIANTAR ONDA"; agora diz O CHEFE ESPERA VOCÊ e ENFRENTAR O CHEFE, no PC, no celular e no rádio (noir/hud.js, toque.js, radio.js). 3) Online, para o convidado o bonde pulava da ponta da rua para o ponto; agora volta devagar, como no anfitrião.
- Conferido também: seis capítulos do Rio do começo ao fim por robô e a Lapa até a cena de segurar a mão; a parada e a arena dos oito chefes (tools/qa/prechefe.js, novo); sair de cada fase de São Paulo e jogar outro mapa (tools/qa/sai-sampa.js); tools/qa/multi.js --rapido --sem-chefes com dois jogadores (só as 5 falhas que já existem na main e o balanço da roupa, que falha às vezes). Prints em production/qa/evidence/dois-arcos-v30.51/
- Pendências / cuidados: estado novo que pausa a partida precisa valer só para o S.runId em que abriu. Nada testado em celular de verdade nem com controle. O bonde do convidado foi conferido por simulação da rede, não com dois aparelhos. As dicas dos puzzles são só texto, sem voz. Chefes, fases mais longas e cenas novas de São Paulo ainda não entraram.

### v30.50 — 2026-12-30 — corrigido: depois de São Paulo, o personagem caía sem parar nos outros mapas
- Quem: dono (thread "Publicar o novo update do Dimo"), que mandou o print
- Status: NO AR (PR #183, 30/12), correção urgente
- O que mudou: 1) Sair de uma fase de São Paulo pela pausa (ou pelo MENU de quem caiu) deixava a física de lá ligada. No mapa seguinte o personagem afundava no chão, andava devagar ou ficava parado, até recarregar a página. Agora a fase fecha direito em qualquer saída. 2) Abrir uma fase de São Paulo apagava o ponto guardado do CONTINUAR da campanha do Rio; não apaga mais. Só atingia as contas do beta.
- Online: nada vai pela rede. São Paulo só existe jogando sozinho.
- Arquivos principais: noir/etapas.js (sai), noir/checkpoint.js (grava); tools/patches/v30.50-sai-sampa.js (só a versão); QA tools/qa/sai-sampa.js [--so=1,2,arena] (sai de cada fase pela pausa e joga outro mapa)
- SQL: nenhum
- Versão: QZ_VERSION 30.50, CACHE qz-v30.50
- Pendências / cuidados: etapa que liga a física de parkour.js precisa ter `fecha()` na cena; ETAPA.sai chama quando a pessoa sai no meio. tools/qa/multi.js --rapido --sem-chefes: as 5 falhas que já existem na main e o balanço da roupa, que falha às vezes.

### v30.49 — 2026-12-29 — capítulo São Paulo em beta, só para as contas do David e do Diego
- Quem: amigo (Diego / dimosu)
- Status: NO AR (PR #182, 30/12, traz os PRs #179 e #180 inteiros), pedido do dono, que escolheu publicar os dois
- O que mudou:
  1. Fases de São Paulo com parkour, furtividade opcional e cenário que quebra. Botijão de gás em cozinha, bar e depósito: tiro explode, fere quem está perto e quebra porta e vidro. Kit médico encostado na parede antes de cada chefe e nos prédios. Telhados da fase 3 em alturas, com vãos. Gente da Galeria e a família do Butantan em cena (`f.povo`). Carro da frente do monotrilho e barra de vida da Vanda. Minhocão com gente fugindo na frente do Marcos e postes que caem junto com o trecho; estação do monotrilho com bilheteria e catraca. Fase 6 (Dimo) passou para a arte nova, no escuro. Falas do Marcos, da Duda e do Juninho dentro das fases com voz (22). Vagão 4 do monotrilho com os voluntários, que vão embora junto quando o engate solta. Troca de fase com tela preta e o nome da próxima (antes o menu do jogo piscava). Botão FOCO do celular no mesmo papel dos outros. No controle, LB segura o Foco nas fases de SP. Boteco e posto entráveis na Marginal; a fuga do Minhocão atravessa um apartamento. Chefes do meio com luta própria (`noir/blocos-meio.js`): Wesley, Dona Creuza, Gérson, Meireles, Agente 001 e Seu Anésio, com aviso antes do golpe e segunda forma na metade da vida; **o corpo deles é provisório**, usa zumbi e soldado que o jogo já tem. Terminar uma fase abre a próxima e a lista ganha CONTINUAR (`localStorage` `qz_sp_fase`). **Fase beta: só as contas do David e do Diego entram** (o servidor decide, `sampa_livre`). Elas veem o botão SÃO PAULO (BETA) no menu, ou usam `#fases` e `#sp`. Jogador comum e quem está sem conta não veem o botão e recebem um aviso se tentarem o endereço. O menu e a campanha do Rio não mudam.
  2. Cidade em pixel art: fachada que some ao entrar, janela com a cidade ao fundo, neons com defeito, outdoors, e luz de dia, tarde e noite.
  3. Zumbi sai de porta só em ambiente interno; na rua, do bueiro, do beco ou da lateral. Do Minhocão em diante há gente do FBP infectada.
  4. Luta final contra o JUÍZO em cinco tempos. O corredor de metal amassa, a parede do apartamento afunda e o chão racha.
  5. Acessórios da cabeça (noir/atelie.js): chapéu acompanha o volume do cabelo, e cabelo muito grande vai prensado no tamanho da cabeça. Máscaras cabem entre o nariz e o queixo. Fone de arco deita para trás. As quatro toucas viraram sailor, no corte da do Dimo. Joelheira subiu para o joelho.
  6. O CÉU (11C): Marcos e a metralhadora ficam dentro do helicóptero. Os dois rotores giram. Tiro inimigo marca a lataria, quebra os vidros e o motor solta fumaça e pega fogo. Helicópteros e caças ganharam tamanho real, também na fuga (11B) e na luta final (12).
  7. A queda (11C): cena nova dos paraquedas. Os resgatados pulam, Dimo e Norduk ficam, e o Dimo chuta o Marcos para fora. As falas novas ainda não têm voz.
- Arquivos principais: noir/blocos.js, blocos-sp.js, blocos-arte.js, blocos-chefe.js, blocos-neon.js, parkour.js, ator.js; noir/pecas/etapas/sp-*.png; regras em noir/docs/REGRAS-DE-ARTE.md
- SQL: supabase/migrations/v30_49_sampa_beta.sql — APLICADO em 2026-12-30, antes de mesclar (conferido: três contas na lista, as duas do dono e a do Diego; outros jogadores e admins fora da lista não entram; jogador não lê nem escreve na lista)
- Ajustes na conferência: 1) os endereços `#arena` e `#furtivo` abriam duas fases do beta para qualquer jogador; agora passam pela mesma porta (SAMPA.entra). 2) `#fases1`, `#fases2`... com número não abria; agora abre. 3) Os 776 prints em PNG de production/ foram recomprimidos sem mudar um pixel (142 MB a menos), porque o site estava no limite de 1 GB: agora tem uns 890 MB.
- Conferido: porta do beta (sem conta, jogador, admin fora da lista, conta da lista, saiu da conta), 6 fases no PC e 2 no celular simulado abrindo sem erro, acessórios antes e depois, capítulo 1 por robô, sem internet, memória do celular igual à da v30.47 e tools/qa/multi.js --rapido --sem-chefes com dois jogadores (só as 5 falhas que já existem na main). Prints em production/qa/evidence/sampa-beta-v30.49/
- Versão: QZ_VERSION 30.49, CACHE qz-v30.49 (era 30.46 antes de juntar a v30.47)
- Pendências / cuidados: Nas fases, só Marcos, Duda e Juninho têm voz. As vozes do Dimo serão gravadas pelo próprio Diego. Falta o ok do amigo que inspirou o Norduk antes de abrir para todos. O beta só existe jogando sozinho. Falta ligar as fases ao menu da campanha. Para incluir conta, o comando está no topo da migração; não há lista de contas no código. A trava é da tela: os arquivos das fases são públicos como o resto do jogo. Em localhost a porta fica aberta para montar e testar. Não testado em celular.

### v30.48 — 2026-12-29 — primeiro arco da campanha revisado (falas, chefes calados na luta, volta da Sheila)
- Quem: amigo (Diego / dimosu)
- Status: NO AR (PR #182, 30/12, junto com a v30.49), pedido do dono
- O que mudou:
  1. Falas da campanha mais diretas, sem repetir o que a cena já mostra.
  2. Chefe não conversa durante a luta. Fica só o aviso do Cláudio, "A água tá subindo."
  3. Metrô: a fala das peças que faltam no painel voltou (outra fala com a mesma chave apagava ela).
  4. Lapa: a Sheila Pedágio volta para ajudar quem recebeu o capacete de volta na avenida.
  5. Vozes novas de Marcos, Duda, Rafael, Juninho e Toninho: 1.419 falas do jogo e dos filmes, com a boca e o som dos 41 filmes refeitos no tempo delas.
     Em 30/12 entraram também Luana, Dona Lúcia, Dr. Otávio, Seu Tião, Seu Ademir, Seu Moacir, Elias, Capitão, Cláudio, Seu Nilton, Maquinista e Dona Neném (mais 556 falas, aprovadas de ouvido pelo Diego).
     Todas as gravações passaram por limpeza de ruído. Nos filmes, cada fala ganhou o som do lugar (van, cabine do metrô, estação, quarto, adega, galpão, quadra, rua, morro aberto) e a distância da câmera. Trilha e ambiência dos filmes são as mesmas.
  6. Lapa, final: confronto novo entre Marcos e Rafael, e o chamado de São Paulo toca também no final triste (`lapa.gancho`).
  7. Metrô: quem chega sem registro do posto naquele aparelho consegue soltar o Ralph. Só fica sem alicate quem saiu do posto sem ele.
- Arquivos principais: tools/patches/v30.45-primeiro-arco.js; noir/roteiro.js, duvida.js, luta.js, estilos.js, etapas.js, viagem.js, conta.js
- Ajuste na conferência: na cena final da Lapa, apertar PULAR mais de uma vez voltava ao começo do plano e a cena não andava; agora adianta até a hora de segurar a mão (noir/cine/joga.js).
- Conferido: os 41 filmes desenhados sem erro, os 7 capítulos por robô, cenas no PC e no celular simulado, van no celular simulado, sem internet, troca de versão, e tools/qa/multi.js --rapido --sem-chefes com dois jogadores (as 5 falhas que já existem na main e o balanço da roupa, que falha às vezes). Vozes não foram ouvidas; não testado em celular de verdade.
- SQL: nenhum
- Versão: QZ_VERSION 30.48, CACHE qz-v30.48 (era 30.45 antes de juntar a v30.47)
- Pendências / cuidados: O narrador e os personagens de participação curta continuam com a voz antiga, só limpa. Fala reescrita sem gravação nova fica muda, porque a voz é ligada ao texto exato. As vozes do Dimo serão gravadas pelo Diego. `cine.js` estica o plano quando a voz é mais longa que ele (`estica`). `noirSheila` é campo novo guardado na conta (noir/conta.js). O item `meio` de uma missão agora aceita função.

### v30.47 — 2026-12-29 — missão primeiro: começou a missão, a onda vem na hora; sem missão, ADIANTAR em qualquer rodada
- Quem: dono (thread "Liberar adiantar rodada sempre")
- Status: NO AR (PR #181, 29/12), publicado a pedido do dono
- O que mudou: corrige a regra da v30.44. 1) Com missão da campanha esperando, ou alguém chamando no rádio, o botão ADIANTAR some, e a tecla N e o controle dizem o que falta fazer. 2) Começou a missão (pegou a peça, segurou AÇÃO no primeiro ponto, ligou o gerador, chegou em quem chamou), a onda vem na hora e a missão segue durante a horda. 3) Fora isso, ADIANTAR vale em toda pausa, também na seguinte com a missão já começada. 4) Terminar a missão numa pausa seguinte não come mais o tempo da loja.
- Exceções da onda 14, porque a onda 15 abre a parte final: a horda que vem ao começar é a RODADA EXTRA; na Adega, a chave e a bateria seguram até ligar o gerador e entregar no rádio. Parte da onda 7 ainda aberta na 14 volta a segurar.
- Online: o botão some para os dois, e qualquer um que comece a missão solta a onda dos dois. Sem missão, todos precisam estar prontos, como antes. O estado da missão ganhou mais um campo no fim (rodada extra).
- Arquivos principais: tools/patches/v30.47-missao-primeiro.js (pausaPresa, HIST.X.comecou, comecou no MIS); noir/hud.js, toque.js, radio.js, motivos.js; QA tools/qa/adiantar.js e tools/qa/multi.js --so-adiantar [--cap=copa]; prints production/qa/evidence/missao-primeiro-v30.47/
- SQL: nenhum
- Versão: QZ_VERSION 30.47, CACHE qz-v30.47 (30.45 e 30.46 são os PRs #179 e #180, do Diego, ainda em rascunho: quando entrarem, precisam de número maior e de rodar monta.js)
- Pendências / cuidados: botão novo que comece a onda deve olhar `pausaPresa()`. Missão nova que segura a pausa precisa chamar `comecou` na primeira ação. Não testado em celular nem com controle de verdade. tools/qa/multi.js --rapido --sem-chefes: as 5 falhas que já existem na main; o balanço da roupa falha às vezes nas duas, e o tiro da DRAGUNOV falhou em 1 de 2 rodadas desta versão.

### 2026-12-29 — menu de jogar na página principal: web, Windows, iPhone e Android (sem versão de jogo)
- Quem: dono (thread "Refazer o site no visual noir")
- Status: NO AR (PR #178, 29/12), pedido do dono
- O que mudou: **nada no jogo.** Os botões JOGAR da página levam para https://quebradaz.github.io/jogar.html, com JOGAR AGORA PELA WEB, o download para Windows e o passo a passo para pôr o jogo na tela do iPhone e do Android. O aparelho de quem abriu vem marcado e, no celular, em primeiro.
- Arquivos principais: site/jogar.html, site/jogar.css; site/index.html e site/conta.html (botões); QA tools/qa/site.js <saida> --so=jogar; prints production/qa/evidence/site-noir/*-16-jogar-*.jpg e *-17-passos-*.jpg
- SQL: nenhum
- Versão: não muda
- Pendências / cuidados: botão JOGAR novo na página aponta para jogar.html (o teste confere). O instalador aparece em dois lugares, #pc e jogar.html: mudou tamanho ou nome, trocar nos dois. Saiu app na Play Store: trocar o passo a passo do Android pelo link. Passos não testados em iPhone nem Android de verdade.

### v30.44 — 2026-12-29 — ADIANTAR ONDA em qualquer rodada, com botão também no PC
- Quem: dono (thread "Liberar adiantar rodada sempre")
- Status: NO AR (PR #177, 29/12), publicado com ok do dono
- O que mudou: 1) O aviso do PC era "COMEÇA EM 20 · N ADIANTA" (a tecla N) e parecia "não adianta". Agora há um botão ADIANTAR ONDA embaixo do número da onda, com a tecla ao lado; N e o controle continuam valendo. 2) O botão funciona em toda pausa. Antes ficava preso com missão da campanha aberta, e sumia do celular durante o chamado no rádio. 3) Adiantou com missão aberta: ela continua aberta e não para mais o relógio nas pausas seguintes. A parte final, da onda 15, substitui a da onda 14 se ela não tiver sido feita. 4) Sem tocar no botão, tudo como antes: a horda espera a missão. No meio da onda não há o que adiantar.
- Online: todos precisam estar prontos, como antes. **Corrigido:** o voto do convidado contava também como voto do anfitrião, e ele sozinho começava a onda dos dois. A missão adiada vai pela rede (último campo do estado em HIST e MIS).
- Arquivos principais: tools/patches/v30.44-adiantar.js (skipPause, HIST.adia); noir/hud.js, rua.js (#nhPula), toque.js, motivos.js (pula), checkpoint.js; QA tools/qa/adiantar.js <saida> [--celular] [--so=inf,adega,lava,...] e tools/qa/multi.js <saida> --so-adiantar; prints production/qa/evidence/adiantar-v30.44/
- SQL: nenhum
- Versão: QZ_VERSION 30.44, CACHE qz-v30.44 (a 30.43 é o PR #168; para renumerar: `node tools/patches/v30.44-adiantar.js index.html 30.XX` sobre o index da main, e depois monta.js)
- Pendências / cuidados: `skipPause(1)` é o fim do relógio e respeita a missão; `skipPause()` é a pessoa adiantando e passa sempre. Não testado em celular nem com controle de verdade. tools/qa/multi.js --rapido --sem-chefes: as mesmas 5 falhas da main (tiro novo nos dois, troca de fase e espinhos do Observador, 2 "sem erro de página"). tools/qa/historia.js e capitulos.js foram ajustados à regra nova, mas capitulos.js já não passa do quadrinho antigo, que não existe mais.

### v30.42 — 2026-12-29 — o cenário ganhou vida: bichos, mato no vento, efeitos refeitos e corpos que caem com física
- Quem: dono (thread "Instalar Effekseer e Jolt Physics")
- Status: NO AR (PR #176, merge ef81d2c, 29/12)
- O que mudou, do jeito que o jogador percebe:
  1. **Corpos:** zumbi e personagem caem com peso, dobram nas juntas, rolam da escada e param deitados. Explosão joga longe e chute empurra. Usa a biblioteca Jolt Physics.
  2. **Bichos:** rato, barata, pombo, gato, morcego, mariposa, mosca, vaga-lume, urubu e siri, cada um no seu lugar e hora. Fogem de tiro, explosão e de quem corre.
  3. **Roupa:** capa, saia, casaco, corrente e pluma, que já balançavam com o andar e o vento, agora também voam com a explosão (noir/balanco.js).
  4. **Mato e panos:** capim novo, planta, árvore e varal balançam com o vento do clima e com quem passa.
  5. **Clima de medo:** vultos de zumbi com olho vermelho nos telhados, helicóptero com holofote, curto na fiação e pó no facho das lâmpadas.
  6. **Efeitos refeitos:** tiro, bala na parede, explosão, fogo, sangue, morte, poeira e passo, com luz própria.
  7. **Online:** o clarão do tiro do parceiro, que não aparecia na mão dele, agora aparece.
- Dano, vida, preço, ondas e física do jogador não mudam. Os vultos e os bichos são só cenário: ninguém ataca nem leva tiro.
- Online: nada novo vai pela rede. Cada aparelho mostra os seus bichos e a sua queda; tiro, granada e morte já chegavam e agora usam os efeitos novos (checagem nova em tools/qa/multi.js).
- Peso: sem morte na tela, igual à v30.40 no teste. Com 8 corpos caindo juntos, a conta por quadro foi de 0,9 para 3,1 ms neste computador; depois disso os tetos por aparelho baixaram. Nos dois níveis mais leves do celular vale a queda antiga.
- Arquivos principais: noir/tombo.js, noir/fisica.js, noir/natureza.js, noir/efeitos.js, noir/jolt/, noir/ponte.js; tools/patches/v30.42-vida.js; .claude/skills/jolt-physics, effekseer-vfx e vfx-review; QA tools/qa/tombo.mjs e tools/qa/vida.js; prints production/qa/evidence/vida-v30.42/
- SQL: nenhum
- Versão: QZ_VERSION 30.42, CACHE qz-v30.42 (a 30.41 é o PR #168, login com e-mail; para renumerar: `node tools/patches/v30.42-vida.js index.html 30.XX` sobre o index da main, e depois monta.js)
- Pendências / cuidados: **não testado em celular nem em placa de vídeo de verdade.** O jogo não abre arquivo do editor Effekseer: a skill serviu de guia de tempo e camadas. Os bichos são pixel desenhado no código, a pedido do dono, e a regra 32 de noir/docs/REGRAS-DE-ARTE.md pede arte do Codex: dá para trocar depois. A base sem internet subiu de 105 para 108 MB. **O repositório segue perto do limite de 1 GB do GitHub Pages;** production/ sozinha tem 476 MB. tools/qa/multi.js: só as falhas que já existem na main (espinhos e troca de fase do Observador, os 2 "sem erro de página", balanço da roupa). Como mexer: noir/CONTINUACAO.md, seção 3.

### 2026-12-29 — launcher do PC para baixar na página principal, quebradaz.github.io (sem versão de jogo)
- Quem: dono (thread "Refazer o site no visual noir")
- Status: NO AR (PR #175, 29/12), pedido do dono
- O que mudou: **nada no jogo.** A página ganhou a área BAIXE PARA O PC, com a tela do launcher, o botão do instalador do Windows, a versão para Linux e a explicação do aviso que o Windows mostra. Há atalhos no topo, na barra (No PC) e no rodapé.
- Arquivos principais: site/index.html (#pc), site/site.css, site/img/launcher.webp; QA tools/qa/site.js; prints production/qa/evidence/site-noir/*-15-pc.jpg
- SQL: nenhum
- Versão: não muda
- Pendências / cuidados: os botões apontam para releases/latest/download/ (Quebrada-Z-Setup.exe e Quebrada-Z.AppImage), então app novo publicado vale sozinho. **Não criar outro tipo de release neste repositório nem mudar o nome dos arquivos**, senão o botão quebra. A release v1.1.0 do launcher já está publicada desde 23/12. Conferido: o app publicado (Linux) baixou e abriu a v30.40; o .exe baixa inteiro e confere com o sha512, mas **não foi instalado num Windows de verdade**. O instalador não tem assinatura digital. Mudou o tamanho do instalador (122 MB) ou a cara do launcher: trocar no index.html e em launcher.webp.

### v30.40 — 2026-12-29 — história refeita com cenas dentro do jogo, chefes com golpes próprios, Briga de Vilão, roupa em camadas e a balconista do posto
- Quem: amigo (Diego / dimosu); conferido e publicado pelo dono (thread "Publicar o novo update do Dimo")
- Status: NO AR (PR #174, merge 5b2c7b7, 29/12, traz o PR #172 inteiro), pedido do dono
- O que mudou, do jeito que o jogador percebe:
  1. **Cenas:** as cutscenes da história foram refeitas no motor do jogo (2.5D em pixel art), com boca animada pela fala, vozes sintéticas, câmera e continuidade. Falas, plantio e motivo de cada vilão foram revistos.
  2. **Chefes:** cada um tem três conjuntos de golpes, trocados conforme a vida, e luta sem horda em volta. O Observador usa câmeras e drones que chamam a horda. Toninho e o agente 000 têm história nova. O clima de cada fase é fixo, e há a missão da Jurema.
  3. **Briga de Vilão:** minigame de luta 1x1 no menu, com dez vilões e o personagem do jogador, escudo, três rounds e segunda fase. A história libera os lutadores.
  4. **Vestiário:** dois espaços novos, POR CIMA e POR FORA, só para peça aberta; cortes, barbas e corte do Jaca novos; vento em roupa larga e cabelo longo.
  5. **Seringa de adrenalina:** se injeta sozinha no golpe que ia derrubar.
  6. **Posto da van sem fim:** a balconista aparece no mapa, animada, fumando ao lado do caixa. Entrou infectado na loja, ela pega a 12, atira, bombeia e recarrega; o que ela mata não dá dinheiro ao jogador. A loja foi repintada numa tela só, com produtos na prateleira e luz volumétrica.
  7. **Posto da história:** a balconista também está na conveniência do capítulo do posto e ajuda a limpar a loja. O balcão é novo nos dois modos. O tiro dela não machucava ninguém, porque o campo `casa` dela era lido como "dentro de outra casa"; agora se chama `lar`.
  8. **Cercas ao ar livre:** saiu o buraco escuro atrás das tábuas. Fica só a cerca, com a rua aparecendo entre elas, e os infectados chegam andando por trás. Vale para as ruas, a mata e o Corcovado; dentro de casa o buraco na parede continua.
  9. **Pneu em chamas na van:** o fogo ilumina a lataria e o asfalto e oscila. Só queima pneu que ainda tem borracha: furado ou no aro, não pega fogo.
  10. **Duas miras:** com uma arma em cada mão (coldre duplo ou Dobradinha), segurar o botão direito do mouse deixa a segunda arma no alvo clicado, e a primeira segue o cursor: dá para atirar para os dois lados. Se o alvo cai, a arma passa para o próximo zumbi daquele lado. Soltou o botão, as duas voltam ao cursor. Toque curto no botão direito continua sendo o golpe, e sem par de armas nada muda. Só no mouse: celular e controle seguem iguais. Fica em noir/duas-miras.js.
- Arquivos principais: noir/cine/ (cenas), noir/luta.js, noir/rinha*.js, noir/adrenalina.js, noir/arena.js, noir/porte.js, noir/portao.js, noir/duda.js, noir/cabelo.js, noir/gotica.js, noir/paredevan.js, noir/viagem.js; tools/patches/v30.40-camadas.js; noir/docs/ (roteiro, personagens e regras de cutscene: ler antes de mexer em cena)
- SQL: nenhum
- Versão: QZ_VERSION 30.40, CACHE qz-v30.40 (a 30.39 era o PR #168, ainda aberto: quando entrar, vira 30.41 ou mais)
- Ajustes antes de publicar: 1) arte e som das cenas novas (noir/cine/arte e som, uns 100 MB) saíram do download automático e descem junto com a história, no botão BAIXAR: base 105 MB (era 84 na v30.38; ia a 204) e história 241 MB. 2) As peças da van, do trem e do túnel entravam na memória do celular ao abrir o jogo; no celular agora só entram na primeira etapa: 181 para 113 MB de imagem na partida, igual à v30.38 (111). 3) Sem internet as cenas novas não abriam (os programas delas não iam para o aparelho): corrigido em tools/noir/offline.js e noir/offline-sw.js, com checagem nova em tools/qa/offline.js.
- Conferido: campanha inteira por robô, cenas, multi.js (só falhas já conhecidas e o limite visual do balanço da roupa, 1,85 para teto de 1,6), Briga de Vilão e van no PC e no celular simulado. Prints em production/qa/evidence/cenas-novas-v30.40/
- Pendências / cuidados:
  - **O repositório está em uns 1.023 MB, e o GitHub Pages aceita sites de até 1 GB:** antes de pôr mais arte ou som, tirar arquivo sem uso.
  - As roupas e skins dos vilões são liberadas no próprio aparelho, quando a pessoa zera a campanha. O servidor não conhece essas peças: o dono precisa decidir se elas entram no catálogo da conta.
  - Testado só em navegador no computador, com as telas 1280x720, 2560x1080 e 844x390. **Não testado:** celular de verdade, som de ouvido, e duas pessoas online em aparelhos diferentes.
  - Os efeitos da Briga de Vilão usam o Super Pixel Effects Gigapack, de Will Tice / unTied Games (crédito obrigatório). O pacote original não pode entrar neste repositório.

### 2026-12-29 — regra: consultar as skills antes de construir (sem versão de jogo)
- Quem: dono (thread "Montar pacote de skills para Dimo")
- Status: NO AR (PR #173, 29/12), pedido do dono
- O que mudou: **nada no jogo.** Todo Claude que abrir este repositório passa a carregar uma regra com a tabela de áreas (física, desempenho, personagem, skins, lore, bugs, mapas, som, menus) e a skill de cada uma: abrir a skill antes de construir e dizer no fim quais usou. Entra também a skill `lore-e-personagens`, escrita por nós, porque não havia nenhuma de história.
- Arquivos principais: .claude/rules/quebrada-z-game-dev-skills.md; .claude/skills/lore-e-personagens/; docs/CONTEXTO-QUEBRADA-Z.md
- SQL: nenhum
- Versão: não muda (QZ_VERSION e CACHE iguais aos da main)
- Pendências / cuidados: as nossas regras (registro, contexto, noir/CONTINUACAO.md) valem acima das skills. Skill nova no repositório = linha nova na tabela. jolt-physics, effekseer-vfx e vfx-review já estão na tabela e entram com a física nova (branch claude/project-thread-k9ndj4). O pacote para instalar fora do repositório (Quebrada-Z Game Dev Skills) usa o mesmo nome de arquivo e não sobrescreve esta regra.

### 2026-12-28 — música na página de apresentação, quebradaz.github.io (sem versão de jogo)
- Quem: dono (thread "Refazer o site no visual noir"), que mandou a faixa e disse que tem autorização
- Status: NO AR (PR #171, 28/12), pedido do dono
- O que mudou: **nada no jogo.** A página toca "Se Pá (Versão Drum n' Bass)", de Beip, Claudinho Brasil e Triz, com botão MÚSICA na barra e crédito no rodapé. Começa no primeiro toque da pessoa (o navegador não deixa antes), cede para a abertura e para o trailer, para com a aba escondida e lembra quem desligou.
- Arquivos principais: site/musica.js, site/musica/se-pa.m4a (2,9 MB, só baixa quando toca), site/site.css; QA tools/qa/site.js <saida> --so=musica; prints production/qa/evidence/site-noir/*-13-musica.jpg e *-14-credito.jpg
- SQL: nenhum
- Versão: não muda
- Pendências / cuidados: **para tirar a música:** apagar a linha do musica.js no index.html e a pasta musica/, aqui e no repositório quebradaz.github.io. O arquivo recebido estava sem o cabeçalho e não abria em navegador; foi refeito sem cortar nada, 10 dB mais baixo. Não testado em iPhone de verdade.

### v30.38 — 2026-12-27 — online responde mais rápido e a partida continua quando a internet falha
- Quem: dono (thread "Melhorar ping e conexão do online")
- Status: NO AR (PR #170, 27/12), publicado com ok do dono
- O que mudou: **vale para todas as partidas online.** 1) O parceiro e os zumbis aparecem com menos atraso e quase sem trancos. No teste com internet parecida com 4G: de 160 para 120 a 140 ms de atraso e de 20% para 4% de quadros com tranco. 2) A sala conecta em 1,3 s (antes 3 s). 3) Caiu a conexão direta: em 2,5 s a partida segue pelo servidor, e o jogo tenta a direta de novo até voltar (antes ficava parado até 10 s e desistia depois de 3 tentativas). 4) Troca de Wi-Fi para 4G é percebida na hora. 5) Tiro, compra e porta feitos durante a queda chegam depois, na ordem e uma vez só. 6) Quem ficou sem internet ou com o jogo em segundo plano por até uns 35 s volta para a mesma partida, e quem passou disso também pode voltar enquanto ela existir. 7) Um parceiro com internet ruim não deixa mais a dos outros lenta.
- O número do ping na tela muda pouco: ele é a distância e a internet de cada um. O que diminuiu foi o atraso que o jogo punha por cima.
- Arquivos principais: tools/patches/v30.38-conexao.js + tools/patches/v30.38-conexao/ (rede.js = canais, foto.js = foto da partida e movimento); QA tools/qa/conexao.js <saida> [--so=ping,ordem,corte,troca,volta,servidor,sinal,parado] [--antes] [--outro=pasta, para versões misturadas]; medidas em production/qa/evidence/conexao-v30.38/
- SQL: nenhum
- Versão: QZ_VERSION 30.38, CACHE qz-v30.38 (a 30.37 é o PR #168; para renumerar: `node tools/patches/v30.38-conexao.js index.html 30.XX` sobre o index da main, e depois monta.js)
- Pendências / cuidados: **não testado em celular nem em rede de verdade**, só com internet imitada. Versão antiga e nova jogam juntas (testado nos dois sentidos), sem o reenvio. Pelo servidor o plano grátis do Supabase aceita 100 mensagens por segundo somando todas as salas, e uma sala usa 54: duas salas assim ao mesmo tempo passam do teto. Não há TURN: em rede que bloqueia a conexão direta, a partida vai sempre pelo servidor. Mensagem nova na rede: usar `send(para, msg)` (chega sempre, em ordem) ou `send(para, msg, true)` (pode se perder, para o que é refeito toda hora). **Campo novo em zumbi: conferir antes em noir/ se o nome está livre** (`_nr` é o corpo desenhado). tools/qa/multi.js: as mesmas falhas da main, com dois e com três jogadores.

### v30.36 — 2026-12-27 — jogo mais leve em iPhone e Android, e abre em celular antigo que ficava sem imagem
- Quem: dono (thread "Otimizar jogo para qualquer celular"), que pediu para o jogo rodar bem em qualquer telefone
- Status: NO AR (PR #169, 27/12), publicado com ok do dono
- O que mudou: **só no celular; no computador nada muda.** 1) O desenho leve da v30.30, que era só do celular de entrada, agora vale também para iPhone e Android médio, e para MÉDIA e BAIXA em qualquer celular. No teste que imita o iPhone 11: de 1.998 para 309 comandos de vídeo por quadro. 2) Celular antigo cuja placa não grava cor de ponto flutuante abria a partida sem imagem nenhuma: agora joga. 3) Menos memória de imagem: uns 124 a 137 MB para 107 a 111 MB. 4) Mais um nível de emergência, abaixo da BAIXA de antes, para quem ainda não aguentar. 5) O Galaxy A54 e parecidos começam na MÉDIA; antes o jogo os tratava como topo de linha. 6) O preparo do desenho só compila o que o aparelho vai usar.
- A imagem: luz, cone de poste, neblina, chuva, fogo e brilho continuam. O fundo fica mais nítido, sem o desfoque e sem o grão. Celular topo de linha e quem escolhe ALTA continuam no desenho completo, e descem sozinhos se não aguentar.
- Online: nada vai pela rede; cada aparelho usa o seu nível. tools/qa/multi.js --rapido: sala, mapa e chefes sem falha; no resto, só as 4 falhas que já existem na main (Observador, espinhos e os 2 "sem erro de página").
- Arquivos principais: noir/motor.js (olhaPlaca, GU/UL, prog, prepara), noir/leve.js, noir/boneco.js; tools/patches/v30.36-qualquer-celular.js; QA tools/qa/aparelhos.js <saida> [--so=go,a05,a54,se,ip11,ip15,s24] [--raiz=outra pasta]; prints production/qa/evidence/celulares-v30.36/
- SQL: nenhum
- Versão: QZ_VERSION 30.36, CACHE qz-v30.36 (a 30.35 é o PR #168, login com e-mail; para renumerar: `node tools/patches/v30.36-qualquer-celular.js index.html 30.XX` sobre o index da main, e depois monta.js)
- Pendências / cuidados: **nada disto foi testado em celular de verdade.** Os 7 aparelhos são imitados com placa por software: serve para comparar versões, não diz quantos quadros o aparelho faz. Falta o dono jogar no iPhone e num Android. Se ainda pesar: pedir a última linha de AJUSTES. Shader que grava luz, ar ou brilho agora usa GU, UL, BG e BL; ver noir/CONTINUACAO.md, seção 3. tools/qa/travas.js tem 1 falha ("imagem que nunca chega não prende a cena") que já existe na main.

### 2026-12-27 — 24 skills de criação de jogos para os nossos Claudes (sem versão de jogo)
- Quem: dono (thread "Instalar skills de criação de jogos"), que mandou três prints do Instagram
- Status: NO AR (PR #167, 27/12), publicado com ok do dono
- O que mudou: **nada no jogo.** Entram em `.claude/skills/` 23 das 82 skills do awesome-gamedev-agent-skills (sensação de impacto, visual, desempenho, controle, som, câmera, fases, ondas, teste no navegador, Steam e outras) e a pixelcore (cenas, GIF e vídeo em pixel art). O Aseprite3D, do terceiro print, é extensão do programa Aseprite, não skill: não entra aqui, e o repositório dele não tem licença.
- Arquivos principais: .claude/skills/ (24 pastas novas); .claude/SKILLS-DE-JOGO.md (origem, commit e licença); regras de uso em docs/CONTEXTO-QUEBRADA-Z.md
- SQL: nenhum
- Versão: não muda (QZ_VERSION e CACHE iguais aos da main)
- Pendências / cuidados: são guias para qualquer jogo; **as nossas regras valem primeiro**: a pixelcore não substitui o motor de noir/. Pesam uns 21 MB no repositório, quase tudo da pixelcore, e não entram no que o jogador baixa.

### v30.34 — 2026-12-26 — tela de CONTINUAR A HISTÓRIA no fim do capítulo, e a história rende mais XP e XP do passe
- Quem: dono (thread "Criar tela de continuar na história")
- Status: NO AR (PR #160, 27/12), publicado com ok do dono
- O que mudou: **vale para todos os jogadores.** 1) Venceu o capítulo: depois de ITENS RECEBIDOS vem uma tela com o que a pessoa ganhou, quanto veio do bônus da história, a arte e a sinopse do próximo capítulo, e CONTINUAR A HISTÓRIA (ou VER RELATÓRIO, ou MENU). 2) CONTINUAR do menu também aparece para quem parou entre dois capítulos (antes só com checkpoint guardado). 3) A campanha rende 25% a mais de XP de nível e de XP do passe em toda partida, e o capítulo completo dá mais 250 XP e 100 XP do passe. Moedas não mudam. Exemplo com onda 15, 470 zumbis e 2 chefes: infinito 1.615 XP e 434 do passe; capítulo completo 2.269 e 643.
- Corrigido junto: cair e voltar do checkpoint abria outra partida no servidor, com o tempo zerado; a anterior ficava abandonada e vencer logo depois podia ser recusado ("rapido demais"), sem prêmio nenhum. Agora é a mesma partida, com o tempo dela. O relatório também prometia "+400 moedas" por capítulo, que o servidor nunca pagou: o texto saiu.
- Online: a tela e o bônus valem para todos. O anfitrião toca em CONTINUAR A HISTÓRIA e a sala vai para o próximo capítulo; o convidado toca em CONTINUAR COM A TROPA, volta para a sala e fica pronto sozinho. Checagens em tools/qa/continuar-multi.js.
- Sem conta (v30.33): a tela, o bônus de XP e o CONTINUAR do menu funcionam só no aparelho; nada vai ao servidor. Checagem: tools/qa/continuar.js <saida> --visita [--celular].
- Arquivos principais: tools/patches/v30.23-continuar.js; noir/continua.js (novo, window.CONTINUA); noir/checkpoint.js, noir/saida.js; QA tools/qa/continuar.js <saida> [--celular] [--tam=568x320] e tools/qa/continuar-multi.js <saida> index.html --rapido; tests/integration/historia-xp/run.sh; prints production/qa/evidence/continuar-v30.23/
- SQL: supabase/migrations/v30_23_historia_rende_mais.sql — APLICADO em 2026-12-27 com ok do dono, antes de mesclar (conferido no banco: 1,25, 250 e 100; visitante sem login não executa nada). O jogo anterior continua funcionando com ele.
- Versão: QZ_VERSION 30.34, CACHE qz-v30.34 (feita como v30.23 e renumerada: o Natal entrou antes, e depois a 30.24, a 30.26, a 30.27, a 30.30 e a 30.33; 30.25, 30.28 e 30.31 ficaram sem uso. Os arquivos guardam o número antigo: `node tools/patches/v30.23-continuar.js index.html 30.34` sobre o index da main)
- Pendências / cuidados: os números ficam em meta_config (story_mult, story_win_xp, story_win_pass) e, para quem joga sem conta, em CONFIG.meta.story: mudar nos dois. O limite diário do XP do passe por partida continua valendo. O último capítulo (LAPA) termina no relatório, sem próximo. **Visto e não mexido:** pelo código do servidor, vitória nos minigames BATTLE e DEFENSE é recusada, porque ele só aceita vitória na onda 20, e aí a partida não paga nada; não apareceu nenhum caso nos últimos 8 dias. Não testado em celular nem em dois aparelhos de verdade.

### v30.33 — 2026-12-27 — jogar sem conta, convite da sala por link e link com imagem no WhatsApp
- Quem: dono (thread "Atrair jogadores e vender mais")
- Status: NO AR (PR #164, merge f55510c, 27/12), publicado com ok do dono
- O que mudou: **vale para todos os jogadores.** 1) JOGAR SEM CONTA na tela de entrar: vai direto criar o personagem e, na volta, não pede para entrar de novo. O menu ganhou ENTRAR NA CONTA. Quem entra depois numa conta nova leva o que jogou; se a conta já tinha progresso, vale o dela, e a tela avisa. 2) SALA ONLINE: botões CONVIDAR (compartilhar do celular ou WhatsApp) e COPIAR LINK. Quem abre o link entra com o Google, cria o personagem se for novo e cai direto na sala. O código continua valendo. 3) O link do jogo mostra imagem, título e texto no WhatsApp e nas redes. 4) Dentro do Instagram, TikTok, Facebook e parecidos, onde o Google recusa o login, o jogo explica e oferece ABRIR NO CHROME (Android) e COPIAR LINK. 5) A loja mostra os pacotes de Z-Coin que o servidor cobra: mudar a tabela não precisa mais de versão nova.
- Online: continua pedindo conta. Conferido com dois jogadores, o convidado chegando pelo link (tools/qa/multi.js --so-sala). Nada novo vai pela rede da partida.
- Arquivos principais: tools/patches/v30.33-porta-aberta.js + tools/patches/v30.33-porta-aberta/porta.js (const VISITA: sala, preso, entra, convida); noir/menus.css (topo da sala numa linha); QA tools/qa/porta.js <saida> [--celular] [--tam=568x320] [--so=visita,conta,convite,fora,pacotes]; prints production/qa/evidence/porta-v30.33/
- SQL: supabase/migrations/v30_33_zcoin_tabela.sql — APLICADO em 2026-12-27 com ok do dono, que escolheu a tabela, junto com a publicação (conferido no banco: R$ 4,90 = 300, R$ 20 = 1.300, R$ 35 = 2.400, R$ 65 = 4.800; preço em reais não muda). A loja lê os números do servidor. Teste em tests/integration/zcoin/tabela.sh.
- Versão: QZ_VERSION 30.33, CACHE qz-v30.33 (a 30.31 é o PR #160 e a 30.32 fica para o PR #162; o patch aceita outro número: `node tools/patches/v30.33-porta-aberta.js index.html 30.XX`)
- Pendências / cuidados: **não testado em iPhone de verdade, nem dentro do Instagram e do TikTok de verdade, nem com a prévia real do WhatsApp** (só depois de publicar). O reconhecimento desses aplicativos é pela identificação do navegador, em `embutido` (porta.js): aplicativo que não se identificar cai no erro do Google como antes. O convite vale 30 minutos no aparelho (localStorage `qz_sala`); quem joga sem conta fica marcado em `qz_visita`. Ao levar o progresso, o servidor limita as moedas a 5.000 e o XP a 15.000 (meta_config). Sem conta o progresso fica só no aparelho, e ranking, amigos, passe, Z-Coin e recompensa diária seguem pedindo conta. Imagem do link: site/img/cartao.jpg, servida por https://quebradaz.github.io/img/cartao.jpg.

### v30.30 — 2026-12-26 — jogo bem mais leve em celular de entrada (Galaxy A05) e no gráfico BAIXA
- Quem: dono (thread "Otimizar pro Galaxy A05"), que relatou o jogo lagando no A05 (4 GB), mesmo no gráfico baixo
- Status: NO AR (PR #163, 27/12), publicado com ok do dono
- O que mudou: **celular de entrada no automático e qualquer celular em BAIXA; no computador e em celular melhor a imagem é a mesma.** 1) Um caminho de desenho mais curto. No teste que imita o A05, com 14 zumbis nos 7 mapas: de 1.083 a 4.522 comandos de vídeo por quadro para 240 a 326, e o trabalho da placa caiu para perto da metade. 2) BAIXA pesava mais que o automático: ficava presa num nível com alvo de 60 quadros. Agora também desce para o nível de 30 se o aparelho não aguentar. 3) Aparelho de uns 35 quadros voltava sozinho para o nível pesado e ficava preso nele: corrigido. 4) Processador: animação escondida do painel antigo não roda mais, letreiro e barra só mudam quando o número muda, e o eco dos sons é calculado uma vez, não uma vez por som.
- A imagem: sem o grão, um pouco mais nítida no fundo; luz, cone de poste, fumaça, chuva e brilho continuam.
- Corrigido junto: a frase do aviso de versão nova (QZ_NOTE) tinha sumido do index na limpeza da v30.27.
- Online: nada vai pela rede; cada aparelho usa o seu nível.
- Arquivos principais: noir/motor.js (desenhaLeve, agrupa, levePr), noir/leve.js (simples), noir/boneco.js (folhaDaVez), noir/hud.js, noir/ponte.js (PONTE.tela); tools/patches/v30.28-leve-a05.js; QA tools/qa/a05.js <saida> [--mapas=0,5] [--nivel=4] [--zumbis=26] [--raiz=outra pasta, para comparar]; prints production/qa/evidence/a05-v30.30/
- SQL: nenhum
- Versão: QZ_VERSION 30.30, CACHE qz-v30.30 (30.28 e 30.29 ficam para os PRs #160 e #162; o patch guarda o número antigo: `node tools/patches/v30.28-leve-a05.js index.html 30.30`)
- Pendências / cuidados: **não testado num A05 de verdade**; a placa do teste é por software e só serve para comparar versões, não diz quantos quadros o aparelho faz. **Agora há dois caminhos de desenho:** mudou shader de peça, luz, ar ou cor final em motor.js, mudar também no levePr(). Peça nova que use `MOTOR.desenha` com os campos de sempre já funciona nos dois. Como mexer: noir/CONTINUACAO.md, seção 3. Tamanho de tela em conta de todo quadro: PONTE.tela(), nunca innerWidth nem LW(). Se ainda pesar: pedir a última linha de AJUSTES.

### v30.27 — 2026-12-26 — saiu o menu antigo que ficava escondido e a loja de Z-Coin ganhou o visual do jogo
- Quem: dono (thread "Remover menu antigo e arquivos velhos")
- Status: NO AR (PR #161, 26/12, junto com a v30.26), publicado com ok do dono
- O que mudou: **vale para todos os jogadores.** 1) O código do menu antigo, das telas antigas de campanha e de fases e do estúdio de roupa antigo saiu do jogo: ninguém chegava mais nele, e era o que aparecia "bugado" quando faltava arquivo. 2) Visual novo no que ainda tinha cara antiga: pacotes de Z-Coin, MINHAS COMPRAS, LIMITE DE GASTO, aviso de pagamento, lista de bebidas da partida e editor da HUD. No celular o pacote de Z-Coin aparece inteiro com o preço. 3) HABILIDADES: a letra de MELHORAR dá para ler quando falta chip; saiu o CANCELAR, que não cancelava nada. 4) No computador saiu o botão de editar a HUD: ele mexia na HUD antiga, que não aparece mais. No celular continua.
- Preços, compras, limite e conta não mudam. Online: nada vai pela rede.
- Arquivos principais: tools/patches/v30.27-menu-antigo.js + pasta; noir/menus.css; tools/noir/css-morto.js (tira do CSS classe que ninguém usa) e tools/noir/css-coberto.js; prints production/qa/evidence/limpeza-v30.27/
- SQL: nenhum
- Versão: QZ_VERSION 30.27, CACHE qz-v30.27
- Pendências / cuidados: LOOK.open agora é só HABILIDADES: LOOK.open("title"). STUDIO guarda só o catálogo de peças e o painel da LOJA DO DIA; quem desenha roupa é ESTROUPA. Apagados: media/estudio, media/campanha/sampa.png, dois arquivos de media/a e tools/qa/sampa-em-breve.js (o cartão SAMPA APAGÃO de hoje é de noir/menus.js). tools/qa/monitores.js não fechava o estúdio de roupa e fotografava as telas seguintes atrás dele: corrigido. Já falhavam antes desta versão: tools/qa/adega.js (o mapa da Adega hoje é outro), tools/qa/historia.js (quadrinho antigo), "levantar o parceiro" no celular em tools/qa/coop-bots.js e as 4 falhas conhecidas do tools/qa/multi.js. Não testado em iPhone de verdade.

### v30.26 — 2026-12-26 — atualizar o jogo não mostra mais o menu e a HUD antigos
- Quem: dono (thread "Remover menu antigo e arquivos velhos"), que viu isso no iPhone na noite de 25/12, com três versões publicadas em 16 minutos
- Status: NO AR (PR #161, 26/12), publicado com ok do dono
- O que mudou: **vale para todos os jogadores.** O `index.html` é a base e quem veste menu, HUD e telas são os 87 arquivos de noir/. Se um atrasava, faltava ou vinha de outra versão, aparecia a base sem roupa, que é o "menu antigo". Agora: 1) uma capa nova, no visual do jogo, com barra de carregamento, fica até tudo chegar; 2) faltou arquivo, ou a página é velha e os arquivos são novos: abre de novo sozinho, até 5 vezes, e só então mostra o aviso com TENTAR DE NOVO; 3) cada página recebe só os arquivos da versão dela, conferidos pelo conteúdo; 4) internet lenta ou caída logo depois de atualizar abre a versão anterior inteira, até a nova terminar de baixar; 5) o aviso "Versão nova" ganhou o visual do jogo; 6) abrir o jogo bem na hora em que a versão nova terminava de se instalar podia deixar a página parada (repetido no teste): agora o service worker novo espera o jogo fechar.
- Online: nada vai pela rede.
- Arquivos principais: tools/patches/v30.26-arranque.js + pasta (window.ARRANQUE); noir/offline-sw.js, noir/offline.js; noir/versao.js (gerado por tools/noir/monta.js); QA tools/qa/atualiza.js <saida> [--celular] [--so=antiga,nova,mistura,falta,lento]; prints production/qa/evidence/atualizar-v30.26/
- SQL: nenhum
- Versão: QZ_VERSION 30.26, CACHE qz-v30.26 (a 30.25 é o PR #160, ainda aberto)
- Pendências / cuidados: **não testado em iPhone de verdade.** O que se viu no iPhone foi reproduzido no Chromium tirando ou atrasando um arquivo de noir/; qual deles falhou lá não dá para saber. O service worker só toma o lugar na hora (skipWaiting) se o de antes for de versão anterior à 30.26: não voltar a trocar com o jogo aberto. Na primeira passagem da versão antiga para esta, quem controla ainda é o service worker antigo; a capa já protege. Script novo de noir/ entra com `?v=` no index.html, como os outros, e já fica protegido. O caso "velho" do tools/qa/offline.js acusa diferença em `coins` (500 vira 900): acontece igual na v30.21, uma vez só.

### v30.24 — 2026-12-26 — no iPhone, os toques da partida ficam só com o jogo
- Quem: dono (thread "Corrigir travamentos do jogo"), que relatou: o jogo segue rodando, nenhum botão responde, e só volta ao puxar a barra de notificações ou bloquear a tela
- Status: NO AR (PR #158, 26/12), publicado com ok do dono
- O que mudou: 1) Na partida, todo toque é segurado pelo jogo. Antes os toques nos botões e no cenário sobravam também para os gestos do Safari (toque duplo, segurar, selecionar, arrastar), e são eles que podem prender os toques do aparelho. 2) Botão que some com o dedo em cima não deixa mais nada apertado. 3) Sem dedo na tela, nada continua apertado. 4) AJUSTES, linha do fim: diz como estavam os toques na última vez que a pessoa saiu do jogo no meio da partida (só no aparelho).
- PC e controle: nada muda. Online: nada novo vai pela rede.
- Arquivos principais: tools/patches/v30.22-toque-firme.js; noir/caixa.js; QA tools/qa/toque-firme.js <saida>; resultado em production/qa/evidence/toque-firme-v30.22/
- SQL: nenhum
- Versão: QZ_VERSION 30.24, CACHE qz-v30.24 (feita como v30.22 e renumerada: a 30.23 é a do Natal; os arquivos guardam o número antigo: `node tools/patches/v30.22-toque-firme.js index.html 30.24`)
- Pendências / cuidados: **o defeito não foi reproduzido** (só acontece no iPhone); a causa é a mais provável, não confirmada. No teste, 24 levas de toques com troca de rodada nunca prenderam o nosso lado, nem antes da mudança, o que aponta para o Safari. Se voltar: pedir print do fim de AJUSTES. "Último toque" de muitos segundos = o aparelho parou de mandar. Botão novo na partida: pôr dentro de um dos blocos de TC_JOGO (index.html); o click dele é mandado pelo jogo (cliqueNosso, isTrusted falso). Parte da partida que precise rolar com o dedo fica fora de TC_JOGO. tools/qa/multi.js --rapido: só as 3 falhas que já existem na main.

### v30.23 — 2026-12-26 — presentes de Natal: gorro, skin PAPEL DE PRESENTE e ROJÃO 12 TIROS na loja
- Quem: dono (thread "Criar presentes de Natal do jogo")
- Status: NO AR (PR #159, 26/12), pedido do dono
- O que mudou: **vale para todos os jogadores.** 1) Quem entrar na conta até 30/12 vê um pop-up no menu e resgata dois presentes: o GORRO DE NATAL (peça nova, que balança) e a skin PAPEL DE PRESENTE, animada, nas 40 armas. No mesmo pop-up dá para vestir o gorro e usar a skin em todas as armas. Fechou sem pegar: aparece de novo na próxima vez que abrir o jogo, e o ARMÁRIO tem RESGATAR. 2) O ROJÃO 12 TIROS, que só saía na geladeira, fica à venda na LOJA DA QUEBRADA > ESPECIAIS por R$ 6.000 (dinheiro da partida) até 1º de janeiro. Depois volta a sair só na geladeira.
- Os dois presentes não se vendem: quem não pegar a tempo não vê mais. O "Gorro do Papai Noel" antigo, de 500 moedas, continua na LOJA.
- Online: o parceiro vê o gorro (mensagem "lk"), a skin nas 40 armas ("wsk") e o rojão; nada novo vai pela rede. Checagens novas em tools/qa/multi.js --so-sala.
- Arquivos principais: tools/patches/v30.23-natal.js + tools/patches/v30.23-natal/ (natal.js = window.NATAL, skin.js, natal.css); tools/noir/roupas150/chapeus.py (`natal`); QA tools/qa/natal.js <saida> [--celular] [--tam=568x320] [--so=janela,armas,jogo] e tests/integration/natal/run.sh; prints production/qa/evidence/natal-v30.23/
- SQL: supabase/migrations/v30_23_natal.sql — APLICADO em 2026-12-26 com ok do dono, antes de publicar (conferido: presente aberto até 30/12 23h59 de Brasília, RLS ligada, visitante sem login não executa nada)
- Versão: QZ_VERSION 30.23, CACHE qz-v30.23 (a 30.22 é o PR #158, ainda aberto: se ele entrar depois, precisa virar 30.24 ou mais)
- Pendências / cuidados: **a data do presente fica no servidor** (gift_events.ends_at, comandos no começo da migração); a do rojão, em CONFIG.natal.rojao (preco, fim, ate), porque o dono disse "1 de dezembro" e entendemos 1º de janeiro. Outro presente por data = linha nova em gift_events, mas o desenho do pop-up é o de Natal. `wsk_todas_presente` é uma marca só que vale em todas as armas (ARM.tem). Não testado em iPhone de verdade.

### 2026-12-26 — a página de apresentação passa para o endereço principal, quebradaz.github.io (sem versão de jogo)
- Quem: dono (thread "Refazer o site no visual noir"), que pediu a página na raiz, antes do /game
- Status: NO AR (PR #157, 26/12), pedido do dono
- O que mudou: **nada no jogo.** https://quebradaz.github.io/ mostra a página noir no lugar do site antigo de novembro, e /game/site/ leva para lá. Ranking e Minha conta (entrar com o Google, estatísticas, foto no ranking, excluir a conta) foram refeitos no visual novo em https://quebradaz.github.io/conta.html. O endereço antigo quebradaz.github.io/#conta, usado na ficha da Play Store para excluir conta, continua valendo.
- Saíram da página: novidades das versões 26 a 28, vídeos e guia antigos. imprensa.html e os vídeos dela continuam no ar, ainda com o visual antigo.
- Arquivos principais: site/ (novos conta.html, conta.css, conta.js); tools/site/publica.js; QA tools/qa/site.js <saida> [--so=conta]; prints production/qa/evidence/site-noir/
- SQL: nenhum
- Versão: não muda
- Pendências / cuidados: **mexer sempre em site/ deste repositório e depois rodar `node tools/site/publica.js <clone de quebradaz/quebradaz.github.io>`** e abrir PR lá. O login do Google volta para a raiz do endereço e o começo do index.html leva para conta.html: não tirar aquele trecho. Conta e exclusão testadas com servidor de mentira; falta entrar com uma conta de verdade e testar em iPhone.

### v30.21 — 2026-12-25 — o som não corta nem engasga mais com a tela cheia
- Quem: dono (thread "Corrigir travamentos do jogo"), que relatou no iPhone o áudio cortando e engasgando na hora da ação
- Status: NO AR (PR #154, 25/12), publicado com ok do dono
- O que mudou: **vale para todos os jogadores.** Com muito tiro e muito zumbi na tela o som acumulava trabalho até engasgar. 1) Cada som é solto da mesa assim que termina (antes ficavam todos ligados até o navegador limpar, uns 40 por segundo). 2) O volume só é mexido quando muda de verdade: de umas 245 ordens por segundo, que nunca saíam da fila, para 8 a 15. 3) A saída não passa mais do limite: antes estourava (pico 1,16 a 1,27) e isso já chiava. 4) Tiro cortado pelo tiro seguinte some suave, sem estalo. 5) Várias explosões seguidas não abafam mais tudo de novo a cada uma. 6) Celular: eco leve e até 24 sons ao mesmo tempo (passo de zumbi, cápsula e som distante param em 14). **PC:** eco completo, como antes. 7) Com internet lenta a música podia ficar muda até o próximo toque, que religava todas as trilhas de uma vez: corrigido.
- A VAI FALAR COM DEUS abria um segundo aparelho de som só dela; agora usa o do jogo.
- Online: nada novo vai pela rede. Os sons do parceiro passam pelo mesmo caminho.
- Arquivos principais: tools/patches/v30.18-audio.js; noir/viagem.js, cinema.js, menusom.js; QA tools/qa/audio.js [index.html] [segundos] (celular e PC, 1 min); resultado em production/qa/evidence/audio-v30.18/
- SQL: nenhum
- Versão: QZ_VERSION 30.21, CACHE qz-v30.21 (feita como v30.18; a 30.20 é o PR #156. Os arquivos guardam o número antigo: `node tools/patches/v30.18-audio.js index.html 30.21`)
- Pendências / cuidados: **não testado em iPhone de verdade.** Que seja a causa do engasgo dele é o mais provável, não confirmado (bate com um defeito conhecido do Safari: https://bugs.webkit.org/show_bug.cgi?id=222098). Regras para som novo: som de um toque só chama `SFX.solta(fonte, ...nós)`; volume mexido por quadro só por `SFX.mira(param, valor, tempo)`; saída nova liga em `SFX.fim`, nunca em ctx.destination; não criar outro AudioContext. Som que enfeita entra em ENFEITE, para ceder lugar no celular. tools/qa/multi.js --rapido: só falhas que já existem na main (robô que vira aliado falhou uma vez e passou sozinho; chefe preso na parede e os 2 "sem erro de página").

### v30.20 — 2026-12-25 — rádio com as missões e mapa interativo no lugar do Okia
- Quem: dono (thread "Criar rádio de missões e mapa"), que pediu para esquecer o Nokia e ver as missões no rádio pelo qual os personagens falam com o protagonista
- Status: NO AR (PR #156, 25/12), publicado com ok do dono
- O que mudou: **vale para todos os jogadores.** O celular antigo (Okia) saiu. No lugar: 1) RÁDIO: o walkie-talkie com o rosto de quem pediu a missão, o que fazer agora, a lista do capítulo e os desafios com o prêmio. 2) MAPA: a fase inteira com o cenário de verdade, para arrastar, dar zoom (pinça, roda, + e -) e tocar nas coisas: loja, portas com preço, bebidas, armas, geladeira, upgrade, janelas, zumbis e parceiros. Tocar em um tipo leva ao mais perto; MARCAR faz a seta da partida levar até lá, e a marca some ao chegar. 3) CONVERSAS: as últimas 40 falas, com OUVIR quando há voz gravada. 4) FICHA: números da partida e bebidas.
- Como abre: M no PC, botão RÁDIO no celular, touchpad no controle (VIEW segurado no Xbox). No celular o papel da missão no canto encolhe depois de lido.
- Online: a marca aparece para os parceiros no mapa e no cenário, com aviso; o jogo segue com o rádio aberto (a vida fica à vista) e ele fecha se a pessoa cair. O botão das frases rápidas, que se chamava RÁDIO, agora é FRASES. Quem estiver em versão antiga não vê a marca.
- Corrigido junto: a página MAPA do Okia dava erro na Adega (4 cômodos); noir/papel.js e noir/eu-cena.js estavam sem `?v=` e podiam ficar velhos no aparelho.
- Arquivos principais: tools/patches/v30.18-radio-mapa.js; noir/radio.js (window.RADINHO); noir/mapas/*.webp por tools/noir/mapas.js; noir/guia.js, toque.js, hud.js, ponte.js (portaX); QA tools/qa/radio.js <saida> [--celular] [--tam=568x320] e tools/qa/multi.js --so-mapa; prints production/qa/evidence/radio-mapa-v30.18/
- SQL: nenhum
- Versão: QZ_VERSION 30.20, CACHE qz-v30.20 (feita como v30.18 e renumerada: a 30.18 é o PR #154, do som, que ainda não entrou e precisa virar 30.21 ou mais, e a 30.19 é a câmera e a HUD; os arquivos guardam o número antigo)
- Pendências / cuidados: **mudou o cenário ou a largura de uma fase: refazer a imagem com `node tools/noir/mapas.js <número da fase>`** e rodar monta.js. Como mexer está em noir/CONTINUACAO.md (seção 3). Nos trechos entre capítulos não há mapa; mapa do criador aparece em desenho simples. Para renumerar: `node tools/patches/v30.18-radio-mapa.js index.html 30.20`. Não testado em aparelho de verdade.

### v30.19 — 2026-12-25 — no celular, câmera mais longe e HUD menor e meio transparente
- Quem: dono (thread "Afastar câmera e diminuir a HUD")
- Status: NO AR (PR #155, 25/12), publicado com ok do dono
- O que mudou: **só no celular; no computador nada muda.** 1) A câmera ficou mais longe: 18% na rua e 36% dentro de casa. 2) O personagem não vai mais para trás da HUD: do lado da porta e na ponta do mapa ele ia parar embaixo do direcional ou dos botões, e os pés ficavam atrás da arma. Agora ele fica sempre no meio livre da tela, também no andar de cima e nas etapas a pé (posto, metrô, trem, túnel). Na ponta do mapa aparece um pedaço escuro do lado. 3) Botões 10% menores com a mesma área de toque; foto, vida, onda, missão e arma 17% menores. Tudo com um pouco de transparência; o que está sendo tocado, AÇÃO e LEVANTAR ficam inteiros. 4) A fala no rádio saiu de cima do personagem e foi para baixo da faixa da ONDA.
- Online: cada aparelho tem a sua câmera; o anfitrião já recebia o tamanho da tela do convidado e usa o novo, então zumbi não nasce nem some na tela dele (checagem nova em tools/qa/multi.js).
- Peso: tempo por quadro igual ao de antes no teste com 19 zumbis (Adega e Lapa); uns 10% a mais de peças desenhadas por quadro na média, 22% na Lapa.
- Arquivos principais: tools/patches/v30.18-camera-longe.js (CONFIG.view.cel, camCel, camLim); noir/ponte.js (PT.longe, PT.quadro), noir/rua.js, noir/toque.js, noir/hud.js, noir/viagem.js; QA tools/qa/camera.js <saida> [--mapa=0..6] [--etapa=posto]; prints production/qa/evidence/camera-longe-v30.19/
- SQL: nenhum
- Versão: QZ_VERSION 30.19, CACHE qz-v30.19 (a 30.18 é o som, PR #154; os arquivos guardam o número antigo: `node tools/patches/v30.18-camera-longe.js index.html 30.19`)
- Pendências / cuidados: todos os números estão em CONFIG.view.cel, no index.html: rua, dentro, chao, sobe, esq, dir, hud, papel. Quem precisar do tamanho da câmera de uma etapa usa PONTE.longe(mh), não o mh puro. O convidado do tools/qa/multi.js agora se apresenta como iPhone; antes o jogo o tratava como computador. Não testado em iPhone de verdade.

### v30.17 — 2026-12-25 — criação completa na primeira vez e o personagem da pessoa protagoniza a história
- Quem: dono (thread "Personalizar o protagonista da história"), que mandou o print e os vídeos
- Status: NO AR (PR #153, 25/12), publicado com ok do dono
- O que mudou: 1) PRIMEIRA VEZ: o personagem baixa antes de tudo. Numa internet simulada de 8 Mbps ele aparece em 12 s (antes 22 s), e a criação não abre mais com o quadro vazio. Cena que ainda não chegou mostra uma versão pequena dela, no lugar da tela preta, e tenta de novo se falhar. 2) CRIE SEU PERSONAGEM é completo: escolhe Marcos ou Duda e passa por rosto, corpo e tatuagem, cabelo, barba, cores, altura, desenho na pele e a roupa de começo. 3) **O personagem da pessoa é o protagonista da campanha, inclusive para quem já jogava:** partida, foto, prólogo, van, metrô, cenas e quadrinho. Quem é Duda joga a história como Duda, com o Marcos ao lado: nomes, falas e objetivos mudam.
- Nas cenas pintadas em que o Marcos aparecia de rosto, agora aparece o personagem da pessoa sobre o cenário limpo ou desfocado, com o retrato de quem conversa com ele. As de infância ficam como eram.
- Fala que muda para a Duda não tem voz gravada: sai só o texto com o som de rádio.
- Online: cada aparelho mostra a história com o seu personagem; nada novo vai pela rede. Conferido com um Marcos e uma Duda na mesma sala.
- Corrigido junto: em celular de tela baixa e estreita (667x375, 568x320) as opções de MEU PERSONAGEM sumiam.
- Arquivos principais: tools/patches/v30.17-protagonista.js; noir/papel.js, noir/eu-cena.js, noir/mini.json (tools/noir/mini.py), noir/provador.js, noir/cinema.js, noir/pacote.js; QA tools/qa/protagonista.js <saida> [--celular] [--quem=duda] [--mbps=8]; prints production/qa/evidence/protagonista-v30.17/
- SQL: nenhum
- Versão: QZ_VERSION 30.17, CACHE qz-v30.17
- Pendências / cuidados: como mexer está em noir/CONTINUACAO.md (seção 5). `SAVE.d.eu = 1` = criou na tela nova. tools/qa/historia-multi.js já falha na main (foi feito para o quadrinho de 3 páginas de antes da v30.02). Não testado em aparelho de verdade.

### 2026-12-25 — página de apresentação nova em noir (site/) e README refeito (sem versão de jogo)
- Quem: dono (thread "Refazer o site no visual noir")
- Status: NO AR (PR #152, 25/12), publicado com ok do dono
- O que mudou: **nada no jogo.** Página nova em https://quebradaz.github.io/game/site/: cutscene de entrada (dá para ligar o som e pular; passa uma vez por visita), a história em cenas com volume conforme rola, o verbo CONTAR, o trailer da história, os personagens, bestiário com 19 infectados andando e 12 chefes, os 7 capítulos e os modos. Letra: Jost nos títulos e Atkinson Hyperlegible no texto. O README do repositório ganhou a mesma cara; o antigo foi para docs/HISTORICO-ANTIGO.md. O endereço do jogo continua o mesmo.
- Arquivos principais: site/ (index.html, site.css, site.js, bichos.js); vídeos em Remotion: tools/remotion/src/Site.tsx e Profundidade.tsx, `npm run render:site`; imagens: tools/site/ (zumbis.js, rua.js, arte.py, cartao.js); QA tools/qa/site.js <saida>; prints production/qa/evidence/site-noir/
- SQL: nenhum
- Versão: não muda (QZ_VERSION e CACHE iguais aos da main)
- Pendências / cuidados: mudou vida ou onda de zumbi no jogo, mudar em site/bichos.js. **Não revelar na página quem é o Dono do Escuro nem o fim da história.** O trailer usa as vozes provisórias. A página não entra no que o jogo baixa para rodar sem internet. Testado no Chromium em 4 tamanhos de tela; falta iPhone de verdade e Safari.

### v30.16 — 2026-12-25 — 102 peças que eram grátis agora à venda na LOJA por moedas
- Quem: dono (thread "Separar roupas do meu personagem"), que pediu "todas essas peças à venda na loja por moedas normais"
- Status: NO AR (PR #150, 25/12), publicado com ok do dono
- O que mudou: **vale para todos os jogadores.** 1) As peças que só existiam de graça em MEU PERSONAGEM entram na LOJA por moedas normais, nenhuma por Z-Coin: 24 uniformes e fantasias, 22 chapéus e capacetes, 13 óculos, 9 fones e brincos, 5 máscaras, 5 luvas, 4 cotoveleiras, 4 joelheiras, 4 meias, 7 camisetas e blusas, 4 calças e 1 tênis. 2) VESTIÁRIO com lugares novos: OUVIDO, MÃOS, COTOVELOS, JOELHOS e MEIAS (13 no total; em tela baixa a coluna rola). Dá para usar um acessório em cada lugar ao mesmo tempo (antes o limite era 4). 3) A prévia da LOJA chega perto da mão, do ouvido, do cotovelo, do joelho e da meia; fantasia aparece de corpo inteiro.
- Preços (escolhidos pelo Claude na faixa já aprovada pelo dono): comuns 80 a 260 moedas; raras 500 a 900; fantasias e armaduras 1.200 a 1.800.
- Fantasia vai no lugar do TRONCO e cobre o corpo todo. Escolher uma tira chapéu, óculos e fone; pôr um deles depois mostra o rosto da pessoa. Escolher calça, tênis, luva, joelheira ou meia tira a fantasia.
- Roupa da conta não vem mais com meia curta de graça (a meia agora é peça).
- Online: o outro vê luva, fone, cotoveleira, joelheira, meia e fantasia (mensagem "lk" de sempre; checagem nova em tools/qa/multi.js --so-sala). Quem estiver em versão antiga também vê, porque a arte já existia.
- Arquivos principais: tools/patches/v30.15-pecas-na-loja.js (lista, preços e lugares; `... sql` escreve a migração); noir/guarda-roupa.js, noir/manequim.js; QA tools/qa/pecas-loja.js <saida> [--celular] [--pequeno]; tests/integration/pecas-loja/run.sh; prints production/qa/evidence/pecas-loja-v30.15/
- SQL: supabase/migrations/v30_15_pecas_na_loja.sql (só preço e lugar) — APLICADO em 2026-12-25 com ok do dono, junto com a publicação. Contas do passe de skins recebem as 102 sozinhas.
- Versão: QZ_VERSION 30.16, CACHE qz-v30.16 (feita como v30.15 e renumerada; os arquivos guardam o número antigo: `node tools/patches/v30.15-pecas-na-loja.js index.html 30.16`)
- Pendências / cuidados: com a loja do dia ligada, só dá para comprar as que saem no sorteio. Os ids são `at_<lugar>_<peça>` e não podem mudar depois de vendidos. LOOK.SLOTS agora vai até acc9. Quem escolhe peça por toque usa LOOK.wear (cuida da fantasia); equipInto continua sem essa regra, para conjuntos e kits. Roupa de baixo (cueca) ficou de fora: não aparece por baixo da calça. Não testado em celular de verdade.

### v30.15 — 2026-12-25 — controles que não congelam e jogo mais leve no celular
- Quem: dono (thread "Corrigir travamentos do jogo"), que relatou no iPhone o jogo travando e o joystick e os botões congelando
- Status: NO AR (PR #151, 25/12), publicado com ok do dono
- O que mudou: **celular:** 1) Outro dedo que encostava na metade esquerda da tela roubava o direcional, que ficava morto até soltar o polegar. Agora não rouba. 2) Depois de cena, loja, pausa ou giro da tela, o dedo que já estava na tela volta a mandar. 3) PAUSA, MAPA, ADIANTAR e outros botões respondem com o polegar no direcional (o iPhone não manda "click" do segundo dedo). 4) Dois polegares não esticam mais a tela sem querer. 5) O jogo não faz mais perguntas à placa de vídeo a cada quadro (elas param tudo até a resposta) e manda menos da metade dos comandos: 2.693 para 1.156 por quadro no teste. 6) A caixa da arma não é refeita a cada tiro. 7) Menos luzes, sombras e fumaça; a qualidade não sobe mais sozinha no meio da partida. **PC:** a imagem é a mesma, com tudo ligado.
- AJUSTES: a linha do fim agora diz também quantas travadinhas houve, a maior e onde. Fica só no aparelho.
- Online: nada novo vai pela rede.
- Arquivos principais: tools/patches/v30.15-celular.js; noir/motor.js (mudou, lugar), leve.js, hud.js, ponte.js (aquece), caixa.js (quadro, falha), boneco.js, toque.js; QA tools/qa/celular.js <saida>; prints production/qa/evidence/celular-v30.15/
- SQL: nenhum
- Versão: QZ_VERSION 30.15, CACHE qz-v30.15
- Pendências / cuidados: **não testado em iPhone de verdade**; as falhas de toque foram reproduzidas no Chromium com toque simulado, e o jogo abriu e rodou no WebKit do Linux. Que as perguntas à placa sejam a causa da travada no iPhone é o mais provável, não confirmado. Nunca chamar getUniformLocation, getAttribLocation, getParameter ou getError por quadro. Uniform dos programas do motor.js só por f1, i1, v2, v3 e v4: eles guardam o último valor, e mandar por fora deixa o guardado errado. Dedo recusado pelo direcional fica em TC_NO até sair da tela.

### v30.14 — 2026-12-25 — roupa no VESTIÁRIO e na LOJA, PERSONAGEM só com o corpo, e loja que mostra a peça de perto
- Quem: dono (thread "Separar roupas do meu personagem")
- Status: NO AR (PR #149, 25/12), publicado com ok do dono
- O que mudou: **vale para todos os jogadores.** 1) MEU PERSONAGEM só tem rosto, corpo e tatuagem, cabelo e barba, com as cores e o desenho na pele. Mostra a pessoa com a roupa de base; VER COM A ROUPA mostra vestida. 2) Roupa e acessório: escolhe no VESTIÁRIO (voltou ao menu), que mostra o que a pessoa tem, e compra na LOJA. O vestiário ganhou os atalhos ROSTO E CORPO e LOJA. 3) Trocar de roupa não muda mais o rosto e o corpo. 4) LOJA: provador bem maior, que chega perto da parte do corpo onde a peça fica (cabeça, rosto, pescoço, peito, costas, cintura, pernas, pés), com CORPO INTEIRO para afastar; miniaturas maiores. Vale também em LENDÁRIOS: tocar no cartão prova a peça.
- **Quem já jogava:** mantém o corpo que montou e passa a vestir a roupa da conta. Peça grátis que só existia em MEU PERSONAGEM (uniformes e fantasias, luvas, cotoveleiras, joelheiras, alguns chapéus e máscaras, desenho em cima da roupa) não dá mais para escolher; o dono decidiu vender essas peças na LOJA por moedas normais, e isso vem na próxima versão. Nada comprado muda.
- Online: o parceiro vê o corpo de MEU PERSONAGEM com a roupa da conta (mensagem "lk" de sempre); checagem nova em tools/qa/multi.js --so-sala.
- Arquivos principais: tools/patches/v30.14-roupa-no-vestiario.js; noir/provador.js, noir/guarda-roupa.js (CORPO, meu, confere), noir/manequim.js (perto, PERTO), noir/menus.js; QA tools/qa/roupa-vestiario.js <saida> [--celular] [--pequeno]; prints production/qa/evidence/roupa-vestiario-v30.14/
- SQL: nenhum
- Versão: QZ_VERSION 30.14, CACHE qz-v30.14 (30.13 é o PR #148)
- Pendências / cuidados: a marca `noirRoupaConta` no aparelho agora começa com "2"; sem o "2" é de antes desta versão e é convertida uma vez. O perfil visto por outro jogador (fora da sala) mostra a roupa com o corpo da conta, não o de MEU PERSONAGEM (já era assim: o servidor não guarda esse corpo no perfil). Não testado em celular de verdade nem em dois aparelhos.

### v30.13 — 2026-12-25 — o HUD da partida não fica mais por cima do menu
- Quem: dono (thread "Corrigir HUD presa no menu"), que mandou o print
- Status: NO AR (PR #148, 25/12), publicado com ok do dono
- O que mudou: **vale para todos os jogadores.** Ao sair da partida, a foto, a vida, a grana, a onda e as armas continuavam desenhadas por cima do menu. Agora somem na hora, saindo pela pausa, depois de cair ou no fim da partida, e voltam na partida seguinte.
- Causa: quem liga e desliga o HUD (classe `noir` do body) é PONTE.nativa(), que só era chamada ao desenhar a partida; no menu nada é desenhado. Já era assim antes da v30.11.
- Online: nada vai pela rede. A volta para a sala também ficou limpa para os dois (checagem nova em tools/qa/multi.js --so-sala).
- Arquivos principais: tools/patches/v30.13-hud-menu.js; QA tools/qa/hud-menu.js <saida> [--celular]; prints production/qa/evidence/hud-menu-v30.13/
- SQL: nenhum
- Versão: QZ_VERSION 30.13, CACHE qz-v30.13
- Pendências / cuidados: a classe `noir` no body quer dizer "partida na tela". Não testado em iPhone de verdade. tools/qa/multi.js segue com os 2 erros de página ("reading 'items'") que já existem na main.

### v30.12 — 2026-12-25 — skins de arma animadas maiores no ARMÁRIO e na mão
- Quem: dono (thread "Criar 20 skins para cada arma"); ele viu no iPhone que estavam pequenininhas
- Status: NO AR (PR #147, 25/12), pedido do dono
- O que mudou: **para todos os jogadores:** 1) ARMÁRIO: a arma animada enche o palco (a pistola ficou 5 vezes maior no celular). O espaço vazio em volta, onde ficam fogo, olhos e asas, entrava na conta do tamanho. Pipa e planta em arma curta são altas, então ali quem limita é a altura. 2) Na mão do personagem ela é desenhada maior: pistola 50%, pesadas 20%, as outras 30%. 3) As cores vivas e claras dela acendem no escuro da rua, sem depender da luz do lugar.
- Só o desenho: a bala sai do mesmo ponto de antes, e dano, alcance e arma sem animação não mudam. O clarão do tiro acompanha a ponta da arma maior.
- Online: o parceiro também aparece com a arma maior; nada novo vai pela rede. Conferido com dois jogadores.
- Arquivos principais: tools/patches/v30.12-vivas-maiores.js; noir/pinturas.js (aumento, acesa), noir/poses.js, noir/ponte.js; QA tools/qa/skins-armas.js --so=vivas (tamanho no palco e saída da bala); prints production/qa/evidence/vivas-maiores-v30.12/
- SQL: nenhum
- Versão: QZ_VERSION 30.12, CACHE qz-v30.12
- Pendências / cuidados: o tamanho na mão fica em `aumento` (noir/pinturas.js). gunPoints devolve `muz` (de onde sai a bala, sem aumento) e `sobra` (dali até a ponta desenhada): efeito visual na ponta do cano soma os dois. Alfa 250 na arma animada quer dizer "acende sozinha" (boneco.js). Não testado em iPhone de verdade.

### v30.11 — 2026-12-25 — saiu do jogo tudo que sobrava do visual antigo
- Quem: dono (thread "Ligar jogo novo ao sistema atual"), que pediu para eliminar os assets e o visual de antes e manter o de hoje
- Status: NO AR (PR #145, 25/12), publicado com ok do dono
- O que mudou: **para quem joga a cara é a mesma, só fica mais leve.** O `index.html` caiu de 3,8 para 3,0 MB, o jogo abre em metade do tempo no teste (5,4 s para 2,7 s, celular simulado) e o preparo de cada mapa foi de uns 250 ms para 1 ms. Saíram: o desenho antigo de cenário, zumbis, chefes, boneco, luz, efeitos e cenas; o menu antigo que ficava escondido atrás do novo (vídeo, imagens, logo e abertura); o desenho antigo de 392 peças do criador de mapas que já têm arte nova; 1.090 arquivos de imagem e vídeo sem uso.
- **`?noir=0` não existe mais.** Aparelho sem WebGL2, sem internet na primeira vez ou em que o desenho parou vê um aviso claro com TENTAR DE NOVO, no lugar do visual antigo.
- Launcher do PC: fundo e novidades com imagens do jogo novo (launcher/img/, news.json).
- Online: nada mudou na rede. O clima, os mapas e as peças saem iguais aos da versão anterior (comparados campo a campo).
- Arquivos principais: tools/patches/v30.11-limpeza.js + tools/patches/v30.11-limpeza/; tools/noir/cortes.js (troca função pelo nome) e tools/noir/poda.js (tira o que ninguém usa); noir/ponte.js (`recado`, `parou`); media/hitbox/silhuetas.json (silhueta dos zumbis que diz se o tiro pegou na cabeça, no lugar das folhas antigas); prints production/qa/evidence/limpeza-v30.11/
- SQL: nenhum
- Versão: QZ_VERSION 30.11, CACHE qz-v30.11
- Pendências / cuidados: **patch de versão antiga não roda mais em cima da main; servem de histórico.** O patch da limpeza precisa de acorn e eslint-scope (NODE_PATH para uma pasta fora do repositório) e não deve ser rodado de novo. Se uma função "sumiu", é porque nada a chamava. As funções que só os testes de tools/qa chamam ficaram. Continuam no código, para abrir mapa guardado: cômodos prontos antigos (ZONES), grafites e as peças sem arte nova. Apagados porque testavam ou geravam o desenho antigo: mapas-25d, efeitos, luz, menu-intro, buraco, arte-fora, cinto e estudio (tools/qa), tools/cenarios, tools/efeitos, assets/cenarios e a skill mapa-25d. Já falhavam antes e seguem: "admin vê os estúdios" (mapas.js), 13 checagens do mapas-extra.js, "a campanha segue pela rota de antes" (tudo-editavel.js), a troca de fase e os espinhos do Observador no multi.js (o chefe da Adega hoje é outro) e o erro de página "reading 'items'". multi.js ganhou --sem-chefes, para rodar em duas partes. Falta conferir em iPhone de verdade.

### v30.10 — 2026-12-25 — criador de mapas refeito no visual novo
- Quem: dono (thread "Refazer criador de mapas no visual novo"); a arte das peças é do amigo (Diego, PR #125 e v30.02)
- Status: NO AR (PR #144, 25/12), publicado com ok do dono
- O que mudou (só para quem tem acesso ao criador): 1) A tela do criador, o VER NO JOGO e a partida são desenhados pelo mesmo motor do jogo novo: o que se vê montando é o que se joga. 2) 413 peças que já existiam ganharam a arte nova e entraram 178 novas (prédios, rua, casa, bar, abrigo, metrô, grades, mato, marcas e pixos), fora paredes, blocos e pisos soltos. As antigas sem arte nova saíram da lista de escolher. 3) **Ambientes internos:** sala, quarto, cozinha, oficina, mercado, boteco, igreja, barbearia e outros cômodos prontos, com altura do teto, forro e luz próprios; e casa de rua com porta que abre, onde o jogador entra. 4) COPIAR MAPA DA CAMPANHA traz os 7 mapas do jogo novo com tudo solto. 5) Por cômodo: fundo e céu novos, distância da câmera, claridade, água e reflexo no chão. 6) Chefes do jogo novo para escolher: Seu Ademir, Moacir, Toninho, Observador, Capitão Brito, O Afogado, Rei Momo, Agente 000 e Guará-01.
- **Mapa já guardado continua abrindo**, com a arte nova nas mesmas peças; o que não tem arte nova aparece com o desenho antigo.
- Os 7 mapas da campanha não mudam para quem joga.
- Online: o mapa vai inteiro pela rede como antes e o convidado vê as mesmas peças, cômodos, saídas e chefes. Casa que abre só funciona jogando sozinho, igual na campanha. Convidado com versão antiga não vê as peças novas.
- Arquivos principais: noir/criador.js (window.CRIA: peça, cômodo e cena), noir/criador-pecas.js (gerado por tools/noir/criador-pecas.js), noir/criador-copia.js (cópia da campanha), noir/criador-texto.js (placa com o texto do autor); noir/casas.js, fases.js, motor.js, ponte.js, viloes.js; tools/patches/v30.06-criador-noir.js + pasta; QA tools/qa/mapas.js, mapas-extra.js, cenarios.js, tudo-editavel.js e tools/qa/multi.js --criador [--rapido]; prints production/qa/evidence/criador-noir-v30.10/
- SQL: nenhum
- Versão: QZ_VERSION 30.10, CACHE qz-v30.10 (feita como v30.06 e renumerada; os arquivos guardam o número antigo: `node tools/patches/v30.06-criador-noir.js index.html 30.10`)
- Pendências / cuidados: roda depois do v30.09-skins-vivas.js. Nunca renomear nem tirar id de peça (V = antigas com arte nova, N = novas, com "nz-"): os mapas guardados usam. Arte nova: pôr em tools/noir/criador-pecas.js, rodar ele e depois monta.js. `PONTE.vista(m, v)` desenha um mapa parado. O chefe que o autor escolhe vale também na última onda. Com a saída fora da tela o zumbi entra andando pela beira, como na campanha. tools/qa/multi.js --criador acusa 5 falhas: "convidado vê a roupa nova do outro" e os 2 "sem erro de página" também na main; "robô reprograma" e "vira aliado" falham às vezes e passam com --chefes=mecha. tools/qa/tudo-editavel.js: "a campanha segue pela rota de antes" e tools/qa/mapas.js: "admin vê os estúdios" já falham na main. Não testado em celular nem em dois aparelhos de verdade, nem com placa de vídeo.

### v30.09 — 2026-12-25 — 46 skins animadas de arma, lendárias, só por Z-Coin
- Quem: dono (thread "Criar 20 skins para cada arma")
- Status: NO AR (PR #143, 25/12), publicado com ok do dono ("pode subir todas")
- O que mudou: **para todos os jogadores:** 46 skins que se mexem, cada uma nas 40 armas, na aba nova ANIMADAS do ARMÁRIO. Tem gore e zumbi (AÇOUGUE DO ZUMBI, SIMBIONTE, PLANTA CARNÍVORA, FORMIGUEIRO...), geek (CHUVA DE CÓDIGO, LABIRINTO, BLOCOS, PORTAL, TELA AZUL...) e festa (FOGOS, PIPA VOADORA, AQUÁRIO, OURO LÍQUIDO...). Algumas têm partes que saem da arma: olhos, asas, tentáculos, fogo. Todas são lendárias e só saem por Z-Coin: 300 cada, e o que faltar de uma classe por no máximo 900. Mesma compra das lendárias da v30.08 (segundo toque para confirmar).
- Só desenho: dano, mira e tamanho da arma não mudam. Com a violência desligada não pinga sangue. Nada pisca mais de 3 vezes por segundo.
- Peso: nenhuma imagem nova. Só a arma que está na mão se mexe; a das costas, a do chão e as miniaturas ficam paradas. 36 quadros por volta de 3 s no computador, 24 no celular.
- Online: o parceiro vê a skin se mexendo na mão do outro (mensagem "wsk" de sempre; checagem nova em tools/qa/multi.js). Parceiro em versão antiga vê a arma padrão.
- Arquivos principais: tools/patches/v30.09-skins-vivas.js + tools/patches/v30.09-skins-vivas/vivas.js (desenho de cada uma); noir/pinturas.js (anima, folhaViva), noir/boneco.js (sobeDado), noir/menus.css; QA tools/qa/skins-armas.js <saida> [--celular] [--so=dados,armario,vivas,jogo]; tests/integration/skins-armas/run.sh; prints production/qa/evidence/skins-vivas-v30.09/
- SQL: nenhum novo. Os preços são da supabase/migrations/v30_06_skins_animadas.sql, APLICADA em 2026-12-25 junto com a v30.08. As contas do passe de skins já têm todas.
- Versão: QZ_VERSION 30.09, CACHE qz-v30.09
- Pendências / cuidados: roda depois do v30.03-skins-armas.js. **Atlas do personagem tem altura fixa:** a arma animada que está na mão usa um lugar só por jogador (naMao em pinturas.js); com um lugar por arma ele enchia na 34ª troca e a arma sumia da mão. tools/qa/multi.js --so-armas acusa uma falha que não é das skins ("convidado vê a roupa nova do outro": a peça de teste do estúdio fica no lugar da roupa esperada), igual na v30.08. Skin animada nova = uma entrada em vivas.js e o preço em arm_z_shop. O desenho recebe q de 0 a 1 (a volta) e o fim tem que emendar no começo; ARM.pele.fixo trava o quadro para teste e vídeo. Pedido do dono para depois: uma lendária animada (chapéu, roupa ou arma) em cada passe de batalha, a partir da próxima temporada. Não testado em celular nem em dois aparelhos de verdade.

### v30.08 — 2026-12-25 — 20 skins novas que servem em todas as armas, com kits; lendárias por Z-Coin
- Quem: dono (thread "Criar 20 skins para cada arma")
- Status: NO AR (PR #137, merge ed4b63e, 25/12), publicado com ok do dono, que também aprovou os preços
- O que mudou: **para todos os jogadores:** 1) 20 skins novas, cada uma em todas as 40 armas (VAI FALAR COM DEUS e ROJÃO 12 TIROS entram no ARMÁRIO pela primeira vez). Comuns: CALÇADÃO, AZULEJO, XADREZ DE BOTECO, TIJOLINHO, CAIXOTE DE FEIRA, REMENDO. Raras: ONÇA-PINTADA, COBRA-CORAL, PLACA-MÃE, TEIA, TROVOADA, ESCAMA DE DRAGÃO, VACA LOUCA, CARTA MARCADA. Lendárias: LABAREDA, CAVEIRA DE OURO, GALÁXIA, LAVA, CRISTAL, LETREIRO DE NEON. 2) Preço escolhido pelo dono: comum 300 e rara 600 moedas, kit por classe com 20% de desconto. **As 6 lendárias só saem por Z-Coin:** 150 cada, e o que faltar de uma classe por no máximo 450. Pedem um segundo toque para confirmar; faltando Z-Coin, abre a loja (fora da partida). 3) Botão USAR EM TODAS AS ARMAS no ARMÁRIO (e PADRÃO EM TODAS).
- As lendárias antigas, de uma arma só, continuam em 1.200 moedas.
- Peso: nenhuma imagem nova. A skin é desenho calculado na hora de aparecer. ARM.tem parou de montar uma lista de mil itens várias vezes por quadro (pesava para quem tem muita skin).
- Online: o parceiro vê a skin nas 40 armas (mensagem "wsk" de sempre); checagem nova em tools/qa/multi.js. Parceiro em versão antiga vê a arma padrão.
- Arquivos principais: tools/patches/v30.03-skins-armas.js + tools/patches/v30.03-skins-armas/pele.js (ARM.pele: nome, raridade, cores e motivo de cada skin); noir/pinturas.js (pinta na arte noir); QA tools/qa/skins-armas.js <saida> [--celular] [--so=dados,armario,jogo]; tests/integration/skins-armas/run.sh; prints production/qa/evidence/skins-armas-v30.03/
- SQL: supabase/migrations/v30_03_skins_armas.sql — APLICADO em 2026-12-25 com ok do dono (conferido: 2392 linhas em arm_z_shop, RLS ligada, anon não compra). Cria a tabela arm_z_shop (preço em Z-Coin de skin e kit de arma) e a função buy_arm_z, que cobra só o que falta e não cobra mais do que apareceu na tela. supabase/migrations/v30_06_skins_animadas.sql vai junto: só preços das skins animadas da próxima versão. As contas do passe de skins recebem tudo sozinhas (as de Z-Coin entram por skin_extras). Em 24/12, a pedido do dono, mais uma conta entrou no passe (skin_vip); são quatro.
- Versão: QZ_VERSION 30.08, CACHE qz-v30.08 (feita como v30.03 e renumerada; os arquivos guardam o número antigo)
- Pendências / cuidados: skin nova = uma linha em P (pele.js) e o preço no servidor. Preço de Z-Coin: ARM.pele.Z no jogo e arm_z_shop no servidor têm que bater. Não pôr skin de arma em shop_items: aquela lista enche a loja de roupa e os baús. **Arma nova na folha ganha as 20 sozinha, mas precisa do preço delas e dos kits da classe no SQL** (o teste de integração acusa). Arma feita no estúdio, facas e granadas não têm essas skins. Kit novo em ARM.meta.kits tem `pele` (nome da skin); usar ARM.kitSkin(k), não "kit-" + k. "robô vira aliado" falhou em 1 de 2 rodadas do multi.js. Já falham na main: em tools/qa/multi.js "chefe preso na parede" e os 2 "sem erro de página"; o tiro em tools/qa/armas-novas.js; "mesa evolui" e o XP em tools/qa/hub-armas.js. Não testado em celular nem em dois aparelhos de verdade.

### v30.07 — 2026-12-25 — os dois estúdios (roupa e armas) refeitos no visual novo
- Quem: dono (thread "Adaptar estúdios de armas e roupas")
- Status: NO AR (PR #141, 25/12), publicado com ok do dono
- O que mudou (só para admin): 1) **ESTÚDIO DE ROUPA novo:** desenha na grade do personagem de agora, com o corpo por baixo e o boneco vestido andando do lado. Faz chapéu, óculos, máscara, fone e brinco, camiseta, blusa e jaqueta, calça, calçado, costas, e frente e pescoço. Começa do zero ou de qualquer peça do jogo. Tem camadas, estampas, texto, VOLUME (põe luz e sombra sozinho), cor fixa ou que muda com a tinta spray, cor que brilha no escuro, balanço do acessório (pano, bolsa, pêndulo, mola, hélice, pluma), PNG e arquivo. 2) **ESTÚDIO DE ARMAS:** abre as armas com o desenho novo e a skin sai na partida ponto por ponto como foi desenhada, com animação. 3) TESTAR NO JOGO dos dois abre a Adega de verdade, sem valer nada na conta. 4) LOJA DO DIA com a letra nova.
- **Vale para todos os jogadores:** peça e skin publicadas pelos estúdios aparecem no personagem novo. As peças do estúdio antigo são convertidas sozinhas; as skins de arma que já existem não mudam.
- Online: o parceiro vê a peça do estúdio mesmo se o aparelho dele ainda não a conhecia (busca o catálogo e veste no meio da partida). Skin e arma animadas também.
- Arquivos principais: noir/estudio-roupa.js, noir/pecas-estudio.js, noir/pinturas.js, noir/atelie.js, noir/guarda-roupa.js; tools/patches/v30.03-estudios.js + pasta; QA tools/qa/estudios-noir.js <saida> [--celular] [--so=roupa,armas,jogo] e tools/qa/multi.js --so-roupa; SQL testado em tests/integration/estudios-noir/run.sh; prints production/qa/evidence/estudios-v30.03/
- SQL: supabase/migrations/v30_03_estudios_noir.sql — APLICADO em 2026-12-25 com ok do dono (conferido: visitante não executa nada além do catálogo). Não cria tabela nem mexe em preço, moeda ou no que já estava guardado.
- Versão: QZ_VERSION 30.07, CACHE qz-v30.07 (feita como v30.03 e renumerada porque a 30.03, a 30.04, a 30.05 e a 30.06 saíram antes. Os arquivos guardam o número antigo: `node tools/patches/v30.03-estudios.js index.html 30.07`)
- Pendências / cuidados: o formato da peça está no começo de noir/pecas-estudio.js; mudou medida em TAM, mudar em studio_px2 no SQL. O campo `fis` (balanço) usa a física da v30.05 (noir/balanco.js). As 150 roupas novas também abrem no estúdio como ponto de partida: pompom, borla e fita entram no desenho parados, e a barra de casaco comprido fica de fora. Roupa não tem mais quadros de animação, o balanço ficou no lugar. Projeto antigo do estúdio de armas guardado no aparelho (sem `noir`) passa só as cores para a arma nova. Com `?noir=0` abre o estúdio antigo, que não edita peça nova. tools/qa/estudio.js é do estúdio antigo. MAPA.testa ganhou `fase` (id de uma fase da campanha). Não testado em celular nem em dois aparelhos de verdade.

### v30.06 — 2026-12-25 — climas novos: neblina, ventania, cinzas e garoa, e chuva mais rara
- Quem: dono (thread "Corrigir travamentos do jogo")
- Status: NO AR (PR #142, 25/12), publicado com ok do dono
- O que mudou: **vale para todos os jogadores.** No visual novo chovia em toda noite na rua. Agora o clima muda com as ondas: limpo (perto de 40% das ondas), GAROA, CHUVA, TEMPESTADE, NEBLINA, VENTANIA (folhas e papéis voando), CINZAS (com brasas, céu alaranjado) e, só em Copacabana, AREIA. Chuva e tempestade juntas ficam em pouco mais de 10% das ondas. Relâmpago só na tempestade, junto com o trovão. Vale de dia, de tarde e de noite. Dentro de casa não cai nada.
- Celular: menos partículas (até 170, contra 405 no computador), e a neblina, a ventania e as cinzas saem mais leves que a chuva. O computador fica completo.
- Criador de mapas: Garoa, Neblina, Ventania e Cinzas entraram na lista de clima fixo.
- Online: nada novo vai pela rede. O clima sai da semente da sala e da onda, igual para todos (checagem nova em tools/qa/multi.js). Sala com alguém na versão antiga mostra climas diferentes.
- Arquivos principais: noir/clima.js (novo, window.CLIMA); noir/ponte.js; tools/patches/v30.07-climas.js; QA tools/qa/climas.js <saida> [--pc] [--mapa=5] [--so=sand,nevoa]; prints production/qa/evidence/climas-v30.07/
- SQL: nenhum
- Versão: QZ_VERSION 30.06, CACHE qz-v30.06 (feita como v30.07; os arquivos guardam o número antigo: `node tools/patches/v30.07-climas.js index.html 30.06`)
- Pendências / cuidados: clima novo = entrada em CLIMA.T (desenho), peso em PESOS ou PRAIA e duração em DURA (FXV.plan, no index.html) e nome em CLIMAS e WX (criador). Partícula com `br` brilha sozinha; sem `br` só aparece onde há luz. Nos trechos entre capítulos (van, metrô, trem) continua como antes. O vento usa a gravação da areia e a garoa a da chuva, mais baixas. Não testado em iPhone de verdade nem de ouvido.

### v30.05 — 2026-12-25 — 150 roupas novas e física nos acessórios
- Quem: dono (thread "Criar 150 roupas novas com física")
- Status: NO AR (PR #140, 25/12), publicado com ok do dono
- O que mudou: **vale para todos os jogadores:** 1) 150 peças novas, cada uma com desenho próprio: 30 chapéus e capacetes, 30 camisetas, 30 blusas, 30 calças e 30 tênis. De cada tipo, 10 comuns, 10 roxas e 10 lendárias (várias acendem no escuro). 2) Física: capa, barra de casaco, saia, cachecol e bandana voam; mochila, bag, violão, prancha e jetpack sacodem; corrente, medalha e borla pendem; asa, auréola, pompom e pluma tremem; hélice gira. Vale também para o que já existia. 3) MEU PERSONAGEM mostra as 150 com "Na loja" até a pessoa comprar.
- Preço (aprovado pelo dono em 25/12): comuns 160 a 260 moedas, roxas 800 a 1.200 moedas, lendárias 600 Z-Coin (blusas 900). Quem está no passe de skins (skin_vip) recebe as 150 sozinho.
- Online: cada um vê a roupa do outro balançando; nada novo vai pela rede (a física sai da posição que já chega). Checagem nova em tools/qa/multi.js --so-sala.
- Arquivos principais: tools/patches/v30.04-roupas150.js; tools/noir/roupas150/ (os desenhos e monta.py); noir/roupas-novas.js (gerado), noir/balanco.js (física), noir/atelie.js, noir/guarda-roupa.js, noir/aderecos.js, noir/provador.js; QA tools/qa/roupas150.js <saida> [--celular] [--so=pecas,corpos,fisica,telas,jogo] e tests/integration/roupas150/run.sh; prints production/qa/evidence/roupas150-v30.04/
- SQL: supabase/migrations/v30_04_roupas150.sql (só preços) — APLICADO em 2026-12-25 com ok do dono, junto com a publicação (conferido item a item no banco)
- Versão: QZ_VERSION 30.05, CACHE qz-v30.05 (feita como v30.04 e renumerada porque a correção dos travamentos entrou antes; os arquivos guardam o número antigo: `node tools/patches/v30.04-roupas150.js index.html 30.05`)
- Pendências / cuidados: como mexer nas peças e na física está em noir/CONTINUACAO.md. Na campanha quem aparece é o Marcos, com a roupa dele; as roupas da conta aparecem no infinito, nos minigames e no online. As peças de moeda entram no sorteio da loja do dia. Os dois atlas de roupa cresceram (uns 2,3 MB a mais de memória). tools/qa/multi.js segue com os 2 erros de página ("reading 'items'") que já existem na main. Não testado em celular de verdade nem em dois aparelhos.

### v30.04 — 2026-12-25 — o jogo para de travar e de reiniciar no celular
- Quem: dono (thread "Corrigir travamentos do jogo")
- Status: NO AR (PR #139, merge 1826de2, 25/12), publicado com ok do dono
- O que mudou: 1) TELA PRETA: quando o aparelho tira a imagem do jogo (falta de memória, trocar de aplicativo), ela volta sozinha em poucos segundos e a partida continua de onde estava; sozinho a partida espera, no online ela segue. Vale na partida, na van e nas cenas. Se o aparelho não devolver, aparece o botão ABRIR DE NOVO. 2) TELA BRANCA COM REINÍCIO: é o iPhone fechando a página por falta de memória. No celular simulado o uso caiu de 627 para 418 MB na partida e de 454 para 359 MB no menu. 3) CELULAR: sem reflexo no molhado e com a chuva rala (80 gotas no lugar de 300), a pedido do dono. O computador continua completo. 4) Cena não fica mais parada esperando imagem quando a internet falha. 5) AJUSTES ganhou uma linha no fim que diz quando e onde o jogo fechou sozinho pela última vez (fica só no aparelho).
- Online: nada novo vai pela rede. Se a imagem de um cai, o jogo dos dois continua e ele volta para a mesma partida (checagem nova em tools/qa/multi.js).
- Arquivos principais: tools/patches/v30.04-travas.js; noir/motor.js, boneco.js, ponte.js, cinema.js, leve.js, particulas.js, menu.js, offline.js, pacote.js e noir/caixa.js (novo, window.CAIXA); QA tools/qa/travas.js <saida> [--so=partida,etapa,cena,laco,memoria]; prints production/qa/evidence/travas-v30.04/
- SQL: nenhum
- Versão: QZ_VERSION 30.04, CACHE qz-v30.04
- Pendências / cuidados: **não testado em iPhone de verdade**; que a tela branca seja falta de memória é a causa mais provável, não confirmada no aparelho. MOTOR.gl e MOTOR.cv podem trocar no meio do jogo: não guardar em const. Quem cria buffer, VAO ou desenha dentro de uma textura registra o refazer em `MOTOR.aoVoltar(fn)`; programa e textura feitos por prog() e textura() voltam sozinhos. As folhas dos zumbis antigos só carregam com `?noir=0` ou em tela que pede (`tarde()`, `visualNovo()`). Os sons dos chefes carregam quando o chefe aparece. Gotas e reflexo por nível ficam em noir/leve.js. No visual novo ainda chove em toda noite na rua, sem olhar o clima sorteado (FXV.st.wx): os climas novos, pedidos pelo dono, ficam para a versão seguinte. tools/qa/multi.js acusa as mesmas falhas da main v30.03: os 2 erros "reading 'items'", o chefe preso na parede e, às vezes, o robô que vira aliado (sozinho, com --chefes=mecha, passa).

### v30.03 — 2026-12-25 — HUD da Rua, menu do personagem no celular e chefe que não fica preso na porta
- Quem: dono (thread "Ligar jogo novo ao sistema atual"); ele escolheu esta entre três imagens
- Status: NO AR (PR #138, 25/12), publicado com ok do dono
- O que mudou: **vale para todos os jogadores, no celular e no PC.** 1) Em cima, à esquerda: foto com fita (Marcos na campanha; o personagem da pessoa no infinito e nos minigames), vida como pincelada de tinta, grana e bebidas. A foto fica vermelha com pouca vida. 2) Missão num papel rasgado. 3) Onda numa faixa vermelha, com etiqueta amarela de quantos faltam ou do tempo da pausa. 4) Arma e munição numa chapa embaixo, com as outras armas e as granadas em papéis. 5) Botões do toque em papel, com o nome embaixo; AÇÃO e o que está escolhido ficam amarelos. 6) Avisos de porta e compra, chefe, van e combo no mesmo estilo.
- **Telas de vestir no celular (noir/camarim.js, novo):** em MEU PERSONAGEM as peças e as cores apareciam cortadas, e no VESTIÁRIO as miniaturas eram quase pretas sobre preto (o jeans escuro aparecia como um boneco cinza). Agora cabem duas fileiras, as cores ficam numa linha que rola e o fundo é claro. A miniatura que sai da tela é esvaziada na hora: o iPhone tem limite de memória de canvas e passa a desenhar em branco (causa provável do "ficando invisível", não medida num iPhone).
- **Chefe preso atrás de porta fechada:** acontecia desde a v30.02 com os chefes novos (Seu Ademir, Moacir, Toninho, Afogado, Rei Momo, Agente). Com parede no meio por meio segundo, somem na fumaça e aparecem do lado do jogador (`parede` em noir/viloes.js). QA: tools/qa/chefe-parede.js agora passa pelos dez chefes.
- Online: nada vai pela rede; cada um vê a sua HUD. Com o amigo caído, o papel da missão sai da frente do botão LEVANTAR.
- Arquivos principais: noir/rua.js (novo: lugar e desenho); noir/hud.js (números; onda em duas partes e `.pl` = chapa da arma); noir/toque.js; noir/camarim.js; noir/manequim.js; noir/viloes.js; media/hud/marcos.webp; tools/patches/v30.03-hud-rua.js; QA tools/qa/toque.js; prints production/qa/evidence/hud-rua-v30.03/
- SQL: nenhum
- Versão: QZ_VERSION 30.03, CACHE qz-v30.03
- Pendências / cuidados: medidas da HUD em --r (celular = --k; PC cresce com a altura): usar `r(n)` em rua.js. O papel é pintado uma vez ao abrir e vira imagem; não usar filter nem clip-path, para não pesar no celular. Letra dos letreiros = Quebrada Letreiro. Falta conferir num iPhone de verdade.

### v30.02 — 2026-12-24 — o jogo novo do Diego substitui o visual antigo: tudo noir, história nova, missões com a galera
- Quem: arte, história, motor e modos do amigo (Diego, PR #131); ligado ao jogo, à conta e ao online pelo dono (thread "Ligar jogo novo ao sistema atual")
- Status: **NO AR para todos** (PR #136, merge 90d4cad, 24/12), publicado com ok do dono ("você publique o jogo, e aí eu faço os testes com ele publicado já"). Antes ficou só no endereço de teste (PRs #132 a #135); /game/teste/ agora só leva para o jogo.
- **⚠️ COMO MEXER A PARTIR DE AGORA:** depois de todo patch no index.html e de toda mudança em noir/, media/, audio/ ou icons/, rodar **`node tools/noir/monta.js`**. Ele refaz os pacotes de arte, o `?v=` dos scripts, noir/offline-lista.js e o **sw.js (que agora é gerado: não editar na mão;** a regra fica em noir/offline-sw.js e a versão sai de QZ_VERSION). Sem isso o jogador fica com arquivo velho. tools/noir/teste.js não existe mais.
- **Na publicação, 24/12 à noite:** 1) Menus sem saída no iPhone (o dono viu no ranking): no Safari 100vh é maior que a área que aparece, e em 14 telas o VOLTAR ficava fora dela. A altura agora é `var(--tela)` (100dvh): **usar --tela, nunca 100vh, em tela nova.** noir/saida.js põe um X no canto se o botão de voltar de uma tela não couber (tela nova: pôr em TELAS). VOLTAR dos capítulos com borda e X das janelas com 44 px no toque. QA: tools/qa/saida.js. 2) Quem tinha a v30.01 passa para a nova sozinho; progresso conferido. 3) O launcher do PC baixa o jogo inteiro (menos cenas e vozes) antes de liberar o JOGAR.
- História: o dono escolheu a do Diego em 24/12.
- O que mudou: **vale para todos os jogadores, e é a nova direção visual do jogo.** 1) Os 7 mapas, personagens, zumbis, armas, efeitos e luz são desenhados no motor noir. 2) Campanha com prólogo, chefes próprios em cada capítulo (Seu Ademir, Moacir Desmanche, Toninho Recibo, Observador, Capitão Brito, O Afogado, Rei Momo e outros), trechos de van, posto, metrô, trem e túnel e três desfechos. 3) MISSÕES COM A GALERA: Van sem fim, Hordas, Battle e Defense, abrindo conforme os mapas vencidos. 4) MEU PERSONAGEM (rosto, corpo, cabelo, roupa e pintura). 5) Todos os menus, a sala online e as lojas no visual noir, mais limpos, com letra nova.
- **Ajuste de 24/12 à noite, a pedido do dono (só no endereço de teste, PR #133):** 1) No celular não dava para abrir porta nem comprar: o visual novo escondia o botão antigo e o toque caía no joystick. Agora há botão AÇÃO e o próprio aviso aceita toque. HUD de toque redesenhado, com mais espaço, e com PAUSA, MAPA, ADIANTAR, troca de arma e de granada (noir/toque.js). 2) Níveis de peso do desenho (noir/leve.js): celular começa num nível com cerca de um terço do trabalho por quadro, mira 60 quadros (antes 30) e desce sozinho se não aguentar. Abaixo de 30 quadros o jogo não fica mais em câmera lenta. 3) Título da tela de entrar centralizado. Rede não mudou; multi.js passou com dois jogadores. QA: tools/qa/toque.js <saida> <LxA>. **Falta conferir a fluidez num iPhone de verdade** (medido só com vídeo por software).
- **Carregamento, sem internet e minigames, 24/12 à noite, a pedido do dono (só no endereço de teste, PR #134):** 1) MEU PERSONAGEM ficava em "Carregando" para sempre e o jogo às vezes não abria: eram uns 800 pedidos pequenos e um que falhasse parava tudo. A arte de abrir vem agora em 5 pacotes (noir/pacote/, 11 MB, feitos por tools/noir/pacote.js), cada pedido tenta de novo, a tela mostra a porcentagem e oferece TENTAR DE NOVO. 2) O jogo fica guardado no aparelho e roda sem internet: a base (88 MB) desce sozinha no menu, e as cenas e vozes (110 MB) quando o jogador toca em BAIXAR. Service worker: ver "como mexer" acima. 3) Sair da van pela pausa deixava a etapa ligada e os outros minigames abriam dentro dela: corrigido. 4) MISSÕES COM A GALERA virou MINIGAMES. 5) Enquanto a arte baixa, o boneco antigo não aparece mais. QA: tools/qa/offline.js <saida> [--celular] [--so=velho,ruim,guarda,sem] [--porta=N].
- **Acessórios refeitos no personagem novo, 24/12 à noite, a pedido do dono (só no endereço de teste):** 1) os 66 acessórios que ainda usavam o desenho antigo grudado no tronco (mochilas, capas, cordões, medalhas, cachecóis, asas, chifres, auréolas, pranchas, tacos, violões, jetpack...) foram redesenhados em noir/aderecos.js, presos no osso certo (cabeça, tronco ou coxa) e na ordem certa (atrás ou na frente). Nenhuma roupa da loja usa mais desenho antigo; ids, preços e quem comprou não mudam. Skins de arma não mudaram. 2) MEU PERSONAGEM no celular: as abas viraram uma fila que rola e as peças, que ficavam escondidas no celular deitado, aparecem. QA: checagem nova do acessório do parceiro em tools/qa/multi.js --so-sala. Acessório novo na loja: tipo (`kind`) novo pede um desenho em T (aderecos.js), senão não aparece.
- O que continua: conta, moedas, Z-Coin, compras, skins, passe, nível, recordes, fases vencidas, criador de mapas, estúdios e CRM. A roupa e as skins de arma da conta vestem o corpo novo; rara e lendária continuam iluminando em volta. Personagem novo, recordes das missões e escolhas da história ficam guardados na conta (SAVE.d.noir).
- Online: campanha, infinito, Hordas, Battle e Defense a dois ou três. O convidado vê, apanha e vence os chefes novos (noir/rede.js = CHEFEON). **Casas, trechos entre capítulos, Van sem fim e o final com o Ralph só existem jogando sozinho;** a sala avisa quem está com versão antiga.
- Corrigido no caminho: zumbi do convidado que nascia perto do anfitrião; partida recusada pelo servidor quando os abates passavam do teto; linha QUEM do CRIE SEU PERSONAGEM encavalada; MARCUS virou MARCOS.
- Arquivos principais: noir/ (162 MB; README.md, CONTINUACAO.md e docs/ROTEIRO.md); tools/patches/v30.02-noir.js + tools/patches/v30.02-noir/trocas.json; tools/noir/lista.js; launcher/launcher.js (baixa o visual novo antes do JOGAR); QA tools/qa/noir.js, tools/qa/campanha.js (um robô joga os 7 capítulos), tools/qa/monitores.js, e `--rapido` em tools/qa/multi.js (`--so-chefes`), multi-efeitos.js, granadas-multi.js e historia-multi.js; prints production/qa/evidence/noir-v30.02/
- SQL: nenhum
- Versão: QZ_VERSION 30.02, CACHE qz-v30.02
- Pendências / cuidados: ler noir/CONTINUACAO.md antes de mexer. O jogo de sempre continua mandando em tudo (física, ondas, loja, rede); o noir desenha por cima. `?noir=0` abre com o desenho antigo, que também é o que aparece sem WebGL2. A abertura baixa uns 26 MB; cenas e vozes baixam quando aparecem. Testado no Chromium com vídeo por software: **falta placa de vídeo e celular de verdade (desempenho), Firefox, Safari, controle físico e dois aparelhos.** Vozes provisórias. Arma animada do estúdio (v29.74) fica parada na mão no visual novo. As peças do MEU PERSONAGEM são todas grátis: decisão do dono pendente. A história muda a da v30.00 (o Observador não é mais o Rafael). Testes antigos (mapas-25d, efeitos, luz, tudo-editavel, historia, capitulos) foram feitos para o desenho antigo e não foram rodados nesta versão. tools/qa/multi.js segue com os 2 erros de página ("reading 'items'"), e com `--three` as 2 falhas de voltar para a sala, que já existem na main.

### Demo noir — 2026-12-24 — jogo completo no visual noir, para o dono testar (não é versão)
- Quem: amigo (Diego / dimosu)
- Status: virou a v30.02 (o PR #131 entra inteiro no PR da v30.02; a pasta `prototypes/noir/` virou `noir/`)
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
Todas as migrações em `supabase/migrations/` até a v29_21 já estão aplicadas. O histórico antigo está no `git log` e em `docs/HISTORICO-ANTIGO.md`.
