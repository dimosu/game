# Quebrada Z noir: guia para continuar

Para o David e para o Claude dele. Leia inteiro antes de editar. Escrito em 24/12/2026.

## 1. Onde estamos
- É o jogo completo, no visual noir, em `prototypes/noir/`. Base: `index.html` da **v30.00** (`fc8efb0`). A **v30.01** (criador de mapas solto, PR 130) **não** está aqui.
- O jogo publicado não foi alterado.
- Regras do repositório continuam valendo: ler `docs/REGISTRO-DE-UPDATES.md` antes, escrever a entrada no mesmo PR, nunca empurrar direto na `main`. Mesclar é publicar.

## 2. Abrir e testar
```
node tools/serve.js
```
http://localhost:8377/prototypes/noir/index.html

Teste automático, num Chrome invisível (precisa de Node 22+ e Chrome ou Edge; com o servidor acima ligado):
```
node prototypes/noir/testes/roda.mjs prototypes/noir/testes/exemplo.js saida.png
```
O corpo do teste é JavaScript dentro da página. `TT` (em `testes/teste.js`) ajuda: `TT.ini(0..6)` abre um capítulo, `TT.van()` abre a van, `TT.tecla` aperta tecla de verdade, `TT.esp(ms)` espera.
- Sempre comece com `SAVE.save = SAVE.push = () => {}`.
- Para pular cena, chame `CINE.pula()` com espera entre as chamadas. Um `while (CINE.on) CINE.pula()` sem espera trava a página.
- No máximo 2 navegadores de teste juntos.

## 3. Como funciona
O jogo original continua mandando em tudo: física, ondas, armas, loja, save, rede. O noir é uma camada por cima.

1. `index.html` é o jogo da v30.00 com ganchos do tipo `if (window.CASAS) ...`. Para ver só o que mudou:
   ```
   git show fc8efb0:index.html > /tmp/base.html
   git diff --no-index --ignore-space-at-eol /tmp/base.html prototypes/noir/index.html
   ```
2. `ponte.js` lê o estado do jogo (`S`) e passa para o motor.
3. `motor.js` desenha em WebGL2 (planos em pixel numa cena 3D, luz, névoa, chuva, reflexo).
4. `fases.js` tem os mapas; `etapas.js` e `viagem.js`, os trechos fora das ondas.
5. `cinema.js` toca o que está em `roteiro.js`.

A ordem dos `<script>` no fim do `index.html` importa. Arquivo novo entra lá.

### Mapa dos arquivos
| Assunto | Arquivos |
|---|---|
| Motor, ponte e HUD | `motor.js` `ponte.js` `hud.js` `telas.js` `espelhos.js` |
| Mapas e casas | `fases.js` `casas.js` `historia.js` |
| Trechos entre capítulos | `etapas.js` (prólogo e base) `viagem.js` (van, posto, metrô, trem, túnel) `paredevan.js` |
| História e cenas | `roteiro.js` (dados) `cinema.js` `palco.js` `momentos.js` `particulas.js` `duvida.js` `humano.js` `final.js` |
| Objetivo, seta e rádio | `motivos.js` `guia.js` `pergaminho.js` |
| Volta depois da morte | `checkpoint.js` `socorro.js` |
| Chefes | `viloes.js` (um por fase) `ademir.js` `agente.js` `mecha.js` `estilos.js` `golpes.js` `golpesom.js` `entradas.js` `despedidas.js` `respeito.js` `feridas.js` `lente.js` |
| Combate | `combate.js` `dano.js` `armas.js` `acessorios.js` `mecanicas.js` |
| Corpos e animação | `boneco.js` `poses.js` `corpos.js` `figura.js` `ator.js` `roupas.js` |
| Criar personagem | `atelie.js` `provador.js` |
| Parceiros e lojas | `ajuda.js` `lojistas.js` `herdados.js` |
| Modos | `menu.js` `missoes.js` |
| Controle e som do menu | `controle.js` `menusom.js` |
| Só da demo | `demo.js` |

### Pastas
| Pasta | O que tem |
|---|---|
| `pecas/` | cenário, pessoas, roupas, atlas (`etapas/lista.json` lista as peças das etapas) |
| `cenas/` | ilustrações das cenas, `voz/` (falas e `lista.json`), `cam/` (cenas em camadas) |
| `jogo/` | dados e atlas do motor |
| `skins/` | skins prontas |
| `media/sfx/`, `audio/` | só os sons novos ou trocados. O resto vem da raiz do repositório |

## 4. O que a demo tem de diferente
Ao levar para o jogo principal, desfaça estes pontos:
- `<base href="../../">` e `demo.js` no começo do `index.html`.
- Caminhos `prototypes/noir/...` no `index.html` e nos `.js`.
- `QZDEMO.midia(...)` nos sons, `window.QZDEMO ||` em `unlocked()` (abre todos os capítulos) e o desvio em `NET.login()`.
- `false &&` no registro do service worker, o login do app de computador retirado e o `<link rel="manifest">` retirado.

## 5. Caminho sugerido para virar jogo
1. Decidir com o dono: substitui, vira modo à parte ou fica como demo. Também decidir qual história vale.
2. Fazer um patch em `tools/patches/`, como nas outras versões, com os ganchos do diff do item 3.
3. Trazer a v30.01. O patch dela mexe no desenho dos cômodos e no criador de mapas. O noir não usa esses desenhos nas fases, mas as funções vizinhas são as mesmas: aplicar e testar o criador com o noir ligado e desligado.
4. Pôr a mídia num lugar definitivo e acertar a lista do `sw.js`. São cerca de 190 MB: baixar por capítulo, não tudo na instalação.
5. Testar online com duas pessoas antes de publicar.

## 6. Erros que já aconteceram: não repita
- **Travada com upgrades.** Nunca ler medida da tela (`clientWidth`, `getBoundingClientRect`, `innerText`) dentro do laço do jogo, nem usar `:has()` no `body`. Use o tamanho guardado em `ponte.js` e as classes `comLoja`, `comTela` e `hudFixo` (`telas.js`).
- **Marcos andando sozinho depois da cena.** Toda cena começa com `soltaTudo()`, e soltar a tecla durante a cena tem de chegar ao jogo.
- **Zumbi batendo através da parede.** Dano passa por `zAtras()`, `CASAS.junto()` e `CASAS.pega()`. Golpe novo também precisa passar.
- **Cena travada.** Quadro de boca que não existe precisa de reserva. Cena que espera escolha (arsenal da van) não avança sozinha.
- **Horda sem saída depois da morte.** Etapa nova precisa de `marco()` e `volta()` no checkpoint, com munição e loja por perto.
- **História fora de ordem.** O botão PRÓXIMA MISSÃO precisa de `HIST.escolhe("camp")` antes de começar.
- **Emenda na música.** `<audio loop>` deixa um buraco. A música do menu usa a classe `Laco`.
- **Nomes globais ocupados:** `FORCA`, `DEG`, `TONS`, `LUZPX`, `NIT`, `soltaTudo`, `TAM`. Os scripts dividem o mesmo espaço, então confira antes de criar `const` no topo de um arquivo.

## 7. Regras de criação que não podem quebrar
A lista toda está em `docs/REGRAS-DE-ARTE.md`. As principais:
- O rosto, o corpo e as cores de cada personagem são fixos.
- Pixel limpo. Toda luz tem fonte visível.
- História sempre à noite. Os outros modos sorteiam o período.
- Um chefe por fase, com corpo, golpes, entrada e derrota próprios.
- O Marcos não conta a dor para ninguém vivo, só para quem está morrendo. O primeiro a ouvir é o irmão, no fim.
- O irmão ser o vilão é segredo até o final: nenhuma fala entrega.
- Nada de menu, HUD ou música da partida por cima de cena.
- O jogo não faz discurso religioso. Igreja e Cristo ficam como cenário.
- Referências servem para estudo. Nunca copiar arte, código ou voz de alguém.

Leia também: `docs/ROTEIRO.md`, `docs/PERSONAGENS.md`, `docs/ESTUDO-EMOCAO.md` e `docs/CONFERENCIA.md` (pedido por pedido, o que está feito e testado).

## 8. O que falta
**Testar com gente de verdade**
- Campanha inteira de ponta a ponta, controle físico, celular, Firefox e Safari.
- Sala online com duas pessoas. Battle, Defense e Hordas já viajam na partida; na demo o online está desligado.

**Programar**
- Van online: a estrada não é sincronizada. Cada um joga na própria van.
- Volta do checkpoint na van: munição e dinheiro prontos, não testada.
- Primeira abertura da loja: engasgo de cerca de 0,1 segundo.
- Cortar a mão do zumbi sem matar.
- Três cabeças de figurante (`cab-a`, `cab-b`, `cab-ademir`) dão 404 no prólogo. O jogo usa o desenho reserva e segue.
- Conferir na tela: dano do disco da maquita, geladeira aberta, espinhos.

**Arte e voz**
- Camadas e bocas animadas nas cenas que ainda são uma ilustração só. Faltam também a gente e o fundo de `g2` e `g3`.
- Dublagem: as vozes de agora são sintéticas e provisórias.

Os arquivos de origem da arte e do som (3,4 GB: folhas, camadas, geradores) estão com o Diego. Peça a ele quando precisar refazer uma peça.

## 9. Licenças
- Efeitos de explosão e fumaça: Super Pixel Effects Gigapack, de Will Tice (unTied Games). O crédito em AJUSTES > CRÉDITOS é obrigatório. O pacote original não pode entrar no repositório nem treinar IA; aqui só há o atlas já montado.
- Vozes, músicas e ambientes foram gerados para o jogo.
- Nunca subir senha, chave, e-mail ou dado de jogador.

## 10. Primeira mensagem para o seu Claude
> Leia `prototypes/noir/CONTINUACAO.md`, `prototypes/noir/docs/REGRAS-DE-ARTE.md` e `docs/REGISTRO-DE-UPDATES.md`. Abra a demo e confira que o menu, o prólogo e um capítulo funcionam. Depois me diga o que falta e proponha a ordem, sem mudar o jogo publicado.
