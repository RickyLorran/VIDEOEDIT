# Guia técnico e criativo: animação 2D

Princípios extraídos de 4 referências 2D em ilustração vetorial plana e narrada. Cada item diz como fazer e quando usar. Não reproduza personagens, motivos gráficos ou identidades das referências.

## 1. Direção de arte
- **Estilo base:** ilustração vetorial plana (flat), com formas simples, contornos mínimos ou nenhum, sombras chapadas em uma cor mais escura e uma textura de papel muito leve (ruído de 2–4%).
- **Paleta por ato:** 3 a 5 paletas por vídeo (por exemplo dia, noite, crepúsculo, interior quente). Troque só nas viradas. Implemente como variáveis CSS por cena.
- **Personagens:** busto ou corpo inteiro, rosto simples (olhos, sobrancelhas, boca em traço) e proporção um pouco grande na cabeça. Separe olhos, pálpebras, boca e braços em camadas para animar.
- **Silhueta em contraluz** para esforço coletivo e cenas épicas: formas de cor única sobre céu em gradiente.
- **Mapas** em tom de papel, com mar em azul-acinzentado, territórios em cores chapadas e nomes em fonte serifada pequena.
- **Variante "palito":** os mesmos princípios valem para bonecos palito. Linha de 6–10 px, cabeça círculo, articulações nas juntas e expressão só nos olhos e na boca.

## 2. Câmera 2D
| Movimento | Como fazer | Quando |
|---|---|---|
| **Respiro** | `scale` de 1,00 a 1,04 durante toda a cena (`sine.inOut`) | Sempre, para nenhuma cena ficar morta |
| **Aproximação** | `scale` e `translate` até a região (0,8–1,5 s, `power2.inOut`) | Do geral para o específico (país → região) |
| **Panorâmica lateral** | Cenário 2–3× mais largo que a tela; `translateX` de 0,4–0,6 s, `power2.inOut`; frente anda 1,3× mais que o fundo | Ligar dois personagens ou lugares relacionados |
| **Mundo móvel** | O personagem fica fixo no centro; o fundo desliza lentamente (8–12 s por trecho) | Narrador em primeira pessoa ("eu sou X") |
| **Recuo de revelação** | `scale` diminuindo para mostrar o conjunto | Mostrar a escala ou o resultado final |

## 3. Transições (em ordem de preferência)
1. **Mudar dentro do plano:** novo elemento, nova legenda, novo título. É o padrão.
2. **Cortina da própria história:** poeira, fumaça, névoa ou luz cobrem a cena; pinte a cortina com a cor da cena seguinte e faça o dissolve por baixo dela.
3. **Por forma:** máscara circular ou na forma do próximo objeto (olho → lente, floresta → anel do tronco). `clip-path` em 0,6–0,8 s.
4. **Escurecer e acender:** para a revelação principal. Desça até o preto em 0,4 s e acenda a nova cena com 2–3 pulsos de brilho de 1 quadro (no máximo 3 por segundo).
5. **Dissolve simples** de 0,25–0,5 s, para trocar de lugar ou de época.
6. **Corte seco:** só para o loop ou para um contraste proposital.

Evite transições "de catálogo" (zoom giratório, glitch) que não tenham motivo na história.

## 4. Animação
- **Entradas de objetos:** pela lateral com `power2.out` (0,4–0,6 s) ou de baixo com `back.out(1.7)`.
- **Etiquetas e selos:** `back.out(2)` em 0,25 s, rotação aleatória leve (±3°), `stagger` de 0,08–0,15 s.
- **Carimbo** ("LENDA", "INOCENTES"): escala de 140% a 100% em 0,15 s, com leve tremor e um efeito sonoro de impacto.
- **Linha desenhada** (rota, fronteira, rio): `stroke-dashoffset` com a duração da frase que a descreve.
- **Contador:** dígitos rolando na vertical, ligados ao mesmo `progress` do elemento que cresce (anel, mancha, barra).
- **Mancha que se espalha** (contágio, expansão): forma orgânica com `scale` e `clip-path`, `power1.inOut`.
- **Personagem vivo:** piscar a cada 2–4 s (aleatório), meia-pálpebra para ironia, olhar que segue o objeto que entra, balanço de respiração de 1–2 px.
- **Metáfora literal:** aplique ao personagem o adjetivo da frase (invisível = corpo some e ficam os olhos). No máximo 2 vezes por vídeo.
- **Impacto:** de 6 a 10 fragmentos com gravidade e rotação, mais fumaça com `power2.out`, em até 1 s.
- **Passagem de tempo:** mude o estado do mesmo lugar (janelas acendendo uma a uma, céu escurecendo).

## 5. Composição vertical (1080×1920)
- Terço superior: títulos (nome, data, número).
- Terço médio: personagem ou objeto principal (rosto entre 35% e 55% da altura).
- Terço inferior: legenda (~72% da altura), com o chão ou o cenário por trás.
- Nunca coloque texto sobre o rosto.

## 6. Como produzir no Prisma
- **Motor:** HyperFrames (HTML, SVG e animação em GSAP). Cada cena é um grupo SVG com camadas nomeadas (fundo, meio, frente, personagem, interface).
- **Ilustrações:** desenhadas em SVG pelo Claude (formas geométricas e paths simples). Para cenários complexos, é permitido gerar imagens vetoriais planas e separá-las em camadas. Valide visualmente cada cena com `hyperframes snapshot` antes de animar.
- **Tempos:** derivados da transcrição da narração (palavra a palavra).
- **Reaproveitamento:** a mesma cena com outro estado (com coroa, de noite, com mancha) economiza produção e cria continuidade.
