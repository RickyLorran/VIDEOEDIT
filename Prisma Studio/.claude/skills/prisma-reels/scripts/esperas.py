#!/usr/bin/env python3
"""Acha as esperas de uma gravação de tela: trechos ≥ 1 s sem fala (faixa da voz abaixo de -30 dB) em que a tela
também não muda (sem digitação, rolagem ou troca de página). Imprime os trechos no formato do --remover do preparar.py.

uso: uv run --project .claude/ferramentas python .claude/skills/prisma-reels/scripts/esperas.py <video> <analise.json> [--min 1.0]
(<analise.json> vem de analisar_tela.py rodado no MESMO vídeo)
"""
import argparse, json, subprocess, sys
import numpy as np


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video"); ap.add_argument("analise"); ap.add_argument("--min", type=float, default=1.0)
    ap.add_argument("--voz", type=float, default=-32.0)
    ap.add_argument("--palavras", help="transcrição da MESMA gravação (json com words); o início de cada palavra nunca é cortado")
    a = ap.parse_args()
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", a.video, "-vn", "-ac", "1", "-ar", "16000", "-af", "highpass=f=200,lowpass=f=3500",
                          "-f", "s16le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype=np.int16).astype(np.float64)
    st = 1600
    n = len(x) // st
    rms = np.sqrt((x[: n * st].reshape(n, st) ** 2).mean(axis=1))
    L = 20 * np.log10(np.maximum(rms, 1) / 32768)
    from scipy.ndimage import median_filter        # mediana de 0,5 s: entre sílabas a voz cai, mas a mediana fica alta
    q = median_filter(L, size=5, mode="nearest") < a.voz
    if a.palavras:
        d = json.load(open(a.palavras, encoding="utf-8")); W = d if isinstance(d, list) else d["words"]
        for w in W:                                 # protege o começo de cada palavra dita (0,5 s)
            k = int(w["start"] * 10)
            q[max(0, k - 1): k + 5] = False
    an = json.load(open(a.analise, encoding="utf-8")); fps = an["fps"]; at = an["atividade"]; modo = an["modo"]
    out, i = [], 0
    while i < n:
        if not q[i]: i += 1; continue
        j = i
        while j < n and q[j]: j += 1
        t0, t1 = i / 10, j / 10
        if t1 - t0 >= a.min:
            k0, k1 = int(t0 * fps), min(len(at), int(t1 * fps))
            fr = [at[k][4] if at[k] else 0.0 for k in range(k0, k1)]
            cam = sum(1 for k in range(k0, k1) if modo[k] == "camera")
            mexe = (np.mean(fr) if fr else 0) > 0.0015 or (max(fr) if fr else 0) > 0.02
            if not mexe and cam < (k1 - k0) / 2:  # só tela parada (no rosto em tela cheia, a pausa pode ser expressiva)
                out.append((t0 + 0.05, t1 - 0.05))
        i = j
    print(" ".join(f"{s:.2f}-{e:.2f}" for s, e in out))
    print(f"{len(out)} esperas, {sum(e - s for s, e in out):.1f} s", file=sys.stderr)


if __name__ == "__main__":
    main()
