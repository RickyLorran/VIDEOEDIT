# Receitas das peças do estilo

Todas usam o kit (`base.ts`, `ui.tsx`). `t = useT()` é o tempo absoluto em segundos; `w(n, i)` é o início da palavra.
Os textos dos exemplos são só marcadores: troque pelo roteiro do vídeo.

## Índice
1. Montagem com whip
2. Número que rola com borrão vertical
3. Elemento de interface que reage à palavra (riscar, mensagem, selo)
4. Logo revelado por círculo
5. Celular resolvendo a dor em etapas
6. Três batidas (e a palavra que racha)
7. Virada: congela e separa em camadas 3D
8. Camadas viram composição de edição

---

## 1. Montagem com whip

```tsx
<AbsoluteFill style={{background: '#000'}}>
  <Cena id="c1" de={0} ate={corte(1)} whipIn={false}><Cena1 /></Cena>
  <Cena id="c2" de={corte(1)} ate={corte(2)}><Cena2 /></Cena>
  {/* cena antes do logo: sem whipOut, o círculo cobre */}
  <Cena id="c3" de={corte(2)} ate={inicioCirculo + 0.4} whipOut={false}><Cena3 /></Cena>
  <Cena id="logo" de={inicioCirculo} ate={corte(4)} whipIn={false}><Logo /></Cena>
  ...
  <Grao forca={0.09} />
  {comAudio && <Audio src={staticFile(`${PASTA}/mix.wav`)} />}
</AbsoluteFill>
```
`Cena` sobrepõe as duas cenas por `WH` = 0,12 s de cada lado do corte e aplica um borrão horizontal (filtro SVG) proporcional à velocidade. `id` precisa ser único.

## 2. Número que rola com borrão vertical

```tsx
export const Rolo: React.FC<{id: string; d: number; t0: number; t1: number; size: number}> = ({id, d, t0, t1, size}) => {
  const t = useT();
  const N = 24;
  const pos = (tt: number) => eout(faixa(tt, t0, t1)) * (N - 1);
  const p = pos(t);
  const v = Math.abs(pos(t + 1 / FPS) - p) * size;
  const b = clamp(v * 0.33, 0, 46);
  return (
    <div style={{position: 'relative', height: size, overflow: 'hidden', display: 'inline-block'}}>
      {b > 0.5 && <Borrao id={id} y={b} />}
      <div style={{transform: `translateY(${r(-p * size)}px)`, filter: b > 0.5 ? `url(#${id})` : undefined}}>
        {Array.from({length: N}, (_, k) => <div key={k} style={{height: size, lineHeight: `${size}px`}}>{(d + k + 1 - N + 40) % 10}</div>)}
      </div>
    </div>
  );
};
// uso: um Rolo por dígito, o último para no impacto (tremor de tela + flash do Chapado + efeito "impacto")
<Rolo id="r1" d={6} t0={0.45} t1={1.05} size={330} />
<Rolo id="r2" d={0} t0={0.45} t1={1.18} size={330} />
<Rolo id="r3" d={0} t0={0.45} t1={1.30} size={330} />
```
Tremor de tela no pouso: `sin(t*90)*10*(1 - faixa(t, pouso, pouso+0.35))` no `translate` da cena.

## 3. Elemento de interface que reage à palavra

- **Riscar** (ex.: uma opção ruim): um `<path>` SVG com `strokeDasharray`/`strokeDashoffset` animado de 0 a 1 em 0,22 s a partir da palavra. Depois o cartão sacode por 0,3 s e aparece um alerta curto. Efeito "risco".
- **Mensagem num grupo**: os três pontinhos de digitação aparecem antes, a bolha entra com `eback` (transformOrigin no canto do rabicho) e toca "notificacao". Um selo de tempo que avança ("há 1 hora" → "há 1 dia" → "há 3 dias") rende humor com o efeito "relogio".
- **Selo de valor** (pílula de vidro escuro sobre o chapado), entrando com `eback` logo depois do objeto.
- Objeto pequeno que "pula" na tela: `mola(t, w(n,i), 260, 12)` no `scale`, com efeito "pop".

## 4. Logo revelado por círculo

```tsx
const raio = eio(faixa(t, inicio, inicio + 0.38)) * 1400;   // 1150 no horizontal
<AbsoluteFill style={{clipPath: `circle(${r(raio)}px at ${W/2}px ${H/2}px)`}}>
  <Chapado />
  {/* ícone cai quicando (bounce), com brilho diagonal passando por cima */}
  {/* "Conheça o" pequeno + nome enorme letra a letra (eback, 45 ms entre letras) */}
</AbsoluteFill>
```
Efeitos: "whoosh" no início do círculo e "brilho" no nome.

## 5. Celular resolvendo a dor em etapas

```tsx
<Celular x={...} y={...} h={...} moldura="06-celular.png" rotY={r((1 - ent) * -25 - 4)} flut={Math.sin(t * 2) * 8 + (1 - ent) * 200}>
  <div style={{position: 'absolute', inset: 0, transform: `translateX(${r(-d2 * 557)}px)`}}><Tela1 t={t} /></div>
  {t >= fase2 && <div style={{position: 'absolute', inset: 0, transform: `translateX(${r((1 - d2) * 557 - d3 * 557)}px)`}}><Tela2 t={t} /></div>}
  {t >= fase3 && <div style={{position: 'absolute', inset: 0, transform: `translateX(${r((1 - d3) * 557)}px)`}}><Tela3 t={t} /></div>}
</Celular>
```
- As telas são HTML em coordenadas 557 x 1235, com Inter, cartões brancos com raio 22 e sombra leve, e avatares com a inicial do nome.
- Cada etapa começa na palavra que a anuncia (`fase = w(n,i) - 0.1`) e desliza em 0,22 s. O título da cena troca junto (um `Titulo` por etapa, com `tSai`).
- Microinterações: visor com cantos pulsando e linha de leitura, flash branco e "camera" na palavra; toques com anel que expande e "toque"; status "pendente" virando "pago" um a um (90 ms) e "sucesso" mais "caixa" no fecho.
- O personagem troca de expressão na etapa final: o anterior sai em 0,14 s (`tSai`) e o novo entra quicando.

## 6. Três batidas (e a palavra que racha)

Em `Chapado`, cada palavra aparece no centro na hora exata: escala de 1,55 para 1 em 0,2 s (`eout`), flash do fundo, tremor curto e efeito "batida". A anterior some no corte seco. Três pontinhos embaixo marcam 1/2/3.
Tamanhos que couberam: vertical 158/205/230 px; horizontal 230/280/300 px.
Para "rachar" a última palavra, use dois `<span>` que se afastam e giram ±4°, com um zigue-zague SVG na cor escura entre eles. Não use `clip-path` (ver Armadilhas no SKILL.md).

## 7. Virada: congela e separa em camadas 3D

- `tc = Math.min(t, tCongela)`: tudo que flutua passa a usar `tc` (o `Personagem` aceita `congela`). Efeito "disco" (arranhão) na palavra da virada e um leve *push* da câmera (escala 1→1,05) em direção ao personagem.
- O mundo é um `div` com `transformStyle: 'preserve-3d'`, dentro de um contêiner com `perspective: 2600`. Ele tem 4 camadas (fundo, interface, personagem, texto), cada uma um `div` do tamanho da tela com `translateZ`.
- Na palavra-chave: `ex = eio(faixa(t, w(n,i)-0.05, +0.85))` → escala 0,56–0,6, `rotateX` 12–15°, `rotateY` −30 a −33°. Os `translateZ` vão a −420 (fundo), −110 (interface), +170 (personagem) e +430 (texto). Fundo de mesa escura (#100E17 com grade de pontos e brilho na cor de destaque) entra junto. Efeito "camadas".
- Cada camada ganha um contorno tracejado e uma etiqueta em JetBrains Mono (TEXTO amarelo `#FFD84D`, PERSONAGEM laranja `#FF8A5B`, INTERFACE azul `#4FB3FF`, FUNDO lilás `#B69CFF`).
- A camada de texto ganha uma placa branca (opacidade 0,92 × separação), senão o texto escuro some no fundo escuro.

## 8. Camadas viram composição de edição

- As camadas voltam a 0 em Z e a rotação zera. O mundo encolhe para escala 0,42 e sobe, virando a "prévia" com moldura.
- Embaixo entra uma linha do tempo com as faixas Texto, Personagem, Interface, Fundo e Voz. Os blocos usam os tempos reais das cenas e a forma de onda é feita a partir das palavras reais. A agulha mostra o tempo atual do próprio vídeo, e o código de tempo no cabeçalho também.
- Quando a narração nomeia a ferramenta, o logo real e o nome saem pequenos da barra de título e crescem até o centro. O editor recua para cerca de 16% de opacidade, um brilho suave acompanha, e a frase de apoio entra embaixo. Efeito "brilho".
