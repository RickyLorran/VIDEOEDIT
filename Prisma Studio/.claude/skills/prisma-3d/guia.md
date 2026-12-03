# Guia técnico e criativo: animação 3D

Princípios extraídos de 4 referências 3D estilizadas (low-poly, diorama e material tátil). Cada item diz como fazer e quando usar. Não reproduza personagens, cenários ou identidades das referências.

## 1. Escolha o tipo de mundo
| Tipo | Como é | Melhor para | Ritmo de corte observado |
|---|---|---|---|
| **Protagonista em mundo low-poly** | Câmera baixa na altura do herói; mundo facetado | Histórias em 2ª pessoa, humor | Corte a cada ~5 s |
| **Diorama isométrico** | Um cômodo numa plataforma flutuante sobre fundo liso; interface de jogo por cima | Psicologia, hábitos, dia a dia | Quase sem cortes (~12 s por plano) |
| **Mundo aberto de construção** | Paisagem ampla; peças surgem uma a uma | Como funciona um sistema | Corte a cada ~3,4 s |
| **Herói tátil em cenário simples** | Personagem com textura detalhada (tecido, pelúcia); cenário low-poly | Curiosidades em lista, animais e objetos | Corte a cada ~2 s |
| **Natureza realista** (base própria do Prisma, não vem das referências) | Floresta densa ao entardecer, névoa dourada, animais com pelagem, lente de cinema | Humor em tom de documentário, histórias com animais | 4–5 tomadas em 30 s (~6 s), sempre com transição. Ver `base-natureza/LEIA.md` |

## 2. Direção de arte
- **Geometria:** low-poly com `flatShading`; árvores como poliedros facetados; grama como cones; chão com padrão hexagonal suave.
- **Detalhe só no herói:** textura, `normalMap` e `roughness` alta (0,8–0,95) no protagonista; o cenário fica sem textura.
- **Luz:** uma luz principal direcional quente com sombra suave, uma `HemisphereLight` (céu e chão) de preenchimento e um contorno leve opcional. Sombras de contato sob personagens e objetos (`ContactShadows` ou um disco escuro desfocado).
- **Céu e luz por ato:** azul limpo (normal), azul-escuro (ameaça), cinza (perigo), laranja (final). Faça a transição gradual, salvo numa virada brusca.
- **Fundo do diorama:** cor lisa escura (azul-marinho) com vinheta, para destacar a plataforma.
- **Grandezas invisíveis com cor fixa:** energia = amarelo emissivo; calor = laranja → vermelho; perigo = vinheta vermelha.

## 3. Câmera
| Movimento | Como fazer | Quando |
|---|---|---|
| **Altura do herói** | FOV de 35–45°, câmera na altura dos olhos do protagonista | Histórias com personagem |
| **Isométrico** | Câmera ortográfica ou FOV de 25–30°, a 45°/35° | Diorama |
| **Aproximação suave** | Dolly-in de 0,5–0,8 s, `power2.inOut`, entre 3–4 posições pré-definidas | Ênfase emocional ("a vontade some") |
| **Órbita lenta** | 5–15° em 3–5 s enquanto algo é construído | Mostrar volume e montagem |
| **Voo pelo fluxo** | Câmera numa `CatmullRomCurve3`, rápida, com desfoque de movimento por acumulação de 4–8 sub-quadros | Gancho ou fechamento de vídeos sobre energia, água ou dados |
| **Recuo final** | Dolly-out com subida de altura, 3–4 s, `sine.inOut` | Mostrar a obra inteira (recompensa) |
| **Câmera parada no impacto** | Sem sacudir quando há texto; os efeitos fazem o impacto | Colisões e quedas |

## 4. Animação de objetos
- **Peça "fantasma":** opacidade 0 → 0,3 (pausa) → 1 em ~0,8 s, com crescimento no eixo Y a partir do chão.
- **Crescimento:** escala ou morph ao longo da frase (galhada crescendo, cabo descendo).
- **Raio-x:** casca de opacidade 1 → 0,25 revelando um interior emissivo; troca de material para mostrar composição.
- **Desmontar em partes:** trocar a malha por instâncias (fios, placas, blocos) que se separam.
- **Contorno para contar:** contorno na cor de destaque em cada parte, em `stagger` de 0,15 s.
- **Impacto:** rastro branco (0,8 → 0 em 0,3 s) e 10–20 partículas de poeira com gravidade.
- **Fogo e fumaça:** cones laranja de baixa geometria e esferas cinza crescendo e subindo.
- **Personagem vivo:** olhos grandes com brilho, piscar, respiração (escala de 1–2%), andar com ondulação (lagarta) ou passos curtos.

## 5. Interface sobre o 3D
- **Barra de estado** (vontade, energia, dinheiro) acima do personagem, acompanhando sua posição projetada.
- **Selos** "✓/✗" coloridos para escolhas.
- **Balões de fala** com borda colorida pelo sentido; riscar e trocar para mostrar a solução.
- **Cartão de conceito:** fundo 3D desfocado e escurecido, com o cartão por cima (ano, nome científico, gráfico).
- **Termos técnicos** em texto com perspectiva leve (−8°), na cor de destaque.
- **Chamada no meio:** imagem em preto e branco, ícone de pausa com overshoot e linhas que se empilham.

## 6. Como produzir no Prisma
- **Motor padrão:** Three.js dentro de uma composição HyperFrames (canvas WebGL mais as camadas HTML de texto e interface). Cada quadro é função apenas do tempo.
- **Tudo em Three.js:** Vidro, tecido e material tátil saem de materiais físicos do Three.js (`MeshPhysicalMaterial`, transmissão, clearcoat) com luz e grão bem feitos.
- **Modelos:** primitivas e geometria procedural do Three.js primeiro. Modelos externos só com licença comercial verificada (CC0 ou equivalente) e anotada no projeto.
- **Valide** com `hyperframes snapshot` em 3–5 tempos antes de renderizar.
- **Validado em 10/11/2026:** Three.js r0.180 dentro do HyperFrames 0.9.30 renderizou 30 s em 1080×1920 com sombras 4096, profundidade de campo, bloom e pós-processamento próprio (vídeo "O maior veado do Brasil"). Módulos e lições em `base-natureza/`.
