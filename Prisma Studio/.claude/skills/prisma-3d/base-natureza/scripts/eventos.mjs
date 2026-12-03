// Gera scripts/eventos.json: os sons que nascem da própria animação.
// Passos (kit de fatias de gravação real; ver ferramentas/som/fatiar.py): cada pata toca o chão quando a fase da perna cruza 1/4 de volta (mesma conta de veado.js pose()).
// Volume pela força do passo e distância da câmera; lado (pan) pela posição do bicho em relação ao centro da tomada.
// uso: node scripts/eventos.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { adultState, lucasState, cameraAt } from "../assets/roteiro.js";

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DUR = 30, STEP = 1 / 240;
const OFFS = [0.25, 0.75, 0.0, 0.5]; // pernas: dianteira E, dianteira D, traseira E, traseira D (veado.js)
const bichos = [
  { nome: "adulto", st: adultState, tam: 1.0 },
  { nome: "lucas", st: lucasState, tam: 0.62 },
];
const ev = [];
for (const b of bichos) {
  let prev = null;
  for (let t = 0; t <= DUR; t += STEP) {
    const s = b.st(t);
    if (prev && s.gait > 0.25) {
      OFFS.forEach((o, i) => {
        const a = Math.floor(prev.phase + o - 0.25), c = Math.floor(s.phase + o - 0.25);
        if (c !== a) {
          const cam = cameraAt(t, adultState(t).x, lucasState(t).x);
          const dist = Math.hypot(cam.p[0] - s.x, cam.p[2] - (s.z || 0));
          const pan = Math.max(-0.8, Math.min(0.8, (s.x - cam.q[0]) / 2.2));
          const traseira = i >= 2;
          ev.push({
            t: +t.toFixed(4), som: "kit:assets/kits/mata-passos", tamanho: b.tam,
            ...(b.tam < 1 ? { tom: 1.3, dur: 0.42 } : {}),
            forca: +(Math.min(1, s.gait) * (traseira ? 0.8 : 1)).toFixed(2),
            db: +(-12 - 14 * Math.log10(Math.max(1.5, dist) / 3) - (traseira ? 2 : 0) - (b.tam < 1 ? 3 : 0)).toFixed(1),
            pan: +pan.toFixed(2), seed: ev.length + 1, origem: `${b.nome} pata ${i}`,
          });
        }
      });
    }
    prev = s;
  }
}
ev.sort((a, b) => a.t - b.t);
fs.writeFileSync(path.join(dir, "scripts/eventos.json"), JSON.stringify(ev, null, 1));
const n = (k) => ev.filter((e) => e.origem.startsWith(k)).length;
console.log(`eventos.json: ${ev.length} passos (adulto ${n("adulto")}, lucas ${n("lucas")})`);
