// Gera index.html a partir da narração (tempos por palavra) e da lista de áudios.
// uso: node .claude/ferramentas/legenda/montar.mjs <pasta-do-projeto>   (lê scripts/config.json)
import fs from "node:fs";
import path from "node:path";

import { fileURLToPath } from "node:url";
const dir = path.resolve(process.argv[2] || process.cwd()); // pasta do projeto (Mac e Windows)
const cfg = JSON.parse(fs.readFileSync(path.join(dir, "scripts/config.json"), "utf8"));
const DUR = cfg.duration;

// palavras de cada fala em tempo absoluto
const lines = cfg.lines.map((l) => {
  // usa os tempos acertados pelo som (scripts/alinhar.py) quando existirem
  const al = path.join(dir, l.words.replace(/\.json$/, "-alinhado.json"));
  const words = JSON.parse(fs.readFileSync(fs.existsSync(al) ? al : path.join(dir, l.words), "utf8"));
  return { ...l, words: words.map((w) => ({ ...w, start: w.start + l.at, end: w.end + l.at })) };
});

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

// Legenda curta (padrão do Prisma): blocos de 1 a 3 palavras que trocam no ritmo da fala.
// Quebra em pontuação, em pausa da voz e no limite de caracteres. Palavras em "sozinhas" (punchlines)
// aparecem num bloco só delas, com pop. Palavras em "destaques" ganham a cor de destaque.
// Uma fala com "groups" no config usa os grupos escritos à mão (modo antigo).
// visual configurável (2D e 3D usam o mesmo montador)
const VIS = { fundo: "#c9b98a", legendaTopo: 1090, script: "assets/cena.js", three: true, ...(cfg.visual || {}) };
const TIT = cfg.titulos || []; // [{ texto, at, dur }] carimbos no terço superior
const LEG = { max: 3, chars: 16, pausa: 0.28, segura: 0.35, antes: 0.1, destaques: [], sozinhas: [], ...(cfg.legenda || {}) };
const norm = (w) => w.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
const isDest = (w) => LEG.destaques.some((d) => norm(d) === norm(w));
const isSo = (w) => LEG.sozinhas.some((d) => norm(d) === norm(w));
const limpa = (w) => w.replace(/\.\.\.$/, "…").replace(/[.,:;]+$/, "");
const LIGA = ["a","o","as","os","um","uma","e","de","do","da","dos","das","em","no","na","com","por","pra","para","que","se","seu","sua"];
const liga = (w) => LIGA.includes(w.toLowerCase().replace(/[^a-zà-ú]/g, ""));
const fimDeFrase = (w) => /[.,:;!?…]$|\.\.\.$/.test(w);

function blocos(words) {
  const out = []; let cur = [];
  const fecha = () => { if (cur.length) out.push(cur); cur = []; };
  words.forEach((w, i) => {
    if (isSo(w.text)) { // punchline: bloco próprio, levando junto um artigo/preposição colado antes ("um veadinho")
      const lev = cur.length && liga(cur[cur.length - 1].text) && !fimDeFrase(cur[cur.length - 1].text) ? [cur.pop()] : [];
      fecha(); out.push([...lev, w]); return;
    }
    const txt = [...cur, w].map((x) => limpa(x.text)).join(" ");
    if (cur.length && (cur.length >= LEG.max || txt.length > LEG.chars)) fecha();
    cur.push(w);
    const nx = words[i + 1];
    if (fimDeFrase(w.text) || !nx || nx.start - w.end > LEG.pausa) fecha();
  });
  // não termina bloco em palavra de ligação ("andar com os / grandes" vira "andar / com os grandes")
  for (let i = 0; i < out.length - 1; i++) {
    const b = out[i], nx = out[i + 1];
    while (b.length > 1 && liga(b[b.length - 1].text) && !fimDeFrase(b[b.length - 1].text) && !isSo(nx[nx.length - 1].text) && nx.length < LEG.max) nx.unshift(b.pop());
  }
  // bloco que ficaria menos de 0,3 s na tela junta com o seguinte
  for (let i = 0; i < out.length - 1; i++) {
    const b = out[i], nx = out[i + 1];
    if (nx[0].start - b[0].start < 0.3 && !b.some((w) => isSo(w.text)) && b.length + nx.length <= LEG.max + 1) { out[i + 1] = [...b, ...nx]; out.splice(i, 1); i--; }
  }
  return out;
}

const caps = [];
for (const l of lines) {
  if (l.groups) {
    l.groups.forEach((g, i) => {
      const w0 = l.words[g.from];
      const next = l.groups[i + 1];
      const start = (g.at != null ? l.words[g.at].start : w0.start) - 0.06;
      const end = next ? (next.at != null ? l.words[next.at].start : l.words[next.from].start) - 0.06 : Math.min(l.words[l.words.length - 1].end + (g.hold ?? 0.5), l.until ?? DUR);
      caps.push({ id: `cap-${l.id}-${i}`, start: +start.toFixed(3), end: +end.toFixed(3), html: g.text, pop: !!g.pop });
    });
    continue;
  }
  const bs = blocos(l.words);
  bs.forEach((b, i) => {
    const start = Math.max(0, b[0].start - LEG.antes); // a legenda chega um pouco antes da voz
    const last = b[b.length - 1], nx = bs[i + 1];
    let end;
    if (!nx) end = Math.min(last.end + (l.hold ?? 0.8), l.until ?? DUR);
    else end = nx[0].start - last.end > 0.6 ? last.end + LEG.segura : nx[0].start - LEG.antes;
    const html = b.map((w) => (isDest(w.text) || isSo(w.text) ? `*${limpa(w.text)}*` : limpa(w.text))).join(" ");
    caps.push({ id: `cap-${l.id}-${i}`, start: +start.toFixed(3), end: +end.toFixed(3), html, pop: b.some((w) => isSo(w.text)) });
  });
}

const titHtml = TIT.map((t, i) => `      <div id="tit-${i}" class="clip tit" data-start="${t.at}" data-duration="${t.dur}" data-track-index="4"><div class="tit-in"><span class="tit-t">${esc(t.texto)}</span></div></div>`).join("\n");
const titTweens = TIT.map((t, i) => `      tl.fromTo("#tit-${i} .tit-t", { scale: 1.15, opacity: 0, rotate: -3 }, { scale: 1, opacity: 1, rotate: -2, duration: 0.2, ease: "power3.out" }, ${t.at});
      tl.fromTo("#tit-${i} .tit-t", { x: -3 }, { x: 0, duration: 0.12, ease: "power2.out" }, ${t.at + 0.15});
      tl.to("#tit-${i} .tit-t", { opacity: 0, duration: 0.08 }, ${(t.at + t.dur - 0.08).toFixed(3)});`).join("\n");
const capHtml = caps.map((c) => {
  const inner = esc(c.html).replace(/\*([^*]+)\*/g, '<span class="hl">$1</span>');
  return `      <div id="${c.id}" class="clip cap" data-start="${c.start}" data-duration="${(c.end - c.start).toFixed(3)}" data-track-index="3"><div class="cap-in"><span class="cap-t">${inner}</span></div></div>`;
}).join("\n");

const capTweens = caps.map((c) => {
  const d = c.end - c.start;
  const pop = c.pop
    ? `tl.fromTo("#${c.id} .hl", { scale: 0.6, rotate: -6 }, { scale: 1, rotate: 0, duration: 0.32, ease: "back.out(3)" }, ${c.start + 0.02});`
    : "";
  return `      tl.fromTo("#${c.id} .cap-t", { y: 18, scale: 0.94, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.1, ease: "power3.out" }, ${c.start});
      ${pop}
      tl.to("#${c.id} .cap-t", { opacity: 0, duration: 0.06, ease: "power2.in" }, ${(c.start + d - 0.06).toFixed(3)});`;
}).join("\n");

const audioHtml = cfg.audio.map((a, i) =>
  `      <audio id="${a.id}" class="clip" src="${a.src}" data-start="${a.at}"${a.duration ? ` data-duration="${a.duration}"` : ""} data-track-index="${10 + i}" data-volume="${a.volume ?? 1}"${a.fadeIn ? ` data-fade-in="${a.fadeIn}"` : ""}${a.fadeOut ? ` data-fade-out="${a.fadeOut}"` : ""}></audio>`
).join("\n");

const html = `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      :root { --ink: #ffffff; --hl: #ffd23f; --stroke: #1b120a; }
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: 1080px; height: 1920px; overflow: hidden; background: ${VIS.fundo}; }
      #root { position: relative; width: 100%; height: 100%; font-family: "Montserrat", sans-serif; }
      #cena-canvas { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; }
      .cap { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; pointer-events: none; }
      .cap-in { position: absolute; left: 90px; right: 90px; top: ${VIS.legendaTopo}px; height: 230px; display: flex; align-items: center; justify-content: center; text-align: center; }
      .cap-t { display: inline-block; font-weight: 900; font-size: 92px; line-height: 1.02; letter-spacing: -0.01em; text-transform: uppercase; color: var(--ink);
        -webkit-text-stroke: 14px var(--stroke); paint-order: stroke fill; text-shadow: 0 8px 18px rgba(0,0,0,0.35); }
      .hl { display: inline-block; color: var(--hl); }
      .tit { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; pointer-events: none; }
      .tit-in { position: absolute; left: 80px; right: 80px; top: 300px; display: flex; justify-content: center; }
      .tit-t { display: inline-block; font-weight: 900; font-size: 104px; line-height: 1; letter-spacing: 0.01em; color: #fff; background: #d6262b; padding: 14px 30px 18px;
        border: 8px solid #111; box-shadow: 10px 10px 0 #111; text-transform: uppercase; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${DUR}" data-width="1080" data-height="1920">
      <canvas id="cena-canvas" class="clip" data-start="0" data-duration="${DUR}" data-track-index="1" width="1080" height="1920"></canvas>
${capHtml}
${titHtml}
${audioHtml}
    </div>
    <script>
      (function () {
        var clock = { t: 0 };
        var cena = { clock: clock, duration: ${DUR}, render: null };
        window.__cena = cena;
        window.__hf = window.__hf || {};
        window.__hf.buildReady = window.__hf.buildReady || {};
        window.__hf.buildReady["cena"] = new Promise(function (resolve) { cena.ready = resolve; });
        var tl = gsap.timeline({ paused: true });
        tl.to(clock, { t: ${DUR}, duration: ${DUR}, ease: "none", onUpdate: function () { if (cena.render) cena.render(clock.t); } }, 0);
${capTweens}
${titTweens}
        window.__timelines = window.__timelines || {};
        window.__timelines["main"] = tl;
      })();
    </script>
${VIS.three ? `    <script type="importmap">{ "imports": { "three": "./lib/three.module.js", "three/addons/": "./lib/addons/" } }</script>\n` : ""}    <script type="module" src="${VIS.script}"></script>
  </body>
</html>
`;
fs.writeFileSync(path.join(dir, "index.html"), html);
console.log(`index.html: ${caps.length} legendas, ${cfg.audio.length} áudios`);
