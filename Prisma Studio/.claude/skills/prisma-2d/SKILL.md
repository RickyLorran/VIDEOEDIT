---
name: prisma-2d
description: "Cria animações 2D verticais (9:16) narradas para Reels: ilustração vetorial plana, mapas, mascotes narradores e bonecos palito, com legenda palavra a palavra, títulos, efeitos sonoros e renderização em MP4. Use quando o aluno pedir animação 2D, desenho animado, ilustração animada, boneco palito, mapa animado, história ilustrada ou explicação desenhada."
user-invocable: false
---

# Prisma 2D

Transforma uma ideia ou um roteiro numa animação 2D vertical pronta para postar. Antes de produzir, leia:
- [guia.md](guia.md): direção de arte, câmera, transições e animação 2D
- [../../guias/narrativa-legenda-som.md](../../guias/narrativa-legenda-som.md): moldes de roteiro, legenda, cor com significado e som

Siga as regras de comportamento do `CLAUDE.md` do projeto: decida sozinho, não explique ferramentas e mostre prévia antes de finalizar.

**Passo 0 sempre:** `.claude/guias/ideia-identidade-referencia.md`: parta da ideia do aluno, use a identidade visual dele (marca, logo, cores, fontes, personagens) e, se ele tiver, a referência escolhida; o estilo desta skill é o padrão quando não houver.

## Fluxo

1. **Briefing** (no máximo 3 perguntas, só se faltar): o assunto, o tom (sério, curioso ou engraçado) e a duração (padrão de 45–70 s). Se o aluno trouxer um roteiro, use-o.
2. **Roteiro**
   - Escolha um molde da tabela em `narrativa-legenda-som.md` §1.
   - Escreva frases curtas (até 15 palavras), com uma ideia visual por frase.
   - Marque em cada frase: o **título** do trecho (se houver), os números a animar e o termo-chave.
   - Defina o quadro 0 (capa) e se o fim fará loop.
3. **Storyboard:** um quadro por frase, com cenário, personagem, o que entra ou muda, o movimento de câmera e a transição. Use o guia: mude dentro do plano antes de trocar o plano.
4. **Voz:** narração com a voz clonada do aluno (`prisma-voz`) ou a voz que ele gravar. Transcreva com tempos por palavra.
5. **Produção das cenas:** SVG em camadas no HyperFrames. Defina as paletas por ato como variáveis. Gere `hyperframes snapshot` do quadro 0 e de uma cena por ato, e corrija composição e legibilidade **antes** de animar.
6. **Animação:** ligue cada entrada, troca de legenda e título aos tempos das palavras. Aplique respiro de câmera em toda cena.
7. **Som:** `prisma-som` com efeitos sincronizados ao quadro (títulos, carimbos, cortinas, impactos e revelação) e o fundo baixo sob a voz.
8. **Prévia:** 3 quadros (gancho, clímax e fim) ou um rascunho em baixa resolução. Pergunte "posso finalizar?".
9. **Render final:** 1080×1920, 30 fps, MP4 H.264 + AAC, em `6-prontos/`.
10. **Revisão:** checklist abaixo. Corrija e renderize de novo se algum item falhar.

## Decisões rápidas
- **Gancho (0–3 s):** 1 ou 2 planos claros que mostram a situação de uma vez, com câmera calma, sem borrões de corte, linhas de velocidade ou tremores fortes. Excesso de cortes, efeitos e sons no gancho impede de entender (reprovado pelo autor em 11/11/2026). O ritmo acelera depois que o espectador entendeu a situação.
- **Personagem narra em 1ª pessoa?** Personagem fixo no centro e mundo móvel.
- **Há rota, fronteira ou trajeto?** Mapa com a linha desenhada no tempo da frase.
- **Há número ou ano?** Contador ou contagem animada.
- **Há lista de hipóteses?** Etiquetas empilhadas; a de virada muda de cor.
- **Há uma revelação principal?** Escurecer e acender (uma vez por vídeo).
- **Mudou o lugar ou a época?** Cortina da própria história, transição por forma ou dissolve curto.
- **Esforço coletivo ou cena épica?** Silhueta em contraluz.
- **O aluno pediu boneco palito?** Variante palito do guia §1, com os mesmos princípios de câmera, legenda e som.

## Checklist de revisão
**Legenda (obrigatória)**
- [ ] Toda palavra falada aparece na legenda, em blocos de 1 a 3 palavras (padrão "legenda curta" de `narrativa-legenda-som.md` §2).
- [ ] A punchline aparece sozinha, com destaque e pop.
- [ ] A legenda entra junto ou um pouco antes da voz, nunca depois (tempos acertados pelo som com `alinhar.py`).

**Visual**
- [ ] O quadro 0 é legível como capa sem animação.
- [ ] Nenhum texto sobre o rosto nem fora da área segura (250 px em cima e embaixo).
- [ ] A legenda é legível com o quadro reduzido a 360 px de largura.
- [ ] As cores de destaque, ruim e bom são usadas só com o seu significado.
- [ ] As paletas mudam só nas viradas de ato.

**Tempo**
- [ ] Algo novo acontece a cada 1–3 s; nenhuma cena fica parada mais de 3 s sem respiro de câmera.
- [ ] A legenda troca no tempo da fala (diferença ≤ 2 quadros).
- [ ] Os títulos aparecem quando a palavra é dita e saem quando a ideia muda.
- [ ] O loop (se houver) volta a um quadro idêntico ao primeiro.

**Som**
- [ ] A voz está clara e o fundo fica pelo menos ~15 dB abaixo dela.
- [ ] Cada carimbo, impacto e revelação tem um efeito sincronizado ao quadro.
- [ ] Sem cliques nem cortes de áudio no começo e no fim; ~1 s de silêncio antes do loop.

**Originalidade**
- [ ] Nenhum personagem, motivo gráfico ou identidade copiados de referências.

## Novas referências
Quando o aluno trouxer um vídeo 2D de referência, use a `prisma-referencias` para extrair princípios no formato observação → efeito → princípio → aplicação → condições → confiança, e salve o estilo em `4-estilos/`. O estilo complementa este guia; não substitui as regras de originalidade.
