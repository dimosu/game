# Quebrada Z — contexto do jogo para quem programa

Leia junto com `docs/REGISTRO-DE-UPDATES.md` (obrigatório antes de qualquer trabalho).

## O que é
Jogo 2D de sobrevivência por ondas de zumbis nas favelas do Rio (campanha "Hell de Janeiro"), feito para celular deitado e também PC/controle. Pixel art, contorno escuro, fonte Pixelzone. Idioma do jogo e da equipe: português do Brasil.

- No ar: https://quebradaz.github.io/game/ (GitHub Pages da raiz da `main`)
- Duas pessoas programam aqui, cada uma com o seu Claude: o **dono** e um **amigo**. As duas leem e escrevem o mesmo registro de updates.

## Stack real (o template do CLAUDE.md engana)
- **NÃO é Godot/Unity/Unreal.** O `CLAUDE.md`, `project.yaml` e `.claude/` vieram de um template de estúdio (CCGS) e não estão configurados. Onde o template falar de engine, `src/`, GDScript ou testes gdUnit, ignore.
- O jogo é **um `index.html` só** (HTML5 canvas + JavaScript puro, ~várias dezenas de milhares de linhas, arte e som em base64) + PWA (`sw.js`, `manifest.webmanifest`).
- Backend: **Supabase** (Postgres com RLS, acesso só por funções RPC via `NET.rpc`). Regras de economia (moedas, compras, níveis, baús) ficam sempre no servidor.
- Objetos principais no `index.html`: `CONFIG` (valores), `S` (estado da partida), `SAVE` (save local + nuvem), `NET` (Supabase), `ECO` (carteira, passe, missões, loja), `SKILLS`, `WEAP` (armas), `ARM` (armário/skins de arma), `ONL` (online; é `const` global, `window.ONL` é undefined).
- Outras pastas: `site/` (página de apresentação, separada do jogo; no ar em https://quebradaz.github.io/, que é outro repositório: copiar com `node tools/site/publica.js`), `crm/` (painel admin), `desktop/` (app Electron), `tools/remotion/` (vídeos), `tools/armas/` (gerador do atlas de armas), `media/`, `audio/`, `supabase/migrations/`, `tests/integration/` (testes SQL com Postgres local).

## Como uma mudança é feita
1. **Não edite o `index.html` na mão.** Cada versão tem um script `tools/patches/vXX.YY-nome.js` (às vezes com uma pasta `vXX.YY-nome/` com .js/.css) que reescreve o `index.html` por substituições exatas (`rep(a, b)` que exige 1 ocorrência). Rodar: `node tools/patches/vXX.YY-nome.js index.html`. Assim a mudança é reaplicável e revisável.
2. Suba a versão no mesmo patch: `QZ_VERSION` e `QZ_NOTE` no `index.html` (o jogo mostra o aviso de versão nova com isso) e rode `node tools/noir/monta.js`, que escreve o `sw.js` com o `CACHE` novo.
3. SQL novo vai em `supabase/migrations/vXX_YY_nome.sql`. **Quem aplica no Supabase é o dono** (só ele tem acesso). Marque como PENDENTE no registro até ele aplicar. Nunca mescle código que depende de SQL que ainda não foi aplicado.
4. Teste no navegador de verdade: `node tools/serve.js` (serve em 127.0.0.1:8377) ou Playwright com `page.route` em `http://localhost/` — a trava de domínio do jogo só libera localhost e o domínio oficial. Há scripts de QA prontos em `tools/qa/*.js` (tiram prints em PC e celular). Guarde prints de tudo que o jogador vê.
5. Abra PR para a `main` a partir de uma branch sua. **Nunca** `push` direto na `main` e nunca force-push nela.

## Deploy
- **Mesclar na `main` = publicar** para todos os jogadores (o workflow "pages build and deployment" roda sozinho). Conferir com `gh api repos/quebradaz/game/actions/runs`.
- Só mescle com o ok de quem pediu o trabalho. Mudanças grandes ou que mexem em dinheiro/Z-Coin, compras ou dados de jogadores: combinar com o dono antes.
- Versões: a próxima é sempre o maior número entre a `main` e os PRs abertos, +1. Se outra pessoa publicar antes, renumere a sua.

## Regras do projeto
- Antes de trabalhar e de novo antes de publicar: `git fetch origin main`, juntar na sua branch, ler o registro, conferir `QZ_VERSION` (index.html) e `CACHE` (sw.js) da main.
- Nunca sobrescrever trabalho da outra pessoa. Em conflito que não seja só número de versão, parar e avisar.
- Nunca commitar senhas, chaves secretas, e-mails ou dados de jogadores. A chave pública (anon) do Supabase no `index.html` é pública por design; a `service_role` nunca entra no repo.
- Commits no formato `feat:`, `fix:`, `chore:`, `docs:`… Um hook do template pode bloquear commit sem pedido explícito: diga ao seu Claude "pode commitar".
- Jogo para público jovem: compras com limite de gasto, devolução em 7 dias, baú de sorteio só 18+, termos/LGPD. Não criar mecânica de pagamento sem falar com o dono.

## Visual noir (no ar desde a v30.02)
**Depois de qualquer mudança no `index.html`, em `noir/`, `media/`, `audio/` ou `icons/`: `node tools/noir/monta.js`.** Ele gera o `sw.js`, a lista do offline e os pacotes de arte; não editar o `sw.js` na mão. Altura de tela em CSS: `var(--tela)`, nunca `100vh` (no Safari do iPhone o botão de voltar fica fora da tela).

A direção visual do jogo é noir, feita pelo Diego. O `index.html` continua sendo o jogo (regras, física, ondas, loja, rede) e a pasta `noir/` desenha por cima em WebGL2, com a história, os chefes, as missões com a galera e os menus. **Antes de mexer em qualquer coisa que o jogador vê, ler `noir/CONTINUACAO.md` e `noir/docs/REGRAS-DE-ARTE.md`.** **O desenho antigo saiu do jogo na v30.11:** não existe mais `?noir=0`, nem pintura de cenário, zumbi ou boneco no canvas do `index.html`. O `index.html` diz onde as coisas estão e o motor desenha. Patch antigo de `tools/patches/` serve só de histórico: não roda mais em cima da main. Função que parece faltar pode ter saído na limpeza por não ser usada por ninguém: a lista sai com `TIRADOS=lista.json node tools/patches/v30.11-limpeza.js` sobre o index de antes.

## Skills de jogo em `.claude/skills/` (27/12/2026)
São guias de terceiros, escritos para qualquer jogo. **Onde contradisserem este arquivo ou o `noir/CONTINUACAO.md`, valem os nossos.**
- **`pixelcore`** (motor próprio de pixel art): só para peça separada do jogo, como vídeo, GIF, pôster, vinheta e teste de ideia. Não trocar o motor de `noir/` por ele nem copiar o motor dele para o jogo.
- **`game-loop`**: usar só o ciclo jogar, achar o pior defeito, corrigir e jogar de novo. Não escolher outro motor, não refazer o jogo, e publicar continua pedindo o ok do dono.
- **`web-game-playtest`**: complementa `tools/qa/`, não substitui; o teste com dois jogadores continua sendo `tools/qa/multi.js`. A rota começa em `#bOffline` (JOGAR SEM CONTA).
- As de técnica (`game-feel`, `game-visuals`, `performance-optimization`, `input-systems`, `audio-design` e outras) trazem exemplos em Godot e Unity: aproveitar a ideia e escrever em JavaScript puro, por patch.
- **`jolt-physics`** (29/12/2026, texto em coreano): guia da biblioteca de física Jolt. O jogo usa a versão para navegador, em `noir/jolt/`; os exemplos em C++ da skill servem de ideia.
- **`effekseer-vfx`** e **`vfx-review`** (29/12/2026): criar e revisar efeitos visuais no editor Effekseer. **Effekseer faz efeito (fogo, impacto, poeira), não física**, e o jogo não carrega arquivo dele: montar e filmar um efeito pede Windows ou Mac com Godot 4. Aqui vale como guia de tempo e camadas dos efeitos.
- **Antes de construir, mudar ou corrigir qualquer coisa, abrir a skill da área:** tabela em `.claude/rules/quebrada-z-game-dev-skills.md` (regra do dono, 29/12/2026).
- **`lore-e-personagens`** é nossa: guia para história, missão e personagem sem contradizer o que já saiu.
- Origem, versão e licença: `.claude/SKILLS-DE-JOGO.md`.

## O que existe hoje (v29.44, 19/12/2026)
Campanha com 7 mapas em 2.5D (Adega foi o piloto), 15 tipos de zumbi e chefes, armas da folha de pixel do dono (~30 + corpo a corpo, skins, kits, XP por arma, acessórios, mesa de upgrade), loja de roupas, vestiário, baús, Z-Coin (checkout), passe de batalha, missões, recompensa diária, desafio do dia, loja do dia, amigos, co-op online (host autoritativo, sala/convite) e co-op com bots, estúdio de pixel e de armas (só admin), CRM admin, controle/gamepad com vibração, música por período do dia e clima, app de PC (Electron).

## Ideias/pendências conhecidas
- PRs abertos: ver o topo do registro.
- Acessórios do parceiro ainda não vão pela rede no online.
- Lista do dono para mapas: portas/portões pagos, vegetação, física extra, ragdoll.
- História da campanha: os 7 capítulos têm missões (cap 1 no módulo HIST; caps 2 a 7 no MIS, dados em tools/patches/v29.94-capitulos/missoes.js).
