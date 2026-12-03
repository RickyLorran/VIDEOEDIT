# Tempo de cada palavra da narração com faster-whisper, já refinado e dividido em frases.
# Uso: uv run --project .claude/ferramentas python transcrever.py narracao.wav <src/PROJETO>/palavras.json [roteiro.txt]
# roteiro.txt (opcional): uma frase por linha, com a grafia certa. Sem ele, as frases saem da pontuação do Whisper.
import sys, json, re, subprocess, unicodedata, difflib
import numpy as np
from faster_whisper import WhisperModel

wav, saida = sys.argv[1], sys.argv[2]
roteiro = [l.strip() for l in open(sys.argv[3], encoding='utf8') if l.strip()] if len(sys.argv) > 3 else None
SR = 16000
# o 'av' desta versão rejeita metadata_errors: decodificar com ffmpeg e passar o array
pcm = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', wav, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout, np.float32)
dur = len(pcm) / SR
m = WhisperModel('small', device='cpu', compute_type='int8')
segs, _ = m.transcribe(pcm, language='pt', word_timestamps=True, beam_size=5, vad_filter=False)
fw = [{'w': x.word.strip(), 's': round(x.start, 3), 'e': round(x.end, 3)} for s in segs for x in s.words]

def norm(x):
    x = unicodedata.normalize('NFD', x.lower()); x = ''.join(c for c in x if c.isalnum())
    return {'para': 'pra'}.get(x, x)

frases = []
if roteiro:
    toks = [(fi, t) for fi, l in enumerate(roteiro) for t in l.split()]
    A = [norm(t) for _, t in toks]; B = [norm(x['w']) for x in fw]
    sm = difflib.SequenceMatcher(None, A, B, autojunk=False); tempo = {}
    for a, b, n in sm.get_matching_blocks():
        for k in range(n): tempo[a + k] = fw[b + k]
    falt = [toks[i][1] for i in range(len(toks)) if i not in tempo]
    if falt: print('AVISO: sem tempo direto (interpolado):', ' '.join(falt[:20]))
    # interpola as palavras que não casaram (números escritos por extenso etc.)
    conhecidos = sorted(tempo)
    for i in range(len(toks)):
        if i in tempo: continue
        ant = max([k for k in conhecidos if k < i], default=None); dep = min([k for k in conhecidos if k > i], default=None)
        s0 = tempo[ant]['e'] if ant is not None else 0; s1 = tempo[dep]['s'] if dep is not None else dur
        tempo[i] = {'s': round(s0 + (s1 - s0) * 0.3, 3), 'e': round(s0 + (s1 - s0) * 0.7, 3)}
    for fi, l in enumerate(roteiro):
        ws = [{'w': t, 's': tempo[i]['s'], 'e': tempo[i]['e']} for i, (f, t) in enumerate(toks) if f == fi]
        frases.append({'text': l, 'words': ws})
else:
    cur = []
    for x in fw:
        cur.append(dict(x))
        if re.search(r'[.!?]$', x['w']): frases.append({'text': ' '.join(y['w'] for y in cur), 'words': cur}); cur = []
    if cur: frases.append({'text': ' '.join(y['w'] for y in cur), 'words': cur})

# O faster-whisper costuma começar a palavra dentro da pausa anterior. Empurra o início para depois
# de uma pausa de 200 ms ou mais que esteja nos primeiros 70% da palavra (pausas menores são oclusivas: t, p, g).
w = 160; rms = np.sqrt(np.convolve(pcm ** 2, np.ones(w) / w, 'same'))[::w]; th = rms.max() * .04
for p in frases:
    for x in p['words']:
        a, b = int(x['s'] * 100), int(x['e'] * 100)
        seg = rms[a:b] > th; best = None; run = 0
        for k, v in enumerate(seg):
            run = 0 if v else run + 1
            if run >= 20 and k < len(seg) * .7: best = k + 1
        if best is not None:
            nxt = np.where(seg[best:])[0]
            if len(nxt): x['s'] = round((a + best + nxt[0]) / 100 - .02, 3)
        else:
            idx = np.where(seg)[0]
            if len(idx) and idx[0] > 2: x['s'] = round((a + idx[0]) / 100 - .02, 3)
    p['start'] = p['words'][0]['s']; p['end'] = p['words'][-1]['e']
json.dump({'duration': round(dur, 3), 'phrases': frases}, open(saida, 'w', encoding="utf-8"), ensure_ascii=False, indent=1)
for i, p in enumerate(frases):
    print(i, ' '.join(f"{x['w']}@{x['s']}" for x in p['words']))
