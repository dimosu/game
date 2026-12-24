# Demo: Quebrada Z noir (jogo completo)

**Status:** jogável do começo ao fim, para o dono testar e decidir. Não está no jogo dos jogadores e não muda nenhum arquivo dele.

## Como abrir
```
gh pr checkout NUMERO_DO_PR --repo quebradaz/game
node tools/serve.js
```
Abra http://localhost:8377/prototypes/noir/index.html no Chrome ou no Edge, clique em "CLIQUE PRA ENTRAR" e use um fone.

Se o PR for mesclado, a demo também abre em `quebradaz.github.io/game/prototypes/noir/`, sem trocar o jogo atual.

## O que testar
| Modo | Onde |
|---|---|
| **História** (prólogo, 7 capítulos, van, posto, metrô, trem, túnel, dois finais) | JOGAR > Campanha |
| **Van sem fim, Hordas, Battle, Defense**, sozinho ou com até 2 parceiros do computador | MISSÕES COM A GALERA |
| **Criar personagem** (corpo, rosto, cabelo, roupas, pintura, skins) | MEU PERSONAGEM |

Todos os capítulos começam abertos. Em ordem, a história faz mais sentido.

**Teclas:** A/D andar, W pular, S agachar, mouse mirar e atirar, R recarregar, Q trocar de arma, V coronhada, F chute, E usar, N adiantar a onda. A tela de ajuda do jogo tem a lista completa.

## Prévias
| | |
|---|---|
| ![Prólogo](previa/1-prologo.jpg) | ![Battle](previa/2-battle.jpg) |
| ![Van](previa/3-van.jpg) | ![Lapa](previa/4-lapa.jpg) |
| ![Defense](previa/5-defense.jpg) | ![Horda de tarde](previa/6-horda.jpg) |
| ![Cena](previa/7-cena.jpg) | ![Personagem](previa/8-personagem.jpg) |

## O que está isolado
- **Conta e servidor:** `demo.js` bloqueia todo pedido para fora. Não há login, ranking, loja paga, feedback nem sala online.
- **Progresso:** guardado no aparelho com o prefixo `noir:`. O save do jogo de verdade não é lido nem alterado.
- **Sem service worker** e sem manifesto: não mexe no cache do jogo instalado.

## O que foi testado
No Chrome, 1280x720, nesta pasta: menu com a música nova, abertura da história e prólogo, van, começo do Lava-rápido, do Cristo e da Lapa, Battle, Defense, Hordas, Van sem fim e a tela de personagem. Nenhum pedido saiu para o servidor e o save real ficou intacto.

**Não foi testado:** a campanha inteira de ponta a ponta nesta pasta, controle de verdade, celular, Firefox, Safari e sala online com duas pessoas.

## Decisões do dono
1. Vira o jogo principal, um modo à parte ou fica só como demo?
2. A história daqui é outra versão da campanha. Qual vale: esta ou a da v30.00?
3. O peso: esta pasta tem cerca de 190 MB.

**Para continuar a programação, leia [CONTINUACAO.md](CONTINUACAO.md).**
