#!/usr/bin/env python3
"""Prepara a gravação do aluno para o Reels: cor certa (HDR do celular -> SDR), corte dos respiros e voz normalizada.
Funciona igual no Mac e no Windows (só precisa de ffmpeg/ffprobe no PATH).

Uso (de dentro da pasta Prisma Studio):
  uv run python .claude/skills/prisma-reels/scripts/preparar.py --src 1-brutos/IMG_1234.MOV --assets 5-projetos/<projeto>/assets [--remover 14.1-18.4 ...]

HDR: iPhone grava em HLG (bt2020, arib-std-b67). Aplicamos uma LUT 3D calibrada contra o conversor da Apple
(avconvert): diferença média de ~2–3 níveis em 255 numa gravação que não entrou na calibração. Celulares que
gravam em PQ (smpte2084, HDR10) usam a LUT pq-para-sdr.cube (derivada pela matemática do BT.2100, não calibrada
contra um vídeo real ainda).

Saídas em <assets>:
  fala-cortada.mp4   vertical, 30 fps, H.264 SDR bt709, AAC, voz em -14 LUFS (2160x3840 se a fonte for 4K; senão 1080x1920)
  segmentos.json     trechos mantidos (tempos da gravação original) e duração final

Depois transcreva o arquivo CORTADO (tempos exatos para as legendas):
  npx --yes hyperframes@0.9.30 transcribe <assets>/fala-cortada.mp4 --model medium --language pt --json
"""
import argparse, json, os, re, subprocess, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
LUTS = os.path.join(os.path.dirname(AQUI), "luts")
try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass


def run(cmd):
    return subprocess.run(cmd, check=True, text=True, capture_output=True, encoding="utf-8", errors="replace")


def probe(src):
    j = json.loads(run(["ffprobe", "-v", "error", "-show_entries",
                        "format=duration:stream=codec_type,width,height,color_transfer,color_primaries:stream_side_data=rotation",
                        "-of", "json", src]).stdout)
    v = next(s for s in j["streams"] if s.get("codec_type") == "video")
    rot = 0
    for sd in v.get("side_data_list", []) or []:
        if "rotation" in sd: rot = int(sd["rotation"])
    w, h = int(v["width"]), int(v["height"])
    if abs(rot) in (90, 270): w, h = h, w            # o ffmpeg já gira o vídeo ao decodificar
    return float(j["format"]["duration"]), v.get("color_transfer", ""), w, h


def lut_filter(trc):
    """filtro de cor: HDR -> SDR bt709 com LUT (vale em qualquer ffmpeg, Mac e Windows)"""
    nome = {"arib-std-b67": "hlg-para-sdr.cube", "smpte2084": "pq-para-sdr.cube"}.get(trc)
    if not nome: return None
    lut = os.path.join(LUTS, nome).replace("\\", "/").replace(":", "\\:")   # escapa C:\ do Windows para o filtergraph
    return (f"scale=in_color_matrix=bt2020:in_range=tv:out_range=pc,format=rgb48le,"
            f"lut3d=file='{lut}':interp=tetrahedral,scale=out_color_matrix=bt709:out_range=tv,"
            f"setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709")  # sem isso o ffmpeg herda a marcação HLG da fonte


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", required=True)
    ap.add_argument("--assets", required=True)
    ap.add_argument("--nome", default="fala-cortada.mp4")
    ap.add_argument("--ruido", default="-35dB", help="limiar do silencedetect")
    ap.add_argument("--min", type=float, default=0.35, help="pausa mínima para cortar (s)")
    ap.add_argument("--pad", type=float, default=0.1, help="respiro mantido de cada lado da fala (s)")
    ap.add_argument("--remover", nargs="*", default=[], help="trechos extras a cortar (tropeços), ex.: 14.1-18.4")
    ap.add_argument("--fps", type=int, default=30, help="quadros por segundo da saída (aulas de tela: 60)")
    ap.add_argument("--crf", type=int, default=17, help="qualidade H.264 (menor = melhor; 10 para tela com texto)")
    ap.add_argument("--horizontal", action="store_true", help="saída 16:9 (1920x1080 ou 3840x2160) em vez de vertical")
    a = ap.parse_args()
    os.makedirs(a.assets, exist_ok=True)

    dur, trc, w, h = probe(a.src)
    cor = lut_filter(trc)
    if cor: print(f"HDR ({trc}) convertido para SDR com a LUT do Prisma")
    alta = max(w, h) >= 3000
    W, H = (2160, 3840) if alta else (1080, 1920)
    if a.horizontal: W, H = H, W   # aulas e vídeos 16:9

    log = subprocess.run(["ffmpeg", "-i", a.src, "-af", f"silencedetect=noise={a.ruido}:d={a.min}", "-f", "null", "-"],
                         text=True, capture_output=True, encoding="utf-8", errors="replace").stderr
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", log)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
    cortes = list(zip(starts, ends + [dur] * (len(starts) - len(ends))))
    for r in a.remover:
        x, y = r.split("-"); cortes.append((float(x), float(y)))
    cortes.sort()
    keep, t = [], 0.0
    for s, e in cortes:
        s2, e2 = s + a.pad, e - a.pad
        if s2 >= e2: continue
        if s2 > t + 0.05: keep.append((round(t, 3), round(s2, 3)))
        t = max(t, e2)
    if dur - t > 0.05: keep.append((round(t, 3), round(dur, 3)))

    pre = (cor + ",") if cor else ""
    f = []
    for i, (x, y) in enumerate(keep):
        d = y - x
        f.append(f"[0:v]trim={x}:{y},setpts=PTS-STARTPTS,fps={a.fps},{pre}scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos,crop={W}:{H},format=yuv420p[v{i}];")
        f.append(f"[0:a]atrim={x}:{y},asetpts=PTS-STARTPTS,afade=t=in:d=0.015,afade=t=out:st={max(0, d - 0.02):.3f}:d=0.02[a{i}];")
    f.append("".join(f"[v{i}][a{i}]" for i in range(len(keep))) + f"concat=n={len(keep)}:v=1:a=1[v][ac];")
    f.append("[ac]highpass=f=70,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]")
    out = os.path.join(a.assets, a.nome)
    run(["ffmpeg", "-v", "error", "-y", "-i", a.src, "-filter_complex", "".join(f),
         "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-crf", str(a.crf), "-preset", "slow" if a.crf < 15 else "medium",
         "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
         "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out])
    final = sum(y - x for x, y in keep)
    json.dump({"fonte": a.src, "hdr": trc if cor else None, "tamanho": [W, H], "duracao_original": round(dur, 2),
               "duracao_final": round(final, 2), "segmentos": keep},
              open(os.path.join(a.assets, "segmentos.json"), "w", encoding="utf-8"), indent=1)
    print(f"{out}  {dur:.1f}s -> {final:.1f}s em {len(keep)} trechos ({W}x{H})")


if __name__ == "__main__":
    sys.exit(main())
