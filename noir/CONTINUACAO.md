# Quebrada Z noir: guia para continuar

Para o David e para o Claude dele. Leia inteiro antes de editar. Escrito em 24/12/2026.

## 1. Onde estamos
- Desde a **v30.02** isto é o jogo principal: `index.html` da raiz + `noir/`. A demo `prototypes/noir/` (PR 131) deixou de existir. O jogo é o da v30.01, com o criador de mapas solto. Desde a v30.10 o criador de mapas também desenha neste motor (`criador.js`, `criador-pecas.js`, `criador-copia.js`, `criador-texto.js`; `PONTE.vista` mostra um mapa parado).
- Regras do repositório continuam valendo: ler `docs/REGISTRO-DE-UPDATES.md` antes, escrever a entrada no mesmo PR, nunca empurrar direto na `main`. Mesclar é publicar.
- Desde a **v30.11** o motor é o único desenho do jogo: o antigo foi apagado e `?noir=0` não faz mais nada. Aparelho sem WebGL2, ou em que a arte não baixou, vê um aviso com TENTAR DE NOVO (`recado` em `ponte.js`).
- Arquivo novo ou mudado em `noir/`: subir o `?v=` de todas as tags `noir/*.js` no `index.html` junto com a versão, senão o navegador pode misturar versões. Arte nova que aparece já na abertura: rodar `node tools/noir/lista.js` (lista que o app de PC baixa antes do JOGAR).

## 2. Abrir e testar
```
node tools/serve.js
```
http://localhost:8377/index.html

Teste automático, num Chrome invisível (precisa de Node 22+ e Chrome ou Edge; com o servidor acima ligado):
```
node noir/testes/roda.mjs noir/testes/exemplo.js saida.png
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
   git diff --no-index --ignore-space-at-eol /tmp/base.html noir/index.html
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
| HUD de toque (celular) | `toque.js` (botões, AÇÃO, pausa, mapa, adiantar; QA em `tools/qa/toque.js`) |
| Câmera e tamanho da HUD no celular | números em `CONFIG.view.cel` (index.html), câmera em `PT.longe` e `PT.quadro` (`ponte.js`), transparência em `rua.js`; QA em `tools/qa/camera.js` |
| Peso do desenho por aparelho | `leve.js` (5 níveis; desce e sobe pelos quadros por segundo, AJUSTES > qualidade fixa) |
| Mapas e casas | `fases.js` `casas.js` `historia.js` |
| Trechos entre capítulos | `etapas.js` (prólogo e base) `viagem.js` (van, posto, metrô, trem, túnel) `paredevan.js` |
| História e cenas | `roteiro.js` (dados) `cinema.js` `palco.js` `momentos.js` `particulas.js` `duvida.js` `humano.js` `final.js` |
| Objetivo, seta e rádio | `motivos.js` `guia.js` `pergaminho.js` |
| Volta depois da morte | `checkpoint.js` `socorro.js` |
| Fim de capítulo: prêmios e CONTINUAR A HISTÓRIA | `continua.js` (window.CONTINUA): próximo capítulo, bônus, sala online junta e o CONTINUAR do menu entre capítulos |
| Chefes | `viloes.js` (um por fase) `ademir.js` `agente.js` `mecha.js` `estilos.js` `golpes.js` `golpesom.js` `entradas.js` `despedidas.js` `respeito.js` `feridas.js` `lente.js` |
| Combate | `combate.js` `dano.js` `armas.js` `acessorios.js` `mecanicas.js` |
| Corpos e animação | `boneco.js` `poses.js` `corpos.js` `figura.js` `ator.js` `roupas.js` |
| Criar personagem | `atelie.js` `provador.js` `roupas-novas.js` (150 peças, gerado) |
| Quem protagoniza a história | `papel.js` (nomes e falas para quem joga de Marcos ou de Duda) `eu-cena.js` (o personagem da pessoa no lugar do Marcos pintado) |
| Miniatura das cenas | `mini.json`, feito por `tools/noir/mini.py`: aparece enquanto a ilustração não chega. Cena nova: rodar de novo |
| Física do que se leva solto | `balanco.js` (capa, mochila, corrente, asa, barra de casaco) |
| Queda dos corpos (Jolt) | `tombo.js` (corpos, juntas e chão) `fisica.js` (vento, sopro da explosão, chute; tetos por aparelho) `jolt/` (a biblioteca) |
| Bichos, mato, vultos e luzes vivas | `natureza.js` (window.NATUREZA) |
| Tiro, impacto, explosão, fogo, sangue e poeira | `efeitos.js` (window.EFEITOS) |
| Parceiros e lojas | `ajuda.js` `lojistas.js` `herdados.js` |
| Modos | `menu.js` `missoes.js` |
| Controle e som do menu | `controle.js` `menusom.js` |
| Online | `rede.js` (chefes) |

### Desenho leve (`desenhaLeve` em `motor.js`, v30.30)
Os níveis 2 a 5 de `leve.js`, fora do computador, têm `simples: 1` (desde a v30.36; antes só o 3 e o 4) e usam outro caminho: `agrupa()` junta as peças por imagem e escreve uma linha por peça numa textura de dados, `geo` desenha cada grupo de uma vez, da frente para o fundo, `luz` roda em metade da largura e da altura, `lisa` tira o pontilhado do ar e `fim` já escreve na tela. Não há reflexo, foco, grão nem cópia da imagem inteira. Os programas ficam em `levePr()` e só são montados no primeiro uso.
- Mudou um shader do caminho completo (peça, luz, ar, cor final)? Confira o par dele em `levePr()`.
- Até 18 corpos, os bonecos vão numa folha de um terço da altura (`folhaDaVez` em `boneco.js`); `CEL.kv` corrige a coordenada.
- `body.qzLeve` está ligado nesses níveis, para o CSS do painel.
- Medir e comparar: `node tools/qa/a05.js <saida> --mapas=0 [--raiz=pasta da versão antiga]`.
- **Vários aparelhos de uma vez (v30.36):** `node tools/qa/aparelhos.js <saida> [--so=go,ip11] [--raiz=outra pasta]` imita 7 celulares e falha se algum ficar sem imagem.
- **Placa sem cor de ponto flutuante** (Android antigo): `olhaPlaca()` testa ao abrir. Sem ela as telas são RGBA8, o desenho leve é obrigatório e a luz passa por `GU`/`UL` (guarda e lê luz e ar) e `BG`/`BL` (brilho). Shader novo que grava ou lê essas telas usa as mesmas funções, senão sai escuro ou estourado nesses aparelhos.
- **Programas:** `prog(v, f)` só compila quando é usado. `MOTOR.prepara(leve)` adianta os de um caminho, sem parar o jogo. As entradas têm lugar fixo (`FIXO`: a, b, c, e).
- **Folha grande dos corpos** (`boneco.js`, uns 20 MB): só nasce quando o desenho precisa dela.

### Pastas
| Pasta | O que tem |
|---|---|
| `pecas/` | cenário, pessoas, roupas, atlas (`etapas/lista.json` lista as peças das etapas) |
| `cenas/` | ilustrações das cenas, `voz/` (falas e `lista.json`), `cam/` (cenas em camadas) |
| `jogo/` | dados e atlas do motor |
| `skins/` | skins prontas |
| `pacote/` `pacote.js` `pacote-lista.js` | a arte de abrir junta em poucos arquivos (feito por `tools/noir/pacote.js`, não editar) |
| `versao.js` | gerado pelo `monta.js`: diz à página de que versão são os arquivos no ar. Quem usa é o ARRANQUE, no começo do `index.html`, que só tira a capa com tudo carregado e da mesma versão |
| `offline.js` `offline-sw.js` | guarda o jogo no aparelho e joga sem internet (lista feita por `tools/noir/offline.js`) |
| `media/sfx/`, `audio/` | só os sons novos ou trocados. O resto vem da raiz do repositório |

### Corpos, bichos e efeitos (v30.42)
- **É só desenho.** Nada daqui machuca, bloqueia, vale ponto ou vai pela rede: cada aparelho faz a sua queda e os seus bichos a partir do que o jogo já manda. Regra de jogo continua no `index.html`.
- **Queda:** `TOMBO` troca a `Queda` de `boneco.js` por corpos da Jolt com a mesma interface. Sem a biblioteca, nos dois níveis mais leves do celular ou acima do teto de corpos (`T.max` em `fisica.js`), vale a queda antiga, que continua no código. Corpo não bate em corpo: batendo, um segurava o outro de joelhos. Mexeu nas juntas ou no peso: `node tools/qa/tombo.mjs`.
- **Bichos e plantas:** quanto cabe em cada nível está em `TETO` (`natureza.js`). Bicho entra e sai pela beira da tela, pelo céu ou por trás de peça grande. `NATUREZA.agora("heli")` chama um na hora, para testar.
- **Efeitos:** `ponte.js` avisa o que aconteceu e `EFEITOS` põe luz, partícula e fumaça. Partícula sem `luz` brilha sozinha; com `luz` só aparece onde há luz. Fumaça de explosão tem que ser escura (perto de 0,2), senão vira nuvem branca.
- **Tiro do parceiro:** `tiroNet` (contado em `shotFx`, no index.html) avisa a ponte para fazer clarão, luz e coice na mão dele.
- Trocar a versão da Jolt: `node tools/noir/jolt.js`. O servidor precisa entregar `.mjs` como JavaScript e `.wasm` como `application/wasm`.
- QA: `node tools/qa/vida.js <saida> --mapas=0,1 --so=mapa,bichos,tiro,boom,mortos,video [--celular] [--periodo=dia]`.

### Rádio e mapa da partida (`radio.js`, `window.RADINHO`, v30.18)
- Abre com `UI.phoneOpen(aba)` (`mis`, `mapa`, `conv`, `ficha`) e fecha com `UI.phoneClose()`: M, botão RÁDIO do celular, touchpad, VIEW segurado. Substitui o celular antigo; a página `#phone` é a mesma.
- Não tem regra de jogo. A missão é `NHUD.missao()`, a mesma do papel do canto; a seta é `GUIA`. Missão e alvo só respondem com `S.mode === "play"`, por isso são lidos dentro de `jogando()`.
- Cenário do mapa = `noir/mapas/<fase>.webp`, de y = 40 a y = 350 do jogo. **Mudou o cenário ou a largura de uma fase: `node tools/noir/mapas.js 3` (número da fase; sem número, todas) e depois `monta.js`.** Mapa do criador aparece em desenho simples.
- Coisa nova que o jogador usa no mapa: acrescentar em `lista()` e, se for tipo novo, em `TIPOS` e `ICONE`.
- Online: a marca vai na mensagem `mk` ([x, y, nome] ou [0]). O que chega da rede é conferido em `rede()`.
- Fechado, solta imagem e telas: o iPhone tem pouca memória.
- No celular o papel da missão encolhe 8 s depois de mudar (classe `curto` em `#nhObj`); o texto inteiro fica no rádio.
- QA: `node tools/qa/radio.js <saida> [--celular] [--tam=568x320] [--fases=0,1]` e `node tools/qa/multi.js <saida> --rapido --so-mapa`.

## 4. Online
- `rede.js` (CHEFEON) leva os chefes da história. O anfitrião luta e manda o estado; o convidado só desenha e confere os próprios danos. Chefe novo: guardar o estado em `V`, `z.ex` ou `GOLPES`, que ele já vai pela rede.
- No golpe do chefe usar `S.player` normalmente: durante o passo dele, `S.player` é quem ele está caçando.
- No online não há cenas que param o mundo, casas, van nem trechos entre capítulos. As falas saem pelo rádio.
- Teste: `node tools/qa/multi.js <saida> --rapido [--so-chefes]`.
- Conexão (v30.38): cada parceiro tem dois caminhos, direto e pelo servidor, e o jogo escolhe pelo ping dos dois. O movimento que vem da rede é desenhado por `onde()`, na hora de quem mandou mais uma folga curta: não mexer em `z.x` no convidado. Teste com internet ruim imitada: `node tools/qa/conexao.js <saida>`.
- Os zumbis são os mesmos objetos na rede e no desenho. `z._nr` é o corpo desenhado (`ponte.js`); na rede são `_ns`, `_fotoR` e `_am`.

## 5. Erros que já aconteceram: não repita
- **Travada com upgrades.** Nunca ler medida da tela (`clientWidth`, `getBoundingClientRect`, `innerText`) dentro do laço do jogo, nem usar `:has()` no `body`. Use o tamanho guardado em `ponte.js` e as classes `comLoja`, `comTela` e `hudFixo` (`telas.js`).
- **Marcos andando sozinho depois da cena.** Toda cena começa com `soltaTudo()`, e soltar a tecla durante a cena tem de chegar ao jogo.
- **Zumbi batendo através da parede.** Dano passa por `zAtras()`, `CASAS.junto()` e `CASAS.pega()`. Golpe novo também precisa passar.
- **Cena travada.** Quadro de boca que não existe precisa de reserva. Cena que espera escolha (arsenal da van) não avança sozinha.
- **Horda sem saída depois da morte.** Etapa nova precisa de `marco()` e `volta()` no checkpoint, com munição e loja por perto.
- **História fora de ordem.** O botão PRÓXIMA MISSÃO precisa de `HIST.escolhe("camp")` antes de começar.
- **Emenda na música.** `<audio loop>` deixa um buraco. A música do menu usa a classe `Laco`.
- **Nomes globais ocupados:** `FORCA`, `DEG`, `TONS`, `LUZPX`, `NIT`, `soltaTudo`, `TAM`, `BONECO`, `FIGURA`, `POSES`, `ROUPAS`, `COMBATE`, `FASES`, `ARSENAL`, `CHEFEON`. Os scripts dividem o mesmo espaço, então confira antes de criar `const` no topo de um arquivo.

- **O protagonista é o personagem da pessoa** (v30.17). O roteiro continua escrito para o Marcos; a troca é só na hora de mostrar. Texto novo na tela que cite Marcos ou Duda passa por `PAPEL.t` (ou `PAPEL.fala`). Frase que concorda com homem ou mulher sem dizer o nome: pôr a versão da Duda em `LINHA` (`papel.js`). Cena nova com o rosto do Marcos: pôr em `MARCOS_` (`eu-cena.js`).
- **Primeira vez no jogo** (v30.17). O pacote do personagem desce sozinho antes de tudo. Nada novo pode baixar arte antes de `PONTE.pronto`. Conferir com `tools/qa/protagonista.js <saida> --mbps=8`.
- **O aparelho pode tirar a imagem do jogo a qualquer hora** (v30.04). Não guardar `MOTOR.gl` nem `MOTOR.cv` em const; quem cria buffer ou desenha numa textura registra o refazer em `MOTOR.aoVoltar(fn)`. Conferir com `tools/qa/travas.js`. Memória é o limite no iPhone: carregar só na hora de usar e soltar depois.

## 6. Regras de criação que não podem quebrar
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

## 7. O que falta
**Testar com gente de verdade**
- Campanha inteira de ponta a ponta, controle físico, celular, Firefox e Safari.
- Sala online em dois aparelhos de verdade (testada com duas janelas do Chromium).

**Programar**
- Van online: a estrada não é sincronizada, por isso a van só existe sozinho.
- Volta do checkpoint na van: munição e dinheiro prontos, não testada.
- Primeira abertura da loja: engasgo de cerca de 0,1 segundo.
- Cortar a mão do zumbi sem matar.
- Três cabeças de figurante (`cab-a`, `cab-b`, `cab-ademir`) dão 404 no prólogo. O jogo usa o desenho reserva e segue.
- Conferir na tela: dano do disco da maquita, geladeira aberta, espinhos.

**Arte e voz**
- Camadas e bocas animadas nas cenas que ainda são uma ilustração só. Faltam também a gente e o fundo de `g2` e `g3`.
- Dublagem: as vozes de agora são sintéticas e provisórias.

Os arquivos de origem da arte e do som (3,4 GB: folhas, camadas, geradores) estão com o Diego. Peça a ele quando precisar refazer uma peça.

## 8. Licenças
- Efeitos de explosão e fumaça: Super Pixel Effects Gigapack, de Will Tice (unTied Games). O crédito em AJUSTES > CRÉDITOS é obrigatório. O pacote original não pode entrar no repositório nem treinar IA; aqui só há o atlas já montado.
- Vozes, músicas e ambientes foram gerados para o jogo.
- Nunca subir senha, chave, e-mail ou dado de jogador.

## 9. Primeira mensagem para o seu Claude
> Leia `noir/CONTINUACAO.md`, `noir/docs/REGRAS-DE-ARTE.md` e `docs/REGISTRO-DE-UPDATES.md`. Abra o jogo no servidor local e confira que o menu, o prólogo e um capítulo funcionam. Depois me diga o que falta e proponha a ordem, sem mudar o jogo publicado.

- **Estúdios (só admin, v30.03).** Roupa e acessório: `noir/estudio-roupa.js` (ESTROUPA, a tela) e `noir/pecas-estudio.js` (PECAEST, o formato: um item de LOOK.ITEMS com `px.v = 2` vira peça do ateliê com id `st-...`, ou pedaços presos no osso quando vai por cima da roupa). O desenho antigo do estúdio é convertido na hora por `PECAEST.moderna`. Armas: `tools/patches/v30.03-estudios/` (núcleo e tela, dentro do index); arte com `noir: 1` sai na partida ponto por ponto (`exata` em `noir/pinturas.js`), sem ela continua o caminho antigo, que passa só as cores. `fis` de um pedaço (pano, bolsa, pendulo, mola) é o balanço, com `fx, fy` no ponto preso. Mudou uma medida em `TAM`: mudar também em `studio_px2` no SQL.
- **Quem cuida do visual (v30.14, decisão do dono):** `noir/provador.js` (MEU PERSONAGEM) mexe só no corpo (`ROUPEIRO.CORPO`: rosto, pele, olho, corpo, altura, cabelo, barba e cores, mais o desenho na pele). A roupa vem sempre da conta (`SAVE.d.eq`), escolhida no VESTIÁRIO e comprada na LOJA; `ROUPEIRO.confere()` junta os dois em `ATELIE.AP`. ARMÁRIO é só de armas. Peça nova de vestir só aparece para o jogador se for item de `LOOK.ITEMS`: as que existem só no ateliê (uniformes, luvas, joelheiras...) ninguém escolhe. Prévia de perto por parte do corpo: `MANEQUIM.perto` e a tabela `PERTO`.
- **Peças `at_` (v30.15):** 102 peças do ateliê vendidas por moedas. A lista fica em `tools/patches/v30.15-pecas-na-loja.js`; cada item da conta tem `nv: [lugar, peça]`. Pontos novos de acessório: `ear`, `hand`, `elbow`, `knee`, `sock` (SPOT2RIG no index, PERTO em `noir/manequim.js`, SL no vestiário). Fantasia é item de tronco; `cabFan` sai de `converte` (0 quando há chapéu, óculos, máscara ou fone).
- **Acessórios da conta** (mochila, capa, asas, violão...): `noir/aderecos.js` desenha, `noir/guarda-roupa.js` prende no osso (`em`) e `noir/atelie.js` mostra nas prévias. Tipo novo de acessório = função nova em `T`.
- **150 roupas novas (v30.05):** o desenho de cada peça é uma função em `tools/noir/roupas150/{chapeus,camisetas,blusas,calcas,tenis}.py`. Mudou alguma: `python3 tools/noir/roupas150/monta.py` (junta nos atlas de `pecas/atelie` e `pecas/corpo` e escreve `roupas-novas.js`; rodar de novo não duplica), depois `node tools/noir/monta.js`. Para ver a folha: `python3 tools/noir/roupas150/ver.py saida.png chapeus`. Na conta a peça é `nv_<lugar>_<nome>` (ROUPA150 no index.html, campo `nv`), no ateliê é `nv-<nome>`.
- **Balanço:** pedaço com `fis` ("pano", "bolsa", "pendulo", "mola", "helice", "pluma") é desenhado por `balanco.js`, preso no ponto `u`,`v` do osso `em`. Sem `fis` ele é duro. O estado sai da posição de cada pessoa na tela, então vale para o parceiro online sem mandar nada pela rede. Acessório novo: passar `fis` e o ponto preso no `F.corta` de `aderecos.js`. Pontas de chapéus antigos: `PONTA` em `atelie.js`.
- **Skins animadas de arma (v30.09):** o desenho de cada uma está em `tools/patches/v30.09-skins-vivas/vivas.js` e entra no `ARM.pele` do `index.html`. `pinturas.js` troca o quadro só da arma que está na mão, direto no atlas (`B.sobeDado`), e guarda as quatro últimas folhas. Miniatura, arma no chão e arma nas costas ficam num quadro parado. Não precisa mandar nada novo pela rede.
- **Presente de Natal (v30.23):** o gorro é `natal` em `tools/noir/roupas150/chapeus.py`, marcado em `PRESENTES` no `monta.py` para ficar fora da venda. A skin PAPEL DE PRESENTE está em `tools/patches/v30.23-natal/skin.js`, sem kit e sem preço: quem percorre `ARM.pele.lista` para vender pula o id `presente`.
