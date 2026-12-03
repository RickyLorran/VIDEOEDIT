#!/usr/bin/env python3
"""Baixa as bibliotecas de instrumentos CC0 usadas nas trilhas do Prisma (Mac e Windows, só biblioteca padrão).

  VCSL (Versilian Community Sample Library, CC0)         ~285 MB
  VSCO 2 Community Edition (Versilian Studios, CC0)      ~414 MB

Os pacotes são os mesmos que a LemoLab (Lemo-Opuscar, MIT) publica no release "assets", com o índice de notas pronto.
Destino: .claude/ferramentas/som/instrumentos/   Retoma se cair. Confere o SHA-256.
uso: python3 .claude/ferramentas/instalar/baixar_instrumentos.py   (Windows: py ...)
"""
import hashlib, json, os, shutil, sys, tarfile, urllib.request

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
DEST = os.path.join(RAIZ, "ferramentas", "som", "instrumentos")
BASE = "https://github.com/lemomo-ai/lemo-opuscar/releases/download/assets/"
PACOTES = {
    "vcsl": ("instruments-vcsl.tar", 284682240, "3ed8f753500e629485e323fc7f883b35aca6a77a1ab04522d1d47037d503f6e1"),
    "vsco2ce": ("instruments-vsco2ce.tar", 413911040, "231297103cb4a3123707ddb7b284e5ea3aed0b8d77c0b891360b4d3efe8b586f"),
}


def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""): h.update(b)
    return h.hexdigest()


def baixar(url, tmp, tam):
    tem = os.path.getsize(tmp) if os.path.exists(tmp) else 0
    if tem > tam: os.remove(tmp); tem = 0
    while tem < tam:
        rq = urllib.request.Request(url, headers={"Range": f"bytes={tem}-"} if tem else {})
        with urllib.request.urlopen(rq, timeout=60) as r, open(tmp, "ab") as f:
            while True:
                b = r.read(1 << 20)
                if not b: break
                f.write(b); tem += len(b)
                print(f"\r  {tem / 1e6:.0f}/{tam / 1e6:.0f} MB", end="", flush=True)
    print()


def main():
    os.makedirs(DEST, exist_ok=True)
    for lib, (arq, tam, h) in PACOTES.items():
        if os.path.isdir(os.path.join(DEST, lib)): print(f"✓ {lib} já está instalado"); continue
        tmp = os.path.join(DEST, arq + ".part")
        print(f"↓ {lib} ({tam / 1e6:.0f} MB)"); baixar(BASE + arq, tmp, tam)
        if sha(tmp) != h: os.remove(tmp); sys.exit(f"✗ {lib}: arquivo corrompido, rode de novo")
        with tarfile.open(tmp) as t:
            for m in t.getmembers():                                   # extrai com segurança (sem sair da pasta)
                alvo = os.path.abspath(os.path.join(DEST, m.name))
                if not alvo.startswith(os.path.abspath(DEST)): sys.exit("✗ pacote inválido")
            t.extractall(DEST)
        os.remove(tmp)
        # o pacote traz instruments/<lib> e index.json na raiz do tar; normaliza para DEST/<lib>
        for cand in (os.path.join(DEST, "core", "audio", "instruments"), os.path.join(DEST, "instruments")):
            if os.path.isdir(cand):
                for n in os.listdir(cand): shutil.move(os.path.join(cand, n), os.path.join(DEST, n))
                shutil.rmtree(os.path.join(DEST, "core") if "core" in cand else cand, ignore_errors=True)
        print(f"✓ {lib}")
    print("Instrumentos prontos em", DEST)


if __name__ == "__main__":
    main()
