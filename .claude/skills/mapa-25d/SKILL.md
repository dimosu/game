---
name: mapa-25d
description: Revisar e dar profundidade 2.5D a um mapa do Quebrada Z (piso em perspectiva, espessura de parede, soleira, sombra de contato, luz em paleta) e refazer arte no estilo pixelart-gaussiansplat. Use ao revisar um mapa da campanha ou criar arte de cenário nova.
---

# Mapa 2.5D (Quebrada Z)

O jogo é HTML5 canvas num `index.html` só (não é Godot). Mudanças entram por patch em `tools/patches/`.
O motor 2.5D é o módulo `PROF` (`tools/patches/v29.32-profundidade/prof.js`); os grafites são o `GRAFGEN`
(`.../grafite.js`). A referência de estilo é github.com/cobanov/pixelart-gaussiansplat (MIT).

## Regras de estilo (vindas da referência)

1. **Grade de pixel fixa na tela.** Nada de escala fracionada em arte de primeiro plano; quem cresce é o piso,
   linha a linha, e cada linha continua sendo pixel inteiro na tela.
2. **Paleta por voto.** Cor nova sai da paleta do próprio mapa (`mapPalette`), nunca de uma média.
3. **Rampa que guarda o matiz.** Sombra e luz escolhidas em OKLab com multa por mudar de matiz (`makePick`):
   laranja sombreado vira laranja escuro ou vermelho, nunca verde.
4. **Sombra fria, luz quente.** Tinta `[0.86+0.18·lit, 0.92+0.08·lit, 1.1-0.17·lit]` antes de escolher a cor.
5. **Contorno tinta.** Borda é o tom escuro da própria cor (com luz mínima), não preto puro.
6. **Luz translúcida vira faixa chapada.** Feixe, halo e fumaça abaixo de ~30% de opacidade somem.
7. **Sem dither por padrão.**

## Revisar um mapa

1. Prints de antes: `node tools/qa/mapas-25d.js <saida> index.html <mapa> noite` (e `dia`). Copiar para
   `/mnt/project-files/profundidade-25d/<mapa>/antes/`.
2. Ligar o mapa em `PROF.ON` e reaplicar o patch sobre o `index.html` da main.
3. Conferir nos prints (PC 1366x768 e celular 844x390, começo + porta à esquerda + porta à direita):
   - piso: juntas convergindo para o centro, frente mais escura e fria, poças de luz quente embaixo das lâmpadas;
   - paredes entre cômodos: face lateral virada para o centro, contorno tinta, some quando a porta abre;
   - soleira: faixa clara da parede entrando no piso em diagonal;
   - sombra de contato visível na frente dos pés (desenhada depois de `lights`, senão a luz apaga);
   - nada importante do cenário ficou coberto pelo piso (estrutura abaixo de G0, água, escada).
4. Ajustar por mapa se precisar (`PROF.CFG` hoje é global: K = crescimento do piso, KB = fundo das paredes,
   VY = linha do olho). Se um mapa pedir valor próprio, criar `PROF.MAP[id]` em vez de mudar o global.
5. Mandar antes/depois para o dono e só seguir para o próximo mapa com o ok dele. Merge só com ok.

## Arte nova

Grafite e arte de cenário nova são desenhadas por código, pixel a pixel, com rampa de 4 tons
(sombra, base, luz, brilho), contorno tinta e bloco 3D atrás (profundidade). Não reduzir foto: foto reduzida
vira chuvisco. Não copiar personagem ou marca conhecida.
