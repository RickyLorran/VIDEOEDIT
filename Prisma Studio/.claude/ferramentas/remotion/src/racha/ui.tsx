// Peças comuns: fundos, grão, whip, personagem, título, vidro, celular, ícones.
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont as bricolage} from '@remotion/google-fonts/BricolageGrotesque';
import {loadFont as inter} from '@remotion/google-fonts/Inter';
import {loadFont as mono} from '@remotion/google-fonts/JetBrainsMono';
import {COR, COR_ESC, CREME, FPS, H, TINTA, W, WH, bounce, clamp, eback, eio, eout, faixa, lerp, r} from './base';

export const {fontFamily: TIT} = bricolage('normal', {weights: ['600', '800'], subsets: ['latin', 'latin-ext']});
export const {fontFamily: UI} = inter('normal', {weights: ['500', '600', '700', '800'], subsets: ['latin', 'latin-ext']});
export const {fontFamily: MONO} = mono('normal', {weights: ['500', '700'], subsets: ['latin']});

export const useT = () => useCurrentFrame() / FPS;

export const img = (n: string) => staticFile(`racha/img/${n}`);
// proporção (largura/altura) de cada recorte
export const ASP: Record<string, number> = {
  '01-comanda-600.png': 930 / 1376,
  '02-hamburguer.png': 969 / 913,
  '03-capivara-indignada.png': 791 / 1461,
  '04-amigo-adia-pix.png': 775 / 1470,
  '05-capivara-esperando.png': 891 / 1343,
  '06-celular-interface.png': 632 / 1292,
  '07-icone-app.png': 976 / 973,
  '08-capivara-aliviada.png': 787 / 1358,
  '09-capivara-segredo.png': 972 / 1357,
  '10-capivara-comentarios.png': 685 / 1065,
};

// Fundo claro com gradiente suave que respira
export const FundoClaro: React.FC<{t: number}> = ({t}) => {
  const a = Math.sin(t * 0.6) * 4, b = Math.cos(t * 0.5) * 4;
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(1100px 900px at ${r(85 + a)}% ${r(8 + b)}%, rgba(107,59,245,.22), rgba(107,59,245,0) 62%),
        radial-gradient(1000px 800px at ${r(8 - b)}% ${r(96 + a)}%, rgba(255,168,120,.22), rgba(255,168,120,0) 60%),
        linear-gradient(180deg, #FCFBFF 0%, #F2EEFC 100%)`,
      }}
    />
  );
};

// Bloco chapado na cor de destaque (momentos fortes)
export const Chapado: React.FC<{flash?: number}> = ({flash = 0}) => (
  <AbsoluteFill style={{background: COR}}>
    <AbsoluteFill style={{background: 'radial-gradient(1000px 1100px at 50% 42%, rgba(255,255,255,.10), rgba(255,255,255,0) 70%)'}} />
    {flash > 0 && <AbsoluteFill style={{background: '#fff', opacity: r(flash * 0.18)}} />}
  </AbsoluteFill>
);

// Grão de filme: 6 texturas pré-geradas (semente fixa), troca a cada 2 quadros
export const Grao: React.FC<{forca?: number}> = ({forca = 0.1}) => {
  const f = useCurrentFrame();
  const k = Math.floor(f / 2) % 6;
  const ox = ((f * 37) % 384), oy = ((f * 91) % 384);
  return (
    <AbsoluteFill
      style={{
        backgroundImage: `url(${img(`grain${k}.png`)})`,
        backgroundSize: '384px 384px',
        backgroundPosition: `${ox}px ${oy}px`,
        mixBlendMode: 'overlay',
        opacity: forca,
        pointerEvents: 'none',
      }}
    />
  );
};

// Filtro SVG de borrão direcional (x ou y)
export const Borrao: React.FC<{id: string; x?: number; y?: number}> = ({id, x = 0, y = 0}) => (
  <svg width={0} height={0} style={{position: 'absolute'}}>
    <defs>
      <filter id={id} x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB">
        <feGaussianBlur stdDeviation={`${r(x)} ${r(y)}`} edgeMode="none" />
      </filter>
    </defs>
  </svg>
);

// Cena com whip: entra da direita e sai pela esquerda com borrão horizontal forte
export const Cena: React.FC<{id: string; de: number; ate: number; whipIn?: boolean; whipOut?: boolean; children: React.ReactNode}> = ({
  id, de, ate, whipIn = true, whipOut = true, children,
}) => {
  const f = useCurrentFrame();
  const {width: W} = useVideoConfig();
  const t = f / FPS;
  const ini = whipIn ? de - WH : de;
  const fim = whipOut ? ate + WH : ate;
  if (t < ini || t >= fim) return null;
  const pos = (tt: number) => {
    let x = 0;
    if (whipIn) x += W * (1 - eio(faixa(tt, de - WH, de + WH)));
    if (whipOut) x -= W * eio(faixa(tt, ate - WH, ate + WH));
    return x;
  };
  const x = pos(t);
  const v = Math.abs(pos(t + 1 / FPS) - x);
  const b = clamp(v * 0.42, 0, 60);
  return (
    <AbsoluteFill style={{overflow: 'hidden', transform: `translateX(${r(x)}px)`}}>
      {b > 0.6 && <Borrao id={`wb-${id}`} x={b} />}
      <AbsoluteFill style={{filter: b > 0.6 ? `url(#wb-${id})` : undefined}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

// Personagem 3D: entra quicando, flutua, treme e tem sombra macia embaixo
export const Personagem: React.FC<{
  src: string; cx: number; pe: number; h: number; t0: number; tSai?: number;
  tremor?: [number, number, number][]; incl?: (t: number) => number; chao?: 'claro' | 'chapado';
  congela?: number; z?: number;
}> = ({src, cx, pe, h, t0, tSai, tremor = [], incl, chao = 'claro', congela, z = 5}) => {
  const f0 = useCurrentFrame();
  const {width: W, height: H} = useVideoConfig();
  const tReal = f0 / FPS;
  const t = congela !== undefined ? Math.min(tReal, congela) : tReal;
  const f = Math.round(t * FPS);
  if (tReal < t0) return null;
  const wImg = h * (ASP[src] ?? 0.6);
  // queda com quiques
  const pq = faixa(t, t0, t0 + 0.72);
  const dy = -(1 - bounce(pq)) * 520;
  const contato = Math.exp(-Math.abs(dy) / 22) * (1 - pq);
  const sqY = 1 - 0.12 * contato, sqX = 1 + 0.09 * contato;
  // flutuação depois de pousar
  const tf = Math.max(0, t - t0 - 0.72);
  const amp = clamp(tf / 0.6);
  const fl = Math.sin(tf * 2.4) * 11 * amp;
  const rot = Math.sin(tf * 1.7 + 0.6) * 0.9 * amp + (incl ? incl(t) : 0);
  // tremor
  let tx = 0;
  for (const [a, b, am] of tremor) {
    if (t >= a && t < b) {
      const env = Math.sin(Math.PI * faixa(t, a, b));
      tx += Math.sin(f * 1.9) * am * env + Math.sin(f * 3.1) * am * 0.4 * env;
    }
  }
  // saída rápida
  const s = tSai !== undefined ? 1 - eio(faixa(t, tSai, tSai + 0.14)) : 1;
  if (s <= 0) return null;
  const alt = -dy - fl; // altura acima do chão
  const sh = clamp(1 - alt / 500, 0.2, 1);
  const sombra = chao === 'claro' ? 'rgba(40,20,90,.30)' : 'rgba(20,6,70,.55)';
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, zIndex: z, pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute', left: r(cx - wImg * 0.36), top: r(pe - 26), width: r(wImg * 0.72), height: 52,
          borderRadius: '50%', background: `radial-gradient(closest-side, ${sombra}, rgba(0,0,0,0))`,
          transform: `scale(${r(sh * s)}, ${r(sh * s)})`, opacity: r(clamp(pq * 3) * sh),
        }}
      />
      <Img
        src={img(src)}
        style={{
          position: 'absolute', left: r(cx - wImg / 2), top: r(pe - h), width: r(wImg), height: r(h),
          transformOrigin: '50% 100%',
          transform: `translate(${r(tx)}px, ${r(dy + fl)}px) rotate(${r(rot)}deg) scale(${r(sqX * s)}, ${r(sqY * s)})`,
          opacity: r(clamp(pq * 6)),
        }}
      />
    </div>
  );
};

// Título grosso. Palavras entre *asteriscos* ganham destaque (uma por frase).
export const Titulo: React.FC<{
  linhas: string[]; t0: number; tSai?: number; x?: number; y: number; size: number; modo?: 'claro' | 'chapado' | 'escuro';
  alinhar?: 'left' | 'center'; largura?: number; congela?: number;
}> = ({linhas, t0, tSai, x = 70, y, size, modo = 'claro', alinhar = 'left', largura: larg, congela}) => {
  const t0r = useT();
  const {width: W} = useVideoConfig();
  const largura = larg ?? W - 140;
  const t = congela !== undefined ? Math.min(t0r, congela) : t0r;
  if (t < t0) return null;
  const sai = tSai !== undefined ? eio(faixa(t, tSai, tSai + 0.16)) : 0;
  if (sai >= 1) return null;
  const cor = modo === 'claro' ? TINTA : '#FFFFFF';
  let k = 0;
  let dentro = false;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: largura, textAlign: alinhar, zIndex: 8,
      transform: `translateY(${r(-sai * 40)}px)`, opacity: r(1 - sai)}}>
      {linhas.map((ln, li) => (
        <div key={li} style={{fontFamily: TIT, fontWeight: 800, fontSize: size, lineHeight: 1.02, letterSpacing: r(-size * 0.025), color: cor, whiteSpace: 'nowrap'}}>
          {ln.split(' ').map((pal, pi) => {
            const abre = pal.startsWith('*');
            if (abre) dentro = true;
            const hi = dentro;
            if (pal.replace(/[.,:?!]+$/, '').endsWith('*')) dentro = false;
            const txt = pal.replace(/\*/g, '');
            const i = k++;
            const p = faixa(t, t0 + i * 0.05, t0 + i * 0.05 + 0.34);
            const e = eback(p);
            const pont = txt.match(/[.,:?!]+$/)?.[0] ?? '';
            const corpo = hi ? txt.slice(0, txt.length - pont.length) : txt;
            const barra = eout(faixa(t, t0 + i * 0.05 + 0.18, t0 + i * 0.05 + 0.5));
            return (
              <span key={pi} style={{display: 'inline-block', marginRight: r(size * 0.22), transform: `translateY(${r((1 - e) * size * 0.55)}px)`, opacity: r(clamp(p * 3))}}>
                {hi ? (
                  modo === 'chapado' ? (
                    <span style={{position: 'relative', display: 'inline-block'}}>
                      <span style={{position: 'absolute', left: -size * 0.12, right: -size * 0.12, top: size * 0.1, bottom: size * 0.02, background: CREME, borderRadius: size * 0.2, transformOrigin: '0% 50%', transform: `scaleX(${r(barra)})`}} />
                      <span style={{position: 'relative', color: COR}}>{corpo}</span>
                      <span style={{position: 'relative', marginLeft: r(size * 0.13)}}>{pont}</span>
                    </span>
                  ) : (
                    <span style={{position: 'relative', display: 'inline-block'}}>
                      <span style={{position: 'absolute', left: -size * 0.06, right: -size * 0.06, top: size * 0.5, bottom: size * 0.04, background: modo === 'escuro' ? 'rgba(107,59,245,.55)' : 'rgba(107,59,245,.17)', borderRadius: size * 0.12, transformOrigin: '0% 50%', transform: `scaleX(${r(barra)})`}} />
                      <span style={{position: 'relative', color: modo === 'escuro' ? '#fff' : COR}}>{corpo}</span>
                      {pont}
                    </span>
                  )
                ) : (
                  txt
                )}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

// Cartão de vidro
export const Vidro: React.FC<{style?: React.CSSProperties; children?: React.ReactNode; escuro?: boolean}> = ({style, children, escuro}) => (
  <div
    style={{
      position: 'absolute',
      background: escuro ? 'rgba(255,255,255,.14)' : 'rgba(255,255,255,.66)',
      backdropFilter: 'blur(26px) saturate(1.5)',
      WebkitBackdropFilter: 'blur(26px) saturate(1.5)',
      border: escuro ? '1.5px solid rgba(255,255,255,.35)' : '1.5px solid rgba(255,255,255,.95)',
      boxShadow: escuro ? '0 30px 70px rgba(20,5,70,.35)' : '0 30px 70px rgba(60,30,140,.16), inset 0 1px 0 rgba(255,255,255,.9)',
      borderRadius: 36,
      fontFamily: UI,
      color: TINTA,
      ...style,
    }}
  >
    {children}
  </div>
);

// Celular (recorte 06) com a tela desenhada por cima, em coordenadas internas 557 x 1235
export const TELA = {w: 557, h: 1235};
export const Celular: React.FC<{x: number; y: number; h: number; rotY?: number; flut?: number; children?: React.ReactNode; z?: number}> = ({
  x, y, h, rotY = 0, flut = 0, children, z = 4,
}) => {
  const s = h / 1292;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: r(632 * s), height: r(h), zIndex: z,
      transform: `perspective(2400px) translateY(${r(flut)}px) rotateY(${r(rotY)}deg)`}}>
      <div style={{position: 'absolute', left: r(30 * s), right: r(30 * s), bottom: r(-40 * s), height: r(70 * s), borderRadius: '50%',
        background: 'radial-gradient(closest-side, rgba(40,20,90,.28), rgba(0,0,0,0))'}} />
      <Img src={img('06-celular-interface.png')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
      <div style={{position: 'absolute', left: r(21 * s), top: r(28 * s), width: r(TELA.w * s), height: r(TELA.h * s), overflow: 'hidden', borderRadius: r(58 * s)}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: TELA.w, height: TELA.h, transformOrigin: '0 0', transform: `scale(${r(s * 1000) / 1000})`, fontFamily: UI}}>
          {children}
        </div>
      </div>
    </div>
  );
};

// Ícone do Prisma: prisma triangular com feixe de luz e espectro (conceitual)
export const PrismaGlyph: React.FC<{size: number; luz?: number}> = ({size, luz = 1}) => (
  <svg width={size} height={size} viewBox="0 0 200 200" style={{overflow: 'visible'}}>
    <defs>
      <linearGradient id="pg1" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#FFFFFF" />
        <stop offset="1" stopColor="#D9CCFF" />
      </linearGradient>
      <linearGradient id="pg2" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#B9A3FF" />
        <stop offset="1" stopColor="#7C55FF" />
      </linearGradient>
    </defs>
    <line x1={-120} y1={128} x2={70} y2={112} stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={r(luz)} />
    {['#FF5A5F', '#FFB14E', '#FFE45C', '#4FD97A', '#4FB3FF', '#9B6BFF'].map((c, i) => (
      <line key={c} x1={128} y1={108} x2={r(128 + 190 * luz)} y2={r(108 + (i - 2.5) * 24 * luz + 40 * luz)} stroke={c} strokeWidth={8} strokeLinecap="round" opacity={r(luz)} />
    ))}
    <path d="M100 22 L178 160 L22 160 Z" fill="url(#pg1)" stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
    <path d="M100 22 L178 160 L112 160 Z" fill="url(#pg2)" opacity={0.9} />
  </svg>
);

export const Check: React.FC<{size: number; cor?: string}> = ({size, cor = '#fff'}) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke={cor} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" /></svg>
);

export const Avatar: React.FC<{nome: string; cor: string; size: number; borda?: string}> = ({nome, cor, size, borda = '#fff'}) => (
  <div style={{width: size, height: size, borderRadius: '50%', background: cor, color: '#fff', fontFamily: UI, fontWeight: 800,
    fontSize: size * 0.42, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `${Math.max(2, size * 0.07)}px solid ${borda}`, flexShrink: 0}}>
    {nome[0]}
  </div>
);

// Logos reais: Claude (ícone do app instalado) e Prisma (enviado pelo usuário)
export const LogoClaude: React.FC<{size: number; style?: React.CSSProperties}> = ({size, style}) => (
  <Img src={img('logo-claude.png')} style={{width: size, height: size, display: 'block', ...style}} />
);
export const PRISMA_ASP = 1288 / 884;
export const LogoPrisma: React.FC<{w: number; style?: React.CSSProperties}> = ({w, style}) => (
  <Img src={img('logo-prisma.png')} style={{width: w, display: 'block', ...style}} />
);

export const PESSOAS = [
  {n: 'Ana', c: '#FF7A59'},
  {n: 'Bruno', c: '#2FA8E8'},
  {n: 'Carla', c: '#33B36B'},
  {n: 'Duda', c: '#F2A93B'},
  {n: 'Edu', c: '#B45BD6'},
  {n: 'Você', c: COR},
];

export {COR, COR_ESC, CREME, TINTA, eback, eio, eout, faixa, lerp, clamp, r};
