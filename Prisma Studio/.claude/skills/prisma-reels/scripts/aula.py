#!/usr/bin/env python3
"""Edita uma aula 16:9 de ponta a ponta no padrão aprovado (Mac e Windows).

uso (de dentro de Prisma Studio):
  uv run --project .claude/ferramentas python .claude/skills/prisma-reels/scripts/aula.py <gravacao> <projeto> \
      [--remover 12.3-15.0 ...] [--titulos titulos.json]

Passos: lê a tela da gravação (câmera x tela) → acha as esperas → corta respiros, erros e esperas (60 qps, qualidade máxima)
→ lê a tela do vídeo cortado → monta o index.html com zooms e títulos.
titulos.json usa tempos da GRAVAÇÃO ORIGINAL ([[tempo, numero|null, "RÓTULO", "texto com <em>destaque</em>"]]);
o script converte para o tempo do vídeo cortado.
Transcrição da gravação: <projeto>/assets/transcript-bruto.json (protege o começo de cada palavra).
"""
import argparse, json, os, subprocess, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
PY = ["uv", "run", "--project", ".claude/ferramentas", "python"]


def run(args):
    r = subprocess.run(args, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if r.returncode != 0:
        sys.exit(r.stderr[-2000:])
    return r.stdout.strip(), r.stderr.strip()


def novo(o, seg):
    acc = 0.0
    for a, b in seg:
        if o < a: return acc
        if o <= b: return acc + (o - a)
        acc += b - a
    return acc


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("gravacao"); ap.add_argument("projeto")
    ap.add_argument("--remover", nargs="*", default=[]); ap.add_argument("--titulos")
    ap.add_argument("--sem-esperas", action="store_true")
    a = ap.parse_args()
    P, A = a.projeto, os.path.join(a.projeto, "assets")
    os.makedirs(A, exist_ok=True)
    s = lambda n: os.path.join(AQUI, n)
    ab = os.path.join(P, "analise-bruto.json")
    if not os.path.exists(ab): print(run(PY + [s("analisar_tela.py"), a.gravacao, ab])[0])
    rem = list(a.remover)
    if not a.sem_esperas:
        tb = os.path.join(A, "transcript-bruto.json")
        out, err = run(PY + [s("esperas.py"), a.gravacao, ab] + (["--palavras", tb] if os.path.exists(tb) else []))
        print("esperas:", err)
        rem += out.split()
    json.dump({"remover": rem}, open(os.path.join(P, "cortes.json"), "w", encoding="utf-8"), indent=1)
    print(run(PY + [s("preparar.py"), "--src", a.gravacao, "--assets", A, "--horizontal", "--fps", "60", "--crf", "10",
                    "--min", "0.45", "--pad", "0.12", "--remover"] + rem)[0])
    print(run(PY + [s("analisar_tela.py"), os.path.join(A, "fala-cortada.mp4"), os.path.join(P, "analise.json")])[0])
    tit = []
    if a.titulos:
        seg = json.load(open(os.path.join(A, "segmentos.json"), encoding="utf-8"))["segmentos"]
        for t, n, r, x in json.load(open(a.titulos, encoding="utf-8")):
            tit.append([round(max(0.8, novo(float(t), seg)), 2), n, r, x])
    tj = os.path.join(P, "titulos-cortado.json")
    json.dump(tit, open(tj, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    zj = os.path.join(P, "zooms.json")
    if os.path.exists(zj): os.remove(zj)
    print(run(PY + [s("montar_aula.py"), P, "--titulos", tj])[0])


if __name__ == "__main__":
    main()
