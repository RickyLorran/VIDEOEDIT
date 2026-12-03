# Teste do Prisma no Windows (do zero)

Objetivo: ver se um aluno com Windows consegue instalar e fazer um vídeo de cada tipo seguindo só o Prisma. Anote **onde travou**, **a mensagem de erro** (print) e **quanto tempo levou** cada etapa.

## 0. Antes
- Windows 10 ou 11, com pelo menos **15 GB livres** e internet.
- Instale o **Claude** para Windows (app da Anthropic) e entre na sua conta. Vamos usar a aba **Code** (Claude Code).
- Descompacte este ZIP numa pasta simples, por exemplo `C:\Users\<você>\Documents\Prisma Studio` (evite a Área de Trabalho sincronizada com OneDrive).

## 1. Abrir o Prisma
- No app Claude → **Code** → abrir a pasta **Prisma Studio** (a que tem o `CLAUDE.md`).
- Digite `/` e confira se aparecem os comandos: `/prisma`, `/reels`, `/motion`, `/2d`, `/3d`, `/voz`, `/som`, `/marca`, `/estilo`, `/ajustar`, `/semana`, `/instalar`, `/ajuda`.
- Digite `/prisma`. Ele deve se apresentar como **Prisma**, falar em português simples e perguntar com opções numeradas.

## 2. Instalar
- Digite `/instalar`. O Prisma deve rodar a checagem e depois o instalador do Windows (`winget` instala Node, ffmpeg e uv; depois Earshot, HyperFrames, Remotion, instrumentos e VoiceStudio).
- Se pedir para **fechar e abrir o terminal**, feche o app Claude, abra de novo e rode `/instalar` outra vez.
- **Me traga:** o resultado final da checagem (a lista com ✓ e ✗) e o tempo total.
- Se quiser rodar na mão (PowerShell, dentro da pasta Prisma Studio):
  `powershell -ExecutionPolicy Bypass -File .claude\ferramentas\instalar\instalar-windows.ps1`

## 3. Um vídeo de cada tipo
1. `/marca`: crie uma marca qualquer (pode mandar um logo ou escolher uma paleta).
2. `/reels`: coloque um vídeo gravado no celular (30–60 s, você falando) em `1-brutos\` e peça para editar. Confira a **cor** (não pode ficar lavada) e a **legenda** (no tempo da fala).
3. `/motion`: peça "um anúncio de um app fictício" (sem referência, deve sair no estilo Racha).
4. `/2d`: peça uma animação curta com bonecos palito.
5. `/3d`: peça uma animação curta com um personagem.
6. `/voz` (opcional): grave 1 minuto em `2-minha-voz\` e peça para clonar. O app VoiceStudio vai pedir para você aceitar a licença do modelo de voz.

Para cada um, observe: o Prisma perguntou sobre **ideia, identidade visual e referência** antes de começar? Mostrou prévia e perguntou "posso finalizar?"? O vídeo saiu em `6-prontos\`?

## 4. Me devolva
- Prints dos erros (ou copie o texto).
- O resultado da checagem do `/instalar`.
- Os vídeos de `6-prontos\` (ou 3 prints de cada).
- O que foi confuso para você como "aluno".
