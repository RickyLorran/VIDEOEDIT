// Monta um motion vertical (1080×1920) a partir de scripts/roteiro.json: texto cinético no tempo da voz, personagem por ideia,
// interface como prova, número rolando, revelação em tela cheia, slogan em 3 batidas e chamada "comenta".
// Mac e Windows (Node 18+). Baixa sozinho os personagens (Fluent Emoji 3D, MIT) que faltarem.
// uso: node .claude/ferramentas/motion/montar.mjs <pasta-do-projeto>
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const PROJ = path.resolve(process.argv[2] || process.cwd());
const R = JSON.parse(fs.readFileSync(path.join(PROJ, "scripts/roteiro.json"), "utf8"));
const MARCA_PADRAO = path.join(AQUI, "../../skills/prisma-marca/padrao/marca.json");
const FONTES_PADRAO = path.join(AQUI, "../../skills/prisma-reels/template/assets/fonts");
const marcaPath = R.marca ? path.resolve(PROJ, "..", "..", R.marca) : MARCA_PADRAO;
const M = JSON.parse(fs.readFileSync(fs.existsSync(marcaPath) ? marcaPath : MARCA_PADRAO, "utf8"));
const C = M.cores, F = M.fontes;
// contraste: escolhe entre tinta e fundo o que lê melhor sobre uma cor
const lum = (h) => { const v = h.replace("#", "").match(/../g).map((x) => parseInt(x, 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
const contraste = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const sobre = (cor) => (contraste(cor, C.tinta) >= contraste(cor, C.fundo) ? C.tinta : C.fundo);
const ESCURO = lum(C.fundo) < 0.2;
const DUR = R.duracao;

// ——— fontes da marca ———
fs.mkdirSync(path.join(PROJ, "assets/fonts"), { recursive: true });
for (const f of Object.values(F)) {
  for (const src of [path.join(path.dirname(marcaPath), "fontes", f.arquivo), path.join(FONTES_PADRAO, f.arquivo)]) {
    if (fs.existsSync(src)) { fs.copyFileSync(src, path.join(PROJ, "assets/fonts", f.arquivo)); break; }
  }
}

// ——— personagens (Fluent Emoji 3D, MIT) ———
const snake = (n) => n.toLowerCase().replace(/[ -]/g, "_");
async function emoji(nome) {
  const dst = path.join(PROJ, "assets/personagens", snake(nome) + ".png");
  if (fs.existsSync(dst)) return;
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  const nomeCat = nome.includes("_") ? nome.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase()) : nome;
  for (const rel of [`${nomeCat}/3D/${snake(nome)}_3d.png`, `${nomeCat}/Default/3D/${snake(nome)}_3d_default.png`]) {
    const r = await fetch("https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/" + rel.split("/").map(encodeURIComponent).join("/"));
    if (r.ok) { fs.writeFileSync(dst, Buffer.from(await r.arrayBuffer())); return; }
  }
  console.warn("personagem não encontrado:", nome);
}
for (const b of R.blocos) for (const k of ["personagem", "reacao"]) if (b[k]) await emoji(b[k]);

// ——— falas e tempos por palavra (usa o alinhado pelo som se existir) ———
const FALAS = {};
for (const f of R.falas || []) {
  const base = f.palavras || f.audio.replace(/\.wav$/, "-palavras.json");
  const al = base.replace(/\.json$/, "-alinhado.json");
  const arq = fs.existsSync(path.join(PROJ, al)) ? al : base;
  const w = JSON.parse(fs.readFileSync(path.join(PROJ, arq), "utf8"));
  FALAS[f.id] = { at: f.at, palavras: (Array.isArray(w) ? w : w.words).map((x) => ({ text: x.text, start: x.start + f.at, end: x.end + f.at })) };
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
// "você abriu a *fatura* do _cartão_" → tokens com estilo
function tokens(txt) {
  // *várias palavras* = marca-texto; _várias palavras_ = itálica de emoção (pode abrir e fechar em palavras diferentes)
  let mk = false, it = false;
  return txt.split(/\s+/).filter(Boolean).map((t) => {
    if (t.startsWith("*")) mk = true;
    if (t.startsWith("_")) it = true;
    const tok = { t: t.replace(/[*_]/g, ""), mk, it };
    if (/\*[.,!?:;]*$/.test(t)) mk = false;
    if (/_[.,!?:;]*$/.test(t)) it = false;
    return tok;
  });
}
// tempos de cada token: casa com as palavras faladas; se o número não bater, distribui pela fala
function tempos(toks, fala) {
  const W = FALAS[fala]?.palavras || [];
  if (W.length === toks.length) return W.map((w) => w.start);
  if (!W.length) return toks.map(() => 0);
  const a = W[0].start, z = W[W.length - 1].end;
  return toks.map((_, i) => a + (z - a) * (i / toks.length));
}

// ——— janelas de cada bloco ———
const B = R.blocos.map((b) => ({ ...b }));
B.forEach((b) => {
  if (b.at != null) b.ini = b.at;
  else if (b.na_palavra && FALAS[b.na_palavra[0]]) b.ini = FALAS[b.na_palavra[0]].palavras[b.na_palavra[1]].start - 0.05;   // ex.: revelação no nome do produto
  else if (b.fala && FALAS[b.fala]) b.ini = FALAS[b.fala].palavras[0].start - 0.12;
  else b.ini = 0;
});
B.forEach((b, i) => { b.fim = b.dur ? b.ini + b.dur : (i + 1 < B.length ? B[i + 1].ini : DUR); });

const pt = (n) => Math.round(n).toLocaleString("pt-BR");
let html = [], js = [];
const P = (nome) => `assets/personagens/${snake(nome)}.png`;

B.forEach((b, i) => {
  const id = `b${i}`, d = (b.fim - b.ini).toFixed(3);
  const L = (s) => (s - b.ini).toFixed(3);   // tempo local não é usado: timeline única em tempo absoluto
  const sai = (b.fim - 0.24).toFixed(3);
  let inner = "";
  if (b.tipo === "frase" || b.tipo === "numero") {
    const toks = tokens(b.texto || ""); const ts = tempos(toks, b.fala);
    inner += `<div class="txt${b.tipo === "numero" ? " pequeno" : ""}">` + toks.map((k, j) =>
      `<span class="w${k.mk ? " mk" : ""}${k.it ? " it" : ""}" id="${id}w${j}">${k.mk ? "<i></i>" : ""}<b>${esc(k.t)}</b></span>`).join(" ") + `</div>`;
    toks.forEach((k, j) => {
      js.push(`tl.fromTo("#${id}w${j}", {opacity:0, y:22}, {opacity:1, y:0, duration:.18, ease:"expo.out"}, ${(ts[j] - 0.05).toFixed(3)});`);
      if (k.mk) js.push(`tl.fromTo("#${id}w${j} i", {scaleX:0}, {scaleX:1, duration:.22, ease:"power2.out"}, ${(ts[j] + 0.08).toFixed(3)});`);
    });
    if (b.tipo === "numero") {
      const Wf = FALAS[b.fala]?.palavras || [];
      const tNum = b.no != null && Wf[b.no] ? Wf[b.no].start : (ts[ts.length - 1] ?? b.ini + 0.3);   // "no": índice da palavra falada em que o número rola
      inner += `<div class="num" id="${id}n">${esc(b.prefixo || "")}<span id="${id}v">${pt(b.de ?? 0)}</span>${esc(b.sufixo || "")}</div>`;
      js.push(`tl.fromTo("#${id}n", {opacity:0, scale:.85}, {opacity:1, scale:1, duration:.25, ease:"back.out(2)"}, ${(b.ini + 0.1).toFixed(3)});`);
      js.push(`(function(){var o={v:${b.de ?? 0}};tl.to(o,{v:${b.valor}, duration:${b.rolar ?? 1.1}, ease:"power3.out", onUpdate:function(){document.getElementById("${id}v").textContent=Math.round(o.v).toLocaleString("pt-BR");}}, ${tNum.toFixed(3)});})();`);
      js.push(`tl.fromTo("#${id}n", {filter:"blur(0px)"}, {filter:"blur(5px)", duration:.35, yoyo:true, repeat:1, ease:"sine.inOut"}, ${tNum.toFixed(3)});`);
    }
  }
  if (b.personagem) {
    const pIni = (b.ini + 0.15).toFixed(3);
    inner += `<img class="pers" id="${id}p" src="${P(b.personagem)}" alt="">`;
    js.push(`tl.fromTo("#${id}p", {opacity:0, scale:.4, rotate:-12}, {opacity:1, scale:1, rotate:0, duration:.45, ease:"back.out(1.7)"}, ${pIni});`);
    const n = Math.max(1, Math.floor((b.fim - b.ini - 0.6) / 0.9));
    js.push(`tl.to("#${id}p", {y:-14, rotate:3, duration:.45, ease:"sine.inOut", yoyo:true, repeat:${n * 2 - 1}}, ${(b.ini + 0.6).toFixed(3)});`);
  }
  if (b.reacao) {
    inner += `<img class="reac" id="${id}r" src="${P(b.reacao)}" alt="">`;
    js.push(`tl.fromTo("#${id}r", {opacity:0, scale:0}, {opacity:1, scale:1, duration:.3, ease:"back.out(3)"}, ${(b.ini + 0.45).toFixed(3)});`);
  }
  if (b.ui) {
    const u = b.ui; let card = "";
    if (u.tipo === "notificacao") card = `<div class="ui notif"><div class="ic">${esc((u.titulo || "?")[0])}</div><div><b>${esc(u.titulo)}</b><br><span>${esc(u.texto)}</span></div></div>`;
    else if (u.tipo === "lista") card = `<div class="ui lista"><b>${esc(u.titulo)}</b>` + (u.itens || []).map((x) => `<div class="li"><span>${esc(x[0])}</span><span>${esc(x[1])}</span></div>`).join("") + (u.total ? `<div class="li tot"><span>Total</span><span>${esc(u.total)}</span></div>` : "") + `</div>`;
    else if (u.tipo === "chat") card = `<div class="ui chat"><b>${esc(u.titulo)}</b><div class="bolha">${esc(u.texto)}</div></div>`;
    inner += `<div class="uiw" id="${id}u">${card}</div>`;
    js.push(`tl.fromTo("#${id}u", {opacity:0, x:-60}, {opacity:1, x:0, duration:.35, ease:"expo.out"}, ${(b.ini + (u.em ?? 0.5)).toFixed(3)});`);
  }
  if (b.tipo === "revelacao") {
    inner += `<div class="rev" id="${id}x"><div class="logo">${esc(b.nome[0])}</div><div class="nome">${esc(b.nome)}</div>${b.sub ? `<div class="sub">${esc(b.sub)}</div>` : ""}</div>`;
    js.push(`tl.fromTo("#${id}x", {clipPath:"circle(0% at 50% 50%)"}, {clipPath:"circle(150% at 50% 50%)", duration:.45, ease:"power3.inOut"}, ${b.ini.toFixed(3)});`);
    js.push(`tl.fromTo("#${id}x .logo, #${id}x .nome", {opacity:0, y:40, scale:.9}, {opacity:1, y:0, scale:1, duration:.4, ease:"back.out(1.8)", stagger:.12}, ${(b.ini + 0.25).toFixed(3)});`);
    if (b.sub) js.push(`tl.fromTo("#${id}x .sub", {opacity:0}, {opacity:1, duration:.3}, ${(b.ini + 0.6).toFixed(3)});`);
  }
  if (b.tipo === "slogan") {
    const W = FALAS[b.fala]?.palavras || [];
    inner += `<div class="slogan">` + W.map((w, j) => `<div id="${id}s${j}">${esc(w.text)}</div>`).join("") + `</div>`;
    W.forEach((w, j) => js.push(`tl.fromTo("#${id}s${j}", {opacity:0, x:-40}, {opacity:1, x:0, duration:.22, ease:"expo.out"}, ${(w.start - 0.05).toFixed(3)});`));
  }
  if (b.tipo === "cta") {
    const W = FALAS[b.fala]?.palavras || []; const tP = W.length ? W[Math.min(1, W.length - 1)].start : b.ini + 0.5;
    const pal = b.palavra || M.cta?.palavra || "quero";
    const nomes = ["ana.souza", "rafa_lima", "joao.p", "bia.mkt", "carol_", "leo.design"];
    inner += `<div class="cta"><div class="verbo">${esc(b.verbo || M.cta?.verbo || "comenta")}</div><div class="pill"><span id="${id}t"></span><span class="cur"></span><div class="env">↑</div></div>` +
      `<div class="coms">` + nomes.map((n, j) => `<div class="com" id="${id}c${j}"><div class="av" style="background:${[C.acento, C.marcatexto, C.selo][j % 3]}"></div><b>${n}</b> ${esc(pal)}</div>`).join("") + `</div>` +
      `<div class="linha">${esc(b.linha || (M.cta?.linha || "que eu te mando o link").replace(/\*/g, ""))}</div></div>`;
    [...pal].forEach((_, k) => js.push(`tl.call(function(){document.getElementById("${id}t").textContent=${JSON.stringify(pal)}.slice(0,${k + 1});}, null, ${(tP + 0.08 * k).toFixed(3)});`));
    js.push(`tl.call(function(){document.getElementById("${id}t").textContent="";}, null, ${(b.ini).toFixed(3)});`);
    nomes.forEach((_, j) => js.push(`tl.fromTo("#${id}c${j}", {opacity:0, y:30}, {opacity:1, y:0, duration:.25, ease:"back.out(2)"}, ${(tP + 0.8 + 0.18 * j).toFixed(3)});`));
    js.push(`tl.fromTo("#${id} .linha", {opacity:0, y:20}, {opacity:1, y:0, duration:.3}, ${(tP + 0.6).toFixed(3)});`);
  }
  if (b.tipo !== "revelacao" && i < B.length - 1) js.push(`tl.to("#${id} .in", {opacity:0, filter:"blur(14px)", scale:1.03, duration:.22, ease:"power2.in"}, ${sai});`);
  html.push(`      <div id="${id}" class="clip bloco" data-start="${b.ini.toFixed(3)}" data-duration="${d}" data-track-index="${2 + (i % 2)}"><div class="in">${inner}</div></div>`);
});

const fontFace = Object.values(F).map((f) => `@font-face { font-family: "${f.familia}"; src: url("assets/fonts/${f.arquivo}"); }`).join("\n      ");
const out = `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      ${fontFace}
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: 1080px; height: 1920px; overflow: hidden; background: ${C.fundo}; }
      #root { position: relative; width: 1080px; height: 1920px; overflow: hidden; font-family: "${F.forte.familia}", sans-serif; color: ${C.tinta}; }
      #fundo { position: absolute; inset: -200px; background:
        radial-gradient(800px 700px at 15% 20%, ${C.marcatexto}33, transparent 70%),
        radial-gradient(900px 800px at 90% 85%, ${C.acento}22, transparent 70%), ${C.fundo}; }
      .bloco { position: absolute; inset: 0; }
      .in { position: absolute; inset: 0; }
      .txt { position: absolute; left: 90px; right: 90px; top: 430px; font-weight: 800; font-size: 100px; line-height: 1.04; letter-spacing: -0.035em; }
      .txt.pequeno { font-size: 58px; top: 430px; }
      .w { display: inline-block; position: relative; opacity: 0; }
      .w b { position: relative; font-weight: 800; }
      .w.it b { font-family: "${F.destaque.familia}", serif; font-style: italic; font-weight: 400; letter-spacing: -0.01em; }
      .w.mk { margin: 0 10px; } .w.mk b { color: ${sobre(C.marcatexto)}; }
      .w.mk i { position: absolute; left: -8px; right: -8px; top: 18%; bottom: 4%; background: ${C.marcatexto}; border-radius: 10px; transform-origin: left center; }
      .num { position: absolute; left: 80px; top: 520px; font-size: 210px; font-weight: 800; letter-spacing: -0.05em; }
      .pers { position: absolute; width: 400px; height: 400px; right: 80px; top: 860px; object-fit: contain; filter: drop-shadow(0 30px 40px rgba(0,0,0,.18)); }
      .reac { position: absolute; width: 170px; height: 170px; right: 400px; top: 830px; object-fit: contain; }
      .uiw { position: absolute; left: 90px; top: 1010px; width: 540px; }
      .ui { background: ${C.cartao}; border: 2px solid ${C.borda}; border-radius: 28px; padding: 26px 30px; box-shadow: 0 24px 50px rgba(0,0,0,${ESCURO ? .45 : .10}); font-family: "${F.texto.familia}", sans-serif; font-size: 30px; color: ${C.tinta}; }
      .ui b { font-family: "${F.forte.familia}", sans-serif; font-size: 32px; }
      .notif { display: flex; gap: 20px; align-items: center; } .notif .ic { width: 64px; height: 64px; border-radius: 16px; background: ${C.acento}; color: ${sobre(C.acento)}; display: grid; place-items: center; font-weight: 800; font-size: 34px; }
      .lista .li { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px dashed ${C.borda}; font-family: "${F.mono.familia}", monospace; font-size: 26px; } .lista .tot { font-weight: 800; border: 0; }
      .chat .bolha { margin-top: 12px; background: ${C.fundo}; border-radius: 22px 22px 22px 6px; padding: 18px 22px; }
      .rev { position: absolute; inset: 0; background: ${C.acento}; color: ${sobre(C.acento)}; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 30px; }
      .rev .logo { width: 220px; height: 220px; border-radius: 56px; background: ${C.fundo}; color: ${C.acento}; display: grid; place-items: center; font-size: 140px; font-weight: 800; }
      .rev .nome { font-size: 150px; font-weight: 800; letter-spacing: -0.04em; } .rev .sub { font-family: "${F.destaque.familia}", serif; font-style: italic; font-size: 64px; }
      .slogan { position: absolute; left: 90px; top: 520px; font-size: 170px; font-weight: 800; line-height: .98; letter-spacing: -0.05em; }
      .slogan div:nth-child(2) { font-family: "${F.destaque.familia}", serif; font-style: italic; font-weight: 400; }
      .cta { position: absolute; left: 90px; right: 90px; top: 420px; }
      .cta .verbo { font-size: 110px; font-weight: 800; letter-spacing: -0.04em; }
      .pill { margin-top: 30px; height: 130px; border-radius: 70px; background: ${ESCURO ? C.cartao : '#fff'}; color: ${C.tinta}; border: 2px solid ${C.borda}; display: flex; align-items: center; padding: 0 40px; font-family: "${F.destaque.familia}", serif; font-style: italic; font-size: 76px; position: relative; box-shadow: 0 20px 40px rgba(0,0,0,.08); }
      .pill .cur { width: 4px; height: 70px; background: ${C.tinta}; margin-left: 6px; }
      .pill .env { position: absolute; right: 18px; width: 96px; height: 96px; border-radius: 50%; background: ${C.acento}; color: ${sobre(C.acento)}; display: grid; place-items: center; font-size: 50px; font-family: sans-serif; font-style: normal; }
      .coms { margin-top: 50px; display: flex; flex-direction: column; gap: 18px; font-family: "${F.texto.familia}", sans-serif; font-size: 36px; }
      .com { display: flex; gap: 18px; align-items: center; } .com b { font-weight: 500; color: ${C.suave}; } .av { width: 54px; height: 54px; border-radius: 50%; }
      .cta .linha { margin-top: 50px; font-size: 56px; font-weight: 800; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${DUR}" data-width="1080" data-height="1920">
      <div id="fundo"></div>
${html.join("\n")}
      <audio id="mix" class="clip" src="assets/mix.wav" data-start="0" data-duration="${DUR}" data-track-index="10"></audio>
    </div>
    <script>
      (function () {
        var tl = gsap.timeline({ paused: true });
        tl.fromTo("#fundo", { x: 0, y: 0 }, { x: -120, y: 80, duration: ${DUR}, ease: "none" }, 0);
        ${js.join("\n        ")}
        window.__timelines = window.__timelines || {};
        window.__timelines["main"] = tl;
      })();
    </script>
  </body>
</html>
`;
fs.writeFileSync(path.join(PROJ, "index.html"), out);
console.log(`index.html: ${B.length} blocos, marca '${M.nome}'`);
