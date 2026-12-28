# ABYSS — Progresso: Adaptive Difficulty & Artifact Limit Overhaul

## Etapa 0 — Backup e auditoria

- Backup criado: ramo `backup/pre-difficulty-overhaul` a partir de `365eb5f` (main anterior). Backup antigo `backup/pre-lost-soul-overhaul` preservado.
- Arquitetura lida: `index.html` (núcleo: save/sanitize, `giveItem`, `checkSynergies`, `mkEnemy`/`mkBoss`, `damageEnemy`/`hurtPlayer`, `updateGame`, `clearRoom`, pausa), `js/data.js` (36 itens, 8 sinergias de itens, `MODES`, atributos), `js/roguelike.js` (80 relíquias, 12 sinergias de relíquias, snapshot/recuperação), `js/relic_souls.js` (vínculos, maldições, combinações ocultas), `js/artifact_combos.js` (20 pares, 8 segredos, afinidades), `js/artifact_art.js` (7 famílias, raridade), `js/equip.js` (equipamento procedural), `js/systems.js`–`systems5.js` (sanitização de saves, recálculo, IA, chefes, snapshot), `js/boss_overhaul.js` (24 kits), `js/enemy_ai_overhaul.js` (funções e `DIFF_TUNE`), `js/relic_effects.js` (flags e efeitos), `js/ui.js`, `ui2.js`, `ui3.js`, `ui_lost.js`, `js/main.js`, `sw.js`, `tools/build-www.cjs`, `.github/workflows/android.yml`.
- Pontos de aquisição identificados: `giveItem(id)` (itens; pedestais, tesouro, eventos, altares) e `giveRelic(id)` (relíquias; `R.it` com `relic` e salas secretas). Equipamento procedural usa `giveGear` (inventário separado de 30, não limitado por esta reformulação).
- Cálculo de dano/vida: `mkEnemy` escala por andar, modo, NG+ e elite; `mkBoss` em `systems3.js` e depois `boss_overhaul.js`; dano do jogador por `calcPlayerDamage()`/`calcFireRate()`; recebido por `hurtPlayer` (armadura, `MODES.dmg`, bloqueio, corrupção).
- Saves: `sanitizeSave`/`sanitizeRunSnapshot` em `js/systems.js` (v3) e cópias no núcleo; snapshots guardam `inv`, `relics`, `syns`. Saves antigos sem `relics`/`cadV` já têm migração.

## Etapa 1 — Limites (`ARTIFACT_LIMITS.md`)

Ficheiro novo `js/adaptive_overhaul.js` com `ABYSS_LIMITS` (6 artefatos, 8 relíquias, 4 sinergias, 2 por família, teto de armadura 8, teto de vida 80) e `ArtifactLimits`.

- `giveItem`/`giveRelic` envolvidos por fora de todos os wrappers existentes.
- Duplicados rejeitados; inventário cheio ou família cheia abre modal de substituição/descarte.
- Diário de efeitos (`P._fxJournal`) com classificação aditivo/multiplicativo/definição para desfazer efeitos reais na remoção.
- `reconcile()` controla sinergias (prioridade: segredo → par → relíquia → item), desfaz as inválidas e recalcula `P.syns`.
- `sanitizeRunSnapshot` corta e remove duplicados de saves antigos; coleção/discoveries preservadas.
- Retomada de save antigo: efeitos existentes recebem diário calculado a partir do estado atual, para que uma remoção posterior remova o efeito.

## Etapa 2 — Poder e chefes adaptativos (`ADAPTIVE_DIFFICULTY.md`, `BOSS_BALANCING.md`)

- `BuildPower`: potência real por sonda + raridade + sinergias + equipamento + DPS + defesa + utilidade; índice 0–100.
- `AdaptiveBossDifficulty`: perfil limitado por vida, resistência, velocidade, intervalo, complexidade, combos, recuperação e perfuração de armadura.
- `mkBoss` aplica modo, NG+ e perfil; `updateBoss` escolhe contra-padrões do próprio kit, evita repetição, aplica combos telegrafados, garante windup ≥ 0,5 s, escala recuperação e adiciona zonas de transição de fase.
- `damageEnemy` aplica resistência do chefe; `hurtPlayer` e `damageEnemy` alimentam o desempenho recente.

## Etapa 3 — Rebalanceamento global

- Inimigos: IA de grupo acrescentada (pinça, strafe, suporte recuando, foco de grupo) acima do nível de IA 3, sem mexer nas funções existentes.
- Recursos: drop de corações × `healDrop`; fontes curam menos nos modos superiores; tetos de armadura/vida e de acumuladores; perfuração de armadura dos chefes.
- Recompensas: sem recompensas duplicadas (itens já possuídos não saem em `pickRandomItem` e são rejeitados); desafios em Difícil+ dão almas, moedas e item épico; chefe sem dano sofrido dá almas bônus; chefes em Pesadelo/Abismo dão almas extra; substituição transforma o limite em escolha difícil.

## Etapa 4 — Interface

- Barra de build (`ArtifactLimits.buildBarHTML`) na pausa (menu e separadores), com artefatos/limite, relíquias/limite, sinergias/limite, família máx., índice de poder, escalão e texto de adaptação do chefe.
- Modais de substituição de artefato e relíquia, com regra de família.
- Coleção: limites e descobertos fora de run; barra de build durante a run; nota de chefs adaptativos sem revelar ataques secretos.
- `js/ui_lost.js` inclui a barra no menu de pausa; layout mobile/landscape e controlos touch preservados.

## Ficheiros alterados/criados

- Novo: `js/adaptive_overhaul.js`, `ADAPTIVE_DIFFICULTY.md`, `ARTIFACT_LIMITS.md`, `BOSS_BALANCING.md`, `PROGRESS_DIFFICULTY_OVERHAUL.md`.
- Alterados: `index.html` (script novo), `js/ui_lost.js` (barra na pausa), `sw.js` (precache do módulo, cache v2), `tests/node.test.cjs` (grupo 21 ajustado aos limites; grupos 22–27 novos).
- PWA/Android: `tools/build-www.cjs` copia a pasta `js/` (inclui o módulo novo); `.github/workflows/android.yml` reutilizado sem alterações; `www/` gerado no build e ignorado no git.

## Testes

Comando: `NODE_PATH=/tmp/pw/node_modules ABYSS_ROOT=/workspace/chats/3d1df49c88d112b71d71286e node tests/node.test.cjs` (jsdom 24).

- Resultado: **52 PASS, 0 FAIL, ERRORS(0)**. Todos os grupos 1–21 existentes passaram; o grupo 21 foi atualizado para testar as 80 relíquias individualmente e o limite de 8 em simultâneo (o teste antigo exigia 80 em simultâneo, o que contradiz o novo limite obrigatório). Grupos 22–27 novos cobrem os 18 pontos pedidos na Fase 9.
- Valores observados: poder 13,3 (poucos itens) < 23,6 (6 comuns) < 71,3 (6 lendários/secretos); 24 perfis de chefe limitados (vida 0,90×–1,46×, resistência até 22%); 4 modos distintos em mecânica; 2004 frames com combo adaptativo na simulação do grupo 25; 1280 frames de estabilidade sem violar tetos.
- Verificação PWA: `sw.js` inclui o módulo (cache `abyss-lost-soul-v2`) e o bundle `www/` contém `js/adaptive_overhaul.js`. Em produção, `https://isaacson991-hub.github.io/Abyss/js/adaptive_overhaul.js` responde 200 e o `index.html` publicado referencia o módulo.
- Commit publicado em `main`: `b6e3923` (Pages build #12 concluído com sucesso).
- Android: workflow `Android APK` run #3 (https://github.com/Isaacson991-hub/Abyss/actions/runs/52370157353) concluído com sucesso e artefacto `abyss-the-lost-soul-debug-apk` gerado. O APK não foi descarregado nem instalado nesta VM.

## Problemas / limitações

- Sem Java/Android SDK na VM: o APK não é gerado localmente; usa-se o workflow GitHub Actions.
- Sem navegador real/emulador: a revisão visual e o teste táctil continuam manuais.
- Remoção de efeitos em saves antigos é aproximada quando o efeito já estava "assado" no snapshot; para runs novas é exata.
- Relíquias de alma (vínculos, maldições, combinações ocultas) não gastam o limite de 4 sinergias para manter o sistema de almas intacto.

## Próxima etapa

- Revisão manual em dispositivo real (instalar APK, testar substituição de itens, pausa, coleção e chefes adaptativos, landscape e controlos touch).
- Ajustar limites finos de balanceamento após feedback de jogo real (os valores estão todos centralizados em `ABYSS_LIMITS`, `ADAPTIVE_BOSS_CFG`, `ADAPTIVE_MODE_BASE` e `DIFF_TUNE`).
