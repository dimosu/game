# Protótipo: luz volumétrica no jogo original

**Status:** concluído como teste visual. Aguarda a decisão do dono. Não está no jogo dos jogadores.

## Hipótese
Dá para ter luz dinâmica, ar com volume, fumaça, reflexo e foco de lente no Quebrada Z sem mudar nenhum desenho, só trocando a etapa final em que o jogo monta a imagem.

**Resultado: dá.** Os sprites, os mapas e as regras são os do `index.html` do repositório. O protótipo lê esse arquivo na hora de abrir, então acompanha a versão que estiver na branch.

## Como abrir
```
node tools/serve.js
```
- Rua da Adega, de noite: http://localhost:8377/prototypes/luz/index.html?mapa=adega&hora=noite
- Clique em "CLIQUE PRA ENTRAR"; a partida começa sozinha.
- **Tecla L** liga e desliga a luz nova, para comparar no mesmo lugar.
- `mapa`: adega, lava, quadra, laje, cristo, copa, lapa. `hora`: noite, tarde, dia. `clima`: rain, storm, sand.
- O protótipo desliga a gravação: não mexe em conta, moeda, recorde nem progresso.

## Prévias
| | |
|---|---|
| ![rua](previa/1-rua-antes-depois.jpg) | ![bar](previa/2-bar-antes-depois.jpg) |
| ![carro](previa/3-carro-e-skin-antes-depois.jpg) | ![hotel](previa/4-hotel-tarde-antes-depois.jpg) |
| ![tiro](previa/5-tiro-na-rua.jpg) | ![diamante](previa/6-skin-diamante.jpg) |
| ![baile](previa/7-baile-na-chuva.jpg) | ![lapa](previa/8-lapa-tarde.jpg) |

## O que o visual faz
- **Luz:** postes, lâmpadas, máquinas, neon, lanterna, fogo, tiro e explosão iluminam cenário e personagens e fazem sombra.
- **Tiro:** contorno de luz na arma, no personagem e nos zumbis mais perto. Some com a distância.
- **Ar:** o facho aparece na fumaça. O clarão fica preso nela, sobe e se desfaz; foco maior deixa mancha maior e que dura mais.
- **Piso:** rua fosca com poças (mais poças na chuva), interno polido, madeira pela metade, areia seca.
- **Vidro:** reflexo leve de quem está na frente. Vidro de carro é o mais vivo; geladeira e máquina, quase nada, para dar para ver dentro.
- **Lataria:** reflete torto, como chapa curva. Pneu, roda, para-choque e a base do carro são foscos e não refletem.
- **Skins com luz** (neon, arco-íris, brasa, diamante, sambódromo, baile, São João e as animadas do estúdio): brilham e iluminam o que está em volta, na cor do próprio desenho.
- **Lente:** fundo e primeiro plano desfocados; personagem sempre nítido.

## Como funciona
1. `index.html` busca o `index.html` do jogo e, só na memória do navegador, acrescenta os dois arquivos abaixo.
2. `vidro.js` marca onde o jogo desenha vidro e pintura de carro. A marca acompanha a figura quando ela é copiada e some onde algo opaco é pintado por cima.
3. `luz.js` troca a função `render()`. O jogo desenha em 7 camadas (céu, fundo, cenário, gente, frente, brilho, mira e texto), que viram texturas. O WebGL2 junta tudo em passos: máscaras, desfoque, luz, rastro da fumaça, ar, junção com piso e vidro, brilho e cor final.

Sem WebGL2, ou depois de 3 erros, o jogo volta sozinho ao visual de sempre.

### Onde ajustar (`luz.js`)
| O quê | Onde |
|---|---|
| Cor, névoa e brilho de cada período | `HORA` |
| Material do piso de cada cômodo | `PISO` |
| Quais skins acendem | `ACESA` |
| Força do reflexo de cada vidro | últimos números em `AVISOS`, no `index.html` |
| Rastro na fumaça | passo `rastro` |

`LUZ3.mede()` no console devolve o tempo da placa de vídeo por quadro.

## O que foi conferido
- Os 7 mapas abertos com a versão final, entre noite, tarde, dia e chuva: nenhum erro.
- 18 s de combate automático na Adega, 156 tiros e explosões: nenhum erro.
- Placa RTX 3060, imagem de 1280×784: de 3 a 7 ms por quadro (60 quadros por segundo dão 16,6 ms).

## O que falta conferir
- Celular, placa integrada, Firefox, Safari e app de PC. **É o maior risco:** celular fraco provavelmente vai precisar de um nível de qualidade menor.
- Partida online com o visual novo.
- Imagem maior que 1280×784.

## Para levar ao jogo
Conforme as regras do repositório, o código do protótipo não vai direto para produção.
1. Reescrever como patch `tools/patches/vXX.YY-luz.js`, com o módulo de luz numa pasta própria.
2. Pôr as marcas de vidro nas funções de desenho, no lugar dos avisos em memória. Peça nova de vidro ou carro precisa da marca dela.
3. Ligar aos perfis de aparelho que já existem (`QUAL`) e criar uma opção em AJUSTES. Sugestão: começar desligado no celular.
4. Testar em aparelhos de verdade e no online antes de publicar.

O endereço do protótipo usa caminhos da raiz (`/index.html`), então ele só abre no servidor local, não no site.
