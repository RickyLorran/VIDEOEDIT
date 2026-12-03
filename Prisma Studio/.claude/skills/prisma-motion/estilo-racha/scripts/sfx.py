# Biblioteca de efeitos curtos do estilo (ElevenLabs sound generation, eleven_text_to_sound_v3).
# Gera só os que faltam. Chave pela variável ELEVENLABS_API_KEY (Mac e Windows); nunca é impressa.
# Sem ElevenLabs: use o banco do Earshot (prisma-som), que cobre pop, whoosh, notificação, clique e impactos.
# Uso: python3 sfx.py <pasta_sfx> [nome ...]
import json, os, sys, urllib.request as u, urllib.error
KEY = os.environ.get('ELEVENLABS_API_KEY')
if not KEY:
    sys.exit('Sem chave da ElevenLabs (variável ELEVENLABS_API_KEY). Use os efeitos do Earshot (prisma-som).')
FX = {
    'whoosh': ('smooth airy whoosh swoosh transition, modern ad', 0.9),
    'pop': ('cute soft cartoon pop, bubbly, short', 0.5),
    'impacto': ('deep cinematic bass impact boom with short tail, clean modern advertising', 1.5),
    'rolo': ('fast slot machine number reel spinning then stopping with a click, clean commercial sound design', 1.2),
    'papel': ('long paper receipt unrolling quickly, paper rustle', 1.2),
    'risco': ('marker pen quickly scribbling a strike-through line on paper, fast', 0.8),
    'notificacao': ('modern smartphone message notification ping, two soft tones', 0.8),
    'relogio': ('wall clock ticking, four clear ticks, dry', 2.0),
    'brilho': ('bright magical logo reveal shimmer chime sparkle, short, premium brand', 1.6),
    'camera': ('smartphone camera shutter click', 0.6),
    'toque': ('soft UI tap click on a touchscreen, single, crisp, very short', 0.5),
    'sucesso': ('payment success confirmation chime, pleasant two-note ascending ding, app sound', 1.0),
    'caixa': ('old cash register ka-ching with drawer bell, short', 1.2),
    'batida': ('punchy tight kick drum hit with clap layered, energetic, single hit', 0.7),
    'disco': ('vinyl record scratch stop, music abruptly stops, comedic', 1.0),
    'camadas': ('futuristic digital whoosh with glassy spatial shimmer, layers separating in 3D space', 1.8),
}
pasta = sys.argv[1]; os.makedirs(pasta, exist_ok=True); so = sys.argv[2:]
for k, (txt, d) in FX.items():
    if so and k not in so: continue
    if os.path.exists(f'{pasta}/{k}.mp3') and not so: continue
    r = u.Request('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128', headers={'xi-api-key': KEY, 'Content-Type': 'application/json'},
                  data=json.dumps({'text': txt, 'duration_seconds': d, 'prompt_influence': .6, 'model_id': 'eleven_text_to_sound_v3'}).encode())
    try:
        with u.urlopen(r, timeout=300, encoding="utf-8") as f: open(f'{pasta}/{k}.mp3', 'wb').write(f.read()); print(k, 'ok')
    except urllib.error.HTTPError as e: print(k, e.code, e.read()[:200])
