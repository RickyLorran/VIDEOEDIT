#!/usr/bin/env python3
"""Casa o TEXTO DO ROTEIRO com os TEMPOS da transcrição (Mac e Windows).

A transcrição acerta o tempo mas às vezes junta palavras ("Euma"), troca palavras ("um" no lugar de "o")
ou erra nomes. Este script mantém as palavras exatas do roteiro e pega o tempo de cada uma pela posição
das letras na transcrição.

uso: uv run --project .claude/ferramentas python .claude/ferramentas/legenda/casar_texto.py <palavras.json> "<texto do roteiro>"
     (reescreve o arquivo; guarda o original em <palavras>.transcricao.json)
"""
import json, os, re, shutil, sys, unicodedata

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass


def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    return "".join(c for c in s if c.isalnum() and not unicodedata.combining(c))


def casar(palavras, texto):
    # linha do tempo por letra da transcrição
    marcas = []
    for w in palavras:
        n = norm(w["text"]) or "x"
        for k in range(len(n)):
            marcas.append(w["start"] + (w["end"] - w["start"]) * k / len(n))
    marcas.append(palavras[-1]["end"])
    alvo = texto.split()
    total_t = sum(len(norm(w["text"]) or "x") for w in palavras)
    total_r = sum(len(norm(a) or "x") for a in alvo)
    out, pos = [], 0
    for a in alvo:
        n = len(norm(a) or "x")
        i0 = int(round(pos * total_t / total_r)); i1 = int(round((pos + n) * total_t / total_r))
        out.append({"text": a, "start": round(marcas[min(i0, len(marcas) - 1)], 3), "end": round(marcas[min(max(i1 - 1, i0), len(marcas) - 1)], 3)})
        pos += n
    out[-1]["end"] = palavras[-1]["end"]
    return out


if __name__ == "__main__":
    arq, texto = sys.argv[1], sys.argv[2]
    w = json.load(open(arq, encoding="utf-8")); w = w if isinstance(w, list) else w["words"]
    bak = arq.replace(".json", ".transcricao.json")
    if not os.path.exists(bak): shutil.copy(arq, bak)
    novo = casar(w, texto)
    json.dump(novo, open(arq, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(" ".join(f"{x['text']}@{x['start']:.2f}" for x in novo))
