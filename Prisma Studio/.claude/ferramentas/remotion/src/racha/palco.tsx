// Cenas 6, 7 e 8 num palco contínuo:
// 6 apresentação convincente -> 7 congela em "Mas" e se separa em camadas 3D -> 8 vira composição de edição e o Prisma assume.
import React from 'react';
import {AbsoluteFill, Img} from 'remotion';
import {C, CINZA, VERDE, W, w, PALAVRAS} from './base';
import {
  Avatar, COR, CREME, Celular, FundoClaro, LogoPrisma, MONO, PESSOAS, Personagem, TINTA, TIT, Titulo, UI,
  clamp, eback, eio, eout, faixa, img, lerp, r, useT,
} from './ui';

export const CAMADAS = {
  texto: {cor: '#FFD84D', nome: 'TEXTO', box: [50, 140, 980, 290]},
  personagem: {cor: '#FF8A5B', nome: 'PERSONAGEM', box: [-40, 850, 720, 1040]},
  interface: {cor: '#4FB3FF', nome: 'INTERFACE', box: [70, 480, 1000, 1260]},
  fundo: {cor: '#B69CFF', nome: 'FUNDO', box: [0, 0, 1080, 1920]},
} as const;

const Contorno: React.FC<{k: keyof typeof CAMADAS; op: number}> = ({k, op}) => {
  if (op <= 0.01) return null;
  const c = CAMADAS[k];
  const [x, y, w0, h0] = c.box;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w0, height: h0, border: `6px dashed ${c.cor}`, borderRadius: k === 'fundo' ? 44 : 24, opacity: r(op), zIndex: 20, boxSizing: 'border-box'}}>
      <div style={{position: 'absolute', left: -6, top: -76, background: c.cor, color: '#120F1A', fontFamily: MONO, fontWeight: 700, fontSize: 40, padding: '8px 20px', borderRadius: 12, letterSpacing: 2}}>
        {c.nome}
      </div>
    </div>
  );
};

export const TelaHome: React.FC<{t: number}> = ({t}) => {
  const ap = (i: number) => eback(faixa(t, C.c6 + 0.1 + i * 0.07, C.c6 + 0.45 + i * 0.07));
  const hist = [
    {n: 'Pizza de domingo', v: 'R$ 212,00', s: 'fechada', ok: true},
    {n: 'Churrasco da firma', v: 'R$ 1.480,00', s: '2 pendentes', ok: false},
    {n: 'Café da manhã', v: 'R$ 86,40', s: 'fechada', ok: true},
  ];
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#FFFFFF,#F0EAFF)'}}>
      <div style={{position: 'absolute', left: 30, top: 58, display: 'flex', alignItems: 'center', gap: 12}}>
        <Img src={img('07-icone-app.png')} style={{width: 60, height: 60}} />
        <span style={{fontFamily: TIT, fontWeight: 800, fontSize: 40, color: TINTA, letterSpacing: -1}}>Racha</span>
      </div>
      <div style={{position: 'absolute', left: 32, top: 140, fontSize: 24, fontWeight: 600, color: CINZA}}>Olá, Capi</div>
      <div style={{position: 'absolute', left: 24, top: 190, width: 509, height: 320, borderRadius: 34, background: `linear-gradient(140deg, ${COR}, #8E66FF)`, color: '#fff',
        padding: 30, boxSizing: 'border-box', boxShadow: '0 20px 40px rgba(107,59,245,.35)', transform: `scale(${r(ap(0))})`}}>
        <div style={{fontSize: 21, fontWeight: 600, color: CREME}}>Última mesa</div>
        <div style={{fontSize: 30, fontWeight: 800, marginTop: 4}}>Boteco Lua Cheia</div>
        <div style={{fontFamily: TIT, fontSize: 76, fontWeight: 800, letterSpacing: -2, marginTop: 4}}>R$ 600,00</div>
        <div style={{display: 'flex', alignItems: 'center', marginTop: 14}}>
          {PESSOAS.map((p, i) => <div key={p.n} style={{marginLeft: i ? -12 : 0}}><Avatar nome={p.n} cor={p.c} size={44} borda="#8E66FF" /></div>)}
          <div style={{marginLeft: 'auto', background: VERDE, borderRadius: 999, padding: '8px 16px', fontSize: 19, fontWeight: 800}}>tudo pago</div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 24, top: 540, width: 509, height: 92, borderRadius: 999, background: TINTA, color: '#fff', fontSize: 27, fontWeight: 700,
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, transform: `scale(${r(ap(1))})`}}>
        <svg width={34} height={34} viewBox="0 0 24 24"><path d="M4 8.5C4 7.7 4.7 7 5.5 7h2.3l1.4-2h5.6l1.4 2h2.3c.8 0 1.5.7 1.5 1.5v9c0 .8-.7 1.5-1.5 1.5h-13C4.7 19 4 18.3 4 17.5z" fill="none" stroke="#fff" strokeWidth={2} /><circle cx={12} cy={13} r={3.3} fill="none" stroke="#fff" strokeWidth={2} /></svg>
        Rachar nova conta
      </div>
      <div style={{position: 'absolute', left: 32, top: 676, fontSize: 25, fontWeight: 800, color: TINTA}}>Histórico</div>
      {hist.map((h, i) => (
        <div key={i} style={{position: 'absolute', left: 24, top: 726 + i * 116, width: 509, height: 100, background: '#fff', borderRadius: 24, boxShadow: '0 6px 16px rgba(40,20,90,.07)',
          display: 'flex', alignItems: 'center', padding: '0 22px', boxSizing: 'border-box', transform: `translateY(${r((1 - clamp(ap(2 + i))) * 40)}px)`, opacity: r(clamp(ap(2 + i)))}}>
          <div style={{flex: 1}}>
            <div style={{fontSize: 23, fontWeight: 700, color: TINTA}}>{h.n}</div>
            <div style={{fontSize: 20, fontWeight: 600, color: CINZA}}>{h.v}</div>
          </div>
          <div style={{fontSize: 19, fontWeight: 800, color: h.ok ? VERDE : '#E08A00', background: h.ok ? 'rgba(31,184,106,.12)' : 'rgba(242,169,59,.16)', padding: '8px 14px', borderRadius: 999}}>{h.s}</div>
        </div>
      ))}
    </AbsoluteFill>
  );
};

// trilhas da linha do tempo, com os tempos reais deste vídeo
export const SEG = {
  texto: [[0.3, C.c1, 'Deu R$ 600'], [C.c1, C.circ, 'Tem quem…'], [C.circ, C.c4, 'Racha'], [C.c4, C.c5, 'Fotografou'], [C.c5, C.c6, '3 batidas'], [C.c6, C.c7, 'Não existe'], [C.c7, C.c8, 'Simples'], [C.c8, C.fim, 'PRISMA']],
  personagem: [[0.45, C.c1, 'indignada'], [C.c1, C.c2, 'amigo'], [C.c2, C.circ, 'esperando'], [C.c4, C.c5, 'aliviada'], [C.c6, C.c7, 'segredo'], [C.c7, C.c8, 'aliviada'], [C.c8, C.fim, 'aponta']],
  interface: [[0.7, C.c1, 'comanda'], [C.c1, C.c2, 'conta'], [C.c2, C.circ, 'grupo'], [C.circ, C.c4, 'logo'], [C.c4, C.c5, 'celular'], [C.c6, C.c7, 'app'], [C.c7, C.c8, 'passos']],
  fundo: [[0, C.c1, 'violeta'], [C.c1, C.circ, 'claro'], [C.circ, C.c4, 'violeta'], [C.c4, C.c5, 'claro'], [C.c5, C.c6, 'violeta'], [C.c6, C.c7, 'claro'], [C.c7, C.c8, 'claro'], [C.c8, C.fim, 'violeta']],
} as Record<string, [number, number, string][]>;
export const ORDEM: (keyof typeof CAMADAS)[] = ['texto', 'personagem', 'interface', 'fundo'];
const PXS = 19.6; // px por segundo
const X0 = 238;

const Linha: React.FC<{t: number; e: number}> = ({t, e}) => {
  const tc = (s: number) => {
    const m = Math.floor(s / 60), ss = Math.floor(s % 60), ff = Math.floor((s % 1) * 60);
    return `00:${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}:${String(ff).padStart(2, '0')}`;
  };
  // forma de onda da voz a partir das palavras reais
  const barras: number[] = [];
  for (let k = 0; k < 196; k++) {
    const s = k * 0.2;
    const fala = PALAVRAS.phrases.some((p) => p.words.some((x) => s >= x.s && s <= x.e + 0.05));
    barras.push(fala ? 0.35 + 0.6 * Math.abs(Math.sin(k * 2.37) * Math.cos(k * 0.71)) : 0.06);
  }
  return (
    <div style={{position: 'absolute', left: 40, top: 1150, width: 1000, height: 500, borderRadius: 30, background: 'rgba(255,255,255,.06)', border: '1.5px solid rgba(255,255,255,.14)',
      transform: `translateY(${r((1 - e) * 620)}px)`, fontFamily: UI, color: '#fff', overflow: 'hidden'}}>
      <div style={{height: 70, display: 'flex', alignItems: 'center', padding: '0 26px', gap: 18, borderBottom: '1.5px solid rgba(255,255,255,.1)'}}>
        <svg width={30} height={30} viewBox="0 0 24 24"><path d="M7 5v14l12-7z" fill="#fff" /></svg>
        <span style={{fontFamily: MONO, fontSize: 26, fontWeight: 500}}>{tc(t)}</span>
        <span style={{marginLeft: 'auto', fontFamily: MONO, fontSize: 22, opacity: 0.6}}>1080×1920 · 60 fps</span>
      </div>
      {[...ORDEM, 'voz'].map((k, i) => {
        const y = 92 + i * 78;
        const cor = k === 'voz' ? '#FFFFFF' : CAMADAS[k as keyof typeof CAMADAS].cor;
        return (
          <div key={k} style={{position: 'absolute', left: 0, top: y, width: 1000, height: 66}}>
            <div style={{position: 'absolute', left: 24, top: 18, display: 'flex', alignItems: 'center', gap: 10, fontSize: 22, fontWeight: 700}}>
              <div style={{width: 14, height: 14, borderRadius: 4, background: cor}} />{k === 'voz' ? 'Voz' : k[0].toUpperCase() + k.slice(1)}
            </div>
            {k === 'voz' ? (
              <div style={{position: 'absolute', left: X0, top: 6, height: 54, display: 'flex', alignItems: 'center', gap: 0}}>
                {barras.map((b, j) => (
                  <div key={j} style={{width: 2.4, marginRight: 1.52, height: r(b * 50 * clamp(e * 3 - j / 196 * 2)), background: 'rgba(255,255,255,.7)', borderRadius: 1}} />
                ))}
              </div>
            ) : (
              SEG[k].map(([a, b, nome], j) => {
                const g = clamp(e * 2.4 - (i * 0.25 + j * 0.06));
                return (
                  <div key={j} style={{position: 'absolute', left: r(X0 + a * PXS + 1), top: 4, height: 58, width: r(Math.max(0, (b - a) * PXS - 3) * eout(g)), background: cor, borderRadius: 10,
                    color: '#120F1A', fontSize: 15, fontWeight: 800, padding: '0 6px', boxSizing: 'border-box', overflow: 'hidden', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', opacity: 0.92}}>
                    {nome}
                  </div>
                );
              })
            )}
          </div>
        );
      })}
      {/* agulha = tempo atual deste vídeo */}
      <div style={{position: 'absolute', left: r(X0 + t * PXS), top: 74, width: 3, height: 420, background: '#fff', boxShadow: '0 0 12px rgba(255,255,255,.8)'}}>
        <div style={{position: 'absolute', left: -11, top: -4, width: 25, height: 25, background: COR, borderRadius: 6, transform: 'rotate(45deg)'}} />
      </div>
    </div>
  );
};

export const Palco: React.FC = () => {
  const t = useT();
  const tc = Math.min(t, C.mas); // tempo congelado a partir de "Mas"
  const push = eout(faixa(t, C.mas, C.mas + 0.35));
  const ex = eio(faixa(t, C.explode, C.explode + 0.85));
  const ed = eio(faixa(t, C.edita, C.edita + 0.85));
  const pr = eio(faixa(t, C.prisma - 0.05, C.prisma + 0.45));
  // câmera do mundo
  let s = lerp(1, 1.05, push);
  let tx = lerp(0, 12, push), ty = lerp(0, -20, push);
  s = lerp(s, 0.56, ex); tx = lerp(tx, 45, ex); ty = lerp(ty, 30, ex);
  let rx = lerp(0, 15, ex), ry = lerp(0, -33, ex);
  s = lerp(s, 0.42, ed); tx = lerp(tx, 0, ed); ty = lerp(ty, -320, ed); rx = lerp(rx, 0, ed); ry = lerp(ry, 0, ed);
  const sep = ex * (1 - ed);
  const z = {fundo: -420 * sep, interface: -110 * sep, personagem: 170 * sep, texto: 430 * sep};
  const contorno = ex * (1 - ed);
  const escuro = Math.max(ex, ed);
  const recua = pr;
  const flutCel = Math.sin(tc * 2) * 8;
  const ent = eout(faixa(tc, C.c6, C.c6 + 0.5));
  const brand = eio(faixa(t, C.prisma - 0.05, C.prisma + 0.5));
  const brandIn = eout(faixa(t, C.edita + 0.35, C.edita + 0.7));
  const luz = eout(faixa(t, C.prisma + 0.35, C.prisma + 0.9));
  const sub = faixa(t, w(7, 8), w(7, 8) + 0.3);
  const camada = (k: keyof typeof z, filhos: React.ReactNode, extra?: React.CSSProperties) => (
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: 1920, transform: `translateZ(${r(z[k])}px)`, ...extra}}>
      {filhos}
      <Contorno k={k} op={contorno} />
    </div>
  );
  return (
    <AbsoluteFill>
      {/* mesa de edição escura por trás */}
      <AbsoluteFill style={{background: '#100E17', opacity: r(escuro)}}>
        <AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(255,255,255,.16) 2px, rgba(255,255,255,0) 2.5px)', backgroundSize: '44px 44px', opacity: 0.6}} />
        <AbsoluteFill style={{background: 'radial-gradient(900px 700px at 50% 30%, rgba(107,59,245,.35), rgba(107,59,245,0) 70%)'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{opacity: r(1 - recua * 0.84), transform: `scale(${r(1 - recua * 0.05)})`}}>
        <AbsoluteFill style={{perspective: 2600, perspectiveOrigin: '50% 45%'}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: W, height: 1920, transformStyle: 'preserve-3d', transformOrigin: '540px 960px',
            transform: `translate(${r(tx)}px, ${r(ty)}px) scale(${r(s)}) rotateX(${r(rx)}deg) rotateY(${r(ry)}deg)`}}>
            {camada('fundo', <div style={{position: 'absolute', inset: 0, borderRadius: r(44 * Math.max(ex, ed)), overflow: 'hidden', boxShadow: `0 40px 120px rgba(0,0,0,${r(0.5 * escuro)})`}}><FundoClaro t={tc} /></div>)}
            {camada('interface', (
              <>
                <div style={{position: 'absolute', left: 92, top: 560, width: 200, height: 200, transform: `translateY(${r(Math.sin(tc * 2.3 + 1) * 12 + (1 - ent) * -80)}px) rotate(-9deg)`, opacity: r(ent),
                  filter: 'drop-shadow(0 22px 26px rgba(60,30,140,.3))'}}>
                  <Img src={img('07-icone-app.png')} style={{width: 200, height: 200}} />
                </div>
                <Celular x={470} y={510} h={1200} rotY={r((1 - ent) * -25 - 5)} flut={flutCel + (1 - ent) * 220}><TelaHome t={tc} /></Celular>
              </>
            ))}
            {camada('personagem', <Personagem src="09-capivara-segredo.png" cx={262} pe={1860} h={960} t0={C.c6 + 0.02} congela={C.mas} />)}
            {camada('texto', (
              <>
                <div style={{position: 'absolute', left: 50, top: 140, width: 980, height: 290, borderRadius: 26, background: `rgba(255,255,255,${r(0.92 * contorno)})`, boxShadow: `0 20px 50px rgba(0,0,0,${r(0.35 * contorno)})`}} />
                <Titulo linhas={['Parece pronto', 'pra *baixar*, né?']} t0={w(5, 0)} tSai={C.mas - 0.02} y={170} size={106} />
                <Titulo linhas={['Mas esse app', '*não existe*.']} t0={C.mas} y={170} size={106} />
              </>
            ))}
          </div>
        </AbsoluteFill>
        {/* moldura da prévia + linha do tempo */}
        {ed > 0 && (
          <>
            <div style={{position: 'absolute', left: 60, top: 96, width: 960, height: 96, borderRadius: 26, background: 'rgba(255,255,255,.06)', border: '1.5px solid rgba(255,255,255,.14)',
              opacity: r(ed), display: 'flex', alignItems: 'center', padding: '0 28px', boxSizing: 'border-box', gap: 12}}>
              {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <div key={c} style={{width: 18, height: 18, borderRadius: '50%', background: c}} />)}
              <div style={{marginLeft: 'auto', fontFamily: MONO, fontSize: 22, color: 'rgba(255,255,255,.6)'}}>racha.mp4</div>
            </div>
            <div style={{position: 'absolute', left: 540 - 237, top: 640 - 413, width: 474, height: 826, borderRadius: 30, border: '2px solid rgba(255,255,255,.22)', opacity: r(ed)}} />
            <div style={{position: 'absolute', left: 300, top: 1076, fontFamily: MONO, fontSize: 22, color: 'rgba(255,255,255,.6)', opacity: r(ed), letterSpacing: 2}}>PRÉVIA</div>
            <Linha t={t} e={eout(faixa(t, C.edita + 0.2, C.edita + 1.2))} />
          </>
        )}
      </AbsoluteFill>
      {/* marca Prisma: nasce pequena na barra do editor e assume o centro */}
      {brandIn > 0 && (
        <div style={{position: 'absolute', left: 0, top: 0, width: W, height: 1920, pointerEvents: 'none'}}>
          <div style={{position: 'absolute', left: 140, width: 800, top: 520, height: 700, transformOrigin: '400px 350px',
            transform: `translateY(${r(lerp(-726, 0, brand))}px) scale(${r(lerp(0.15, 1, brand) * (0.6 + 0.4 * brandIn))})`, opacity: r(brandIn),
            display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
            <div style={{display: 'flex', alignItems: 'center', flexDirection: 'column', gap: 10}}>
              <LogoPrisma w={r(300 * 1.457 * (0.92 + 0.08 * luz))} style={{filter: `drop-shadow(0 0 ${r(40 * luz)}px rgba(120,220,255,.55))`}} />
              <div style={{fontFamily: TIT, fontWeight: 800, fontSize: 230, color: '#fff', letterSpacing: -7, lineHeight: 1}}>Prisma</div>
            </div>
          </div>
          <div style={{position: 'absolute', top: 1270, width: W, textAlign: 'center', fontFamily: UI, fontWeight: 600, fontSize: 46, color: '#fff', opacity: r(0.9 * sub),
            transform: `translateY(${r((1 - eout(sub)) * 30)}px)`}}>
            minha ferramenta de <span style={{color: '#B69CFF', fontWeight: 800}}>edição de vídeos</span>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
