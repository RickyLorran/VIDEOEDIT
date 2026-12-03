---
name: prisma-voz
description: "Clona a voz do aluno e narra roteiros com ela, no próprio computador (VoiceStudio, Mac Apple Silicon e Windows), com tempos por palavra para a legenda. Use quando o aluno pedir para clonar a voz, narrar um texto, gravar a narração de um vídeo ou trocar a voz de um vídeo."
user-invocable: false
---

# Prisma Voz

Fale como o Prisma (CLAUDE.md). Só clone a voz do próprio aluno ou de quem autorizou por escrito.

## Fonte de voz (em ordem)
1. **Voz clonada do aluno no VoiceStudio** (local, sem custo por uso). Padrão.
2. **Gravação do próprio aluno** (`1-brutos/` ou `2-minha-voz/`): sempre que ele preferir gravar.
3. **ElevenLabs** só se o aluno tiver conta e pedir (chave pela variável `ELEVENLABS_API_KEY`, nunca colada no chat nem salva em arquivo).

## Motor de voz e licença (importante para quem vende)
O VoiceStudio é livre (AGPL), mas **cada modelo de voz tem a própria licença**:
| Motor | Português | Clona | Licença do modelo | Uso comercial do áudio |
|---|---|---|---|---|
| PocketTTS (Kyutai) | sim (`portuguese`) | sim | CC-BY 4.0 | permitido, com crédito ao Kyutai |
| VoxCPM2 | a confirmar no teste | sim | Apache-2.0 | permitido |
| MOSS-TTS-Nano | a confirmar no teste | sim | Apache-2.0 | permitido |
| OmniVoice (padrão do app) | sim | sim | **CC-BY-NC** | **não comercial** |

Para vídeos de quem vende algo, **não use o OmniVoice**. Use PocketTTS, VoxCPM2 ou MOSS-TTS-Nano (o que soar melhor no teste com a voz do aluno). A licença de cada modelo é aceita pelo próprio aluno dentro do app VoiceStudio (Model Manager); nunca aceite por ele.

## Primeira vez (clonar)
0. **VoiceStudio instalado?** Ele não vem na instalação inicial. Se faltar, avise ("Vou instalar o programa de voz, leva uns minutos") e rode `bash .claude/ferramentas/instalar/instalar-mac.sh voz` (Mac) ou `powershell -ExecutionPolicy Bypass -File .claude\ferramentas\instalar\instalar-windows.ps1 -Voz` (Windows).
1. Peça 1 minuto de voz em `2-minha-voz/`: lendo um texto natural, lugar silencioso, celular a um palmo da boca, sem música. Dê o texto para ler (3–4 frases variadas, com pergunta e exclamação).
2. Confira: `uv run --project .claude/ferramentas python .claude/ferramentas/voz/voz.py status` (abre o app se estiver fechado).
3. Se o motor escolhido não estiver instalado: oriente o aluno a abrir o VoiceStudio → Models → instalar o motor → aceitar a licença. Espere ele confirmar.
4. Clone: `uv run --project .claude/ferramentas python .claude/ferramentas/voz/voz.py clonar --nome "<Nome do aluno>" --amostra 2-minha-voz/<arquivo> --texto "<o que foi lido>"`.
5. Teste com uma frase do nicho dele e mostre: "Ficou parecida? 1. Sim 2. Quero regravar a amostra".

## Narrar um roteiro
1. Escreva `scripts/falas.json`: `[{"id": "l1", "texto": "..."}, ...]`, uma fala por ideia (até ~15 palavras).
2. Gere: `uv run --project .claude/ferramentas python .claude/ferramentas/voz/voz.py falar --voz "<Nome>" --modelo <motor> --roteiro scripts/falas.json --pasta assets/voz`.
3. Tempos por palavra: `npx --yes hyperframes@0.9.30 transcribe assets/voz/l1.wav --model medium --language pt --json` (salve como `assets/voz/l1-palavras.json` no formato `[{text,start,end}]`).
4. Acerte pelo som (legenda nunca atrasada): `uv run --project .claude/ferramentas python .claude/ferramentas/legenda/alinhar.py <projeto>`.
5. Ouça as palavras difíceis (nomes, siglas, números): se a pronúncia sair errada, reescreva só no texto falado (ex.: "Claude" → "Clód") e gere de novo.

## Mac e Windows
- Mac: só Apple Silicon roda os motores locais. Mac Intel: use a gravação do aluno ou a ElevenLabs.
- Windows: placa NVIDIA acelera; sem placa, prefira PocketTTS ou MOSS-TTS-Nano (rodam em CPU).
- O app precisa estar aberto (o `voz.py` abre sozinho e espera até 90 s).

## Situação (11/11/2026)
VoiceStudio 0.5.7 instalado e com a API local respondendo no Mac do autor. Clonagem e narração ainda **não testadas** (aguardando a amostra de voz do autor e a escolha do motor com licença comercial).
