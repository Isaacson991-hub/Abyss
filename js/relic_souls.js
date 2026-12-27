'use strict';
/* ============================================================================
   PHASE 2 — REAL RELIC–SOUL INTERACTIONS
   - per-soul relic reactions (dialogue + description)
   - 13 soul-specific relic bonds (gameplay effects)
   - 8 hidden combinations with rare transformations
   - cursed relic handling per soul
   - relics that reveal memories / fragments of the past
   - secret discoveries persisted in S.discoveries + Memories collection
   ============================================================================ */

/* Extra memory fragments revealed by soul + relic knowledge */
const RELIC_MEMORIES = [
  { soul: 0, id: 'rmem_hollow_candle', title: 'Fragmento — O Pavio que Nunca Acendeu', text: 'A vela de THE HOLLOW não quebrou. Alguém apagou-a de propósito, com cuidado, para que ela nunca iluminasse o caminho de volta.' },
  { soul: 1, id: 'rmem_wretched_split', title: 'Fragmento — O Umbral Rachado', text: 'A pedra do umbral foi partida por dentro. Quem se partiu foi a alma que tentou atravessá-lo duas vezes ao mesmo tempo.' },
  { soul: 2, id: 'rmem_scarlet_forge', title: 'Fragmento — A Bigorna do Carcereiro', text: 'O Carcereiro não forjava correntes por crueldade. Forjava-as para ouvir o ferro cantar, e lembrar de quando ainda tinha mãos.' },
  { soul: 3, id: 'rmem_oracle_page', title: 'Fragmento — A Página em Branco', text: 'Toda profecia do Abismo tem uma página final em branco. Os oráculos que a preenchem enlouquecem; os que a deixam vazia apenas descem.' },
  { soul: 4, id: 'rmem_vessel_cup', title: 'Fragmento — O Cálice sem Fundo', text: 'O cálice da Catedral foi talhado para nunca saciar. Quem bebe dele descobre que a sede era a única coisa que o mantinha inteiro.' },
  { soul: 5, id: 'rmem_choir_note', title: 'Fragmento — A Nota que Ninguém Repetiu', text: 'Entre mil ecos obedientes, uma única voz cantou errado. O Abismo inteiro se calou para ouvir — e foi a primeira vez que houve música aqui.' },
  { soul: 6, id: 'rmem_hex_origin', title: 'Fragmento — A Maldição Original', text: 'A primeira maldição não tinha alvo. Foi um pedido de companhia escrito em runas que ninguém quis ler.' },
  { soul: 7, id: 'rmem_hour_second', title: 'Fragmento — O Segundo que Sobrou', text: 'Quando o mundo de cima acabou, um segundo ficou para trás. THE HOUR carrega esse segundo como quem carrega um filho.' },
  { soul: 8, id: 'rmem_abyss_home', title: 'Fragmento — A Porta do Porão', text: 'Antes de ser Abismo, isto era apenas um porão. Havia uma porta de madeira e uma lamparina — e alguém que descia para não ficar sozinho.' },
  { soul: 9, id: 'rmem_widow_room', title: 'Fragmento — A Sala dos Véus', text: 'A sala da Viúva foi construída por quem ficou. Cada véu pendurado é uma pessoa que ela não teve tempo de enterrar.' },
  { soul: 10, id: 'rmem_exile_threshold', title: 'Fragmento — A Porta sem Casa', text: 'Toda casa precisa de uma porta. O exílio começa quando a porta se fecha dos dois lados. THE EXILE aprendeu a ser porta.' },
  { soul: 11, id: 'rmem_marionette_string', title: 'Fragmento — O Fio mais Antigo', text: 'O fio mais antigo do teatro não vem de cima: nasce no chão e amarra os pés de quem dança. Ninguém cortou esse ainda.' },
  { soul: 12, id: 'rmem_king_crown', title: 'Fragmento — A Coroa que Recusa', text: 'A coroa do último rei foi forjada com metal de trono vazio. Quem a usa não se torna rei: torna-se o que os outros precisam que ele seja.' }
];
const RELIC_MEM_BASE = MEMORIES.length;
RELIC_MEMORIES.forEach((m, i) => {
  MEMORIES.push({ soul: m.soul, id: m.id, title: m.title, text: m.text });
  m.index = RELIC_MEM_BASE + i;
});

/* ---------- 1. Per-soul relic reactions ---------- */
/* tags drive most reactions; ids override specific relics. */
const RELIC_SOUL_REACTIONS = [
  { /* 0 HOLLOW */ default: 'A vela range. A relíquia parece pesada demais para mãos sem nome.',
    tags: { vazio: 'Algo responde do outro lado do seu vazio. Quase um nome.', risco: 'Sem nada a perder, o pacto é mais barato para você.', cura: 'A luz da vela tremula, agradecida.' },
    ids: { 0: 'O pavio reconhece um parente apagado.', 35: 'O sacrifício final não te assusta: você já nasceu com quase nada.', 78: 'O último suspiro sussurra: “ainda não”.' } },
  { /* 1 WRETCHED */ default: 'A ferida da metade perdida pulsa quando o objeto a toca.',
    tags: { velocidade: 'Sua metade perdida corre na frente, abrindo caminho.', sombra: 'Por um instante, as duas metades respiram juntas.', esquiva: 'A parede sussurra: “desvie como eu desviei”.' },
    ids: { 63: 'As paredes mostram o que a outra metade vê.', 30: 'O reflexo devolve duas silhuetas em vez de uma.' } },
  { /* 2 SCARLET */ default: 'A forja dentro do peito aprova o metal.',
    tags: { fogo: 'Fogo reconhece fogo. A relíquia esquenta na sua mão.', dano: 'O martelo interior bate uma vez. O metal obedece.', risco: 'Você já queimou as próprias correntes. O que mais há para perder?' },
    ids: { 40: 'A chama eterna foi acesa na sua bigorna antiga.', 79: 'Ascensão: cada chefe derrotado lembra você de abrir a forja.' } },
  { /* 3 ORACLE */ default: 'Você já viu esta relíquia em um sonho. Sabia até onde ela estava.',
    tags: { mapa: 'As salas escondidas não se escondem de quem já viu o fim.', astral: 'As estrelas mortas piscam em reconhecimento.', critico: 'Você sabe exatamente onde o golpe vai cair.' },
    ids: { 17: 'O Olho do Abismo te encara e desvia. Ele conhece você.', 16: 'O relógio quebrado mostra a hora do seu fim. Ainda não.', 24: 'A flecha entende para onde você quer ir antes de você.' } },
  { /* 4 VESSEL */ default: 'O cálice interior aceita mais um gole.',
    tags: { vida: 'O vazio dentro de você segura a relíquia para não te esmagar.', defesa: 'A relíquia se acomoda como uma tampa.', maldicao: 'O cálice aguenta a maldição. Você não precisa engolir tudo.' },
    ids: { 18: 'Pedra e pena cabem juntas num cálice.', 19: 'A asa quebrada ainda aponta para cima.', 77: 'A ira do Abismo enche o cálice até a borda. Não transborda.' } },
  { /* 5 CHOIR */ default: 'A relíquia emite uma nota quando você a toca. Você a completa.',
    tags: { cadencia: 'Cada disparo vira um compasso.', habilidade: 'A relíquia canta junto com a sua voz.', projetil: 'Os projéteis saem em coro, não em cópia.' },
    ids: { 37: 'O eco não repete: responde.', 51: 'O quinto tiro é um solo.', 21: 'O eco do vazio aprendeu a sua nota.' } },
  { /* 6 HEX */ default: 'As runas da relíquia se reescrevem quando seus dedos a tocam.',
    tags: { maldicao: 'A maldição reconhece um dono melhor. Ela te serve.', critico: 'O que você marca, o mundo lembra.', sangue: 'Tinta de sangue, tinta de feitiço.' },
    ids: { 2: 'A Marca do Caçador te chama de “irmão”.', 22: 'Maldição do Sangue: você a lê como um elogio.', 64: 'A maldição da fome morde a si mesma.', 75: 'Maldição do tempo: o relógio agora espera por você.' } },
  { /* 7 HOUR */ default: 'A relíquia para de envelhecer na sua mão.',
    tags: { tempo: 'Finalmente alguém que fala a sua língua: o instante.', cadencia: 'Você encaixa o disparo entre dois batimentos do mundo.', velocidade: 'Um passo seu dura o que uma hora dura.' },
    ids: { 16: 'Relógio Quebrado: as duas peças se reconhecem.', 75: 'A Maldição do Tempo te obedece em vez de te condenar.', 9: 'A ampulheta suspira. Você aprende a segurá-la.' } },
  { /* 8 ABYSSAL */ default: 'A relíquia desce até você em vez de você subir até ela.',
    tags: { vazio: 'O fundo do Abismo te reconhece como filho.', dano: 'A pressão das profundezas aperta o metal.', cura: 'A escuridão te devolve um pouco do que tomou.' },
    ids: { 20: 'Fome Eterna: você conhece a fome de nascença.', 44: 'Vazio Interior: o seu interior sempre foi vasto.', 77: 'A ira do Abismo é o seu sobrenome.' } },
  { /* 9 WIDOW */ default: 'Você limpa a relíquia antes de guardá-la. Já guardou coisas assim.',
    tags: { cura: 'Curar é uma forma de luto que termina bem.', sangue: 'O sangue não te assusta. Te ensina.', vida: 'Mais um assento à mesa dos que ficaram.' },
    ids: { 26: 'A aura de vida aquece como uma vela de sala vazia.', 43: 'Sangue vivo: ainda há algo aqui para segurar.', 65: 'A bênção do poço lembra um brinde a quem partiu.' } },
  { /* 10 EXILE */ default: 'A relíquia brilha como uma porta que você ainda não abriu.',
    tags: { projetil: 'Tudo o que atravessa é exilado do outro lado.', esquiva: 'Você aprendeu a se ausentar antes do golpe chegar.', dash: 'Atravessar é a sua natureza.' },
    ids: { 36: 'A Ponte te mostra que paredes também são portas.', 69: 'O toque do vazio já é o seu caminho.', 12: 'O escudo de luz é a única parede que você aceita.' } },
  { /* 11 MARIONETTE */ default: 'Fios invisíveis se enroscam na relíquia. Você os afasta com o olhar.',
    tags: { habilidade: 'A relíquia tenta puxar seus fios. Você puxa os dela.', critico: 'O fio mais curto corta mais fundo.', cadencia: 'O ritmo agora é seu, não do teatrinho.' },
    ids: { 3: 'Sangue por Poder: os fios gostam de sangue.', 11: 'Fúria Baixa: o desespero é um fio bem apertado.', 71: 'O eco do abismo repete o seu gesto — não o do marionetista.' } },
  { /* 12 LAST KING */ default: 'A relíquia não se curva. Você também não.',
    tags: { defesa: 'O reino precisa de muros, não de correntes.', chefe: 'Você já enfrentou Reis. Resta um trono.', dano: 'Um decreto pesa mais que uma lâmina.' },
    ids: { 12: 'O Escudo de Luz é a sua guarda real.', 59: 'A fúria do chefe lembra você de nunca ter sido súdito.', 33: 'A âncora te lembra: rei que cai não flutua.' } }
];

/* ---------- 2. Soul-specific bonds (hidden synergetic relic pairs) ---------- */
const SOUL_RELIC_BONDS = [
  { id: 'bond_hollow', soul: 0, relics: [0, 35], name: 'A Última Chama', desc: 'Pavio Longo + Sacrifício Final: +25% dano, +1 perfuração e uma vida a mais.', line: 'Sem nada, você descobriu que a última chama queima mais.',
    apply: p => { p.dm *= 1.25; p.pc += 1; p.mh = Math.max(2, p.mh + 1); p.hp = Math.min(p.mh, p.hp + 1); } },
  { id: 'bond_wretched', soul: 1, relics: [1, 13], name: 'Passo Duplo', desc: 'Esquiva de Brasas + Pisada Pesada: esquiva mais rápida e onda de fogo no dash.', line: 'As duas metades se movem juntas pela primeira vez.',
    apply: p => { p._relicEsquivaFogo = 1; p._relicDashDano = 1; p.sp += 8; p.dcd = (p.dcd || 0.55) * 0.85; } },
  { id: 'bond_scarlet', soul: 2, relics: [40, 6], name: 'Forja Viva', desc: 'Chama Eterna + Recarga Rápida: +20% dano, +4 munição e recarga 20% mais rápida.', line: 'A bigorna e o fole trabalham no mesmo ritmo.',
    apply: p => { p.dm *= 1.2; p.maxAmmo += 4; p.ammo = p.maxAmmo; p.reloadDur *= 0.8; p._relicChamaEterna = 1; } },
  { id: 'bond_oracle', soul: 3, relics: [17, 24], name: 'Olhar que Atravessa', desc: 'Olho do Abismo + Flecha Teleguiada: +1,2 teleguiamento, +1 perfuração, +5% crítico e mapa revelado.', line: 'Você não segue o alvo. Você já sabia onde ele estaria.',
    apply: p => { p.hm = (p.hm || 0) + 1.2; p.pc += 1; p.cr = Math.min(0.9, p.cr + 0.05); p.lt += 0.25; p.mapAll = 1; } },
  { id: 'bond_vessel', soul: 4, relics: [18, 19], name: 'Cálice de Pedra e Pena', desc: 'Coração de Pedra + Asas Quebradas: +2 vida, +1 armadura e +10% esquiva.', line: 'O peso e a leveza se acomodam dentro de você.',
    apply: p => { p.mh += 2; p.hp = Math.min(p.mh, p.hp + 2); p.ar += 1; p._dodgeBonus = (p._dodgeBonus || 0) + 0.1; } },
  { id: 'bond_choir', soul: 5, relics: [21, 37], name: 'Coro Triplo', desc: 'Eco do Vazio + Eco: +1 projétil, recarga de habilidade e cadência melhores.', line: 'Três vozes, uma só intenção.',
    apply: p => { p.mu = Math.min(5, p.mu + 1); p.ra *= 0.85; p._relicEco = 1; p._relicEcho = 1; } },
  { id: 'bond_hex', soul: 6, relics: [2, 50], name: 'Maldição Escrita', desc: 'Marca do Caçador + Fio da Navalha: +15% dano, +8% crítico e tiros envenenados.', line: 'Você assina a maldição com o próprio nome.',
    apply: p => { p.dm *= 1.15; p.cr = Math.min(0.9, p.cr + 0.08); p.mk = 1; p.po = 1; p._relicMarca = 1; p._relicFioNavalha = 1; } },
  { id: 'bond_hour', soul: 7, relics: [16, 75], name: 'A Hora Certa', desc: 'Relógio Quebrado + Maldição do Tempo: anula a penalidade da maldição, concede +15% dano e +18% cadência.', line: 'Você não foge do tempo. Você o coloca no bolso.',
    apply: p => { p.dm *= 1.15; p.ra *= 0.82; p._relicTimeSlow = 1; } },
  { id: 'bond_abyssal', soul: 8, relics: [20, 44], name: 'Fome que Puxa', desc: 'Fome Eterna + Vazio Interior: +12% vampirismo, +1 armadura e +10% dano.', line: 'O fundo do Abismo aprendeu a te alimentar de volta.',
    apply: p => { p.vm = Math.min(0.5, (p.vm || 0) + 0.12); p.ar += 1; p.dm *= 1.1; p._relicFome = 1; p._relicVazio = 1; } },
  { id: 'bond_widow', soul: 9, relics: [26, 43], name: 'Luto que Cura', desc: 'Aura de Vida + Sangue Vivo: +1 vida máxima e cura contínua reforçada.', line: 'Cada vela acesa segura uma mão que ia ceder.',
    apply: p => { p.mh += 1; p.hp = Math.min(p.mh, p.hp + 1); p._relicSangueVivo = 1; p._relicAuraVida = 1; p.vm = Math.min(0.5, (p.vm || 0) + 0.08); } },
  { id: 'bond_exile', soul: 10, relics: [36, 69], name: 'Atravessar', desc: 'Ponte + Toque do Vazio: +1 perfuração, +10 velocidade e +8% esquiva.', line: 'Paredes são só portas que ainda não aprenderam a abrir.',
    apply: p => { p.pc += 1; p.sp += 10; p._dodgeBonus = (p._dodgeBonus || 0) + 0.08; p._relicPonte = 1; p._relicToqueVazio = 1; } },
  { id: 'bond_marionette', soul: 11, relics: [3, 11], name: 'Fios de Sangue', desc: 'Sangue por Poder + Fúria Baixa: +30% dano, +6% crítico e cura ao matar.', line: 'O sangue puxa os fios por você.',
    apply: p => { p.dm *= 1.3; p.cr = Math.min(0.9, p.cr + 0.06); p.vm = Math.min(0.5, (p.vm || 0) + 0.05); p._relicFuriaBaixa = 1; } },
  { id: 'bond_lastking', soul: 12, relics: [12, 59], name: 'Decreto de Aço', desc: 'Escudo de Luz + Fúria do Chefe: +2 armadura, +2 vida e +15% dano.', line: 'O decreto real é simples: não recuar.',
    apply: p => { p.ar += 2; p.mh += 2; p.hp += 2; p.dm *= 1.15; p._relicEscudoSala = 1; p._relicFuriaChefe = 1; } }
];

/* ---------- 3. Hidden combinations — rare transformations ---------- */
const HIDDEN_COMBOS = [
  { id: 'tr_hollow', soul: 0, relics: [0, 35, 78], name: 'A Chama sem Nome', title: 'Transformação: O Portador da Última Vela',
    desc: 'THE HOLLOW reúne as três relíquias do fim e vira o Portador da Última Vela: +40% dano, +2 perfuração e +1 vida.', mem: 0,
    apply: p => { p.dm *= 1.4; p.pc += 2; p.mh = Math.max(2, p.mh + 1); p.hp = Math.min(p.mh, p.hp + 1); } },
  { id: 'tr_hex', soul: 6, relics: [2, 22, 50], name: 'A Coroa de Espinhos', title: 'Transformação: O Rei das Runas',
    desc: 'THE HEX absorve três maldições e coroa-se Rei das Runas: +35% dano, +12% crítico e tiros envenenados.', mem: 6,
    apply: p => { p.dm *= 1.35; p.cr = Math.min(0.9, p.cr + 0.12); p.po = 1; p.mk = 1; } },
  { id: 'tr_oracle', soul: 3, relics: [16, 17, 63], name: 'O Olho que Vê o Fim', title: 'Transformação: O Oráculo sem Data',
    desc: 'THE ORACLE junta as relíquias da visão e do tempo: +1,5 teleguiamento, +1 perfuração, mapa total e +8% crítico.', mem: 3,
    apply: p => { p.hm = (p.hm || 0) + 1.5; p.pc += 1; p.cr = Math.min(0.9, p.cr + 0.08); p.lt += 0.3; p.mapAll = 1; } },
  { id: 'tr_abyssal', soul: 8, relics: [20, 44, 77], name: 'A Boca do Sem-Fundo', title: 'Transformação: O Devorador que Volta para Casa',
    desc: 'THE ABYSSAL devora três relíquias abissais: +45% dano, +2 armadura e +10% vampirismo.', mem: 8,
    apply: p => { p.dm *= 1.45; p.ar += 2; p.vm = Math.min(0.5, (p.vm || 0) + 0.1); } },
  { id: 'tr_marionette', soul: 11, relics: [21, 37, 71], name: 'O Teatro Vazio', title: 'Transformação: O Autor',
    desc: 'THE MARIONETTE corta os fios das três relíquias do eco: +1 projétil, +25% dano e recarga de habilidade melhor.', mem: 11,
    apply: p => { p.dm *= 1.25; p.mu = Math.min(5, p.mu + 1); p.ra *= 0.88; p._relicEcho = 1; } },
  { id: 'tr_lastking', soul: 12, relics: [12, 33, 59], name: 'O Rei sem Súditos', title: 'Transformação: O Soberano Descoroado',
    desc: 'THE LAST KING reúne o escudo, a âncora e a fúria: +3 armadura, +3 vida e +25% dano.', mem: 12,
    apply: p => { p.ar += 3; p.mh += 3; p.hp += 3; p.dm *= 1.25; } },
  { id: 'tr_widow', soul: 9, relics: [26, 43, 65], name: 'A Casa do Luto', title: 'Transformação: A Guardiã das Velas',
    desc: 'THE WIDOW reúne as três relíquias da cura: +2 vida, +12% vampirismo e +20% eficiência de cura.', mem: 9,
    apply: p => { p.mh += 2; p.hp = Math.min(p.mh, p.hp + 2); p.vm = Math.min(0.5, (p.vm || 0) + 0.12); p._relicBencaoPoco = 1; } },
  { id: 'tr_choir', soul: 5, relics: [7, 37, 51], name: 'O Hino Perfeito', title: 'Transformação: A Voz do Coro',
    desc: 'THE CHOIR junta as relíquias do eco e da munição: +2 projéteis e cadência +20%.', mem: 5,
    apply: p => { p.mu = Math.min(5, p.mu + 2); p.ra *= 0.8; p._relicEco = 1; p._relicEcoTiro = 1; } }
];

/* ---------- 4. Cursed relic interactions per soul ---------- */
const CURSED_RELIC_IDS = [22, 64, 75];
const CURSED_SOUL_HANDLING = [
  { line: 'A maldição não encontra onde se agarrar em você. Passa quase leve.', apply: p => { p.dm += 0.6; p.corr = Math.max(0, (p.corr || 0) - 8); } },
  { line: 'Você já vive partido. A maldição divide o peso entre as duas metades.', apply: p => { p.sp += 6; p.dm *= 1.08; } },
  { line: 'O ferro amaldiçoado volta forjado: você o molda em arma.', apply: p => { p.dm *= 1.15; p.ra *= 0.94; } },
  { line: 'Você já viu esta maldição em sonho. Sabe exatamente onde dói menos.', apply: p => { p.cr = Math.min(0.9, p.cr + 0.05); p.corr = Math.max(0, (p.corr || 0) - 6); } },
  { line: 'O cálice aguenta a maldição por você. O veneno fica no fundo, longe da boca.', apply: p => { p.ar += 1; p.mh += 1; p.hp = Math.min(p.mh, p.hp + 1); } },
  { line: 'A maldição vira uma nota dissonante no coro. Você a afina.', apply: p => { p.ra *= 0.92; p.ch = Math.min(9, (p.ch || 0) + 1); } },
  { line: 'THE HEX lê a maldição como um elogio e a devolve reforçada ao mundo.', apply: p => { p.dm *= 1.15; p.cr = Math.min(0.9, p.cr + 0.05); p.mk = 1; } },
  { line: 'O tempo que a maldição cobraria é tempo que você já aprendeu a segurar.', apply: p => { p.ra *= 0.9; p.dm *= 1.05; } },
  { line: 'O abismo acolhe a maldição como quem acolhe um hóspede esperado.', apply: p => { p.dm *= 1.08; p.vm = Math.min(0.5, (p.vm || 0) + 0.05); } },
  { line: 'Você já perdeu demais. A maldição não tem mais o que levar.', apply: p => { p.mh += 1; p.hp = Math.min(p.mh, p.hp + 1); } },
  { line: 'A maldição fica do outro lado da porta que você nunca fecha.', apply: p => { p.dodgeT = (p._dodgeBonus || 0) + 0.06; p._dodgeBonus = p.dodgeT; p.sp += 5; } },
  { line: 'A maldição é só mais um fio. Você aprende a puxá-lo também.', apply: p => { p.dm *= 1.1; p._relicEcho = 1; } },
  { line: 'Você deita a coroa sobre a maldição. O peso dela para de crescer.', apply: p => { p.ar += 1; p.dm *= 1.08; } }
];

/* ---------- 5. Relics that reveal memories of the past ---------- */
/* Collecting the relic with the right soul reveals a fragment of that soul's history. */
const RELIC_MEMORY_TRIGGERS = [
  { soul: 0, relics: [0, 35, 78], mem: 0 },
  { soul: 1, relics: [1, 30, 63], mem: 1 },
  { soul: 2, relics: [40, 79], mem: 2 },
  { soul: 3, relics: [16, 17, 24], mem: 3 },
  { soul: 4, relics: [18, 19, 65], mem: 4 },
  { soul: 5, relics: [21, 37, 51], mem: 5 },
  { soul: 6, relics: [2, 22, 50, 64, 75], mem: 6 },
  { soul: 7, relics: [9, 16, 75], mem: 7 },
  { soul: 8, relics: [20, 44, 77], mem: 8 },
  { soul: 9, relics: [26, 43, 65], mem: 9 },
  { soul: 10, relics: [12, 36, 69], mem: 10 },
  { soul: 11, relics: [3, 11, 21, 37, 71], mem: 11 },
  { soul: 12, relics: [12, 33, 59, 79], mem: 12 }
];

/* ---------- Runtime processing ---------- */
function ensureDiscoveries() { if (!S.discoveries || typeof S.discoveries !== 'object') S.discoveries = {}; return S.discoveries; }
function recordDiscovery(id, label, cls) {
  const disc = ensureDiscoveries();
  if (disc[id]) return false;
  disc[id] = 1;
  if (label) {
    if (typeof toast === 'function') toast(label, cls || 'legend');
    if (typeof AudioEngine !== 'undefined' && AudioEngine.sfx) { try { AudioEngine.sfx('discovery'); } catch (_) {} }
  }
  saveState();
  return true;
}
function reactionFor(soulId, relicId) {
  const r = RELICS[relicId];
  const table = RELIC_SOUL_REACTIONS[soulId] || RELIC_SOUL_REACTIONS[0];
  if (!r) return table.default;
  if (table.ids && table.ids[relicId]) return table.ids[relicId];
  const tags = r.tags || [];
  for (const t of tags) if (table.tags && table.tags[t]) return table.tags[t];
  return table.default;
}

function processRelicSoul(relicId) {
  if (!P || !run) return;
  const soulId = clamp(P.soulId | 0, 0, 12);
  const soul = SOULS[soulId];
  if (!P._soulRelicSeen) P._soulRelicSeen = {};
  // 1. Per-soul reaction line (once per relic per run)
  if (!P._soulRelicSeen[relicId]) {
    P._soulRelicSeen[relicId] = 1;
    const line = reactionFor(soulId, relicId);
    if (typeof toast === 'function') toast(`${soul.name}: “${line}”`, 'lore');
    recordDiscovery('react_' + soulId + '_' + relicId, null, null);
  }
  const owned = new Set(P.relics || []);
  const disc = ensureDiscoveries();

  // 2. Cursed relic handling
  if (CURSED_RELIC_IDS.includes(relicId) && !disc['curse_' + soulId + '_' + relicId]) {
    const h = CURSED_SOUL_HANDLING[soulId] || CURSED_SOUL_HANDLING[0];
    try { h.apply(P); } catch (_) {}
    if (typeof recalcPlayer === 'function') recalcPlayer();
    recordDiscovery('curse_' + soulId + '_' + relicId, `Maldição domada por ${soul.name}: ${h.line}`, 'epic');
    if (P && P._hp0Fix !== 1) { /* keep hp valid */ if (P.hp > P.mh) P.hp = P.mh; }
  }

  // 3. Soul-specific bond pairs
  for (const b of SOUL_RELIC_BONDS) {
    if (b.soul !== soulId) continue;
    if (!b.relics.every(id => owned.has(id))) continue;
    if (!P._bonds) P._bonds = {};
    if (P._bonds[b.id]) continue;
    P._bonds[b.id] = 1;
    try { b.apply(P); } catch (_) {}
    if (typeof recalcPlayer === 'function') recalcPlayer();
    if (P.hp > P.mh) P.hp = P.mh;
    if (typeof toast === 'function') toast(`Vínculo de Alma: ${b.name} — ${b.desc}`, 'synergy');
    if (typeof AudioEngine !== 'undefined' && AudioEngine.sfx) { try { AudioEngine.sfx('synergy'); } catch (_) {} }
    if (typeof spawnParticles === 'function') spawnParticles(P.x, P.y, 26, '#ffe066', 30, 100, 0.3, 0.8, 3);
    recordDiscovery(b.id, `Vínculo descoberto: ${b.name}`, 'legend');
    if (typeof FX !== 'undefined' && FX.add) FX.add('awaken', P.x, P.y, { col: '#ffe066', r: 46 });
  }

  // 4. Hidden combinations → rare transformations
  for (const c of HIDDEN_COMBOS) {
    if (c.soul !== soulId) continue;
    if (!c.relics.every(id => owned.has(id))) continue;
    if (disc[c.id]) continue;
    P._transform = c.name;
    try { c.apply(P); } catch (_) {}
    if (typeof recalcPlayer === 'function') recalcPlayer();
    if (P.hp > P.mh) P.hp = P.mh;
    recordDiscovery(c.id, c.title + ' — ' + c.desc, 'legend');
    if (typeof toast === 'function') toast('Combinação oculta! ' + c.name, 'legend');
    if (typeof AudioEngine !== 'undefined' && AudioEngine.sfx) { try { AudioEngine.sfx('transform'); } catch (_) {} }
    if (typeof spawnParticles === 'function') spawnParticles(P.x, P.y, 46, '#ff6bd6', 40, 130, 0.35, 0.9, 3);
    if (typeof sh !== 'undefined') { try { sh = Math.max(sh, 14); } catch (_) {} }
    if (typeof FX !== 'undefined' && FX.add) FX.add('transform', P.x, P.y, { col: '#ff6bd6', r: 64 });
  }

  // 5. Memories of the past from soul + relic knowledge
  for (const m of RELIC_MEMORY_TRIGGERS) {
    if (m.soul !== soulId) continue;
    if (!m.relics.every(id => owned.has(id))) continue;
    const mem = RELIC_MEMORIES[m.mem];
    if (!mem) continue;
    if (S.memories && S.memories[mem.id]) { recordDiscovery('rmem_' + soulId + '_' + m.mem, null, null); continue; }
    const ok = discoverMemory(mem.index);
    if (ok) recordDiscovery('rmem_' + soulId + '_' + m.mem, null, null);
  }
}
(function patchGiveRelic() {
  // At this point giveRelic is the wrapped function from roguelike.js.
  const prev = giveRelic;
  giveRelic = function (id) {
    const before = P ? (P.relics || []).length : 0;
    prev(id);
    if (P && P.relics && P.relics.length > before && P.relics[P.relics.length - 1] === id) {
      processRelicSoul(id);
    }
  };
})();

/* ---------- Snapshot helpers (used by save/load) ---------- */
function soulRelicSummary(soulId) {
  const sid = clamp(soulId | 0, 0, 12);
  return {
    bonds: SOUL_RELIC_BONDS.filter(b => b.soul === sid).map(b => ({ id: b.id, name: b.name, desc: b.desc, relics: b.relics, found: Boolean(S.discoveries && S.discoveries[b.id]) })),
    combo: HIDDEN_COMBOS.find(c => c.soul === sid),
    memory: RELIC_MEMORIES[sid]
  };
}

window.RELIC_SOUL_REACTIONS = RELIC_SOUL_REACTIONS;
window.SOUL_RELIC_BONDS = SOUL_RELIC_BONDS;
window.HIDDEN_COMBOS = HIDDEN_COMBOS;
window.CURSED_RELIC_IDS = CURSED_RELIC_IDS;
window.RELIC_MEMORIES = RELIC_MEMORIES;
window.processRelicSoul = processRelicSoul;
window.soulRelicSummary = soulRelicSummary;
window.recordDiscovery = recordDiscovery;
