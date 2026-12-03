// Cenas 1 a 5, 9 e 10. Cada animação presa à palavra (w(frase, palavra)).
import React from 'react';
import {AbsoluteFill, Img, useVideoConfig} from 'remotion';
import {C, CINZA, FPS, H, VERDE, VERMELHO, W, bounce, mola, w} from './base';
import {
  Avatar, Borrao, LogoClaude, LogoPrisma, COR, COR_ESC, CREME, Celular, Chapado, Check, FundoClaro, MONO, PESSOAS, Personagem, PrismaGlyph, TINTA, TIT,
  Titulo, UI, Vidro, clamp, eback, eio, eout, faixa, img, lerp, r, useT,
} from './ui';

// ---------- 1. "Deu seiscentos reais. E você só pediu um hambúrguer." ----------
export const Rolo: React.FC<{id: string; d: number; t0: number; t1: number; size: number}> = ({id, d, t0, t1, size}) => {
  const t = useT();
  const N = 24;
  const pos = (tt: number) => eout(faixa(tt, t0, t1)) * (N - 1);
  const p = pos(t);
  const v = Math.abs(pos(t + 1 / FPS) - p) * size;
  const b = clamp(v * 0.33, 0, 46);
  const lh = size * 1.0;
  return (
    <div style={{position: 'relative', height: lh, overflow: 'hidden', display: 'inline-block'}}>
      {b > 0.5 && <Borrao id={id} y={b} />}
      <div style={{transform: `translateY(${r(-p * lh)}px)`, filter: b > 0.5 ? `url(#${id})` : undefined}}>
        {Array.from({length: N}, (_, k) => (
          <div key={k} style={{height: lh, lineHeight: `${lh}px`}}>{(d + k + 1 - N + 40) % 10}</div>
        ))}
      </div>
    </div>
  );
};

export const Cena1: React.FC = () => {
  const t = useT();
  const pousa = 1.3;
  const tremeTela = t > pousa && t < pousa + 0.35 ? Math.sin(t * 90) * 10 * (1 - faixa(t, pousa, pousa + 0.35)) : 0;
  const deu = faixa(t, w(0, 0) - 0.05, w(0, 0) + 0.25);
  // número sobe e encolhe quando chega a segunda metade da frase
  const sobe = eio(faixa(t, w(0, 3) - 0.1, w(0, 3) + 0.25));
  // comanda desenrola e sai
  const des = eout(faixa(t, 0.75, 1.55));
  const saiCom = eio(faixa(t, w(0, 3) - 0.22, w(0, 3) + 0.05));
  // hambúrguer
  const hb = w(0, 8);
  const pop = mola(t, hb, 260, 12);
  const chip = eback(faixa(t, hb + 0.25, hb + 0.6));
  return (
    <AbsoluteFill style={{transform: `translate(${r(tremeTela)}px, ${r(tremeTela * 0.4)}px)`}}>
      <Chapado flash={t > pousa ? 1 - faixa(t, pousa, pousa + 0.4) : 0} />
      <div style={{position: 'absolute', left: 74, top: 150, fontFamily: TIT, fontWeight: 600, fontSize: 64, color: '#fff', opacity: r(deu * 0.85),
        transform: `translateY(${r((1 - eout(deu)) * 30 - sobe * 62)}px)`}}>Deu</div>
      <div style={{position: 'absolute', left: 64, top: 222, display: 'flex', alignItems: 'flex-start', color: '#fff', fontFamily: TIT, fontWeight: 800,
        transformOrigin: '0 0', transform: `translateY(${r(-sobe * 14)}px) scale(${r(1 - sobe * 0.22)})`, letterSpacing: -12}}>
        <span style={{fontSize: 120, lineHeight: '140px', marginRight: 22, opacity: r(faixa(t, 0.4, 0.6))}}>R$</span>
        <span style={{fontSize: 330, lineHeight: '330px', display: 'flex'}}>
          <Rolo id="rl1" d={6} t0={0.45} t1={1.05} size={330} />
          <Rolo id="rl2" d={0} t0={0.45} t1={1.18} size={330} />
          <Rolo id="rl3" d={0} t0={0.45} t1={pousa} size={330} />
        </span>
      </div>
      {/* comanda desenrolando */}
      <div style={{position: 'absolute', left: 660, top: 600, width: 350, zIndex: 3,
        transform: `translate(${r(saiCom * 520)}px, ${r(saiCom * 80)}px) rotate(${r(5 + saiCom * 18)}deg)`, opacity: r(faixa(t, 0.7, 0.8))}}>
        <Img src={img('01-comanda-600.png')} style={{width: 350, display: 'block', clipPath: `inset(0 0 ${r((1 - des) * 100)}% 0)`,
          filter: 'drop-shadow(0 26px 30px rgba(20,6,70,.45))'}} />
      </div>
      <Titulo linhas={['E você só pediu um', '*hambúrguer*.']} t0={w(0, 3)} y={600} size={86} modo="chapado" />
      {/* hambúrguer pequeno */}
      {t >= hb && (
        <div style={{position: 'absolute', left: 650, top: 1150, width: 340, zIndex: 6, transformOrigin: '50% 80%', transform: `scale(${r(pop)}) rotate(${r((1 - clamp(pop)) * -20)}deg)`}}>
          <Img src={img('02-hamburguer.png')} style={{width: 340, display: 'block', filter: 'drop-shadow(0 24px 26px rgba(20,6,70,.45))'}} />
        </div>
      )}
      {t >= hb + 0.25 && (
        <Vidro escuro style={{left: 640, top: 1500, padding: '18px 28px', borderRadius: 999, color: '#fff', fontWeight: 700, fontSize: 32,
          transform: `scale(${r(chip)})`, transformOrigin: '50% 50%', whiteSpace: 'nowrap'}}>
          Seu pedido: <span style={{color: '#FFE38A'}}>R$ 38,00</span>
        </Vidro>
      )}
      <Personagem src="03-capivara-indignada.png" cx={310} pe={1860} h={1010} t0={0.45} chao="chapado"
        incl={(tt) => lerp(-2.5, 5, eio(faixa(tt, hb - 0.05, hb + 0.3)))} tremor={[[hb + 0.15, hb + 0.75, 7]]} />
    </AbsoluteFill>
  );
};

// ---------- 2a. "Tem quem divide igual." ----------
export const Cena2a: React.FC = () => {
  const t = useT();
  const c = eback(faixa(t, C.c1 + 0.05, C.c1 + 0.45));
  const risco = eout(faixa(t, w(1, 3) + 0.02, w(1, 3) + 0.24));
  const sacode = t > w(1, 3) + 0.2 && t < w(1, 3) + 0.5 ? Math.sin(t * 80) * 8 * (1 - faixa(t, w(1, 3) + 0.2, w(1, 3) + 0.5)) : 0;
  const alerta = eback(faixa(t, w(1, 3) + 0.3, w(1, 3) + 0.6));
  return (
    <AbsoluteFill>
      <FundoClaro t={t} />
      <Titulo linhas={['Tem quem', 'divide *igual*.']} t0={w(1, 0)} y={190} size={108} />
      <Vidro style={{left: 56, top: 690, width: 470, padding: 34, transform: `translate(${r(sacode)}px, ${r((1 - c) * 120)}px)`, opacity: r(clamp(c * 2)), zIndex: 6}}>
        <div style={{fontSize: 26, fontWeight: 600, color: CINZA}}>Conta da mesa</div>
        <div style={{fontFamily: TIT, fontWeight: 800, fontSize: 70, letterSpacing: -2, marginTop: 2}}>R$ 600,00</div>
        <div style={{display: 'flex', alignItems: 'center', gap: 0, marginTop: 14}}>
          {PESSOAS.map((p, i) => (
            <div key={p.n} style={{marginLeft: i ? -12 : 0}}><Avatar nome={p.n} cor={p.c} size={50} /></div>
          ))}
          <span style={{marginLeft: 14, fontSize: 26, fontWeight: 600, color: CINZA}}>6 pessoas</span>
        </div>
        <div style={{position: 'relative', marginTop: 26, background: 'rgba(107,59,245,.10)', border: '2px solid rgba(107,59,245,.35)', borderRadius: 24, padding: '22px 24px',
          opacity: r(1 - risco * 0.35)}}>
          <div style={{fontSize: 34, fontWeight: 800, color: COR}}>Dividir igualmente</div>
          <div style={{fontSize: 28, fontWeight: 600, color: TINTA, marginTop: 4}}>R$ 100,00 para cada</div>
          <svg width={440} height={140} style={{position: 'absolute', left: -10, top: 0, overflow: 'visible'}}>
            <path d="M8 92 C 120 70, 260 56, 430 30" fill="none" stroke={VERMELHO} strokeWidth={10} strokeLinecap="round"
              strokeDasharray={480} strokeDashoffset={r(480 * (1 - risco))} />
          </svg>
        </div>
        {alerta > 0 && (
          <div style={{marginTop: 18, fontSize: 26, fontWeight: 700, color: VERMELHO, transform: `scale(${r(alerta)})`, transformOrigin: '0 50%'}}>
            Você comeu R$ 38,00
          </div>
        )}
      </Vidro>
      <Personagem src="04-amigo-adia-pix.png" cx={800} pe={1860} h={1070} t0={C.c1 + 0.02} />
    </AbsoluteFill>
  );
};

// ---------- 2b. "Tem quem esquece o Pix." ----------
export const Cena2b: React.FC = () => {
  const t = useT();
  const c = eback(faixa(t, C.c2 + 0.05, C.c2 + 0.45));
  const digita = t > C.c2 + 0.3 && t < w(1, 6) + 0.05;
  const msg = w(1, 6) + 0.05;
  const bolha = eback(faixa(t, msg, msg + 0.3));
  const visto = t < w(1, 8) + 0.1 ? '' : t < w(1, 8) + 0.38 ? 'há 1 hora' : t < w(1, 8) + 0.62 ? 'há 1 dia' : 'há 3 dias';
  return (
    <AbsoluteFill>
      <FundoClaro t={t} />
      <Titulo linhas={['Tem quem', 'esquece o *Pix*.']} t0={w(1, 4)} y={190} size={108} />
      <Vidro style={{left: 590, top: 620, width: 440, padding: 28, transform: `translateY(${r((1 - c) * 120)}px)`, opacity: r(clamp(c * 2)), zIndex: 6}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14, paddingBottom: 18, borderBottom: '1.5px solid rgba(23,18,43,.08)'}}>
          <div style={{width: 58, height: 58, borderRadius: 18, background: COR, color: '#fff', fontWeight: 800, fontSize: 24, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>JS</div>
          <div>
            <div style={{fontSize: 28, fontWeight: 800}}>Jantar de sexta</div>
            <div style={{fontSize: 21, fontWeight: 500, color: CINZA}}>6 participantes</div>
          </div>
        </div>
        <div style={{height: 150, position: 'relative', marginTop: 20}}>
          {digita && (
            <div style={{display: 'inline-flex', gap: 8, background: '#fff', borderRadius: 26, padding: '20px 24px', boxShadow: '0 6px 16px rgba(40,20,90,.08)'}}>
              {[0, 1, 2].map((i) => (
                <div key={i} style={{width: 13, height: 13, borderRadius: '50%', background: CINZA, transform: `translateY(${r(Math.sin(t * 14 - i * 0.9) * 5)}px)`}} />
              ))}
            </div>
          )}
          {t >= msg && (
            <div style={{display: 'inline-block', background: '#fff', borderRadius: '8px 28px 28px 28px', padding: '16px 24px', boxShadow: '0 8px 20px rgba(40,20,90,.10)',
              transform: `scale(${r(bolha)})`, transformOrigin: '0 0'}}>
              <div style={{fontSize: 21, fontWeight: 800, color: '#F2A93B'}}>Duda</div>
              <div style={{fontSize: 34, fontWeight: 600, marginTop: 2}}>Já te mando o Pix</div>
              <div style={{fontSize: 19, color: CINZA, textAlign: 'right', marginTop: 4}}>21:47</div>
            </div>
          )}
        </div>
        {visto && (
          <div style={{marginTop: 18, display: 'inline-flex', alignItems: 'center', gap: 10, background: 'rgba(229,72,77,.10)', color: VERMELHO, borderRadius: 999, padding: '10px 18px', fontSize: 24, fontWeight: 700}}>
            <svg width={24} height={24} viewBox="0 0 24 24"><circle cx={12} cy={12} r={10} fill="none" stroke={VERMELHO} strokeWidth={2.6} /><path d={`M12 12 L12 6 M12 12 L${r(12 + 5 * Math.sin(t * 9))} ${r(12 - 5 * Math.cos(t * 9))}`} stroke={VERMELHO} strokeWidth={2.6} strokeLinecap="round" /></svg>
            sem Pix · {visto}
          </div>
        )}
      </Vidro>
      <Personagem src="05-capivara-esperando.png" cx={330} pe={1860} h={1000} t0={C.c2 + 0.02} tremor={[[w(1, 8) + 0.2, C.circ + 0.4, 3]]} />
    </AbsoluteFill>
  );
};

// ---------- 3. "Conheça o Racha." (círculo violeta cobre a tela) ----------
export const Cena3: React.FC = () => {
  const t = useT();
  const raio = eio(faixa(t, C.circ, C.circ + 0.38)) * 1400;
  const ic = w(2, 0) + 0.02;
  const pq = faixa(t, ic, ic + 0.7);
  const dy = -(1 - bounce(pq)) * 420;
  const brilho = faixa(t, w(2, 2) + 0.05, w(2, 2) + 0.6);
  const flt = Math.sin(Math.max(0, t - ic - 0.7) * 2.4) * 10;
  const nome = 'Racha';
  return (
    <AbsoluteFill style={{clipPath: `circle(${r(raio)}px at 540px 960px)`}}>
      <Chapado />
      {t >= ic && (
        <div style={{position: 'absolute', left: 340, top: 520, width: 400, height: 400, transform: `translateY(${r(dy + flt)}px) rotate(${r((1 - pq) * -14)}deg)`,
          opacity: r(clamp(pq * 6))}}>
          <div style={{position: 'absolute', left: 50, right: 50, bottom: -40, height: 46, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(20,6,70,.5), rgba(0,0,0,0))',
            transform: `translateY(${r(-dy - flt)}px)`}} />
          <div style={{position: 'absolute', inset: 0, borderRadius: 100, overflow: 'hidden'}}>
            <Img src={img('07-icone-app.png')} style={{width: 400, height: 400}} />
            <div style={{position: 'absolute', top: -100, bottom: -100, width: 120, left: r(-200 + brilho * 700), transform: 'rotate(20deg)',
              background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.55), rgba(255,255,255,0))'}} />
          </div>
        </div>
      )}
      <div style={{position: 'absolute', top: 1000, width: W, textAlign: 'center', fontFamily: TIT, fontWeight: 600, fontSize: 62, color: '#fff',
        opacity: r(0.85 * faixa(t, w(2, 0), w(2, 0) + 0.25)), transform: `translateY(${r((1 - eout(faixa(t, w(2, 0), w(2, 0) + 0.3))) * 30)}px)`}}>
        Conheça o
      </div>
      <div style={{position: 'absolute', top: 1070, width: W, textAlign: 'center', fontFamily: TIT, fontWeight: 800, fontSize: 250, color: '#fff', letterSpacing: -8, lineHeight: 1}}>
        {nome.split('').map((l, i) => {
          const p = faixa(t, w(2, 2) - 0.08 + i * 0.045, w(2, 2) + 0.3 + i * 0.045);
          return <span key={i} style={{display: 'inline-block', transform: `translateY(${r((1 - eback(p)) * 160)}px)`, opacity: r(clamp(p * 4))}}>{l}</span>;
        })}
      </div>
      <div style={{position: 'absolute', top: 1360, width: W, textAlign: 'center', fontFamily: UI, fontWeight: 600, fontSize: 40, color: CREME,
        opacity: r(faixa(t, w(2, 2) + 0.4, w(2, 2) + 0.7))}}>
        cada um paga o que consumiu
      </div>
    </AbsoluteFill>
  );
};

// ---------- 4. "Fotografou a conta. Cada um marcou o seu. Pix resolvido." ----------
export const ITENS = [
  {n: 'Picanha p/ 2', v: '189,00', q: [0, 1]},
  {n: 'Porção de fritas', v: '48,00', q: [2, 3, 4]},
  {n: 'Chopp x 8', v: '136,00', q: [1, 3, 4]},
  {n: 'Hambúrguer', v: '38,00', q: [5]},
  {n: 'Caipirinha x 4', v: '96,00', q: [0, 2]},
  {n: 'Água com gás x 3', v: '27,00', q: [2, 3]},
  {n: 'Serviço e couvert', v: '66,00', q: [0, 1, 2, 3, 4, 5]},
];
export const PIX = ['142,40', '118,20', '96,10', '104,90', '88,80', '49,60'];

export const TelaCamera: React.FC<{t: number}> = ({t}) => {
  const clique = w(3, 2);
  const flash = t > clique ? 1 - faixa(t, clique, clique + 0.28) : 0;
  const scan = faixa(t, C.c4 + 0.15, clique);
  const press = t > clique - 0.06 && t < clique + 0.12 ? 0.86 : 1;
  const lidos = Math.floor(clamp((t - clique - 0.15) / 0.5) * ITENS.length + 0.001);
  const pulso = 1 + Math.sin(t * 7) * 0.012;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#1A1626,#0D0B13)'}}>
      <div style={{position: 'absolute', top: 70, width: '100%', textAlign: 'center', color: '#fff', fontSize: 26, fontWeight: 700}}>Fotografar a conta</div>
      <div style={{position: 'absolute', left: 92, top: 170, width: 375, height: 800, background: '#FBF8F1', transform: 'rotate(-2deg)', borderRadius: 6,
        boxShadow: '0 20px 40px rgba(0,0,0,.5)', fontFamily: MONO, color: '#2A2533', padding: '30px 26px', boxSizing: 'border-box'}}>
        <div style={{textAlign: 'center', fontWeight: 700, fontSize: 24}}>BOTECO LUA CHEIA</div>
        <div style={{textAlign: 'center', fontSize: 17, marginTop: 6, opacity: 0.7}}>Mesa 12 · 6 pessoas</div>
        <div style={{borderTop: '2px dashed #bbb', margin: '20px 0'}} />
        {ITENS.map((it, i) => (
          <div key={i} style={{display: 'flex', justifyContent: 'space-between', fontSize: 17, height: 54, alignItems: 'center', position: 'relative'}}>
            <span>{it.n}</span><span>{it.v}</span>
            {i < lidos && <div style={{position: 'absolute', inset: '4px -10px', border: `3px solid ${COR}`, borderRadius: 8, background: 'rgba(107,59,245,.08)'}} />}
          </div>
        ))}
        <div style={{borderTop: '2px dashed #bbb', margin: '18px 0'}} />
        <div style={{display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 22}}><span>TOTAL</span><span>R$ 600,00</span></div>
      </div>
      {/* cantos do visor */}
      <div style={{position: 'absolute', left: 58, top: 140, width: 441, height: 860, transform: `scale(${r(pulso)})`}}>
        {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b], i) => (
          <div key={i} style={{position: 'absolute', width: 70, height: 70, left: a ? undefined : 0, right: a ? 0 : undefined, top: b ? undefined : 0, bottom: b ? 0 : undefined,
            borderColor: '#fff', borderStyle: 'solid', borderWidth: `${b ? 0 : 7}px ${a ? 7 : 0}px ${b ? 7 : 0}px ${a ? 0 : 7}px`, borderRadius: 14}} />
        ))}
        {scan > 0 && scan < 1 && <div style={{position: 'absolute', left: 20, right: 20, top: r(scan * 840), height: 5, background: COR, boxShadow: `0 0 26px 8px rgba(107,59,245,.7)`}} />}
      </div>
      {t < clique + 0.15 ? (
        <div style={{position: 'absolute', left: 228, top: 1060, width: 100, height: 100, borderRadius: '50%', border: '6px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <div style={{width: 76, height: 76, borderRadius: '50%', background: '#fff', transform: `scale(${press})`}} />
        </div>
      ) : (
        <div style={{position: 'absolute', left: 128, top: 1075, width: 300, height: 74, borderRadius: 999, background: COR, color: '#fff', fontSize: 26, fontWeight: 700,
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, transform: `scale(${r(eback(faixa(t, clique + 0.15, clique + 0.45)))})`}}>
          <Check size={30} /> {lidos} itens lidos
        </div>
      )}
      {flash > 0 && <AbsoluteFill style={{background: '#fff', opacity: r(flash)}} />}
    </AbsoluteFill>
  );
};

export const TelaMarcar: React.FC<{t: number}> = ({t}) => {
  // toques: Ana, Bruno, Você (hambúrguer), depois o resto
  const toques = [w(3, 4), w(3, 5), w(3, 6), w(3, 7)];
  const marcado = (i: number, q: number) => {
    if (i === 0 && q === 0) return toques[0];
    if (i === 2 && q === 1) return toques[1];
    if (i === 3) return toques[2];
    return toques[3] + 0.05 + (i * 3 + q) * 0.022;
  };
  const alvo: [number, number, number][] = [[toques[0], 440, 222], [toques[1], 440, 462], [toques[2], 440, 582]];
  return (
    <AbsoluteFill style={{background: '#F6F3FE'}}>
      <div style={{position: 'absolute', left: 34, top: 60, fontFamily: TIT, fontWeight: 800, fontSize: 40, color: TINTA}}>Mesa 12</div>
      <div style={{position: 'absolute', left: 34, top: 112, fontSize: 21, fontWeight: 600, color: CINZA}}>R$ 600,00 · toque no que é seu</div>
      {ITENS.map((it, i) => {
        const y = 162 + i * 120;
        const voce = i === 3 && t >= toques[2];
        return (
          <div key={i} style={{position: 'absolute', left: 22, top: y, width: 513, height: 106, background: '#fff', borderRadius: 22, boxSizing: 'border-box',
            border: voce ? `3px solid ${COR}` : '3px solid transparent', boxShadow: '0 6px 16px rgba(40,20,90,.07)', padding: '0 20px', display: 'flex', alignItems: 'center'}}>
            <div style={{flex: 1}}>
              <div style={{fontSize: 23, fontWeight: 700, color: TINTA}}>{it.n}</div>
              <div style={{fontSize: 20, fontWeight: 600, color: CINZA, marginTop: 2}}>R$ {it.v}</div>
            </div>
            <div style={{display: 'flex'}}>
              {it.q.map((pi, q) => {
                const tm = marcado(i, q);
                const s = eback(faixa(t, tm, tm + 0.22));
                return s > 0 ? (
                  <div key={q} style={{marginLeft: q ? -14 : 0, transform: `scale(${r(s)})`}}><Avatar nome={PESSOAS[pi].n} cor={PESSOAS[pi].c} size={46} /></div>
                ) : null;
              })}
            </div>
          </div>
        );
      })}
      {alvo.map(([tm, x, y], k) => {
        const p = faixa(t, tm - 0.02, tm + 0.4);
        if (p <= 0 || p >= 1) return null;
        return <div key={k} style={{position: 'absolute', left: x - 60, top: y - 60, width: 120, height: 120, borderRadius: '50%', border: `5px solid ${COR}`,
          transform: `scale(${r(0.3 + eout(p) * 0.9)})`, opacity: r(1 - p)}} />;
      })}
    </AbsoluteFill>
  );
};

export const TelaPix: React.FC<{t: number}> = ({t}) => {
  const t0 = w(3, 8) + 0.05;
  const fecha = w(3, 9) + 0.3;
  return (
    <AbsoluteFill style={{background: '#F6F3FE'}}>
      <div style={{position: 'absolute', left: 34, top: 60, fontFamily: TIT, fontWeight: 800, fontSize: 40, color: TINTA}}>Pix enviados</div>
      <div style={{position: 'absolute', left: 34, top: 112, fontSize: 21, fontWeight: 600, color: CINZA}}>cada um paga o seu</div>
      {PESSOAS.map((p, i) => {
        const y = 162 + i * 118;
        const pago = t >= t0 + i * 0.09;
        const s = eback(faixa(t, t0 + i * 0.09, t0 + i * 0.09 + 0.25));
        return (
          <div key={p.n} style={{position: 'absolute', left: 22, top: y, width: 513, height: 104, background: '#fff', borderRadius: 22, boxShadow: '0 6px 16px rgba(40,20,90,.07)',
            display: 'flex', alignItems: 'center', padding: '0 18px', boxSizing: 'border-box', gap: 16}}>
            <Avatar nome={p.n} cor={p.c} size={56} />
            <div style={{flex: 1}}>
              <div style={{fontSize: 23, fontWeight: 700, color: TINTA}}>{p.n}</div>
              <div style={{fontSize: 21, fontWeight: 600, color: CINZA}}>R$ {PIX[i]}</div>
            </div>
            <div style={{height: 48, padding: '0 16px', borderRadius: 999, display: 'flex', alignItems: 'center', gap: 6, fontSize: 20, fontWeight: 800,
              background: pago ? VERDE : '#ECE9F3', color: pago ? '#fff' : CINZA, transform: `scale(${r(pago ? s : 1)})`}}>
              {pago ? <><Check size={22} /> pago</> : 'pendente'}
            </div>
          </div>
        );
      })}
      {t >= fecha && (
        <div style={{position: 'absolute', left: 22, top: 900, width: 513, height: 110, borderRadius: 26, background: VERDE, color: '#fff', display: 'flex', alignItems: 'center',
          justifyContent: 'center', gap: 14, fontSize: 28, fontWeight: 800, transform: `scale(${r(eback(faixa(t, fecha, fecha + 0.3)))})`}}>
          <Check size={36} /> Conta fechada · R$ 600,00
        </div>
      )}
    </AbsoluteFill>
  );
};

export const Cena4: React.FC = () => {
  const t = useT();
  const fase2 = w(3, 3) - 0.12, fase3 = w(3, 8) - 0.1;
  const ent = eout(faixa(t, C.c4, C.c4 + 0.5));
  const desl = (a: number) => eio(faixa(t, a, a + 0.22));
  const d2 = desl(fase2), d3 = desl(fase3);
  return (
    <AbsoluteFill>
      <FundoClaro t={t} />
      <Titulo linhas={['Fotografou', 'a *conta*.']} t0={w(3, 0)} tSai={fase2 - 0.08} y={180} size={104} />
      <Titulo linhas={['Cada um', 'marcou *o seu*.']} t0={w(3, 3)} tSai={fase3 - 0.08} y={180} size={104} />
      <Titulo linhas={['*Pix*', 'resolvido.']} t0={w(3, 8)} y={180} size={104} />
      <Celular x={430} y={555} h={1250} rotY={r((1 - ent) * -25 - 4)} flut={Math.sin(t * 2) * 8 + (1 - ent) * 200}>
        <div style={{position: 'absolute', inset: 0, transform: `translateX(${r(-d2 * 557)}px)`}}><TelaCamera t={t} /></div>
        {t >= fase2 && <div style={{position: 'absolute', inset: 0, transform: `translateX(${r((1 - d2) * 557 - d3 * 557)}px)`}}><TelaMarcar t={t} /></div>}
        {t >= fase3 && <div style={{position: 'absolute', inset: 0, transform: `translateX(${r((1 - d3) * 557)}px)`}}><TelaPix t={t} /></div>}
      </Celular>
      <Personagem src="03-capivara-indignada.png" cx={215} pe={1860} h={830} t0={C.c4 + 0.05} tSai={w(3, 8) - 0.14} z={6} />
      <Personagem src="08-capivara-aliviada.png" cx={225} pe={1860} h={840} t0={w(3, 8) - 0.02} z={6} />
    </AbsoluteFill>
  );
};

// ---------- 5. "Fotografou. Marcou. Rachou." ----------
export const Cena5: React.FC = () => {
  const t = useT();
  const {width: W, height: H} = useVideoConfig();
  const bat = [w(4, 0), w(4, 1), w(4, 2)];
  const pal = ['Fotografou.', 'Marcou.', 'Rachou.'];
  const tam = H > W ? [158, 205, 230] : [230, 280, 300];
  const k = t >= bat[2] ? 2 : t >= bat[1] ? 1 : t >= bat[0] ? 0 : -1;
  const ultimo = k >= 0 ? bat[k] : 0;
  const choque = k >= 0 ? 1 - faixa(t, ultimo, ultimo + 0.3) : 0;
  const sh = Math.sin(t * 95) * 12 * choque;
  const p = k >= 0 ? faixa(t, ultimo, ultimo + 0.2) : 0;
  const esc = lerp(1.55, 1, eout(p));
  const racha = k === 2 ? eback(faixa(t, bat[2] + 0.32, bat[2] + 0.6)) : 0;
  const estilo: React.CSSProperties = {position: 'absolute', width: W, top: 0, textAlign: 'center', fontFamily: TIT, fontWeight: 800, color: '#fff',
    fontSize: k >= 0 ? tam[k] : 100, letterSpacing: k >= 0 ? -tam[k] * 0.03 : 0, lineHeight: 1};
  return (
    <AbsoluteFill style={{transform: `translate(${r(sh)}px, ${r(sh * 0.5)}px)`}}>
      <Chapado flash={choque} />
      {k >= 0 && (
        <div style={{position: 'absolute', left: 0, top: H / 2 - (k >= 0 ? tam[k] * 0.55 : 0), width: W, height: 340, transform: `scale(${r(esc)})`, opacity: r(clamp(p * 5)),
          transformOrigin: `${W / 2}px ${r((tam[k] ?? 100) * 0.5)}px`}}>
          {k < 2 ? (
            <div style={estilo}>{pal[k]}</div>
          ) : (
            <>
              <div style={{...estilo, display: 'flex', justifyContent: 'center', alignItems: 'flex-start'}}>
                <span style={{display: 'inline-block', transform: `translate(${r(-racha * 34)}px, ${r(racha * 10)}px) rotate(${r(-racha * 4)}deg)`, transformOrigin: '100% 100%'}}>Rac</span>
                <span style={{position: 'relative', width: 0}}>
                  <svg width={60} height={240} viewBox="0 0 60 240" style={{position: 'absolute', left: -30, top: -6, opacity: r(clamp(racha * 1.5)), overflow: 'visible'}}>
                    <path d="M34 0 L22 52 L38 96 L20 148 L36 196 L26 240" fill="none" stroke={COR_ESC} strokeWidth={r(4 + racha * 10)} strokeLinejoin="round" strokeLinecap="round" />
                  </svg>
                </span>
                <span style={{display: 'inline-block', transform: `translate(${r(racha * 34)}px, ${r(-racha * 10)}px) rotate(${r(racha * 4)}deg)`, transformOrigin: '0% 100%'}}>hou.</span>
              </div>
            </>
          )}
        </div>
      )}
      {/* três marcadores de batida */}
      <div style={{position: 'absolute', top: H > W ? 1260 : 840, width: W, display: 'flex', justifyContent: 'center', gap: 26}}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{width: 22, height: 22, borderRadius: '50%', background: i <= k ? '#fff' : 'rgba(255,255,255,.3)',
            transform: `scale(${r(i === k ? lerp(1.8, 1, eout(p)) : 1)})`}} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 9. "Foi simples: baixei o Claude, instalei o Prisma e pedi pra ele fazer esse vídeo." ----------
export const Passo: React.FC<{t: number; t0: number; y: number; x?: number; largura?: number; n: number; titulo: string; icone: React.ReactNode; fundoIcone?: string; children?: React.ReactNode}> = ({t, t0, y, x = 470, largura = 560, n, titulo, icone, fundoIcone = COR, children}) => {
  const e = eback(faixa(t, t0 - 0.06, t0 + 0.32));
  if (t < t0 - 0.06) return null;
  return (
    <Vidro style={{left: x, top: y, width: largura, height: 236, padding: '26px 28px', boxSizing: 'border-box', transform: `translateX(${r((1 - e) * 140)}px) scale(${r(lerp(0.9, 1, clamp(e)))})`,
      opacity: r(clamp(e * 2)), zIndex: 6}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
        <div style={{width: 92, height: 92, borderRadius: 26, background: fundoIcone, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 12px 24px rgba(107,59,245,.35)'}}>{icone}</div>
        <div>
          <div style={{fontSize: 21, fontWeight: 800, color: COR, letterSpacing: 2}}>PASSO {n}</div>
          <div style={{fontFamily: TIT, fontSize: 44, fontWeight: 800, letterSpacing: -1, color: TINTA}}>{titulo}</div>
        </div>
      </div>
      <div style={{marginTop: 20}}>{children}</div>
    </Vidro>
  );
};

export const Cena9: React.FC = () => {
  const t = useT();
  const t1 = w(8, 2), t2 = w(8, 5), t3 = w(8, 9);
  const barra = eio(faixa(t, t2 + 0.1, t2 + 0.95));
  const frase = 'faz o anúncio do Racha';
  const letras = Math.floor(clamp((t - t3 - 0.1) / 0.75) * frase.length);
  const envia = t >= w(8, 14);
  const pulso = envia ? eback(faixa(t, w(8, 14), w(8, 14) + 0.3)) : 0;
  const seta = (y: number, tt: number) => (
    <svg width={60} height={50} style={{position: 'absolute', left: 720, top: y, opacity: r(faixa(t, tt, tt + 0.2))}} viewBox="0 0 60 50">
      <path d="M30 4 L30 40 M14 26 L30 42 L46 26" fill="none" stroke={COR} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
  return (
    <AbsoluteFill>
      <FundoClaro t={t} />
      <Titulo linhas={['Foi *simples*:']} t0={w(8, 0)} y={200} size={120} />
      {seta(712, t2 - 0.1)}
      {seta(1000, t3 - 0.1)}
      <Passo t={t} t0={t1} y={470} n={1} titulo="Baixei o Claude" fundoIcone="transparent" icone={<LogoClaude size={92} />}>
        <div style={{display: 'flex', alignItems: 'center', gap: 12, fontSize: 24, fontWeight: 700, color: VERDE, opacity: r(faixa(t, t1 + 0.35, t1 + 0.55))}}>
          <Check size={28} cor={VERDE} /> download concluído
        </div>
      </Passo>
      <Passo t={t} t0={t2} y={758} n={2} titulo="Instalei o Prisma" fundoIcone="#fff" icone={<LogoPrisma w={80} />}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
          <div style={{flex: 1, height: 18, borderRadius: 9, background: 'rgba(107,59,245,.14)', overflow: 'hidden'}}>
            <div style={{width: `${r(barra * 100)}%`, height: '100%', background: COR, borderRadius: 9}} />
          </div>
          <div style={{width: 120, fontSize: 24, fontWeight: 800, color: barra >= 1 ? VERDE : COR}}>{barra >= 1 ? 'pronto' : `${Math.round(barra * 100)}%`}</div>
        </div>
      </Passo>
      <Passo t={t} t0={t3} y={1046} n={3} titulo="Pedi o vídeo"
        icone={<svg width={50} height={50} viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" fill="#fff" strokeLinejoin="round" /></svg>}>
        <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
          <div style={{flex: 1, height: 64, borderRadius: 18, background: '#fff', border: '2px solid rgba(107,59,245,.25)', display: 'flex', alignItems: 'center', padding: '0 18px',
            fontSize: 26, fontWeight: 600, color: TINTA, whiteSpace: 'nowrap', overflow: 'hidden'}}>
            {frase.slice(0, letras)}
            <span style={{width: 3, height: 32, background: COR, marginLeft: 3, opacity: Math.floor(t * 4) % 2 ? 1 : 0.15}} />
          </div>
          <div style={{width: 64, height: 64, borderRadius: 18, background: envia ? COR : 'rgba(107,59,245,.3)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            transform: `scale(${r(envia ? pulso : 1)})`}}>
            <svg width={32} height={32} viewBox="0 0 24 24"><path d="M12 19V6 M6 11l6-6 6 6" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
        </div>
      </Passo>
      <Personagem src="08-capivara-aliviada.png" cx={215} pe={1860} h={820} t0={C.c7 + 0.03} />
    </AbsoluteFill>
  );
};

// ---------- 10. "Quer aprender? Digite 'prisma' aqui nos comentários que eu te mostro como fazer." ----------
export const Cena10: React.FC = () => {
  const t = useT();
  const pq = w(9, 3);
  const bate = 1 - faixa(t, pq, pq + 0.3);
  const ps = t >= pq ? lerp(1.5, 1, eout(faixa(t, pq, pq + 0.22))) : 0;
  const pill = eback(faixa(t, w(9, 6), w(9, 6) + 0.35));
  const resp = 1 + Math.sin(Math.max(0, t - w(9, 6) - 0.4) * 5) * 0.025;
  return (
    <AbsoluteFill>
      <Chapado flash={t >= pq ? bate : 0} />
      <Titulo linhas={['Quer *aprender*?']} t0={w(9, 0)} y={230} size={84} modo="chapado" alinhar="center" largura={W - 140} />
      <div style={{position: 'absolute', top: 360, width: W, textAlign: 'center', fontFamily: TIT, fontWeight: 600, fontSize: 48, color: CREME,
        opacity: r(faixa(t, w(9, 2), w(9, 2) + 0.2) * (1 - faixa(t, pq - 0.08, pq)))}}>Digite…</div>
      {t >= pq && (
        <div style={{position: 'absolute', top: 350, width: W, textAlign: 'center', fontFamily: TIT, fontWeight: 800, fontSize: 228, letterSpacing: -6, color: '#fff', lineHeight: 1,
          transform: `scale(${r(ps)})`, opacity: r(clamp(faixa(t, pq, pq + 0.06)))}}>PRISMA</div>
      )}
      <Personagem src="10-capivara-comentarios.png" cx={540} pe={1250} h={620} t0={w(9, 1)} chao="chapado" />
      {pill > 0 && (
        <div style={{position: 'absolute', left: 0, width: W, top: 1300, display: 'flex', justifyContent: 'center'}}>
          <div style={{background: CREME, color: COR, fontFamily: TIT, fontWeight: 800, fontSize: 76, letterSpacing: -2, padding: '22px 52px', borderRadius: 999,
            boxShadow: '0 24px 50px rgba(20,6,70,.4)', transform: `scale(${r(pill * resp)})`, display: 'flex', alignItems: 'center', gap: 22}}>
            <svg width={64} height={64} viewBox="0 0 24 24"><path d="M4 6.5C4 5.1 5.1 4 6.5 4h11C18.9 4 20 5.1 20 6.5v7c0 1.4-1.1 2.5-2.5 2.5H11l-4.5 4v-4C5.1 16 4 14.9 4 13.5z" fill={COR} /></svg>
            Comente PRISMA
          </div>
        </div>
      )}
      <div style={{position: 'absolute', top: 1470, width: W, textAlign: 'center', fontFamily: UI, fontWeight: 600, fontSize: 40, color: '#fff',
        opacity: r(0.9 * faixa(t, w(9, 7), w(9, 7) + 0.3))}}>que eu te mostro como fazer</div>
    </AbsoluteFill>
  );
};

export {H};
