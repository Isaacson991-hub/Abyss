# ABYSS — Balanceamento dos Chefes

## Base

- 24 chefes preservados em `js/bosses.js` (vida base 95–600, fraqueza/resistência elemental, entrada e frase de derrota).
- `js/boss_overhaul.js` define 24 `BOSS_KITS` únicos: 5 estilos (`pursuer`, `kiter`, `zoner`, `charger`, `adaptive`), 24 sigilos, 14 padrões (`ring`, `fan`, `spiral`, `slam`, `charge`, `zones`, `adds`, `sweep`, `rain`, `orbit`, `vortex`, `mirror`, `blink`, `pulse`) e quatro tabelas de fase (`p1`–`p4`).
- Fases pelos limiares de vida 66% / 33% / 12% (fase 0, I, II, final).
- `mkBoss` usa `idx = (floor-1) % 24` e `loops = floor((floor-1)/24)`; cada andar 1–24 tem o seu chefe; ciclos infinitos repetem com vida extra.

## Escalonamento de vida em `mkBoss`

Fórmula final (em `js/adaptive_overhaul.js`, por cima de `boss_overhaul`):

```
vida = BOSSES[idx].h × (1 + loops × 0,65) × MODES[modo].hp × (1 + runNg × 0,40) × hpMul
```

- `hpMul` do `AdaptiveBossDifficulty`: 0,90×–1,45×.
- `MODES.hp`: Normal 1,00 · Difícil 1,38 · Pesadelo 1,65 · Abismo 1,95.
- NG+: +40% por ciclo de New Game+.
- O teste 25 verifica que, no modo Normal e sem NG+, a razão vida final / vida base fica entre 0,89 e 1,46 para os 24 chefes.

## Resistência, ritmo e padrões

| Propriedade | Como é aplicada | Limite |
| --- | --- | --- |
| Resistência | `damageEnemy`: `dano × (1 − e.resist)` | 0–22% |
| Velocidade | `e._speedK × spdMul` (usado por `boss_overhaul` em `k`) | 0,95×–1,25× |
| Intervalo | recuperação `e.tm × recover × intervalMul` | 0,25 s mínimo; multiplicador 0,75×–1,08× |
| Complexidade | troca/avança padrão na fase 1+ | 0–100% de chance base (limitada por fase) |
| Combo | segundo ataque telegrafado após o primeiro, fase 1+ | 2–60% |
| Perfuração de armadura | parte de `P.ar` ignorada no contacto do chefe | 0–45% |
| Transição de fase | +1–2 zonas telegrafadas em fase 2+ | 1,05 s de aviso |

A resistência só se aplica a chefes com `e.resist` (definido na criação). Inimigos comuns não são afetados.

## Identidade e justiça

- O padrão adaptativo escolhe apenas entre os padrões do próprio kit; a temática, cor, sigilo e estilo de cada chefe não mudam.
- `pickPattern` original continua a escolher segundo o modo (padrões extra em Difícil/Pesadelo/Abismo e estilo `adaptive`).
- O wrapper adaptativo:
  - evita repetir o último padrão;
  - escolhe contra-padrões conforme a posição do jogador (parado/previsível, longe, perto);
  - garante `e.tm >= 0,5 s` no início do windup;
  - dá recuperação extra depois de um combo;
  - não altera a fase nem o número de fases (3 + final).
- Todos os padrões continuam a gerar telegraph visual (renderizado por `boss_overhaul`).

## Verificação automatizada

- **Grupo 17** (existente): 24 kits únicos, fases, ataques, desenho do telegraph.
- **Grupo 21** (atualizado): 24 chefes × 4 tabelas de fase, ≥ 40 000 frames, todos os padrões exercitados; 80 relíquias testadas individualmente e limite de 8 relíquias confirmado.
- **Grupo 25** (novo):
  - perfil adaptativo presente e limitado nos 24 chefes;
  - build forte gera mais vida e resistência no mesmo andar;
  - os 4 modos diferem em mecânica (vida, combos, complexidade, recuperação);
  - atributos absurdos ficam dentro dos tetos (sem escalonamento infinito);
  - simulação de 24 chefes em Abismo com windup ≥ 0,5 s e combos adaptativos a disparar.
