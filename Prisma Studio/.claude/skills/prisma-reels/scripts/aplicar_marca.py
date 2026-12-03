#!/usr/bin/env python3
"""Aplica a marca do aluno (marca.json) num projeto de Reels: troca cores e fontes do template pelas da marca.

O template de Reels usa uma paleta-fonte fixa; cada cor dela tem um PAPEL (fundo, tinta, destaque…).
Este script troca cada cor pelo papel equivalente da marca, e as fontes pelas 4 fontes da marca.

uso (de dentro de Prisma Studio, Mac ou Windows):
  uv run python .claude/skills/prisma-reels/scripts/aplicar_marca.py --projeto 5-projetos/<projeto> --marca 0-marcas/<nome>/marca.json
  (sem --marca: usa a marca padrão do Prisma)
"""
import argparse, json, os, re, shutil, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
PADRAO = os.path.join(AQUI, "..", "..", "prisma-marca", "padrao", "marca.json")
FONTES_PADRAO = os.path.join(AQUI, "..", "template", "assets", "fonts")

# paleta-fonte do template (os valores literais que aparecem no HTML) → papel
FONTE = {"#f1ece2": "fundo", "#d9d1c2": "ponto", "#e7e0d3": "cartao", "#cdc4b3": "borda", "#1d1f22": "tinta",
         "#5e5950": "suave", "#a99bf7": "marcatexto", "#6c5ce0": "acento", "#2b2675": "titulo", "#d1d84e": "selo"}
RGB_FONTE = {"241,236,226": "fundo", "43,38,117": "titulo"}
FAMILIAS = {"Inter Tight": "forte", "Instrument Serif": "destaque", "Geist Mono": "mono", "Geist": "texto"}
ARQUIVOS = {"InterTight-ExtraBold.woff2": "forte", "InstrumentSerif-Italic.woff2": "destaque",
            "Geist-Medium.woff2": "texto", "GeistMono-Medium.woff2": "mono"}


def rgb(h): h = h.lstrip("#"); return ",".join(str(int(h[i:i + 2], 16)) for i in (0, 2, 4))


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--projeto", required=True); ap.add_argument("--marca", default=PADRAO)
    a = ap.parse_args()
    m = json.load(open(a.marca, encoding="utf-8")); cores = m["cores"]; fontes = m["fontes"]
    pasta_marca = os.path.dirname(os.path.abspath(a.marca))
    dst_f = os.path.join(a.projeto, "assets", "fonts"); os.makedirs(dst_f, exist_ok=True)
    for papel, f in fontes.items():                                      # copia os arquivos de fonte da marca
        for cand in (os.path.join(pasta_marca, "fontes", f["arquivo"]), os.path.join(FONTES_PADRAO, f["arquivo"])):
            if os.path.exists(cand): shutil.copy(cand, os.path.join(dst_f, f["arquivo"])); break
        else: print(f"aviso: fonte {f['arquivo']} não encontrada (papel {papel})")
    n = 0
    for raiz, _, arqs in os.walk(a.projeto):
        if "node_modules" in raiz or ".hyperframes" in raiz: continue
        for nome in arqs:
            if not nome.endswith((".html", ".css")): continue
            p = os.path.join(raiz, nome); s = open(p, encoding="utf-8").read(); o = s
            s = re.sub(r"#[0-9a-fA-F]{6}\b", lambda k: cores[FONTE[k.group(0).lower()]] if k.group(0).lower() in FONTE else k.group(0), s)
            s = re.sub(r"rgba\((\d+,\d+,\d+)", lambda k: f"rgba({rgb(cores[RGB_FONTE[k.group(1)]])}" if k.group(1) in RGB_FONTE else k.group(0), s)
            for arq, papel in ARQUIVOS.items(): s = s.replace(f"fonts/{arq}", f"fonts/{fontes[papel]['arquivo']}")
            def fam(k):
                nomef = k.group(1)
                return f'"{fontes[FAMILIAS[nomef]]["familia"]}"' if nomef in FAMILIAS else k.group(0)
            s = re.sub(r'"(Inter Tight|Instrument Serif|Geist Mono|Geist)"', fam, s)
            if s != o: open(p, "w", encoding="utf-8").write(s); n += 1
    json.dump(m, open(os.path.join(a.projeto, "marca-aplicada.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"marca '{m['nome']}' aplicada em {n} arquivos")


if __name__ == "__main__":
    try: sys.stdout.reconfigure(encoding="utf-8")
    except Exception: pass
    main()
