#!/usr/bin/env python3
"""Monta o index.html de uma aula (16:9) no padrão aprovado: zoom suave onde a tela muda, câmera do canto fixa,
rosto em tela cheia quando a gravação é só câmera, títulos discretos no canto de cima. Sem legenda.

uso: uv run --project .claude/ferramentas python .claude/skills/prisma-reels/scripts/montar_aula.py <projeto> [--titulos titulos.json] [--zoom-max 1.5]

<projeto>/assets/fala-cortada.mp4 e <projeto>/analise.json (de analisar_tela.py) precisam existir.
titulos.json = [[tempo, numero_ou_null, "RÓTULO", "Texto com <em>destaque</em>"], ...]
zooms.json (opcional, no projeto) substitui os zooms automáticos: [[inicio, fim, fx, fy, escala], ...]
"""
import argparse, json, os, shutil, subprocess

AQUI = os.path.dirname(os.path.abspath(__file__))
FONTES = os.path.join(AQUI, "..", "template", "assets", "fonts")


def blocos(modo, fps):
    out, i = [], 0
    while i < len(modo):
        j = i
        while j < len(modo) and modo[j] == modo[i]: j += 1
        out.append([i / fps, j / fps, modo[i]]); i = j
    return out


def zooms_auto(an, zmax, dur):
    fps, at, modo = an["fps"], an["atividade"], an["modo"]
    nb = int(len(at) / fps)
    bins = []
    for b in range(nb):
        box, big = None, False
        for k in range(b * fps, min(len(at), (b + 1) * fps)):
            v = at[k]
            if not v or modo[k] != "tela": continue
            if v[4] > 0.08: big = True; continue
            box = v[:4] if box is None else [min(box[0], v[0]), min(box[1], v[1]), max(box[2], v[2]), max(box[3], v[3])]
        bins.append((box, big))
    Z, b = [], 0
    while b < nb:
        box, big = bins[b]
        if not box or big or (box[2] - box[0]) > 1000 or (box[3] - box[1]) > 560:
            b += 1; continue
        u, e, vazio = box[:], b + 1, 0
        while e < nb and e - b < 14:
            bx, bg = bins[e]
            if bg: break
            if bx is None:
                vazio += 1
                if vazio > 3: break
                e += 1; continue
            nu = [min(u[0], bx[0]), min(u[1], bx[1]), max(u[2], bx[2]), max(u[3], bx[3])]
            if (nu[2] - nu[0]) > 1000 or (nu[3] - nu[1]) > 560: break
            u, vazio = nu, 0; e += 1
        e -= vazio
        if e - b >= 3:
            w, h = max(u[2] - u[0], 200) + 240, max(u[3] - u[1], 120) + 200
            s = min(zmax, 1920 / w, 1080 / h)
            if s >= 1.2:
                Z.append([max(0.0, b - 0.4), min(dur, e + 0.6), (u[0] + u[2]) / 2 / 1920, (u[1] + u[3]) / 2 / 1080, round(s, 2)])
        b = max(e, b + 1)
    out = []                                    # junta zooms colados e mantém respiro entre eles
    for z in Z:
        if out and z[0] - out[-1][1] < 1.5:
            p = out[-1]
            if abs(z[2] - p[2]) < 0.12 and abs(z[3] - p[3]) < 0.12: p[1] = z[1]; continue
            z[0] = p[1] + 1.2
            if z[1] - z[0] < 2.5: continue
        out.append(z)
    return out


def afasta_bolha(Z, bolha):
    """Empurra o centro do zoom para a direita até o canto da câmera original sair da tela ou ficar sob a câmera fixa."""
    bx, by, bw, bh = bolha
    for z in Z:
        s = z[4]
        Y = min(0, max(1080 - 1080 * s, 540 - z[3] * 1080 * s))
        topo = by * s + Y
        X_max = -(bx + bw) * s if topo < by + bh - 1.1 * bh else bx + 1.1 * bw - (bx + bw) * s
        fx_min = (960 - X_max) / (1920 * s)
        z[2] = round(max(z[2], fx_min), 3)
    return Z


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("projeto"); ap.add_argument("--titulos"); ap.add_argument("--zoom-max", type=float, default=1.5)
    a = ap.parse_args()
    P = a.projeto
    an = json.load(open(os.path.join(P, "analise.json"), encoding="utf-8"))
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                                os.path.join(P, "assets", "fala-cortada.mp4")], capture_output=True, text=True).stdout)
    dur = round(dur - 0.05, 2)
    bx, by, bw, bh = an["bolha"]
    zj = os.path.join(P, "zooms.json")
    Z = json.load(open(zj, encoding="utf-8")) if os.path.exists(zj) else zooms_auto(an, a.zoom_max, dur)
    Z = afasta_bolha(Z, an["bolha"])
    if not os.path.exists(zj): json.dump(Z, open(zj, "w", encoding="utf-8"), indent=0)
    T = json.load(open(a.titulos, encoding="utf-8")) if a.titulos else []
    B = blocos(an["modo"], an["fps"])
    os.makedirs(os.path.join(P, "assets", "fonts"), exist_ok=True)
    for f in os.listdir(FONTES): shutil.copy(os.path.join(FONTES, f), os.path.join(P, "assets", "fonts", f))
    for f in ("hyperframes.json", "package.json"):
        src = os.path.join(AQUI, "..", "template", f)
        if os.path.exists(src) and not os.path.exists(os.path.join(P, f)): shutil.copy(src, os.path.join(P, f))

    js = []
    for s0, s1, m in B:                         # modo de cada trecho
        if m == "camera":
            js.append(f'      camera({s0:.2f}, {s1:.2f});')
        else:
            js.append(f'      tela({s0:.2f});')
    for z0, z1, fx, fy, s in Z:
        js.append(f'      zoom({z0:.2f}, {z1:.2f}, {fx:.3f}, {fy:.3f}, {s});')
    tit_html = []
    for i, (t, num, rot, txt) in enumerate(T):
        n = f'<div class="num">{num}</div>' if num else ""
        tit_html.append(f'      <div class="tit" id="t{i}">{n}<div class="barra"></div><div><div class="k">{rot}</div><div class="t">{txt}</div></div></div>')
        js.append(f'      titulo("#t{i}", {float(t):.2f});')
    html = open(os.path.join(AQUI, "aula-base.html"), encoding="utf-8").read()
    html = (html.replace("%DUR%", f"{dur}").replace("%BX%", str(bx)).replace("%BY%", str(by)).replace("%BW%", str(bw)).replace("%BH%", str(bh))
            .replace("%BX2%", str(bx + bw)).replace("%BY2%", str(by + bh)).replace("%TITULOS%", "\n".join(tit_html)).replace("%JS%", "\n".join(js))
            .replace("%FIM%", f"{dur - 0.6:.2f}"))
    open(os.path.join(P, "index.html"), "w", encoding="utf-8").write(html)
    print(f"{P}: {dur}s, {len(Z)} zooms, {sum(1 for b in B if b[2]=='camera')} trechos só câmera, {len(T)} títulos")


if __name__ == "__main__":
    main()
