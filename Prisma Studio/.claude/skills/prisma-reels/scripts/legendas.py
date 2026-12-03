#!/usr/bin/env python3
"""Gera compositions/legendas.html no estilo aprovado.

Uso:
  uv run python legendas.py --grupos grupos.json --transcript assets/transcript.json --out compositions/legendas.html

grupos.json = lista de [inicio, fim, top_px, "texto com *destaque*"]
  - top_px: 650 nos takes B (animação em cima + rosto), 1180 nos takes A (só animação),
    1420 abaixo do cartão de rosto no meio, 905 para legenda "no meio da tela" (classe grande).
  - *palavra* ou *duas palavras* = destaque em serifa itálica sobre marca-texto lavanda. Um por grupo.
  - Corrija o que o Whisper erra: "cloud" -> Claude, "ytdlt" -> yt-dlp, etc.
Cada palavra aparece no tempo exato em que é falada (tirado do transcript do vídeo já cortado).
"""
import argparse, json


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--grupos", required=True)
    ap.add_argument("--transcript", required=True)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    d = json.load(open(a.transcript, encoding="utf-8")); W = d if isinstance(d, list) else d["words"]
    G = json.load(open(a.grupos, encoding="utf-8"))
    html, js = [], []
    for i, (s, e, top, txt) in enumerate(G):
        gid = f"lg{i}"; parts = txt.split(); toks = []; k = 0
        while k < len(parts):
            p = parts[k]
            if p.startswith("*") and not p.endswith("*"):
                q = [p]; k += 1
                while not parts[k].endswith("*"): q.append(parts[k]); k += 1
                q.append(parts[k]); toks.append(" ".join(q))
            else:
                toks.append(p)
            k += 1
        ws = [x["start"] for x in W if s - 0.1 <= x["start"] < e - 0.05]
        n = len(toks)
        times = [max(s, ws[j]) for j in range(n)] if len(ws) >= n else [s + (e - s) * 0.6 * j / max(n, 1) for j in range(n)]
        sp = []
        for j, t in enumerate(toks):
            wid = f"{gid}w{j}"; tj = round(times[j], 2)
            if t.startswith("*"):
                sp.append(f'<span class="marca" id="{wid}"><span class="marca-bg"></span><span class="marca-tx">{t.strip("*")}</span></span>')
                js.append(f'tl.fromTo("#{wid} .marca-bg", {{ scaleX: 0, rotation: -1.2 }}, {{ scaleX: 1, rotation: -1.2, duration: 0.18, ease: "power3.out" }}, {tj});')
                js.append(f'tl.fromTo("#{wid} .marca-tx", {{ opacity: 0, y: 14, filter: "blur(6px)" }}, {{ opacity: 1, y: 0, filter: "blur(0px)", duration: 0.14, ease: "power4.out" }}, {round(tj + 0.08, 2)});')
            else:
                sp.append(f'<span class="w" id="{wid}">{t}</span>')
                js.append(f'tl.fromTo("#{wid}", {{ opacity: 0, y: 14, filter: "blur(6px)" }}, {{ opacity: 1, y: 0, filter: "blur(0px)", duration: 0.12, ease: "power4.out" }}, {tj});')
        cls = "grupo meio" if top == 905 else "grupo"
        html.append(f'    <div id="{gid}" class="clip {cls}" data-start="{s}" data-duration="{round(e - s, 2)}" style="top:{top}px">{" ".join(sp)}</div>')
        js.append(f'tl.to("#{gid}", {{ opacity: 0, duration: 0.07, ease: "power2.in" }}, {round(e - 0.07, 2)});')
    open(a.out, "w", encoding="utf-8").write(f'''<template>
  <style>
    @font-face {{ font-family: "Inter Tight"; font-weight: 800; src: url("assets/fonts/InterTight-ExtraBold.woff2") format("woff2"); }}
    @font-face {{ font-family: "Instrument Serif"; font-style: italic; font-weight: 400; src: url("assets/fonts/InstrumentSerif-Italic.woff2") format("woff2"); }}
    #root {{ position: absolute; inset: 0; }}
    .grupo {{ position: absolute; left: 0; right: 0; text-align: center; padding: 0 80px; overflow: visible;
      font-family: "Inter Tight", sans-serif; font-weight: 800; font-size: 74px; line-height: 1.04; letter-spacing: -.03em; color: #1d1f22; }}
    .grupo.meio {{ font-size: 104px; }}
    .w {{ display: inline-block; }}
    .marca {{ position: relative; display: inline-block; padding: 0 .14em; }}
    .marca-bg {{ position: absolute; left: 0; right: 0; top: .26em; bottom: .02em; border-radius: 999px; background: #a99bf7; transform-origin: 0% 50%; }}
    .marca-tx {{ position: relative; display: inline-block; font-family: "Instrument Serif", serif; font-style: italic; font-weight: 400; font-size: 1.16em; letter-spacing: -.01em; color: #1d1f22; }}
  </style>
  <div id="root" data-composition-id="legendas" data-width="1080" data-height="1920">
{chr(10).join(html)}
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    {(chr(10) + "    ").join(js)}
    window.__timelines["legendas"] = tl;
  </script>
</template>
''')
    print(f"{a.out}: {len(G)} grupos")


if __name__ == "__main__":
    main()
