"""Acerta os tempos das palavras pelo som da voz (corrige legenda atrasada).

Os tempos que vêm da geração de voz ou da transcrição podem chegar 0,2–0,4 s atrasados,
principalmente no começo de cada frase e depois de pausas. Este script mede onde a voz
realmente começa e termina cada trecho falado (energia do áudio) e ajusta as palavras:
- o início do primeiro trecho vira o início da primeira palavra;
- cada pausa real (> 0,1 s de silêncio) prende a primeira palavra depois dela ao fim da pausa;
- o fim da fala prende o fim da última palavra;
- entre esses pontos, os tempos são esticados ou encolhidos proporcionalmente.
Grava <falas>-alinhado.json ao lado do original; o montar.mjs usa o alinhado se existir.
uso: uv run --project .claude/ferramentas python .claude/ferramentas/legenda/alinhar.py <pasta-do-projeto>   (lê scripts/config.json)
"""
import json, os, subprocess, sys
import numpy as np

D = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.getcwd()   # pasta do projeto
HOP = 0.01

def envelope(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32); h = int(16000 * HOP); n = len(x) // h
    db = 20 * np.log10(np.sqrt((x[: n * h].reshape(n, h) ** 2).mean(1)) + 1e-9)
    return np.convolve(db, np.ones(3) / 3, "same")

def trechos(db, limiar=None, min_sil=0.1):
    """Trechos com voz: [(início, fim)] em segundos."""
    if limiar is None: limiar = max(db.max() - 24, -45)
    voz = db > limiar
    out, k, n = [], 0, len(voz)
    while k < n:
        if voz[k]:
            a = k
            while k < n and voz[k]: k += 1
            out.append([a * HOP, k * HOP])
        else: k += 1
    # junta trechos separados por silêncio curto
    j = []
    for a, b in out:
        if j and a - j[-1][1] < min_sil: j[-1][1] = b
        else: j.append([a, b])
    return [t for t in j if t[1] - t[0] > 0.04]

def alinhar(words, wav):
    tr = trechos(envelope(wav))
    if not tr: return words, []
    anc = [(words[0]["start"], tr[0][0])]
    usados = {0}
    for a, b in tr[1:]:
        # a primeira palavra que, pelos tempos originais, começa depois do início desta pausa
        sil_ini = [t[1] for t in tr if t[1] <= a][-1]
        cand = [i for i, w in enumerate(words) if w["start"] > sil_ini - 0.05 and i not in usados]
        if not cand: continue
        i = cand[0]
        if i == 0 or abs(words[i]["start"] - a) > 0.8: continue
        usados.add(i); anc.append((words[i]["start"], a))
    anc.append((words[-1]["end"], tr[-1][1]))
    anc.sort()
    xs = [a for a, _ in anc]; ys = [b for _, b in anc]
    f = lambda t: float(np.interp(t, xs, ys))
    out = [{**w, "start": round(f(w["start"]), 3), "end": round(f(w["end"]), 3)} for w in words]
    return out, anc

if __name__ == "__main__":
    cfg = json.load(open(os.path.join(D, "scripts/config.json"), encoding="utf-8"))
    for l in cfg["lines"]:
        src = os.path.join(D, l["words"])
        words = json.load(open(src, encoding="utf-8"))
        novo, anc = alinhar(words, os.path.join(D, l["audio"]))
        dst = src.replace(".json", "-alinhado.json")
        json.dump(novo, open(dst, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        dif = [f"{w['text']} {n['start'] - w['start']:+.2f}" for w, n in zip(words, novo)]
        print(f"{l['id']}: " + ", ".join(dif))
