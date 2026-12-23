# Biblioteca de cenários da quebrada (v29.55 e v29.60)

Peças de cenário para o CRIADOR DE MAPAS. Entram só em mapa novo: os 7 mapas da campanha não mudam.
Estado atual: 242 peças em 16 abas, cada uma em 4 estados, 21 cômodos prontos e os Setores 01 a 04 montados.

## 1. Diagnóstico (o que existia antes)

- **Projeção:** lateral, com câmera que só anda na horizontal. Tela de 360 px de altura; chão em y 322 e pé das construções em y 314. O piso é o único plano em perspectiva.
- **Escala:** personagem de 62 a 68 px, 1 metro perto de 38 px, porta de 74 px, andar de 98 px. Desenho em 1:1, sem ampliar.
- **Camadas:** céu e fundo com parallax, prédios, parede, móveis, personagens, frente. Luz e período (dia, tarde, noite) entram por cima.
- **Colisão:** fachada e peça de parede são só desenho. Bloqueia ou sustenta quem tem tampo (`topo`), andar, plataforma e escada. A biblioteca não mudou nenhuma regra de colisão.
- **O que faltava:** as construções do criador eram poucas e parecidas, sem comércio de rua, sem fiação e poste brasileiros, e a mesma peça não tinha versão habitada e destruída.
- **Formato:** o jogo desenha cenário por código, dentro do `index.html`. A biblioteca segue isso (nenhuma imagem a mais para baixar) e exporta os PNG à parte.

## 2. Padrão visual

- Pixel 1:1, contorno `#100c12` de 1 px, luz vindo de cima à esquerda, sombra por pontilhado, sem suavização e sem sombra fora da peça.
- Cores: concreto, grafite, tijolo, vermelho queimado, bege e preto; vermelho urbano, amarelo, azul, verde e ferrugem como destaque.
- Detalhe de lugar real: laje com ferro de espera, puxadinho, caixa d'água, relógio de luz, grade, azulejo, letreiro pintado, fio emaranhado. Marcas e nomes são inventados.
- **Estados.** É sempre o mesmo desenho, com a mesma porta e a mesma janela no mesmo lugar:

| Estado | No arquivo do mapa | O que muda |
|---|---|---|
| A habitado | sem campo (peça) / `est: "a"` (cômodo) | limpo, luz acesa |
| B abandono | `est: "b"` | desbotado, mato, rachadura, luz apagada, porta aberta |
| C apocalipse | `est: "c"` | queimado, quebrado, tábua na janela, sangue, luz falhando |
| D contaminado | `est: "d"` | crescimento roxo, esporos, escorrido, luz verde |

O estado também funciona nas peças antigas do criador. Fiação não envelhece sozinha; quem põe mato no fio é o mapa.

## 3. Como usar no criador

- **MAPAS > COMEÇAR DE UM SETOR DA QUEBRADA:** abre um dos 4 setores (rua, adega, fluxo, casa) em um dos 4 estados, com tudo solto para mexer.
- **CÔMODOS > SETORES DA QUEBRADA:** soma ao mapa aberto um cômodo pronto: 3 salas, 2 cozinhas, 3 quartos, banheiro, área de serviço, laje, 4 da adega, 3 do fluxo, campinho, academia e pracinha.
- **Estado de tudo** (painel do cômodo) troca o cômodo inteiro; **Estado** (painel da peça) troca uma só.

## 4. Onde fica cada coisa

- Desenho: `tools/patches/v29.55-cenarios/` (`base.js` pincéis e estados, `pecas-*.js` peças, `setores.js` ruas montadas).
- PNG: `assets/cenarios/<categoria>/<id>/<id>-<a|b|c|d>.png`, com `assets/cenarios/catalogo.json`. Gerados por `node tools/cenarios/exportar.js`; o jogo não lê esses arquivos, então editar um PNG não muda o jogo.
- Três peças de sujeira (`mancha-umidade`, `rachadura`, `ferrugem`) e parte das peças de MOVIMENTO (fumaça, luz, neblina) têm pixels meio transparentes de propósito. Todo o resto é opaco ou vazio.
- Peça nova: `CEN.peca(categoria, id, nome, desenho, opções)`. Nunca renomear um id, porque os mapas salvos usam.
- Teste: `node tools/qa/cenarios.js saida/ [--celular]` e `node tools/qa/multi.js saida/ index.html --criador`.

## 5. Regras e módulos da v29.60 (pasta v29.57-lotes)

- **Mínimo por mapa (regra do dono):** 3 lugares de loja e as 9 máquinas de perk. Os 4 setores cumprem e `tools/qa/cenarios.js` confere.
- **Texto:** peça com texto passa por `TXT` (`texto.js`). Se tem largura livre, ela cresce sozinha até a escrita caber (`TXT.cresce`); se o tamanho é fixo, a letra encolhe e quebra em duas linhas (`TXT.cabe`) e `max` limita quantas letras o campo aceita.
- **Peça que se mexe:** `CEN.viva(categoria, id, nome, anda(c, x, y, it, t, w), opções)`. No editor fica parada; na partida segue `S.t`, então nada vai pela rede.
- **Saída de zumbi:** `SAI` (`saidas.js`). O tipo "Combina com a parede" escolhe o rasgo na grade, o buraco no tijolo, o beco ou o vão. O zumbi vem andando do fundo em 1,5 s.
- **Fundo:** `FUNDO` (`fundo.js`), três planos, neblina, cor e itens soltos, botão ESCOLHER FUNDO no painel do cômodo.
- **Cômodo pronto:** `setores2.js` monta o cômodo por uma fila de peças da esquerda para a direita, sem sobrepor.

- **Cor, grafite e peças da v29.74** (pasta `v29.74-cores`): `TINTA` troca a cor de qualquer peça parada (`c1`, `c2`) guardando luz e sombra; `GRA` desenha os grafites (5 estilos de letra, 17 figuras, 5 murais); `pecas.js` tem 59 peças em 5 abas; `militar.js` tem a aba MILITAR (27 peças) e três cômodos prontos. Ainda não estão no catálogo abaixo nem em `assets/cenarios/`.

## 6. Catálogo

### FACHADAS (`fachada`, 17 peças)

| id | Nome | Tamanho | Camada | Encaixe | Ajusta | Uso |
|---|---|---|---|---|---|---|
| `casa-bloco` | Casa de tijolo aparente | 164x145 | fundo | chão | largura, altura, cor | - |
| `casa-reboco` | Casa com reboco pela metade | 184x152 | fundo | chão | largura, altura, cor | - |
| `casa-pintada` | Casa pintada | 178x148 | fundo | chão | largura, altura, cor | - |
| `sobrado` | Sobrado com sacada | 190x265 | fundo | chão | largura, altura, cor | - |
| `casa-puxadinho` | Casa com puxadinho | 205x206 | fundo | chão | largura, altura, cor | - |
| `casa-laje` | Casa com laje de churrasco | 204x190 | fundo | chão | largura, altura, cor | - |
| `casa-varanda` | Casa com varanda | 201x146 | fundo | chão | largura, altura, cor | - |
| `sobreposta` | Casas empilhadas do morro | 204x249 | fundo | chão | largura, altura, cor | - |
| `adega` | Adega | 195x143 | fundo | chão | largura, altura, cor, texto | Setor 02. Porta de aço levantada mostra as prateleiras e o balcão. |
| `boteco` | Boteco de esquina | 204x144 | fundo | chão | largura, altura, cor, texto | Combina com mesa e cadeira de plástico na calçada. |
| `mercadinho` | Mercadinho | 214x145 | fundo | chão | largura, altura, cor, texto | - |
| `barbearia` | Barbearia | 164x144 | fundo | chão | largura, altura, cor, texto | - |
| `oficina-motos` | Oficina de motos | 204x143 | fundo | chão | largura, altura, cor, texto | - |
| `comercio-fechado` | Comércio fechado | 164x143 | fundo | chão | largura, altura, cor, texto | Portas de aço abaixadas: bom para preencher a rua. |
| `igrejinha` | Igrejinha | 151x187 | fundo | chão | largura, altura, cor, texto | - |
| `beco` | Beco | 78x205 | fundo | chão | largura, altura, cor | Encoste casas dos dois lados. |
| `escadaria` | Escadaria do morro | 133x187 | fundo | chão | largura, altura, cor | Só fundo, o jogador não sobe. A escada em que se anda é a do 2º andar. |

### ESTRUTURA (`estrut`, 25 peças)

| id | Nome | Tamanho | Camada | Encaixe | Ajusta | Uso |
|---|---|---|---|---|---|---|
| `parede-bloco` | Parede de bloco | 122x105 | meio | chão | largura, altura, cor | - |
| `parede-reboco` | Parede rebocada | 122x104 | meio | chão | largura, altura, cor | - |
| `muro-chapisco` | Muro com caco de vidro | 165x89 | meio | chão | largura, altura, cor | - |
| `coluna` | Coluna de concreto | 32x112 | meio | chão | altura | - |
| `viga` | Viga ou borda de laje | 142x16 | meio | chão | largura | - |
| `laje-ferro` | Laje com vergalhão | 152x29 | meio | chão | largura | - |
| `telhado-eternit` | Telhado de eternit | 154x21 | meio | chão | largura, cor | - |
| `telhado-barro` | Telhado de barro | 154x33 | meio | chão | largura, cor | - |
| `sacada` | Sacada | 92x44 | meio | chão | largura, cor | - |
| `janela-grade` | Janela com grade | 50x43 | meio | chão | largura, altura, cor | - |
| `janela-basculante` | Janela basculante | 36x37 | meio | chão | largura, altura | - |
| `janela-veneziana` | Janela de madeira | 60x45 | meio | chão | largura, altura, cor | - |
| `porta-ferro` | Porta de ferro | 42x83 | meio | chão | cor | - |
| `porta-madeira` | Porta de madeira | 42x83 | meio | chão | cor | - |
| `porta-aco` | Porta de aço de comércio | 98x89 | meio | chão | largura, altura, cor, texto | - |
| `portao-garagem` | Portão de garagem | 103x86 | meio | chão | largura, cor | - |
| `portao-social` | Portão de grade | 43x86 | meio | chão | cor | - |
| `cobogo` | Parede de cobogó | 75x74 | meio | chão | largura, altura, cor | - |
| `rampa` | Rampa de concreto | 92x33 | meio | chão | largura | Enfeite de fundo. |
| `caixa-dagua-azul` | Caixa d'água com base | 48x56 | meio | chão | cor | - |
| `parabolica` | Antena parabólica | 29x40 | meio | chão | - | - |
| `antena-tv` | Antena espinha de peixe | 21x43 | meio | chão | - | - |
| `varal-laje` | Varal de laje | 95x31 | meio | chão | largura | - |
| `relogio-luz` | Padrão de luz | 18x102 | meio | chão | - | - |
| `hidrometro` | Hidrômetro | 26x27 | meio | chão | - | - |

### INFRA (`infra`, 13 peças)

| id | Nome | Tamanho | Camada | Encaixe | Ajusta | Uso |
|---|---|---|---|---|---|---|
| `poste-trafo` | Poste com transformador | 82x242 | meio | chão | - | Ligue um poste no outro com a peça Fiação do poste. |
| `poste-simples` | Poste de concreto | 46x216 | meio | chão | - | - |
| `fiacao-poste` | Fiação do poste | 241x55 | meio | fio | largura | Par de tênis no fio incluso. |
| `placa-rua` | Placa de rua | 71x98 | meio | chão | texto | - |
| `placa-pare` | Placa de pare | 33x108 | meio | chão | - | - |
| `lixeira-verde` | Lixeira com rodinha | 34x73 | meio | chão | cor | - |
| `cacamba` | Caçamba de entulho | 104x67 | meio | chão | cor | - |
| `mureta` | Mureta | 96x36 | meio | chão | largura, cor | - |
| `banco-concreto` | Banco de concreto | 68x30 | meio | chão | - | - |
| `calcada` | Calçada com meio-fio | 400x13 | meio | chão | largura | Vai no pé das fachadas, do lado da rua. |
| `bueiro` | Boca de lobo | 48x13 | meio | chão | - | - |
| `tubulacao` | Tubulação aparente | 142x22 | meio | parede | largura | - |
| `caixa-energia` | Caixa de energia | 28x52 | meio | parede | - | - |

### COMÉRCIO (`comercio`, 15 peças)

| id | Nome | Tamanho | Camada | Encaixe | Ajusta | Uso |
|---|---|---|---|---|---|---|
| `expositora` | Geladeira expositora | 44x92 | frente | chão | cor, texto | - |
| `freezer-horizontal` | Freezer de sorvete | 70x49 | frente | chão | cor, texto | - |
| `mesa-plastico` | Mesa de plástico | 54x47 | frente | chão | cor | - |
| `cadeira-plastico` | Cadeira de plástico (bar) | 26x48 | frente | chão | cor | - |
| `guarda-sol` | Guarda-sol de bar | 87x121 | frente | chão | cor | - |
| `saco-gelo` | Sacos de gelo | 46x44 | frente | chão | - | - |
| `cavalete` | Cavalete de preço | 39x58 | frente | chão | texto | - |
| `caixas-cerveja` | Caixas de cerveja | 56x67 | frente | chão | cor | - |
| `botijoes` | Botijões de gás na grade | 68x86 | frente | chão | versão | - |
| `barraca-lanche` | Barraca de lanche | 125x116 | frente | chão | cor, texto | - |
| `prateleira-mercado` | Gôndola de mercado | 67x82 | frente | chão | versão | - |
| `caixa-registradora` | Balcão do caixa | 70x66 | frente | chão | cor | - |
| `letreiro-chapa` | Letreiro de comércio | 134x34 | frente | parede | largura, cor, texto | - |
| `placa-preco` | Placa de preço | 53x32 | frente | parede | texto | - |
| `toldo-lona` | Toldo de lona | 114x28 | frente | parede | largura, cor | - |

### DIA A DIA (`dia`, 13 peças)

| id | Nome | Tamanho | Camada | Encaixe | Ajusta | Uso |
|---|---|---|---|---|---|---|
| `bicicleta` | Bicicleta barra-forte | 68x50 | frente | chão | cor | - |
| `bicicleta-infantil` | Bicicleta de criança | 43x34 | frente | chão | cor | - |
| `carrinho-feira` | Carrinho de feira | 29x58 | frente | chão | cor | - |
| `caixote-feira` | Caixotes de feira | 81x47 | frente | chão | - | - |
| `pipa` | Pipa presa no fio | 23x58 | frente | parede | cor | - |
| `carretel` | Carretel de linha | 34x19 | frente | chão | - | - |
| `skate` | Skate | 48x17 | frente | chão | cor | - |
| `bola` | Bola de futebol | 17x17 | frente | chão | - | - |
| `sacolas` | Sacolas de mercado | 39x28 | frente | chão | - | - |
| `entulho` | Monte de entulho | 85x33 | frente | chão | largura, versão | - |
| `barricada` | Barricada de móveis | 88x69 | frente | chão | versão | Combina com o estado C. |
| `churrasco-tambor` | Churrasqueira de tambor | 54x44 | frente | chão | - | - |
| `mesa-domino-rua` | Mesa de dominó com bancos | 68x39 | frente | chão | - | - |

### PLANTAS (`verde`, 7 peças)

| id | Nome | Tamanho | Camada | Encaixe | Ajusta | Uso |
|---|---|---|---|---|---|---|
| `vaso-lata` | Planta na lata de tinta | 26x40 | frente | chão | cor, versão | - |
| `vaso-pneu` | Canteiro de pneu | 40x36 | frente | chão | cor, versão | - |
| `bananeira` | Bananeira | 93x113 | frente | chão | versão | - |
| `mamoeiro` | Mamoeiro | 78x136 | frente | chão | versão | - |
| `primavera` | Primavera no muro | 83x53 | frente | parede | largura, cor, versão | - |
| `mato-rachadura` | Mato no pé do muro | 61x17 | frente | chão | largura, versão | - |
| `espada-ogum` | Espada de São Jorge | 28x46 | frente | chão | cor, versão | - |

### GRAFISMO (`graf`, 13 peças)

| id | Nome | Tamanho | Camada | Encaixe | Ajusta | Uso |
|---|---|---|---|---|---|---|
| `numero-casa` | Número de casa | 23x13 | meio | parede | cor, texto | - |
| `anuncio-pintado` | Anúncio pintado à mão | 70x33 | meio | parede | cor, texto | - |
| `cartaz-baile` | Cartaz de baile | 40x56 | meio | parede | cor, texto | - |
| `faixa-rua` | Faixa de rua | 150x26 | meio | parede | largura, cor, texto | - |
| `escudo-time` | Escudo de time da várzea | 36x44 | meio | parede | cor, texto | - |
| `mural-morro` | Mural do morro | 130x62 | meio | parede | cor, texto, versão | - |
| `tag-z` | Marca Z | 44x54 | meio | parede | cor, versão | A marca vermelha do Quebrada Z. |
| `pichacao` | Pichação reta | 88x51 | meio | parede | cor, texto, versão | - |
| `lambe-varios` | Lambe-lambe rasgado | 62x53 | meio | parede | versão | - |
| `mancha-umidade` | Mancha de umidade | 59x31 | meio | parede | largura, versão | - |
| `rachadura` | Rachadura | 13x54 | meio | parede | versão | - |
| `ferrugem` | Ferrugem escorrida | 30x38 | meio | parede | largura, versão | - |
| `sangue-parede` | Sangue na parede | 48x43 | meio | parede | versão | - |

### SALA (`sala`, 13 peças)

| id | Nome | Tamanho | Camada | Encaixe | Ajusta | Uso |
|---|---|---|---|---|---|---|
| `sofa-3` | Sofá de três lugares | 111x44 | meio | chão | cor | - |
| `poltrona` | Poltrona de vó | 45x53 | meio | chão | cor | - |
| `tv-tubo` | TV de tubo no rack | 80x98 | meio | chão | - | - |
| `tv-parede` | TV fina na parede | 72x74 | meio | parede | - | - |
| `estante` | Estante de sala | 88x110 | meio | chão | cor | - |
| `mesa-centro` | Mesa de centro | 59x32 | meio | chão | - | - |
| `cortina` | Cortina | 84x98 | meio | parede | largura, altura, cor | - |
| `oratorio` | Oratório | 36x49 | meio | parede | - | - |
| `retratos` | Retratos da família | 48x50 | meio | parede | versão | - |
| `rede-descanso` | Rede de descanso | 139x75 | meio | parede | largura | - |
| `abajur` | Abajur de pé | 26x82 | meio | chão | cor | - |
| `som-antigo` | Aparelho de som | 74x46 | meio | chão | - | - |
| `cadeira-fio` | Cadeira de fio | 42x62 | meio | chão | cor | - |

### COZINHA (`cozinha`, 12 peças)

| id | Nome | Tamanho | Camada | Encaixe | Ajusta | Uso |
|---|---|---|---|---|---|---|
| `fogao-4` | Fogão com panela no fogo | 51x64 | meio | chão | cor | - |
| `geladeira-imas` | Geladeira com ímãs | 47x107 | meio | chão | cor | - |
| `pia-azulejo` | Pia com armário | 89x73 | meio | chão | largura, cor | - |
| `armario-aereo` | Armário aéreo | 86x40 | meio | parede | largura, cor | - |
| `mesa-formica` | Mesa com cadeiras | 103x53 | meio | chão | cor | - |
| `filtro-barro` | Filtro de barro | 32x79 | meio | chão | - | - |
| `microondas` | Micro-ondas | 38x26 | meio | chão | - | - |
| `panelas-parede` | Panelas penduradas | 64x36 | meio | parede | - | - |
| `prateleira-potes` | Prateleira de mantimentos | 72x51 | meio | parede | largura, versão | - |
| `fruteira` | Fruteira de chão | 30x56 | meio | chão | - | - |
| `calendario` | Folhinha de parede | 24x34 | meio | parede | - | - |
| `balcao-americano` | Balcão americano | 102x54 | meio | chão | largura, cor | - |

### QUARTO (`quarto`, 12 peças)

| id | Nome | Tamanho | Camada | Encaixe | Ajusta | Uso |
|---|---|---|---|---|---|---|
| `cama-solteiro` | Cama de solteiro | 86x50 | meio | chão | cor | - |
| `cama-casal` | Cama de casal | 113x63 | meio | chão | cor | - |
| `beliche` | Beliche | 90x98 | meio | chão | cor | - |
| `colchao-chao` | Colchão no chão | 82x22 | meio | chão | cor | - |
| `roupeiro` | Guarda-roupa grande | 87x133 | meio | chão | largura, cor | - |
| `comoda` | Cômoda com espelho | 58x94 | meio | chão | cor | - |
| `poster` | Pôster | 34x45 | meio | parede | cor, versão | - |
| `escrivaninha` | Mesa com computador | 68x68 | meio | chão | - | - |
| `arara` | Arara de roupa | 72x72 | meio | chão | largura, versão | - |
| `berco` | Berço | 60x52 | meio | chão | cor | - |
| `mala` | Mala feita às pressas | 41x29 | meio | chão | cor | - |
| `ventilador-coluna` | Ventilador de coluna | 33x84 | meio | chão | - | - |

### BANHEIRO E ÁREA (`banho`, 12 peças)

| id | Nome | Tamanho | Camada | Encaixe | Ajusta | Uso |
|---|---|---|---|---|---|---|
| `privada` | Vaso sanitário | 40x52 | meio | chão | cor | - |
| `pia-coluna` | Pia de coluna | 38x59 | meio | chão | cor | - |
| `espelho-banho` | Espelho com armarinho | 36x36 | meio | parede | - | - |
| `box-banho` | Box com chuveiro | 68x129 | meio | chão | cor | - |
| `toalheiro` | Toalha pendurada | 34x42 | meio | parede | cor | - |
| `tanquinho` | Tanquinho | 41x53 | meio | chão | cor | - |
| `lava-frontal` | Máquina de lavar frontal | 45x66 | meio | chão | - | - |
| `varal-chao` | Varal de chão | 71x48 | meio | chão | versão | - |
| `tabua-passar` | Tábua de passar | 66x56 | meio | chão | cor | - |
| `limpeza` | Prateleira de limpeza | 60x30 | meio | parede | - | - |
| `vassouras` | Vassoura, rodo e balde | 48x76 | meio | chão | - | - |
| `cesto-roupa` | Cesto de roupa suja | 30x38 | meio | chão | cor | - |

### ADEGA (`adega`, 21 peças)

| id | Nome | Tamanho | Camada | Encaixe | Ajusta | Uso |
|---|---|---|---|---|---|---|
| `parede-bebidas` | Parede de bebidas | 93x124 | meio | chão | largura, altura, cor, versão | Encoste várias para fechar a parede inteira. |
| `geladeira-dupla` | Geladeira de duas portas | 80x106 | meio | chão | cor, texto | - |
| `ilha-gelo` | Ilha de gelo com bebidas | 90x55 | meio | chão | largura, cor, texto | - |
| `balcao-adega` | Balcão com LED | 123x52 | meio | chão | largura, cor | - |
| `caixa-pdv` | Caixa com maquininha | 53x32 | meio | chão | - | - |
| `fardos` | Pilha de fardos | 75x65 | meio | chão | - | - |
| `barril-chopp` | Barril de chopp | 30x48 | meio | chão | - | - |
| `chopeira` | Chopeira | 40x47 | meio | chão | cor | - |
| `luminoso-bebida` | Luminoso de bebida | 116x36 | meio | parede | cor, texto | - |
| `copos-teto` | Porta-copos de teto | 82x38 | meio | parede | largura | - |
| `mesa-bistro` | Mesa alta de barril | 44x64 | meio | chão | - | - |
| `banqueta-alta` | Banqueta alta | 25x45 | meio | chão | cor | - |
| `painel-ripado` | Painel ripado | 120x107 | meio | parede | largura, altura, cor | - |
| `grade-balcao` | Grade de segurança do balcão | 123x82 | meio | parede | largura, altura | - |
| `tv-jogo` | TV do jogo no canto | 58x48 | meio | parede | - | - |
| `quadro-fiado` | Placa do fiado | 67x34 | meio | parede | texto | - |
| `vitrine-doces` | Vitrine de doces | 60x46 | meio | chão | - | - |
| `engradado-vazio` | Engradados de garrafa vazia | 46x66 | meio | chão | cor | - |
| `geladeira-energetico` | Geladeira de energético | 30x70 | meio | chão | cor | - |
| `sofa-capitone` | Sofá de camarote | 116x56 | meio | chão | largura, cor | - |
| `frigobar-balde` | Balde de gelo com garrafa | 23x35 | meio | chão | - | - |

### FLUXO E SOM (`fluxo`, 16 peças)

| id | Nome | Tamanho | Camada | Encaixe | Ajusta | Uso |
|---|---|---|---|---|---|---|
| `paredao-gigante` | Paredão gigante | 187x202 | frente | chão | largura, cor, texto | Largura livre: cada coluna a mais entra inteira. |
| `caixa-sub` | Caixa de grave | 50x52 | frente | chão | - | - |
| `torre-som` | Torre de som em tripé | 32x114 | frente | chão | - | - |
| `mesa-dj` | Mesa do DJ | 94x72 | frente | chão | cor, texto | - |
| `canhao-luz` | Canhão de luz | 24x41 | frente | chão | cor | - |
| `strobo-tripe` | Tripé de luzes | 62x112 | frente | chão | - | - |
| `telao` | Telão de LED | 132x80 | frente | parede | largura, altura, cor, texto | - |
| `trelica-luz` | Treliça com refletores | 207x38 | frente | parede | largura | - |
| `tenda-fluxo` | Tenda do fluxo | 154x134 | frente | chão | largura, cor, texto | - |
| `palco` | Palco praticável | 182x42 | frente | chão | largura | - |
| `grade-contencao` | Grade de contenção | 154x46 | frente | chão | largura | - |
| `isopor` | Isopor de bebida | 46x40 | frente | chão | - | - |
| `bar-caixote` | Bar de caixote e tábua | 123x65 | frente | chão | largura | - |
| `copos-chao` | Copos e latas no chão | 99x9 | frente | chão | largura, versão | - |
| `faixa-baile` | Faixa do baile | 172x34 | frente | parede | largura, cor, texto | - |
| `carrinho-churros` | Carrinho de churros | 85x103 | frente | chão | - | - |

### CARROS E MOTOS (`roda`, 9 peças)

| id | Nome | Tamanho | Camada | Encaixe | Ajusta | Uso |
|---|---|---|---|---|---|---|
| `carro-som` | Carro com porta-malas de som | 152x75 | frente | chão | cor | - |
| `carro-rebaixado` | Carro rebaixado | 146x52 | frente | chão | cor | - |
| `carro-hatch` | Carrinho popular | 116x62 | frente | chão | cor | - |
| `kombi-lanche` | Perua do lanche | 140x89 | frente | chão | cor, texto | - |
| `moto-esporte` | Moto esportiva | 81x56 | frente | chão | cor | - |
| `moto-trabalho` | Moto de entrega | 88x71 | frente | chão | cor | - |
| `scooter` | Scooter | 67x54 | frente | chão | cor | - |
| `moto-grau` | Moto no grau (estátua do fluxo) | 80x75 | frente | chão | cor | - |
| `moto-desmontada` | Moto na manutenção | 118x47 | frente | chão | cor | - |

### ESPORTE E LAZER (`esporte`, 22 peças)

| id | Nome | Tamanho | Camada | Encaixe | Ajusta | Uso |
|---|---|---|---|---|---|---|
| `trave` | Trave com rede | 122x76 | meio | chão | largura | - |
| `arquibancada` | Arquibancada de concreto | 202x60 | meio | chão | largura, cor | - |
| `placar` | Placar da várzea | 90x124 | meio | chão | texto | - |
| `refletor-quadra` | Refletor da quadra | 48x212 | meio | chão | - | - |
| `cesta-basquete` | Tabela de basquete | 48x138 | meio | chão | - | - |
| `rede-volei` | Rede de vôlei | 153x98 | meio | chão | largura | - |
| `banco-reserva` | Banco de reservas | 114x72 | meio | chão | largura, cor | - |
| `saco-pancada` | Saco de pancada | 22x80 | meio | parede | cor | - |
| `barra-fixa` | Barra fixa e paralela | 94x104 | meio | chão | - | - |
| `supino` | Supino de concreto | 76x66 | meio | chão | - | - |
| `halteres` | Rack de halteres | 66x49 | meio | chão | - | - |
| `ping-pong` | Mesa de pingue-pongue | 101x45 | meio | chão | cor | - |
| `pebolim` | Pebolim | 75x53 | meio | chão | cor | - |
| `escorregador` | Escorregador | 101x88 | meio | chão | cor | - |
| `gangorra` | Gangorra | 93x48 | meio | chão | cor | - |
| `gira-gira` | Gira-gira | 70x46 | meio | chão | - | - |
| `rampa-skate` | Rampa de skate | 113x64 | meio | chão | cor | - |
| `bebedouro-praca` | Bebedouro de praça | 27x53 | meio | chão | - | - |
| `cones-treino` | Cones de treino | 89x17 | meio | chão | - | - |
| `escanteio` | Bandeirinha de escanteio | 19x50 | meio | chão | - | - |
| `camisas-varal` | Uniforme no varal | 134x36 | meio | parede | largura, cor | - |
| `trofeu-varzea` | Troféu da várzea | 26x35 | meio | chão | - | - |

### MOVIMENTO (`viva`, 22 peças)

| id | Nome | Tamanho | Camada | Encaixe | Ajusta | Uso |
|---|---|---|---|---|---|---|
| `v-fumaca` | Fumaça subindo | 31x56 | meio | parede | cor | Ponha na boca de chaminé, tambor ou entulho. Sobe a partir do ponto. |
| `v-vapor` | Vapor do bueiro | 24x49 | meio | parede | - | - |
| `v-fogo` | Fogo | 26x46 | meio | parede | largura, altura | Largura e altura livres. Só enfeite: não queima ninguém. |
| `v-tambor-fogo` | Tambor com fogo | 30x70 | frente | chão | - | - |
| `v-fogueira` | Fogueira de tábua | 47x52 | frente | chão | - | - |
| `v-luz-piscando` | Lâmpada falhando | 7x21 | meio | parede | - | - |
| `v-faisca` | Fio soltando faísca | 51x84 | meio | parede | - | - |
| `v-fio-balanca` | Fio balançando | 199x27 | meio | parede | largura | - |
| `v-poeira` | Poeira no ar | 159x117 | meio | parede | largura, altura, cor | - |
| `v-goteira` | Goteira com poça | 23x162 | meio | parede | altura | - |
| `v-cano-vazando` | Cano estourado | 60x82 | meio | parede | altura | - |
| `v-moscas` | Moscas no lixo | 26x20 | meio | parede | - | - |
| `v-papel` | Papel voando | 330x24 | meio | parede | largura | - |
| `v-neblina` | Neblina no chão | 405x24 | meio | parede | largura, cor | - |
| `v-giroflex` | Giroflex | 36x33 | meio | parede | - | - |
| `v-laser` | Laser do baile | 242x186 | meio | parede | largura, altura | - |
| `v-holofote` | Holofote girando | 165x186 | meio | parede | largura, altura, cor | - |
| `v-roupa-vento` | Varal ao vento | 160x39 | meio | parede | largura | - |
| `v-bandeira` | Bandeira ao vento | 49x90 | frente | chão | cor | - |
| `v-esporos` | Esporos do contaminado | 117x58 | meio | parede | largura | - |
| `v-tv-chiado` | TV fora do ar | 50x56 | frente | chão | - | - |
| `v-ventilador` | Ventilador de teto girando | 66x22 | meio | parede | - | - |
