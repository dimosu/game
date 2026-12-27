# v30.38: medidas da conexão

Dois jogadores no Chromium, internet imitada por `tools/qa/conexao.js`. "Antes" é a v30.36. Não foi medido em celular nem em rede de verdade.

| | antes | depois |
|---|---|---|
| Entrar na sala até a conexão direta | 3,0 s | 1,3 s |
| Atraso para ver o parceiro, internet boa (anfitrião / convidado) | 115 / 115 ms | 70 / 90 ms |
| idem, parecida com 4G | 160 / 160 ms | 120 / 140 ms |
| idem, ruim, perdendo 8% | 225 / 235 ms | 205 / 225 ms |
| Trancos no movimento, boa | 9 / 8% | 0 / 2% |
| idem, 4G | 19 / 20% | 0 / 4% |
| idem, ruim | 42 / 38% | 3 / 6% |
| Atraso com a partida pelo servidor | 205 ms | 170 a 180 ms |
| Caminho direto cortado 10 s: parceiro parado | 10,0 s | 2,5 s |
| Rede trocada: refazer a conexão direta | 4,4 s | 0,3 s |
| Número do ping na tela (boa / 4G / ruim) | 42 / 119 / 227 ms | 35 / 110 / 258 ms |
| Envio do anfitrião, um convidado | 3,9 KB/s | 6,7 KB/s |
| Mensagens por segundo no servidor, uma sala | 44 | 54 (teto do plano: 100, somando todas as salas) |

O número do ping depende da distância e da internet de cada um: a versão nova não muda isso.

`tools/qa/multi.js --rapido`, comparado com a main:
- dois jogadores e pelo servidor (`--relay`): 100 ok e as 4 falhas que a main já tem (troca de fase e espinhos do Observador, 2 "sem erro de página");
- três jogadores: 98 ok e as mesmas falhas da main;
- `--so-chefes`: 78 ok; as 2 do robô falharam com o computador cheio e passaram sozinhas (`--chefes=mecha`);
- `multi-efeitos.js` e `granadas-multi.js`: sem falha (uma do `--relay` falhou com o computador cheio e passou na repetição).
