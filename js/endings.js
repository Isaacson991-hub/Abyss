'use strict';
/* ============================================================================
   PHASE 1 — 13 INDIVIDUAL SOUL ENDINGS
   One unique ending per soul: narrative, dialogue, world consequence, final
   imagery (canvas scene), memory record and an ending theme.
   ============================================================================ */

function _eRect(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
function _eGlow(g, x, y, r, c) {
  try {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, c); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  } catch (_) {}
}

const SOUL_ENDINGS = [
  /* 0 — THE HOLLOW */
  {
    soul: 0, id: 'fim_hollow', name: 'THE HOLLOW', title: 'A Vela que Ninguém Apagou',
    subtitle: 'O Farol Sem Nome', col: '#b9b4c9', accent: '#ffe9a8',
    body: [
      'Você sobe com a vela que acordou apagada na mão. Ela não acende sozinha: acende porque doze silhuetas, uma a uma, sopram a própria chama para dentro do seu pavio.',
      'O Núcleo não oferece coroa, poder ou resposta. Oferece apenas uma pergunta: “quem fechou as portas?”. Pela primeira vez você lembra a resposta. Foi você — para que ninguém mais descesse sem escolha.',
      'THE HOLLOW não vence o Abismo. THE HOLLOW o abre. A porta que você destranca com as próprias mãos vazias nunca mais se fecha para ninguém.'
    ],
    dialogue: [
      { who: '???', text: 'Você desceu sem nome, sem dom, sem promessa. Só com uma vela apagada.' },
      { who: 'THE HOLLOW', text: 'Eu não vim vencer o Abismo. Vim descobrir quem me mandou descer.' },
      { who: 'O Núcleo', text: 'Fui eu. Você era a única pergunta que não sabia que era pergunta.' }
    ],
    consequence: 'O Abismo ganha uma saída sem dono. Toda alma que descer poderá acender a própria vela.',
    worldLine: 'Andar 1: uma vela acesa aparece na parede do Vestíbulo. Ninguém sabe quem a deixou lá.',
    motif: 'candle',
    music: [220, 261.6, 329.6, 440],
    memory: { title: 'Memória Final — A Vela Apagada', text: 'THE HOLLOW não era fraco: era o espaço vazio na forma de uma alma, deixado ali para que alguma luz pudesse caber.' }
  },
  /* 1 — THE WRETCHED */
  {
    soul: 1, id: 'fim_wretched', name: 'THE WRETCHED', title: 'As Duas Metades',
    subtitle: 'O Abraço Partido', col: '#7fd1e8', accent: '#e8e0f0',
    body: [
      'A metade que corre pelas paredes para. Ela sempre esteve do outro lado de cada corredor, esperando que você corresse até ela sem medo.',
      'Você estende a mão. A costura entre as duas metades não é perfeita, e é isso que as mantém vivas: um fio de luz atravessa o Abismo inteiro como uma cicatriz que aprendeu a sorrir.',
      'THE WRETCHED não deixa de ser duas almas. Passa a ser duas almas em paz — e as paredes, que antes sussurravam o seu nome, agora o devolvem inteiro.'
    ],
    dialogue: [
      { who: 'A Outra Metade', text: 'Eu gritei em cada corredor. Você chamou isso de vento.' },
      { who: 'THE WRETCHED', text: 'Eu vim te destruir. Agora não sei como eu cabia só num lado.' },
      { who: 'A Outra Metade', text: 'Então fica. Dois passos pesam menos que um perdido.' }
    ],
    consequence: 'As paredes do Abismo param de perseguir quem desce. Ecos deixam de caçar e passam a guiar.',
    worldLine: 'As famílias dos Caçadores de Almas recebem de volta um nome que juravam perdido.',
    motif: 'mirror', music: [293.7, 349.2, 440, 587.3],
    memory: { title: 'Memória Final — Duas Sombras, Uma Porta', text: 'Sobre o umbral do Vestíbulo, duas marcas de mão do mesmo tamanho descansam lado a lado, agora inteiras.' }
  },
  /* 2 — THE SCARLET */
  {
    soul: 2, id: 'fim_scarlet', name: 'THE SCARLET', title: 'A Forja Apagada',
    subtitle: 'O Ferro que Lembra', col: '#ff7a45', accent: '#ffe066',
    body: [
      'O último elo do Abismo era o primeiro: a corrente que o Carcereiro forjou para prender o fundo do mundo. Você a ergue quente nas mãos e reconhece as próprias marcas de martelo.',
      'Em vez de quebrá-la, você a derrete. O metal escorre para as raízes das paredes e vira calor de verdade — o primeiro inverno sem frio nas profundezas.',
      'THE SCARLET não sobe para fugir. Sobe para abrir a forja de novo, agora para ferramentas que servem a quem desce, não a quem aprisiona.'
    ],
    dialogue: [
      { who: 'Carcereiro (eco)', text: 'Forjei cada elo para prender o vazio.' },
      { who: 'THE SCARLET', text: 'Você me ensinou isso. E eu aprendi a abrir com a mesma mão.' },
      { who: 'A Forja', text: 'O fogo não obedece a donos. Só a quem sabe o que está fazendo.' }
    ],
    consequence: 'O Reino das Correntes perde o ferro frio e ganha uma chama mansa. Nenhuma corrente fecha à força outra vez.',
    worldLine: 'No Andar 12, uma bigorna esquecida amanhece morna. Quem a toca sonha com uma saída.',
    motif: 'anvil', music: [164.8, 196, 246.9, 293.7],
    memory: { title: 'Memória Final — Martelo de Mão Aberta', text: 'O primeiro martelo do Carcereiro trazia uma inscrição que ninguém lia: “para abrir, não para fechar”.' }
  },
  /* 3 — THE ORACLE */
  {
    soul: 3, id: 'fim_oracle', name: 'THE ORACLE', title: 'A Profecia Sem Data',
    subtitle: 'O Fim que Escolheu Esperar', col: '#c084fc', accent: '#ffe066',
    body: [
      'Você viu o próprio fim antes de nascer, e por isso nunca viveu de verdade. Agora, diante do Núcleo, entende: a profecia não era uma sentença, era um rascunho.',
      'Você a lê em voz alta uma última vez. Cada palavra que pronuncia perde o peso de ferro e vira pó de estrela. O fim previsto não acontece, e o mundo range como uma porta que alguém finalmente destranca.',
      'THE ORACLE não cega ao perder a visão do futuro. Passa a ver o presente, e o presente é imenso.'
    ],
    dialogue: [
      { who: 'O Oráculo Antigo', text: 'Eu datava o fim para poder suportá-lo.' },
      { who: 'THE ORACLE', text: 'E eu vim confirmar se ainda era verdade. Não é.' },
      { who: 'O Núcleo', text: 'Profetizei sua chegada. Não a sua escolha. Isso sempre foi seu.' }
    ],
    consequence: 'O Observatório Morto perde o céu imóvel. Suas lentes passam a mostrar um céu diferente a cada noite.',
    worldLine: 'No Andar 13, os telescópios deixam de apontar para o chão.',
    motif: 'eye', music: [246.9, 329.6, 493.9, 587.3],
    memory: { title: 'Memória Final — A Última Página Rasgada', text: 'O livro da profecia termina com uma margem em branco e uma anotação a lápis: “aqui ainda cabe escolha”.' }
  },
  /* 4 — THE VESSEL */
  {
    soul: 4, id: 'fim_vessel', name: 'THE VESSEL', title: 'O Cálice Cheio',
    subtitle: 'O Que Se Deixou Guardar', col: '#7fd1e8', accent: '#c084fc',
    body: [
      'O Abismo não é um monstro: é uma pergunta antiga e sedenta. Você a carrega dentro do peito como um cálice atravessa o deserto.',
      'No Núcleo, você faz o que nenhum guardião ousou: oferece o próprio corpo vazio. A pergunta entra, e pela primeira vez tem onde morar. O Abismo bebe de si mesmo e se aquieta.',
      'THE VESSEL não se esvazia. Aprende a conter sem ser consumido — e vira a cisterna de onde os andares tiram sede de existir.'
    ],
    dialogue: [
      { who: 'A Fenda', text: 'Todos que me tocam se rompem.' },
      { who: 'THE VESSEL', text: 'Eu já nasci rompido. Só precisei de um lugar para caber.' },
      { who: 'O Núcleo', text: 'Então beba. E que a resposta caiba em você sem te afogar.' }
    ],
    consequence: 'As regiões de corrupção deixam de ferir quem tem fé. A Fenda Carmesim vira fonte, não ferida.',
    worldLine: 'Fontes esquecidas nos andares voltam a dar água limpa.',
    motif: 'chalice', music: [196, 293.7, 392, 587.3],
    memory: { title: 'Memória Final — O Cálice Vazio', text: 'Havia um cálice no altar da Catedral que nunca recebeu vinho. Depois da sua descida, ele transborda — sem ninguém ter servido.' }
  },
  /* 5 — THE CHOIR */
  {
    soul: 5, id: 'fim_choir', name: 'THE CHOIR', title: 'O Coro em Uníssono',
    subtitle: 'A Voz que Deixou de Repetir', col: '#3ddc97', accent: '#a6ffea',
    body: [
      'Cada eco do Abismo repetia uma ordem antiga, gastando a própria voz em obediência cega. Você toca a primeira nota que não é repetição: a sua.',
      'Os ecos param de se copiar. Um a um, encontram um som que só eles têm. O Cofre dos Ecos, que guardava vozes emprestadas, se enche de vozes devolvidas.',
      'THE CHOIR não silencia o Abismo. Ensina-o a cantar sem precisar de um dono para a música.'
    ],
    dialogue: [
      { who: 'Eco Antigo', text: 'Somos todos a mesma resposta.' },
      { who: 'THE CHOIR', text: 'Não. Vocês são a mesma pergunta com vozes diferentes.' },
      { who: 'O Coro dos Ecos', text: 'Então canta primeiro. Nós seguramos a última nota.' }
    ],
    consequence: 'Os ecos do Abismo ganham voz própria. Salas vazias passam a responder com nomes, não ordens.',
    worldLine: 'No Cofre dos Ecos, cada moeda passa a soar como uma voz diferente.',
    motif: 'choir', music: [329.6, 440, 554.4, 659.3],
    memory: { title: 'Memória Final — O Primeiro Som', text: 'Antes de qualquer ordem ser repetida, alguém cantarolou para afastar o medo. O Abismo nunca esqueceu essa melodia.' }
  },
  /* 6 — THE HEX */
  {
    soul: 6, id: 'fim_hex', name: 'THE HEX', title: 'A Maldição Devolvida',
    subtitle: 'O Peso que Volta ao Remetente', col: '#a855f7', accent: '#f1c40f',
    body: [
      'Você passou a vida inteira marcando inimigos e prevendo desgraças. No Núcleo descobre de onde vinha a maldição: era do próprio Abismo, emprestada a quem tinha ódio suficiente para carregá-la.',
      'Você responde ao feitiço com outro, mais antigo: devolve tudo. As marcas saem das criaturas e sobem como fumaça roxa até as paredes que as criaram.',
      'THE HEX não sai purificado. Sai livre — e as criaturas que antes viviam marcadas agora vivem apenas.',
      'Nas sombras do Abismo, um novo sinal aparece: não o da caça, mas o da trégua.'
    ],
    dialogue: [
      { who: 'O Sem-Nome', text: 'Toda maldição precisa de alguém para carregar.' },
      { who: 'THE HEX', text: 'Então carregue a sua.' },
      { who: 'As Criaturas', text: 'Nós não lembramos como era viver sem o medo. Mas vamos aprender.' }
    ],
    consequence: 'Criaturas marcadas deixam de ser alvo preferencial. A corrupção perde um de seus canais.',
    worldLine: 'No Santuário das Máscaras, as máscaras param de sorrir sozinhas.',
    motif: 'sigil', music: [155.6, 207.7, 233.1, 311.1],
    memory: { title: 'Memória Final — A Primeira Marca', text: 'A primeira maldição do Abismo foi lançada contra si mesmo, por medo de ser esquecido.' }
  },
  /* 7 — THE HOUR */
  {
    soul: 7, id: 'fim_hour', name: 'THE HOUR', title: 'O Relógio Parado',
    subtitle: 'O Instante que Cabe Todo Mundo', col: '#f1c40f', accent: '#ffe9a8',
    body: [
      'Você mediu o tempo que restava a todos — e descobriu que o Abismo também tinha hora marcada para acabar. Você chega antes do ponteiro.',
      'Em vez de rebobinar de novo, você segura o pêndulo. O mundo para por um instante que não termina, e nesse instante todas as almas perdidas terminam de se despedir.',
      'THE HOUR não quebra o relógio. Aprende a morar dentro dele — e ensina que um segundo pode ser largo o bastante para uma vida inteira.'
    ],
    dialogue: [
      { who: 'A Ampulheta', text: 'Tudo que eu toco escorre.' },
      { who: 'THE HOUR', text: 'Então para. Só uma vez. Eu seguro com você.' },
      { who: 'O Tempo', text: 'Ninguém nunca me pediu para ficar. Todos me pediam para voltar.' }
    ],
    consequence: 'O Abismo ganha um lugar sem pressa. Quem morre tem tempo de lembrar o próprio nome antes de sumir.',
    worldLine: 'No Observatório Morto, a última estrela para de cair — por enquanto.',
    motif: 'clock', music: [261.6, 329.6, 415.3, 523.3],
    memory: { title: 'Memória Final — O Segundo Perdido', text: 'Entre o último batimento de uma alma e o primeiro silêncio, existe um segundo que ninguém viveu. THE HOUR o encontrou.' }
  },
  /* 8 — THE ABYSSAL */
  {
    soul: 8, id: 'fim_abyssal', name: 'THE ABYSSAL', title: 'O Abismo Tem Casa',
    subtitle: 'A Profundeza que Acolhe', col: '#3ddc97', accent: '#0a0a0a',
    body: [
      'Você nasceu das profundezas e sempre chamou o Abismo de casa. Ao chegar ao Núcleo, entende que ele também é uma casa — só que ninguém nunca arrumou.',
      'Você abre as janelas que não existiam. A pedra fria aprende a forma de abrigo. Os tentáculos que puxavam para baixo passam a segurar quem cai.',
      'THE ABYSSAL não sai do fundo. Torna o fundo habitável — e o Abismo, pela primeira vez, deixa de ser um buraco para virar um lar.'
    ],
    dialogue: [
      { who: 'O Abismo', text: 'Todos que descem querem subir.' },
      { who: 'THE ABYSSAL', text: 'Eu não desci para subir. Desci para ficar.' },
      { who: 'O Abismo', text: 'Então me ensine a receber. Sempre soube só engolir.' }
    ],
    consequence: 'As zonas de corrupção esfriam. Criaturas abissais deixam de atacar quem se ajoelha em paz.',
    worldLine: 'No Núcleo do Abismo, as paredes ganham luz de vela e cheiro de pão.',
    motif: 'abyss', music: [110, 164.8, 220, 329.6],
    memory: { title: 'Memória Final — A Primeira Casa', text: 'O Abismo já foi apenas um porão embaixo de um mundo que o esqueceu. Alguém ainda deixava pão na porta.' }
  },
  /* 9 — THE WIDOW */
  {
    soul: 9, id: 'fim_widow', name: 'THE WIDOW', title: 'O Luto Partilhado',
    subtitle: 'Ninguém Perde Sozinho', col: '#c9c1d9', accent: '#e04f6e',
    body: [
      'Você perdeu tudo e jurou que ninguém mais perderia. No fundo do Abismo encontra a sala que sempre procurou: cheia de véus, velas e nomes de quem ficou.',
      'Você não apaga a dor de ninguém. Faz algo mais difícil: senta ao lado e divide. Cada fio do seu luto segura uma mão que ia ceder.',
      'THE WIDOW não volta a ter o que perdeu. Volta sabendo que o luto, quando é dividido, deixa de ser uma sentença e vira companhia.'
    ],
    dialogue: [
      { who: 'A Viúva', text: 'Eu guardei todos os nomes para que não desaparecessem.' },
      { who: 'THE WIDOW', text: 'Então me deixe guardar os seus. E você guarda os meus.' },
      { who: 'O Abismo', text: 'Tantas velas. Faz tanto tempo que eu não via o escuro com companhia.' }
    ],
    consequence: 'O luto deixa de ser uma fraqueza no Abismo. Salas de descanso passam a abrigar ritos de despedida.',
    worldLine: 'Em cada andar, uma vela pequena aparece acesa por quem passou antes.',
    motif: 'veil', music: [246.9, 293.7, 370, 493.9],
    memory: { title: 'Memória Final — A Sala da Viúva', text: 'A sala da Viúva não é um túmulo: é a primeira sala do Abismo onde alguém é permitido chorar.' }
  },
  /* 10 — THE EXILE */
  {
    soul: 10, id: 'fim_exile', name: 'THE EXILE', title: 'O Último Exílio',
    subtitle: 'A Porta que Fica Aberta', col: '#7fd1e8', accent: '#ff7a45',
    body: [
      'Você foi expulso de sua terra e desceu para provar seu valor. No Núcleo descobre que o Abismo é feito de exilados — todos expulsos de algum lugar que nem lembram mais.',
      'Você não abre a porta para si. Abre para que ninguém mais precise ser expulso de lugar nenhum: nem do alto, nem do fundo.',
      'THE EXILE não encontra a casa antiga. Constrói um limiar onde o exílio termina para todos os que chegarem depois.'
    ],
    dialogue: [
      { who: 'O Exilado', text: 'Eu só queria voltar para casa.' },
      { who: 'THE EXILE', text: 'Casa é o que você faz quando ninguém te quer. Então eu faço aqui.' },
      { who: 'O Abismo', text: 'Ninguém nunca me chamou de endereço antes.' }
    ],
    consequence: 'As portas do Abismo param de se fechar. Quem cai pode escolher ficar ou subir.',
    worldLine: 'No Vestíbulo, uma porta nova aparece. A placa diz: “de volta — por dentro”.',
    motif: 'door', music: [196, 261.6, 392, 523.3],
    memory: { title: 'Memória Final — O Limiar', text: 'Toda porta precisa de alguém que a segure aberta. THE EXILE aprendeu isso tarde, e nunca mais fechou nada.' }
  },
  /* 11 — THE MARIONETTE */
  {
    soul: 11, id: 'fim_marionette', name: 'THE MARIONETTE', title: 'Os Fios Partidos',
    subtitle: 'O Movimento que É Seu', col: '#c77dff', accent: '#ffffff',
    body: [
      'Você sempre soube que fios invisíveis te moviam. No Núcleo descobre que os fios não vêm de cima: vêm do próprio Abismo, do medo de que tudo pare de se mover.',
      'Você ergue a mão sem que ninguém puxe. O gesto é pequeno — e o Abismo inteiro estremece, porque pela primeira vez uma marionete se moveu sozinha.',
      'THE MARIONETTE não corta só os próprios fios. Ensina o Abismo a se mover sem precisar de um dono — e o teatro vazio, enfim, é livre.'
    ],
    dialogue: [
      { who: 'O Marionetista', text: 'Sem fios você cai.' },
      { who: 'THE MARIONETTE', text: 'Não. Sem fios eu ando.' },
      { who: 'O Teatro Vazio', text: 'Então a plateia inteira levanta. A peça nunca precisou de mim.' }
    ],
    consequence: 'Criaturas controladas por outros ficam livres de marcas e de chefes. O controle mental não é mais um destino.',
    worldLine: 'No Santuário das Máscaras, os fios pendurados no teto ficam frouxos.',
    motif: 'threads', music: [293.7, 370, 440, 587.3],
    memory: { title: 'Memória Final — O Primeiro Movimento', text: 'Antes de haver marionetes, alguém puxou os fios. Depois de você, ninguém mais precisou puxar.' }
  },
  /* 12 — THE LAST KING */
  {
    soul: 12, id: 'fim_lastking', name: 'THE LAST KING', title: 'O Trono Devolvido',
    subtitle: 'Vinte e Quatro Assentos Vazios', col: '#f1c40f', accent: '#c0392b',
    body: [
      'Você desceu para recuperar o trono que sempre foi seu. No Salão dos Reis Esquecidos há vinte e quatro tronos, e vinte e três continuam vazios.',
      'Você entende o que nenhum rei entendeu: a coroa não prende o soberano. Prende o povo. Você a deita sobre o primeiro assento vazio e se ajoelha diante dos outros.',
      'THE LAST KING não volta a reinar. Devolve o reino a quem sempre morou nele — e o Abismo aprende que um trono vazio pode ser uma promessa de recomeço.'
    ],
    dialogue: [
      { who: 'Sir Aldric', text: 'Meu senhor, o trono o espera.' },
      { who: 'THE LAST KING', text: 'Não. Ele espera alguém que o queira. Eu quero algo maior.' },
      { who: 'O Salão', text: 'Vinte e quatro tronos vazios. Pela primeira vez, nenhum deles está sozinho.' }
    ],
    consequence: 'O Salão dos Reis Esquecidos deixa de ser uma prisão de coroas. As facções passam a governar pelo consentimento.',
    worldLine: 'No Andar 16, a coroa repousa sobre um assento e brilha sem dono — e a luz se reparte por todos os outros.',
    motif: 'crown', music: [164.8, 246.9, 329.6, 493.9],
    memory: { title: 'Memória Final — A Coroa Partida', text: 'O último rei quebrou a própria coroa para não ser lembrado. O último rei verdadeiro a devolveu para que todos fossem.' }
  }
];

/* Register an extra memory per ending so the Memories collection grows. */
SOUL_ENDINGS.forEach((e, i) => {
  e.memory.id = e.memory.id || ('end_' + i);
  e.memoryId = e.memory.id;
  MEMORIES.push({ soul: i, id: e.memoryId, title: e.memory.title, text: e.memory.text });
  e.memoryIndex = MEMORIES.length - 1;
});
const SOUL_ENDING_BY_ID = Object.fromEntries(SOUL_ENDINGS.map(e => [e.id, e]));
SOULS.forEach((s, i) => { s.endingId = SOUL_ENDINGS[i].id; s.endingTitle = SOUL_ENDINGS[i].title; });

/* ---------- Final imagery: one draw function per soul ---------- */
SOUL_ENDINGS.forEach((e, idx) => {
  e.draw = function (g, t, w, h) {
    const cx = w / 2, cy = h / 2;
    g.fillStyle = '#07040d';
    g.fillRect(0, 0, w, h);
    // Unique backdrop gradient per ending
    try {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, e.col + '22'); gr.addColorStop(1, '#05030a');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    } catch (_) {}
    const pulse = 0.5 + 0.5 * Math.sin(t * 2);
    switch (e.motif) {
      case 'candle': {
        _eGlow(g, cx, cy + 8, 70 + pulse * 10, 'rgba(255,233,168,' + (0.22 + pulse * 0.12) + ')');
        _eRect(g, cx - 5, cy - 4, 10, 26, '#d8cfe6');
        _eRect(g, cx - 3, cy + 2, 3, 16, '#fff3c4');
        _eRect(g, cx - 2, cy - 14 - pulse * 3, 4, 11, '#ffe066');
        _eRect(g, cx - 1, cy - 10 - pulse * 2, 2, 6, '#ffffff');
        for (let i = 0; i < 12; i++) { const x = 24 + i * ((w - 48) / 11); const hh = 14 + (i % 3) * 6 + Math.sin(t + i) * 2; _eRect(g, x - 2, h - hh, 4, hh, i === 0 ? '#b9b4c9' : '#3a3350'); _eRect(g, x - 2, h - hh, 4, 2, i === 0 ? '#fff3c4' : '#8a7fa8'); }
        break; }
      case 'mirror': {
        _eGlow(g, cx, cy, 60, 'rgba(127,209,232,0.25)');
        const off = Math.sin(t * 1.4) * 6;
        for (const s of [-1, 1]) {
          const x = cx + s * (22 + off);
          _eRect(g, x - 6, cy - 20, 12, 40, '#7fd1e8');
          _eRect(g, x - 3, cy - 15, 5, 30, '#e8e0f0');
          _eRect(g, x - 2, cy - 10, 2, 4, '#0a0a14');
        }
        _eRect(g, cx - 26 - off, cy - 1, 52 + off * 2, 2, '#ffffff');
        break; }
      case 'anvil': {
        _eGlow(g, cx, cy + 18, 66, 'rgba(255,122,69,' + (0.3 + pulse * 0.18) + ')');
        _eRect(g, cx - 26, cy + 16, 52, 8, '#3a2a2a'); _eRect(g, cx - 18, cy + 24, 36, 6, '#241a18');
        _eRect(g, cx - 10, cy - 6, 20, 22, '#8a4a2a'); _eRect(g, cx - 16, cy - 10, 32, 6, '#c0392b');
        for (let i = 0; i < 14; i++) { const px = cx + Math.sin(i * 4.7 + t) * (24 + i * 2); const py = cy - 8 - ((t * 26 + i * 9) % 34); _eRect(g, px, py, 2, 2, i % 2 ? '#ffd24a' : '#ff7a45'); }
        for (let i = 0; i < 5; i++) _eRect(g, cx - 30 + i * 14, cy + 32, 6, 3 + (i % 2) * 2, '#5c1c2a');
        break; }
      case 'eye': {
        _eGlow(g, cx, cy, 76, 'rgba(192,132,252,0.28)');
        const open = 0.6 + 0.4 * Math.sin(t * 0.9);
        _eRect(g, cx - 42, cy - 22 * open, 84, 44 * open, '#e8e0f0');
        _eRect(g, cx - 30, cy - 16 * open, 60, 32 * open, '#c084fc');
        _eRect(g, cx - 10, cy - 10 * open, 20, 20 * open, '#1a1028');
        _eRect(g, cx - 4, cy - 4, 8, 8, '#ffe066');
        for (let i = 0; i < 9; i++) { const a = i / 9 * 6.2832 + t * 0.3; _eRect(g, cx + Math.cos(a) * 54 - 1, cy + Math.sin(a) * 30 - 1, 2, 2, '#ffe066'); }
        _eRect(g, cx - 42, cy - 2, 84, 1, '#7c5aa8');
        break; }
      case 'chalice': {
        _eGlow(g, cx, cy + 6, 64, 'rgba(127,209,232,0.26)');
        _eRect(g, cx - 22, cy - 14, 44, 22, '#d8cfe6'); _eRect(g, cx - 16, cy - 10, 32, 14, '#7fd1e8');
        _eRect(g, cx - 3, cy + 8, 6, 18, '#c9c1d9'); _eRect(g, cx - 14, cy + 24, 28, 5, '#c9c1d9');
        for (let i = 0; i < 11; i++) { const a = i * 1.9 + t; _eRect(g, cx + Math.sin(a) * 12, cy - 18 - ((t * 16 + i * 7) % 26), 2, 2, i % 2 ? '#ffffff' : '#ffe066'); }
        break; }
      case 'choir': {
        _eGlow(g, cx, cy, 78, 'rgba(61,220,151,0.22)');
        for (let i = 0; i < 9; i++) {
          const x = 30 + i * ((w - 60) / 8); const hgt = 16 + i * 3 + Math.sin(t * 3 + i * 0.7) * 5;
          _eRect(g, x - 4, cy - hgt / 2, 8, hgt, i % 2 ? '#3ddc97' : '#a6ffea');
          _eRect(g, x - 2, cy - hgt / 2 + 3, 4, 4, '#07140f');
          if (i < 8) { _eRect(g, x + 4, cy - 2 + Math.sin(t * 3 + i) * 2, (w - 60) / 8 - 8, 1, '#a6ffea'); }
        }
        break; }
      case 'sigil': {
        _eGlow(g, cx, cy, 72, 'rgba(168,85,247,0.26)');
        for (let ring = 0; ring < 3; ring++) {
          const r = 16 + ring * 14 + Math.sin(t * 2 + ring) * 2;
          for (let i = 0; i < 6; i++) {
            const a0 = i / 6 * 6.2832 + t * (ring % 2 ? 0.4 : -0.4);
            const x = cx + Math.cos(a0) * r, y = cy + Math.sin(a0) * r;
            _eRect(g, x - 2, y - 2, 4, 4, ring === 1 ? '#f1c40f' : '#a855f7');
            if (i % 2 === 0) _eRect(g, cx + Math.cos(a0 + 1.047) * r, cy + Math.sin(a0 + 1.047) * r, 1, 1, '#e0b0ff');
          }
        }
        _eRect(g, cx - 8, cy - 8, 16, 16, '#f1c40f'); _eRect(g, cx - 4, cy - 4, 8, 8, '#1a1028');
        break; }
      case 'clock': {
        _eGlow(g, cx, cy, 72, 'rgba(241,196,15,0.24)');
        for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832; _eRect(g, cx + Math.cos(a) * 40 - 1, cy + Math.sin(a) * 40 - 1, 3, 3, '#ffe066'); }
        _eRect(g, cx - 42, cy - 1, 84, 2, '#f1c40f');
        _eRect(g, cx - 1, cy - 46, 2, 46, '#ffe9a8');
        _eRect(g, cx - 3, cy - 3, 6, 6, '#ffffff');
        for (let i = 0; i < 7; i++) { const x = 40 + i * 24; _eRect(g, x, cy + 30, 2, 14 + (i % 2) * 4, '#f1c40f'); }
        break; }
      case 'abyss': {
        _eGlow(g, cx, cy + 10, 82, 'rgba(61,220,151,0.22)');
        _eRect(g, cx - 42, cy - 14, 84, 46, '#16202a'); _eRect(g, cx - 32, cy - 4, 14, 14, '#ffe066'); _eRect(g, cx - 14, cy - 4, 14, 14, '#ffe066'); _eRect(g, cx + 8, cy - 4, 14, 14, '#ffe066'); _eRect(g, cx + 26, cy - 4, 8, 10, '#ffe066');
        _eRect(g, cx - 48, cy - 20, 96, 8, '#24404a'); _eRect(g, cx - 36, cy + 32, 72, 5, '#101820');
        for (let i = 0; i < 4; i++) { const off = Math.sin(t * 1.6 + i) * 8; _eRect(g, cx - 40 + i * 26, cy + 40 + off, 5, 20, '#1c4a3d'); _eRect(g, cx - 40 + i * 26, cy + 40 + off, 5, 4, '#3ddc97'); }
        break; }
      case 'veil': {
        _eGlow(g, cx, cy, 68, 'rgba(224,79,110,0.24)');
        for (let i = 0; i < 7; i++) { const x = cx - 54 + i * 18; _eRect(g, x - 2, cy - 26, 4, 52, '#c9c1d9'); _eRect(g, x - 2, cy - 34, 4, 8, i === 3 ? '#ffe066' : '#e04f6e'); }
        for (let i = 0; i < 7; i++) { const y = cy + Math.sin(t + i) * 3; _eRect(g, cx - 54, y - 1, 108, 2, '#e04f6e'); }
        _eRect(g, cx - 6, cy + 26, 12, 10, '#7c1f33');
        break; }
      case 'door': {
        _eGlow(g, cx, cy, 72, 'rgba(127,209,232,0.28)');
        _eRect(g, cx - 26, cy - 34, 52, 68, '#2a2440'); _eRect(g, cx - 18, cy - 26, 36, 52, '#e8f6ff');
        _eRect(g, cx - 12, cy - 20, 24, 40, '#7fd1e8');
        _eRect(g, cx - 30, cy - 38, 60, 6, '#0e0a18');
        for (let i = 0; i < 5; i++) _eRect(g, cx - 10 + i * 5, cy + 30 + i * 3, 20 - i * 3, 2, '#8a7fa8');
        _eRect(g, cx + 14, cy - 2, 4, 4, '#ff7a45');
        break; }
      case 'threads': {
        _eGlow(g, cx, cy + 4, 64, 'rgba(199,125,255,0.26)');
        for (let i = 0; i < 6; i++) { const x = cx - 40 + i * 16; _eRect(g, x, 12, 1, cy - 22 - Math.abs(Math.sin(t + i)) * 6, '#e0b0ff'); _eRect(g, x - 1, cy - 22 - Math.abs(Math.sin(t + i)) * 6, 3, 3, '#ffffff'); }
        _eRect(g, cx - 8, cy - 6, 16, 26, '#c77dff'); _eRect(g, cx - 5, cy - 14, 10, 10, '#e8d8ff');
        _eRect(g, cx - 14, cy + 6, 8, 4, '#e8d8ff'); _eRect(g, cx + 6, cy + 6, 8, 4, '#e8d8ff');
        _eRect(g, cx - 5, cy + 20, 4, 12, '#a05be0'); _eRect(g, cx + 1, cy + 20, 4, 12, '#a05be0');
        break; }
      case 'crown':
      default: {
        _eGlow(g, cx, cy, 78, 'rgba(241,196,15,0.26)');
        for (let i = 0; i < 24; i++) { const x = 12 + i * ((w - 24) / 23); _eRect(g, x - 2, h - 24, 5, 14, i === 6 ? '#f1c40f' : '#3a3048'); if (i === 6) _eRect(g, x - 1, h - 30, 3, 6, '#ffe066'); }
        const yy = cy - 10 + Math.sin(t * 1.6) * 2;
        _eRect(g, cx - 20, yy, 40, 10, '#f1c40f'); _eRect(g, cx - 20, yy - 8, 6, 8, '#ffe066'); _eRect(g, cx - 3, yy - 11, 6, 11, '#ffe066'); _eRect(g, cx + 14, yy - 8, 6, 8, '#ffe066');
        _eRect(g, cx - 3, yy + 3, 6, 4, '#c0392b');
        for (let i = 0; i < 12; i++) _eRect(g, cx - 40 + i * 8, yy + 30 + Math.sin(t * 2 + i) * 2, 2, 2, '#ffe066');
        break; }
    }
    // Cinematic letterbox + subtle film grain
    _eRect(g, 0, 0, w, 8, 'rgba(0,0,0,0.85)'); _eRect(g, 0, h - 8, w, 8, 'rgba(0,0,0,0.85)');
    for (let i = 0; i < 16; i++) { const x = (i * 53 + t * 9) % w, y = (i * 29 + Math.sin(t + i) * 40 + h) % h; _eRect(g, x, y, 1, 1, 'rgba(255,255,255,0.12)'); }
  };
});

/* ---------- Ending selection + persistence ---------- */
function getSoulEnding(soulId) {
  return SOUL_ENDINGS[clamp(soulId | 0, 0, SOUL_ENDINGS.length - 1)];
}
function computeEnding() {
  return getSoulEnding(P ? P.soulId : 0);
}

const _origTriggerVictoryE = triggerVictory;
let lastEndingNew = false;
triggerVictory = function () {
  const ed = getSoulEnding(P ? P.soulId : 0);
  const already = Boolean(S.endingsSeen && S.endingsSeen[ed.id]);
  lastEndingNew = !already;
  _origTriggerVictoryE();
  // Persist ending record + memory discovery for this soul
  if (!S.endingsSeen) S.endingsSeen = {};
  S.endingsSeen[ed.id] = 1;
  S.stats.endings = Object.keys(S.endingsSeen).length;
  if (!S.memories) S.memories = {};
  const memKey = MEMORIES[ed.memoryIndex].id;
  if (!S.memories[memKey]) {
    S.memories[memKey] = 1;
    if (P) P.so += 5;
    if (typeof toast === 'function') toast('Nova memória: ' + MEMORIES[ed.memoryIndex].title, 'lore');
  }
  // Achievements tied to soul endings
  if (ed.soul === 0) unlockAch(23); // "Voz do Abismo": o final do primeiro, THE HOLLOW
  const finCount = Object.keys(S.endingsSeen).filter(k => k.indexOf('fim_') === 0).length;
  S.stats.endings = finCount;
  if (finCount >= 4) unlockAch(25);
  saveState();
  if (typeof AudioEngine !== 'undefined' && AudioEngine.playEndingTheme) { try { AudioEngine.playEndingTheme(ed.soul); } catch (_) {} }
};
function endingUnlocked(soulId) {
  const e = SOUL_ENDINGS[soulId];
  return Boolean(e && S.endingsSeen && S.endingsSeen[e.id]);
}
function endingsUnlockedCount() {
  return SOUL_ENDINGS.reduce((n, e) => n + (S.endingsSeen && S.endingsSeen[e.id] ? 1 : 0), 0);
}
window.SOUL_ENDINGS = SOUL_ENDINGS;
window.getSoulEnding = getSoulEnding;
window.endingUnlocked = endingUnlocked;
window.endingsUnlockedCount = endingsUnlockedCount;
