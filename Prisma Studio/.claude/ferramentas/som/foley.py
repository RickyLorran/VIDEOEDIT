"""Foley gerado só por código, por paleta de material.

AVISO (medido com o Earshot em 10/11/2026): passos, tombos e folhas daqui foram ouvidos como
"caixa de bateria". Para passos e materiais granulares use um kit de gravação real (fatiar.py +
"kit:" no som.py). Daqui, use só estalos curtos (graveto) ou como reforço baixo.

Método adaptado da LemoLab (Lemo-Opuscar, core/audio/sfx.py, licença MIT, (c) 2026 LemoLab):
cada som nasce de ruído filtrado + ressonâncias + envelopes, e cada ocorrência recebe uma
semente própria (variação sem "metralhadora"). Todos os sons de uma paleta usam as mesmas faixas
de frequência e o mesmo "ambiente", por isso soam coesos entre si.

Uso: from foley import render; x = render("mata:casco", forca=0.8, tamanho=1.0, seed=12)
Retorna mono float32 a 48 kHz, com o impacto (pico) em `PICO[nome]` segundos.
"""
import numpy as np
from scipy.signal import butter, sosfilt

SR = 48000


def _t(d): return np.arange(int(round(d * SR))) / SR
def _env(d, tau): return np.exp(-_t(d) / tau)
def _bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], "band", fs=SR, output="sos"), x)
def _lp(x, f, o=2): return sosfilt(butter(o, f, "low", fs=SR, output="sos"), x)
def _hp(x, f, o=2): return sosfilt(butter(o, f, "high", fs=SR, output="sos"), x)
def _norm(x, p=1.0):
    m = np.abs(x).max(); return x * (p / m) if m > 0 else x


def _crunch(rng, d, dens, lo=1800, hi=7500, tau=0.004):
    """Folhas secas sendo esmagadas: grãos curtos de ruído espalhados no tempo."""
    n = int(d * SR); x = np.zeros(n)
    k = max(1, int(dens * d))
    for _ in range(k):
        i = int(rng.beta(1.3, 2.6) * (n - 1))           # mais grãos no começo
        g = int(rng.uniform(0.002, 0.009) * SR)
        if i + g >= n: continue
        grain = rng.standard_normal(g) * np.exp(-np.arange(g) / (tau * SR)) * rng.uniform(0.3, 1.0)
        x[i:i + g] += grain
    return _bp(x, lo, hi)


# ——— paleta "mata": chão de folhas secas, terra fofa, galhos ———
def casco(rng, forca=1.0, tamanho=1.0):
    """Casco pisando em terra com folhas secas. tamanho 1 = adulto, ~0.6 = filhote."""
    d = 0.22; t = _t(d)
    f0 = 95 / tamanho ** 0.6 * rng.uniform(0.9, 1.1)
    thud = np.sin(2 * np.pi * f0 * t * (1 - 0.25 * t / d)) * _env(d, 0.028 * tamanho ** 0.5)
    hoof = _bp(rng.standard_normal(len(t)), 900 / tamanho ** 0.3, 3200) * _env(d, 0.0035)
    crunch = _crunch(rng, d, dens=260 * (0.5 + forca), lo=1600, hi=7000) * (0.55 + 0.25 * forca)
    dirt = _lp(rng.standard_normal(len(t)), 600) * _env(d, 0.02) * 0.6
    x = thud * (0.9 * tamanho ** 0.7) + hoof * 0.5 + crunch + dirt
    return _norm(x) * (0.35 + 0.65 * forca)


def folhagem(rng, dur=0.6, forca=1.0):
    """Galho com folhas passando rente (na lente): farfalhar que cresce e some."""
    t = _t(dur); u = t / dur
    sw = np.sin(np.pi * u) ** 1.4
    hiss = _bp(rng.standard_normal(len(t)), 2500, 9000) * 0.35
    body = _bp(rng.standard_normal(len(t)), 400, 1800) * 0.4
    x = (hiss + body) * sw + _crunch(rng, dur, dens=900 * forca, lo=1500, hi=8000) * sw * 1.4
    return _norm(x) * forca


def tombo(rng, forca=1.0, tamanho=1.0):
    """Corpo pequeno caindo de peito nas folhas: baque + esmagar longo."""
    d = 0.6; t = _t(d)
    thud = np.sin(2 * np.pi * 70 / tamanho ** 0.5 * t) * _env(d, 0.06)
    knock = _bp(rng.standard_normal(len(t)), 150, 900) * _env(d, 0.03)
    crunch = _crunch(rng, 0.45, dens=900, lo=1400, hi=7000)
    crunch = np.pad(crunch, (int(0.01 * SR), 0))[: len(t)]
    crunch = np.pad(crunch, (0, len(t) - len(crunch)))
    x = thud * 1.1 + knock * 0.8 + crunch * 1.0
    return _norm(x) * forca


def graveto(rng, forca=1.0):
    """Graveto estalando sob a pata."""
    d = 0.12; t = _t(d)
    snap = _bp(rng.standard_normal(len(t)), 1200, 5000) * _env(d, 0.006)
    res = sum(a * np.sin(2 * np.pi * f * rng.uniform(0.9, 1.1) * t) * _env(d, tau) for f, a, tau in [(820, 0.5, 0.012), (1650, 0.35, 0.008)])
    return _norm(snap + res) * forca


SONS = {"mata:casco": casco, "mata:folhagem": folhagem, "mata:tombo": tombo, "mata:graveto": graveto}
PICO = {"mata:casco": 0.004, "mata:folhagem": None, "mata:tombo": 0.01, "mata:graveto": 0.002}  # None = metade da duração


def render(nome, seed=0, **kw):
    if nome not in SONS: raise KeyError(f"foley desconhecido: {nome} (existem: {', '.join(SONS)})")
    rng = np.random.default_rng(seed)
    x = SONS[nome](rng, **kw).astype(np.float32)
    pico = PICO[nome] if PICO[nome] is not None else len(x) / SR / 2
    return x, pico
