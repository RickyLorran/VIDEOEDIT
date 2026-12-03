---
name: prisma-reels
description: "Edita Reels verticais de talking head a partir da gravação do aluno: cor certa (HDR do celular), respiros cortados, takes alternando animação e rosto, legendas palavra a palavra na marca do aluno, cartões animados que seguem a fala, efeitos sonoros do Earshot e chamada final digitada. Funciona no Mac e no Windows. Use quando o aluno mandar um vídeo gravado (.MOV/.MP4) e pedir para editar, montar ou finalizar um Reels."
user-invocable: false
---

# Prisma Reels

Método aprovado em dois Reels reais do autor, generalizado para a marca de cada aluno. Fale como o Prisma (CLAUDE.md): não explique ferramentas, mostre prévia e pergunte "posso finalizar?".

Todos os comandos abaixo são iguais no Mac e no Windows (rodar de dentro da pasta `Prisma Studio`). Python sempre por `uv run python`.

**Passo 0 sempre:** `.claude/guias/ideia-identidade-referencia.md`: parta da ideia do aluno, use a identidade visual dele (marca, logo, cores, fontes, personagens) e, se ele tiver, a referência escolhida; o estilo desta skill é o padrão quando não houver.

**Estilo salvo na marca:** se o `marca.json` tiver `estilo_reels` (ex.: `4-estilos/quadro-camera`), leia o `estilo.md` dele e parta do `modelo/` de lá, no lugar dos takes A/B do template. Continuam valendo os passos de preparar, transcrever, legendar, conferir, prévia e render desta skill, e as regras da marca (cores, "nunca").

## Regras (não negociáveis)
1. **Cor certa.** Gravação HDR do celular (iPhone = HLG) passa pela LUT do Prisma (`luts/`, feita pelo `preparar.py`). Nunca "achatar" sem LUT: fica lavado.
2. **Dois tipos de take, alternando a cada 2–4 s** (ou 3–5 s se a marca pedir ritmo calmo):
   - **A · Só animação:** fundo da marca (cor `fundo` com pontos `ponto`), cartão no centro (y≈400–1000), legenda em y=1180.
   - **B · Animação em cima + rosto embaixo:** animação nos 40% de cima (y 190–630), legenda em y=650, rosto nos 60% de baixo a partir de y=768, sem margens laterais, cantos de 30 px só em cima. Variação esmaecida: vídeo a partir de y=590 com degradê da cor `fundo` de 330 px por cima.
   - Rosto em tela cheia, não. Exceção: rosto como cartão no meio quando a fala se refere ao próprio vídeo.
3. **Gancho (0–3 s):** o primeiro take é B e o quadro 0 já mostra o título (capa). 1–2 planos claros, sem excesso de efeitos e sons (regra de `prisma-2d`).
4. **Legendas:** blocos de 1–3 palavras (ou até 5 se a marca pedir), centralizadas, fonte `forte`, cor `tinta`, sempre sobre o fundo. Uma palavra-chave por bloco na fonte `destaque` sobre marca-texto (`marcatexto`). Cor `selo` só em selos pontuais ("✓ PRONTO", "+ BÔNUS"). Corrija o que a transcrição errar (nomes próprios, marcas, termos técnicos).
5. **Nada de assinatura de texto** fixa na tela.
6. **A animação segue a fala:** cada coisa citada aparece na palavra exata. Se o aluno aponta para pontos da tela, uma animação em cada ponto.
7. **Dinamismo com clareza:** punch-in de 1,07–1,14 em palavras fortes, entradas `expo.out`/`back.out`, saídas rápidas. Cortes secos entre takes com um whoosh discreto.
8. **Tropeços e respiros saem.** Se ele anuncia N itens e lista mais, o excedente vira "+ BÔNUS".
9. **Chamada final (take A):** verbo da marca ("comenta") + campo de comentário em pílula com a palavra da marca digitada letra por letra (som de tecla em cada letra e som de enviar) + frase da marca com marca-texto. Segure ≥2 s depois da última linha.
10. **Som:** voz em −14 LUFS; efeitos do Earshot com pico 1 quadro depois da imagem (whoosh nos cortes, pop nos cartões e selos, cliques em cliques, teclas no CTA); a voz sempre na frente (`prisma-som`). Mix final ≈ −15 LUFS, pico ≤ −1 dBTP.
11. **Entrega:** MP4 vertical, 30 fps, SDR (4K 2160×3840 se a gravação for 4K; senão 1080×1920), em `6-prontos/`.

## Passo a passo
1. **Projeto:** copie `.claude/skills/prisma-reels/template/` para `5-projetos/<data>-<nome>/` e ajuste `meta.json`. As cenas do template são exemplos: reescreva para o roteiro novo.
2. **Marca:** `uv run python .claude/skills/prisma-reels/scripts/aplicar_marca.py --projeto 5-projetos/<projeto> --marca 0-marcas/<nome>/marca.json` (sem marca: usa a padrão). Rode de novo sempre que copiar cenas do template.
3. **Preparar o vídeo:** `uv run python .claude/skills/prisma-reels/scripts/preparar.py --src 1-brutos/<arquivo> --assets 5-projetos/<projeto>/assets`. Leia a transcrição antes: se houver tropeço, rode de novo com `--remover INICIO-FIM` (tempos da gravação original).
4. **Transcrever o vídeo cortado:** `npx --yes hyperframes@0.9.30 transcribe 5-projetos/<projeto>/assets/fala-cortada.mp4 --model medium --language pt --json` (instala o próprio motor de transcrição no Mac e no Windows). Leia o texto inteiro.
5. **Enquadramento do rosto:** tire 1 quadro com grade (`ffmpeg -ss 1 -i fala-cortada.mp4 -frames:v 1 -vf drawgrid=w=108:h=192 grade.png`) e meça o rosto. No B, `cam-pos {y: 288, scale: 1}` (rosto entre y≈800 e 1650). Cartão no meio: `scale 0.62`, `x = 540 − 0.62·rostoX`, `y = 900 − 0.62·rostoY`.
6. **Planejar os takes:** tabela tempo → tipo (A / B / B esmaecido / cartão) → o que a animação mostra → palavra-gatilho. Alterne A e B.
7. **Cenas:** uma composição por take em `compositions/`, com as classes base do template (`.caixa`, `.tile`, `.rot`, `.chip`). `fromTo`, tempos locais comentados, saída com blur no fim. O `index.html` controla a câmera com `show(t, ROUND|FADE, fade)`, `hide(t)` e `punchIn(t)`.
8. **Legendas:** monte `grupos.json` e rode `uv run python .claude/skills/prisma-reels/scripts/legendas.py --grupos grupos.json --transcript assets/transcript.json --out compositions/legendas.html`.
9. **Sons:** monte `sons.json` e rode `uv run python .claude/skills/prisma-reels/scripts/sons.py --plano sons.json --assets assets --out sons-tags.html`; cole as tags no `index.html`. Sons prontos em `template/assets/sfx`.
10. **Checar:** `npx --yes hyperframes@0.9.30 check --json` até `ok: true`. Depois `snapshot --at` em ~15 instantes e **olhe os quadros**: legenda sobre o fundo, nada sobre o rosto, texto ≥28 px, animações no lugar.
11. **Prévia:** mostre 3 quadros (gancho, meio, chamada) e pergunte "posso finalizar?".
12. **Render:** `npx --yes hyperframes@0.9.30 render --resolution portrait-4k --quality delivery --fps 30 -o renders/<nome>-4K.mp4` (ou sem `--resolution` para 1080×1920). Se reclamar de HDR, a fonte não passou pelo passo 3.
13. **Verificar:** `ffprobe` (tamanho, bt709), `ffmpeg -af ebur128` (≈ −15 LUFS, pico ≤ −1), `earshot timeline <mp4>` (sons nos cortes). Diga que o som foi medido, não ouvido.
14. **Entregar** como o Prisma: o arquivo, 2–3 linhas do que foi feito, nomes que a transcrição pode ter errado, e `/ajustar`.

## Aula ou vídeo 16:9 gravado na tela
Quando o aluno mandar uma gravação de tela com a câmera no canto (aula, tutorial, demonstração) e quiser o vídeo **horizontal**:
1. **De ponta a ponta:** `uv run --project .claude/ferramentas python .claude/skills/prisma-reels/scripts/aula.py 1-brutos/<gravacao> 5-projetos/<data>-<nome> [--remover INICIO-FIM ...] [--titulos titulos.json]`. Ele lê a tela (câmera ou tela, onde muda), acha as esperas (sem fala e sem nada mudando na tela), corta respiros, erros e esperas e monta o `index.html` com zoom suave onde a tela muda, câmera fixa no canto e títulos discretos.
2. **Títulos:** `titulos.json` = `[[tempo, numero_ou_null, "RÓTULO", "texto com <em>destaque</em>"], ...]`, com tempos da **gravação original** (o script converte).
3. **Zooms à mão:** `zooms.json` no projeto substitui os automáticos: `[[inicio, fim, fx, fy, escala], ...]`.
4. **Peças soltas**, se precisar refazer só uma etapa: `analisar_tela.py` (câmera x tela e áreas que mudam), `esperas.py` (trechos parados), `preparar.py --horizontal --fps 60 --crf 10` (corte em 16:9 com qualidade para texto na tela), `montar_aula.py` (monta o `index.html`).
5. Depois siga os passos 10 a 14 acima: checar, prévia, render 16:9 no tamanho do `index.html` (confira as opções com `npx --yes hyperframes@0.9.30 render --help`), verificar e entregar.

## Mac e Windows
- Nada aqui depende de app exclusivo de um sistema: cor por LUT no ffmpeg, Python por `uv`, transcrição pelo HyperFrames, efeitos pelo Earshot.
- Caminhos com espaço: sempre entre aspas. No Windows, use `\` ou `/` (os scripts aceitam os dois).
- A LUT do iPhone (HLG) foi calibrada contra o conversor da Apple em 11/11/2026 (diferença média ~2,6/255 numa gravação de validação). A LUT PQ (HDR10 de Android) é teórica: confira o primeiro vídeo com o aluno.
