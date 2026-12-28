# ABYSS — Limites de Artefatos, Relíquias e Sinergias

## Configuração central

Todos os limites vivem em `ABYSS_LIMITS`, no topo de `js/adaptive_overhaul.js`:

| Chave | Valor | Significado |
| --- | --- | --- |
| `maxArtifacts` | 6 | Artefatos (itens `ITEMS`) carregados/equipados numa run |
| `maxRelics` | 8 | Relíquias carregadas numa run |
| `maxSynergies` | 4 | Sinergias simultâneas (itens, relíquias, pares e segredos) |
| `maxPerCategory` | 2 | Artefatos da mesma família (`ART_FAMILIES`) |
| `arCap` | 8 | Teto de armadura/escudos |
| `mhCap` | 80 | Teto de vida máxima |

`ArtifactLimits.configure({ maxArtifacts: 5 })` altera um limite em runtime. `ArtifactLimits.limits` expõe os valores atuais.

## Onde os limites são aplicados

Os únicos pontos de aquisição são `giveItem(id)` (pedestais, salas de tesouro, eventos, altares) e `giveRelic(id)` (pedestais e salas secretas). Os dois foram envolvidos em `js/adaptive_overhaul.js`, por fora de todos os invólucros antigos (`artifact_combos`, `relic_souls`, `relic_effects`, `artifact_art`). Não há caminho interno que ignore os limites.

- Duplicados: um artefato ou relíquia já carregado é rejeitado (`false`).
- Inventário cheio: a aquisição fica pendente e abre a escolha de substituição (substituir por um item carregado ou descartar o novo). O mesmo vale para o limite de 2 por família: só permite substituir por um artefato da mesma família, ou descartar.
- Snapshot/save: `sanitizeRunSnapshot` remove duplicados e corta para 6 artefatos / 8 relíquias / 4 sinergias. Saves antigos com excesso são compatíveis e não perdem a coleção.
- Coleção: `S.codexItems`, `S.discoveries` e `S.synergies` nunca são apagados por substituição ou remoção. O que foi descoberto fica registado na Coleção.

## Remoção real de efeitos

Cada aquisição é registada num diário (`P._fxJournal`) por `ArtifactLimits`. Antes de aplicar, o módulo tira uma fotografia dos campos numéricos, booleanos e de texto do jogador. Depois de aplicar, calcula para cada campo alterado se o efeito foi aditivo, multiplicativo ou de definição, testando a função em duas cópias do estado anterior. Para remover, aplica a operação inversa (subtrai, divide ou restaura).

- Remover um artefato ou relíquia remove os atributos, flags `_relic*`, `_syn*`, `_bonds` e transformações que deixaram de ser válidas.
- Sinergias são reconciliadas por `ArtifactLimits.reconcile()`: as válidas continuam, as que deixaram de ter os itens necessários são desfeitas, e novas só entram se houver espaço no limite de 4.
- Builds retomadas de saves antigos não têm diário: na primeira remoção, o efeito é reconstruído a partir dos campos atuais para calcular a operação inversa.
- Bases derivadas (`mhBase`, `spBase`, etc.) são sincronizadas depois de cada mudança para que `recalcPlayer()` não volte a somar efeitos removidos.

## Sinergias contadas

Entram no limite de 4, por ordem de prioridade e sem oscilar as já ativas:

1. Combinações secretas de artefatos (`ARTIFACT_SECRET_COMBOS`).
2. Sinergias de pares (`ARTIFACT_PAIR_SYNERGIES`).
3. Sinergias de relíquias (`RELIC_SYNERGIES`).
4. Sinergias de artefatos (`SYNERGIES`; espelhadas em `P.syns`).

Combinações ocultas de alma+relíquia, vínculos de alma e maldições de alma continuam a funcionar como antes e não gastam espaço de sinergia.

## Interface

- Pausa (menu e detalhes): barra com Artefatos `n/6`, Relíquias `n/8`, Sinergias `n/4`, limite por família, Índice de poder da build e Adaptação do chefe.
- Coleção (Artefatos, Relíquias, Chefes, Inimigos): indicadores de limites e, sem run ativa, totais descobertos e limites da run. A aba de chefes explica a adaptação sem revelar ataques secretos.
- Modal de substituição: lista os itens carregados com botão de substituição (desativado se violar o limite de família) e botão de descartar.

## Testes

Grupos 22, 23, 24, 26 e 27 em `tests/node.test.cjs` cobrem: limites, duplicados, limite por família, substituição e descarte, remoção de efeitos, coleção preservada, saves antigos, limite de sinergias e recálculo, índice de poder de builds fracas/médias/fortes/ofensivas/defensivas/híbridas, simulação prolongada e indicadores de interface.
