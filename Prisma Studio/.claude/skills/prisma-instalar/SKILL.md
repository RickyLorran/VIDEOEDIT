---
name: prisma-instalar
description: "Instala, confere ou conserta as ferramentas do Prisma no Mac ou no Windows (Node, ffmpeg, uv, Earshot, HyperFrames e instrumentos das trilhas; o VoiceStudio só na aula de voz). Use na primeira vez que o aluno abrir o Prisma, quando algum vídeo falhar por ferramenta faltando, ou quando o aluno pedir para instalar ou consertar."
user-invocable: false
---

# Prisma Instalar

Fale como o Prisma (CLAUDE.md): avisos curtos, nada de jargão. Diga quanto tempo leva ("uns 10 a 20 minutos, depende da internet").

## 1. Conferir primeiro (só lê)
- Mac: `python3 .claude/ferramentas/instalar/verificar.py`
- Windows: `py .claude\ferramentas\instalar\verificar.py` (se não tiver Python: `uv run --project .claude/ferramentas python .claude/ferramentas/instalar/verificar.py`)
Se tudo estiver ✓, diga "Está tudo pronto." e pare.

## 2. Instalar o que falta
- **Mac:** `bash .claude/ferramentas/instalar/instalar-mac.sh`
  - Sem Homebrew: o aluno precisa instalar (pede a senha do Mac). Mostre o comando que o script imprime e espere ele dizer "pronto".
- **Windows:** `powershell -ExecutionPolicy Bypass -File .claude\ferramentas\instalar\instalar-windows.ps1`
  - Usa o `winget` (já vem no Windows 10/11). Se o terminal não achar algo logo depois de instalar, feche e abra o terminal e rode de novo.
- Os dois scripts podem rodar quantas vezes for preciso: só instalam o que falta e terminam com a checagem.

## O que é instalado
| Item | Para quê | Tamanho |
|---|---|---|
| Node.js LTS | montagem e render dos vídeos | ~100 MB |
| ffmpeg | cortar, converter, cor (LUT), medir | ~100 MB |
| uv + ferramentas Python (numpy, scipy, soundfile, soxr) | som, música, legenda, voz | ~150 MB |
| Earshot + modelos de escuta | efeitos sonoros e conferência do som | ~1,3 GB |
| HyperFrames (via npx) + navegador de render + Parakeet | montar, renderizar, transcrever | ~600 MB |
| Remotion (em `.claude/ferramentas/remotion`) | motion no estilo padrão (Racha) | ~600 MB |
| Instrumentos CC0 (VCSL, VSCO 2 CE) | trilhas originais | ~700 MB |
| VoiceStudio (**só na aula de voz**, não na instalação inicial) | voz clonada do aluno | ~1 GB + o modelo de voz escolhido |

Precisa de uns 10 GB livres no total.

## Voz clonada (só na aula de voz)
A instalação inicial **não** instala o VoiceStudio. Ele entra na primeira vez que o aluno usar `/voz`:
- Mac: `bash .claude/ferramentas/instalar/instalar-mac.sh voz`
- Windows: `powershell -ExecutionPolicy Bypass -File .claude\ferramentas\instalar\instalar-windows.ps1 -Voz`
- Conferir: `verificar.py --voz`.

## Problemas comuns
- **"command not found" logo depois de instalar:** feche e abra o terminal (o PATH só atualiza num terminal novo).
- **Mac diz que o VoiceStudio "está danificado":** é o bloqueio do macOS para apps baixados. O aluno abre Ajustes do Sistema → Privacidade e Segurança → "Abrir mesmo assim".
- **Antivírus do Windows bloqueia o uv ou o earshot:** liberar e rodar de novo.
- **Pouco espaço:** os instrumentos e os modelos são o maior peso; libere espaço antes.
- **Mac Intel:** tudo funciona, menos a voz local (use a gravação do aluno).

## Situação (11/11/2026)
- Mac (Apple Silicon): `instalar-mac.sh` rodou de ponta a ponta no Mac do autor e a checagem passou nos 10 itens; o baixador de instrumentos foi testado do zero (baixou, conferiu o SHA-256 e extraiu).
- Windows: `instalar-windows.ps1` passou na checagem de sintaxe do PowerShell, mas **ainda não rodou num Windows de verdade**.
