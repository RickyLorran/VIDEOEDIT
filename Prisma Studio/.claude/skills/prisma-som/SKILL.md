---
name: prisma-som
description: "Cria o som completo de um vídeo do Prisma (efeitos sonoros, passos e foley, transições, ambiente, trilha e mixagem final) com cada som no quadro exato da ação, e confere o resultado ouvindo com o Earshot. Use sempre no fim de Motion, 2D e 3D, em Reels quando combinar, e quando o aluno pedir efeitos sonoros, sons, trilha, música de fundo ou \"deixar o som mais profissional\"."
user-invocable: false
---

# Prisma Som

Som é metade do vídeo. Siga as regras de comportamento do `CLAUDE.md`: decida sozinho e não explique ferramentas.

## Quem faz cada camada
| Camada | Fonte padrão | Na conta do autor (por enquanto) |
|---|---|---|
| **Voz** | Só voz: `prisma-voz` (VoiceStudio, voz clonada do aluno) | ElevenLabs |
| **Transições, brilhos, impactos, risers, interface, texto** | Banco do Earshot (252 sons gerados por código) | igual |
| **Passos e foley de material** (folhas, terra, papel, madeira) | Kit de fatias de uma gravação realista (`fatiar.py`) | Gravação gerada na ElevenLabs e depois fatiada |
| **Ambiente** (mata, cidade, sala) | Gravação em loop | ElevenLabs (efeito sonoro com `loop`) |
| **Música** | Trilha **original composta pelo Prisma** com instrumentos reais CC0 (VCSL, VSCO 2 CE): `"musica": {"compor": {"estilo": "tenso"}}` no `som.json`. Estilos: tenso, alegre, comedia, documentario, epico, reflexivo | igual (ElevenLabs só se o autor quiser) |

## Ferramentas (em `.claude/ferramentas/som/`)
- `som.py <projeto>`: lê `scripts/som.json` e grava `assets/mix.wav` (−14 LUFS, pico −1,5 dB) e os stems em `renders/stems/`. Tipos de som:
  - `earshot:<id>`: banco do Earshot (`earshot sfx list`)
  - `kit:<pasta>`: uma fatia sorteada, com variação de tom e volume
  - `arquivo:<wav>`: arquivo pronto, com recorte opcional
  - `foley:<nome>`: gerado só por código; serve só para estalos curtos
- `uv run --project .claude/ferramentas python .claude/ferramentas/som/fatiar.py <gravação> <pasta>`: transforma uma gravação de passos ou foley num kit de fatias.
- Cada som é colocado pelo **impacto**: o pico do som cai no tempo do evento.

## Fluxo
1. **Paleta.** Escolha os materiais do mundo do vídeo e só use sons desses materiais. Floresta: folhas secas, terra, galhos, vento. Escritório: papel, madeira, teclado. Interface: cliques, pops, whooshes. Tudo deve soar como o mesmo lugar.
2. **Eventos da animação.** Toda ação visível vira um evento com tempo exato, que sai do próprio código da cena e nunca é digitado a olho. Passos saem da fase de cada perna. Pan sai da posição na tela, e o volume sai da distância até a câmera. Exemplo: `prisma-3d/base-natureza/scripts/eventos.mjs`.
3. **Kits.** Para passos e materiais granulares, gere ou obtenha uma gravação realista de 5–10 s e fatie com `fatiar.py`, usando fatias **longas** (0,6–0,7 s) para folhas, cascalho e neve. Bicho menor usa `tom` de 1,2 a 1,4 e `dur` de cerca de 0,4.
4. **`som.json`.** Liste voz, música, ambiente, `incluir` (eventos gerados) e os eventos fixos (transições e acentos).
5. **Mixar:** `uv run --project .claude/ferramentas python .claude/ferramentas/som/som.py 5-projetos/<projeto>`.
6. **Ouvir com o Earshot** (obrigatório antes de entregar):
   - `earshot describe <stem ou trecho>`: confere se cada camada soa como deveria.
   - `earshot match <arquivo> "<o que deveria ser>" "<o que não pode ser>"`: teste de escolha forçada, por exemplo "passos em folhas" contra "bateria".
   - `earshot timeline assets/mix.wav`: volume, buracos, acentos e seções.
   - Ajuste e repita até cada som ter a leitura certa.
7. **Renderizar** o vídeo com o `mix.wav` novo.

## Regras de som
- **Cada ação visível tem um som:** pousos, passos, viradas de página, cliques, quedas, poses.
- **Três camadas:** ambiente contínuo, efeitos ligados às ações e música. A música abaixa sob a voz (9 dB por padrão).
- **A voz sempre na frente (obrigatório):** durante qualquer fala, música + efeitos ficam pelo menos ~9–10 dB abaixo da voz (RMS) e nenhum pico de efeito passa o pico da voz. O `som.py` já abaixa os efeitos sob a fala (`efeitos_abaixa`, 6 dB); meça cada fala pelos stems antes de entregar. Impacto grande em cima de uma fala: baixe o impacto, não a voz.
- **Gancho limpo:** nos primeiros 3 s, poucos sons (passos baixos e no máximo um acento), música baixa e nada de impactos e whooshes empilhados. O autor reprovou um gancho com som mais alto que a voz (11/11/2026).
- **Níveis em relação à voz:** foley de −11 a −16 dB, transições de −6 a −13 dB, música −12 dB, ambiente −20 dB.
- **Dois silêncios:** pelo menos dois quase-silêncios antes de uma virada ou da piada. O primeiro som depois do silêncio é um dos mais importantes do vídeo.
- **Som como transição:** todo corte de cena tem um som que o esconde (folhagem, chicote, crescendo, sopro). O som começa antes do corte e o pico cai no corte.
- **Variação:** nunca repita a mesma amostra em sequência. Kits e sementes diferentes fazem isso sozinhos.
- **Final:** a música pode sair depois da última fala para deixar um silêncio cômico ou um respiro.

## O que já foi medido (10/11/2026)
- Passos em folhas gerados só por código (ruído filtrado) foram ouvidos pelo Earshot como "caixa de bateria" ou "chimbal" nas 48 variações testadas. **Não use foley sintético para passos.**
- Fatias curtas (< 0,3 s) de gravação real também soaram como chimbal. Fatias de 0,65 s soaram como "andando em folhas secas".
- No vídeo do veado, o trecho de passos (13–18 s) foi lido como "andando em folhas secas" (z +3,7), com 98% contra "bateria" na escolha forçada.
- As leituras do Earshot são estimativas de modelos de áudio, não audição humana. Quando possível, o autor ou o aluno ouve antes de publicar.

## Créditos
O método de eventos, paleta e camadas foi adaptado da LemoLab (Lemo-Opuscar: DIRECTOR.md §6, TECHNIQUE.md §6 e `core/audio/sfx.py`; código MIT, © 2026 LemoLab). O banco de efeitos e a escuta vêm do Earshot (MIT, © 2026 Leon Lin). O sequenciador das trilhas (`musica/sampler.py`) é da LemoLab (MIT); os instrumentos são VCSL e VSCO 2 CE (Versilian Studios, CC0).
