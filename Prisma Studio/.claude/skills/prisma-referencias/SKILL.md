---
name: prisma-referencias
description: "Estuda um vídeo de referência que o aluno trouxe (link ou arquivo) e transforma o JEITO de fazer em um estilo reutilizável em 4-estilos/, sem copiar personagens, marcas ou conteúdo. Use quando o aluno mandar um vídeo dizendo 'quero assim', 'nesse estilo', 'igual a esse' ou pedir para criar um estilo."
user-invocable: false
---

# Prisma Referências

Fale como o Prisma (CLAUDE.md). Diga uma vez: "Eu copio o jeito de fazer (ritmo, câmera, cor, som), nunca personagens, marcas ou o conteúdo de outra pessoa."

## 1. Pegar o vídeo
- Arquivo: coloque em `3-referencias/`.
- Link de rede social: peça ao aluno para salvar o vídeo e colocar em `3-referencias/` (baixar de redes sociais pode violar os termos da plataforma; quem decide é o aluno).
- Só para estudo. O vídeo de referência nunca entra no vídeo do aluno.

## 2. Material bruto (Mac e Windows)
`uv run --project .claude/ferramentas python .claude/ferramentas/referencias/analisar.py 3-referencias/<video> 5-projetos/_referencias/<nome> --rajadas <t1> <t2>`

Gera folhas de contato (1 quadro/s), rajadas de movimento (8 quadros/s nos tempos pedidos), cortes, transcrição com tempos, leitura do som pelo Earshot e eventos (cortes, flashes, pausas). Olhe **todas** as folhas e pelo menos uma rajada no gancho, numa transição e no clímax.

## 3. Achados (formato obrigatório)
Para cada decisão do vídeo:
1. **Observação:** o que acontece e em que tempo.
2. **Efeito:** o que isso faz (clareza, ritmo, emoção, retenção).
3. **Princípio:** a regra reutilizável.
4. **Aplicação:** como o Prisma faz isso (Reels, Motion, 2D, 3D, som).
5. **Condições:** quando funciona e quando atrapalha.
6. **Confiança:** O (visto ou medido) ou I (inferência: "compatível com…").

Nunca afirme software, lente ou efeito sem evidência. O som é lido pelo Earshot: escreva "lido pelo Earshot", não "ouvido".

## 4. Salvar o estilo
`4-estilos/<nome-do-estilo>/estilo.md`:
- **Para que serve** (1 frase) e **tipo** (Reels, Motion, 2D ou 3D).
- **Ritmo:** duração média dos planos, onde acelera e onde respira.
- **Visual:** paleta (com códigos), tipografia, enquadramento, câmera, transições.
- **Legenda e textos:** tamanho, posição, quantas palavras, destaque.
- **Som:** música (estilo e volume em relação à voz), efeitos e onde caem.
- **Gancho e final:** como abre nos primeiros 3 s e como fecha.
- **Não copiar:** personagens, logos, bordões, nomes e motivos gráficos do criador original.
Mais `folha.jpg` (1 folha de contato reduzida) para lembrar visualmente.

## 5. Usar
Quando o aluno pedir um vídeo "no estilo X", leia `4-estilos/X/estilo.md` junto com a skill do tipo. A marca do aluno continua valendo (cores e fontes dele), salvo se ele pedir o contrário.
