/* Conteúdo das páginas "Sons" e "Referências". Textos em [português, inglês].
   Em cada toque: k do instrumento -> [x, y do marcador no desenho, texto pt, texto en]. */
(function () {
  // peças reaproveitadas nos desenhos: baqueta com ponta macia, vareta e mão simples
  const mallet = (x1, y1, x2, y2, r) => `<path class="w" d="M${x1} ${y1}L${x2} ${y2}"/><circle class="felt" cx="${x2}" cy="${y2}" r="${r}"/>`;
  const stick = (x1, y1, x2, y2) => `<path class="ink th" d="M${x1} ${y1}L${x2} ${y2}"/>`;
  const drum = (cx, ty, rx, ry, h) => `<path class="bd" d="M${cx - rx} ${ty}v${h}a${rx} ${ry} 0 0 0 ${2 * rx} 0v-${h}z"/><ellipse class="sk" cx="${cx}" cy="${ty}" rx="${rx}" ry="${ry}"/>`;
  const jingles = [18, 90, 162, 234, 306].map(a => `<g transform="rotate(${a} 160 118)"><rect class="mt" x="149" y="9" width="22" height="7" rx="3"/><rect class="mt" x="149" y="19" width="22" height="7" rx="3"/></g>`).join('');

  RR.SONS = {
    zabumba: { about: ['Tambor de duas peles, tocado com a maceta em cima e uma vareta fina embaixo.', 'Two-headed drum: a padded mallet on top and a thin stick underneath.'],
      svg: drum(160, 78, 108, 34, 76) + '<path class="ink" d="M54 92l26 74 26-60 27 72 27-66 27 66 27-72 26 60 26-74"/>' + mallet(292, 14, 206, 70, 13) + stick(34, 226, 112, 190),
      s: { A: [160, 80, 'A maceta bate na pele de cima e sai logo. Grave longo, que ressoa.', 'The mallet strikes the top head and lifts off. Long, ringing bass.'],
        F: [104, 80, 'A maceta bate e fica encostada na pele. Grave curto e preso.', 'The mallet strikes and stays on the head. Short, muted bass.'],
        B: [124, 184, 'A vareta fina (bacalhau) bate na pele de baixo. Estalo agudo e seco.', 'The thin stick (bacalhau) strikes the bottom head. Sharp, dry crack.'] } },
    triangulo: { about: ['Barra de metal dobrada, tocada com um bastão de ferro. A mão que segura abre e fecha.', 'Bent metal bar struck with an iron beater. The holding hand opens and closes.'],
      svg: '<path class="bar o" d="M190 196H72L160 44l84 146"/><path class="bar" d="M190 196H72L160 44l84 146"/><rect class="hd" x="132" y="22" width="56" height="42" rx="17"/><path class="ink" d="M146 38v24M160 38v26M174 38v24"/>' + stick(262, 122, 150, 184),
      s: { o: [142, 196, 'O bastão bate por dentro, na base, com a mão aberta. Som longo e brilhante.', 'The beater strikes inside the base with the hand open. Long, bright ring.'],
        x: [204, 48, 'A mesma batida, com a mão fechada no canto de cima. Som curto e abafado.', 'Same strike with the hand closed around the top corner. Short, damped sound.'] } },
    pandeiro: { about: ['Aro com pele e platinelas. Uma mão segura e prende a pele; a outra toca.', 'Frame drum with jingles. One hand holds and mutes the head; the other plays.'],
      svg: '<circle class="bd" cx="160" cy="118" r="106"/>' + jingles + '<circle class="sk" cx="160" cy="118" r="86"/>',
      s: { P: [106, 160, 'Lado do polegar na pele solta, perto da borda. Grave cheio e longo.', 'Side of the thumb on the loose head, near the edge. Full, long bass.'],
        G: [148, 182, 'Polegar com a pele presa pelo dedo da mão que segura. Grave curto.', 'Thumb while a finger of the holding hand mutes the head. Short bass.'],
        g: [160, 62, 'Pontas dos dedos um pouco afastadas da borda, pele solta. Grave parecido com o do polegar.', 'Fingertips slightly in from the edge, head loose. Bass close to the thumb tone.'],
        T: [172, 122, 'Mão aberta, espalmada no centro. Estalo forte e seco.', 'Open hand, flat on the centre. Loud, dry slap.'],
        M: [118, 114, 'Polegar entre a borda e o centro. Som médio, com menos grave.', 'Thumb between edge and centre. Mid tone, less bass.'],
        a: [210, 82, 'Polpa dos dedos, em estalo leve. Agudo, mais suave que o tapa.', 'Pads of the fingers, light snap. High, softer than the slap.'],
        p: [226, 150, 'Dedos perto da borda. Agudo, quase só platinelas; preenche a levada.', 'Fingers near the edge. High, almost only jingles; fills the groove.'] } },
    surdo: { about: ['Tambor grande e grave. Marca o tempo do samba.', 'Large bass drum. It keeps the samba pulse.'],
      svg: drum(150, 62, 92, 28, 128) + '<path class="ink" d="M84 90v106M118 97v110M152 100v111M186 97v110M218 90v106"/>' + mallet(296, 10, 196, 54, 14),
      s: { A: [160, 63, 'A baqueta bate e se afasta logo. Grave longo, solto.', 'The mallet strikes and lifts right away. Long, open bass.'],
        F: [98, 62, 'A outra mão fica pousada na pele. Grave curto e preso.', 'The other hand rests on the head. Short, muted bass.'] } },
    tamborim: { about: ['Tambor pequeno, sem platinelas, tocado com baqueta. Desenha o fraseado do samba.', 'Small frame drum without jingles, played with a stick. It carries the samba phrase.'],
      svg: '<circle class="bd" cx="150" cy="122" r="86"/><circle class="sk" cx="150" cy="122" r="74"/>' + stick(300, 26, 172, 108) + '<path class="ink dash" d="M64 214q20-34 48-46"/>',
      s: { x: [158, 118, 'A baqueta bate na pele solta. Som seco e forte.', 'The stick strikes the open head. Dry, strong hit.'],
        v: [112, 166, 'O dedo da mão que segura toca a pele por baixo. Som fraco, de preenchimento.', 'A finger of the holding hand taps the head from below. Soft filler note.'] } },
    agogo: { about: ['Dois sinos de metal presos por uma haste, tocados com baqueta.', 'Two metal bells joined by a rod, played with a stick.'],
      svg: '<path class="ink th" d="M96 58C20 40 20 200 90 172"/><path class="bd" d="M88 44l118-22q14 32 0 66L88 70z"/><ellipse class="sk" cx="206" cy="55" rx="11" ry="33"/><path class="bd" d="M82 156l150-34q20 46 0 98L82 188z"/><ellipse class="sk" cx="232" cy="171" rx="16" ry="49"/>' + stick(312, 78, 220, 110),
      s: { g: [164, 172, 'Batida no sino maior. Som grave.', 'Strike on the larger bell. Low tone.'], a: [146, 56, 'Batida no sino menor. Som agudo.', 'Strike on the smaller bell. High tone.'] } },
    ganza: { about: ['Tubo com contas ou sementes. Ninguém bate nele: o som vem do vaivém da mão.', 'Tube filled with beads or seeds. Nobody strikes it: the back-and-forth motion makes the sound.'],
      svg: '<rect class="bd" x="66" y="76" width="188" height="78" rx="20"/><path class="ink" d="M92 76v78M228 76v78"/>' + [[116, 134], [132, 142], [148, 130], [164, 141], [182, 133], [200, 142], [212, 128], [140, 116], [176, 118]].map(p => `<circle class="dotk" cx="${p[0]}" cy="${p[1]}" r="4"/>`).join('') + '<path class="ink th" d="M104 48h112m-18-13 18 13-18 13M216 186H104m13-9-13 9 13 9"/>',
      s: { X: [250, 48, 'Movimento com mais impulso. Chiado acentuado, que marca a levada.', 'Stronger push. Accented rattle that marks the groove.'], x: [72, 186, 'Movimento leve, de volta. Chiado fraco, de preenchimento.', 'Light return motion. Soft filler rattle.'] } },
    tanta: { about: ['Tambor comprido, tocado com as mãos: uma na pele, outra no corpo. Faz o papel do surdo na roda.', 'Long hand drum: one hand on the head, the other on the shell. It takes the surdo role in the circle.'],
      svg: '<path class="bd" d="M232 34H64q-26 82 0 164h168z"/><path class="ink" d="M88 34q-24 82 0 164M196 34q-24 82 0 164"/><ellipse class="sk" cx="232" cy="116" rx="54" ry="82"/>',
      s: { C: [240, 124, 'Dedos ou polegar na pele solta. Som cheio, de grave a médio; marca o tempo 2.', 'Fingers or thumb on the loose head. Full low-mid tone; marks beat 2.'],
        P: [222, 82, 'Palma da mão no centro, sem deixar vibrar. Som espalmado e curto.', 'Palm on the centre, stopping the head. Short, slapped tone.'],
        B: [246, 184, 'Dedos na beira da pele. Som mais agudo e aberto.', 'Fingers at the rim of the head. Higher, open tone.'],
        K: [122, 116, 'A outra mão bate no corpo do tambor. Som seco, que completa o ritmo.', 'The other hand taps the shell. Dry sound that completes the rhythm.'] } },
    bumbo: { about: ['Bumbo de bateria eletrônica, a base do piseiro.', 'Drum-machine kick, the foundation of piseiro.'],
      svg: '<circle class="bd" cx="160" cy="112" r="96"/><circle class="sk" cx="160" cy="112" r="80"/><path class="ink th" d="M84 178 60 218M236 178l24 40"/><circle class="ink" cx="160" cy="112" r="34"/>',
      s: { K: [160, 112, 'Grave curto com ataque forte. Marca os quatro tempos.', 'Short bass with a hard attack. It marks all four beats.'] } },
    caixa: { about: ['Caixa eletrônica, aguda e seca, que faz o desenho do piseiro.', 'High, dry electronic snare that draws the piseiro pattern.'],
      svg: drum(150, 96, 100, 30, 62) + '<path class="ink" d="M62 116v58M106 128v60M150 132v60M194 128v60M238 116v58"/>' + stick(300, 18, 178, 90) + stick(16, 26, 116, 90),
      s: { C: [150, 98, 'Estalo agudo com chiado curto. Cai dentro e fora do tempo.', 'High crack with a short hiss. It lands on and off the beat.'] } },
    chimbal: { about: ['Dois pratos no mesmo suporte. No piseiro o som é eletrônico.', 'Two cymbals on one stand. In piseiro the sound is electronic.'],
      svg: '<path class="ink th" d="M160 18v196M160 170l-46 48M160 170l46 48"/><path class="bd" d="M52 86q108-46 216 0z"/><path class="bd" d="M52 122q108 46 216 0z"/>' + stick(306, 14, 226, 68),
      s: { o: [104, 104, 'Pratos separados. Chiado longo, até o próximo fechado.', 'Cymbals apart. Long hiss until the next closed hit.'], x: [204, 76, 'Pratos encostados. Chiado bem curto.', 'Cymbals together. Very short hiss.'] } }
  };

  const L = {
    lou: ['Pimentel, L. G. M. T. (2019). Brazilian rhythms on the drum set. University of Louisville', 'https://ir.library.louisville.edu/cgi/viewcontent.cgi?article=4431&context=etd'],
    usp: ['Brisolla, T. (2023). Cordel das Cordas Populares. ECA-USP', 'https://www.teses.usp.br/teses/disponiveis/27/27158/tde-20122023-154236/publico/ThiagoBrisollaCorrigida.pdf'],
    mpr: ['Música Popular em Revista, v. 7 (2020). Unicamp', 'https://econtents.sbu.unicamp.br/inpec/index.php/muspop/article/download/14304/9837'],
    dup: ['Dias, I. e Dupan, S. (2017). O que é o forró? Forró em Vinil', 'https://forrofederation.com/wp-content/uploads/2024/10/O-que-e-o-forro-Texto-de-Ivan-Dias-e-Sandrinho-Dupan-2017-Forro-em-vinil.pdf'],
    bat: ['BatuqueBR, projeto aberto de Heron Vitor', 'https://github.com/heronvitor/batuquebr'],
    uni: ['Guimarães, L. A. L. (2018). Proposta pedagógica ao ensino dos instrumentos de percussão da roda de samba. UNIRIO', 'https://www.unirio.br/cla/ivl/cursos/luizguimaraes.pdf'],
    dix: ['Dixon, C. (2015). Pandeiro Patterns for Samba', 'https://carldixondrums.com/wp-content/uploads/2020/03/Pandeiro-Patterns-for-Samba.pdf'],
    bru: ['Brum, J. Loop pisadinha com viradas, piseiro, 82 BPM (YouTube)', 'https://www.youtube.com/watch?v=FdNrrinpxGs'],
    rc: ['The Rhythm Circle', 'https://rhythm-circle.com/']
  };
  // [título, texto, fontes]
  RR.REFS = [
    { h: ['Ritmos', 'Rhythms'], items: [
      [['Xote', 'Xote'], ['Zabumba tirada da partitura da figura 7, página 25.', 'Zabumba taken from the score in figure 7, page 25.'], [L.lou]],
      [['Forró, baião e xaxado', 'Forró, baião and xaxado'], ['Zabumba e triângulo seguem as duas publicações, lidas pela compilação do BatuqueBR.', 'Zabumba and triangle follow the two publications, read through the BatuqueBR compilation.'], [L.usp, L.mpr, L.bat]],
      [['Forró roots', 'Forró roots'], ['Variação do baião com mais bacalhau e graves extras. O andamento é escolha deste app.', 'Baião variation with more bacalhau and extra bass notes. The tempo is this app’s choice.'], [L.bat]],
      [['Arrasta-pé', 'Arrasta-pé'], ['Zabumba e triângulo da partitura da página 13. No fim do compasso, grave aberto e bacalhau soam juntos no original; aqui fica só o grave. O andamento vem do BatuqueBR.', 'Zabumba and triangle from the score on page 13. At the end of the bar the original plays open bass and bacalhau together; here only the bass is kept. The tempo comes from BatuqueBR.'], [L.dup, L.bat]],
      [['Piseiro', 'Piseiro'], ['Bumbo, caixa e chimbal medidos pelo BatuqueBR em um loop de pisadinha.', 'Kick, snare and hi-hat measured by BatuqueBR from a pisadinha loop.'], [L.bat, L.bru]],
      [['Samba tradicional', 'Traditional samba'], ['Pandeiro, tamborim, agogô, ganzá e tantã da grade “Roda de Samba”, páginas 48 a 62. Surdo simplificado.', 'Pandeiro, tamborim, agogô, shaker and tantã from the “Roda de Samba” score, pages 48 to 62. Simplified surdo.'], [L.uni]],
      [['Samba partido alto', 'Samba partido alto'], ['Pandeiro do padrão 19. Os outros instrumentos vêm da grade “Roda de Samba”.', 'Pandeiro from pattern 19. The other instruments come from the “Roda de Samba” score.'], [L.dix, L.uni]],
      [['Pagode', 'Pagode'], ['Tantã do exemplo 24. Pandeiro do padrão 4, uma base de samba escolhida para este app.', 'Tantã from example 24. Pandeiro from pattern 4, a samba groove chosen for this app.'], [L.uni, L.dix]] ] },
    { h: ['Sons e técnica', 'Sounds and technique'], items: [
      [['Zabumba e triângulo', 'Zabumba and triangle'], ['Descrição da maceta, do bacalhau e da mão que abre e fecha.', 'Description of the mallet, the bacalhau stick and the opening and closing hand.'], [L.usp, L.lou]],
      [['Instrumentos do samba', 'Samba instruments'], ['Técnica do pandeiro, tamborim, surdo, agogô, ganzá e tantã.', 'Technique for pandeiro, tamborim, surdo, agogô, shaker and tantã.'], [L.uni]] ] },
    { h: ['Ideia original', 'Original idea'], items: [
      [['Ritmo em círculo e claves', 'Circular rhythm and claves'], ['O formato em anéis e a lista de claves vêm do Rhythm Circle.', 'The ring layout and the clave list come from The Rhythm Circle.'], [L.rc]] ] },
    { h: ['Feito para este app', 'Made for this app'], items: [
      [['Adaptações', 'Adaptations'], ['Não vêm de partitura: pandeiro no forró, no arrasta-pé e no piseiro, zabumba e triângulo no samba e no piseiro, agogô e ganzá no forró e no arrasta-pé, ganzá no piseiro. Confira com um percussionista antes de usar em aula.', 'Not from scores: pandeiro in forró, arrasta-pé and piseiro, zabumba and triangle in samba and piseiro, agogô and shaker in forró and arrasta-pé, shaker in piseiro. Check with a percussionist before teaching from them.'], []],
      [['Timbres e desenhos', 'Sounds and drawings'], ['Os sons são gerados por síntese, não são gravações. Os desenhos são esquemáticos. Polegar médio, borda do tantã e os três eletrônicos têm descrição própria.', 'Sounds are synthesised, not recorded. Drawings are schematic. Mid thumb, tantã edge and the three electronic sounds use this app’s own description.'], []] ] }
  ];

  /* Aba Sobre. Para mostrar a logo do projeto, salve o arquivo em img/ e escreva o caminho em logoProjeto,
     por exemplo 'img/forro-contemporaneo.png'. Vazio = não aparece. */
  RR.SOBRE = {
    foto: 'img/marlon-cunico.jpg', nome: 'Marlon Cunico', logoProjeto: '',
    instagram: 'marloncunico_forro',
    papel: ['Músico e professor de forró roots contemporâneo e samba de gafieira', 'Musician and teacher of contemporary forró roots and samba de gafieira'],
    bio: ['Oi, eu sou o Marlon! Fiz este app para você brincar com os ritmos brasileiros e entender o que cada instrumento está tocando.', 'Hi, I’m Marlon! I made this app so you can play with Brazilian rhythms and understand what each instrument is doing.'],
    projeto: ['Projeto Forró Contemporâneo', 'The Forró Contemporâneo project'],
    textos: [
      ['O app faz parte do Forró Contemporâneo, meu projeto para levar as danças e os ritmos brasileiros a mais gente. A ideia é conhecer melhor a música de cada ritmo e sentir como cada estilo de dança responde a ela.', 'The app is part of Forró Contemporâneo, my project to bring Brazilian dances and rhythms to more people. The idea is to get to know the music of each rhythm and feel how each dance style responds to it.'],
      ['A proposta é simples e complexa ao mesmo tempo: ter liberdade para usar qualquer passo de dança brasileira, em ritmo daqui ou de fora.', 'It is simple and complex at the same time: the freedom to use any Brazilian dance step, to rhythms from here or from abroad.'],
      ['Quer trocar uma ideia sobre dança e ritmo? Me chama no Instagram!', 'Want to chat about dance and rhythm? Find me on Instagram!'] ]
  };
})();
