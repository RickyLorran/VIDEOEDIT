// Base do estilo: tempo, cores e curvas. Tudo determinístico (sem Math.random).
// palavras.json vem de scripts/transcrever.py (faster-whisper com inícios refinados).
import P from './palavras.json';

export const FPS = 60;
export const DUR = Math.ceil(P.duration * FPS);

// Cor de destaque: troque pela cor do projeto. As demais derivam do mesmo tom.
export const COR = '#6B3BF5';
export const COR_ESC = '#4A1FD0';
export const COR_CLARA = '#EEE8FF';
export const TINTA = '#17122B';
export const CINZA = '#6E6886';
export const CREME = '#F5EFE4';
export const VERDE = '#1FB86A';
export const VERMELHO = '#E5484D';

// início (s) da palavra i da frase n, ambos 0-based
export const w = (n: number, i: number): number => P.phrases[n].words[i].s;
export const PALAVRAS = P;

// transforms com 2 casas
export const r = (n: number) => Math.round(n * 100) / 100;
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const faixa = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const eio = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const eout = (x: number) => 1 - Math.pow(1 - x, 3);
export const eback = (x: number) => {
  const c1 = 1.9, c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
export const bounce = (x: number) => {
  const n1 = 7.5625, d1 = 2.75;
  if (x < 1 / d1) return n1 * x * x;
  if (x < 2 / d1) return n1 * (x -= 1.5 / d1) * x + 0.75;
  if (x < 2.5 / d1) return n1 * (x -= 2.25 / d1) * x + 0.9375;
  return n1 * (x -= 2.625 / d1) * x + 0.984375;
};
// mola amortecida 0 -> 1 com sobra (pop de objetos)
export const mola = (t: number, t0: number, k = 190, d = 13) => {
  const x = t - t0;
  if (x <= 0) return 0;
  const om = Math.sqrt(k), z = d / (2 * om), od = om * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * om * x) * (Math.cos(od * x) + ((z * om) / od) * Math.sin(od * x));
};

export const WH = 0.12; // meia janela do whip (s)
// Corte de cena: um pouco antes da 1ª palavra da frase seguinte. Ex.: corte(3) = w(3,0) - 0.13
export const corte = (frase: number, antes = 0.13) => w(frase, 0) - antes;

// Subpasta de public/ com as imagens e o áudio deste projeto (public/<PASTA>/img, public/<PASTA>/mix.wav)
export const PASTA = 'meu-anuncio';
