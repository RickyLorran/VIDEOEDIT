#!/usr/bin/env python3
"""Renderiza os efeitos sonoros com o EarShot e escreve as tags <audio> já sincronizadas.

Uso:
  uv run python sons.py --plano sons.json --assets "<projeto>/assets" --out sons-tags.html

sons.json = lista de [nome, som_do_banco, tempo_na_tela_s, volume, [extras opcionais do earshot]]
  ex.: ["whoosh-a1", "whoosh_fast/crisp", 3.15, 0.32, []]
O script mede o pico de cada som e coloca o início para o pico cair 1 quadro depois da imagem.
Cole o conteúdo de sons-tags.html dentro do #root do index.html (depois das legendas).
Banco completo: `earshot sfx list`.
"""
import argparse, json, os, subprocess


def achar(o, keys):
    if isinstance(o, dict):
        for k in keys:
            if k in o and isinstance(o[k], (int, float)):
                return o[k]
        for v in o.values():
            r = achar(v, keys)
            if r is not None:
                return r
    return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--plano", required=True)
    ap.add_argument("--assets", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--trilha-inicial", type=int, default=4)
    a = ap.parse_args()
    os.makedirs(os.path.join(a.assets, "sfx"), exist_ok=True)
    tags = []
    for i, item in enumerate(json.load(open(a.plano, encoding="utf-8"))):
        nome, som, t, vol = item[:4]; extras = item[4] if len(item) > 4 else []
        wav = os.path.join(a.assets, "sfx", f"{nome}.wav")
        r = subprocess.run(["earshot", "sfx", "render", som, "-o", wav, "--json", "--sr", "48000"] + extras,
                           capture_output=True, text=True, check=True)
        j = json.loads(r.stdout)
        pico = achar(j, ["peak_s", "peak_time_s", "apex_s", "sync_s", "peak"]) or 0
        dur = achar(j, ["dur_s", "duration_s", "length_s"]) or 1
        ini = round(max(0, t + 1 / 30 - pico), 3)
        tags.append(f'      <audio id="sfx-{i:02d}-{nome}" class="clip" src="assets/sfx/{nome}.wav" data-start="{ini}" '
                    f'data-duration="{round(dur, 3)}" data-track-index="{a.trilha_inicial + i}" data-volume="{vol}"></audio>')
    open(a.out, "w", encoding="utf-8").write("\n".join(tags) + "\n")
    print(f"{len(tags)} sons -> {a.out}")


if __name__ == "__main__":
    main()
