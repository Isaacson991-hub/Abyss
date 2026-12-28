# ABYSS — Dificuldade Adaptativa e Rebalanceamento

## Índice de poder da build (`BuildPower`)

O índice está em `js/adaptive_overhaul.js`. Não conta apenas itens: mede a potência real dos efeitos.

Para cada artefato e relíquia, `potencyOf` aplica a função real do item a um jogador-sonda (atributos base) e mede o ganho ofensivo, defensivo e utilitário. A raridade (`AART.meta`) multiplica esse ganho. O índice final soma:

- pontuação dos artefatos carregados (raridade × potência real);
- pontuação das relíquias carregadas (raridade × potência real);
- sinergias ativas (até 4) × 2,4;
- equipamento procedural equipado (raridade e aprimoramentos);
- dano por segundo real (`calcPlayerDamage()/calcFireRate()`);
- defesa real (vida, armadura, vampirismo, esquiva, revives/escudos);
- utilidade (almas, luz, recarga, munição, ímã).

Resultado limitado a 0–100 (`power`), com componentes separados `offense`, `defense`, `utility`. `expectedPower(andar)` define a referência do andar: `9 + andar × 2,55` (limite 72).

Duas builds com 6 artefatos podem ter índices muito diferentes: a potência real e a raridade pesam mais do que a quantidade.

## `AdaptiveBossDifficulty`

Cada chefe avalia, quando é criado e durante a luta (`evaluate`):

- artefatos e relíquias equipados, raridade, potência real, sinergias, equipamento;
- dano médio recente (acumulador com meia-vida de 8 s em `P._adpStats.dmgAcc`);
- golpes sofridos recentes (`hitAcc`);
- defesa e ofensa derivadas do índice;
- ciclo (andar/loop) via `expectedPower`;
- modo de dificuldade e estilo do chefe.

Ajustes, todos com limites (`ADAPTIVE_BOSS_CFG`):

| Parâmetro | Faixa | Efeito |
| --- | --- | --- |
| Vida | 0,90×–1,45× | `hpMul` aplicado a `mkBoss` (junto com `hp` do modo, NG+ e ciclo) |
| Resistência | 0–22% | `resist` reduz o dano recebido pelo chefe (`damageEnemy`) |
| Velocidade dos padrões | 0,95×–1,25× | `spdMul` multiplica `e._speedK` |
| Intervalo entre ataques | 0,75×–1,08× | `intervalMul` e recuperação do modo encurtam a pausa entre ataques |
| Complexidade | 0–100% | probabilidade de trocar/avançar o padrão na fase 1+ |
| Ataques simultâneos/combos | 2–60% | `comboChance`: segundo ataque telegrafado após o primeiro |
| Duração/recuperação das fases | 0,68×–0,92× | `recover` do modo |
| Dano que perfura armadura | 0–45% | `sunder`: parte do escudo não absorve ataques do chefe |

Escalonamento é gradual: `over = clamp((poder − esperado) / 45, −0,4, 1)`. Como o poder é limitado a 100 e todos os parâmetros têm mínimo e máximo, não existe escalonamento infinito. O grupo 25 dos testes verifica isto com atributos absurdos.

## Modos de dificuldade (mecânicas, não só números)

| Modo | Base de adaptação | Recuperação | Complexidade base | Combo base |
| --- | --- | --- | --- | --- |
| Normal | agressivo desde o início | 0,92× | 14% | 5% |
| Difícil | padrões extras e afixos raros | 0,84× | 28% | 14% |
| Pesadelo | padrões avançados, afixos frequentes | 0,76× | 44% | 23% |
| Abismo | IA máxima, afixos em quase todos, variações | 0,68× | 60% | 32% |

Além disso, `js/enemy_ai_overhaul.js` define `DIFF_TUNE` (nível de IA, padrões extra, cura rara, coordenação de grupo, chance de afixo, spawns extra) e `MODES[...]` mantém os multiplicadores e mecânicas originais. O rebalanceamento global acrescenta:

- **Inimigos**: pinça (pincer) de caçadores atrás do lado oposto ao aliado mais próximo, flanqueio de pressionadores, strafe de atiradores, suporte recuando, foco de grupo com 3+ aliados, cura rara (drop de corações multiplicado por `healDrop`).
- **Regiões e recompensas**: fontes curam menos nos modos superiores (`MODES.heal`, mínimo 50%), desafios em Difícil+ dão almas, moedas e equipamento épico, chefe sem sofrer dano dá almas bônus, chefes em Pesadelo/Abismo dão almas extra.
- **Recursos**: teto de armadura 8, teto de vida 80, `Alma Pesada +8`, `Fúria Acumulada +20`, `Coragem Acumulada +8`, vampirismo 50%; chefes perfuram parte da armadura conforme a defesa da build. Builds fortes continuam fortes, mas têm contrajogo.

## Chefes inteligentes (24 identidades preservadas)

O módulo não substitui os 24 kits de `js/boss_overhaul.js`; só escolhe entre os padrões do próprio chefe (`BOSS_KITS`):

- **Punição de repetição**: jogador parado ou com movimento previsível leva padrões de zona/chuva/golpe; longe leva vórtice/investida; perto leva varredura/espelho.
- **Alternância**: o padrão adaptativo evita repetir `e._lastPat`.
- **Transições de fase**: em fase 2+ adiciona 1–2 zonas telegrafadas (1,05 s) conforme a complexidade.
- **Ataques condicionados**: combos (segundo ataque com windup telegrafado ≥ 0,5 s e recuperação justa) só disparam com desempenho recente e acima da fase 0.
- **Justiça**: todos os ataques continuam telegrafados; o windup nunca fica abaixo de 0,5 s (`telegraphFloor`).

## Documentos relacionados

- `ARTIFACT_LIMITS.md` — limites e remoção de efeitos.
- `BOSS_BALANCING.md` — números, faixas e verificação dos chefes.
- `PROGRESS_DIFFICULTY_OVERHAUL.md` — etapas, ficheiros, testes e limitações.
