"""Motor de som do Prisma: monta a trilha final a partir de uma lista de eventos.

Camadas (padrão do Prisma):
- voz        : só a narração (VoiceStudio do aluno; ElevenLabs na conta do autor)
- música     : trilha em loop, abaixa sob a voz e pode sair antes do fim (silêncio cômico)
- ambiente   : cama contínua (mata, cidade, sala)
- eventos    : cada ação visível tem um som, posicionado pelo IMPACTO no quadro exato:
    "earshot:<id>"  → banco do Earshot (transições, brilhos, impactos, interface)
    "kit:<pasta>"   → uma fatia sorteada de um kit (fatiar.py) com variação de tom e volume: passos e
                      materiais granulares a partir de gravações realistas (ElevenLabs, CC0, gravação própria)
    "foley:<nome>"  → foley gerado só por código (foley.py); serve para cliques e estalos, NÃO para
                      passos em folhas (soa como bateria, medido com o Earshot)
    "arquivo:<wav>" → arquivo pronto (ElevenLabs, gravação licenciada)

uso: uv run --project .claude/ferramentas python .claude/ferramentas/som/som.py <pasta-do-projeto>      (lê <projeto>/scripts/som.json, grava assets/mix.wav)

som.json:
{ "duracao": 30, "lufs": -14, "pico": -1.5,
  "voz": [{"src": "assets/voz/l1.wav", "at": 0.5}],
  "musica": {"src": "assets/trilha.wav", "db": -12, "fim": 29.1, "fade": 0.5, "abaixa": 9},
  "ambiente": {"src": "assets/sfx/ambiente-mata.wav", "db": -20},   (ou lista: [{"src","db","de","ate"}])
  música também aceita "volume": [[t, dB], ...] (automação: baixar, cortar, voltar) e
  "compor": {"estilo": "tenso|alegre|comedia|documentario|epico|reflexivo", "semente": 1, "acentos": [6.0], "fim": 29.0}
  → o Prisma compõe uma trilha original com instrumentos CC0 (musica/musica.py) no lugar de "src";
  voz aceita "filtro": "abafado" | "radio" | <filtro ffmpeg> e "db".
  "efeitos_abaixa": dB que os efeitos abaixam enquanto alguém fala (padrão 6). Regra: durante a fala,
  música + efeitos ficam pelo menos 10 dB abaixo da voz (RMS) e nenhum pico de efeito passa o pico da voz.
  "incluir": ["scripts/eventos.json"],
  "eventos": [{"t": 12.0, "som": "earshot:whoosh_fast/whip", "db": -8, "pan": 0.3, "apex": 0.3, "seed": 1}] }

Todo "db" (eventos, música, ambiente) é relativo à voz (0 = mesmo nível). Padrões: foley -11, earshot -8,
música -12 (e mais "abaixa" dB sob a fala), ambiente -20.
"""
import json, os, subprocess, sys, hashlib, tempfile
import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import foley

SR = foley.SR
CACHE = os.path.join(tempfile.gettempdir(), "prisma-som-cache")
os.makedirs(CACHE, exist_ok=True)


def ler(path):
    """Qualquer áudio → estéreo float32 48 kHz (via ffmpeg)."""
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()


def db(x): return 10 ** (x / 20)


def filtrar(x, af):
    """aplica um filtro do ffmpeg a um buffer estéreo"""
    raw = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-af", af, "-f", "f32le", "-ar", str(SR), "-ac", "2", "-"],
                         input=x.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2)[: len(x)].copy()


def curva(N, pontos):
    """automação de volume: [[t, dB], ...] interpolada → ganho linear"""
    if not pontos: return np.ones(N)
    ts = np.arange(N) / SR
    return db(np.interp(ts, [p[0] for p in pontos], [p[1] for p in pontos]))


def rms_db(x):
    v = x[np.abs(x).max(axis=1) > 1e-4] if x.ndim == 2 else x
    return 20 * np.log10(np.sqrt((v ** 2).mean()) + 1e-12)


def pan2(mono, p):
    p = float(np.clip(p, -1, 1)); a = (p + 1) * np.pi / 4
    return np.stack([mono * np.cos(a), mono * np.sin(a)], axis=1)


def earshot(sid, seed=None, apex=None, dur=None, pitch=None):
    key = hashlib.md5(json.dumps([sid, seed, apex, dur, pitch]).encode()).hexdigest()[:12]
    wav = os.path.join(CACHE, key + ".wav"); meta = wav + ".json"
    if not os.path.exists(meta):
        cmd = ["earshot", "sfx", "render", sid, "-o", wav, "--json"]
        if seed is not None: cmd += ["--seed", str(seed)]
        if apex is not None: cmd += ["--apex", str(apex)]
        if dur is not None: cmd += ["--dur", str(dur)]
        if pitch is not None: cmd += ["--pitch", str(pitch)]
        out = subprocess.run(cmd, capture_output=True, text=True, check=True).stdout
        json.dump(json.loads(out)["meta"], open(meta, "w", encoding="utf-8"))
    m = json.load(open(meta, encoding="utf-8"))
    x = ler(wav).mean(axis=1)
    return x, m["peak_s"]


def evento_audio(ev, base):
    som = ev["som"]; tipo, nome = som.split(":", 1)
    if tipo == "earshot":
        x, pico = earshot(nome, ev.get("seed"), ev.get("apex"), ev.get("dur"), ev.get("pitch"))
        padrao = -8
    elif tipo == "foley":
        kw = {k: ev[k] for k in ("forca", "tamanho", "dur") if k in ev}
        x, pico = foley.render(nome, seed=ev.get("seed", int(ev["t"] * 1000)), **kw)
        padrao = -11
    elif tipo == "kit":                                      # pasta de fatias (fatiar.py): uma por evento
        pasta = os.path.join(base, nome)
        fs = sorted(f for f in os.listdir(pasta) if f.endswith(".wav"))
        rng = np.random.default_rng(ev.get("seed", int(ev["t"] * 1000)))
        x = ler(os.path.join(pasta, fs[rng.integers(len(fs))])).mean(axis=1)
        tom = ev.get("tom", 1.0) * rng.uniform(0.96, 1.04)        # tom > 1 = mais agudo e curto (bicho menor)
        if abs(tom - 1) > 1e-3:
            q = 100; x = resample_poly(x, q, int(round(q * tom)))
        if ev.get("dur"): 
            m = int(ev["dur"] * SR); x = x[:m].copy(); g = min(len(x), int(0.12 * SR)); x[-g:] *= np.linspace(1, 0, g) ** 2
        x = x * rng.uniform(0.8, 1.0)
        pico = 0.012
        padrao = -11
    elif tipo == "arquivo":
        x = ler(os.path.join(base, nome)).mean(axis=1)
        if ev.get("inicio"): x = x[int(ev["inicio"] * SR):]
        if ev.get("corte"):
            x = x[: int(ev["corte"] * SR)].copy(); g = min(len(x), int(0.15 * SR)); x[-g:] *= np.linspace(1, 0, g) ** 2
        pico = ev.get("pico", 0.0)
        padrao = -11
    else:
        raise ValueError(f"tipo de som desconhecido: {som}")
    x = x / (np.sqrt((x[np.abs(x) > 1e-4 * np.abs(x).max()] ** 2).mean()) + 1e-9) * db(-20)   # nível de referência
    return x, pico, ev.get("db", padrao)


def colocar(buf, x, inicio):
    i = int(round(inicio * SR))
    if i < 0: x = x[-i:]; i = 0
    j = min(len(buf), i + len(x))
    if j > i: buf[i:j] += x[: j - i]


def envoltoria(v, ataque=0.06, soltura=0.45):
    """Envoltória da voz (0..1) para abaixar a música sob a fala."""
    a = np.abs(v).max(axis=1)
    h = int(0.01 * SR); n = len(a) // h
    blk = a[: n * h].reshape(n, h).max(axis=1)
    on = (blk > db(-38)).astype(float)
    out = np.zeros(n); y = 0.0
    ka, kr = 1 - np.exp(-0.01 / ataque), 1 - np.exp(-0.01 / soltura)
    for k in range(n):
        y += (on[k] - y) * (ka if on[k] > y else kr); out[k] = y
    return np.repeat(out, h)[: len(a)]


def mixar(proj):
    cfg = json.load(open(os.path.join(proj, "scripts/som.json"), encoding="utf-8"))
    DUR = cfg["duracao"]; N = int(DUR * SR)
    voz = np.zeros((N, 2), np.float32)
    for v in cfg["voz"]:
        x = ler(os.path.join(proj, v["src"]))
        if v.get("filtro"):                                            # ex.: "abafado" = atrás de uma porta
            fx_ = {"abafado": "lowpass=f=900,lowpass=f=900,aecho=0.6:0.5:35:0.25", "radio": "highpass=f=400,lowpass=f=3000"}.get(v["filtro"], v["filtro"])
            x = filtrar(x, fx_)
        x = x * db(-20 - rms_db(x) + v.get("db", 0))                  # todas as falas no mesmo nível
        colocar(voz, x, v["at"])
    fx = np.zeros((N, 2), np.float32)
    evs = list(cfg.get("eventos", []))
    for inc in cfg.get("incluir", []):
        evs += json.load(open(os.path.join(proj, inc), encoding="utf-8"))
    for ev in evs:
        x, pico, g = evento_audio(ev, proj)
        colocar(fx, pan2(x * db(g), ev.get("pan", 0)), ev["t"] - pico)
    amb = np.zeros((N, 2), np.float32)
    ambs = cfg.get("ambiente") or []
    if isinstance(ambs, dict): ambs = [ambs]
    for a in ambs:                                                    # {"src","db","de","ate","fade"}
        x = ler(os.path.join(proj, a["src"]))
        x = np.tile(x, (N // len(x) + 1, 1))[:N] * db(-20 + a.get("db", -20) - rms_db(x))
        de, ate, fd = a.get("de", 0), a.get("ate", DUR), a.get("fade", 1.0 if a.get("de", 0) == 0 else 0.15)
        ts = np.arange(N) / SR
        g = np.clip((ts - de) / max(fd, 1e-3), 0, 1) * np.clip((ate - ts) / 0.15, 0, 1)
        amb += (x * g[:, None]).astype(np.float32)
    mus = np.zeros((N, 2), np.float32)
    if cfg.get("musica"):
        m = cfg["musica"]
        if m.get("compor"):                                       # trilha original composta pelo Prisma (instrumentos CC0)
            c = m["compor"]; m.setdefault("src", f"assets/trilha-{c['estilo']}.wav")
            alvo = os.path.join(proj, m["src"])
            if not os.path.exists(alvo) or c.get("refazer"):
                sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "musica"))
                import musica as MU, soundfile as sf
                x_, _ = MU.compor(c["estilo"], c.get("duracao", DUR), c.get("bpm"), c.get("semente", 1), c.get("acentos", []), c.get("fim"))
                os.makedirs(os.path.dirname(alvo), exist_ok=True); sf.write(alvo, x_, MU.S.SR)
                print("trilha composta:", m["src"])
        x = ler(os.path.join(proj, m["src"]))
        x = np.tile(x, (N // len(x) + 1, 1))[:N] * db(-20 + m.get("db", -12) - rms_db(x))
        g = np.ones(N)
        g[: int(0.6 * SR)] = np.linspace(0, 1, int(0.6 * SR))
        if m.get("fim") is not None:
            i0 = int(m["fim"] * SR); i1 = min(N, i0 + int(m.get("fade", 0.5) * SR))
            g[i0:i1] *= np.linspace(1, 0, i1 - i0); g[i1:] = 0
        duck = 1 - envoltoria(voz) * (1 - db(-m.get("abaixa", 9)))
        mus = (x * (g * duck * curva(N, m.get("volume")))[:, None]).astype(np.float32)
    # efeitos também abaixam sob a fala (a voz sempre na frente); "efeitos_abaixa" em dB, padrão 6
    fx = (fx * (1 - envoltoria(voz) * (1 - db(-cfg.get("efeitos_abaixa", 6))))[:, None]).astype(np.float32)
    mix = voz + fx + amb + mus
    tmp = os.path.join(CACHE, "pre.wav"); wavfile.write(tmp, SR, mix.astype(np.float32))
    for nome, st in (("voz", voz), ("efeitos", fx), ("ambiente", amb), ("musica", mus)):   # stems para revisão
        os.makedirs(os.path.join(proj, "renders/stems"), exist_ok=True)
        wavfile.write(os.path.join(proj, f"renders/stems/{nome}.wav"), SR, st.astype(np.float32))
    # master: loudnorm em duas passagens (linear), pico verdadeiro limitado
    L, TP = cfg.get("lufs", -14), cfg.get("pico", -1.5)
    m1 = subprocess.run(["ffmpeg", "-hide_banner", "-i", tmp, "-af", f"loudnorm=I={L}:TP={TP}:LRA=11:print_format=json", "-f", "null", "-"],
                        capture_output=True, text=True).stderr
    js = json.loads(m1[m1.rindex("{"): m1.rindex("}") + 1])
    af = (f"loudnorm=I={L}:TP={TP}:LRA=11:measured_I={js['input_i']}:measured_TP={js['input_tp']}:"
          f"measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true,"
          f"aresample={SR},apad,atrim=0:{DUR}")
    out = os.path.join(proj, "assets/mix.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", af, "-ac", "2", "-c:a", "pcm_s24le", out], check=True)
    print(f"mix ok: {out}  ({len(evs)} eventos)")


if __name__ == "__main__":
    mixar(os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else "."))
