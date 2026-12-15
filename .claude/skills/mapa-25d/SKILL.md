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

## Props 3D em pixel: Ink Studio + acabamento gaussiansplat

Fábrica em `tools/ink/` (Ink Studio da Silicon Jungle, MIT, fixado num commit no `package.json`; roda só na CPU,
sem placa de vídeo). Primeira vez: `cd tools/ink && npm install`.

1. Cena nova em `tools/ink/cenas/<id>.js` (copie uma existente). Medidas em METROS; `require('./_qz')` dá a câmera
   igual para todos (1 m = ~40 px, zumbi de 1,8 m = ~75 px) e as rampas de cor da identidade (escuro frio, luz quente).
   Peças: `S.box(centro, meia-medida, mat, {rd})`, `S.ball`, `S.tube(pontos, r0, r1)`, `S.lathe(base, altura, raio|fn)`,
   `S.torus(c, R, r, mat, {ax: QZ.EM_PE})`, buraco com `{neg: 1}`, peças que se fundem com `S.grp(k)`.
2. `python3 tools/ink/assar.py [id ...]` faz: render em pixel nativo (`export-layers --px 1`) -> luz em paleta pela
   normal (sombra fria, luz quente, cor escolhida de volta na rampa em OKLab sem trocar o matiz) -> linha onde a
   profundidade salta -> contorno tinta seletivo -> corte, pivô no pé -> `media/ink/props.png` + `props.json`.
   Prévias 6x em `tools/ink/previa/` (não vão para o jogo).
3. No jogo: `INK` (patch `v29.32-profundidade/ink.js`) assenta os props no chão de trás de cada cômodo pela tabela
   `SALAS`, longe de perk, saída, escada, porta, baú, banca e spawn, com sombra de contato. Só nos mapas em `PROF.ON`.
   `INK.desenha(c, id, x, y, flip)` desenha um prop em qualquer lugar (física, objetos soltos).
4. Reaplicar o patch (o patch lê `media/ink/props.json`) e conferir com `tools/qa/mapas-25d.js` de dia e de noite.
