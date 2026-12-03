# Mixagem: só a narração e efeitos curtos nas entradas. Sem música.
# Uso: uv run --project .claude/ferramentas python mixar.py narracao.wav palavras.json eventos.json <pasta_sfx> <public/PASTA>/mix.wav
# eventos.json: [{"fx": "pop", "t": "w:0:8", "g": 0.45}, {"fx": "whoosh", "t": "w:1:0-0.26", "g": 0.32}, {"fx": "impacto", "t": 1.3, "g": 0.55}]
#   t é um número (s) ou "w:frase:palavra[+/-desvio]" (início da palavra, igual a w(n,i) do base.ts)
import sys, json, re, subprocess, wave
import numpy as np
SR = 48000
narr, pal, ev, pasta, saida = sys.argv[1:6]
P = json.load(open(pal, encoding="utf-8")); E = json.load(open(ev, encoding="utf-8"))
def load(p):
    return np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout, np.float32).copy()
def tempo(t):
    if isinstance(t, (int, float)): return float(t)
    m = re.fullmatch(r'w:(\d+):(\d+)([+-][\d.]+)?', t.replace(' ', ''))
    return P['phrases'][int(m[1])]['words'][int(m[2])]['s'] + (float(m[3]) if m[3] else 0)
voz = load(narr); N = int(SR * P['duration']) + SR; mix = np.zeros(N, np.float32)
fala = voz[np.abs(voz) > 0.01]; voz *= 0.16 / np.sqrt(np.mean(fala ** 2)); mix[:len(voz)] += voz
cache = {}
for e in E:
    if e['fx'] not in cache:
        x = load(f"{pasta}/{e['fx']}.mp3"); i = np.where(np.abs(x) > np.abs(x).max() * 0.06)[0]
        x = x[max(0, i[0] - int(SR * .004)):] if len(i) else x  # tira o silêncio inicial: o efeito cai no tempo exato
        cache[e['fx']] = x / (np.abs(x).max() + 1e-9)
    x = cache[e['fx']] * e.get('g', 0.4); a = int(tempo(e['t']) * SR); b = min(N, a + len(x)); mix[a:b] += x[:b - a]
pk = np.abs(mix).max(); mix *= min(1, 0.89 / pk)
st = np.repeat(mix[:int(SR * P['duration'])][:, None], 2, 1)
with wave.open(saida, 'wb') as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(st, -1, 1) * 32767).astype('<i2').tobytes())
print('ok', saida, 'pico antes', round(float(pk), 2))
