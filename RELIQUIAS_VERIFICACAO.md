# ABYSS — The Lost Soul: verificação das 80 relíquias

Gerado a partir de `RELICS` (`js/roguelike.js`) e `RELIC_FX` (`js/relic_effects.js`).
Os testes citados são grupos de `tests/node.test.cjs` (jsdom, sem browser real).
"Implementada" significa: efeito ligado ao motor e executado na simulação sem erros; não houve inspecção visual em browser/dispositivo.

| ID | Nome | Efeito esperado | Implementação | Teste | Status |
|---|---|---|---|---|---|
| 0 | Pavio Longo | Disparos 40% mais lentos, +80% dano por tiro. | Efeito directo em atributos/cadência do jogador (RELICS[0].apply) | Grupo 21 (run completa com as 80 relíquias) | Implementada |
| 1 | Esquiva de Brasas | Esquivas geram onda de fogo ao redor. | _relicEsquivaFogo — Dash gera onda de fogo que queima | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 2 | Marca do Caçador | +40% dano contra inimigos marcados. | _relicMarca — +40% de dano contra inimigos marcados | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 3 | Sangue por Poder | Sacrifica 1 vida máxima para +25% dano. | Efeito directo em atributos/cadência do jogador (RELICS[3].apply) | Grupo 21 (run completa com as 80 relíquias) | Implementada |
| 4 | Projétil Lento | Projéteis 30% mais lentos, +2 perfurações. | Efeito directo em atributos/cadência do jogador (RELICS[4].apply) | Grupo 21 (run completa com as 80 relíquias) | Implementada |
| 5 | Aura de Gelo | Inimigos próximos ficam 20% mais lentos. | _relicAuraGelo — Inimigos a menos de 80 px ficam 20% mais lentos | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 6 | Recarga Rápida | Recarga 40% mais rápida. | Efeito directo em atributos/cadência do jogador (RELICS[6].apply) | Grupo 21 (run completa com as 80 relíquias) | Implementada |
| 7 | Munição Extra | +6 munição máxima. | Efeito directo em atributos/cadência do jogador (RELICS[7].apply) | Grupo 21 (run completa com as 80 relíquias) | Implementada |
| 8 | Contra-Ataque | Bloquear gera contra-ataque de 2 dano. | _relicContra — Bloquear com armadura gera contra-ataque de 2 de dano | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 9 | Vampiro Menor | 5% de chance de curar 1 ao matar. | Efeito directo em atributos/cadência do jogador (RELICS[9].apply) | Grupo 21 (run completa com as 80 relíquias) | Implementada |
| 10 | Magnetismo | Itens e almas atraem de mais longe. | Efeito directo em atributos/cadência do jogador (RELICS[10].apply) | Grupo 21 (run completa com as 80 relíquias) | Implementada |
| 11 | Fúria Baixa | +50% dano com vida abaixo de 30%. | _relicFuriaBaixa — +50% de dano com vida abaixo de 30% | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 12 | Escudo de Luz | Primeiro golpe em cada sala é anulado. | _relicEscudoSala — Anula o primeiro golpe de cada sala | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 13 | Pisada Pesada | Dash causa dano em área. | _relicDashDano — Dash fere inimigos na área | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 14 | Lâmina Sombria | Ataques pela frente causam +30% dano. | _relicFrontal — +30% de dano em ataques frontais | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 15 | Corrente Elétrica | Críticos encadeiam para inimigos próximos. | _relicChain — Críticos encadeiam raio em 1 inimigo próximo | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 16 | Relógio Quebrado | Tempo lento dura 50% mais. | _relicTimeSlow — Tempo lento dura 50% mais | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 17 | Olho do Abismo | Revela inimigos e salas secretas. | Efeito directo em atributos/cadência do jogador (RELICS[17].apply) | Grupo 21 (run completa com as 80 relíquias) | Implementada |
| 18 | Coração de Pedra | +2 vida máxima, -10% velocidade. | Efeito directo em atributos/cadência do jogador (RELICS[18].apply) | Grupo 21 (run completa com as 80 relíquias) | Implementada |
| 19 | Asas Quebradas | +20% esquiva, -1 vida máxima. | Efeito directo em atributos/cadência do jogador (RELICS[19].apply) | Grupo 21 (run completa com as 80 relíquias) | Implementada |
| 20 | Fome Eterna | Mata curam 0.5 vida, mas você perde 0.1/s. | _relicFome — Perde 0,1 vida/s | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 21 | Eco do Vazio | Habilidade ativa recarrega 20% mais rápido. | _relicEcho — Ativo recarrega 20% mais rápido | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 22 | Maldição do Sangue | Toda cura vira +dano por 5s. | _relicMaldSangue — Cada cura vira +25% de dano por 5s | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 23 | Pele de Ferro | -1 dano recebido, +0.15s entre disparos. | _relicPeleFerro — -1 de dano recebido por golpe | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 24 | Flecha Teleguiada | Projéteis perseguem levemente. | Efeito directo em atributos/cadência do jogador (RELICS[24].apply) | Grupo 21 (run completa com as 80 relíquias) | Implementada |
| 25 | Detonador | Inimigos mortos explodem em área. | _relicDetonador — Inimigos mortos explodem em área | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 26 | Aura de Vida | Regenera 0.1 vida/s fora de combate. | _relicAuraVida — Regenera 0,1 vida/s fora de combate | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 27 | Ganância | +50% almas, inimigos 20% mais fortes. | _relicGanancia — Almas +50%, inimigos com +20% de vida | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 28 | Pureza | Imune a corrupção, -1 vida máxima. | _relicPureza — Imunidade a corrupção | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 29 | Tornado | Dash deixa rastro de dano. | _relicTornado — Dash deixa rastro de dano por 1s | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 30 | Espelho | Reflete 20% do dano recebido. | _relicEspelho — Reflete 20% do dano recebido em área | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 31 | Foco | +50% dano ao ficar parado 1s. | _relicFoco — +50% de dano após ficar 1s parado | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 32 | Caos | Efeitos elementais aleatórios em cada tiro. | _relicCaos — Cada tiro recebe um efeito elemental aleatório | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 33 | Ancora | Imune a knockback, +15% dano. | _relicAncora — Imune a recuo e empurrões | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 34 | Relâmpago | Críticos geram cadeia elétrica. | _relicRelampago — Críticos geram cadeia elétrica em 2 inimigos | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 35 | Sacrifício Final | +100% dano, vida máxima 1. | Efeito directo em atributos/cadência do jogador (RELICS[35].apply) | Grupo 21 (run completa com as 80 relíquias) | Implementada |
| 36 | Ponte | Projéteis atravessam paredes. | _relicPonte — Projéteis atravessam paredes | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 37 | Eco | Cada 3º tiro é duplicado. | _relicEco — Cada 3º tiro é duplicado | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 38 | Purificação | Curas também removem status. | _relicPurif — Curas removem 25 de corrupção | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 39 | Ira | +10% dano por inimigo próximo (max +50%). | _relicIra — +10% de dano por inimigo próximo (máx +50%) | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 40 | Chama Eterna | Tiros deixam chao em chamas por 2s. | Efeito directo em atributos/cadência do jogador + flag _relicChamaEterna | Grupo 21 (run completa com as 80 relíquias) | Implementada |
| 41 | Gelo Quebradico | Inimigos congelados recebem +60% dano. | _relicGeloQueb — +60% de dano em inimigos congelados | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 42 | Raio em Cadeia | Criticos saltam para 2 inimigos proximos. | _relicRaioCadeia — Críticos saltam para inimigos próximos | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 43 | Sangue Vivo | Cura 0.2/s enquanto vida abaixo de 50%. | Efeito directo em atributos/cadência do jogador + flag _relicSangueVivo | Grupo 21 (run completa com as 80 relíquias) | Implementada |
| 44 | Vazio Interior | Projeteis puxam inimigos levemente. | _relicVazio — Acertos puxam o inimigo levemente | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 45 | Luz Corrompida | Dano sagrado corrompe inimigos. | _relicLuzCorr — Acertos corrompem e marcam o alvo (+15% dano nele) | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 46 | Veneno Lento | Veneno dura 2x mais. | _relicVenenoLento — Veneno dura 2x mais (mínimo 5s) | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 47 | Sombras Longas | Inimigos atras recebem +40% dano. | _relicSombras — +40% de dano em alvos atingidos pelas costas | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 48 | Ruina Crescente | +5% dano por andar descido. | _relicRuinaCresc — +5% de dano por andar descido | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 49 | Alma Pesada | +1 vida maxima por 50 almas. | _relicAlmaPesada — +1 vida máxima por cada 50 almas na run | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 50 | Fio da Navalha | Criticos causam sangramento. | Efeito directo em atributos/cadência do jogador + flag _relicFioNavalha | Grupo 21 (run completa com as 80 relíquias) | Implementada |
| 51 | Eco do Tiro | Cada 5 tiro e gratuito. | _relicEcoTiro — Cada 5º tiro é livre | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 52 | Muralha | +1 armadura por inimigo proximo. | Efeito directo em atributos/cadência do jogador + flag _relicMuralha | Grupo 21 (run completa com as 80 relíquias) | Implementada |
| 53 | Cacador de Elite | +50% dano contra elites. | _relicCacadorElite — +50% de dano contra elites | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 54 | Fuga Rapida | Dash recarrega 30% mais rapido. | _relicFuga — Recarga do dash 30% mais rápida | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 55 | Mira Perfeita | Primeiro tiro de cada sala e critico. | _relicMiraPerfeita — Primeiro tiro de cada sala é crítico | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 56 | Sacrificio de Ferro | Perde 1 armadura, ganha +2 dano. | Efeito directo em atributos/cadência do jogador (RELICS[56].apply) | Grupo 21 (run completa com as 80 relíquias) | Implementada |
| 57 | Corrente de Almas | Almas atraem projeteis inimigos. | _relicCorrenteAlmas — Almas desviam projéteis inimigos próximos | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 58 | Pele de Sombra | Esquivas deixam clone que atrai tiros. | _relicPeleSombra — Dash deixa clone que atrai projéteis por 2s | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 59 | Furia do Chefe | +30% dano contra chefes. | _relicFuriaChefe — +30% de dano contra chefes | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 60 | Paciencia | Ficar parado 2s cura 1 vida. | _relicPaciencia — Ficar parado 2s cura 1 de vida | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 61 | Desespero | +40% cadencia com vida abaixo de 20%. | _relicDesespero — +40% cadência abaixo de 20% de vida | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 62 | Ganancia de Sangue | Inimigos sangrando dao +50% almas. | _relicGananciaSangue — Inimigos sangrando/queimando dão +50% de almas | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 63 | Olho do Corvo | Revela inimigos fora da tela. | _relicOlhoCorvo — Marca inimigos fora do campo de visão | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 64 | Maldicao da Fome | Sem cura, +60% dano. | _relicMaldicaoFome — Sem cura, mas +60% de dano | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 65 | Bencao do Poco | Fontes curam o dobro. | _relicBencaoPoco — Fontes curam o dobro | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 66 | Furia Acumulada | +2% dano por abate (max +40%). | _relicFuriaAcum — +2% de dano por abate na run (máx +40%) | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 67 | Escudo de Cinzas | Primeiro golpe por andar vira escudo. | _relicEscudoCinzas — Anula o primeiro golpe de cada andar | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 68 | Lamina de Gelo | Tiros congelam inimigos por 0.5s. | _relicLaminaGelo — Tiros congelam inimigos por 0,5s | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 69 | Toque do Vazio | Dash atravessa inimigos causando dano. | _relicToqueVazio — Dash fere e marca inimigos | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 70 | Coragem | +20% dano quando sozinho na sala. | _relicCoragem — +20% de dano com até 1 inimigo na sala | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 71 | Eco do Abismo | Habilidade ativa duplica o proximo tiro. | _relicEcoAbismo — Ativo duplica o próximo tiro | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 72 | Pele de Ferro | -30% dano recebido, -15% velocidade. | _relicPeleFerro2 — -30% de dano recebido | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 73 | Sombra do Rei | Invoca sombra que ataca a cada 5s. | _relicSombraRei — Sombra real ataca o inimigo mais próximo a cada 5s | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 74 | Flecha de Luz | Tiros perfuram +1 inimigo. | Efeito directo em atributos/cadência do jogador (RELICS[74].apply) | Grupo 21 (run completa com as 80 relíquias) | Implementada |
| 75 | Maldicao do Tempo | Tempo lento permanente, -50% dano. | _relicMaldicaoTempo — Tempo lento permanente (inimigos e tiros) | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 76 | Purificacao Total | Imune a status negativos. | _relicPurifTotal — Imunidade a corrupção e a efeitos negativos | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 77 | Ira do Abismo | +100% dano, vida maxima 2. | Efeito directo em atributos/cadência do jogador (RELICS[77].apply) | Grupo 21 (run completa com as 80 relíquias) | Implementada |
| 78 | Ultimo Suspiro | Ao morrer, revive com 1 vida (1x). | _relicUltimoSuspiro — Revive uma vez com 1 de vida | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
| 79 | Ascensao | Vencer um chefe cura 2 vida. | _relicAscensao — Derrotar um chefe cura 2 de vida | Grupo 16 (comportamento) + Grupo 21 (run completa) | Implementada |
