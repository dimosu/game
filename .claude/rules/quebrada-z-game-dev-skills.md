# Consultar as skills antes de construir (regra do dono, 29/12/2026)

Antes de construir, mudar ou corrigir qualquer coisa do jogo, consulte as skills da área e trabalhe a partir delas, em vez de criar do zero.

1. Leia primeiro o que é obrigatório aqui: `docs/REGISTRO-DE-UPDATES.md`, `docs/CONTEXTO-QUEBRADA-Z.md` e, para o que o jogador vê, `noir/CONTINUACAO.md`.
2. Ache a área na tabela e abra a skill com a ferramenta Skill antes de escrever código, texto ou arte. Abra só as que servem ao pedido; se ele tocar duas áreas, abra uma de cada.
3. Se nenhuma servir, diga isso em uma linha e siga.
4. Ao entregar, diga em uma linha quais skills usou.

**As nossas regras valem acima das skills.** Aproveite a técnica e escreva em JavaScript puro, por patch, no motor de `noir/`. Não troque o motor nem copie outro para o jogo.

| Área | Skills |
|---|---|
| Física, colisão, roupa e objetos que balançam | physics-tuning |
| Jolt (corpos, ragdoll, corda) e efeitos do Effekseer | jolt-physics, effekseer-vfx, vfx-review (entram no repositório junto com a física nova; se a pasta ainda não existir, use physics-tuning e game-visuals) |
| Movimento, pulo, toque e controle | platformer, input-systems |
| Impacto, tiro, golpe, tremor | game-feel, fps-shooter |
| Câmera | camera-systems |
| Desempenho, travadas, celular fraco | performance-optimization |
| Correção de bugs | systematic-debugging, web-game-playtest |
| Personagem: quem é, história, falas | lore-e-personagens, dialogue-systems |
| Personagem: corpo, animação, desenho | create-game-assets, game-visuals |
| Skins, roupas, armas, itens, ícones | create-game-assets, game-visuals |
| Lore, missões, campanha | lore-e-personagens, dialogue-systems |
| Zumbis, chefes, parceiros | game-ai, ai-behavior-trees-utility-ai |
| Mapas, fases, cenário | level-design, procedural-gen |
| Ondas, níveis, dano, economia, passe | tower-defense, rpg, balance-check |
| Luz, clima, partículas, shader | game-visuals, shader-programming |
| Menus e HUD | game-ui-ux |
| Som e música | audio-design |
| Salvar progresso | save-systems |
| Rodada geral de melhorias | game-loop |
| Vídeo, GIF ou pôster em pixel art, fora do jogo | pixelcore |
| Folha de sprite pelo programa ssc | sprite-sheet, sprite-icons, sprite-tilemap, sprite-ui, sprite-background |
| Publicar na Steam | steam-publish |
| Antes de dizer que está pronto | verification-before-completion, web-game-playtest |

Skill nova em `.claude/skills/`: acrescentar a linha dela aqui, no mesmo PR.
