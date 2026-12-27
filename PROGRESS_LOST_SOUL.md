# ABYSS — The Lost Soul: documento de progresso

Actualizado em 2026-12-27. Base anterior publicada: `d4d7a8f` (main) — cadência, 116 artefactos, 40 testes.

## Etapas concluídas

1. **Backup** — branch `backup/pre-lost-soul-overhaul` criada em `d4d7a8f` (não altera `main`).
2. **Auditoria** — 24 chefes, 60 inimigos, 24 regiões, 13 almas, 80 relíquias, 36 itens, 20 sinergias de pares, 8 segredos, 13 afinidades, 13 finais, 4 modos.
3. **Relíquias (80/80)** — `js/relic_effects.js`: motor para as flags `_relic*` que só existiam como marcador (70 entradas em `RELIC_FX`), wrappers de `giveRelic`, `damageEnemy`, `hurtPlayer`, `firePlayer`, `triggerDash`, `mvEntity`, `mkEnemy`, `killEnemy`, `triggerDeath`, `updateGame`. Correcção do id 54 (`_relicFuga` já não activa `dsh`), ímã do id 10, Último Suspiro, escudos por sala, reflexo, corrente, vazio, tornado, decoy, paciência, sombra do rei, maldições. Tabela completa em `RELIQUIAS_VERIFICACAO.md`.
4. **Chefes (24)** — `js/boss_overhaul.js`: 24 kits únicos (5 estilos: pursuer/kiter/zoner/charger/adaptive; 24 sigilos; 14 padrões), 4 tabelas de fase (`p1`–`p4`), fases 0–3 com thresholds 0.66/0.33/0.12, teleporte de arena, double-cast na fase final, telegraphs justos, glifos visuais por sigilo, entrada e explosão de derrota. Corrigido `mkBoss`, que usava `(floor-1) % 3` e só mostrava 3 dos 24 chefes; agora cada andar 1–24 tem o seu chefe, com escala extra em ciclos infinitos.
5. **Inimigos e dificuldade** — `js/enemy_ai_overhaul.js`: 7 papéis para os 60 inimigos (hunter, pressure, defensive, control, support, ranged, special), flanqueio, kite, guarda, aura de suporte, zonas de controlo, `packHaste`, afixos (volatile/swift/shielded) em HARD+, `DIFF_TUNE`: NORMAL com IA 2 e cura reduzida (0.78), HARD IA 3, NIGHTMARE IA 4, ABYSS IA 5 + mais afixos/pacotes; spawns extra por dificuldade.
6. **Menus** — `js/ui_lost.js`: menu principal com 5 entradas (Continuar, Nova Run, Coleção, Desbloqueios, Configurações); selecção de alma compacta + página `UI.soulHistory` com história, missão, talentos e afinidade; Coleção com abas Almas, Relíquias, Chefes, Inimigos, Memórias, Cronologia, Desbloqueios (+ extras existentes); pausa simples (Continuar, Configurações, Controles, Reiniciar, Sair) com confirmações de reinício e saída; páginas `UI.controls` e `UI.unlocks`.
7. **Mobile** — `touchPadX` / `touchPadY` (0.16 / 0.88) em `defaultCfg`, `sanitizeSave` (`index.html` e `js/systems.js`), `applyCssConfig`, `Input.refreshTouchVisibility` (joysticks e mira reposicionados com clamp) e dois sliders em Configurações; CSS com landscape e `safe-area-inset`.
8. **PWA offline** — `manifest.webmanifest` (fullscreen, landscape, ícones), `sw.js` (precache do app shell, cache-first com revalidação em background, fallback de navegação), ícones PNG 48/72/96/144/192/512 em `icons/`, metas no `<head>`, registo do SW em `js/main.js`.
9. **Android** — `package.json`, `capacitor.config.json`, `tools/build-www.cjs`, `tools/patch-android.cjs`, `.github/workflows/android.yml` (Node 22 + Java 21 + `cap add/sync` + `assembleDebug` + upload do APK), `ANDROID.md`.
10. **Testes** — `tests/node.test.cjs`: 46 grupos (40 anteriores + 6 novos: relíquias, chefes, inimigos/dificuldade, menus, mobile/PWA/Android, simulação longa). Resultado local: **46 PASS, 0 FAIL, ERRORS(0)**.
11. **Documentação** — `RELIQUIAS_VERIFICACAO.md`, `ANDROID.md`, este ficheiro.

## Ficheiros alterados/criados nesta ronda

- Alterados: `index.html`, `js/systems.js`, `js/main.js`, `tests/node.test.cjs`
- Novos: `js/relic_effects.js`, `js/boss_overhaul.js`, `js/enemy_ai_overhaul.js`, `js/ui_lost.js`, `manifest.webmanifest`, `sw.js`, `icons/icon-{48,72,96,144,192,512}.png`, `package.json`, `capacitor.config.json`, `tools/build-www.cjs`, `tools/patch-android.cjs`, `.github/workflows/android.yml`, `ANDROID.md`, `RELIQUIAS_VERIFICACAO.md`, `PROGRESS_LOST_SOUL.md`
- Gerado e ignorado no git: `www/` (bundle offline, recriado por `tools/build-www.cjs`)

## Commits

- Ronda anterior: `d4d7a8f` (main) — base publicada.
- Ronda actual: `96293e2` — "Overhaul ABYSS — The Lost Soul: relíquias, chefes, inimigos, menus, PWA e Android".

## Testes executados

- `node --check` em todos os JS novos/alterados e nos scripts de `tools/`.
- `tests/node.test.cjs` em `/tmp/pw` (jsdom 24): 46 PASS, 0 FAIL, 0 erros de consola (excepto `window.scrollTo` não implementado no jsdom, filtrado).
- Simulação longa: 13 almas, 3 dificuldades extra, run com as 80 relíquias, 24 chefes × 4 tabelas de fase × 420 frames (40 320 frames), 14 padrões observados.
- Bundle `www/` construído por `tools/build-www.cjs` e validado pelo grupo 20.

## Problemas / limitações

- Sem Java, Android SDK ou Gradle nesta máquina: **nenhum APK foi gerado localmente**. O workflow "Android APK" correu no GitHub Actions (run #1, commit `7d1b438`) com resultado **passing**; o artefacto `abyss-the-lost-soul-debug-apk` está disponível na página do run (não foi descarregado nem instalado aqui).
- Sem browser real nem emulador Android: a validação visual (glifos dos chefes, layout mobile, sliders, instalabilidade PWA) não foi feita; só jsdom + CSS + simulações.
- O service worker e o registo PWA não são executados no jsdom; a estratégia offline foi verificada por leitura e presença dos ficheiros na cache.
- Testes de hardware/performance real (telemóvel) não realizados.

## Verificação em produção (Pages)

- `https://isaacson991-hub.github.io/Abyss/`: `index.html`, `manifest.webmanifest`, `sw.js`, `icons/icon-192.png`, `js/relic_effects.js`, `js/boss_overhaul.js`, `js/enemy_ai_overhaul.js`, `js/ui_lost.js`, `PROGRESS_LOST_SOUL.md` responderam 200; `sw.js` em produção inclui os novos ficheiros na cache.
- Smoke jsdom ao vivo: 80 relíquias, 69 flags em `RELIC_FX`, 24 kits, 60 inimigos, menu com 5 botões, almas compactas + história, pausa com 5 entradas, `mkBoss(24)` = chefe 23, `MODES.hard.ai === 3`, `touchPadX/Y`, manifest e 4 scripts novos; 0 erros de consola.

## Próxima etapa

- Descarregar o artefacto `abyss-the-lost-soul-debug-apk` do run "Android APK" e instalá-lo num dispositivo para validação manual.
- Revisão visual em browser das novas telas (menu, almas, pausa, colecção) e ajuste fino de dificuldade após playtest humano.
