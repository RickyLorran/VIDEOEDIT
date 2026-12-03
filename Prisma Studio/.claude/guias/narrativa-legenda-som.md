# Narrativa, legenda e som: regras comuns às skills do Prisma

Válido para `prisma-2d` e `prisma-3d` (e, quando existirem, `prisma-motion` e `prisma-reels`). Cada regra traz quando usar. Nada aqui é obrigatório em todo vídeo; o que é obrigatório está no checklist de cada skill.

## 1. Estrutura do roteiro
Escolha **um** molde antes de escrever:

| Molde | Como é | Quando usar |
|---|---|---|
| **Resposta primeiro** | Mostra o resultado no quadro 0 ("ANO 1021") e explica como se chegou a ele | Descobertas e fatos com prova |
| **Imagem improvável** | Abre com a cena mais absurda do clímax ("navios no morro") | Histórias com uma virada visual |
| **Eu sou X** | O assunto narra em primeira pessoa ("Eu matei…") | Objetos, doenças, animais, produtos |
| **Você é X** | Segunda pessoa, em tom de provocação ("Você é uma desgraça…") | Humor, nicho, empatia com algo rejeitado |
| **Mas… então você…** | Ciclos de falha → peça que resolve → nome técnico | Como funciona um sistema |
| **Esse é seu ___** | N fatos, cada um traduzido num objeto do dia a dia | Curiosidades em lista (4 ou mais itens) |
| **Situação → nome → truque** | Cena comum, nome científico, solução prática | Psicologia, comportamento, hábitos |

Regras:
- **Quadro 0 = capa.** Tudo o que é preciso para entender o gancho já está na tela em t=0. Não abra com animação de entrada.
- **Uma ideia nova a cada 1–3 s.** Nova não quer dizer novo plano: pode ser um elemento entrando no mesmo plano.
- **Loop:** se o fim pode voltar ao quadro 0 com sentido, faça o último plano idêntico ao primeiro e deixe ~1 s de silêncio antes. Se o fim é uma chamada (link, perfil), não force o loop.
- **Chamada no meio do vídeo** só em conteúdo de marca, e com mudança visual clara de entrada e de saída (por exemplo, imagem em preto e branco com ícone de pausa).
- **Chamada final** = uma pergunta que só quem é do nicho sabe responder, ou um pedido para marcar alguém específico. Evite "comente o que achou".

## 2. Duas camadas de texto
| Camada | Conteúdo | Onde | Como entra |
|---|---|---|---|
| **Legenda** (obrigatória) | Toda a fala, sem pular palavra, em blocos de 1 a 3 palavras | Faixa logo abaixo do centro (~57–68% da altura), fora do rosto | Troca a cada bloco no tempo da fala; termos-chave na cor de destaque; punchline sozinha com pop |
| **Título** | Conceito, número, nome, data ou punchline do trecho | Terço superior, dentro da área segura | Fade/escala de 0,25–0,3 s, ou digitação (~25 ms por letra); fica até a ideia mudar |

- Os tempos das palavras vêm da transcrição com timestamps (whisper ou a própria geração de voz).

### Padrão de legenda do Prisma: "legenda curta" (aprovado pelo autor em 10/11/2026)
- **Todo vídeo narrado sai legendado**, inclusive 2D, 3D e Motion. Nenhuma palavra falada fica de fora: legenda que pula trechos ("Você é o…") conta como erro.
- **Poucas palavras por vez:** blocos de 1 a 3 palavras (no máximo 16 letras). Nunca uma frase inteira na tela.
- **Onde quebrar:** em pontuação, em pausa da voz (> 0,28 s) e no limite de palavras. Não termine bloco em palavra de ligação (a, o, os, de, do, com, em, que…): ela passa para o bloco seguinte ("andar / com os grandes").
- **Punchline sozinha:** a palavra da piada ou da revelação aparece num bloco só dela (pode levar o artigo: "um *veadinho*"), na cor de destaque e com pop (escala 0,6 → 1, `back.out`).
- **Nada some rápido demais:** bloco com menos de 0,3 s junta com o seguinte. Depois da última palavra, o bloco fica ~0,8–1,2 s.
- **Visual:** Montserrat 900, caixa alta, 92 px, branco com contorno escuro de 14 px e sombra; destaque amarelo `#ffd23f` (ou a cor da marca). Pontuação final é retirada; reticências ficam.
- **Tempo certo (obrigatório):** a legenda entra **0,1 s antes** da voz, nunca depois. Os tempos por palavra que vêm da geração de voz (ElevenLabs) ou da transcrição chegaram 0,2–0,4 s atrasados no começo de frases e depois de pausas (medido em 10/11/2026). Antes de montar, rode `uv run --project .claude/ferramentas python .claude/ferramentas/legenda/alinhar.py <projeto>`: ele mede no áudio onde cada trecho de fala começa e termina e corrige as palavras.
- **Entrada:** sobe 18 px e escala de 0,94 → 1 em 0,1 s; sai em 0,06 s.
- **Como fazer (Mac e Windows):** `uv run --project .claude/ferramentas python .claude/ferramentas/legenda/alinhar.py <projeto>` (acerta os tempos pelo som) e depois `node .claude/ferramentas/legenda/montar.mjs <projeto>` (gera os blocos sozinho a partir de `scripts/config.json`). No `config.json`, só liste `destaques` e `sozinhas`.
- Títulos de nome e data usam sempre o mesmo formato: **título grande / fio / subtítulo pequeno**.
- No máximo um título por vez.
- Variante "frase-tese": em explicações roteirizadas, a legenda pode ser uma frase editada de até 8 palavras no topo, que se completa com a fala.

## 3. Cor com significado
- Defina no início: **destaque** (termo-chave), **ruim** (vermelho ou quente) e **bom** (verde ou frio).
- Use essas cores **só** para esses sentidos, na legenda, nos títulos e nos elementos de interface.
- Termo técnico novo: a mesma cor na legenda e no título, só no momento em que é nomeado.

## 4. Números e listas
- Número dito = número animado: contador rolando, selos contados ou medidor.
- Lista falada = etiquetas que entram e ficam empilhadas; o item de virada muda de cor.
- Saltos longos no tempo: contador de ano rolando (2–3 s), em vez de cartão "500 anos depois".

## 5. Som
- **Voz em primeiro lugar.** O fundo (trilha ou ambiência) fica bem abaixo da voz; nas referências, o piso sob a fala ficou entre −30 e −45 dBFS. Meta de entrega: voz em torno de −16 LUFS integrados.
- **Sem trilha também funciona:** voz seca mais um som de ambiente que cresce até o clímax (motor, chuva, multidão) cria mais tensão que uma trilha constante.
- **Efeitos sincronizados ao quadro** em: entrada de título ou carimbo (clique ou pop), transição com cortina (whoosh), impacto (grave curto), revelação (riser de 0,5–1 s antes). Use a `prisma-som`.
- **Pausa dramática:** 0,3–0,5 s de silêncio antes da virada principal.
- **Fim em loop:** ~1 s de silêncio no fim.
- As referências não mostraram cortes no ritmo de batida. Não amarre a edição à música, a menos que o vídeo seja musical.

## 6. Área segura e legibilidade (9:16, 1080×1920)
- Deixe 250 px livres em cima e embaixo (interface do Instagram).
- Legenda: fonte em negrito, caixa alta ou frase curta, com contorno ou sombra que funcione sobre qualquer fundo.
- Teste no tamanho real do celular: um quadro reduzido para 360 px de largura ainda precisa ser legível.
