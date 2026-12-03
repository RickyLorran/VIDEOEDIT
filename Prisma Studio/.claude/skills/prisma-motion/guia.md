# Guia de motion do Prisma

Princípios tirados de 6 referências de motion (`Prisma Produção/motion/analises/`). Cinco delas são do mesmo formato e do mesmo criador; o que está marcado com ★ apareceu também numa segunda fonte. Não reproduza cores, nomes, bordões, personagens ou identidade das referências.

## 1. Formatos
| Formato | Para quê | Duração |
|---|---|---|
| **Comercial de dor → produto** | Vender um produto, serviço ou app (real ou fictício para post) | 25–40 s |
| **Filme de marca com linha condutora** | Apresentar uma marca, curso ou método como "um caminho" | 15–25 s |
| **Lista animada** | "3 erros", "5 ferramentas": um item por bloco | 20–40 s |

### Roteiro do comercial (ordem que funciona)
1. **Gancho em 2ª pessoa com uma cena comum** ("você abriu a fatura…").
2. **Escada de 3–5 absurdos com número**, do menor para o maior.
3. **Total** (por mês ou por ano) como clímax numérico.
4. **Virada:** "por isso a gente criou…" / "foi por isso que eu…" → **revelação em tela cheia** na cor de acento da marca, com o nome.
5. **Como funciona** em 1 frase, com a interface animada.
6. **Slogan em 3 batidas de uma palavra.**
7. **Chamada:** "comenta ___" com a lista de comentários se enchendo (ou o CTA da marca).
Evite o bordão "esse vídeo inteiro foi feito por IA" e nomes inventados terminados em "ô" (marca de outro criador).

## 2. Texto cinético (o texto é a fala)
- A frase entra **palavra a palavra no tempo da voz**, alinhada à esquerda, empilhando linhas. No motion, esse texto é a legenda (não duplique com legenda embaixo).
- Fonte `forte` (preta ou `tinta`) grande (88–104 px), até ~8 palavras por tela.
- **Palavra de emoção** em `destaque` itálica (ex.: "_nada._", "_quebrou_").
- **Palavra-chave** com marca-texto `marcatexto` atrás.
- Saída: a frase inteira some com desfoque (0,2–0,3 s) quando a próxima ideia começa.

## 3. Personagem por ideia
- Cada ideia tem **um objeto-personagem expressivo** do lado oposto ao texto (no vertical: abaixo e à direita).
- Fonte de personagens: emoji 3D da Microsoft (Fluent, licença MIT), baixados com `ferramentas/imagens/emoji.py`. Objeto da ideia (cartão, sacola, fone) + uma **reação** (rosto chorando, suando, comemorando) pequena colada nele.
- Entrada com `back.out(1.7)`, balanço contínuo leve, tremida no susto, pulo na comemoração.

## 4. Prova com interface ★
- Toda afirmação com número ganha um elemento de interface que a comprova: notificação, extrato/lista, recibo, chat, app no celular.
- Cards no estilo da marca (`cartao`, `borda`, sombra suave), com 1 som de "ding" na entrada.

## 5. Números como heróis ★
- Número grande ocupa meia largura; o **maior número vem por último** e rola como contador com desfoque até parar.
- Frações e progresso: "7/12" com barra segmentada.

## 6. Sem corte seco ★
- O fundo (cor `fundo` com um degradê suave) continua o vídeo todo; as ideias trocam por **saída com desfoque + entrada**.
- Só a **revelação** troca o fundo inteiro (cor `acento`), por 1–1,5 s.
- Filme de marca: uma **linha condutora** (traço de luz na cor de acento) percorre a tela e liga uma cena à outra; a câmera segue a ponta.

## 7. Som
- Voz na frente sempre (`prisma-som`). Música entra **depois do gancho** e sai antes da chamada final.
- "Ding" ou pop curto em cada card de interface; whoosh discreto na revelação; tecla em cada letra no "comenta".
- Trilha composta pelo Prisma: estilo `alegre` (produto) ou `comedia` (dor engraçada).

## 8. Vertical (1080×1920)
- Faixa livre de 250 px em cima e embaixo.
- Texto: x 90–990, y 420–1000. Personagem: y 1000–1450, à direita. Interface: perto do personagem, à esquerda ou sobrepondo levemente.
