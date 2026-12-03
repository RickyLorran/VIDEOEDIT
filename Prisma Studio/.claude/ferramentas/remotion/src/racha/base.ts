// "Racha": anúncio de um app que não existe. Base de tempo, cores e curvas.
// Tudo determinístico (sem Math.random). Tempos em segundos, vindos do faster-whisper (palavras.json).
import P from './palavras.json';

export const FPS = 60;
export const W = 1080;
export const H = 1920;
export const DUR = Math.ceil(P.duration * FPS);

export const COR = '#6B3BF5';
export const COR_ESC = '#4A1FD0';
export const COR_CLARA = '#EEE8FF';
export const TINTA = '#17122B';
export const CINZA = '#6E6886';
export const CREME = '#F5EFE4';
export const VERDE = '#1FB86A';
export const VERMELHO = '#E5484D';

// início da palavra i da frase n (0-based)
export const w = (n: number, i: number): number => P.phrases[n].words[i].s;

// arredonda transformações para 2 casas
export const r = (n: number) => Math.round(n * 100) / 100;
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const faixa = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const eio = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const eout = (x: number) => 1 - Math.pow(1 - x, 3);
export const ein = (x: number) => x * x * x;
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
// mola amortecida, 0 -> 1 com sobra
export const mola = (t: number, t0: number, k = 190, d = 13) => {
  const x = t - t0;
  if (x <= 0) return 0;
  const om = Math.sqrt(k), z = d / (2 * om), od = om * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * om * x) * (Math.cos(od * x) + ((z * om) / od) * Math.sin(od * x));
};

// Cortes entre cenas (um pouco antes da primeira palavra de cada frase)
export const C = {
  c1: w(1, 0) - 0.14, // 1 -> 2a
  c2: w(1, 4) - 0.12, // 2a -> 2b
  circ: w(2, 0) - 0.3, // círculo violeta do logo
  c4: w(3, 0) - 0.13, // logo -> celular
  c5: w(4, 0) - 0.12, // celular -> três palavras
  c6: w(5, 0) - 0.12, // três palavras -> apresentação
  mas: w(6, 0), // congela
  explode: w(6, 3) - 0.05, // camadas 3D
  edita: w(7, 0) - 0.08, // composição de edição
  prisma: w(7, 7), // nome Prisma em destaque
  c7: w(8, 0) - 0.13, // edição -> três passos
  c8: w(9, 0) - 0.13, // passos -> final
  fim: P.duration,
};
export const WH = 0.12; // meia janela do whip

export const PALAVRAS = P;
