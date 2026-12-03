// Versão horizontal (1920x1080) das cenas 1, 2, 3, 4, 9 e 10. A cena 5 é a mesma (lê o tamanho do vídeo).
import React from 'react';
import {AbsoluteFill, Img} from 'remotion';
import {C, CINZA, VERDE, VERMELHO, bounce, mola, w} from './base';
import {Passo, Rolo, TelaCamera, TelaMarcar, TelaPix} from './cenas';
import {
  Avatar, COR, CREME, Celular, Chapado, Check, FundoClaro, LogoClaude, LogoPrisma, PESSOAS, Personagem, TINTA, TIT, Titulo, UI, Vidro,
  clamp, eback, eio, eout, faixa, img, lerp, r, useT,
} from './ui';

const W = 1920;

// ---------- 1 ----------
export const Cena1H: React.FC = () => {
  const t = useT();
  const pousa = 1.3;
  const treme = t > pousa && t < pousa + 0.35 ? Math.sin(t * 90) * 10 * (1 - faixa(t, pousa, pousa + 0.35)) : 0;
  const deu = faixa(t, w(0, 0) - 0.05, w(0, 0) + 0.25);
  const des = eout(faixa(t, 0.75, 1.55));
  const saiCom = eio(faixa(t, w(0, 3) - 0.22, w(0, 3) + 0.05));
  const hb = w(0, 8);
  const pop = mola(t, hb, 260, 12);
  const chip = eback(faixa(t, hb + 0.25, hb + 0.6));
  return (
    <AbsoluteFill style={{transform: `translate(${r(treme)}px, ${r(treme * 0.4)}px)`}}>
      <Chapado flash={t > pousa ? 1 - faixa(t, pousa, pousa + 0.4) : 0} />
      <div style={{position: 'absolute', left: 116, top: 64, fontFamily: TIT, fontWeight: 600, fontSize: 64, color: '#fff', opacity: r(deu * 0.85),
        transform: `translateY(${r((1 - eout(deu)) * 30)}px)`}}>Deu</div>
      <div style={{position: 'absolute', left: 104, top: 150, display: 'flex', alignItems: 'flex-start', color: '#fff', fontFamily: TIT, fontWeight: 800, letterSpacing: -12}}>
        <span style={{fontSize: 120, lineHeight: '140px', marginRight: 22, opacity: r(faixa(t, 0.4, 0.6))}}>R$</span>
        <span style={{fontSize: 330, lineHeight: '330px', display: 'flex'}}>
          <Rolo id="hr1" d={6} t0={0.45} t1={1.05} size={330} />
          <Rolo id="hr2" d={0} t0={0.45} t1={1.18} size={330} />
          <Rolo id="hr3" d={0} t0={0.45} t1={pousa} size={330} />
        </span>
      </div>
      <div style={{position: 'absolute', left: 1600, top: 80, width: 270, zIndex: 3,
        transform: `translate(${r(saiCom * 420)}px, ${r(saiCom * 60)}px) rotate(${r(5 + saiCom * 18)}deg)`, opacity: r(faixa(t, 0.7, 0.8))}}>
        <Img src={img('01-comanda-600.png')} style={{width: 270, display: 'block', clipPath: `inset(0 0 ${r((1 - des) * 100)}% 0)`, filter: 'drop-shadow(0 26px 30px rgba(20,6,70,.45))'}} />
      </div>
      <Titulo linhas={['E você só pediu um', '*hambúrguer*.']} t0={w(0, 3)} x={112} y={570} size={92} modo="chapado" largura={1000} />
      {t >= hb && (
        <div style={{position: 'absolute', left: 1585, top: 520, width: 290, zIndex: 6, transformOrigin: '50% 80%', transform: `scale(${r(pop)}) rotate(${r((1 - clamp(pop)) * -20)}deg)`}}>
          <Img src={img('02-hamburguer.png')} style={{width: 290, display: 'block', filter: 'drop-shadow(0 24px 26px rgba(20,6,70,.45))'}} />
        </div>
      )}
      {t >= hb + 0.25 && (
        <Vidro escuro style={{left: 1470, top: 830, padding: '16px 26px', borderRadius: 999, color: '#fff', fontWeight: 700, fontSize: 30,
          transform: `scale(${r(chip)})`, transformOrigin: '50% 50%', whiteSpace: 'nowrap'}}>
          Seu pedido: <span style={{color: '#FFE38A'}}>R$ 38,00</span>
        </Vidro>
      )}
      <Personagem src="03-capivara-indignada.png" cx={1310} pe={1050} h={950} t0={0.45} chao="chapado"
        incl={(tt) => lerp(-2.5, 5, eio(faixa(tt, hb - 0.05, hb + 0.3)))} tremor={[[hb + 0.15, hb + 0.75, 7]]} />
    </AbsoluteFill>
  );
};

// ---------- 2a ----------
export const Cena2aH: React.FC = () => {
  const t = useT();
  const c = eback(faixa(t, C.c1 + 0.05, C.c1 + 0.45));
  const risco = eout(faixa(t, w(1, 3) + 0.02, w(1, 3) + 0.24));
  const sacode = t > w(1, 3) + 0.2 && t < w(1, 3) + 0.5 ? Math.sin(t * 80) * 8 * (1 - faixa(t, w(1, 3) + 0.2, w(1, 3) + 0.5)) : 0;
  const alerta = eback(faixa(t, w(1, 3) + 0.3, w(1, 3) + 0.6));
  return (
    <AbsoluteFill>
      <FundoClaro t={t} />
      <Titulo linhas={['Tem quem', 'divide *igual*.']} t0={w(1, 0)} x={112} y={110} size={112} largura={900} />
      <Vidro style={{left: 112, top: 400, width: 500, padding: 34, transform: `translate(${r(sacode)}px, ${r((1 - c) * 120)}px)`, opacity: r(clamp(c * 2)), zIndex: 6}}>
        <div style={{fontSize: 26, fontWeight: 600, color: CINZA}}>Conta da mesa</div>
        <div style={{fontFamily: TIT, fontWeight: 800, fontSize: 70, letterSpacing: -2, marginTop: 2}}>R$ 600,00</div>
        <div style={{display: 'flex', alignItems: 'center', marginTop: 14}}>
          {PESSOAS.map((p, i) => <div key={p.n} style={{marginLeft: i ? -12 : 0}}><Avatar nome={p.n} cor={p.c} size={50} /></div>)}
          <span style={{marginLeft: 14, fontSize: 26, fontWeight: 600, color: CINZA}}>6 pessoas</span>
        </div>
        <div style={{position: 'relative', marginTop: 26, background: 'rgba(107,59,245,.10)', border: '2px solid rgba(107,59,245,.35)', borderRadius: 24, padding: '22px 24px', opacity: r(1 - risco * 0.35)}}>
          <div style={{fontSize: 34, fontWeight: 800, color: COR}}>Dividir igualmente</div>
          <div style={{fontSize: 28, fontWeight: 600, color: TINTA, marginTop: 4}}>R$ 100,00 para cada</div>
          <svg width={460} height={140} style={{position: 'absolute', left: -10, top: 0, overflow: 'visible'}}>
            <path d="M8 92 C 120 70, 260 56, 450 30" fill="none" stroke={VERMELHO} strokeWidth={10} strokeLinecap="round" strokeDasharray={500} strokeDashoffset={r(500 * (1 - risco))} />
          </svg>
        </div>
        {alerta > 0 && <div style={{marginTop: 18, fontSize: 26, fontWeight: 700, color: VERMELHO, transform: `scale(${r(alerta)})`, transformOrigin: '0 50%'}}>Você comeu R$ 38,00</div>}
      </Vidro>
      <Personagem src="04-amigo-adia-pix.png" cx={1330} pe={1050} h={980} t0={C.c1 + 0.02} />
    </AbsoluteFill>
  );
};

// ---------- 2b ----------
export const Cena2bH: React.FC = () => {
  const t = useT();
  const c = eback(faixa(t, C.c2 + 0.05, C.c2 + 0.45));
  const digita = t > C.c2 + 0.3 && t < w(1, 6) + 0.05;
  const msg = w(1, 6) + 0.05;
  const bolha = eback(faixa(t, msg, msg + 0.3));
  const visto = t < w(1, 8) + 0.1 ? '' : t < w(1, 8) + 0.38 ? 'há 1 hora' : t < w(1, 8) + 0.62 ? 'há 1 dia' : 'há 3 dias';
  return (
    <AbsoluteFill>
      <FundoClaro t={t} />
      <Titulo linhas={['Tem quem', 'esquece o *Pix*.']} t0={w(1, 4)} x={1010} y={110} size={112} largura={880} />
      <Vidro style={{left: 1010, top: 410, width: 500, padding: 28, transform: `translateY(${r((1 - c) * 120)}px)`, opacity: r(clamp(c * 2)), zIndex: 6}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14, paddingBottom: 18, borderBottom: '1.5px solid rgba(23,18,43,.08)'}}>
          <div style={{width: 58, height: 58, borderRadius: 18, background: COR, color: '#fff', fontWeight: 800, fontSize: 24, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>JS</div>
          <div><div style={{fontSize: 28, fontWeight: 800}}>Jantar de sexta</div><div style={{fontSize: 21, fontWeight: 500, color: CINZA}}>6 participantes</div></div>
        </div>
        <div style={{height: 150, position: 'relative', marginTop: 20}}>
          {digita && (
            <div style={{display: 'inline-flex', gap: 8, background: '#fff', borderRadius: 26, padding: '20px 24px', boxShadow: '0 6px 16px rgba(40,20,90,.08)'}}>
              {[0, 1, 2].map((i) => <div key={i} style={{width: 13, height: 13, borderRadius: '50%', background: CINZA, transform: `translateY(${r(Math.sin(t * 14 - i * 0.9) * 5)}px)`}} />)}
            </div>
          )}
          {t >= msg && (
            <div style={{display: 'inline-block', background: '#fff', borderRadius: '8px 28px 28px 28px', padding: '16px 24px', boxShadow: '0 8px 20px rgba(40,20,90,.10)', transform: `scale(${r(bolha)})`, transformOrigin: '0 0'}}>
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
      <Personagem src="05-capivara-esperando.png" cx={560} pe={1050} h={960} t0={C.c2 + 0.02} tremor={[[w(1, 8) + 0.2, C.circ + 0.4, 3]]} />
    </AbsoluteFill>
  );
};

// ---------- 3 ----------
export const Cena3H: React.FC = () => {
  const t = useT();
  const raio = eio(faixa(t, C.circ, C.circ + 0.38)) * 1150;
  const ic = w(2, 0) + 0.02;
  const pq = faixa(t, ic, ic + 0.7);
  const dy = -(1 - bounce(pq)) * 360;
  const brilho = faixa(t, w(2, 2) + 0.05, w(2, 2) + 0.6);
  const flt = Math.sin(Math.max(0, t - ic - 0.7) * 2.4) * 8;
  return (
    <AbsoluteFill style={{clipPath: `circle(${r(raio)}px at 960px 540px)`}}>
      <Chapado />
      {t >= ic && (
        <div style={{position: 'absolute', left: 805, top: 90, width: 310, height: 310, transform: `translateY(${r(dy + flt)}px) rotate(${r((1 - pq) * -14)}deg)`, opacity: r(clamp(pq * 6))}}>
          <div style={{position: 'absolute', inset: 0, borderRadius: 78, overflow: 'hidden'}}>
            <Img src={img('07-icone-app.png')} style={{width: 310, height: 310}} />
            <div style={{position: 'absolute', top: -100, bottom: -100, width: 100, left: r(-160 + brilho * 560), transform: 'rotate(20deg)',
              background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.55), rgba(255,255,255,0))'}} />
          </div>
        </div>
      )}
      <div style={{position: 'absolute', top: 452, width: W, textAlign: 'center', fontFamily: TIT, fontWeight: 600, fontSize: 58, color: '#fff',
        opacity: r(0.85 * faixa(t, w(2, 0), w(2, 0) + 0.25)), transform: `translateY(${r((1 - eout(faixa(t, w(2, 0), w(2, 0) + 0.3))) * 30)}px)`}}>Conheça o</div>
      <div style={{position: 'absolute', top: 515, width: W, textAlign: 'center', fontFamily: TIT, fontWeight: 800, fontSize: 250, color: '#fff', letterSpacing: -8, lineHeight: 1}}>
        {'Racha'.split('').map((l, i) => {
          const p = faixa(t, w(2, 2) - 0.08 + i * 0.045, w(2, 2) + 0.3 + i * 0.045);
          return <span key={i} style={{display: 'inline-block', transform: `translateY(${r((1 - eback(p)) * 160)}px)`, opacity: r(clamp(p * 4))}}>{l}</span>;
        })}
      </div>
      <div style={{position: 'absolute', top: 820, width: W, textAlign: 'center', fontFamily: UI, fontWeight: 600, fontSize: 40, color: CREME,
        opacity: r(faixa(t, w(2, 2) + 0.4, w(2, 2) + 0.7))}}>cada um paga o que consumiu</div>
    </AbsoluteFill>
  );
};

// ---------- 4 ----------
export const Cena4H: React.FC = () => {
  const t = useT();
  const fase2 = w(3, 3) - 0.12, fase3 = w(3, 8) - 0.1;
  const ent = eout(faixa(t, C.c4, C.c4 + 0.5));
  const desl = (a: number) => eio(faixa(t, a, a + 0.22));
  const d2 = desl(fase2), d3 = desl(fase3);
  return (
    <AbsoluteFill>
      <FundoClaro t={t} />
      <Titulo linhas={['Fotografou', 'a *conta*.']} t0={w(3, 0)} tSai={fase2 - 0.08} x={110} y={340} size={96} largura={660} />
      <Titulo linhas={['Cada um', 'marcou *o seu*.']} t0={w(3, 3)} tSai={fase3 - 0.08} x={110} y={340} size={96} largura={660} />
      <Titulo linhas={['*Pix*', 'resolvido.']} t0={w(3, 8)} x={110} y={340} size={96} largura={660} />
      <Celular x={790} y={52} h={990} rotY={r((1 - ent) * -25 - 4)} flut={Math.sin(t * 2) * 7 + (1 - ent) * 160}>
        <div style={{position: 'absolute', inset: 0, transform: `translateX(${r(-d2 * 557)}px)`}}><TelaCamera t={t} /></div>
        {t >= fase2 && <div style={{position: 'absolute', inset: 0, transform: `translateX(${r((1 - d2) * 557 - d3 * 557)}px)`}}><TelaMarcar t={t} /></div>}
        {t >= fase3 && <div style={{position: 'absolute', inset: 0, transform: `translateX(${r((1 - d3) * 557)}px)`}}><TelaPix t={t} /></div>}
      </Celular>
      <Personagem src="03-capivara-indignada.png" cx={1560} pe={1050} h={950} t0={C.c4 + 0.05} tSai={w(3, 8) - 0.14} z={6} />
      <Personagem src="08-capivara-aliviada.png" cx={1560} pe={1050} h={930} t0={w(3, 8) - 0.02} z={6} />
    </AbsoluteFill>
  );
};

// ---------- 9 ----------
export const Cena9H: React.FC = () => {
  const t = useT();
  const t1 = w(8, 2), t2 = w(8, 5), t3 = w(8, 9);
  const barra = eio(faixa(t, t2 + 0.1, t2 + 0.95));
  const frase = 'faz o anúncio do Racha';
  const letras = Math.floor(clamp((t - t3 - 0.1) / 0.75) * frase.length);
  const envia = t >= w(8, 14);
  const pulso = envia ? eback(faixa(t, w(8, 14), w(8, 14) + 0.3)) : 0;
  const seta = (y: number, tt: number) => (
    <svg width={60} height={46} style={{position: 'absolute', left: 980, top: y, opacity: r(faixa(t, tt, tt + 0.2))}} viewBox="0 0 60 50">
      <path d="M30 4 L30 40 M14 26 L30 42 L46 26" fill="none" stroke={COR} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
  return (
    <AbsoluteFill>
      <FundoClaro t={t} />
      <Titulo linhas={['Foi', '*simples*:']} t0={w(8, 0)} x={110} y={360} size={130} largura={600} />
      {seta(352, t2 - 0.1)}
      {seta(640, t3 - 0.1)}
      <Passo t={t} t0={t1} x={730} largura={560} y={110} n={1} titulo="Baixei o Claude" fundoIcone="transparent" icone={<LogoClaude size={92} />}>
        <div style={{display: 'flex', alignItems: 'center', gap: 12, fontSize: 24, fontWeight: 700, color: VERDE, opacity: r(faixa(t, t1 + 0.35, t1 + 0.55))}}>
          <Check size={28} cor={VERDE} /> download concluído
        </div>
      </Passo>
      <Passo t={t} t0={t2} x={730} largura={560} y={398} n={2} titulo="Instalei o Prisma" fundoIcone="#fff" icone={<LogoPrisma w={80} />}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
          <div style={{flex: 1, height: 18, borderRadius: 9, background: 'rgba(107,59,245,.14)', overflow: 'hidden'}}>
            <div style={{width: `${r(barra * 100)}%`, height: '100%', background: COR, borderRadius: 9}} />
          </div>
          <div style={{width: 120, fontSize: 24, fontWeight: 800, color: barra >= 1 ? VERDE : COR}}>{barra >= 1 ? 'pronto' : `${Math.round(barra * 100)}%`}</div>
        </div>
      </Passo>
      <Passo t={t} t0={t3} x={730} largura={560} y={686} n={3} titulo="Pedi o vídeo"
        icone={<svg width={50} height={50} viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" fill="#fff" /></svg>}>
        <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
          <div style={{flex: 1, height: 64, borderRadius: 18, background: '#fff', border: '2px solid rgba(107,59,245,.25)', display: 'flex', alignItems: 'center', padding: '0 18px',
            fontSize: 26, fontWeight: 600, color: TINTA, whiteSpace: 'nowrap', overflow: 'hidden'}}>
            {frase.slice(0, letras)}
            <span style={{width: 3, height: 32, background: COR, marginLeft: 3, opacity: Math.floor(t * 4) % 2 ? 1 : 0.15}} />
          </div>
          <div style={{width: 64, height: 64, borderRadius: 18, background: envia ? COR : 'rgba(107,59,245,.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${r(envia ? pulso : 1)})`}}>
            <svg width={32} height={32} viewBox="0 0 24 24"><path d="M12 19V6 M6 11l6-6 6 6" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
        </div>
      </Passo>
      <Personagem src="08-capivara-aliviada.png" cx={1600} pe={1050} h={940} t0={C.c7 + 0.03} />
    </AbsoluteFill>
  );
};

// ---------- 10 ----------
export const Cena10H: React.FC = () => {
  const t = useT();
  const pq = w(9, 3);
  const bate = 1 - faixa(t, pq, pq + 0.3);
  const ps = t >= pq ? lerp(1.5, 1, eout(faixa(t, pq, pq + 0.22))) : 0;
  const pill = eback(faixa(t, w(9, 6), w(9, 6) + 0.35));
  const resp = 1 + Math.sin(Math.max(0, t - w(9, 6) - 0.4) * 5) * 0.025;
  const logo = eback(faixa(t, pq + 0.25, pq + 0.6));
  const CX = 600; // centro da coluna da esquerda
  return (
    <AbsoluteFill>
      <Chapado flash={t >= pq ? bate : 0} />
      <Titulo linhas={['Quer *aprender*?']} t0={w(9, 0)} x={CX - 500} y={170} size={84} modo="chapado" alinhar="center" largura={1000} />
      <div style={{position: 'absolute', left: CX - 500, width: 1000, top: 320, textAlign: 'center', fontFamily: TIT, fontWeight: 600, fontSize: 52, color: CREME,
        opacity: r(faixa(t, w(9, 2), w(9, 2) + 0.2) * (1 - faixa(t, pq - 0.08, pq)))}}>Digite…</div>
      {t >= pq && (
        <div style={{position: 'absolute', left: CX - 500, width: 1000, top: 290, textAlign: 'center', fontFamily: TIT, fontWeight: 800, fontSize: 236, letterSpacing: -6, color: '#fff', lineHeight: 1,
          transform: `scale(${r(ps)})`, opacity: r(clamp(faixa(t, pq, pq + 0.06)))}}>PRISMA</div>
      )}
      <div style={{position: 'absolute', left: CX - 500, width: 1000, top: 570, textAlign: 'center', fontFamily: UI, fontWeight: 600, fontSize: 40, color: '#fff',
        opacity: r(0.9 * faixa(t, w(9, 7), w(9, 7) + 0.3))}}>que eu te mostro como fazer</div>
      {logo > 0 && (
        <div style={{position: 'absolute', left: CX - 130, top: 680, transform: `scale(${r(logo)}) translateY(${r(Math.sin(t * 2.2) * 8)}px)`,
          filter: 'drop-shadow(0 20px 30px rgba(20,6,70,.45))'}}>
          <LogoPrisma w={260} />
        </div>
      )}
      <Personagem src="10-capivara-comentarios.png" cx={1440} pe={760} h={630} t0={w(9, 1)} chao="chapado" />
      {pill > 0 && (
        <div style={{position: 'absolute', left: 1440 - 500, width: 1000, top: 810, display: 'flex', justifyContent: 'center'}}>
          <div style={{background: CREME, color: COR, fontFamily: TIT, fontWeight: 800, fontSize: 74, letterSpacing: -2, padding: '20px 48px', borderRadius: 999,
            boxShadow: '0 24px 50px rgba(20,6,70,.4)', transform: `scale(${r(pill * resp)})`, display: 'flex', alignItems: 'center', gap: 20}}>
            <svg width={60} height={60} viewBox="0 0 24 24"><path d="M4 6.5C4 5.1 5.1 4 6.5 4h11C18.9 4 20 5.1 20 6.5v7c0 1.4-1.1 2.5-2.5 2.5H11l-4.5 4v-4C5.1 16 4 14.9 4 13.5z" fill={COR} /></svg>
            Comente PRISMA
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
