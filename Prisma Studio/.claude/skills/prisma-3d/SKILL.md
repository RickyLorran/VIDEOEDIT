---
name: prisma-3d
description: "Cria animações 3D estilizadas verticais (9:16) narradas para Reels: mundos low-poly, dioramas isométricos, mascotes e objetos com material tátil, construções passo a passo e raio-x, com legenda, interface de jogo, efeitos sonoros e renderização em MP4. Use quando o aluno pedir animação 3D, mascote 3D, cena 3D, explicação em 3D, \"como funciona\" em 3D ou vídeo estilo jogo."
user-invocable: false
---

# Prisma 3D

Transforma uma ideia ou um roteiro numa animação 3D vertical pronta para postar. Antes de produzir, leia:
- [guia.md](guia.md): tipos de mundo, direção de arte, câmera, animação e interface 3D
- [../../guias/narrativa-legenda-som.md](../../guias/narrativa-legenda-som.md): moldes de roteiro, legenda, cor com significado e som
- [base-natureza/LEIA.md](base-natureza/LEIA.md): quando o pedido tiver animais, floresta, natureza, tom de documentário ou pedir "mais realista". Traz módulos prontos (floresta, animal quadrúpede, lente, transições, mixagem) e os valores aprovados. Comece copiando essa base em vez de criar do zero.

Siga as regras de comportamento do `CLAUDE.md` do projeto: decida sozinho, não explique ferramentas e mostre prévia antes de finalizar.

**Passo 0 sempre:** `.claude/guias/ideia-identidade-referencia.md`: parta da ideia do aluno, use a identidade visual dele (marca, logo, cores, fontes, personagens) e, se ele tiver, a referência escolhida; o estilo desta skill é o padrão quando não houver.

## Fluxo

1. **Briefing** (no máximo 3 perguntas, só se faltar): o assunto, o tom e a duração (padrão de 60–90 s).
2. **Escolha do mundo** (guia §1): protagonista low-poly, diorama, mundo de construção, herói tátil ou **natureza realista** (base-natureza). A escolha define o ritmo de corte.
3. **Roteiro:** um molde de `narrativa-legenda-som.md` §1. Combinações que funcionam:
   - mundo de construção + **Mas… então você…**
   - herói tátil + **Esse é seu ___**
   - diorama + **Situação → nome → truque**
   - protagonista + **Você é X**
   Marque títulos, números, termos-chave e estados (barra, cor do céu) por frase.
4. **Storyboard:** um quadro por frase, com posição de câmera, objetos que surgem, estado da interface e transição. Defina 3–5 posições de câmera reaproveitáveis.
5. **Voz:** `prisma-voz` ou a gravação do aluno; transcrição com tempos por palavra.
6. **Cena:** Three.js numa composição HyperFrames. Monte primeiro o cenário fixo, a luz e o herói. Gere `hyperframes snapshot` em 3–5 tempos e ajuste silhueta, contraste e legibilidade **antes** de animar.
7. **Animação:** câmera, objetos e interface ligados aos tempos das palavras. Cada quadro é função apenas do tempo (sem relógio real nem aleatoriedade sem semente).
8. **Som:** `prisma-som`: efeitos de surgimento, impacto, falha e revelação, e ambiente crescente no clímax quando houver antagonista sonoro.
9. **Prévia:** 3 quadros ou um rascunho em baixa resolução. Pergunte "posso finalizar?".
10. **Render final:** 1080×1920, 30 fps (24 fps é aceitável para um visual mais cinematográfico), MP4 H.264 + AAC, em `6-prontos/`.
11. **Revisão:** checklist abaixo.

## Decisões rápidas
- **Fenômeno invisível** (energia, calor, motivação)? Dê a ele uma cor fixa ou uma barra de interface.
- **Parte interna de algo?** Raio-x com troca de material.
- **Contar partes?** Contorno em `stagger` na cor de destaque.
- **Montar um sistema?** Peças fantasma que se materializam, com recuo final mostrando a obra.
- **Momento de teoria?** Desfocar o mundo e mostrar o cartão de conceito.
- **Impacto com texto na tela?** Câmera parada; o rastro e a poeira fazem o trabalho.
- **Material realista curto** (vinheta, vidro, tecido em close)? Também em Three.js, com materiais físicos e close curto (2–4 s).
- **Animais, mata, documentário ou "mais realista"?** Use a `base-natureza`: floresta procedural, pelagem, lente com profundidade de campo e as 4 transições que escondem o corte (folhagem na lente, chicote, sol estourando, puxada de foco), cada uma com som.
- **Corte entre tomadas num vídeo de personagem?** Nunca corte seco: escolha uma transição da `base-natureza` e sincronize o som de transição 0,3–0,9 s antes do corte.

## Checklist de revisão
**Legenda (obrigatória)**
- [ ] Toda palavra falada aparece na legenda, em blocos de 1 a 3 palavras (padrão "legenda curta" de `narrativa-legenda-som.md` §2).
- [ ] A punchline aparece sozinha, com destaque e pop.
- [ ] A legenda entra junto ou um pouco antes da voz, nunca depois (tempos acertados pelo som com `alinhar.py`).

**Visual**
- [ ] O quadro 0 é legível como capa.
- [ ] O herói se destaca do fundo pela silhueta e pelo contraste (teste em escala de cinza).
- [ ] Há sombra de contato sob personagens e objetos (nada "flutuando" sem querer).
- [ ] As cores com significado (energia, calor, ruim e bom) não mudam durante o vídeo.
- [ ] Textos e interface ficam dentro da área segura e legíveis a 360 px de largura.

**Tempo**
- [ ] O ritmo de corte combina com o tipo de mundo escolhido (guia §1).
- [ ] Os movimentos de câmera terminam com desaceleração (sem paradas bruscas, salvo de propósito).
- [ ] Os objetos surgem no tempo da palavra que os nomeia (diferença ≤ 2 quadros).
- [ ] O desfoque de movimento só aparece em movimentos rápidos.

**Som**
- [ ] A voz está clara e o fundo fica pelo menos ~15 dB abaixo dela.
- [ ] Cada surgimento, falha, impacto e revelação tem um efeito sincronizado.
- [ ] O clímax tem o maior volume de efeitos e ambiente; o final respira.

**Técnico e originalidade**
- [ ] Render determinístico: dois renders do mesmo quadro são idênticos.
- [ ] Modelos e texturas externos têm licença comercial anotada.
- [ ] Nenhum personagem, cenário ou identidade copiados de referências.

## Novas referências
Quando o aluno trouxer um vídeo 3D de referência, use a `prisma-referencias` para extrair princípios no formato observação → efeito → princípio → aplicação → condições → confiança, e salve o estilo em `4-estilos/`.
