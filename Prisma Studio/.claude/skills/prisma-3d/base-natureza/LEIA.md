# Base "natureza realista" (Three.js + HyperFrames)

Origem: o vídeo "O maior veado do Brasil" (v2, 10/11/2026), aprovado pelo autor. Renderizado e conferido quadro a quadro neste Mac: 30 s, 1080×1920, 30 fps, `hyperframes check` sem erros. O som foi medido (−15,3 LUFS, pico −1,5 dB), não ouvido.

Use esta base quando o pedido tiver **animais, floresta, mato, natureza, documentário** ou pedir "mais realista". Para mundos low-poly, diorama ou herói tátil, siga o guia normal.

## O que tem aqui
| Arquivo | Faz | Reaproveitar |
|---|---|---|
| `assets/util.js` | aleatório com semente, `key` (trilha de quadros-chave com easing), `pulse`, `noise1` | como está |
| `assets/texturas.js` | texturas procedurais em canvas: casca, chão com folhas secas, folha, fronde, capim, pelagem, raio de luz, manchas de sol | como está; troque cores |
| `assets/floresta.js` | céu, chão, árvores com raízes em aleta e cipós, copa e sub-bosque em cards instanciados, palmeiras, samambaias, capim com vento, tronco caído, pedras, raios de luz, poeira, folhas caindo | ajuste a densidade e as áreas livres (caminho e frente da câmera) |
| `assets/veado.js` | `makeDeer({s, seed, fawn, colors, sheen})` e `pose(d, estado)` | quadrúpede: serve de molde para outros animais (troque proporções, galhada, orelhas) |
| `assets/pos.js` | lente: profundidade de campo, bloom, gradação quente, vinheta, aberração, granulação, borrão de chicote e clarão | como está |
| `exemplo/cena.js` | cena principal: luz, névoa, reflexo, personagens, câmera com tremor de mão e as 4 transições | copie e adapte |
| `exemplo/roteiro.js` | estado dos personagens e câmera por tempo | reescreva a cada vídeo |
| `scripts/config.json` | falas, legenda e visual do vídeo; o `index.html` é gerado por `.claude/ferramentas/legenda/montar.mjs` (legenda curta automática) | troque as falas, `destaques` e `sozinhas` |
| `scripts/eventos.mjs` | lê o roteiro e gera os passos no quadro exato de cada pata (pan e volume pela câmera) | adapte para cada bicho ou personagem |
| `scripts/som.json` + `kits/mata-passos/` | plano de som do vídeo e o kit de passos em folhas secas; a mixagem é feita por `.claude/ferramentas/som/som.py` (skill `prisma-som`) | troque falas e eventos fixos |
| `scripts/elevenlabs.mjs` | voz, trilha e efeitos pela ElevenLabs (chave só pela variável de ambiente) | quando a voz for ElevenLabs |

## Como montar um projeto novo
1. Crie o projeto HyperFrames em `5-projetos/<data>-<nome>/` e instale `three@0.180`.
2. Crie `lib/` com `three.module.js`, `three.core.js` (de `node_modules/three/build/`) e `lib/addons/` (de `node_modules/three/examples/jsm/`: `postprocessing`, `shaders`, `math`, `utils`, `environments`). O `index.html` usa o importmap `{"three": "./lib/three.module.js", "three/addons/": "./lib/addons/"}`.
3. Copie `assets/*.js` daqui e `exemplo/*.js` para `assets/` do projeto; `scripts/*` para `scripts/`.
4. Escreva `roteiro.js` (tomadas, estados, câmera). Depois, de dentro de `Prisma Studio` (Mac e Windows): `uv run --project .claude/ferramentas python .claude/ferramentas/legenda/alinhar.py <projeto>`, `node .claude/ferramentas/legenda/montar.mjs <projeto>`, `node <projeto>/scripts/eventos.mjs`, `uv run --project .claude/ferramentas python .claude/ferramentas/som/som.py <projeto>` (skill `prisma-som`), `npx --yes hyperframes@0.9.30 check`, `snapshot` nos tempos-chave, prévia e só então o render final.

## Receita do visual (valores aprovados)
- **Renderizador:** ACES Filmic, exposição 1,0, sRGB, sombras PCF suaves com mapa de 4096.
- **Luz de fim de tarde:** sol direcional `#ffc27a` intensidade 4,2, baixo e atrás à esquerda (contraluz), seguindo o alvo da câmera; Hemisphere `#d9e2bb`/`#5a4228` 0,75; preenchimento `#ffe0bd` 0,9; contorno `#ffd9a0` 1,2.
- **Ar:** `FogExp2 #b8ad82` densidade 0,05 (dá profundidade e esconde o fim da floresta).
- **Reflexo:** ambiente PMREM gerado de uma cena simples (céu `#c9c08f`), intensidade 0,45. Sem isso, olhos e focinho ficam opacos.
- **Pelagem:** cor por vértice (dorso escuro → base → barriga clara) + textura fina de fios isotrópica repetida 6×, `sheen` claro. Bump baixo.
- **Olhos:** `MeshPhysicalMaterial` com `clearcoat` 1 (úmido). Anel ao redor do olho na cor da barriga e pequeno.
- **Filhote:** escala 0,62 do adulto, com pintas claras.
- **Lente:** foco calculado pela distância até quem está na tomada; abertura base 0,0009, desfoque máximo 0,009; bloom 0,32; vinheta 0,3; granulação 0,035; aberração 0,0012.
- **Câmera viva:** tremor de mão determinístico de 0,012 (três senos somados).

## Transições aprovadas (todas escondem o corte)
| Nome | Como | Duração | Som |
|---|---|---|---|
| **Folhagem na lente** | folhas presas à câmera atravessam o quadro + desfoque extra | 0,56 s centrados no corte | farfalhar, −6 dB, começa 0,35 s antes |
| **Chicote** | câmera gira ±0,85 rad em Y + borrão horizontal no pós; chega girando e assenta | 0,28 s saída + 0,34 s chegada | sopro, −4 dB, 0,3 s antes |
| **Sol estoura a lente** | clarão quente 0,32 + pulso de bloom até 1,2 | 0,5 s | crescendo que culmina no corte, 0,9 s antes |
| **Puxada de foco** | abertura +0,07 e desfoque +0,045 em pulso; troca de plano no ponto mais desfocado | 0,6 s | sopro grave, −8 dB |
| **Final** | vinheta sobe 0,12 nos últimos 1,2 s | — | trilha some depois da última fala (silêncio cômico) |

Os sons de transição foram sintetizados com ffmpeg a partir de ruído filtrado; funcionam, mas ElevenLabs ou um pacote CC0 soam melhor.

## Erros que já aconteceram (não repita)
- **Capim e samambaia na frente da câmera** tampam os personagens: deixe livre o caminho e a faixa perto da câmera (z > 0,9). Capim baixo (escala Y 0,45–0,95).
- **Listras na pelagem:** textura de fios com direção cria faixas. Use ruído isotrópico e bump baixo.
- **"Olhos de fantasma":** anel branco grande ao redor do olho. Use a cor da barriga e anel pequeno.
- **Vento igual em tudo:** o three.js reaproveita o shader se o `onBeforeCompile` for igual. Sempre defina `customProgramCacheKey` com os parâmetros.
- **Clarão forte demais** lava a imagem: 0,32 é o teto.
- **Puxada de foco fraca** não esconde o corte: a abertura precisa subir ~0,07.
- **Personagem sob a legenda:** a faixa da legenda fica em ~1090 px; mire a câmera para o assunto ficar acima dela ou bem abaixo.
- **Olhar entre personagens que não lê:** exagere (inclinação da cabeça −0,75, pescoço −0,15, giro 0,18).
- **Erro de sintaxe em módulo** trava o `snapshot` (o `buildReady` nunca resolve): rode `node --check` nos `.js` antes.
- **Legenda atrasada:** os tempos da ElevenLabs chegaram até 0,48 s depois da voz no início das frases. Sempre `ferramentas/legenda/alinhar.py` + legenda 0,1 s adiantada.
- **Mix mais curto que o vídeo** (o loudnorm corta o fim): o `som.py` já completa até a duração exata.
- **Passos sintéticos soam como bateria:** use o kit de fatias longas de gravação real (`kits/mata-passos`), nunca foley só de código.

## Limites honestos
- Não é fotorrealista: os animais são formas montadas em código, sem esqueleto nem pelo de verdade; de perto aparecem as junções.
- Para realismo de cinema: modelo 3D profissional com animação (licença comercial anotada).
- A versão de entrega (`render -q delivery`) saiu com 216 MB para 30 s: faça também uma cópia H.264 CRF 19 para o Instagram (~64 MB).
