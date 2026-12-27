'use strict';
/* ============================================================================
   ARTIFACT IDENTITY — 7 visual families, unique pixel silhouettes, palettes,
   idle animation, acquisition FX, discoverable codex for all 36 ITEMS + 80 RELICS
   ============================================================================ */
const ART_FAMILIES = {
  organica:   { key: 'organica',   name: 'Orgânicas',   col: '#b8755a', glow: 'rgba(184,117,90,0.42)',  desc: 'Ossos, órgãos fictícios, raízes e estruturas vivas.' },
  profana:    { key: 'profana',    name: 'Profanas',    col: '#a855f7', glow: 'rgba(168,85,247,0.42)',  desc: 'Símbolos antigos, inscrições e objetos amaldiçoados.' },
  celestial:  { key: 'celestial',  name: 'Celestiais',  col: '#f1d27a', glow: 'rgba(241,210,122,0.46)', desc: 'Fragmentos luminosos, halos e estruturas sagradas.' },
  temporal:   { key: 'temporal',   name: 'Temporais',   col: '#3ddc97', glow: 'rgba(61,220,151,0.40)',  desc: 'Relógios quebrados, ponteiros e fragmentos de memória.' },
  abissal:    { key: 'abissal',    name: 'Abissais',    col: '#22d3ee', glow: 'rgba(34,211,238,0.42)',  desc: 'Estruturas impossíveis, olhos e geometrias distorcidas.' },
  mecanica:   { key: 'mecanica',   name: 'Mecânicas',   col: '#d99a4e', glow: 'rgba(217,154,78,0.42)',  desc: 'Mecanismos antigos, engrenagens e instrumentos esquecidos.' },
  funeraria:  { key: 'funeraria',  name: 'Funerárias',  col: '#c9c1d9', glow: 'rgba(201,193,217,0.42)', desc: 'Máscaras, urnas, sinos e objetos de rituais.' }
};

/* 16x16 pixel templates per motif. # primary, o secondary, + highlight, , shade */
const ART_MOTIFS = {
  candle: [
    '.......++.......','......+##+......','......+##+......','.......##.......',
    '.......##.......','......o##o......','......o##o......','......o##o......',
    '......o##o......','.....oo##oo.....','.....oo##oo.....','.....o####o.....',
    '....oo####oo....','...ooo####ooo...','..,,oooooooo,,..','..,,,,,,,,,,,,..'],
  bone: [
    '................','..##........##..','.o###......###o.','.o####....####o.',
    '..o###o..o###o..','...o#######o....','....o#####o.....','.....o####o.....',
    '....o#####o.....','...o#######o....','..o###o..o###o..','.o####....####o.',
    '.o###......###o.','..##........##..','................','................'],
  heart: [
    '................','..o##.....o##...','.o####...####o..','.o#####.#####o..',
    '.o###########o..','..o#########o...','..o#########o...','...o#######o....',
    '....o#####o.....','.....o###o......','......o#o.......','.......o........',
    '................','................','................','................'],
  root: [
    '.......##.......','......o##o......','....o.o##o.o....','...o#o.##.o#o...',
    '....o##o##o##...','.....o#####o....','....o##o#o##o...','...o#o.o#o.o#o..',
    '..o#o..o#o..o#o.','..o....o#o...oo.','......o##o......','....o.o#o.o.....',
    '...o#o.o.o#o....','....o..o#o.o....','.......o#o......','........o.......'],
  claw: [
    '................','.##..........##.','.###........###.','.####......####.',
    '.o####....####o.','.o####....####o.','..o####..####o..','..o####..####o..',
    '...o###..###o...','...o###..###o...','....o##..##o....','....o##..##o....',
    '.....o#..#o.....','.....o#..#o.....','......o..o......','................'],
  rune: [
    '......####......','.....o#oo#o.....','.....o#..#o.....','.....o#..#o.....',
    '....oo#..#oo....','....o######o....','....o#o..o#o....','.....oo..oo.....',
    '....o######o....','....o#o..o#o....','.....o#..#o.....','.....o#..#o.....',
    '.....o#oo#o.....','.....o####o.....','......oooo......','................'],
  sigil: [
    '.....######.....','...oo######oo...','..o##oooooo##o..','.o##o..++..o##o.',
    '.o#o..+##+..o#o.','.#o..+#oo#+..o#.','.#o.+#o..o#+.o#.','.#o.+#o..o#+.o#.',
    '.#o..+#oo#+..o#.','.o#o..+##+..o#o.','.o##o..++..o##o.','..o##oooooo##o..',
    '...oo######oo...','.....######.....','................','................'],
  idol: [
    '.....+..+..+....','....o#oo#oo#o...','....o######o....','....o#+##+#o....',
    '....o######o....','.....o####o.....','...o.o####o.o...','..o#o######o#o..',
    '..o#o######o#o..','...o.o####o.o...','.....o####o.....','....o##oo##o....',
    '....o##..##o....','...o###..###o...','...oooo..oooo...','................'],
  halo: [
    '.....+..++......','....o#oooo#o....','...o#o....o#o...','..o#o..++..o#o..',
    '..o#o.+##+.o#o..','..o#o.+##+.o#o..','...o#o..++..o#o.','....o#oooo#o....',
    '..+.o######o.+..','.++..o####o..++.','..+..o####o..+..','.....o####o.....',
    '....o######o....','...oo######oo...','................','................'],
  shard: [
    '.......+........','......+#+.......','.....+##o+......','.....+###o..+...',
    '....++###o.+#+..','....+o###o.+##+.','...+o####o.+##o.','...+o####oo+#o..',
    '..+o#####o+##o..','..+o#####o+#o...','..oo#####o#o....','...oo###oo......',
    '....oo#oo.......','.....ooo........','......o.........','................'],
  feather: [
    '........++......','.......+##o.....','......+###o.....','.....+##o#o.....',
    '....+##o.o#o....','...+##o..o#o....','..+##o...o#o....','.+##o....o#o....',
    '.+#o.....o#o....','..oo....o#o.....','.......o#o......','......o#o.......',
    '.....o#o........','....o#o.........','....oo..........','................'],
  star: [
    '.......++.......','......+##+......','......+##+......','.....++##++.....',
    '..+++######+++..','.+o##########o+.','..+o##o++o##o+..','...+##o++o##+...',
    '....o##oo##o....','....o##oo##o....','...o##o..o##o...','...o#o....o#o...',
    '..oo........oo..','................','................','................'],
  clock: [
    '.....oooooo.....','...oo######oo...','..o##o++++o##o..','.o##o..++..o##o.',
    '.o#o...+...o#o..','o##o...+....o##o','o#o....+.....o#o','o#o..+++++...o#o',
    'o#o..........o#o','o##o........o##o','.o#o........o#o.','.o##o......o##o.',
    '..o##oo..oo##o..','...oo######oo...','.....oooooo.....','................'],
  hourglass: [
    '..oooooooooooo..','..o##########o..','...o########o...','....o######o....',
    '.....o####o.....','......o##o......','.......oo.......','......o##o......',
    '.....o#oo#o.....','....o#o..o#o....','...o##o..o##o...','..o###o..o###o..',
    '..o####oo####o..','..o##########o..','..oooooooooooo..','................'],
  page: [
    '....oooooooo....','....o######o....','....o#++++#o....','....o#+oo+#o....',
    '....o#++++#o....','....o#+oo+#o....','....o#++++#o....','....o#+oo+#o....',
    '....o#++++#o....','....o#####o#....','....o#####oo....','....o#####o.....',
    '....oooooooo....','................','................','................'],
  abyss_eye: [
    '................','....oooooooo....','..oo########oo..','.o###oooooo###o.',
    '.o##o++oo++o##o.','o##o+o####o+o##o','o#o+o##++##o+o#o','o#o+o##++##o+o#o',
    'o##o+o####o+o##o','.o##o++oo++o##o.','.o###oooooo###o.','..oo########oo..',
    '....oooooooo....','................','................','................'],
  tentacle: [
    '......++........','.....+##o.......','....o###o.......','....o##o........',
    '...o##o...oo....','...o##o..o##o...','..o##o..o##o....','..o##o.o##o.....',
    '..o##oo##o......','..o#####o.......','...o###o........','...o##o.........',
    '..o##o..........','..o#o...........','..oo............','................'],
  impossible: [
    '.......##.......','......o##o......','.....o####o.....','....o##oo##o....',
    '...o##o..o##o...','..o##o....o##o..','.o##o..++..o##o.','.o#o..+oo+..o#o.',
    '.o#o..+oo+..o#o.','.o##o..++..o##o.','..o##o....o##o..','...o##o..o##o...',
    '....o##oo##o....','.....o####o.....','......o##o......','.......oo.......'],
  gear: [
    '.....oooooo.....','...oo######oo...','..o##o++++o##o..','.o##o..oo..o##o.',
    '.o#o..o##o..o#o.','oo#o.o####o.o#oo','o##o.o#oo#o.o##o','o##o.o#oo#o.o##o',
    'oo#o.o####o.o#oo','.o#o..o##o..o#o.','.o##o..oo..o##o.','..o##o++++o##o..',
    '...oo######oo...','.....oooooo.....','................','................'],
  key: [
    '.....oooooo.....','....o######o....','...o##o..o##o...','...o#o....o#o...',
    '...o##o..o##o...','....o######o....','.....o####o.....','......o##o......',
    '......o##o......','......o##o......','......o##oo.....','......o##o#o....',
    '......o##oo.....','......o##oo.....','......o####o....','.......oooo.....'],
  instrument: [
    '....o......o....','...o#o....o#o...','...o#o++++o#o...','...o#o+..+o#o...',
    '...o#o+..+o#o...','...o#o+..+o#o...','....o#o++o#o....','.....o####o.....',
    '......o##o......','......o##o......','.....o####o.....','....oo####oo....',
    '...ooo....ooo...','................','................','................'],
  urn: [
    '.....oooooo.....','....o######o....','....o#o##o#o....','.....o####o.....',
    '....oo####oo....','...o##o##o##o...','..o##o++++o##o..','..o#o+oooo+o#o..',
    '.o##o+oooo+o##o.','.o#o++oooo++o#o.','.o##o+oooo+o##o.','..o#o+oooo+o#o..',
    '..o##o++++o##o..','...o##oooo##o...','....oooooooo....','................'],
  bell: [
    '.......oo.......','......o##o......','.....o####o.....','....o##oo##o....',
    '....o######o....','...o########o...','...o##o++o##o...','...o##o++o##o...',
    '..o##########o..','..o##########o..','..o##########o..','.o############o.',
    'oo############oo','oooooooooooooooo','.......oo.......','......o##o......'],
  mask: [
    '................','...oooooooooo...','..o##########o..','.o###oooooo###o.',
    '.o##o++..++o##o.','.o##o++..++o##o.','.o##o......o##o.','.o###oooooo###o.',
    '..o#####oo#####o','..o####oooo####o','...o###oooo###o.','....o########o..',
    '.....o######o...','......oooooo....','................','................'],
  compass: [
    '.......oo.......','......o##o......','.....o####o.....','....o##++##o....',
    '...o##o++o##o...','..o##o.##.o##o..','..o#o..##..o#o..','oo#o..o##o..o#oo',
    'oo#o..o##o..o#oo','..o#o..##..o#o..','..o##o.##.o##o..','...o##o++o##o...',
    '....o##++##o....','.....o####o.....','......o##o......','.......oo.......'],
  bellows: [
    '..oo............','.o##oo..........','.o####oo....oo..','..o######oo.o#o.',
    '...o##########o.','....o########o..','.....o######o...','......o####o....',
    '.......o##o.....','.......o##o.....','......oo##oo....','.....o#o..o#o...',
    '.....oo....oo...','................','................','................'],
  chain: [
    '................','..ooo...........','.o###o..........','.o#o#o..ooo.....',
    '.o###oo##o#o....','..ooo##o#o##o...','.....o###o#o....','......ooo#o#o...',
    '.....ooo##oo....','....o#o#o.......','....o####o......','.....o##o.......',
    '......oo........','................','................','................'],
  skull: [
    '...oooooooooo...','..o##########o..','.o############o.','.o##oo####oo##o.',
    '.o##oo####oo##o.','.o#####oo#####o.','.o#####oo#####o.','..o##########o..',
    '...o###oo###o...','....o######o....','....o#o#o#oo....','....o#o#o#o.....',
    '....o######o....','.....oooooo.....','................','................'],
  flame: [
    '.......+........','......+#+.......','.....++#o+......','....+##o##+.....',
    '....+#ooo#+.....','...++#ooo#++....','...+#oo#oo#+....','..++#o###o#++...',
    '..+#oo###oo#+...','..+#o#####o#+...','...+#o###o#+....','...++#####++....',
    '....++###++.....','.....+++++......','......+++.......','................'],
  reliquary: [
    '....oooooooo....','...o########o...','..o#o++oo++o#o..','..o#o++oo++o#o..',
    '..o##########o..','..o#oooooooo#o..','..o#o######o#o..','..o#o#++++#o#o..',
    '..o#o#++++#o#o..','..o#o######o#o..','..o#oooooooo#o..','..o##########o..',
    '...o########o...','....oooooooo....','................','................']
};

/* Accent palettes per family (each item picks a hue + a tint to stay unique). */
const ART_PALETTES = {
  organica:  [['#d9a07a','#8a4a36'],['#c98b6b','#6b3528'],['#e0b089','#9a5b3c'],['#b8755a','#5e2f2a'],['#d6a48c','#7a3f4a'],['#e8c7a0','#8f5b3a']],
  profana:   [['#a855f7','#4c1d95'],['#c026d3','#581c87'],['#8b5cf6','#312e81'],['#e879f9','#6b21a8'],['#f472b6','#831843'],['#a78bfa','#3b0764']],
  celestial: [['#fde68a','#b45309'],['#fef3c7','#d97706'],['#f1d27a','#92400e'],['#fcd34d','#a16207'],['#fff7d6','#b7791f'],['#ffe4a3','#9a6700']],
  temporal:  [['#3ddc97','#0f766e'],['#2dd4bf','#115e59'],['#6ee7b7','#065f46'],['#5eead4','#134e4a'],['#34d399','#0c4a6e'],['#99f6e4','#155e75']],
  abissal:   [['#22d3ee','#0e7490'],['#38bdf8','#1e3a8a'],['#7dd3fc','#0c4a6e'],['#2dd4bf','#164e63'],['#60a5fa','#1e1b4b'],['#a5f3fc','#155e75']],
  mecanica:  [['#d99a4e','#78350f'],['#eab676','#7c2d12'],['#c08457','#451a03'],['#f0b97a','#92400e'],['#b08968','#5c4033'],['#e6be8a','#854d0e']],
  funeraria: [['#c9c1d9','#4c4361'],['#d6cfe6','#5b4b72'],['#b8b0cc','#3f3654'],['#e2d9f0','#6b5b8a'],['#cfc4dd','#514663'],['#a79dc0','#3a314d']]
};

/* Item (ITEMS 0..35): [family, motif, lore] — rarity from ITEMS */
const ART_ITEMS_META = [
  ['funeraria','heart','Cinzas de uma fogueira que aqueceu a última família antes de o Abismo fechar as portas.'],
  ['organica','shard','Uma lágrima que nunca secou. Vermelha como o primeiro nome esquecido.'],
  ['funeraria','candle','Pavio cortado ao meio para que o disparo dure o tempo exato de uma prece.'],
  ['abissal','feather','Sapatos costurados com sombra de quem aprendeu a andar sem ser ouvido.'],
  ['organica','abyss_eye','Olho de corvo que enxerga além da luz das tochas — e mais longe ainda.'],
  ['organica','bone','Espinho arrancado de uma criatura que nunca aprendeu a sangrar.'],
  ['mecanica','key','Bússola que aponta para o que você teme, não para o que procura.'],
  ['funeraria','mask','Máscara de três rostos; o quarto ainda está sendo esculpido pela sua mira.'],
  ['celestial','urn','Cálice que se enche sozinho quando o Abismo devolve o que tomou.'],
  ['abissal','abyss_eye','Lente polida com o olhar de um morcego cego: ela acerta onde a luz erra.'],
  ['celestial','shard','Espelho partido ao meio; cada estilhaço ainda insiste em mostrar o caminho.'],
  ['profana','flame','Anel que guarda uma brasa que não pede lenha.'],
  ['profana','sigil','Pacto escrito sem tinta: o preço foi pago em vida, o poder ficou na pele.'],
  ['funeraria','crown','Coroa quebrada de um rei que preferiu dividir o peso entre dois herdeiros.'],
  ['temporal','star','Núcleo de uma estrela que explodiu devagar; ainda pulsa na palma da mão.'],
  ['profana','urn','Cálice de barro profano: beber dele fecha feridas e abre apetites.'],
  ['organica','bone','Pedra lascada no formato de uma presa; afia o disparo e o instinto.'],
  ['mecanica','compass','Botas com bússola de mercúrio: o corpo chega antes da dúvida.'],
  ['organica','bone','Bolsa feita de ossos de um mercador que nunca perdeu uma venda.'],
  ['funeraria','candle','Vela que ilumina mais longe do que deveria — e cobra por isso em cera.'],
  ['organica','claw','Presa de um animal extinto que ainda respira frio entre os dedos.'],
  ['profana','urn','Frasco lacrado com veneno destilado de uma promessa quebrada.'],
  ['celestial','halo','Escudo translúcido costurado com fios de aurora; segura o que o corpo não segura.'],
  ['mecanica','gear','Ímã de almas pequeno: chama moedas e corações como quem chama um cão fiel.'],
  ['temporal','clock','Espelho de dois: às vezes o reflexo atira primeiro.'],
  ['profana','sigil','Runa tatuada no ar: quem te fere recebe de volta a mesma chama em dobro.'],
  ['temporal','hourglass','Ampulheta sem areia; o tempo dentro dela ainda não decidiu se passa.'],
  ['organica','heart','Coração de uma criatura abissal que bate fora do peito, forte o bastante para te curar.'],
  ['abissal','abyss_eye','Olho que já viu todos os andares do Abismo e não pisca para nenhum deles.'],
  ['funeraria','reliquary','Cetro de um rei esquecido: cada golpe abre uma cratera pequena no mundo.'],
  ['celestial','feather','Asas de uma queda antiga; ainda lembram como flutuar sobre o vazio.'],
  ['celestial','star','A primeira luz que o Abismo viu. Ela ainda se lembra de você.'],
  ['funeraria','skull','Selo do carcereiro: o dash vira sentença e a sentença vira aço.'],
  ['profana','idol','Fragmento de um nome proibido; sussurra slogans que a escuridão obedece.'],
  ['abissal','abyss_eye','Pupila arrancada de algo que nunca dorme; vê a fresta entre dois inimigos e a atravessa.'],
  ['funeraria','crown','Coroa de um rei sem nome: pesa na cabeça, mas endireita tudo o que você carrega.']
];
/* 36 ITEMS: ids 34,35 extra (added in index? placeholder-safe fallback below) */

/* Relic (RELICS 0..79): [family, motif, rarity, lore] */
const ART_RELICS_META = [
  ['funeraria','candle','rare','Pavio longo de uma vela que aprendeu a esperar; cada disparo custa mais e queima mais fundo.'],
  ['organica','heart','rare','Brasas do primeiro passo em falso: quem desvia deixa um rastro de fogo no chão.'],
  ['profana','sigil','rare','Marca gravada na carne de quem caça. O que é marcado entende que já foi encontrado.'],
  ['organica','heart','epic','Coração de ferro que troca um pedaço de vida por mais força em cada golpe.'],
  ['organica','bone','common','Projétil de osso lento que atravessa mais carne do que deveria.'],
  ['abissal','abyss_eye','rare','Aura de gelo vinda de um inverno que nunca terminou; os inimigos próximos esquecem como correr.'],
  ['mecanica','gear','common','Mola de relógio enferrujada que ainda faz o tambor girar mais depressa.'],
  ['mecanica','bellows','common','Fole de couro costurado por mãos que nunca erraram uma costura; sopra força no tambor.'],
  ['celestial','star','rare','Faísca de um escudo que já parou uma lâmina; devolve o golpe em forma de luz.'],
  ['funeraria','urn','common','Frasco de sangue antigo: quem mata com ele às vezes bebe um gole de volta.'],
  ['mecanica','key','common','Ímã de campo que puxa tudo o que brilha para mais perto do seu bolso.'],
  ['organica','heart','rare','Coração que aperta quando a vida aperta; a dor vira força de disparo.'],
  ['celestial','halo','rare','Halo fino que envolve a sala e absorve o primeiro golpe de cada andar.'],
  ['organica','claw','common','Pisada de um gigante esquecido: o dash deixa a marca dele no chão.'],
  ['profana','sigil','rare','Lâmina de sombra que só morde quando o alvo está na sua frente.'],
  ['abissal','impossible','epic','Corrente de raios presa ao céu; críticos saltam de inimigo em inimigo.'],
  ['temporal','clock','epic','Relógio rachado que se recusa a andar para frente; o tempo lento dura mais.'],
  ['abissal','abyss_eye','epic','Olho flutuante que abre paredes e revela o que o mapa esconde.'],
  ['organica','heart','rare','Coração de pedra: mais vida, passos mais pesados.'],
  ['celestial','feather','rare','Asa quebrada que ainda te faz escapar por um fio — e cobra um fio de vida.'],
  ['organica','root','epic','Raiz que se alimenta de quem cai; mata e cura, mas nunca para de comer.'],
  ['mecanica','gear','epic','Engrenagem de eco conectada à sua habilidade: ela retorna mais rápido.'],
  ['profana','flame','epic','Maldição do Sangue: toda cura vira fome de dano por alguns segundos.'],
  ['organica','bone','rare','Placa de ossos fundidos por um ferreiro sem nome; desacelera o tiro, endurece o corpo.'],
  ['celestial','star','rare','Flecha de luz que aprendeu a seguir o calor de quem respira.'],
  ['funeraria','reliquary','epic','Detonador preso ao corpo de quem cai: a morte deles vira uma última faísca.'],
  ['celestial','halo','rare','Aura de vida que costura ferimentos quando o combate dá trégua.'],
  ['profana','urn','epic','Ganância antiga: mais almas para você, mais força para eles.'],
  ['celestial','shard','rare','Pedaço de pureza que expulsa a corrupção; custa um pedaço de vida.'],
  ['funeraria','mask','common','Tornado engarrafado por um andarilho; o dash deixa um rastro que corta.'],
  ['celestial','shard','rare','Espelho de lágrima que devolve ao inimigo parte do que te fere.'],
  ['temporal','page','rare','Página de um diário que só escreve quando você fica parado; o foco vira dano.'],
  ['profana','rune','epic','Dado de runas que nunca cai duas vezes no mesmo elemento.'],
  ['mecanica','key','rare','Âncora pequena que te prende ao chão e ao propósito: imune a empurrões.'],
  ['abissal','impossible','epic','Relâmpago engaiolado; cada crítico abre a jaula um pouco.'],
  ['funeraria','reliquary','epic','Sacrifício final: toda a vida em um só disparo.'],
  ['temporal','key','common','Ponte de fio tecida por quem atravessou paredes; seus tiros também atravessam.'],
  ['temporal','page','epic','Eco de um tiro antigo: cada terceiro disparo se divide em dois.'],
  ['celestial','halo','rare','Purificação: curas levam embora os males junto.'],
  ['profana','idol','rare','Ídolo de ira que cresce perto de inimigos; o ódio tem medida.'],
  ['funeraria','candle','rare','Chama eterna que fica no chão depois que o disparo passa.'],
  ['abissal','shard','rare','Gelo quebradiço acumulado num só lugar; inimigos congelados racham mais fácil.'],
  ['profana','rune','epic','Raio em cadeia preso num cedro seco; críticos saltam para dois inimigos.'],
  ['organica','heart','epic','Sangue vivo que ferve quando a vida está baixa e costura as feridas.'],
  ['abissal','abyss_eye','epic','Vazio interior que puxa levemente quem é atingido.'],
  ['celestial','halo','epic','Luz corrompida que batizada no Abismo passou a manchar o que toca.'],
  ['organica','root','rare','Veneno lento destilado de uma flor que só floresce em sepulturas.'],
  ['abissal','tentacle','rare','Sombras longas que mordem pelas costas de quem não vê.'],
  ['funeraria','urn','rare','Ruína crescente: cada andar descido deixa a marca mais funda.'],
  ['abissal','impossible','epic','Alma pesada que ganha raízes conforme o peso das almas coletadas.'],
  ['organica','claw','epic','Fio de navalha que faz críticos sangrarem.'],
  ['temporal','clock','epic','Eco do tiro: o quinto disparo sai sem gastar munição.'],
  ['celestial','shard','rare','Muralha de fragmentos que engrossa perto de inimigos.'],
  ['profana','claw','rare','Presa de caçador de elites: o sangue deles vale mais.'],
  ['mecanica','compass','common','Bússola de mola que aponta para longe do perigo e devolve o dash mais cedo.'],
  ['temporal','clock','epic','Mira perfeita: o primeiro disparo de cada sala sempre acerta em cheio.'],
  ['mecanica','chain','rare','Corrente de ferro que troca armadura por peso de dano.'],
  ['funeraria','urn','epic','Corrente de almas que atrai projéteis inimigos para o seu redor.'],
  ['abissal','tentacle','epic','Pele de sombra que deixa um clone para atrair tiros quando você desvia.'],
  ['profana','idol','rare','Fúria do chefe: contra os grandes, o golpe pesa mais.'],
  ['funeraria','candle','rare','Paciência: ficar parado dois segundos costura uma vida.'],
  ['profana','flame','rare','Desespero: abaixo de um quinto da vida, o disparo acelera.'],
  ['organica','heart','rare','Ganância de sangue: inimigos sangrando deixam mais almas.'],
  ['abissal','abyss_eye','rare','Olho do corvo que vê inimigos para além da tela.'],
  ['profana','sigil','epic','Maldição da fome: sem cura, com muito mais dano.'],
  ['funeraria','urn','common','Bênção do poço: toda fonte cura em dobro.'],
  ['organica','heart','rare','Fúria acumulada: cada abate soma um pouco de dano.'],
  ['celestial','halo','epic','Escudo de cinzas: o primeiro golpe de cada andar vira pó.'],
  ['abissal','shard','rare','Lâmina de gelo: disparos que congelam por meio segundo.'],
  ['abissal','tentacle','rare','Toque do vazio: o dash atravessa inimigos cortando.'],
  ['profana','idol','rare','Coragem: sozinho na sala, o disparo encontra mais força.'],
  ['temporal','page','epic','Eco do abismo: depois da habilidade, o próximo disparo se duplica.'],
  ['organica','bone','rare','Pele de ferro: menos dano recebido, mais peso nos passos.'],
  ['abissal','tentacle','epic','Sombra do rei: a cada cinco segundos, uma sombra ataca por você.'],
  ['celestial','star','rare','Flecha de luz que perfura um inimigo a mais.'],
  ['temporal','clock','epic','Maldição do tempo: o mundo fica lento para sempre, e o seu dano também.'],
  ['celestial','shard','epic','Purificação total: nenhum status negativo te alcança.'],
  ['abissal','impossible','epic','Ira do abismo: dano dobrado, vida reduzida a dois.'],
  ['funeraria','reliquary','legend','Último suspiro: uma vez por descida, a morte te devolve com um fio de vida.'],
  ['celestial','halo','legend','Ascensão: vencer um chefe costura duas vidas.']
];

/* Rarity for relics that are not declared in the table */
const ART_RARITY_LABEL = { common: 'Comum', rare: 'Raro', epic: 'Épico', legend: 'Lendário', secret: 'Relíquia' };

/* ---------- deterministic helpers ---------- */
function _aartHash(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h >>> 0;
}
function _aartRng(seed) {
  let s = seed >>> 0 || 1;
  return function () { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function _aartHexRgb(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
  const n = m ? parseInt(m[1], 16) : 0x888888;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function _aartRgbHex(r, g, b) {
  const c = x => ('0' + Math.max(0, Math.min(255, Math.round(x))).toString(16)).slice(-2);
  return '#' + c(r) + c(g) + c(b);
}
function _aartMix(a, b, t) { const A = _aartHexRgb(a), B = _aartHexRgb(b); return _aartRgbHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); }
function _aartLight(c, t) { return _aartMix(c, '#fff8e7', t); }
function _aartDark(c, t) { return _aartMix(c, '#0a0612', t); }

/* ---------- catalog ---------- */
const ART_CATALOG = {}; // key -> { key, kind, id, name, desc, rarity, family, motif, lore, palette, seed }
function _aartRegister(kind, id, meta) {
  const key = kind + ':' + id;
  const fam = meta.family || 'funeraria';
  const motif = meta.motif && ART_MOTIFS[meta.motif] ? meta.motif : 'rune';
  ART_CATALOG[key] = {
    key, kind, id,
    name: meta.name, desc: meta.desc,
    rarity: meta.rarity || 'common',
    family: fam, motif,
    lore: meta.lore || meta.desc,
    seed: _aartHash(key + '|' + (meta.name || '')),
    paletteIdx: 0, matrix: null, maskKey: null
  };
}
ITEMS.forEach((it, i) => {
  const m = ART_ITEMS_META[i] || ['funeraria', 'rune', it.desc];
  _aartRegister('item', i, { name: it.name, desc: it.desc, rarity: it.rarity, family: m[0], motif: m[1], lore: m[2] || it.desc });
});
RELICS.forEach((r, i) => {
  const m = ART_RELICS_META[i] || ['profana', 'sigil', 'epic', r.desc];
  _aartRegister('relic', i, { name: r.name, desc: r.desc, rarity: m[2] || 'rare', family: m[0], motif: m[1], lore: m[3] || r.desc });
});

/* ---------- silhouette generator: motif base + unique seeded variation ---------- */
(function buildSilhouettes() {
  const used = new Set();
  const keys = Object.keys(ART_CATALOG);
  const W = 16, H = 16;
  keys.forEach(key => {
    const a = ART_CATALOG[key];
    const rng = _aartRng(a.seed);
    const tpl = ART_MOTIFS[a.motif];
    const grid = Array.from({ length: H }, (_, y) => {
      const row = (tpl[y] || '').padEnd(W, '.').slice(0, W).split('');
      return row;
    });
    const flip = rng() < 0.5 && grid.every((r, y) => r.join('') || y > 15);
    // unique per-item variation: toggle 3..6 edge pixels around the base silhouette
    const tries = 0;
    const togglePixel = (x, y, r) => { if (x < 0 || y < 0 || x >= W || y >= H) return; grid[y][x] = rng() < 0.5 ? r : '.'; };
    const edgeCells = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (grid[y][x] !== '.') continue;
      let near = false;
      for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < W && yy < H && grid[yy][xx] !== '.') { near = true; break; } }
      if (near) edgeCells.push([x, y]);
    }
    const nVar = 2 + Math.floor(rng() * 4);
    for (let k = 0; k < nVar && edgeCells.length; k++) {
      const idx = Math.floor(rng() * edgeCells.length);
      const [x, y] = edgeCells.splice(idx, 1)[0];
      grid[y][x] = rng() < 0.65 ? '#' : 'o';
    }
    // palette assignment (deterministic index per item inside family)
    let palIdx = 0;
    for (let i = 0; i < keys.length; i++) if (keys[i] === key) { palIdx = i; break; }
    a.paletteIdx = palIdx;
    const maskOf = g => g.map(r => r.map(c => (c === '.' ? '0' : '1')).join('')).join('');
    let mk = maskOf(grid);
    // Guarantee a unique silhouette: add one seeded border pixel until unique.
    let guard = 0;
    while (used.has(mk) && guard++ < 400) {
      const bx = Math.floor(rng() * W), by = Math.floor(rng() * H);
      if (grid[by][bx] === '.') grid[by][bx] = rng() < 0.7 ? '#' : 'o';
      mk = maskOf(grid);
    }
    // If still colliding (rare), try next free cell deterministically.
    for (let y = 0; y < H && used.has(mk); y++) for (let x = 0; x < W && used.has(mk); x++) {
      if (grid[y][x] === '.') { grid[y][x] = '#'; mk = maskOf(grid); }
    }
    used.add(mk);
    a.matrix = grid;
    a.maskKey = mk;
    // normalize inner shading: turn some primary pixels to secondary/highlight deterministically
    const famPal = ART_PALETTES[a.family] || ART_PALETTES.funeraria;
    const pair = famPal[palIdx % famPal.length];
    const primary = pair[0], secondary = pair[1];
    const accent = ART_PALETTES[a.family][(palIdx + 2) % famPal.length][0];
    a.colors = {
      primary: _aartMix(primary, accent, 0.22),
      secondary: _aartMix(secondary, primary, 0.25),
      highlight: _aartLight(primary, 0.62),
      shade: _aartDark(secondary, 0.35),
      glow: ART_FAMILIES[a.family].glow,
      famCol: ART_FAMILIES[a.family].col
    };
    // assign character classes: '#' primary, 'o' secondary, '+' highlight, ',' shade, variated by seed
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const ch = grid[y][x];
      if (ch === '.') continue;
      const r = rng();
      if (ch === '#') {
        const edge = (y === 0 || x === 0 || y === H - 1 || x === W - 1 || grid[y - 1]?.[x] === '.' || grid[y + 1]?.[x] === '.' || grid[y]?.[x - 1] === '.' || grid[y]?.[x + 1] === '.');
        grid[y][x] = edge ? 'o' : (r < 0.16 ? '+' : (r < 0.30 ? ',' : '#'));
      } else if (ch === 'o') {
        grid[y][x] = r < 0.14 ? '+' : (r < 0.28 ? ',' : 'o');
      }
    }
  });
})();

/* ---------- canvas cache & painters ---------- */
const AART = (() => {
  const W = 16, H = 16;
  const cache = new Map();
  let _t = 0;

  function isDiscovered(kind, id) {
    if (kind === 'item') return Boolean(S.codexItems && S.codexItems[id]);
    return Boolean(S.discoveries && S.discoveries['relic_' + id]);
  }
  function isTransformed(kind, key) {
    const k = (key != null) ? key : kind;
    if (typeof window.ART_COMBOS !== 'undefined' && window.ART_COMBOS && window.ART_COMBOS.isTransformed) {
      return window.ART_COMBOS.isTransformed(k);
    }
    if (typeof P !== 'undefined' && P && P._artTransforms && P._artTransforms[k]) return true;
    return false;
  }
  function transformedId(key) {
    if (typeof window.ART_COMBOS !== 'undefined' && window.ART_COMBOS && window.ART_COMBOS.transformedVisual) {
      return window.ART_COMBOS.transformedVisual(key);
    }
    return null;
  }

  function pixelCanvas(a, frame, opts) {
    opts = opts || {};
    const ck = a.key + '|' + frame + '|' + (opts.locked ? 'L' : '') + '|' + (opts.transform ? 'T' : '');
    if (cache.has(ck)) return cache.get(ck);
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    if (!g || !g.fillRect) return cv;
    const cols = a.colors;
    const t = frame * (Math.PI / 2);
    const locked = opts.locked;
    const tr = opts.transform;
    const bob = opts.still ? 0 : (frame === 1 ? -1 : 0);
    const sparkX = 2 + ((a.seed + frame * 5) % 12);
    const sparkY = 2 + ((a.seed >>> 4) % 11) + bob;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const ch = a.matrix[y][x];
        if (ch === '.') continue;
        const yy = y + bob;
        if (yy < 0) continue;
        if (locked) {
          g.fillStyle = '#120b20';
          g.fillRect(x, y, 1, 1);
          continue;
        }
        let col;
        if (tr) {
          const vis = transformedId(a.key);
          if (vis && vis.aura) col = ch === '+' ? '#ffffff' : (ch === 'o' ? vis.aura : (ch === ',' ? '#1a0b22' : _aartMix(a.colors.primary, vis.aura, 0.45)));
          else col = mapColor(a, ch, frame, t, x, y, tr);
        } else {
          col = mapColor(a, ch, frame, t, x, y, null);
        }
        g.fillStyle = col;
        g.fillRect(x, yy, 1, 1);
      }
    }
    // idle sparkle: single highlight pixel drifting between frames
    if (!locked) {
      g.fillStyle = tr ? '#ffe7ff' : _aartLight(a.colors.primary, 0.85);
      g.globalAlpha = frame === 1 ? 0.85 : 0.95;
      g.fillRect(sparkX, sparkY, 1, 1);
      g.globalAlpha = 1;
      if (tr && tr.aura) {
        g.fillStyle = tr.aura;
        g.fillRect(7, 0 + bob, 2, 1); g.fillRect(0, 12 + bob, 1, 1); g.fillRect(15, 11 + bob, 1, 1);
      }
    }
    cache.set(ck, cv);
    return cv;
  }
  function mapColor(a, ch, frame, t, x, y, tr) {
    const c = a.colors;
    let col;
    if (ch === '#') col = c.primary;
    else if (ch === 'o') col = c.secondary;
    else if (ch === '+') col = c.highlight;
    else col = c.shade;
    /* gentle 2-frame shimmer: one horizontal band brightens on odd frame */
    if (frame === 1 && ch !== ',' && ((y + a.id) % 7 === 0)) col = _aartLight(col, 0.28);
    if (tr && tr.aura) col = _aartMix(col, tr.aura, 0.22 + 0.06 * Math.sin(t + x * 0.4));
    return col;
  }

  /* Draw 16x16 art canvas icon into a 2D context (scaled, crisp). */
  function draw(g, kind, id, x, y, size, t, opts) {
    if (!g) return;
    opts = opts || {};
    let a = ART_CATALOG[kind + ':' + id];
    if (!a) { return; }
    const locked = opts.locked != null ? opts.locked : !isDiscovered(kind, id);
    const tr = opts.transform != null ? opts.transform : null;
    const frame = opts.frame != null ? opts.frame : (Math.floor((t || 0) * 2.2 + (a.seed % 5)) & 1);
    const cv = pixelCanvas(a, opts.still ? 0 : frame, { locked, transform: tr || null, still: opts.still });
    const bob = opts.float === false ? 0 : (opts.still ? 0 : Math.round(Math.sin(((t || 0) * 2.6) + (a.seed % 7)) * (size * 0.035)));
    g.save();
    g.imageSmoothingEnabled = false;
    const dx = Math.round(x - size / 2), dy = Math.round(y - size / 2 + bob);
    if (opts.glow && !locked) {
      const grd = g.createRadialGradient(x, y, 1, x, y, size * 0.62);
      grd.addColorStop(0, (tr && tr.aura) ? tr.aura : a.colors.glow);
      grd.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = grd;
      g.beginPath(); g.arc(x, y, size * 0.62, 0, 6.2832); g.fill();
    }
    g.drawImage(cv, dx, dy, size, size);
    if (locked && opts.mystery !== false) {
      g.fillStyle = 'rgba(20,12,34,0.55)';
      g.fillRect(dx, dy, size, size);
    }
    g.restore();
  }

  /* Draw in world space (game canvas, already camera-transformed) with rarity ring + bob. */
  function drawWorld(g, kind, id, x, y, size, t, opts) {
    if (!g) return;
    const a = ART_CATALOG[kind + ':' + id];
    if (!a) return;
    const rar = RARITY_INFO[a.rarity] || RARITY_INFO.common;
    const tr = isTransformed(kind, a.key) ? (transformedId(a.key) || { aura: '#ff6bd6' }) : null;
    const bob = Math.round(Math.sin((t || 0) * 3.2 + (a.seed % 11)) * 1.6);
    g.save();
    try {
      if (a.rarity !== 'common' || tr) {
        g.globalAlpha = 0.40 + 0.25 * Math.sin((t || 0) * 4.4 + a.seed);
        g.strokeStyle = tr ? tr.aura : rar.col;
        g.lineWidth = 1;
        g.strokeRect(Math.round(x - size / 2 - 2), Math.round(y - size / 2 - 2 + bob), size + 4, size + 4);
        g.globalAlpha = 1;
      }
      const grd = g.createRadialGradient(x, y + bob, 1, x, y + bob, size * 0.8);
      grd.addColorStop(0, tr ? (tr.aura + '66') : a.colors.glow);
      grd.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = grd;
      g.beginPath(); g.arc(x, y + bob, size * 0.8, 0, 6.2832); g.fill();
      draw(g, kind, id, Math.round(x), Math.round(y + bob), size, t || 0, { locked: false, float: false, transform: tr });
    } catch (_) {}
    g.restore();
  }

  function familyOf(kind, id) {
    const a = ART_CATALOG[kind + ':' + id];
    return a ? ART_FAMILIES[a.family] : ART_FAMILIES.funeraria;
  }
  function meta(kind, id) {
    const a = ART_CATALOG[kind + ':' + id];
    if (!a) return null;
    const fam = ART_FAMILIES[a.family];
    const rar = RARITY_INFO[a.rarity] || RARITY_INFO.common;
    return Object.assign({}, a, {
      familyName: fam.name, familyCol: fam.col, familyDesc: fam.desc,
      rarityLabel: rar.label, rarityCol: rar.col, rarityCls: rar.cls,
      discovered: isDiscovered(kind, id),
      transformed: isTransformed(kind, a.key),
      txVisual: transformedId(a.key)
    });
  }
  function discoveredCount(kind) {
    if (kind === 'item') return ITEMS.filter((_, i) => isDiscovered('item', i)).length;
    return RELICS.filter((_, i) => isDiscovered('relic', i)).length;
  }

  function cardHTML(kind, id, opts) {
    opts = opts || {};
    const m = meta(kind, id);
    if (!m) return '';
    const disc = opts.forceKnown ? true : m.discovered;
    const fam = ART_FAMILIES[m.family];
    const rar = RARITY_INFO[m.rarity] || RARITY_INFO.common;
    const combos = (typeof window.ART_COMBOS !== 'undefined' && window.ART_COMBOS && window.ART_COMBOS.foundFor)
      ? window.ART_COMBOS.foundFor(m.key) : [];
    const reaction = opts.reaction || '';
    if (!disc) {
      return `<div class="art-card locked" data-art-card="${m.key}" style="--fam:${fam.col};--rar:${rar.col}">
        <div class="art-frame locked" style="border-color:#2a1f3d">
          <canvas class="art-cv art-cv-lg" width="128" height="128" data-art="${m.key}" data-art-locked="1"></canvas>
        </div>
        <div class="art-info">
          <div class="art-name" style="color:#7a6f92">???</div>
          <div class="art-badges"><span class="badge art-fam">${esc(fam.name)}</span><span class="badge">Selado</span></div>
          <div class="muted">Silhueta desconhecida. Encontre ${kind === 'item' ? 'este artefato' : 'esta relíquia'} no Abismo para revelar nome, história e efeito.</div>
        </div></div>`;
    }
    const fx = kind === 'item'
      ? `<div class="art-effect"><b>Efeito:</b> ${esc(m.desc)}</div>`
      : `<div class="art-effect"><b>Efeito:</b> ${esc(m.desc)}</div>`;
    const comboTxt = combos.length
      ? `<div class="art-combos"><b>Combinações encontradas:</b> ${combos.map(c => `<span class="pill gold">${esc(c.name)}</span>`).join(' ')}</div>`
      : `<div class="art-combos muted">Nenhuma combinação registrada com este artefato ainda.</div>`;
    const trTxt = m.transformed && m.txVisual
      ? `<div class="art-transform"><b>✦ Transformado:</b> ${esc(m.txVisual.name)} — ${esc(m.txVisual.desc || '')}</div>` : '';
    return `<div class="art-card ${m.transformed ? 'transformed' : ''}" data-art-card="${m.key}" style="--fam:${fam.col};--rar:${rar.col}">
      <div class="art-frame ${rar.cls} ${m.transformed ? 'tx' : ''}" style="border-color:${rar.col}66">
        <canvas class="art-cv art-cv-lg" width="128" height="128" data-art="${m.key}" ${m.transformed ? 'data-art-tx="1"' : ''}></canvas>
        <span class="art-rar-dot" style="background:${rar.col};box-shadow:0 0 8px ${rar.col}"></span>
      </div>
      <div class="art-info">
        <div class="art-name ${rar.cls}">${esc(m.name)}</div>
        <div class="art-badges">
          <span class="badge art-fam" style="color:${fam.col};border-color:${fam.col}55">${esc(fam.name)}</span>
          <span class="badge ${rar.cls}">${rar.label}</span>
        </div>
        <div class="art-lore">${esc(m.lore)}</div>
        ${fx}
        ${trTxt}
        ${reaction ? `<div class="art-react">${esc(reaction)}</div>` : ''}
        ${kind === 'relic' ? comboTxt : ''}
        <div class="art-state">${m.transformed ? '✦ Transformação ativa' : 'Registrado no codex'}</div>
      </div>
    </div>`;
  }

  /* Paint all [data-art] canvases currently in DOM; returns count. */
  function paint(root, t) {
    const doc = root || document;
    const list = doc.querySelectorAll ? doc.querySelectorAll('canvas[data-art]') : [];
    let n = 0;
    list.forEach(cv => {
      const key = cv.getAttribute('data-art');
      const parts = key.split(':');
      const kind = parts[0], id = parseInt(parts[1], 10);
      const a = ART_CATALOG[key];
      if (!a) return;
      const g = cv.getContext('2d');
      if (!g) return;
      g.clearRect(0, 0, cv.width, cv.height);
      const locked = cv.getAttribute('data-art-locked') === '1';
      const txAttr = cv.getAttribute('data-art-tx') === '1';
      const tx = txAttr ? (transformedId(key) || { aura: '#ff6bd6', name: 'Transformado' }) : null;
      g.fillStyle = locked ? '#0c0716' : '#0d0818';
      g.fillRect(0, 0, cv.width, cv.height);
      /* rarity glow */
      if (!locked) {
        const col = tx ? tx.aura : a.colors.famCol;
        const grd = g.createRadialGradient(cv.width / 2, cv.height / 2, 2, cv.width / 2, cv.height / 2, cv.width * 0.55);
        grd.addColorStop(0, col + (tx ? '55' : '33'));
        grd.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = grd;
        g.fillRect(0, 0, cv.width, cv.height);
      }
      const size = Math.floor(Math.min(cv.width, cv.height) * 0.82);
      draw(g, kind, id, cv.width / 2, cv.height / 2, size, t || 0, { locked, transform: tx, glow: false });
      if (locked) {
        g.fillStyle = 'rgba(180,150,220,0.55)';
        g.font = 'bold ' + Math.floor(cv.width * 0.26) + 'px monospace';
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText('?', cv.width / 2, cv.height / 2 + 2);
      }
      n++;
    });
    return n;
  }

  function invalidate() { cache.clear(); }

  return { W, H, CATALOG: ART_CATALOG, FAMILIES: ART_FAMILIES, MOTIFS: ART_MOTIFS, draw, drawWorld, meta, cardHTML, paint, isDiscovered, isTransformed, transformedId, transformedVisual: transformedId, discoveredCount, invalidate, familyOf };
})();

/* ---------- idle animation loop for artifact portraits in menus ---------- */
const ArtLoop = (() => {
  let raf = 0;
  function stop() { if (raf) { try { cancelAnimationFrame(raf); } catch (_) {} raf = 0; } }
  function play() {
    stop();
    const t0 = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
    const step = () => {
      const cvs = document.querySelectorAll('canvas[data-art]');
      if (!cvs.length || !document.body.contains(cvs[0])) { raf = 0; return; }
      const t = ((typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000) - t0;
      try { AART.paint(document, t); } catch (_) {}
      raf = requestAnimationFrame(step);
    };
    step();
  }
  return { play, stop };
})();

/* ---------- CSS for artifact cards ---------- */
(function injectArtCss() {
  if (typeof document === 'undefined' || document.getElementById('abyss-art-css')) return;
  const st = document.createElement('style');
  st.id = 'abyss-art-css';
  st.textContent = `
  .art-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:8px}
  .art-card{display:flex;flex-direction:column;gap:6px;background:linear-gradient(165deg,rgba(26,16,42,.96),rgba(11,7,20,.96));border:1px solid color-mix(in srgb,var(--fam,#8b5cf6) 34%,#2a1f3d);border-radius:9px;padding:8px;position:relative;overflow:hidden}
  .art-card::before{content:'';position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 0%,color-mix(in srgb,var(--fam,#8b5cf6) 16%,transparent),transparent 62%)}
  .art-card.locked{filter:saturate(.55);border-color:#2a1f3d}
  .art-card.transformed{box-shadow:0 0 0 1px var(--rar,#ffd24a),0 0 18px color-mix(in srgb,var(--rar,#ffd24a) 30%,transparent)}
  .art-frame{width:100%;aspect-ratio:1;max-width:132px;margin:0 auto;border:1px solid #3a2a55;border-radius:8px;background:radial-gradient(circle at 50% 45%,#1a1028,#07040d 78%);display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden}
  .art-frame.tx{border-width:2px}
  .art-cv{image-rendering:pixelated;image-rendering:crisp-edges;display:block;animation:artFloat 2.8s ease-in-out infinite}
  .art-cv-lg{width:112px;height:112px}
  .art-cv-sm{width:44px;height:44px}
  .art-cv-md{width:64px;height:64px}
  @keyframes artFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
  .art-rar-dot{position:absolute;top:5px;right:5px;width:6px;height:6px;border-radius:50%}
  .art-info{display:flex;flex-direction:column;gap:4px}
  .art-name{font-weight:700;font-size:12.5px;letter-spacing:.3px}
  .art-badges{display:flex;gap:4px;flex-wrap:wrap}
  .art-fam{background:rgba(10,6,18,.5)}
  .art-lore{font-size:11px;line-height:1.38;color:#cfc6e0;font-style:italic}
  .art-effect{font-size:11px;line-height:1.35;color:#b9f0d0}
  .art-react{font-size:10.5px;line-height:1.3;color:#ffe2a0;background:rgba(40,26,10,.5);border-left:2px solid #f1c40f;padding:3px 5px;border-radius:3px}
  .art-combos{font-size:10.5px;line-height:1.5;color:#d9c9f0}
  .art-transform{font-size:10.5px;line-height:1.35;color:#ff9be6}
  .art-state{font-size:9.5px;text-transform:uppercase;letter-spacing:.8px;color:#8b82a0}
  .art-fam-tabs{display:flex;gap:5px;flex-wrap:wrap;margin:6px 0 8px}
  .art-fam-tab{font-size:10.5px;padding:4px 8px;border-radius:12px;border:1px solid #3a2a55;background:#150d24;color:#cfc6e0;cursor:pointer}
  .art-fam-tab.active{background:color-mix(in srgb,var(--fam,#8b5cf6) 26%,#150d24);border-color:var(--fam,#8b5cf6);color:#fff}
  .art-mini{display:flex;gap:7px;align-items:center;padding:5px;border:1px solid #2f2246;border-radius:7px;background:rgba(15,9,26,.8)}
  .art-mini canvas{width:42px;height:42px;flex:0 0 42px}
  .art-head-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
  @media(max-width:700px){.art-grid{grid-template-columns:repeat(auto-fill,minmax(142px,1fr));gap:6px}.art-cv-lg{width:96px;height:96px}.art-frame{max-width:112px}}
  `;
  document.head.appendChild(st);
})();

/* ---------- discovery + acquisition hooks ---------- */
(function installArtifactsHooks() {
  /* Relic discovery + family burst */
  const prevRelic = giveRelic;
  giveRelic = function (id) {
    const had = P && P.relics ? P.relics.includes(id) : false;
    prevRelic(id);
    if (P && P.relics && P.relics.includes(id) && !had) {
      const a = ART_CATALOG['relic:' + id];
      try {
        if (!S.discoveries) S.discoveries = {};
        if (!S.discoveries['relic_' + id]) { S.discoveries['relic_' + id] = 1; saveState(); }
      } catch (_) {}
      try {
        if (a) {
          FX.add('artAcquire', P.x, P.y, { col: a.colors.famCol, r: 38, life: 0.65 });
          spawnParticles(P.x, P.y, 14, a.colors.primary, 26, 78, 0.25, 0.6, 2);
          addFloat(P.x, P.y - 16, ART_FAMILIES[a.family].name.toUpperCase(), a.colors.famCol, -24, 0.9);
        }
      } catch (_) {}
    }
  };

  /* Item acquisition burst (with family identity) */
  const prevItem = (typeof giveItem === 'function') ? giveItem : null;
  if (prevItem) {
    giveItem = function (id) {
      const had = (id >= 0 && P && P.inv) ? P.inv.includes(id) : false;
      prevItem(id);
      if (id >= 0 && P && !had) {
        const a = ART_CATALOG['item:' + id];
        try {
          if (a) {
            FX.add('artAcquire', P.x, P.y, { col: a.colors.famCol, r: 34, life: 0.6 });
            spawnParticles(P.x, P.y, 12, a.colors.primary, 24, 72, 0.22, 0.55, 2);
            addFloat(P.x, P.y - 16, ART_FAMILIES[a.family].name.toUpperCase(), a.colors.famCol, -24, 0.85);
          }
        } catch (_) {}
      }
    };
  }
})();

/* FX case for artifact acquisition (extend FX list rendering by wrapping draw) */
(function installArtFx() {
  if (typeof FX === 'undefined' || !FX || typeof FX.draw !== 'function') return;
  const prevFXDraw = FX.draw;
  FX.draw = function (g, ox, oy) {
    prevFXDraw(g, ox, oy);
    try {
      for (const f of FX.list) {
        if (f.type !== 'artAcquire') continue;
        const p = Math.max(0, Math.min(1, f.t / f.life));
        const sx = Math.round(f.x + ox), sy = Math.round(f.y + oy), ease = 1 - (1 - p) * (1 - p);
        const col = f.col || '#ffe066';
        g.save();
        g.globalAlpha = (1 - p) * 0.9; g.strokeStyle = col; g.lineWidth = 2;
        /* diamond frame instead of generic circle */
        const rr = 8 + ease * f.r;
        g.beginPath(); g.moveTo(sx, sy - rr); g.lineTo(sx + rr * 0.72, sy); g.lineTo(sx, sy + rr); g.lineTo(sx - rr * 0.72, sy); g.closePath(); g.stroke();
        g.fillStyle = '#fff'; g.globalAlpha = (1 - p) * 0.85;
        for (let k = 0; k < 6; k++) { const a = k * 1.047 + p * 2.4; g.fillRect(sx + Math.cos(a) * rr * 0.8, sy + Math.sin(a) * rr * 0.8, 2, 2); }
        g.restore();
      }
    } catch (_) {}
  };
})();

window.AART = AART;
window.ART_FAMILIES = ART_FAMILIES;
window.ART_CATALOG = ART_CATALOG;
window.ArtLoop = ArtLoop;
