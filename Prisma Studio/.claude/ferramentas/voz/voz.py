#!/usr/bin/env python3
"""Voz do aluno pelo VoiceStudio (app local, Mac Apple Silicon e Windows), sem chave e sem internet depois de instalado.

O VoiceStudio abre uma API local em http://127.0.0.1:3900 quando o app está aberto.

  uv run python .claude/ferramentas/voz/voz.py status
  uv run python .claude/ferramentas/voz/voz.py clonar --nome "Minha voz" --amostra 2-minha-voz/amostra.wav [--texto "o que foi dito na amostra"]
  uv run python .claude/ferramentas/voz/voz.py falar --voz "Minha voz" --texto "Olá!" --saida 5-projetos/x/assets/voz/l1.wav
  uv run python .claude/ferramentas/voz/voz.py falar --voz "Minha voz" --roteiro falas.json --pasta 5-projetos/x/assets/voz
      falas.json = [{"id": "l1", "texto": "..."}, ...]  → l1.wav, l2.wav ...

Depois de gerar, tire os tempos por palavra com:
  npx --yes hyperframes@0.9.30 transcribe <arquivo.wav> --model medium --language pt --json
e acerte pelo som com scripts/alinhar.py (legenda nunca atrasada).

Só clone a voz do próprio aluno ou de quem autorizou por escrito.
"""
import argparse, json, mimetypes, os, platform, subprocess, sys, time, urllib.error, urllib.request, uuid

API = os.environ.get("VOICESTUDIO_URL", "http://127.0.0.1:3900")
try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass


def req(method, path, body=None, headers=None, timeout=600):
    r = urllib.request.Request(API + path, data=body, method=method, headers=headers or {})
    with urllib.request.urlopen(r, timeout=timeout) as resp:
        return resp.read(), resp.headers.get("Content-Type", "")


def no_ar():
    for p in ("/.well-known/voicestudio-speech", "/v1/audio/voices", "/health"):
        try:
            req("GET", p, timeout=3); return True
        except Exception:
            continue
    return False


def abrir_app():
    """Abre o VoiceStudio (a API só existe com o app aberto) e espera até 90 s."""
    if no_ar(): return True
    so = platform.system()
    try:
        if so == "Darwin":
            subprocess.run(["open", "-g", "-a", "VoiceStudio"], check=False)
        elif so == "Windows":
            local = os.path.join(os.environ.get("LOCALAPPDATA", ""), "Programs", "VoiceStudio", "VoiceStudio.exe")
            if os.path.exists(local): subprocess.Popen([local], creationflags=0x00000008)  # DETACHED_PROCESS
            else: os.startfile("VoiceStudio")  # type: ignore[attr-defined]
    except Exception:
        pass
    for _ in range(45):
        if no_ar(): return True
        time.sleep(2)
    return False


def multipart(campos, arquivos):
    b = uuid.uuid4().hex; out = []
    for k, v in campos.items():
        out += [f"--{b}\r\nContent-Disposition: form-data; name=\"{k}\"\r\n\r\n{v}\r\n".encode("utf-8")]
    for k, path in arquivos.items():
        nome = os.path.basename(path); tipo = mimetypes.guess_type(nome)[0] or "application/octet-stream"
        out += [f"--{b}\r\nContent-Disposition: form-data; name=\"{k}\"; filename=\"{nome}\"\r\nContent-Type: {tipo}\r\n\r\n".encode("utf-8"),
                open(path, "rb").read(), b"\r\n"]
    out.append(f"--{b}--\r\n".encode())
    return b"".join(out), {"Content-Type": f"multipart/form-data; boundary={b}"}


def preparar_amostra(src):
    """Amostra limpa: mono 24 kHz, sem silêncio nas pontas, até 30 s, volume normalizado."""
    import tempfile
    dst = os.path.join(tempfile.gettempdir(), "prisma-amostra-voz.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-t", "30", "-af",
                    "highpass=f=70,silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-18:TP=-2",
                    "-ac", "1", "-ar", "24000", dst], check=True)
    return dst


def clonar(a):
    if not abrir_app(): sys.exit("O VoiceStudio não respondeu. Abra o app VoiceStudio e tente de novo.")
    wav = preparar_amostra(a.amostra)
    campos = {"name": a.nome, "ref_text": a.texto or "", "language": "Portuguese", "kind": "clone"}
    body, h = multipart(campos, {"ref_audio": wav})
    for path in ("/profiles", "/api/profiles"):
        try:
            data, _ = req("POST", path, body, h, timeout=300)
            print("voz clonada:", json.loads(data).get("id", a.nome)); return
        except urllib.error.HTTPError as e:
            if e.code == 404: continue
            sys.exit(f"Erro ao clonar ({e.code}): {e.read().decode('utf-8', 'replace')[:300]}")
    sys.exit("Não achei a rota de perfis de voz desta versão do VoiceStudio.")


def falar_um(voz, texto, saida, modelo, idioma):
    body = json.dumps({"model": modelo, "input": texto, "voice": voz, "language": idioma, "response_format": "wav"}).encode("utf-8")
    try:
        data, tipo = req("POST", "/v1/audio/speech", body, {"Content-Type": "application/json"}, timeout=1500)
    except urllib.error.HTTPError as e:
        msg = e.read().decode("utf-8", "replace")
        if e.code == 403 and "licen" in msg.lower():
            sys.exit("O modelo de voz precisa que a licença seja aceita no app VoiceStudio (Model Manager). Abra o app, aceite e tente de novo.")
        sys.exit(f"Erro ao gerar a voz ({e.code}): {msg[:300]}")
    os.makedirs(os.path.dirname(os.path.abspath(saida)), exist_ok=True)
    tmp = saida + ".tmp.wav"; open(tmp, "wb").write(data)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-ac", "1", "-ar", "44100", saida], check=True); os.remove(tmp)
    print("ok", saida)


def falar(a):
    if not abrir_app(): sys.exit("O VoiceStudio não respondeu. Abra o app VoiceStudio e tente de novo.")
    if a.roteiro:
        for l in json.load(open(a.roteiro, encoding="utf-8")):
            falar_um(a.voz, l["texto"], os.path.join(a.pasta, f"{l['id']}.wav"), a.modelo, a.idioma)
    else:
        falar_um(a.voz, a.texto, a.saida, a.modelo, a.idioma)


def status(_):
    if not no_ar():
        print("VoiceStudio fechado. Tentando abrir…")
        if not abrir_app(): sys.exit("VoiceStudio não respondeu em 90 s.")
    try:
        data, _ = req("GET", "/v1/audio/voices", timeout=10); print("vozes:", data.decode("utf-8")[:500])
    except Exception as e:
        print("API no ar, mas não listou vozes:", e)


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("status"); s.set_defaults(fn=status)
    c = sub.add_parser("clonar"); c.add_argument("--nome", required=True); c.add_argument("--amostra", required=True); c.add_argument("--texto"); c.set_defaults(fn=clonar)
    f = sub.add_parser("falar"); f.add_argument("--voz", required=True); f.add_argument("--texto"); f.add_argument("--saida")
    f.add_argument("--roteiro"); f.add_argument("--pasta", default="."); f.add_argument("--modelo", default="omnivoice"); f.add_argument("--idioma", default="Portuguese")
    f.set_defaults(fn=falar)
    a = ap.parse_args(); a.fn(a)
