#!/usr/bin/env python3
"""Gera o material bruto para estudar um vídeo de referência (Mac e Windows).

uso: uv run --project .claude/ferramentas python .claude/ferramentas/referencias/analisar.py <video> <pasta-saida> [--rajadas 3.6 15.6]

saída em <pasta-saida>:
  folhas/fNN.jpg   1 quadro por segundo, 24 por folha (folha 1 = 0–23 s, folha 2 = 24–47 s…)
  rajadas/         janelas de 1,5 s a 8 quadros/s nos tempos pedidos (para ver movimento)
  cortes.txt       tempos de troca de cena (ffmpeg)
  fala.json        transcrição com tempos por palavra (HyperFrames: Parakeet ou whisper)
  som.txt          leitura do som pelo Earshot (seções, eventos, volume, buracos)
  eventos.json     cortes, flashes e pausas (hyperframes measure)
"""
import argparse, os, re, shutil, subprocess, sys

HF = "hyperframes@0.9.30"
try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass


def run(cmd, out=None, timeout=1800):
    exe = shutil.which(cmd[0]) or cmd[0]
    r = subprocess.run([exe] + cmd[1:], capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=timeout)
    if out: open(out, "w", encoding="utf-8").write(r.stdout)
    return r


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("video"); ap.add_argument("saida"); ap.add_argument("--rajadas", type=float, nargs="*", default=[])
    a = ap.parse_args(); V, O = a.video, a.saida
    for d in ("folhas", "rajadas"): os.makedirs(os.path.join(O, d), exist_ok=True)
    print("folhas de contato…")
    run(["ffmpeg", "-v", "error", "-y", "-i", V, "-vf", "fps=1,scale=200:-2,tile=6x4:padding=4:color=white", os.path.join(O, "folhas", "f%02d.jpg")])
    print("cortes…")
    log = run(["ffmpeg", "-v", "info", "-i", V, "-vf", "select='gt(scene,0.25)',showinfo", "-f", "null", "-"]).stderr
    open(os.path.join(O, "cortes.txt"), "w", encoding="utf-8").write("\n".join(re.findall(r"pts_time:([0-9.]+)", log)))
    for t in a.rajadas:
        run(["ffmpeg", "-v", "error", "-y", "-ss", str(max(0, t - 0.75)), "-t", "1.5", "-i", V, "-vf", "fps=8,scale=240:-2,tile=6x2:padding=4:color=white",
             "-frames:v", "1", os.path.join(O, "rajadas", f"r{t:06.2f}.jpg")])
    print("transcrição…")
    import json, tempfile
    tmpd = tempfile.mkdtemp(prefix="prisma-ref-")               # o HyperFrames grava transcript.json na pasta do projeto (-d)
    tr = run(["npx", "--yes", HF, "transcribe", os.path.abspath(V), "-d", tmpd, "--language", "pt", "--model", "medium", "--json"])
    try:
        info = json.loads(tr.stdout[tr.stdout.index("{"):]); shutil.copy(info["transcriptPath"], os.path.join(O, "fala.json"))
        if os.path.dirname(os.path.abspath(info["transcriptPath"])) != os.path.abspath(tmpd): os.remove(info["transcriptPath"])
    except Exception:
        open(os.path.join(O, "fala.json"), "w", encoding="utf-8").write('{"erro": "transcrição falhou"}')
    shutil.rmtree(tmpd, ignore_errors=True)
    print("som (Earshot)…")
    run(["earshot", "timeline", V], out=os.path.join(O, "som.txt"))
    print("eventos (HyperFrames)…")
    run(["npx", "--yes", HF, "measure", "events", V, "--map"], out=os.path.join(O, "eventos.json"))
    print("pronto:", O)


if __name__ == "__main__":
    main()
