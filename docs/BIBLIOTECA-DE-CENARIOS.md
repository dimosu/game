# Biblioteca de cenários da quebrada (v29.55)

Peças de cenário para o CRIADOR DE MAPAS. Entram só em mapa novo: os 7 mapas da campanha não mudam.
Estado atual: 103 peças em 7 abas, cada uma em 4 estados, e o Setor 01 (rua residencial) montado.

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

- **MAPAS > COMEÇAR DE UM SETOR DA QUEBRADA:** abre o Setor 01 pronto em um dos 4 estados, com tudo solto para mexer.
- **CÔMODOS > SETORES DA QUEBRADA:** soma a rua ou a adega ao mapa aberto.
- **Estado de tudo** (painel do cômodo) troca o cômodo inteiro; **Estado** (painel da peça) troca uma só.

## 4. Onde fica cada coisa

- Desenho: `tools/patches/v29.55-cenarios/` (`base.js` pincéis e estados, `pecas-*.js` peças, `setores.js` ruas montadas).
- PNG: `assets/cenarios/<categoria>/<id>/<id>-<a|b|c|d>.png`, com `assets/cenarios/catalogo.json`. Gerados por `node tools/cenarios/exportar.js`; o jogo não lê esses arquivos, então editar um PNG não muda o jogo.
- Três peças de sujeira (`mancha-umidade`, `rachadura`, `ferrugem`) têm pixels meio transparentes de propósito, para tingir a parede de trás. Todo o resto é opaco ou vazio.
- Peça nova: `CEN.peca(categoria, id, nome, desenho, opções)`. Nunca renomear um id, porque os mapas salvos usam.
- Teste: `node tools/qa/cenarios.js saida/ [--celular]` e `node tools/qa/multi.js saida/ index.html --criador`.

## 5. Próximos lotes

1. Residencial por dentro (sala, cozinha, quarto, lavanderia), que fecha o Setor 04.
2. Fluxo: paredão, tenda, iluminação, carros e motos, que fecha o Setor 03.
3. Adega completa (Setor 02); já existe um cômodo inicial.
4. Esporte e lazer, e o que se mexe: fumaça, fogo, fios balançando.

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
