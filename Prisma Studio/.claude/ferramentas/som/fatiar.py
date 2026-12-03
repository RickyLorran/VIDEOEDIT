"""Fatia uma gravação de foley (passos, batidas, folhas) num kit de sons isolados.

Cada ataque detectado vira uma fatia com fade, normalizada. Use fatias LONGAS para materiais
granulares (folhas secas, cascalho, neve): ~0,6–0,7 s. Fatias curtas (< 0,3 s) de folhas soam
como chimbal ou caixa de bateria (medido com o Earshot em 10/11/2026).

uso: python3 fatiar.py <gravacao> <pasta-do-kit> [duracao=0.65] [intervalo-minimo=0.12]
"""
import numpy as np, subprocess, sys, os
from scipy.io import wavfile
SR = 48000

def ler(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()

def fatiar(x, dur=0.65, minsep=0.12, pre=0.005):
    h = int(0.005 * SR); n = len(x) // h
    dbv = 20 * np.log10(np.sqrt((x[: n * h].reshape(n, h) ** 2).mean(1)) + 1e-9)
    flux = np.maximum(0, np.diff(dbv, prepend=dbv[0])); thr = dbv.max() - 30; on = []
    for k in range(1, n):
        if dbv[k] > thr and flux[k] > 4 and (not on or (k - on[-1]) * h / SR > minsep): on.append(k)
    out = []
    for k in on:
        i = max(0, k * h - int(pre * SR)); s = x[i: i + int(dur * SR)].copy()
        if len(s) < int(dur * SR * 0.6): continue
        f = int(0.004 * SR); s[:f] *= np.linspace(0, 1, f)
        g = int(min(0.25, dur / 2) * SR); s[-g:] *= np.linspace(1, 0, g) ** 2
        out.append(s / (np.abs(s).max() + 1e-9))
    return out

if __name__ == "__main__":
    src, pasta = sys.argv[1], sys.argv[2]
    dur = float(sys.argv[3]) if len(sys.argv) > 3 else 0.65
    sep = float(sys.argv[4]) if len(sys.argv) > 4 else 0.12
    os.makedirs(pasta, exist_ok=True)
    fs = fatiar(ler(src), dur, sep)
    for j, s in enumerate(fs): wavfile.write(os.path.join(pasta, f"{j:02d}.wav"), SR, (s * 0.8).astype(np.float32))
    print(f"kit: {len(fs)} fatias em {pasta}")
