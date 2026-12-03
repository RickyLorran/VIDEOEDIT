// Veado (adulto ou filhote): geometria, materiais e pose. O personagem olha para +x no espaço local.
import * as THREE from "three";
import { mulberry32, lerp, noise1 } from "./util.js";
import * as TX from "./texturas.js";

// pinta a geometria por vértice: dorso escuro, flancos na cor base, barriga clara (normal.y já na orientação final)
function coatColors(geo, back, base, belly, opts = {}) {
  const n = geo.attributes.normal, p = geo.attributes.position, cols = [];
  const cB = new THREE.Color(back), cM = new THREE.Color(base), cL = new THREE.Color(belly), c = new THREE.Color();
  for (let i = 0; i < n.count; i++) {
    const ny = n.getY(i);
    if (ny > 0) c.copy(cM).lerp(cB, Math.pow(ny, 1.5) * (opts.backAmt ?? 0.8));
    else c.copy(cM).lerp(cL, Math.min(1, Math.pow(-ny, 1.2) * (opts.bellyAmt ?? 1.2)));
    if (opts.tipY != null && p.getY(i) < opts.tipY) c.lerp(new THREE.Color(opts.tipColor), 0.85);
    cols.push(c.r, c.g, c.b);
  }
  geo.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
  return geo;
}
// afina uma geometria ao longo de y (0..len): raio multiplicado por f(y)
function taper(geo, f) {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = f(p.getY(i)); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
  geo.computeVertexNormals(); return geo;
}

export function makeDeer(o) {
  const fawn = !!o.fawn, S = o.s;
  const detail = TX.fur(o.seed || 3, [235, 235, 235], [205, 205, 205], [240, 240, 240]);
  detail.col.wrapS = detail.col.wrapT = THREE.RepeatWrapping; detail.col.repeat.set(6, 6);
  detail.bump.wrapS = detail.bump.wrapT = THREE.RepeatWrapping; detail.bump.repeat.set(6, 6);
  const furMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true, map: detail.col, bumpMap: detail.bump, bumpScale: 0.25, roughness: 0.85,
    sheen: 0.7, sheenRoughness: 0.55, sheenColor: new THREE.Color(o.sheen || "#e8c9a0"),
  });
  const hoofM = new THREE.MeshPhysicalMaterial({ color: "#1c1612", roughness: 0.35, clearcoat: 0.4 });
  const noseM = new THREE.MeshPhysicalMaterial({ color: "#151110", roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.15 });
  const eyeM = new THREE.MeshPhysicalMaterial({ color: "#0d0805", roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.02 });
  const glintM = new THREE.MeshBasicMaterial({ color: "#ffffff" });
  const innerEarM = new THREE.MeshStandardMaterial({ color: "#d8b09a", roughness: 0.9 });
  const C = o.colors; // {back, base, belly, white}
  const coat = (g, extra) => coatColors(g, C.back, C.base, C.belly, extra);
  const parts = {};

  const legU = (fawn ? 0.34 : 0.42) * S, legL = (fawn ? 0.36 : 0.44) * S;
  const legR = (fawn ? 0.034 : 0.05) * S;
  const bodyR = (fawn ? 0.15 : 0.25) * S, bodyLen = (fawn ? 0.3 : 0.74) * S;
  const headR = (fawn ? 0.16 : 0.15) * S;

  const root = new THREE.Group();
  const hips = new THREE.Group(); hips.position.y = legU + legL + bodyR * 0.5; root.add(hips);
  const M = (geo, mat = furMat) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; return m; };

  // tronco: cápsula + ombro + anca, barriga levemente caída
  const bg = new THREE.CapsuleGeometry(bodyR, bodyLen, 12, 24); bg.rotateZ(Math.PI / 2);
  { const p = bg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); if (y < 0) p.setY(i, y * 1.08); p.setY(i, p.getY(i) + Math.cos((x / (bodyLen / 2 + bodyR)) * 1.4) * bodyR * 0.08); } bg.computeVertexNormals(); }
  hips.add(M(coat(bg)));
  const shoulder = new THREE.SphereGeometry(bodyR * 1.0, 20, 14); shoulder.scale(1.05, 1.06, 0.95); shoulder.translate(bodyLen * 0.42, bodyR * 0.08, 0);
  const chest = M(coat(shoulder)); hips.add(chest); parts.chest = chest;
  const haunch = new THREE.SphereGeometry(bodyR * 1.02, 20, 14); haunch.scale(1.0, 1.08, 0.98); haunch.translate(-bodyLen * 0.42, bodyR * 0.1, 0);
  hips.add(M(coat(haunch)));
  if (fawn) { // pintas brancas no dorso
    const spM = new THREE.MeshStandardMaterial({ color: "#f4ead6", roughness: 0.9 }); const r = mulberry32(7);
    for (let i = 0; i < 34; i++) {
      const xx = (r() - 0.5) * (bodyLen + bodyR * 1.2), a = (r() - 0.5) * 1.9 + Math.PI / 2;
      const sp = new THREE.Mesh(new THREE.CircleGeometry(0.016 * S * 1.6 * (0.6 + r() * 0.6), 10), spM);
      const pos = new THREE.Vector3(xx, Math.sin(a) * bodyR * 1.02, Math.cos(a) * bodyR * 1.02);
      sp.position.copy(pos); sp.lookAt(pos.clone().add(new THREE.Vector3(0, Math.sin(a), Math.cos(a))));
      hips.add(sp);
    }
  }
  // rabo com lado de baixo branco
  const tail = new THREE.Group(); tail.position.set(-bodyLen * 0.5 - bodyR * 0.9, bodyR * 0.45, 0); hips.add(tail);
  const tg = new THREE.SphereGeometry(bodyR * 0.3, 12, 10); tg.scale(0.55, 1.25, 0.7); tg.translate(0, bodyR * 0.18, 0);
  tail.add(M(coatColors(tg, C.base, C.base, C.white, { bellyAmt: 3 })));
  parts.tail = tail;

  // pescoço afinando para a cabeça
  const neck = new THREE.Group(); neck.position.set(bodyLen * 0.5 + bodyR * 0.25, bodyR * 0.3, 0); hips.add(neck);
  const neckLen = (fawn ? 0.18 : 0.38) * S, neckR = (fawn ? 0.08 : 0.13) * S;
  const ng = taper(new THREE.CapsuleGeometry(neckR, neckLen, 10, 18).translate(0, neckLen / 2, 0), (y) => 1 - (y / (neckLen + neckR)) * 0.32);
  ng.rotateZ(-0.0);
  neck.add(M(coatColors(ng, C.base, C.base, C.white, { bellyAmt: 0.5 })));
  const head = new THREE.Group(); head.position.y = neckLen + neckR * 0.4; neck.add(head);
  // crânio + focinho cônico
  const sk = new THREE.SphereGeometry(headR, 24, 18); sk.scale(1.1, 1.0, 0.9);
  head.add(M(coat(sk)));
  const snL = headR * (fawn ? 0.95 : 1.35);
  const sng = new THREE.CylinderGeometry(headR * 0.34, headR * 0.68, snL, 18, 4); sng.rotateZ(-Math.PI / 2 - 0.3); sng.translate(headR * 0.5 + snL * 0.45, -headR * 0.3, 0);
  head.add(M(coatColors(sng, C.base, C.base, C.white, { bellyAmt: 0.9 })));
  const tipX = headR * 0.5 + snL * 0.92, tipY = -headR * 0.3 - snL * 0.29;
  const mz = new THREE.SphereGeometry(headR * 0.36, 16, 12); mz.scale(1.0, 0.82, 1.0); mz.translate(tipX - headR * 0.06, tipY, 0);
  head.add(M(coatColors(mz, C.base, C.white, C.white, { bellyAmt: 2 })));
  const nz = new THREE.SphereGeometry(headR * 0.2, 14, 10); nz.scale(0.75, 0.7, 1.15);
  const noseMesh = new THREE.Mesh(nz, noseM); noseMesh.position.set(tipX + headR * 0.16, tipY + headR * 0.08, 0); head.add(noseMesh);
  // olhos úmidos com anel claro e pálpebra
  const eyeR = headR * (fawn ? 0.3 : 0.22);
  parts.lids = []; parts.brows = [];
  for (const sd of [-1, 1]) {
    const eg = new THREE.Group(); eg.position.set(headR * 0.52, headR * 0.2, sd * headR * 0.66); eg.rotation.y = -sd * 0.35; head.add(eg);
    const ring = new THREE.Mesh(new THREE.SphereGeometry(eyeR * 1.16, 16, 12), new THREE.MeshStandardMaterial({ color: C.belly, roughness: 0.95 })); ring.scale.set(1.12, 0.92, 0.4); eg.add(ring);
    const e = new THREE.Mesh(new THREE.SphereGeometry(eyeR, 22, 16), eyeM); e.scale.z = 0.72; e.position.z = sd * eyeR * 0.22; eg.add(e);
    const gl = new THREE.Mesh(new THREE.SphereGeometry(eyeR * 0.16, 8, 6), glintM); gl.position.set(eyeR * 0.35, eyeR * 0.4, sd * eyeR * 0.84); eg.add(gl);
    const lidG = new THREE.SphereGeometry(eyeR * 1.1, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2);
    const lid = M(coat(lidG)); lid.scale.z = 0.8; lid.position.z = sd * eyeR * 0.16; eg.add(lid); parts.lids.push(lid);
    const brow = M(coat(new THREE.CapsuleGeometry(eyeR * 0.25, eyeR * 1.2, 4, 8).rotateZ(Math.PI / 2))); brow.position.set(0, eyeR * 1.3, sd * eyeR * 0.3); eg.add(brow); parts.brows.push(brow);
  }
  // orelhas: concha com interior claro e borda escura
  parts.ears = [];
  const earLen = headR * (fawn ? 2.0 : 1.35);
  for (const sd of [-1, 1]) {
    const ep = new THREE.Group(); ep.position.set(-headR * 0.25, headR * 0.62, sd * headR * 0.52); head.add(ep);
    const eg = new THREE.SphereGeometry(earLen * 0.5, 18, 12, 0, Math.PI * 2, 0, Math.PI); eg.scale(0.42, 1, 0.2); eg.translate(0, earLen * 0.45, 0);
    ep.add(M(coatColors(eg, C.back, C.base, C.base, { tipY: earLen * 0.86, tipColor: "#3a2a1e" })));
    const ig = new THREE.SphereGeometry(earLen * 0.42, 14, 10); ig.scale(0.32, 0.9, 0.08); ig.translate(earLen * 0.03, earLen * 0.45, sd * earLen * 0.035);
    ep.add(new THREE.Mesh(ig, innerEarM));
    ep.userData.sd = sd; parts.ears.push(ep);
  }
  // galhada do adulto: tubos que afinam até a ponta
  if (!fawn) {
    const antM = new THREE.MeshPhysicalMaterial({ color: "#d9c7a4", roughness: 0.55, bumpMap: detail.bump, bumpScale: 2, clearcoat: 0.15 });
    const baseM = new THREE.MeshStandardMaterial({ color: "#6e5a40", roughness: 0.8 });
    const tube = (pts, r0, r1) => {
      const cv = new THREE.CatmullRomCurve3(pts);
      const g = new THREE.TubeGeometry(cv, 28, 1, 10);
      const p = g.attributes.position, segs = 28, rad = 11;
      for (let i = 0; i <= segs; i++) {
        const u = i / segs, c = cv.getPointAt(u), rr = lerp(r0, r1, u);
        for (let j = 0; j < rad; j++) { const k = i * rad + j; const v = new THREE.Vector3(p.getX(k), p.getY(k), p.getZ(k)).sub(c).multiplyScalar(rr).add(c); p.setXYZ(k, v.x, v.y, v.z); }
      }
      g.computeVertexNormals(); return g;
    };
    for (const sd of [-1, 1]) {
      const g = new THREE.Group(); g.position.set(-headR * 0.05, headR * 0.82, sd * headR * 0.34); head.add(g);
      const burr = new THREE.Mesh(new THREE.TorusGeometry(0.032 * S, 0.012 * S, 8, 16), baseM); burr.rotation.x = Math.PI / 2; g.add(burr);
      const beam = [[0, 0, 0], [-0.05, 0.2, 0.12], [-0.1, 0.42, 0.22], [-0.05, 0.64, 0.28], [0.07, 0.82, 0.25]].map((v) => new THREE.Vector3(v[0] * S, v[1] * S, v[2] * S * sd));
      const main = new THREE.Mesh(tube(beam, 0.028 * S, 0.009 * S), antM); main.castShadow = true; g.add(main);
      const curve = new THREE.CatmullRomCurve3(beam);
      for (const [u, d] of [[0.22, [0.15, 0.14, 0.02]], [0.48, [0.13, 0.22, -0.05]], [0.7, [0.07, 0.21, 0.07]], [0.86, [-0.09, 0.17, 0.03]]]) {
        const a = curve.getPoint(u), b = a.clone().add(new THREE.Vector3(d[0] * S, d[1] * S, d[2] * S * sd));
        const mid = a.clone().lerp(b, 0.5).add(new THREE.Vector3(0, 0.025 * S, 0));
        const t = new THREE.Mesh(tube([a, mid, b], 0.016 * S, 0.005 * S), antM); t.castShadow = true; g.add(t);
      }
    }
  }
  // pernas afinando, joelhos marcados, cascos brilhantes
  parts.legs = [];
  const lx = bodyLen * 0.5 + bodyR * (fawn ? 0.15 : 0.08), lz = bodyR * 0.52;
  for (const [fx, sz] of [[1, -1], [1, 1], [-1, -1], [-1, 1]]) {
    const hip = new THREE.Group(); hip.position.set(fx * lx * (fx < 0 ? 0.92 : 1), -bodyR * 0.3, sz * lz); hips.add(hip);
    if (fx < 0) { const th = new THREE.SphereGeometry(bodyR * 0.62, 16, 12); th.scale(1.1, 1.35, 0.72); th.translate(0, -legU * 0.18, 0); hip.add(M(coat(th))); }
    else { const sh = new THREE.SphereGeometry(bodyR * 0.48, 14, 10); sh.scale(1, 1.4, 0.7); sh.translate(0, -legU * 0.15, 0); hip.add(M(coat(sh))); }
    const ug = taper(new THREE.CapsuleGeometry(legR * 1.35, legU, 6, 12).translate(0, -legU / 2, 0), (y) => 1 + (y / legU) * 0.35);
    hip.add(M(coatColors(ug, C.base, C.base, C.belly, { bellyAmt: 0.3 })));
    const knee = new THREE.Group(); knee.position.y = -legU; hip.add(knee);
    knee.add(M(coat(new THREE.SphereGeometry(legR * 1.25, 10, 8))));
    const lg = taper(new THREE.CapsuleGeometry(legR, legL, 6, 12).translate(0, -legL / 2, 0), (y) => 1 + (y / legL) * 0.25);
    knee.add(M(coatColors(lg, fawn ? C.base : C.belly, fawn ? C.base : C.belly, C.white, { backAmt: 0.2 })));
    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(legR * 0.9, legR * 1.3, legR * 2.4, 12), hoofM); hoof.position.y = -legL - legR * 0.5; hoof.castShadow = true; knee.add(hoof);
    parts.legs.push({ hip, knee, front: fx > 0, side: sz });
  }
  Object.assign(parts, { root, hips, neck, head, dims: { legU, legL, bodyR, hipH: hips.position.y } });
  return parts;
}

// aplica o estado (de roteiro.js) ao personagem
export function pose(d, s) {
  d.root.position.set(s.x, 0, s.z);
  d.root.rotation.y = s.heading;
  const ph = s.phase * Math.PI * 2, gait = s.gait;
  d.hips.position.y = d.dims.hipH + (s.lift || 0) + gait * s.bob * Math.abs(Math.sin(ph * 2)) + (s.breath || 0) * 0.006;
  d.hips.rotation.z = (s.pitch || 0) + gait * 0.03 * Math.sin(ph * 2);
  d.hips.rotation.x = (s.roll || 0);
  d.chest.scale.setScalar(1 + (s.chest || 0) * 0.08);
  d.neck.rotation.z = -0.35 + (s.neck || 0) + gait * 0.04 * Math.sin(ph * 2 + 1.2);
  d.head.rotation.set((s.headRoll || 0), s.headYaw || 0, (s.headPitch || 0) + gait * 0.06 * Math.sin(ph * 2 + 0.6));
  const offs = [0.25, 0.75, 0.0, 0.5];
  d.legs.forEach((L, i) => {
    const a = ph + offs[i] * Math.PI * 2;
    let sw = gait * s.stride * Math.sin(a);
    const kb = gait * s.knee * Math.max(0, Math.cos(a));
    const w = s.wobble || 0;
    sw += w * 0.18 * noise1(s.t * 3.0, i * 2.1);
    L.hip.rotation.z = sw + (s.legSpread?.[i] || 0);
    L.hip.rotation.x = L.side * (s.splay || 0) + w * 0.06 * noise1(s.t * 2.3, i + 5);
    L.knee.rotation.z = (L.front ? -1 : 1) * kb + (s.buckle?.[i] || 0);
  });
  const blink = s.blink || 0;
  d.lids.forEach((l) => { l.rotation.z = lerp(-1.35, 0.25, blink); });
  d.brows.forEach((b) => { b.userData.y0 ??= b.position.y; b.position.y = b.userData.y0 + (s.brow || 0) * 0.02; b.rotation.x = (s.browTilt || 0); });
  d.ears.forEach((e, i) => {
    const sd = e.userData.sd;
    e.rotation.x = sd * (0.55 + (s.earOut || 0) + (i === 0 ? s.earL || 0 : s.earR || 0));
    e.rotation.z = -0.35 + (s.earBack || 0) + gait * (s.earFlop || 0) * Math.sin(ph * 2 + i);
  });
  d.tail.rotation.z = 0.5 + (s.tail || 0);
}
