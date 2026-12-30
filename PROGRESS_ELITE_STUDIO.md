# ABYSS — The Lost Soul: Progresso do Elite Studio Overhaul

Branch exclusiva: `freebuff/3d1df49c88d112b71d71286e`. `main` não foi alterada nesta etapa.

## Fase 1 — Auditoria

- Estrutura, módulos, dependências, arte procedural, áudio, UI, PWA/Android e testes mapeados em `ELITE_STUDIO_AUDIT.md`.
- Linha de base executada: **52 PASS, 0 FAIL, ERRORS(0)**.
- Problemas confirmados: nome duplicado de relíquia, ausência de logo/splash, ausência de auditoria de assets em runtime, ausência de monitor de FPS, ausência de empacotamento PC.

## Fase 2 — Identidade visual

- **Assets criados:** `assets/brand/logo-abyss.svg` (marca completa com emblema, wordmark e lema) e `assets/brand/logo-mark.svg` (emblema para splash, ícone e divulgação).
- **Menu principal:** `js/ui_lost.js` usa o logo SVG no topo, mantendo o texto acessível (`h1` oculto com "ABYSS").
- **Ecrã de carregamento:** `#abyss-splash` em `index.html`, com o emblema, barra animada e lema; fade-out após `load` (máx. 3,2 s), respeita `prefers-reduced-motion`.
- **Paleta:** a existente foi preservada (fundo `#06040a`, painel `#120a1e`, dourado `#f1d27a`, ciano `#7fd1e8`).

## Fase 3 — Sprites e itens

- Auditoria confirmou 116 identidades visuais no catálogo (36 itens + 80 relíquias), 7 famílias, 30 motivos definidos, todos os itens e relíquias com motivo, família e lore válidos.
- Não foram substituídos sprites existentes: a validação passa agora a impedir referências inválidas, motivos desconhecidos ou entradas em falta.
- Nome duplicado corrigido: relíquia 72 "Pele de Obsidiana" (antes "Pele de Ferro", igual à 23).

## Fase 4 — Ambientes

- 24 regiões com paleta, tema, inimigos e chefe validados por `StudioAudit`; nenhum índice inválido encontrado.
- Camadas de fundo por região (`js/pixel.js`) preservadas sem alterações de gameplay.

## Fase 5 — Tecnologia

- **Novo módulo:** `js/studio_overhaul.js` (carregado depois de `adaptive_overhaul.js`, antes de `main.js`):
  - `StudioOverhaul.audit()` — relatório de integridade de dados e assets.
  - `StudioOverhaul.PerfMon` — FPS, frame time médio, p95 e heap; buffer circular limitado a 120 amostras; overlay `#abyss-perf`.
  - Integração nas Configurações: cartão "Estúdio & Desempenho" com botão do monitor e estado da auditoria; todos os controlos existentes mantidos.
- **Loop principal:** uma chamada segura a `PerfMon.sample(ts)` por frame.
- **Decisões:** TypeScript, JSON, WebGL/GLSL e Rust/WASM avaliados em `ELITE_STUDIO_AUDIT.md`; nenhum foi forçado por falta de gargalo ou risco de regressão.

## Fase 6 — Áudio e animação

- Sistema de áudio já tinha volumes separados (música/efeitos), mute, música por região e SFX sintetizados; validado nos testes existentes e mantido.
- Splash com animação CSS leve; monitor de desempenho com atualização 4×/s.

## Fase 7 — Android e PC

- **Android:** inalterado (mesmo workflow, Capacitor e `www/`). `tools/build-www.cjs` passa a copiar `assets/`; `sw.js` em cache `abyss-lost-soul-v3` com o novo módulo e os logos.
- **PC:** `pc/main.cjs`, `pc/preload.cjs`, `pc/package.json`, `pc/README.md`. Electron carrega `www/index.html` com `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`; F11 fullscreen, links externos no navegador. Scripts na raiz: `npm run pc:prepare`, `npm run pc:start`. Electron é dependência apenas de `pc/`, não do jogo/Android.

## Fase 8 — QA

- **Novo teste (grupo 28):** branding e splash, auditoria (36/80/13/60/24/24, 116 catálogo, 13 frames), monitor de FPS limitado a 120 amostras e ~60 FPS em simulação, botão de configurações, nomes únicos de relíquias, ficheiros PC e sintaxe, bundle `www/assets` e precache do service worker.
- **Resultado real da suite completa:** **53 PASS, 0 FAIL, ERRORS(0)** (52 grupos anteriores + grupo 28).
- **Verificações de sintaxe:** `node --check` em `js/studio_overhaul.js`, `pc/main.cjs`, `pc/preload.cjs`, `tools/build-www.cjs` — todos OK.
- **Bundle:** `npm run build:www` inclui `www/js/studio_overhaul.js` e `www/assets/brand/*.svg`.

## Arquivos modificados / criados

- Modificados: `index.html`, `js/ui_lost.js`, `js/roguelike.js`, `sw.js`, `tools/build-www.cjs`, `package.json`, `tests/node.test.cjs`.
- Criados: `js/studio_overhaul.js`, `assets/brand/logo-abyss.svg`, `assets/brand/logo-mark.svg`, `pc/main.cjs`, `pc/preload.cjs`, `pc/package.json`, `pc/README.md`, `ELITE_STUDIO_AUDIT.md`, `PROGRESS_ELITE_STUDIO.md`.

## Não verificado / Limitações

- Sem browser/GPU/dispositivo na VM: aspeto visual do logo, splash, menu e HUD não foi visto em ecrã real; revisão visual/táctil manual necessária.
- Shell PC: sintaxe válida, mas não executado (sem Electron/display instalados); instaladores Windows/Linux/macOS não gerados.
- APK: não reconstruído nesta etapa (o workflow Android volta a correr quando a branch for integrada em `main`).
- Áudio: não foi possível ouvir a saída; validado apenas por código e testes.

## Próxima etapa sugerida

1. Revisão visual e táctil em Android/PC real; ajustar tamanho do logo/splash conforme ecrã.
2. Preparar instaladores PC com `electron-builder` (Windows NSIS, Linux AppImage, macOS dmg) e workflow dedicado.
3. Avaliar migração gradual de `js/studio_overhaul.js` e `js/adaptive_overhaul.js` para TypeScript com verificação de tipos, mantendo os scripts globais existentes.
4. Exportar dados para JSON com schema apenas se for necessário para ferramentas externas; o runtime atual continua a validar tudo em execução.
