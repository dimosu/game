# Protótipo: peças noir para o criador de mapas

**Status:** em andamento, primeira leva de peças. Não está no jogo dos jogadores. O `index.html` da raiz não foi alterado e nada do jogo importa esta pasta.

## Hipótese
Dá para trocar o traço de todas as peças, paredes e fundos do criador de mapas por pixel art realista, sem mudar regra, tamanho nem colisão. A meta é recriar os 7 mapas com peças soltas.

## Como abrir
```
node tools/serve.js
```
http://localhost:8377/prototypes/noir-assets/index.html

- **Peças novas:** no criador, categoria "noir".
- **Mapa de demonstração:** "RUA DA NENA NOIR", em MEUS MAPAS, "COMEÇAR DE UM MAPA NOIR". O mapa vira uma cópia sua, para mexer à vontade. Rua, largo e abrigo montados só com peças noir (menos geladeira, mesa de upgrade, luminárias, fogo e teto, que são do jogo).
- **Com a luz volumétrica:** abra com `?luz` no fim do endereço. Junta estas peças com o protótipo `prototypes/luz/`: poças, reflexo no chão molhado, fachos e névoa.
- **Tecla N** (ou o botão) liga e desliga o traço noir, para comparar.
- Funciona só neste protótipo: um mapa que usa peça `nr-` ou `nz-` não abre no jogo publicado.

## O que tem nesta leva
| | Quantidade |
|---|---|
| Peças do jogo redesenhadas | 106 |
| Peças novas | 73 (25 delas vêm do teste noir anterior) |
| Fundos (dia e noite) | 37 |
| Saída de zumbi | 1: portão de enrolar arrombado |
| Parede de cômodo | 1: reboco liso, provisório, feito por código |

![Rua da Nena](previa/1-rua-da-nena.jpg)
![Mapa completo](previa/2-mapa-completo.jpg)
![Peças](previa/3-pecas.jpg)

Peça sem versão noir continua com o desenho do jogo.

## Como as peças encaixam
- **Parede de cômodo:** módulos de 64 px com a mesma borda e 8 variações sorteadas. Estica e muda de cor.
- **Casa:** cresce em largura e altura e aceita cor.
- **Peça não leva o próprio nome escrito.** Letreiro de loja pode.

## Arquivos
| Caminho | O que é |
|---|---|
| `index.html` | abre o jogo do repositório e, só na memória do navegador, liga o `noir.js` |
| `noir.js` | registra as peças no criador e troca o desenho das que já existem |
| `demo.js` | monta o mapa de demonstração e deixa o ar da noite mais limpo quando `?luz` está ligado |
| `pecas/` | peças prontas, uma imagem por peça, mais a folha e o catálogo usados pelo protótipo |
| `prototipo/` | arte do teste noir anterior (personagens, cenários, armas) |
| `ferramentas/` | scripts que geram, recortam e juntam a arte |

## Como a arte é feita
1. Um gerador de imagem desenha a folha em alta, com o desenho do jogo como guia de forma e tamanho.
2. Os scripts tiram o fundo, reduzem para a grade do jogo e fecham a paleta.
3. `apaga.py` remove nome de peça que o gerador tenha escrito nela.
4. `portao.py` monta o portão de enrolar arrombado com o material das fachadas.
5. `junta.py` monta o pacote.

## Falta fazer
- Muros, grades e cercas em módulos que repetem sem emenda, mais as paredes de tijolo, azulejo, madeira e cimento.
- Desgaste e pichação soltos.
- Os 7 mapas do jogo recriados e as outras saídas de zumbi.
- O resto das peças do criador. `junta.py --so-prontas` deixa de fora o que ainda não tem desenho novo.

## O que não foi coberto
- Personagens, zumbis, armas, peças animadas, telas e efeitos continuam os do jogo.
- Não testado em celular, Firefox, Safari, app de PC nem online.
