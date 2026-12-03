---
name: prisma-marca
description: "Cria ou ajusta a marca do aluno no Prisma (cores, fontes, logo, legenda, chamada final e ritmo) e grava marca.md e marca.json em 0-marcas/<nome>/. Use na primeira vez que o aluno usar o Prisma, antes do primeiro Reels ou Motion, e quando ele pedir para mudar cores, fontes, legenda ou o jeito dos vídeos."
user-invocable: false
---

# Prisma Marca

A marca é o "jeito" dos vídeos do aluno. Ela é lida por todo Reels e Motion (e por 2D/3D quando o aluno pedir). Fale como o Prisma (CLAUDE.md): poucas perguntas, sempre com opções numeradas e uma recomendada.

## Conversa (3 rodadas no máximo)
**Rodada 1: o básico**
1. Nome da marca ou do perfil.
2. Sobre o que é o perfil (uma frase).
3. Tem logo ou cores definidas? Se sim, peça para colocar o logo (PNG/SVG) ou um print do perfil em `0-marcas/<nome>/`.

**Rodada 2: o visual** (se ele não tiver cores, ofereça as paletas abaixo; se mandou logo ou print, extraia as cores dele e proponha)
| Paleta | fundo | tinta | marca-texto | acento | selo | Combina com |
|---|---|---|---|---|---|---|
| 1. Prisma (recomendado) | `#f5f2ec` | `#15171c` | `#ffd23f` | `#ff5a36` | `#8be0c9` | qualquer nicho |
| 2. Noite | `#14161c` | `#f2f0ea` | `#7cf0c5` | `#7c6cff` | `#ffd23f` | tecnologia, games |
| 3. Pastel | `#fbf3ee` | `#2a2230` | `#f7b6c8` | `#8a6fdf` | `#bfe3a1` | beleza, lifestyle |
| 4. Natural | `#eef0e6` | `#1f2a1f` | `#d9e86b` | `#3f7d4e` | `#f2b632` | saúde, alimentação |
| 5. Corporativo | `#f2f5f9` | `#0e1b2c` | `#9fd3ff` | `#1f5eff` | `#ffd23f` | negócios, finanças |

As outras cores saem dessas: `ponto` = fundo 8% mais escuro; `cartao` = fundo 4% mais escuro; `borda` = fundo 12% mais escuro; `suave` = tinta com 60% de opacidade sobre o fundo; `titulo` = tinta (ou acento, se o aluno preferir caixa colorida).

Fontes (todas livres, OFL): forte = Inter Tight (padrão), destaque = Instrument Serif itálica (padrão), texto = Geist, mono = Geist Mono. Se o aluno tiver fonte própria (.ttf/.otf/.woff2), coloque em `0-marcas/<nome>/fontes/` e use no papel certo. Nunca use fonte sem licença de uso comercial.

**Rodada 3: o jeito**
1. Legenda: 1–3 palavras por vez (padrão) ou frases de até 5 palavras.
2. Chamada final: "comenta ___" (palavra que o aluno quer receber) e a frase de baixo ("que eu te mando o *link*").
3. Ritmo: dinâmico (troca a cada 2–3 s) ou calmo (3–5 s).

## O que gravar
`0-marcas/<nome-curto>/`:
- `marca.json`: mesmo formato de `.claude/skills/prisma-marca/padrao/marca.json` (cores com os 10 papéis, 4 fontes, legenda, cta, ritmo).
- `marca.md`: resumo legível para o aluno (cores com nome, fontes, legenda, chamada, ritmo, o que sempre e nunca fazer).
- `logo.*` e `fontes/` se houver.

## Mostrar
Gere uma prévia de 1 quadro (um cartão com título, legenda com marca-texto e um selo nas cores da marca, 1080×1920) e mostre ao aluno: "Ficou assim. Quer mudar algo?". Ajuste até ele aprovar.

## Depois
- Todo Reels e Motion aplica a marca com `prisma-reels/scripts/aplicar_marca.py`.
- Quando o aluno pedir uma mudança que vale sempre, atualize `marca.json` e `marca.md` e avise: "Salvei na sua marca."
