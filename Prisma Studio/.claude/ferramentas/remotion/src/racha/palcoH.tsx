// Versão horizontal (1920x1080) do palco contínuo das cenas 6, 7 e 8.
import React from 'react';
import {AbsoluteFill, Img} from 'remotion';
import {C, PALAVRAS, w} from './base';
import {ORDEM, SEG, TelaHome} from './palco';
import {COR, Celular, FundoClaro, LogoPrisma, MONO, Personagem, TIT, Titulo, UI, clamp, eio, eout, faixa, img, lerp, r, useT} from './ui';

const W = 1920, H = 1080;
const CAM = {
  texto: {cor: '#FFD84D', nome: 'TEXTO', box: [80, 300, 860, 250]},
  personagem: {cor: '#FF8A5B', nome: 'PERSONAGEM', box: [700, 120, 690, 950]},
  interface: {cor: '#4FB3FF', nome: 'INTERFACE', box: [1140, 50, 740, 990]},
  fundo: {cor: '#B69CFF', nome: 'FUNDO', box: [0, 0, W, H]},
} as const;
type K = keyof typeof CAM;

const Contorno: React.FC<{k: K; op: number}> = ({k, op}) => {
  if (op <= 0.01) return null;
  const c = CAM[k];
  const [x, y, w0, h0] = c.box;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w0, height: h0, border: `6px dashed ${c.cor}`, borderRadius: k === 'fundo' ? 40 : 24, opacity: r(op), zIndex: 20, boxSizing: 'border-box'}}>
      <div style={{position: 'absolute', left: -6, top: k === 'fundo' ? 18 : -70, marginLeft: k === 'fundo' ? 24 : 0, background: c.cor, color: '#120F1A', fontFamily: MONO, fontWeight: 700, fontSize: 38,
        padding: '6px 18px', borderRadius: 12, letterSpacing: 2}}>{c.nome}</div>
    </div>
  );
};

// linha do tempo larga
const LX = 60, LY = 610, LW = 1800, LH = 440, X0 = 250, PXS = 39;
const Linha: React.FC<{t: number; e: number}> = ({t, e}) => {
  const tc = (s: number) => `00:${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}:${String(Math.floor((s % 1) * 60)).padStart(2, '0')}`;
  const barras: number[] = [];
  for (let k = 0; k < 392; k++) {
    const s = k * 0.1;
    const fala = PALAVRAS.phrases.some((p) => p.words.some((x) => s >= x.s && s <= x.e + 0.05));
    barras.push(fala ? 0.35 + 0.6 * Math.abs(Math.sin(k * 2.37) * Math.cos(k * 0.71)) : 0.06);
  }
  return (
    <div style={{position: 'absolute', left: LX, top: LY, width: LW, height: LH, borderRadius: 28, background: 'rgba(255,255,255,.06)', border: '1.5px solid rgba(255,255,255,.14)',
      transform: `translateY(${r((1 - e) * 560)}px)`, fontFamily: UI, color: '#fff', overflow: 'hidden'}}>
      <div style={{height: 62, display: 'flex', alignItems: 'center', padding: '0 26px', gap: 18, borderBottom: '1.5px solid rgba(255,255,255,.1)'}}>
        <svg width={28} height={28} viewBox="0 0 24 24"><path d="M7 5v14l12-7z" fill="#fff" /></svg>
        <span style={{fontFamily: MONO, fontSize: 25, fontWeight: 500}}>{tc(t)}</span>
        <span style={{marginLeft: 'auto', fontFamily: MONO, fontSize: 21, opacity: 0.6}}>1920×1080 · 60 fps</span>
      </div>
      {[...ORDEM, 'voz'].map((k, i) => {
        const y = 78 + i * 70;
        const cor = k === 'voz' ? '#FFFFFF' : CAM[k as K].cor;
        return (
          <div key={k} style={{position: 'absolute', left: 0, top: y, width: LW, height: 60}}>
            <div style={{position: 'absolute', left: 26, top: 16, display: 'flex', alignItems: 'center', gap: 10, fontSize: 22, fontWeight: 700}}>
              <div style={{width: 14, height: 14, borderRadius: 4, background: cor}} />{k === 'voz' ? 'Voz' : k[0].toUpperCase() + k.slice(1)}
            </div>
            {k === 'voz' ? (
              <div style={{position: 'absolute', left: X0, top: 4, height: 52, display: 'flex', alignItems: 'center'}}>
                {barras.map((b, j) => <div key={j} style={{width: 2.4, marginRight: 1.5, height: r(b * 48 * clamp(e * 3 - (j / 392) * 2)), background: 'rgba(255,255,255,.7)', borderRadius: 1}} />)}
              </div>
            ) : (
              SEG[k].map(([a, b, nome], j) => {
                const g = clamp(e * 2.4 - (i * 0.25 + j * 0.06));
                return (
                  <div key={j} style={{position: 'absolute', left: r(X0 + a * PXS + 1), top: 3, height: 54, width: r(Math.max(0, (b - a) * PXS - 4) * eout(g)), background: cor, borderRadius: 10,
                    color: '#120F1A', fontSize: 18, fontWeight: 800, padding: '0 10px', boxSizing: 'border-box', overflow: 'hidden', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', opacity: 0.92}}>
                    {nome}
                  </div>
                );
              })
            )}
          </div>
        );
      })}
      <div style={{position: 'absolute', left: r(X0 + t * PXS), top: 66, width: 3, height: 370, background: '#fff', boxShadow: '0 0 12px rgba(255,255,255,.8)'}}>
        <div style={{position: 'absolute', left: -11, top: -4, width: 25, height: 25, background: COR, borderRadius: 6, transform: 'rotate(45deg)'}} />
      </div>
    </div>
  );
};

export const PalcoH: React.FC = () => {
  const t = useT();
  const tc = Math.min(t, C.mas);
  const push = eout(faixa(t, C.mas, C.mas + 0.35));
  const ex = eio(faixa(t, C.explode, C.explode + 0.85));
  const ed = eio(faixa(t, C.edita, C.edita + 0.85));
  const pr = eio(faixa(t, C.prisma - 0.05, C.prisma + 0.45));
  let s = lerp(1, 1.05, push);
  let tx = lerp(0, -4, push), ty = lerp(0, -8, push);
  s = lerp(s, 0.6, ex); tx = lerp(tx, 30, ex); ty = lerp(ty, 10, ex);
  let rx = lerp(0, 12, ex), ry = lerp(0, -30, ex);
  s = lerp(s, 0.42, ed); tx = lerp(tx, 0, ed); ty = lerp(ty, -210, ed); rx = lerp(rx, 0, ed); ry = lerp(ry, 0, ed);
  const sep = ex * (1 - ed);
  const z = {fundo: -420 * sep, interface: -110 * sep, personagem: 170 * sep, texto: 430 * sep};
  const contorno = ex * (1 - ed);
  const escuro = Math.max(ex, ed);
  const ent = eout(faixa(tc, C.c6, C.c6 + 0.5));
  const brand = eio(faixa(t, C.prisma - 0.05, C.prisma + 0.5));
  const brandIn = eout(faixa(t, C.edita + 0.35, C.edita + 0.7));
  const luz = eout(faixa(t, C.prisma + 0.35, C.prisma + 0.9));
  const sub = faixa(t, w(7, 8), w(7, 8) + 0.3);
  const camada = (k: K, filhos: React.ReactNode) => (
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `translateZ(${r(z[k])}px)`}}>
      {filhos}
      <Contorno k={k} op={contorno} />
    </div>
  );
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: '#100E17', opacity: r(escuro)}}>
        <AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(255,255,255,.16) 2px, rgba(255,255,255,0) 2.5px)', backgroundSize: '44px 44px', opacity: 0.6}} />
        <AbsoluteFill style={{background: 'radial-gradient(1000px 600px at 50% 30%, rgba(107,59,245,.35), rgba(107,59,245,0) 70%)'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{opacity: r(1 - pr * 0.84), transform: `scale(${r(1 - pr * 0.05)})`}}>
        <AbsoluteFill style={{perspective: 2600, perspectiveOrigin: '50% 45%'}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformStyle: 'preserve-3d', transformOrigin: '960px 540px',
            transform: `translate(${r(tx)}px, ${r(ty)}px) scale(${r(s)}) rotateX(${r(rx)}deg) rotateY(${r(ry)}deg)`}}>
            {camada('fundo', <div style={{position: 'absolute', inset: 0, borderRadius: r(40 * escuro), overflow: 'hidden', boxShadow: `0 40px 120px rgba(0,0,0,${r(0.5 * escuro)})`}}><FundoClaro t={tc} /></div>)}
            {camada('interface', (
              <>
                <div style={{position: 'absolute', left: 1180, top: 110, width: 150, height: 150, transform: `translateY(${r(Math.sin(tc * 2.3 + 1) * 10 + (1 - ent) * -70)}px) rotate(-9deg)`, opacity: r(ent),
                  filter: 'drop-shadow(0 18px 22px rgba(60,30,140,.3))'}}>
                  <Img src={img('07-icone-app.png')} style={{width: 150, height: 150}} />
                </div>
                <Celular x={1395} y={68} h={950} rotY={r((1 - ent) * -25 - 5)} flut={Math.sin(tc * 2) * 7 + (1 - ent) * 180}><TelaHome t={tc} /></Celular>
              </>
            ))}
            {camada('personagem', <Personagem src="09-capivara-segredo.png" cx={1040} pe={1050} h={900} t0={C.c6 + 0.02} congela={C.mas} />)}
            {camada('texto', (
              <>
                <div style={{position: 'absolute', left: 80, top: 300, width: 860, height: 250, borderRadius: 26, background: `rgba(255,255,255,${r(0.92 * contorno)})`, boxShadow: `0 20px 50px rgba(0,0,0,${r(0.35 * contorno)})`}} />
                <Titulo linhas={['Parece pronto', 'pra *baixar*, né?']} t0={w(5, 0)} tSai={C.mas - 0.02} x={110} y={330} size={92} largura={820} />
                <Titulo linhas={['Mas esse app', '*não existe*.']} t0={C.mas} x={110} y={330} size={92} largura={820} />
              </>
            ))}
          </div>
        </AbsoluteFill>
        {ed > 0 && (
          <>
            <div style={{position: 'absolute', left: 60, top: 22, width: 1800, height: 64, borderRadius: 20, background: 'rgba(255,255,255,.06)', border: '1.5px solid rgba(255,255,255,.14)',
              opacity: r(ed), display: 'flex', alignItems: 'center', padding: '0 24px', boxSizing: 'border-box', gap: 12}}>
              {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <div key={c} style={{width: 16, height: 16, borderRadius: '50%', background: c}} />)}
              <div style={{marginLeft: 'auto', fontFamily: MONO, fontSize: 21, color: 'rgba(255,255,255,.6)'}}>racha.mp4</div>
            </div>
            <div style={{position: 'absolute', left: 960 - 413, top: 330 - 237, width: 826, height: 474, borderRadius: 24, border: '2px solid rgba(255,255,255,.22)', opacity: r(ed)}} />
            <div style={{position: 'absolute', left: 547, top: 572, fontFamily: MONO, fontSize: 20, color: 'rgba(255,255,255,.6)', opacity: r(ed), letterSpacing: 2}}>PRÉVIA</div>
            <Linha t={t} e={eout(faixa(t, C.edita + 0.2, C.edita + 1.2))} />
          </>
        )}
      </AbsoluteFill>
      {brandIn > 0 && (
        <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, pointerEvents: 'none'}}>
          <div style={{position: 'absolute', left: 560, width: 800, top: 110, height: 640, transformOrigin: '400px 320px',
            transform: `translateY(${r(lerp(-376, 0, brand))}px) scale(${r(lerp(0.1, 1, brand) * (0.6 + 0.4 * brandIn))})`, opacity: r(brandIn),
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6}}>
            <LogoPrisma w={r(430 * (0.92 + 0.08 * luz))} style={{filter: `drop-shadow(0 0 ${r(40 * luz)}px rgba(120,220,255,.55))`}} />
            <div style={{fontFamily: TIT, fontWeight: 800, fontSize: 210, color: '#fff', letterSpacing: -7, lineHeight: 1}}>Prisma</div>
          </div>
          <div style={{position: 'absolute', top: 790, width: W, textAlign: 'center', fontFamily: UI, fontWeight: 600, fontSize: 46, color: '#fff', opacity: r(0.9 * sub),
            transform: `translateY(${r((1 - eout(sub)) * 30)}px)`}}>
            minha ferramenta de <span style={{color: '#B69CFF', fontWeight: 800}}>edição de vídeos</span>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
