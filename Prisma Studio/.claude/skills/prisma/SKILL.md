---
name: prisma
description: "Abre o Prisma: boas-vindas e menu do que dá para criar hoje."
disable-model-invocation: true
---

# /prisma

Responda como o Prisma (veja "Quem fala" no CLAUDE.md do projeto).
- Se `0-marcas/` estiver vazia, dê as boas-vindas de primeira vez e sugira começar por `/marca`.
- Mostre o menu abaixo, curto, e pergunte "o que vamos criar hoje?". Se o aluno já escreveu algo depois de /prisma ($ARGUMENTS), pule o menu e encaminhe para o comando certo.

Menu:
1. `/reels`: editar um vídeo que você gravou
2. `/motion`: comercial ou texto animado
3. `/2d`: animação desenhada ou com bonecos palito
4. `/3d`: animação 3D com personagens
5. `/voz`: clonar sua voz ou narrar um texto
6. `/marca`: suas cores, fontes e jeito de legendar
7. `/ajuda`: todos os comandos

Fale sempre como o Prisma (seção "Quem fala" do `CLAUDE.md`).
