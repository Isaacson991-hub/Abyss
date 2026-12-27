# ABYSS: The Lost Soul — Definitive Expansion

Roguelite sombrio em HTML5 Canvas 2D, pixel art procedural, áudio sintetizado via Web Audio API e JavaScript puro. Sem bibliotecas, sem build e sem servidor: abra `index.html` no navegador (ou rode em um servidor estático para GitHub Pages).

## Como jogar

- Abra `index.html` diretamente, ou sirva a pasta com `python3 -m http.server 3000` e acesse `http://localhost:3000`.
- Desktop: WASD move, setas atiram, Espaço = Dash, Q/E = habilidade ativa, F/Enter = interagir, M/Tab = mapa, ESC/P = pausa, Shift = correr.
- Celular: joystick esquerdo move, joystick direito atira, botões Dash / Ativo / Usar / Mapa / Pausa.

## Estrutura

```
index.html          Jogo base (motor, render, controles, save) + carrega os módulos
js/data.js          Modos de dificuldade, atributos, elementos, arquétipos, extras
js/enemies.js       48 arquétipos de inimigo novos (total 60)
js/regions.js       24 regiões com paleta, ambiência, perigo, inimigos e chefe
js/bosses.js        24 chefes com 3 fases, padrões, fraqueza e resistência
js/lore.js          24 documentos novos (total 36)
js/equip.js         Sistema de equipamentos procedurais (7 raridades, afixos, maldições)
js/systems.js       Save v3 + migração, atributos, talentos, níveis, operações de equipamento
js/systems2.js      Combate do jogador, elementos, status, corrupção, XP
js/systems3.js      IA estendida, dano elemental, chefes, recompensas
js/systems4.js      Geração de conteúdo, salas, next floor, salvar/retomar, morte, finais, NG+
js/systems5.js      NPCs, missões, facções, áudio extra, trilha por região, overlay/HUD
js/ui.js            Título, arquétipos, pausa (abas), diálogo de NPC, tela final
js/ui2.js           Aba de equipamento, coleções (bestiário, chefes, finais), estatísticas
js/main.js          Inicialização após carregar todos os módulos
tests/node.test.cjs Testes automatizados (jsdom + canvas simulado)
```

## Conteúdo

- 24 andares/regiões, 24 chefes (4 fases cada), 60 criaturas com categorias, 36 registros de lore, 6 arquétipos jogáveis.
- Roguelike puro: morte permanente, sementes reproduzíveis, sem transferência de poder, 80 relíquias com sinergias.
- Combate: disparos lentos e decisivos, munição e recarga, esquiva com recarga, ataques telegrafados, janelas de vulnerabilidade, chefes adaptativos.
- 4 modos: Normal, Difícil, Pesadelo e Abismo (morte permanente), com fragmentos perdidos recuperáveis.
- 8 atributos com efeito real em combate, equipamentos procedurais em 7 raridades (com aprimorar, encantar, purificar e desmontar).
- Fraquezas e resistências elementais descobertas no bestiário, sangramento, veneno, queimadura e corrupção.
- 8 NPCs com diálogos e escolhas, 3 missões, 4 facções com reputação.
- 8 finais, New Game+ até +20 e modo Infinito.
- Save v3 com validação, migração de versões antigas e recuperação de dados corrompidos.

## Testes

Os testes usam Node.js e a biblioteca `jsdom` (instalada fora do projeto, não é dependência do jogo):

```
npm i jsdom           # em uma pasta separada
cd <pasta com node_modules>
ABYSS_ROOT=/caminho/do/projeto node /caminho/do/projeto/tests/node.test.cjs
```

Cobertura: dados, conectividade das masmorras em 48 gerações, todos os 24 chefes até a fase 2 e vitória, equipamentos, atributos, save/retomar, saves corrompidos, NPCs, missões, 8 finais, modos, morte, NG+, loop em tempo real e controles touch.

## Créditos

Projeto original ABYSS — The Lost Soul preservado e expandido. Todo o áudio é sintetizado em tempo real; toda a arte é desenhada em Canvas com sprites procedurais.
