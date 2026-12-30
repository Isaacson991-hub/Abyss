# ABYSS — The Lost Soul: Auditoria Técnica e de Arte (Elite Studio)

Data da auditoria: 30 de dezembro de 2026. Branch exclusiva: `freebuff/3d1df49c88d112b71d71286e` (não integrada em `main`).

## 1. Arquitetura real encontrada

- **Motor:** Canvas 2D (`360×240`, pixel art), JavaScript puro no browser. Sem framework nem bundler.
- **Ficheiros:** `index.html` (núcleo: save, render, input, áudio, loop) carrega 25 módulos em `js/` por ordem fixa. `js/main.js` regista o service worker e chama `boot()`.
- **Conteúdo:** 13 almas, 60 inimigos, 24 chefes, 24 regiões/andares, 36 itens, 80 relíquias, 36 registos de lore, 8 finais, 4 modos de dificuldade.
- **Arte:** procedural em Canvas, sem ficheiros de sprites:
  - `js/pixel.js`: 13 almas desenhadas pixel a pixel (frames 22×22, poses idle/andar/cast), retratos, identidade visual de 24 chefes, camadas de fundo por região.
  - `js/artifact_art.js`: 116 entradas em `ART_CATALOG` (36 itens + 80 relíquias), 7 famílias, 30 motivos, 28 motivos usados, paletas, lore e animação.
  - `index.html` (`ART`): sprites de inimigos, props, projéteis, efeitos.
- **Áudio:** sintetizado em tempo real com Web Audio API; volumes separados `musVol`/`sfxVol`, `mute`, música por região (`js/systems5.js`, `js/feel.js`).
- **Interface:** menus em `js/ui.js`, `js/ui2.js`, `js/ui3.js`, `js/ui_lost.js`; configurações completas em `index.html` (áudio, vibração, escala de UI, VFX, qualidade gráfica, touch, posição dos controlos, mouse aim).
- **Android:** Capacitor 7 (`www/`), workflow `.github/workflows/android.yml` com Actions atualizadas para Node 24, APK de debug como artefacto.
- **Testes:** `tests/node.test.cjs` (jsdom 24 + Canvas simulado), 52 grupos antes desta etapa.

## 2. Linha de base

- Testes antes de qualquer alteração: **52 PASS, 0 FAIL, ERRORS(0)**.
- Verificado por leitura e execução: `StudioAudit` não existia; não havia validação runtime de coerência entre dados e catálogo visual; não havia logo em ficheiro, nem ecrã de carregamento; não havia monitor de FPS; não havia shell PC.

## 3. Problemas reais encontrados

1. **Nome de relíquia duplicado:** as relíquias 23 e 72 chamavam-se ambas "Pele de Ferro", com efeitos diferentes. Corrigido: a 72 passou a chamar-se **"Pele de Obsidiana"** (mesmo id, efeito e descrição; só o nome visível mudou).
2. **Sem identidade de marca em ficheiro:** o título era apenas texto estilizado; o splash não existia. Criados `assets/brand/logo-abyss.svg` e `assets/brand/logo-mark.svg` e ecrã de carregamento.
3. **Sem validação de assets em runtime:** criado `StudioAudit`, que valida 36 itens, 80 relíquias, 13 almas, 60 inimigos, 24 chefes, 24 regiões, 7 famílias, 28 motivos e 116 entradas de catálogo.
4. **Sem medição de desempenho no jogo:** criado `PerfMon` com buffer circular de 120 amostras, FPS, tempo médio, p95 e heap (quando disponível), com botão nas Configurações.
5. **Sem preparação para PC:** criado shell Electron em `pc/` que carrega o mesmo `www/`, sem duplicar lógica.

## 4. O que foi avaliado e NÃO adotado

- **TypeScript:** o projeto depende de ~25 scripts globais e de `eval` nos testes; migrar agora traria risco alto sem ganho imediato de gameplay. Em vez disso: validação runtime (`StudioAudit`) e testes de integridade. Migração gradual possível: começar por `js/studio_overhaul.js` e `js/adaptive_overhaul.js` em etapas futuras.
- **JSON centralizado:** duplicar 36 itens/80 relíquias/24 chefes para JSON criaria duas fontes de verdade. O catálogo já é validado; um exportador JSON pode ser feito depois sem alterar o runtime.
- **WebGL/GLSL:** o renderer Canvas 2D já tem sombras, luz e partículas com fallback por qualidade (`gfx`); não há medição que justifique reescrever o renderer.
- **Rust/WASM:** os benchmarks abaixo mostram custos sub-milissegundo nas funções críticas; não há gargalo que justifique a complexidade.

## 5. Benchmarks reais (jsdom 24, Canvas simulado, Node da VM)

| Operação | N | Tempo total | Por operação |
|---|---:|---:|---:|
| `Dungeon.genFloor` | 200 | 240,29 ms | 1,2015 ms |
| `StudioOverhaul.audit()` | 50 | 9,67 ms | 0,1934 ms |
| `BuildPower.forPlayer` | 2000 | 31,09 ms | 0,0155 ms |
| `AART.draw` item | 1000 | 36,45 ms | 0,0364 ms |
| `AART.draw` relíquia | 1000 | 23,55 ms | 0,0236 ms |
| `SoulArt.soulFrame` (cache) | 1000 | 1,01 ms | 0,0010 ms |

Nota: são tempos de CPU em jsdom com Canvas simulado; não medem GPU nem render real num dispositivo. A monitorização real pode ser ligada em Configurações → Monitor de FPS.

## 6. Limitações desta VM

- Sem browser, GPU, Android SDK/emulador ou display: não houve revisão visual, teste táctil nem execução do shell Electron.
- O APK é gerado apenas pelo GitHub Actions; o shell PC tem sintaxe verificada, mas não foi executado.
