# Protótipo: peças noir para o criador de mapas

**Status:** completo para análise. Não está no jogo dos jogadores. O `index.html` da raiz não foi alterado e nada do jogo importa esta pasta.

## Hipótese
Dá para trocar o traço de todas as peças, paredes e fundos do criador de mapas por pixel art realista, sem mudar regra, tamanho nem colisão. Os 7 mapas do jogo foram remontados com elas.

## Como abrir
```
node tools/serve.js
```
http://localhost:8377/prototypes/noir-assets/index.html

- **Peças:** no criador, categoria "NOIR" para as novas; as do jogo aparecem na categoria de sempre, com "· noir" no nome.
- **Cômodos prontos:** 37, em listas "· NOIR".
- **Mapas:** em MEUS MAPAS, "COMEÇAR DE UM MAPA NOIR". São os 7 da campanha (já na versão da v30.00) e o de demonstração, "RUA DA NENA NOIR". Cada um abre como cópia, para mexer à vontade.
- **Luz:** usa a luz nova do jogo (AJUSTES > Luz nova).
- **Tecla N** (ou o botão) liga e desliga o traço noir, para comparar.
- Funciona só neste protótipo: um mapa que usa peça `nr-` ou `nz-` não abre no jogo publicado.

## O que tem
| | Quantidade |
|---|---|
| Peças do jogo redesenhadas | 426 |
| Peças novas (casas, muros, grades, desgaste, pichação solta) | 133 |
| Só escurecidas por código, sem desenho novo | 4 veículos militares, o tapete e 45 armas |
| Paredes de cômodo em módulos | 7: reboco, muro, tijolo, cimento, azulejo, madeira, listras |
| Saídas de zumbi | 14 |
| Fundos (dia e noite) | 37 |
| Cômodos prontos do jogo recriados | 37 |
| Mapas | os 7 da campanha e o de demonstração |

![Rua da Nena](previa/1-rua-da-nena.jpg)
![Mapas](previa/2-mapas.jpg)
![Peças](previa/3-pecas.jpg)

Efeitos animados, varais, fios, luzinhas e canos continuam com o desenho do jogo, com menos cor quando dá.

## Como as peças encaixam
- **Parede de cômodo:** módulos de 64 px com a mesma borda e 8 variações sorteadas. Estica e muda de cor.
- **Grade, cerca e muro:** repetem no passo exato dos postes. Lado a lado ou esticados, viram uma peça só.
- **Casa:** cresce em largura e altura e aceita cor.
- **Pichação:** é só a tinta, para pôr sobre qualquer parede.
- **Peça não leva o próprio nome escrito.** Letreiro de loja pode.

## Arquivos
| Caminho | O que é |
|---|---|
| `index.html` | abre o jogo do repositório e, só na memória do navegador, liga o `noir.js` |
| `noir.js` | registra as peças no criador e troca o desenho das que já existem |
| `demo.js` | monta o mapa de demonstração e deixa o ar da noite mais limpo |
| `pecas/` | peças prontas, uma imagem por peça, mais a folha e o catálogo usados pelo protótipo |
| `prototipo/` | arte do teste noir anterior (personagens, cenários, armas) |
| `ferramentas/` | scripts que geram, recortam e juntam a arte |

## Como a arte é feita
1. Um gerador de imagem desenha a folha em alta, com o desenho do jogo como guia de forma e tamanho.
2. Os scripts tiram o fundo, reduzem para a grade do jogo e fecham a paleta.
3. `apaga.py` remove nome de peça que o gerador tenha escrito nela.
4. `portao.py` monta o portão de enrolar arrombado com o material das fachadas.
5. `modulares.py` faz por código as paredes lisas e o alambrado, onde qualquer marca denunciaria a emenda.
6. `junta.py` monta o pacote.

## Defeito do jogo achado aqui
Oito peças do criador (altar de velas, memorial, três barracas militares, cozinha de campanha, torre de holofote e guarita) não dizem a força da luz. Com a luz nova ligada, o valor vira `NaN` e abre um buraco preto na tela. Acontece no jogo publicado, por exemplo no pedestal do CRISTO REDENTOR. Este protótipo completa o valor só na memória (`noir.js`); o conserto no jogo precisa de um patch próprio.

## O que não foi coberto
- Personagens, zumbis, peças animadas, telas e efeitos continuam os do jogo.
- Não testado em celular, Firefox, Safari, app de PC nem online.
- Helicóptero e outras peças que os mapas ampliam em 1,5 vez ficam com o pixel mais grosso.
