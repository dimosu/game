# Skills de jogo de terceiros

Copiadas sem mudança em 27/12/2026. Regras de uso no Quebrada Z: `docs/CONTEXTO-QUEBRADA-Z.md`.

| Origem | Commit | Licença | Pastas em `.claude/skills/` |
|---|---|---|---|
| https://github.com/gamedev-skills/awesome-gamedev-agent-skills | 2edd54a2af7234030770e862b155057df79988be | Apache-2.0 (`GAMEDEV-SKILLS-LICENSE`, `GAMEDEV-SKILLS-NOTICE`) | ai-behavior-trees-utility-ai, audio-design, camera-systems, create-game-assets, dialogue-systems, fps-shooter, game-ai, game-feel, game-loop, game-ui-ux, game-visuals, input-systems, level-design, performance-optimization, physics-tuning, platformer, procedural-gen, rpg, save-systems, shader-programming, steam-publish, tower-defense, web-game-playtest |
| https://github.com/xikhar/pixelcore | d136d716ee02b6f2df9df9ccdcaea386108ba0e3 | MIT (`PIXELCORE-LICENSE`) | pixelcore |
| https://github.com/kanaworksai-hue/effekseer-vfx-skill | ffed40b8dbaad58b7b261144fbcb81f1c3896c69 (v0.3.0) | MIT (`EFFEKSEER-VFX-LICENSE`) | effekseer-vfx, vfx-review |
| https://github.com/pinion05/jolt-physics-skill | f4e116c08790ffe8d9870a372d0dead31570c996 | MIT (`JOLT-SKILL-LICENSE`) | jolt-physics |

Do primeiro repositório entraram 23 das 82 skills. Ficaram de fora as de Godot, Unity, Unreal, Roblox, Phaser, PixiJS, three.js e outros motores, os gêneros que não são o nosso, e o `router`, que manda para skills que não estão aqui.

Para atualizar: baixar o repositório, comparar com o commit acima, reler o que mudou (são instruções que o Claude segue) e trocar a pasta inteira. `pixelcore/assets/examples/` cai na regra `examples/` do `.gitignore`: usar `git add -f`. O mesmo vale para `effekseer-vfx/assets/examples/`. As três últimas entraram em 29/12/2026.

## Bibliotecas usadas pelo jogo

| Biblioteca | Versão | Licença | Onde |
|---|---|---|---|
| Jolt Physics, de Jorrit Rouwe (`jolt-physics` do npm, https://github.com/jrouwe/JoltPhysics.js) | 1.1.2 | MIT (`noir/jolt/LICENSE.txt`) | `noir/jolt/`, posta por `tools/noir/jolt.js`; a única mudança é a memória reservada, de 128 para 32 MB |

O Effekseer não roda no jogo: a skill serve para criar e revisar efeitos.
