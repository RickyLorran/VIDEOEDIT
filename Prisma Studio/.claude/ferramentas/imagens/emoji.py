#!/usr/bin/env python3
"""Baixa emoji 3D da Microsoft (Fluent Emoji, licença MIT) para usar como personagens no motion. Mac e Windows.

uso: uv run --project .claude/ferramentas python .claude/ferramentas/imagens/emoji.py <pasta-destino> "Credit card" "Loudly crying face" ...
     (nomes em inglês, como no catálogo: https://github.com/microsoft/fluentui-emoji/tree/main/assets)
Grava <pasta>/<nome_em_snake>.png (256 px ou mais, fundo transparente). Créditos: "Fluent Emoji © Microsoft, MIT".
"""
import os, sys, urllib.parse, urllib.request

BASE = "https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/"
try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass


def baixar(nome, pasta):
    snake = nome.lower().replace(" ", "_").replace("-", "_")
    tentativas = [f"{nome}/3D/{snake}_3d.png", f"{nome}/Default/3D/{snake}_3d_default.png"]
    for t in tentativas:
        url = BASE + urllib.parse.quote(t)
        try:
            with urllib.request.urlopen(url, timeout=30) as r:
                dst = os.path.join(pasta, f"{snake}.png"); open(dst, "wb").write(r.read())
                return dst
        except Exception:
            continue
    return None


if __name__ == "__main__":
    pasta = sys.argv[1]; os.makedirs(pasta, exist_ok=True)
    for n in sys.argv[2:]:
        d = baixar(n, pasta)
        print(("ok  " + d) if d else f"não achei: {n} (confira o nome no catálogo do Fluent Emoji)")
