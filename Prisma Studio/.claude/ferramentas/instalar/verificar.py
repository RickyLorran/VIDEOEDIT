#!/usr/bin/env python3
"""Confere se este computador tem tudo para o Prisma (Mac e Windows). Só lê, não instala nada.

uso: python3 .claude/ferramentas/instalar/verificar.py        (Mac)
     py .claude\\ferramentas\\instalar\\verificar.py           (Windows)
     ... --json   (saída para máquina)
Só usa a biblioteca padrão do Python 3.8+.
"""
import json, os, platform, shutil, subprocess, sys, urllib.request

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
SO = platform.system()
HF = "hyperframes@0.9.30"


def run(cmd, timeout=180):
    try:
        exe = shutil.which(cmd[0]) or cmd[0]
        r = subprocess.run([exe] + cmd[1:], capture_output=True, text=True, timeout=timeout, encoding="utf-8", errors="replace")
        return r.returncode, (r.stdout or "") + (r.stderr or "")
    except Exception as e:
        return 999, str(e)


def item(nome, ok, detalhe, como=""):
    return {"nome": nome, "ok": bool(ok), "detalhe": detalhe.strip()[:160], "como": como}


def checar():
    r = []
    c, o = run(["node", "--version"]); v = o.strip().lstrip("v")
    okn = c == 0 and v and int(v.split(".")[0]) >= 18
    r.append(item("Node.js 18+", okn, o if c == 0 else "não encontrado", "instalar Node.js LTS"))
    c, o = run(["ffmpeg", "-hide_banner", "-filters"])
    r.append(item("ffmpeg (com lut3d)", c == 0 and " lut3d " in o, "ok" if c == 0 else "não encontrado", "instalar ffmpeg"))
    c, o = run(["ffprobe", "-version"]); r.append(item("ffprobe", c == 0, o.splitlines()[0] if c == 0 else "não encontrado", "vem com o ffmpeg"))
    c, o = run(["uv", "--version"]); r.append(item("uv (Python do Prisma)", c == 0, o, "instalar uv"))
    c, o = run(["earshot", "--help"], 60); r.append(item("Earshot (efeitos e escuta)", c == 0, "ok" if c == 0 else "não encontrado", "uv tool install earshot"))
    if c == 0:
        c2, o2 = run(["earshot", "doctor"], 120)
        r.append(item("Earshot: modelos de escuta", c2 == 0 and "problems: []" in o2.replace("'", '"').replace('"problems": []', "problems: []") or "missing" not in o2.lower(),
                      "ok" if c2 == 0 else o2[-120:], "earshot doctor --fetch"))
    c, o = run(["npx", "--yes", HF, "doctor", "--json"], 300)
    try:
        d = json.loads(o[o.index("{"):o.rindex("}") + 1]); chk = {x.get("name", ""): x.get("ok", x.get("status") == "ok") for x in d.get("checks", [])}
        chrome = any("chrome" in k.lower() and v for k, v in chk.items())
    except Exception:
        chrome = "✓ Chrome" in o
    r.append(item("HyperFrames + navegador de render", c in (0, 1) and chrome, "ok" if chrome else o[-160:], f"npx --yes {HF} doctor"))
    rem = os.path.join(RAIZ, ".claude", "ferramentas", "remotion", "node_modules", "remotion")
    r.append(item("Remotion (motion padrão)", os.path.isdir(rem), "ok" if os.path.isdir(rem) else "faltando", "npm install em .claude/ferramentas/remotion"))
    inst = os.path.join(RAIZ, ".claude", "ferramentas", "som", "instrumentos")
    okm = all(os.path.isdir(os.path.join(inst, l)) for l in ("vcsl", "vsco2ce"))
    r.append(item("Instrumentos CC0 (música)", okm, inst if okm else "faltando", "baixar_instrumentos.py"))
    if "--voz" not in sys.argv:   # VoiceStudio só entra na aula de voz
        livre = shutil.disk_usage(RAIZ).free / 1e9
        r.append(item("Espaço livre (≥ 10 GB)", livre >= 10, f"{livre:.0f} GB livres", "liberar espaço"))
        return r
    vs = False
    if SO == "Darwin": vs = os.path.isdir("/Applications/VoiceStudio.app")
    elif SO == "Windows": vs = os.path.exists(os.path.join(os.environ.get("LOCALAPPDATA", ""), "Programs", "VoiceStudio"))
    r.append(item("VoiceStudio (sua voz)", vs, "instalado" if vs else "não encontrado", "instalar VoiceStudio"))
    livre = shutil.disk_usage(RAIZ).free / 1e9
    r.append(item("Espaço livre (≥ 10 GB)", livre >= 10, f"{livre:.0f} GB livres", "liberar espaço"))
    if SO == "Darwin" and platform.machine() != "arm64":
        r.append(item("Mac Apple Silicon (voz local)", False, "Mac Intel: a voz local do VoiceStudio não roda", "usar ElevenLabs para voz"))
    return r


if __name__ == "__main__":
    res = checar()
    if "--json" in sys.argv:
        print(json.dumps(res, ensure_ascii=False, indent=1))
    else:
        print(f"Prisma · checagem do computador ({SO})")
        for x in res:
            print(f"  {'✓' if x['ok'] else '✗'} {x['nome']}: {x['detalhe']}" + ("" if x["ok"] else f"  → {x['como']}"))
        falta = [x for x in res if not x["ok"]]
        print("\nTudo pronto." if not falta else f"\nFaltam {len(falta)} itens.")
    sys.exit(0)
