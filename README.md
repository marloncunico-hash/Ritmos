# Roda de Ritmo

App web de percussão em círculos. HTML, CSS e JavaScript puros: sem build, sem dependências, sem internet.

## Rodar
- Computador: descompacte e abra `index.html` no navegador.
- Celular ou time: publique a pasta em qualquer hospedagem estática (Netlify, Vercel, GitHub Pages, S3, Nginx).
- Local: `python3 -m http.server` na pasta e acesse `http://localhost:8000`.

## Uso
| Ação | Como |
| --- | --- |
| Trocar o som de uma divisão | Toque no ponto: percorre silêncio e cada toque do instrumento |
| Escolher um som direto | Segure o ponto (ou botão direito), ou selecione o toque no painel e pinte |
| Tocar / parar, metrônomo, desfazer | `Espaço`, `M`, `Ctrl+Z` |
| Editar pelo teclado | `Tab` até o anel, setas, `Enter` alterna, `1`–`9` escolhe, `Delete` apaga |

Uma volta tem 4 pulsos: 2 compassos de 2/4 na maioria dos ritmos, 1 compasso de 4/4 no piseiro. No xote é 1 compasso contado em 4 (152 BPM = 76 na semínima). Cada instrumento aceita de 1 a 64 divisões na mesma volta.
"Copiar link" leva a levada inteira, mas não os áudios enviados; para esses, use "Salvar projeto".

## Código
- `js/data.js`: instrumentos, ritmos, claves e textos em inglês. **É o único arquivo a editar para criar ritmos.** Instrumento novo também precisa de uma entrada em `js/paginas.js`.
- `js/paginas.js`: textos, desenhos e fontes das páginas Sons e Referências
- `js/synth.js`: síntese dos timbres
- `js/engine.js`: relógio, agendamento, WAV e MIDI
- `js/app.js`: interface e estado
- `img/`: logo do app (`logo.svg`, `icone.svg`, `icone-512.png`, `logo-horizontal.png`) e foto do autor
- Logo do projeto na aba Sobre: salve em `img/` e escreva o caminho em `logoProjeto`, em `js/paginas.js`

## Origem das levadas
- Zabumba e triângulo de baião, forró, xote e xaxado seguem células descritas em T. Brisolla (ECA-USP, 2023) e Música Popular em Revista v. 7 (Unicamp, 2020), consultadas pela compilação do projeto BatuqueBR.
- Arrasta-pé: zabumba e triângulo de I. Dias e S. Dupan, "O que é o forró?" (2017), p. 13. No 7º passo o original soma grave aberto e bacalhau; aqui fica o grave.
- Piseiro: célula medida pelo BatuqueBR de um loop de pisadinha (J. Brum, 82 BPM).
- Samba tradicional, tantã, tamborim, agogô e ganzá: partituras de L. A. Guimarães (UNIRIO), p. 48-62, https://www.unirio.br/cla/ivl/cursos/luizguimaraes.pdf
- Pandeiro do partido alto (padrão 19) e do pagode (padrão 4): Carl Dixon, https://carldixondrums.com/wp-content/uploads/2020/03/Pandeiro-Patterns-for-Samba.pdf
- Pandeiro no forró e zabumba/triângulo no samba: adaptações deste app. Valide com um percussionista antes de usar em ensino.
- Xote: figura 7 (p. 25) da tese https://ir.library.louisville.edu/cgi/viewcontent.cgi?article=4431&context=etd
- Forró roots: variação B do baião do BatuqueBR (https://github.com/heronvitor/batuquebr).

Criado por Marlon Cunico, projeto Forró Contemporâneo.

Fontes Anybody e Hanken Grotesk sob SIL OFL (`fonts/LICENCAS.txt`). Inspirado em rhythm-circle.com.
