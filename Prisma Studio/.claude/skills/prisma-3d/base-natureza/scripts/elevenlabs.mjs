// Gera narração (com tempos por palavra), trilha e efeitos na ElevenLabs.
// uso: ELEVENLABS_API_KEY=... node scripts/elevenlabs.mjs [voz|trilha|sfx|tudo] [voice_id]
// A chave vem só da variável de ambiente; nada é gravado no projeto.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const KEY = process.env.ELEVENLABS_API_KEY;
if (!KEY) { console.error("Defina ELEVENLABS_API_KEY"); process.exit(1); }
const API = "https://api.elevenlabs.io";
const what = process.argv[2] || "tudo";

async function call(p, body, json = true) {
  const r = await fetch(API + p, {
    method: body ? "POST" : "GET",
    headers: { "xi-api-key": KEY, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!r.ok) throw new Error(`${p}: ${r.status} ${await r.text()}`);
  return json ? r.json() : Buffer.from(await r.arrayBuffer());
}
const toWav = (src, dst) => execFileSync("ffmpeg", ["-v", "error", "-y", "-i", src, "-ar", "44100", "-ac", "1", dst]);

// --- narração ---------------------------------------------------------------
// Tags de áudio do Eleven v3 para direção (ironia, pausa). O texto falado não muda.
const LINES = [
  { id: "l1", text: "[serious, dramatic] Você é o maior... [pause] veado do Brasil." },
  { id: "l2", text: "[ironic] E esse é seu primo Lucas... [short pause] um veadinho." },
  { id: "l3", text: "[ironic, natural] Você, todo imponente. O Lucas nasceu faz pouquinho: pernas bambas, orelhas enormes e nenhuma noção do próprio tamanho." },
  { id: "l4", text: "[playful] Mas já quer andar com os grandes. [short pause] [gently mocking] Calma, Lucas... primeiro aprende a ficar em pé." },
];

async function voz(voiceId, modelId) {
  for (const l of LINES) {
    const d = await call(`/v1/text-to-speech/${voiceId}/with-timestamps?output_format=mp3_44100_128`, {
      text: l.text, model_id: modelId, language_code: "pt",
      voice_settings: { stability: 0.4, similarity_boost: 0.8, style: 0.45, use_speaker_boost: true },
    });
    const mp3 = path.join(dir, `assets/voz/${l.id}.mp3`);
    fs.writeFileSync(mp3, Buffer.from(d.audio_base64, "base64"));
    toWav(mp3, path.join(dir, `assets/voz/${l.id}.wav`)); fs.unlinkSync(mp3);
    // caracteres → palavras (ignora as tags entre colchetes)
    const a = d.normalized_alignment || d.alignment;
    const words = []; let cur = null; let inTag = false;
    a.characters.forEach((ch, i) => {
      if (ch === "[") inTag = true;
      if (inTag) { if (ch === "]") inTag = false; return; }
      if (/\s/.test(ch)) { if (cur) { words.push(cur); cur = null; } return; }
      if (!cur) cur = { text: "", start: a.character_start_times_seconds[i], end: 0 };
      cur.text += ch; cur.end = a.character_end_times_seconds[i];
    });
    if (cur) words.push(cur);
    const clean = words.filter((w) => /[\p{L}\p{N}]/u.test(w.text));
    fs.writeFileSync(path.join(dir, `assets/voz/${l.id}-palavras.json`), JSON.stringify(clean, null, 1));
    console.log(l.id, clean.map((w) => w.text).join(" "));
  }
}

// --- trilha -------------------------------------------------------------------
async function trilha() {
  const buf = await call("/v1/music", {
    prompt: "Light, gentle nature-documentary underscore, instrumental only. Warm pizzicato strings, soft woodwinds (flute, clarinet), light marimba, " +
      "playful and slightly ironic, like a wildlife documentary with a comedic tone. Calm 92 bpm, no drums, no vocals. Constant low intensity so a narrator sits on top. Ends with a soft resolved note.",
    music_length_ms: 31000,
    force_instrumental: true,
  }, false);
  fs.writeFileSync(path.join(dir, "assets/trilha.mp3"), buf);
  toWav(path.join(dir, "assets/trilha.mp3"), path.join(dir, "assets/trilha.wav"));
  fs.unlinkSync(path.join(dir, "assets/trilha.mp3"));
  console.log("trilha ok");
}

// --- efeitos ------------------------------------------------------------------
const SFX = [
  { id: "folhas-passo-adulto", text: "Deer hooves stepping slowly on dry forest leaves, a few soft steps, close, natural", s: 2.5 },
  { id: "trote-filhote", text: "Tiny fawn hooves trotting quickly and clumsily on dry leaves, light pattering", s: 2.0 },
  { id: "brilho-delicado", text: "Very soft delicate cute sparkle shimmer, gentle and short, cartoon cuteness", s: 1.0 },
  { id: "tropeco", text: "Small animal stumbling on dry leaves and twigs, quick scuffle and a soft thud, comedic", s: 1.2 },
  { id: "pose-orgulho", text: "Short soft comedic whoosh with a tiny proud ta-da sting, subtle", s: 1.0 },
  { id: "ambiente-mata", text: "Brazilian Atlantic forest ambience at golden hour, distant birds, gentle breeze in leaves, no music", s: 22 },
];
async function sfx() {
  for (const e of SFX) {
    const buf = await call("/v1/sound-generation", { text: e.text, duration_seconds: e.s, prompt_influence: 0.5 }, false);
    const mp3 = path.join(dir, `assets/sfx/${e.id}.mp3`);
    fs.writeFileSync(mp3, buf); toWav(mp3, path.join(dir, `assets/sfx/${e.id}.wav`)); fs.unlinkSync(mp3);
    console.log("sfx", e.id);
  }
}

const voiceId = process.argv[3];
const modelId = process.argv[4] || "eleven_v3";
if (what === "voz" || what === "tudo") await voz(voiceId, modelId);
if (what === "trilha" || what === "tudo") await trilha();
if (what === "sfx" || what === "tudo") await sfx();
