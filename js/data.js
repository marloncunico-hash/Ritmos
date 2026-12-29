/* Instrumentos e ritmos. Para criar um instrumento fixo ou um ritmo novo, edite só este arquivo. */
window.RR = {};

/* Cada toque: k = letra usada nos padrões abaixo; code = sigla no círculo;
   tone = preenchimento (0 cheio, 1 claro, 2 contorno); choke = abafa o que ainda soa no mesmo instrumento;
   midi = nota General MIDI (canal 10). */
RR.LIB = {
  zabumba: { name: 'Zabumba', color: 0, strokes: [
    { k: 'A', code: 'A', name: 'Aberta', sound: 'zab_aberta', tone: 0, midi: 87 },
    { k: 'F', code: 'F', name: 'Fechada', sound: 'zab_fechada', tone: 1, choke: 1, midi: 86 },
    { k: 'B', code: 'B', name: 'Bacalhau', sound: 'zab_bacalhau', tone: 2, midi: 37 } ] },
  triangulo: { name: 'Triângulo', color: 1, strokes: [
    { k: 'o', code: 'A', name: 'Aberto', sound: 'tri_aberto', tone: 0, midi: 81 },
    { k: 'x', code: 'F', name: 'Fechado', sound: 'tri_fechado', tone: 2, choke: 1, midi: 80 } ] },
  pandeiro: { name: 'Pandeiro', color: 2, strokes: [
    { k: 'P', code: 'P', name: 'Polegar', sound: 'pan_polegar', tone: 0, midi: 64 },
    { k: 'G', code: 'GA', name: 'Grave abafado', sound: 'pan_grave_abafado', tone: 1, choke: 1, midi: 62 },
    { k: 'g', code: 'GP', name: 'Grave ponta', sound: 'pan_grave_ponta', tone: 0, midi: 63 },
    { k: 'T', code: 'T', name: 'Tapa', sound: 'pan_tapa', tone: 1, choke: 1, midi: 39 },
    { k: 'M', code: 'PM', name: 'Polegar médio', sound: 'pan_polegar_medio', tone: 1, midi: 61 },
    { k: 'a', code: 'PA', name: 'Ponta agudo', sound: 'pan_ponta_agudo', tone: 2, midi: 60 },
    { k: 'p', code: 'pt', name: 'Ponta', sound: 'pan_ponta', tone: 2, midi: 54 } ] },
  surdo: { name: 'Surdo', color: 3, strokes: [
    { k: 'A', code: 'A', name: 'Aberto', sound: 'surdo_aberto', tone: 0, midi: 87 },
    { k: 'F', code: 'F', name: 'Abafado', sound: 'surdo_abafado', tone: 1, choke: 1, midi: 86 } ] },
  tamborim: { name: 'Tamborim', color: 4, strokes: [
    { k: 'x', code: 'F', name: 'Forte', sound: 'tamb_forte', tone: 0, midi: 76 },
    { k: 'v', code: 'f', name: 'Fraco', sound: 'tamb_fraco', tone: 2, midi: 77 } ] },
  agogo: { name: 'Agogô', color: 5, strokes: [
    { k: 'g', code: 'G', name: 'Grave', sound: 'ago_grave', tone: 0, midi: 68 },
    { k: 'a', code: 'A', name: 'Agudo', sound: 'ago_agudo', tone: 2, midi: 67 } ] },
  ganza: { name: 'Ganzá', color: 6, strokes: [
    { k: 'X', code: 'F', name: 'Forte', sound: 'gan_forte', tone: 0, midi: 82 },
    { k: 'x', code: 'f', name: 'Fraco', sound: 'gan_fraco', tone: 2, midi: 70 } ] },
  tanta: { name: 'Tantã', color: 7, strokes: [
    { k: 'C', code: 'C', name: 'Centro médio', sound: 'tan_centro', tone: 0, midi: 64 },
    { k: 'P', code: 'P', name: 'Palma abafada', sound: 'tan_palma', tone: 1, choke: 1, midi: 62 },
    { k: 'B', code: 'B', name: 'Borda', sound: 'tan_borda', tone: 1, midi: 63 },
    { k: 'K', code: 'Co', name: 'Corpo', sound: 'tan_corpo', tone: 2, midi: 77 } ] },
  bumbo: { name: 'Bumbo eletrônico', color: 8, strokes: [
    { k: 'K', code: 'B', name: 'Bumbo', sound: 'ele_bumbo', tone: 0, midi: 36 } ] },
  caixa: { name: 'Caixa eletrônica', color: 9, strokes: [
    { k: 'C', code: 'C', name: 'Caixa', sound: 'ele_caixa', tone: 0, midi: 38 } ] },
  chimbal: { name: 'Chimbal', color: 10, strokes: [
    { k: 'o', code: 'A', name: 'Aberto', sound: 'chi_aberto', tone: 0, midi: 46 },
    { k: 'x', code: 'F', name: 'Fechado', sound: 'chi_fechado', tone: 2, choke: 1, midi: 42 } ] }
};

/* Padrões em semicolcheias: 8 (repete) ou 16. "." = silêncio.
   Volta normal: 4 pulsos x 4 semicolcheias = 16 (sub: 4). Xote: 4 tempos x 2 = 8, um compasso só (sub: 2);
   ali cada tempo é uma colcheia, então 152 BPM equivale a 76 na semínima do 2/4.
   swing: 0 = reto, 100 = tercinado.
   Zabumba e triângulo de baião, forró, xote e xaxado seguem células descritas em Brisolla (ECA-USP, 2023)
   e Música Popular em Revista v. 7 (Unicamp, 2020). Xote: partitura da figura 7 da tese da Univ. of Louisville
   (etd 4431, p. 25): preso, bacalhau, preso (antecipação), solto, solto = "tum, tá, tum, tum".
   Forró roots: baião com mais bacalhau e grave extra, a partir da variação B do projeto BatuqueBR.
   Arrasta-pé: zabumba e triângulo da partitura de I. Dias e S. Dupan, "O que é o forró?" (2017), p. 13. No 7º passo o
   original soma grave aberto e bacalhau; fica o grave, porque cada divisão guarda um toque.
   Piseiro: bumbo, caixa e chimbal da célula que o BatuqueBR mediu de um loop de pisadinha (J. Brum, 82 BPM).
   Sambas: tantã, tamborim, agogô, ganzá, surdo (simplificado) e o pandeiro do samba tradicional vêm das partituras de
   L. A. Guimarães (UNIRIO), ex. 21 e 24 e grade "Roda de Samba", p. 48-62. Pandeiro do partido alto e do pagode:
   Carl Dixon, "Pandeiro Patterns for Samba" (2015), padrões 19 e 4.
   Pandeiro no forró e zabumba/triângulo no samba são adaptações deste app. */
RR.RHYTHMS = [
  { id: 'xote', name: 'Xote', bpm: 152, sub: 2, swing: 100, kit: ['zabumba', 'triangulo', 'pandeiro'], p: {
    zabumba: 'F.BFA.A.', triangulo: 'xxoxxxox', pandeiro: 'GpTpPpPp', agogo: '..g...a.', ganza: 'XxxxXxxx' } },
  { id: 'forro', name: 'Forró', bpm: 102, swing: 30, kit: ['zabumba', 'triangulo', 'pandeiro'], p: {
    zabumba: 'A..FB.BA', triangulo: 'xxoxxxox', pandeiro: 'PpaGTpaP', agogo: 'g..ga.a.', ganza: 'XxxxXxxx' } },
  { id: 'baiao', name: 'Baião', bpm: 100, swing: 0, kit: ['zabumba', 'triangulo', 'pandeiro'], p: {
    zabumba: 'F..A..B.', triangulo: 'xxoxxxox', pandeiro: 'GpaPppTp', agogo: 'g..a..a.g.aa..a.', ganza: 'XxxXxxXx' } },
  { id: 'roots', name: 'Forró roots', bpm: 108, swing: 20, kit: ['zabumba', 'triangulo', 'pandeiro'], p: {
    zabumba: 'F.BAB.BAF.BA.BBB', triangulo: 'xxoxxxox', pandeiro: 'GpaPppTPGpaPpTpp', agogo: 'g..aa.aag.aa.aa.', ganza: 'XxxXxxXx' } },
  { id: 'xaxado', name: 'Xaxado', bpm: 104, swing: 0, kit: ['zabumba', 'triangulo', 'pandeiro'], p: {
    zabumba: 'FB.FB.A.', triangulo: 'xxoxxxox', pandeiro: 'GppGppPT', agogo: 'g..g..a.', ganza: 'XxxXxxXx' } },
  { id: 'arrasta', name: 'Arrasta-pé', bpm: 140, swing: 0, kit: ['zabumba', 'triangulo', 'pandeiro'], p: {
    zabumba: 'F.B.A.A.', triangulo: 'x.oox.oo', pandeiro: 'GpTpPpPp', agogo: 'g.a.g.aa', ganza: 'xxXxxxXx' } },
  { id: 'piseiro', name: 'Piseiro', bpm: 82, swing: 0, kit: ['bumbo', 'caixa', 'chimbal'], p: {
    bumbo: 'K...K.K.', caixa: 'CC.C..C.C..C..C.', chimbal: '.xo..xo.', zabumba: 'AB.BA.B.A..BA.B.', triangulo: '.xo..xo.',
    pandeiro: 'PTpTPpTpPppTPpTp', ganza: 'xxXxxxXx' } },
  { id: 'partido', name: 'Samba partido alto', bpm: 92, swing: 25, kit: ['pandeiro', 'surdo', 'tamborim'], p: {
    pandeiro: '.TppP.P.P.TppP.P', surdo: 'F...A...', tamborim: 'vxvxvxxvxvxvxvxx', agogo: 'gg.aa.g.g.a.a..g',
    ganza: 'XxxXXxxX', tanta: 'PKKPCKKP', zabumba: '.B..A.A.A.B..A.A', triangulo: 'xx.oo.x.x.o.o..x' } },
  { id: 'samba', name: 'Samba tradicional', bpm: 90, swing: 25, kit: ['pandeiro', 'surdo', 'tamborim', 'ganza'], p: {
    pandeiro: 'GppTPppg', surdo: 'F...A...', tamborim: 'vxvxvxxvxvxvxvxx', agogo: 'gg.aa.g.g.a.a..g',
    ganza: 'XxxXXxxX', tanta: 'PKKPCKKP', zabumba: 'F...A...', triangulo: 'xx.oo.x.x.o.o..x' } },
  { id: 'pagode', name: 'Pagode', bpm: 86, swing: 25, kit: ['pandeiro', 'tanta', 'tamborim', 'ganza'], p: {
    pandeiro: 'GppTPpPpGppTPPpP', surdo: 'F...A...', tamborim: 'vxvxvxxvxvxvxvxx', agogo: 'gg.aa.g.g.a.a..g',
    ganza: 'XxxXXxxX', tanta: 'PKKPCKKP', zabumba: 'FBBFABBF', triangulo: 'xx.oo.x.x.o.o..x' } }
];

/* Claves do Rhythm Circle original: x = ataque (usa o toque selecionado, ou o primeiro do instrumento). */
RR.CLAVES = [
  ['Tresillo', 'x..x..x.'], ['Son', 'x..x..x...x.x...'], ['Shiko', 'x...x.x...x.x...'],
  ['Soukous', 'x..x..x...xx....'], ['Rumba', 'x..x...x..x.x...'], ['Bossa Nova', 'x..x..x...x..x..'],
  ['Gahu', 'x..x..x...x...x.'], ['Fume-fume', 'x.x.x..x.x..'], ['Bembé', 'x.x.xx.x.x.x'],
  ['Steve Reich', 'xxx.xx.x.xx.']
];

RR.EN = {
  'Bumbo eletrônico': 'Electronic kick', 'Caixa eletrônica': 'Electronic snare', 'Chimbal': 'Hi-hat', 'Bumbo': 'Kick', 'Caixa': 'Snare',
  'Roda': 'Circle', 'Sons': 'Sounds', 'Referências': 'References', 'Páginas': 'Pages', 'Sobre': 'About', 'Quem fez o app': 'Who made this app', 'Como se toca': 'How to play',
  'O som de cada instrumento': 'The sound of each instrument', 'De onde vêm os ritmos': 'Where the rhythms come from',
  'Toque em um som para ouvir. A sigla é a mesma que aparece nos círculos.': 'Tap a sound to hear it. The letters match the ones in the circles.',
  'Tocar': 'Play', 'Parar': 'Stop', 'Metrônomo': 'Metronome', 'som ligado': 'sound on', 'som desligado': 'sound off',
  'Volume do metrônomo': 'Metronome volume', 'Andamento': 'Tempo', 'Marcar': 'Tap', 'Balanço': 'Swing', 'Pulsos por volta': 'Beats per turn',
  'voltas/min': 'turns/min', 'Mesmo círculo': 'One circle', 'Círculos separados': 'Separate circles', 'Polígonos': 'Polygons',
  'Ritmos': 'Rhythms', 'Instrumentos': 'Instruments', 'Adicionar instrumento': 'Add instrument', 'Limpar tudo': 'Reset rhythms',
  'Desfazer': 'Undo', 'Refazer': 'Redo', 'Divisões': 'Subdivisions', 'Rotação': 'Rotation', 'Volume': 'Volume', 'Mudo': 'Mute', 'Solo': 'Solo',
  'Aplicar ritmo': 'Apply rhythm', 'Escolher…': 'Choose…', 'Editar sons': 'Edit sounds', 'Limpar': 'Clear', 'Remover': 'Remove',
  'Dobrar divisões': 'Double subdivisions', 'Reduzir divisões à metade': 'Halve subdivisions', 'Exportar': 'Export', 'Abrir projeto': 'Open project', 'Salvar projeto': 'Save project',
  'Copiar link': 'Copy link', 'Link copiado': 'Link copied', 'Formação típica': 'Typical line-up', 'Arquivo': 'File',
  'Toque num ponto para trocar o som. Segure para escolher direto.': 'Tap a dot to change its sound. Hold to pick one directly.',
  'Alternar toques': 'Cycle strokes', 'Silêncio': 'Silence', 'Criar instrumento': 'Create instrument', 'Editar instrumento': 'Edit instrument',
  'Nome': 'Name', 'Cor': 'Colour', 'Toques': 'Strokes', 'Adicionar toque': 'Add stroke', 'Som': 'Sound', 'Usar áudio meu': 'Use my audio', 'Ouvir': 'Listen',
  'Cancelar': 'Cancel', 'Salvar': 'Save', 'Meus áudios': 'My audio', 'Novo instrumento': 'New instrument', 'Fechar': 'Close',
  'Não consegui ler esse áudio.': 'Could not read that audio file.', 'Esse arquivo não é um projeto do Roda de Ritmo.': 'That file is not a Roda de Ritmo project.',
  'Áudio muito grande: use até 2 MB.': 'Audio too large: 2 MB maximum.',
  'Não consegui salvar o arquivo.': 'Could not save the file.', 'Não consegui copiar o link.': 'Could not copy the link.', 'Arquivo pronto': 'File ready',
  'Aberta': 'Open', 'Fechada': 'Closed', 'Bacalhau': 'Bacalhau (stick)', 'Aberto': 'Open', 'Fechado': 'Closed', 'Polegar': 'Thumb', 'Grave abafado': 'Muted bass',
  'Grave ponta': 'Fingertip bass', 'Tapa': 'Slap', 'Polegar médio': 'Mid thumb', 'Ponta agudo': 'High fingertip', 'Ponta': 'Fingertip',
  'Centro médio': 'Mid centre', 'Palma abafada': 'Muted palm', 'Borda': 'Edge', 'Corpo': 'Shell',
  'Abafado': 'Muted', 'Forte': 'Strong', 'Fraco': 'Soft', 'Grave': 'Low', 'Agudo': 'High', 'Triângulo': 'Triangle', 'Ganzá': 'Shaker',
  'Diminuir': 'Decrease', 'Aumentar': 'Increase', 'Nenhum instrumento na roda. Adicione um para começar.': 'No instruments yet. Add one to start.', 'Claves': 'Claves', 'divisão': 'step'
};
