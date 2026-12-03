// Quadros de conferência: rode dentro do projeto Remotion.
// node quadros.mjs <pasta_saida> <seg1,seg2,...> <ComposicaoId> [escala=0.4]
// Gera um JPEG por tempo e uma folha única (folha.png) para olhar de uma vez.
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import path from 'path';
import {execFileSync} from 'child_process';
const [, , out, lista, comp, escala = '0.4'] = process.argv;
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('public')});
const chromiumOptions = {gl: 'angle'};
const browser = await openBrowser('chrome', {chromiumOptions});
const inputProps = {comAudio: false};
const composition = await selectComposition({serveUrl, id: comp, inputProps, puppeteerInstance: browser, chromiumOptions});
const arqs = [];
for (const s of lista.split(',')) {
  const f = path.join(out, `${s.padStart(5, '0')}.jpeg`);
  await renderStill({composition, serveUrl, frame: Math.round(parseFloat(s) * composition.fps), output: f, imageFormat: 'jpeg', jpegQuality: 85, inputProps, puppeteerInstance: browser, chromiumOptions, scale: parseFloat(escala)});
  arqs.push(f);
}
await browser.close({silent: true});
// folha: até 6 por linha (vertical) ou 3 por linha (horizontal)
const porLinha = composition.height > composition.width ? 6 : 3;
const args = [];
arqs.forEach((a) => args.push('-i', a));
const linhas = [];
for (let i = 0; i < arqs.length; i += porLinha) {
  const ids = arqs.slice(i, i + porLinha).map((_, k) => `[${i + k}:v]`);
  while (ids.length < porLinha) ids.push(`[${i}:v]`); // completa a última linha repetindo (só visual)
  linhas.push(`${ids.join('')}hstack=${porLinha}[l${i}]`);
}
const nl = linhas.length;
const fc = linhas.join(';') + (nl > 1 ? `;${Array.from({length: nl}, (_, k) => `[l${k * porLinha}]`).join('')}vstack=${nl}[o]` : '');
execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...args, '-filter_complex', fc, '-map', nl > 1 ? '[o]' : '[l0]', path.join(out, 'folha.png')]);
console.log('ok', path.join(out, 'folha.png'));
