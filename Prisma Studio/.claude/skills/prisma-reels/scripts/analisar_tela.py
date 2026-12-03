#!/usr/bin/env python3
"""Lê uma gravação de tela (aula) e diz, a cada 1/4 s: se é só a câmera ou a tela, e onde a tela está mudando.

uso: uv run --project .claude/ferramentas python .claude/skills/prisma-reels/scripts/analisar_tela.py <video> <saida.json> [--bolha 22,778,218,247]

saída: {"fps": 4, "modo": ["tela"|"camera", ...], "atividade": [[x0,y0,x1,y1,fração] | null, ...], "bolha": [...]}
  coordenadas em pixels de 1920x1080; "fração" = parte da tela que mudou.
"""
import argparse, json, subprocess, sys
import numpy as np

W, H, FPS = 320, 180, 4
K = 1920 / W


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video"); ap.add_argument("saida")
    ap.add_argument("--bolha", default="22,778,218,247")
    a = ap.parse_args()
    bx, by, bw, bh = [int(v) for v in a.bolha.split(",")]
    cmd = ["ffmpeg", "-v", "error", "-i", a.video, "-vf", f"fps={FPS},scale={W}:{H},format=gray", "-f", "rawvideo", "-"]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    n = len(raw) // (W * H)
    fr = np.frombuffer(raw[: n * W * H], dtype=np.uint8).reshape(n, H, W).astype(np.int16)
    mask = np.ones((H, W), bool)                                   # ignora a bolha da câmera e a faixa do Dock
    mask[int(by / K) - 2: int((by + bh) / K) + 2, max(0, int(bx / K) - 2): int((bx + bw) / K) + 2] = False
    mask[int(1040 / K):, :] = False
    modo, ativ, bord = [], [], []
    for i in range(n):
        f = fr[i]
        gx = np.abs(np.diff(f, axis=1))[: H - 1, :]; gy = np.abs(np.diff(f, axis=0))[:, : W - 1]
        g = (gx + gy) > 60
        # na tela, a bolha da câmera tem uma borda nítida em cima e à direita; só com a câmera, a imagem é contínua ali
        top, rgt, x0b, x1b, y1b = round(by / K), round((bx + bw) / K), round(bx / K) + 2, round((bx + bw) / K) - 2, round((by + bh) / K) - 2
        e1 = np.abs(f[top + 1, x0b:x1b] - f[top - 2, x0b:x1b]).mean()
        e2 = np.abs(f[top + 2:y1b, rgt - 2] - f[top + 2:y1b, rgt + 1]).mean()
        bord.append(float((e1 + e2) / 2))
        if i == 0:
            ativ.append(None); continue
        d = (np.abs(f - fr[i - 1]) > 18) & mask
        frac = float(d.mean())
        if frac < 0.0004 or frac > 0.35:
            ativ.append(None if frac < 0.0004 else [0, 0, 1920, 1080, round(frac, 4)]); continue
        ys, xs = np.nonzero(d)
        x0, x1 = np.percentile(xs, [3, 97]); y0, y1 = np.percentile(ys, [3, 97])
        ativ.append([int(x0 * K), int(y0 * K), int(x1 * K), int(y1 * K), round(frac, 4)])
    b = np.array(bord)
    # câmera: pouca borda nítida (sala desfocada) e cor média clara; tela: muito texto
    lim = 30.0
    for v in b: modo.append("camera" if v < lim else "tela")
    # suaviza: blocos menores que 2 s seguem o vizinho
    m = modo[:]
    i = 0
    while i < len(m):
        j = i
        while j < len(m) and m[j] == m[i]: j += 1
        if j - i < 2 * FPS and i > 0:
            for k in range(i, j): m[k] = m[i - 1]
        i = j
    json.dump({"fps": FPS, "modo": m, "atividade": ativ, "borda": [round(x, 4) for x in b.tolist()], "limite": lim,
               "bolha": [bx, by, bw, bh]}, open(a.saida, "w", encoding="utf-8"))
    trocas = [(k / FPS, m[k]) for k in range(len(m)) if k == 0 or m[k] != m[k - 1]]
    print(f"{n} quadros; limite de borda {lim:.3f}; trocas: " + ", ".join(f"{t:.1f}s {x}" for t, x in trocas))


if __name__ == "__main__":
    try: sys.stdout.reconfigure(encoding="utf-8")
    except Exception: pass
    main()
