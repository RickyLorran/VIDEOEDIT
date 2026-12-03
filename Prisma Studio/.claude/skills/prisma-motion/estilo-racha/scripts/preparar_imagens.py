# Prepara os personagens/ícones 3D: recorta pela transparência, tira sujeira solta, mede proporções,
# detecta a tela branca de mockups de celular e gera as texturas de grão (semente fixa).
# Uso: uv run --project .claude/ferramentas python preparar_imagens.py <pasta_png> <remotion/public/PASTA> <src/PROJETO>
import sys, os, glob, json
import numpy as np
from PIL import Image

src, pub, srcdir = sys.argv[1:4]
os.makedirs(f'{pub}/img', exist_ok=True); os.makedirs(srcdir, exist_ok=True)
info = {}
for f in sorted(glob.glob(f'{src}/*.png') + glob.glob(f'{src}/*.webp')):
    im = Image.open(f, encoding="utf-8").convert('RGBA'); a = np.array(im)[:, :, 3]
    if a.min() > 250:
        print('AVISO sem transparência (precisa recorte de fundo):', f)
    m = a > 8
    # linhas/colunas com pouquíssimos pixels são sujeira solta (ex.: pontinhos acima do ícone)
    rows = np.where(m.sum(1) > max(3, m.sum(1).max() * 0.01))[0]
    cols = np.where(m.sum(0) > max(3, m.sum(0).max() * 0.01))[0]
    box = (int(cols[0]), int(rows[0]), int(cols[-1]) + 1, int(rows[-1]) + 1)
    arr = np.array(im); limpo = np.zeros_like(arr); limpo[box[1]:box[3], box[0]:box[2]] = arr[box[1]:box[3], box[0]:box[2]]
    im = Image.fromarray(limpo).crop(box)
    nome = os.path.splitext(os.path.basename(f))[0] + '.png'
    im.save(f'{pub}/img/{nome}', optimize=True)
    d = {'w': im.size[0], 'h': im.size[1], 'asp': round(im.size[0] / im.size[1], 5)}
    # mockup de celular: maior área branca opaca = tela
    c = np.array(im); bran = (c[:, :, 0] > 245) & (c[:, :, 1] > 245) & (c[:, :, 2] > 245) & (c[:, :, 3] > 250)
    if bran.mean() > 0.4:
        ys, xs = np.where(bran); d['tela'] = [int(xs.min()), int(ys.min()), int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)]
    info[nome] = d
    print(nome, d)
json.dump(info, open(f'{srcdir}/imagens.json', 'w', encoding="utf-8"), ensure_ascii=False, indent=1)
for s in range(6):
    n = np.random.default_rng(1000 + s).normal(128, 40, (384, 384)).clip(0, 255).astype('uint8')
    Image.fromarray(n, 'L').save(f'{pub}/img/grain{s}.png')
# folhas de conferência sobre a cor de destaque e sobre o fundo claro
for nome_bg, bg in [('violeta', (107, 59, 245)), ('claro', (245, 240, 250))]:
    W = 240; fs = list(info)
    folha = Image.new('RGB', (W * len(fs), int(W * 1.5)), bg)
    for i, n in enumerate(fs):
        im = Image.open(f'{pub}/img/{n}', encoding="utf-8"); im.thumbnail((W, int(W * 1.5))); folha.paste(im, (i * W, 0), im)
    folha.save(f'{pub}/conferencia-{nome_bg}.png')
print('ok', len(info), 'imagens; folhas em', pub)
