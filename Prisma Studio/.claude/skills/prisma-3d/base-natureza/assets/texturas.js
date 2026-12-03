// Texturas procedurais (canvas), todas com semente fixa: mesmo resultado em todo render.
import * as THREE from "three";
import { mulberry32 } from "./util.js";

function hash(x, y, s) {
  let h = (x * 374761393 + y * 668265263 + s * 982451653) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function vnoise(x, y, s, period) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const w = (k) => k * k * (3 - 2 * k);
  const p = (a) => ((a % period) + period) % period;
  const a = hash(p(xi), p(yi), s), b = hash(p(xi + 1), p(yi), s), c = hash(p(xi), p(yi + 1), s), d = hash(p(xi + 1), p(yi + 1), s);
  const u = w(xf), v = w(yf);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
// fbm periódico (a textura repete sem emenda)
export function fbm(x, y, s, oct = 5, base = 8) {
  let f = 0, amp = 0.5, fr = 1;
  for (let i = 0; i < oct; i++) { f += amp * vnoise(x * base * fr, y * base * fr, s + i * 17, base * fr); amp *= 0.5; fr *= 2; }
  return f;
}

function canvasTex(w, h, draw, { repeat = null, srgb = true } = {}) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const ctx = c.getContext("2d"); draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  t.anisotropy = 8;
  return t;
}
function pixels(w, h, fn) {
  return (ctx) => {
    const img = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const [r, g, b, a = 255] = fn(x / w, y / h);
      const i = (y * w + x) * 4; img.data[i] = r; img.data[i + 1] = g; img.data[i + 2] = b; img.data[i + 3] = a;
    }
    ctx.putImageData(img, 0, 0);
  };
}
const mix = (a, b, k) => a + (b - a) * k;
const mixc = (c1, c2, k) => [mix(c1[0], c2[0], k), mix(c1[1], c2[1], k), mix(c1[2], c2[2], k)];

// casca de árvore: estrias verticais + manchas de musgo/líquen
export function bark(seed, base = [92, 76, 60]) {
  const S = 256;
  const col = canvasTex(S, S * 2, pixels(S, S * 2, (u, v) => {
    const streak = fbm(u * 6, v * 0.6, seed, 4, 4);
    const fine = fbm(u, v, seed + 9, 4, 24);
    const moss = Math.max(0, fbm(u, v, seed + 3, 4, 3) - 0.52) * 4;
    let c = mixc(base, [42, 34, 28], Math.pow(streak, 1.6) * 0.9);
    c = mixc(c, [b2(base, 1.25)].flat(), fine * 0.25);
    c = mixc(c, [86, 104, 48], Math.min(1, moss) * (0.4 + 0.6 * (1 - v)));
    const lichen = Math.max(0, fbm(u, v, seed + 21, 3, 10) - 0.68) * 5;
    c = mixc(c, [168, 170, 140], Math.min(0.6, lichen));
    return c;
  }), { repeat: [2, 3] });
  const bump = canvasTex(S, S * 2, pixels(S, S * 2, (u, v) => {
    const k = fbm(u * 6, v * 0.6, seed, 4, 4) * 0.7 + fbm(u, v, seed + 9, 4, 24) * 0.3;
    return [k * 255, k * 255, k * 255];
  }), { repeat: [2, 3], srgb: false });
  return { col, bump };
}
function b2(c, k) { return c.map((x) => Math.min(255, x * k)); }

// chão da mata: terra, folhas secas, galhinhos
export function ground(seed) {
  const S = 512;
  const col = canvasTex(S, S, (ctx) => {
    pixels(S, S, (u, v) => {
      const n = fbm(u, v, seed, 5, 6);
      const m = fbm(u, v, seed + 5, 4, 3);
      let c = mixc([88, 66, 42], [128, 98, 60], n);
      c = mixc(c, [74, 84, 40], Math.max(0, m - 0.5) * 1.6);
      return c;
    })(ctx);
    const R = mulberry32(seed);
    const leafCols = ["#a36a32", "#c08b45", "#7d4f26", "#b5793a", "#8c5a2c", "#d1a05a", "#6e7a35"];
    for (let i = 0; i < 1400; i++) {
      const x = R() * S, y = R() * S, r = 3 + R() * 9, a = R() * 6.28;
      ctx.save(); ctx.translate(x, y); ctx.rotate(a);
      ctx.fillStyle = leafCols[Math.floor(R() * leafCols.length)]; ctx.globalAlpha = 0.65 + R() * 0.35;
      ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.45, 0, 0, 6.28); ctx.fill();
      ctx.strokeStyle = "rgba(60,40,20,0.5)"; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke();
      ctx.restore();
    }
    for (let i = 0; i < 140; i++) {
      ctx.strokeStyle = "rgba(70,50,32,0.8)"; ctx.lineWidth = 1 + R() * 1.5;
      const x = R() * S, y = R() * S, a = R() * 6.28, l = 10 + R() * 30;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); ctx.stroke();
    }
  }, { repeat: [10, 10] });
  const bump = canvasTex(S, S, pixels(S, S, (u, v) => { const k = fbm(u, v, seed + 2, 5, 10); return [k * 255, k * 255, k * 255]; }), { repeat: [10, 10], srgb: false });
  return { col, bump };
}

// folha individual com nervura (alpha)
export function leafCard(seed, colors) {
  return canvasTex(256, 256, (ctx) => {
    const R = mulberry32(seed);
    for (let i = 0; i < 14; i++) {
      const x = 40 + R() * 176, y = 40 + R() * 176, a = R() * 6.28, L = 38 + R() * 46, W = L * (0.28 + R() * 0.12);
      ctx.save(); ctx.translate(x, y); ctx.rotate(a);
      const g = ctx.createLinearGradient(0, -W, 0, W);
      const c = colors[Math.floor(R() * colors.length)];
      g.addColorStop(0, c[0]); g.addColorStop(1, c[1]);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(-L, 0); ctx.quadraticCurveTo(0, -W * 2, L, 0); ctx.quadraticCurveTo(0, W * 2, -L, 0); ctx.fill();
      ctx.strokeStyle = "rgba(220,235,170,0.35)"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-L, 0); ctx.lineTo(L, 0); ctx.stroke();
      ctx.restore();
    }
  });
}

// fronde de samambaia / palmeira (alpha)
export function frond(seed, c1, c2, palm = false) {
  return canvasTex(128, 512, (ctx, w, h) => {
    const R = mulberry32(seed);
    ctx.strokeStyle = "#4a5a24"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(w / 2, h); ctx.lineTo(w / 2, 6); ctx.stroke();
    const n = palm ? 34 : 26;
    for (let i = 0; i < n; i++) {
      const y = h - 14 - (i / n) * (h - 24), k = 1 - i / n;
      const L = (palm ? 58 : 50) * (0.35 + 0.65 * Math.sin(Math.PI * (0.15 + 0.85 * k))) ;
      for (const sd of [-1, 1]) {
        ctx.save(); ctx.translate(w / 2, y); ctx.rotate(sd * (palm ? 1.05 : 1.2) + (R() - 0.5) * 0.15);
        const g = ctx.createLinearGradient(0, 0, 0, -L); g.addColorStop(0, c1); g.addColorStop(1, c2);
        ctx.fillStyle = g; const W = palm ? 3.2 : 5;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(W, -L * 0.5, 0, -L); ctx.quadraticCurveTo(-W, -L * 0.5, 0, 0); ctx.fill();
        ctx.restore();
      }
    }
  });
}

// tufo de capim (alpha)
export function grassTuft(seed) {
  return canvasTex(128, 128, (ctx, w, h) => {
    const R = mulberry32(seed);
    for (let i = 0; i < 26; i++) {
      const x = 20 + R() * 88, H = 50 + R() * 76, bend = (R() - 0.5) * 40, W = 2 + R() * 3;
      const g = ctx.createLinearGradient(0, h, 0, h - H);
      g.addColorStop(0, "#4f5e22"); g.addColorStop(1, R() < 0.3 ? "#b8b46a" : "#8ea446");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(x - W, h); ctx.quadraticCurveTo(x + bend * 0.4, h - H * 0.6, x + bend, h - H); ctx.quadraticCurveTo(x + bend * 0.4 + W * 0.4, h - H * 0.6, x + W, h); ctx.fill();
    }
  });
}

// pelagem: cor base com variação fina (fios) e escurecimento no dorso (v=0 topo)
export function fur(seed, base, back, bellyC) {
  const S = 256;
  const col = canvasTex(S, S, pixels(S, S, (u, v) => {
    const strands = fbm(u, v, seed, 4, 16) * 0.6 + fbm(u, v, seed + 1, 3, 48) * 0.4;
    const patch = fbm(u, v, seed + 4, 3, 4);
    let c = mixc(back, base, Math.min(1, v * 1.6));
    c = mixc(c, bellyC, Math.max(0, (v - 0.72) * 3.2));
    c = c.map((x) => x * (0.9 + strands * 0.16 + (patch - 0.5) * 0.08));
    return c;
  }), { repeat: [1, 1] });
  const bump = canvasTex(S, S, pixels(S, S, (u, v) => { const k = fbm(u, v, seed + 1, 3, 48); return [k * 255, k * 255, k * 255]; }), { srgb: false });
  return { col, bump };
}

// raio de luz (faixa suave vertical)
export function shaft() {
  return canvasTex(64, 256, (ctx) => {
    const gr = ctx.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, "rgba(255,230,170,0)"); gr.addColorStop(0.2, "rgba(255,226,160,1)"); gr.addColorStop(1, "rgba(255,220,150,0)");
    ctx.fillStyle = gr; ctx.fillRect(0, 0, 64, 256);
    const hx = ctx.createLinearGradient(0, 0, 64, 0); hx.addColorStop(0, "rgba(0,0,0,1)"); hx.addColorStop(0.5, "rgba(0,0,0,0)"); hx.addColorStop(1, "rgba(0,0,0,1)");
    ctx.globalCompositeOperation = "destination-out"; ctx.fillStyle = hx; ctx.fillRect(0, 0, 64, 256);
  });
}

// manchas de luz do sol filtrada pela copa (para o chão)
export function dapple(seed) {
  return canvasTex(256, 256, pixels(256, 256, (u, v) => {
    const k = fbm(u, v, seed, 4, 5);
    const s = Math.max(0, Math.min(1, (k - 0.5) * 6));
    return [s * 255, s * 255, s * 255];
  }), { repeat: [1, 1], srgb: false });
}
