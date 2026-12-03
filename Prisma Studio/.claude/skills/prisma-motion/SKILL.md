---
name: prisma-motion
description: "Cria anúncios e motion graphics (app ou produto real ou fictício, comercial, propaganda, promo, vinheta) no estilo padrão do Prisma, o estilo Racha: personagem 3D, interface clara, cor de destaque em blocos chapados, títulos grossos com uma palavra em destaque, cartões de vidro, grão, troca de cena com whip, celular resolvendo a dor ao vivo, logo revelado por círculo e três batidas. Usa a ideia, a identidade visual e as referências do aluno quando ele tiver. Use quando o aluno pedir comercial, anúncio, propaganda, vídeo de produto, motion ou vinheta, ou mandar narração e personagens 3D para virar anúncio."
user-invocable: false
---

# Prisma Motion

Fale como o Prisma (CLAUDE.md). **Passo 0 sempre:** `.claude/guias/ideia-identidade-referencia.md` (a ideia do aluno, a identidade visual dele e a referência, se houver).

## Qual estilo usar
1. **Aluno tem referência** (`4-estilos/` ou mandou uma): siga a estrutura e o ritmo dela, com a identidade dele.
2. **Sem referência: estilo Racha** (padrão do Prisma, aprovado pelo autor em 12/11/2026). Leia `estilo-racha/` desta skill:
   - `estilo-racha/references/cenas.md`: receitas com código de cada peça (whip, fundo claro, grão, vidro, personagem, título com destaque, número que rola, celular, logo por círculo, três batidas, virada em camadas 3D).
   - `estilo-racha/references/layouts.md`: medidas que funcionaram no vertical e no horizontal.
   - Exemplo completo (código, não conteúdo): `.claude/ferramentas/remotion/src/racha/` e `public/racha/`. Não reaproveite textos, nomes nem a chamada do Racha.
3. **Modo rápido** (só se o aluno pedir algo simples e rápido, sem personagem 3D próprio): montador por roteiro em HyperFrames, `node .claude/ferramentas/motion/montar.mjs <projeto>` (ver `guia.md`).

## O que pedir (com opções, no máximo 3 por vez; não invente)
1. **Formato:** vertical 1080×1920 (recomendado para Reels), horizontal 1920×1080 ou os dois.
2. **Narração:** arquivo de áudio ou o roteiro para gerar a voz (`prisma-voz`). A duração do vídeo é a da voz; nunca acelere a voz.
3. **Personagens e objetos 3D:** PNGs com fundo transparente (um por expressão ou situação), o ícone do app e, se houver, um mockup de celular. Sem personagens próprios: use emoji 3D da Microsoft (Fluent, MIT) com `.claude/ferramentas/imagens/emoji.py`, ou peça imagens geradas por IA ao aluno.
4. **Nome, dor e cor de destaque:** a cor vem da marca do aluno (`acento` do `marca.json`); sem marca, o roxo do estilo.
5. **Logos reais:** todo app ou ferramenta real citado aparece com o logo oficial, enviado pelo aluno. Nunca desenhe logo inventado de marca real. (No Mac dá para extrair o ícone de um app instalado com `iconutil`; no Windows, peça o arquivo.)

## Fluxo (Mac e Windows, de dentro de `Prisma Studio`)
1. **Espaço Remotion:** `.claude/ferramentas/remotion/` (já instalado pela `prisma-instalar`). Crie `src/<projeto>/` e `public/<projeto>/img/`. Copie `estilo-racha/kit/base.ts` e `kit/ui.tsx` para `src/<projeto>/`; em `base.ts` troque `PASTA` (= `<projeto>`) e as cores (`COR` = acento da marca; `COR_ESC`, `COR_CLARA` derivadas do mesmo tom; `TINTA` = tinta da marca). Fonte de títulos: Bricolage Grotesque 800; se a marca tiver fonte própria, troque o `loadFont` dos títulos no `ui.tsx`.
2. **Imagens:** `uv run --project .claude/ferramentas python .claude/skills/prisma-motion/estilo-racha/scripts/preparar_imagens.py <pasta_png> .claude/ferramentas/remotion/public/<projeto> .claude/ferramentas/remotion/src/<projeto>` (recorta pela transparência, grava `imagens.json`, gera o grão e folhas de conferência). Olhe as folhas.
3. **Tempos por palavra:** `uv run --project .claude/ferramentas python .claude/skills/prisma-motion/estilo-racha/scripts/transcrever.py <narracao.wav> .claude/ferramentas/remotion/src/<projeto>/palavras.json <roteiro.txt>` (roteiro com uma frase por linha). Confira as palavras depois de pausa longa.
4. **Cenas:** uma cena por frase, cada entrada presa a `w(frase, palavra)`; troca de cena com `<Cena>` (whip). Crie `src/<projeto>/Filme.tsx` e `src/<projeto>/composicoes.ts` exportando `COMPOSICOES` (ver `src/racha/composicoes.ts`), com `fps: 60` e o tamanho escolhido.
5. **Conferência:** dentro de `.claude/ferramentas/remotion`: `node registrar.mjs` e `node quadros.mjs <saida> 1.5,3.7,... <Composicao>`. Abra a `folha.png`: texto sobreposto, cortado na borda ou ilegível, mão do personagem cobrindo a interface. Corrija antes do render.
6. **Som:** o estilo é **narração + efeitos curtos, sem música** (se o aluno quiser música, componha com `prisma-som`). Efeitos: banco do Earshot (`earshot sfx render <id> -o public/<projeto>/sfx/<nome>.wav`) ou ElevenLabs (`estilo-racha/scripts/sfx.py`, chave pela variável `ELEVENLABS_API_KEY`). Escreva `eventos.json` (cada efeito preso a uma palavra, `"t": "w:frase:palavra"`) e mixe com `uv run --project .claude/ferramentas python .claude/skills/prisma-motion/estilo-racha/scripts/mixar.py <narracao.wav> <palavras.json> <eventos.json> <pasta_sfx> .claude/ferramentas/remotion/public/<projeto>/mix.wav`. Voz sempre na frente.
7. **Prévia:** 3 quadros (gancho, logo, final) → "posso finalizar?".
8. **Render:** dentro de `.claude/ferramentas/remotion`: `npx remotion render src/index.ts <Comp> "../../../6-prontos/<data>-<nome>.mp4" --codec=h264 --crf=18 --pixel-format=yuv420p --audio-codec=aac --audio-bitrate=256k --gl=angle` (60 fps, 1080×1920). Versão 4K só se o aluno pedir (`--scale=2 --crf=12`, arquivo de ~500 MB para 40 s). Rode em segundo plano; confira com `ffprobe` e olhe 3–4 quadros do arquivo final.

## Regras técnicas e armadilhas
Siga as do estilo (determinístico, transforms com 2 casas, tempo absoluto com `useT()`, área segura do vertical y≈230–1600, pontuação depois da pílula, camadas 3D sem `opacity`/`filter` no mundo 3D, selos cortados na borda, palavra "rachada" em dois `<span>`). Detalhes em `estilo-racha/references/cenas.md`.

## Situação (12/11/2026)
- Espaço Remotion do Prisma criado; o exemplo do Racha monta e gera quadros dentro dele. Neste Mac, os pacotes do Remotion vêm do estúdio do autor (link); nos alunos, a `prisma-instalar` roda `npm install` (~600 MB).
- `transcrever.py`, `preparar_imagens.py`, `mixar.py` e `sfx.py` adaptados para rodar por `uv` no Mac e no Windows (sem caminhos fixos). Windows não testado.
- Remotion: grátis para pessoas físicas e empresas de até 3 pessoas; empresas maiores precisam da licença da Remotion.
