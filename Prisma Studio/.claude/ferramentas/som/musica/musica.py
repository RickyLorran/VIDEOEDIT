#!/usr/bin/env python3
"""Compositor de trilhas do Prisma: música ORIGINAL para cada vídeo, tocada com instrumentos reais CC0
(só VCSL e VSCO 2 CE, ambas CC0; nada de Salamander/FreePats/Karoryfer). Sem licença de terceiros na música: a composição é gerada aqui e os samples são CC0.
Mesma semente → mesma música. Funciona igual no Mac e no Windows.

uso:
  uv run --project .claude/ferramentas python .claude/ferramentas/som/musica/musica.py --estilo tenso --duracao 30 --saida assets/trilha.wav
     [--bpm 120] [--semente 7] [--acentos 6.0 12.0 22.0] [--fim 29.5]
estilos: tenso · alegre · comedia · documentario · epico · reflexivo
  --acentos: tempos (s) de cortes/viradas; recebem uma batida do próprio estilo, no tempo exato
  --fim: a música termina com um acorde final nesse tempo (padrão: 0,6 s antes da duração)

A sequência (sampler.py) é da LemoLab (Lemo-Opuscar, MIT). Instrumentos: VCSL e VSCO 2 CE (Versilian Studios, CC0).
"""
import argparse, math, os, sys
import numpy as np
import soundfile as sf

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sampler as S  # noqa: E402

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

NOTAS = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5, "F#": 6, "Gb": 6, "G": 7, "G#": 8, "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11}
MAIOR, MENOR = [0, 2, 4, 5, 7, 9, 11], [0, 2, 3, 5, 7, 8, 10]


def grau(tom, escala, g, oit):
    """nota MIDI do grau g (0 = tônica; pode passar de 7) na oitava oit"""
    base = 12 * (oit + 1) + NOTAS[tom]
    return base + escala[g % 7] + 12 * (g // 7)


def acorde(tom, escala, g, oit, n=3):
    return [grau(tom, escala, g + 2 * k, oit) for k in range(n)]


# —— estilos: tom, escala, bpm, progressão (graus por compasso) e como cada camada toca ——
ESTILOS = {
    "tenso":        dict(tom="D", esc=MENOR, bpm=120, prog=[0, 0, 5, 4],          sala=(.35, .16)),
    "alegre":       dict(tom="G", esc=MAIOR, bpm=112, prog=[0, 4, 5, 3],          sala=(.30, .12)),
    "comedia":      dict(tom="F", esc=MAIOR, bpm=108, prog=[0, 3, 4, 0],          sala=(.25, .10)),
    "documentario": dict(tom="C", esc=MAIOR, bpm=84,  prog=[0, 5, 3, 4],          sala=(.55, .22)),
    "epico":        dict(tom="C", esc=MENOR, bpm=92,  prog=[0, 5, 2, 6],          sala=(.65, .24)),
    "reflexivo":    dict(tom="A", esc=MENOR, bpm=78,  prog=[0, 5, 3, 4],          sala=(.50, .20)),
}


def compor(estilo, duracao, bpm=None, semente=1, acentos=(), fim=None):
    E = ESTILOS[estilo]; tom, esc = E["tom"], E["esc"]; bpm = bpm or E["bpm"]
    S.seed(semente); rng = np.random.default_rng(semente)
    b = 60.0 / bpm; comp = 4 * b
    fim = (duracao - 0.6) if fim is None else fim
    ncomp = max(1, int(math.floor(fim / comp)))
    ev = []
    E_ = lambda t, inst, p, d, v, pan=0.0, g=1.0: ev.append((round(t, 4), inst, p, d, v, pan, g))
    for c in range(ncomp):
        t0 = c * comp; g = E["prog"][c % len(E["prog"])]
        cheio = c >= 2                          # 2 compassos de entrada mais leve, depois tudo
        if estilo == "tenso":
            raiz = grau(tom, esc, g, 2)
            for k in range(8):                  # ostinato de cello em colcheias
                nota = raiz + (0 if k % 4 != 3 else 3)
                E_(t0 + k * b / 2, "cellos_spic", nota, b / 2, .55 + .15 * (k % 2 == 0), -.2)
            E_(t0, "contrabass_pizz", raiz - 12, b, .75, .1)
            E_(t0 + 2 * b, "contrabass_pizz", raiz - 12, b, .6, .1)
            if cheio:
                for p in acorde(tom, esc, g, 4, 3): E_(t0, "violins_trem", p, comp, .32, .3, .7)
                if c % 2 == 0: E_(t0, "timpani", raiz - 12, 1.2, .7, 0, .8)
                E_(t0 + 3.5 * b, "upright", raiz - 12, b, .5, -.3, .6)
        elif estilo == "alegre":
            ch = acorde(tom, esc, g, 3, 3)
            for k in (0, 1.5, 2, 3.5):
                for p in ch: E_(t0 + k * b, "upright", p, b * .9, .5 + .1 * (k == 0), -.15, .8)
            raiz = grau(tom, esc, g, 2)
            for k in range(8): E_(t0 + k * b / 2, "contrabass_pizz", raiz if k % 4 else raiz, b / 2 * .9, .6, 0)
            if cheio:
                for k in range(8): E_(t0 + k * b / 2, "shaker", None, None, .35 + .15 * (k % 2), .3, .6)
                for k in (1, 3): E_(t0 + k * b, "claps", None, None, .55, 0, .7)
                for k in (0, 2): E_(t0 + k * b, "bass_drum", None, None, .7, 0, .8)
                mel = [4, 2, 0, 2] if c % 2 == 0 else [4, 5, 4, 2]
                for k, m in enumerate(mel): E_(t0 + k * b, "glockenspiel", grau(tom, esc, g + m, 5), b, .45, .35, .6)
        elif estilo == "comedia":
            raiz = grau(tom, esc, g, 2)
            for k in range(4): E_(t0 + k * b, "bassoon_stac", raiz if k % 2 == 0 else raiz + 7, b / 2, .6, -.2)
            ch = acorde(tom, esc, g, 4, 3)
            for k in (.5, 1.5, 2.5, 3.5):
                for p in ch: E_(t0 + k * b, "violins_pizz", p, b / 2, .5, .25, .8)
            if cheio:
                mel = [0, 2, 4, 2, 5, 4, 2, 1] if c % 2 == 0 else [4, 4, 5, 6, 7, 6, 4, 2]
                for k, m in enumerate(mel):
                    if rng.random() < .85: E_(t0 + k * b / 2, "clarinet_stac", grau(tom, esc, g + m, 4), b / 2, .5, .1, .8)
                for k in (1, 3): E_(t0 + k * b, "woodblock", None, None, .5, -.3, .6)
                if c % 4 == 3: E_(t0 + 3.5 * b, "xylophone", grau(tom, esc, 7, 5), b, .6, .3, .7)
        elif estilo == "documentario":
            ch = acorde(tom, esc, g, 3, 3)
            for p in ch: E_(t0, "violas", p, comp, .35, -.2, .7)
            E_(t0, "cellos", grau(tom, esc, g, 2), comp, .4, .2, .7)
            arp = ch + [ch[1] + 12]
            for k in range(8): E_(t0 + k * b / 2, "marimba", arp[k % 4] + 12, b / 2, .45 + .1 * (k == 0), .25, .7)
            if cheio and c % 2 == 0:
                for k, m in enumerate([4, 2, 1, 0]): E_(t0 + k * b, "flute", grau(tom, esc, g + m, 5), b * .95, .4, -.1, .6)
            if c % 4 == 0: E_(t0, "harp", grau(tom, esc, g, 4), comp, .45, .3, .6)
        elif estilo == "epico":
            raiz = grau(tom, esc, g, 2)
            for p in acorde(tom, esc, g, 3, 3): E_(t0, "horn", p, comp, .55 if cheio else .4, -.2, .8)
            E_(t0, "trombone", raiz, comp, .45, .2, .7)
            for k in range(8): E_(t0 + k * b / 2, "cellos_spic", raiz + (12 if k % 2 else 0), b / 2, .55, .1)
            E_(t0, "timpani", raiz - 12, 1.5, .8, 0, .9)
            if cheio:
                E_(t0 + 2 * b, "timpani", raiz - 12, 1.0, .6, 0, .8)
                if c % 2 == 0: E_(t0, "gran_cassa", None, None, .7, 0, .7)
                for p in acorde(tom, esc, g, 4, 3): E_(t0, "violins", p, comp, .4, .3, .6)
        elif estilo == "reflexivo":
            ch = acorde(tom, esc, g, 3, 4)
            for k, p in enumerate(ch): E_(t0 + k * b * .5, "upright", p, comp - k * b * .5, .4, -.1, .8)
            E_(t0, "contrabass_pizz", grau(tom, esc, g, 1), comp * .9, .55, 0, .8)
            if cheio:
                for k in range(8): E_(t0 + k * b / 2, "hihat", None, None, .25 + .1 * (k % 2), .25, .45)
                for k in (1, 3): E_(t0 + k * b, "snare", None, None, .3, 0, .5)
    # final: acorde de resolução no tempo `fim`
    gF = 0
    final_inst = {"tenso": ("violins", "timpani"), "alegre": ("upright", "crash"), "comedia": ("violins_pizz", "triangle"),
                  "documentario": ("violas", "harp"), "epico": ("horn", "gran_cassa"), "reflexivo": ("upright", None)}[estilo]
    for p in acorde(tom, esc, gF, 3, 3): E_(fim, final_inst[0], p, max(.6, duracao - fim), .55, 0, .9)
    if final_inst[1]:
        sem_nota = S.load(final_inst[1]).kind == "hit"
        E_(fim, final_inst[1], None if sem_nota else grau(tom, esc, 0, 3), None if sem_nota else 2.0, .7, 0, .8)
    # acentos nos cortes
    hit = {"tenso": "timpani", "alegre": "crash", "comedia": "woodblock", "documentario": "sus_cymbal", "epico": "gran_cassa", "reflexivo": "triangle"}[estilo]
    for t in acentos:
        if 0 <= t < duracao: E_(t, hit, grau(tom, esc, 0, 1) if hit == "timpani" else None, 1.0 if hit == "timpani" else None, .7, 0, .8)
    mix = S.render([e if e[2] is not None else (e[0], e[1], None, e[3], e[4], e[5], e[6]) for e in ev], dur=duracao)
    mix = S.room(mix, size=E["sala"][0], mix=E["sala"][1])
    n = int(round(duracao * S.SR)); mix = mix[:n]
    if len(mix) < n: mix = np.pad(mix, ((0, n - len(mix)), (0, 0)))
    f = int(.05 * S.SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]
    return mix.astype(np.float32), [e[1] for e in ev]


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--estilo", required=True, choices=sorted(ESTILOS)); ap.add_argument("--duracao", type=float, required=True)
    ap.add_argument("--saida", required=True); ap.add_argument("--bpm", type=float); ap.add_argument("--semente", type=int, default=1)
    ap.add_argument("--acentos", type=float, nargs="*", default=[]); ap.add_argument("--fim", type=float)
    a = ap.parse_args()
    mix, insts = compor(a.estilo, a.duracao, a.bpm, a.semente, a.acentos, a.fim)
    os.makedirs(os.path.dirname(os.path.abspath(a.saida)), exist_ok=True)
    sf.write(a.saida, mix, S.SR)
    usados = sorted(set(insts))
    print(f"trilha '{a.estilo}' ({a.duracao:.1f}s) → {a.saida}")
    print("instrumentos:", ", ".join(usados))
    try:
        print("créditos:", S.credits(usados))
    except Exception:
        pass
