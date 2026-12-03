// Mata Atlântica ao entardecer: céu, chão, árvores com raízes e cipós, sub-bosque, palmeiras, samambaias, capim com vento.
import * as THREE from "three";
import { mulberry32, clamp } from "./util.js";
import * as TX from "./texturas.js";

export const wind = { value: 0 };

// vento no vértice: quanto mais alto no card (uv.y), mais balança
function addWind(mat, amp = 0.06, freq = 1.3) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = wind;
    sh.vertexShader = "uniform float uTime;\n" + sh.vertexShader.replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
       vec4 wp = vec4(transformed, 1.0);
       #ifdef USE_INSTANCING
         wp = instanceMatrix * wp;
       #endif
       float ph = wp.x * 0.7 + wp.z * 0.5;
       float k = pow(clamp(uv.y, 0.0, 1.0), 1.6);
       transformed.x += sin(uTime * ${freq.toFixed(2)} + ph) * ${amp.toFixed(3)} * k;
       transformed.z += cos(uTime * ${(freq * 0.8).toFixed(2)} + ph * 1.3) * ${(amp * 0.6).toFixed(3)} * k;`
    );
  };
  mat.customProgramCacheKey = () => `vento-${amp}-${freq}`;
  return mat;
}

export function buildForest(scene, renderer) {
  const R = mulberry32(42024);
  const root = new THREE.Group(); scene.add(root);

  // --- céu com brilho do sol baixo
  const sky = new THREE.Mesh(new THREE.SphereGeometry(90, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { sunDir: { value: new THREE.Vector3(-0.55, 0.32, -0.77).normalize() } },
    vertexShader: "varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
    fragmentShader: `uniform vec3 sunDir; varying vec3 vD;
      void main(){
        float h = clamp(vD.y*0.5+0.5, 0.0, 1.0);
        vec3 c = mix(vec3(0.93,0.80,0.55), vec3(0.62,0.72,0.70), smoothstep(0.5,0.95,h));
        float s = max(dot(vD, sunDir), 0.0);
        c += vec3(1.0,0.78,0.45) * (pow(s, 8.0)*0.6 + pow(s, 120.0)*2.5);
        gl_FragColor = vec4(c, 1.0);
      }`,
  }));
  root.add(sky);

  // --- chão: terra + folhiço, com manchas de sol
  const gtx = TX.ground(7);
  const dap = TX.dapple(11); dap.wrapS = dap.wrapT = THREE.RepeatWrapping; dap.repeat.set(4, 4);
  const gg = new THREE.PlaneGeometry(80, 80, 160, 160); gg.rotateX(-Math.PI / 2);
  const gp = gg.attributes.position;
  for (let i = 0; i < gp.count; i++) {
    const x = gp.getX(i), z = gp.getZ(i);
    const path = Math.exp(-Math.pow((z - 0.4) / 1.8, 2)) * Math.exp(-Math.pow(x / 14, 8));
    const n = TX.fbm(x / 80 + 0.5, z / 80 + 0.5, 3, 4, 6);
    gp.setY(i, (n - 0.5) * 0.5 * (1 - path) + (Math.abs(z) > 6 ? (Math.abs(z) - 6) * 0.06 : 0));
  }
  gg.computeVertexNormals();
  const gm = new THREE.MeshStandardMaterial({ map: gtx.col, bumpMap: gtx.bump, bumpScale: 1.2, roughness: 0.95, emissiveMap: dap, emissive: new THREE.Color("#ffb85c"), emissiveIntensity: 0.28 });
  const groundMesh = new THREE.Mesh(gg, gm); groundMesh.receiveShadow = true; root.add(groundMesh);

  // --- materiais compartilhados
  const barks = [TX.bark(1, [96, 80, 62]), TX.bark(2, [78, 70, 60]), TX.bark(3, [110, 92, 70])].map((b) =>
    new THREE.MeshStandardMaterial({ map: b.col, bumpMap: b.bump, bumpScale: 3.5, roughness: 0.95 }));
  const leafTexA = TX.leafCard(5, [["#3c6a28", "#24461a"], ["#4f7d2e", "#2f5520"], ["#5e8a34", "#3a6224"], ["#6f9a3a", "#456b26"]]);
  const leafTexB = TX.leafCard(6, [["#2e5a24", "#1c3a16"], ["#41702a", "#284a1c"], ["#7a9440", "#4e6a2a"]]);
  const leafMat = (tex) => addWind(new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.75 }), 0.05, 0.9);
  const canopyMat = [leafMat(leafTexA), leafMat(leafTexB)];
  const fernMat = addWind(new THREE.MeshStandardMaterial({ map: TX.frond(8, "#3f6a26", "#7ea444"), alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.8 }), 0.05, 1.4);
  const palmMat = addWind(new THREE.MeshStandardMaterial({ map: TX.frond(9, "#34572a", "#6f8f3e", true), alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.8 }), 0.08, 0.8);
  const grassMat = addWind(new THREE.MeshStandardMaterial({ map: TX.grassTuft(10), alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.9 }), 0.07, 1.8);
  const lianaMat = new THREE.MeshStandardMaterial({ color: "#4d4430", roughness: 0.9 });
  const mossMat = new THREE.MeshStandardMaterial({ color: "#5f7430", roughness: 1 });

  // custom depth para cards com alpha projetarem sombra recortada
  const depthFor = (mat) => new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: mat.map, alphaTest: mat.alphaTest });

  // --- árvore com raízes tabulares, cipós e bromélias
  const leafCards = [[], []]; // posições dos cards de folha (instanciados no fim)
  function tree(x, z, h, r, big = false) {
    const g = new THREE.Group(); g.position.set(x, 0, z); root.add(g);
    const tg = new THREE.CylinderGeometry(r * 0.72, r * 1.05, h, 16, 24); tg.translate(0, h / 2, 0);
    const p = tg.attributes.position; const s = R() * 10;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i), ang = Math.atan2(p.getZ(i), p.getX(i));
      const bump = 1 + 0.08 * Math.sin(ang * 5 + y * 0.8 + s) + 0.05 * Math.sin(ang * 11 + y * 2.3);
      const flare = 1 + Math.max(0, 1 - y / (r * 4)) * 0.6;
      p.setX(i, p.getX(i) * bump * flare + Math.sin(y * 0.25 + s) * 0.12);
      p.setZ(i, p.getZ(i) * bump * flare + Math.cos(y * 0.2 + s) * 0.08);
    }
    tg.computeVertexNormals();
    const tr = new THREE.Mesh(tg, barks[Math.floor(R() * 3)]); tr.castShadow = true; tr.receiveShadow = true; g.add(tr);
    // raízes tabulares (aletas)
    const fins = big ? 5 : 3;
    for (let i = 0; i < fins; i++) {
      const a = (i / fins) * Math.PI * 2 + R();
      const L = r * (2.5 + R() * 2), H = r * (2.5 + R() * 2.5);
      const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(L, 0); sh.quadraticCurveTo(L * 0.25, H * 0.2, 0, H); sh.lineTo(0, 0);
      const fg = new THREE.ExtrudeGeometry(sh, { depth: r * 0.18, bevelEnabled: true, bevelSize: r * 0.06, bevelThickness: r * 0.06, bevelSegments: 2 });
      fg.translate(r * 0.5, 0, -r * 0.09);
      const fin = new THREE.Mesh(fg, tr.material); fin.rotation.y = a; fin.castShadow = true; fin.receiveShadow = true; g.add(fin);
    }
    // cipós
    const nl = big ? 3 : Math.floor(R() * 2);
    for (let i = 0; i < nl; i++) {
      const a = R() * 6.28, top = h * (0.55 + R() * 0.35);
      const pts = []; const sx = Math.cos(a) * (r + 0.05), sz = Math.sin(a) * (r + 0.05);
      const dx = (R() - 0.5) * 2.5, dz = 0.4 + R() * 1.2;
      for (let k = 0; k <= 8; k++) {
        const u = k / 8;
        pts.push(new THREE.Vector3(sx + dx * u, top * (1 - u) + Math.sin(u * Math.PI) * -0.6 + 0.02, sz + dz * Math.sin(u * Math.PI * 0.5)));
      }
      const lg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.025 + R() * 0.02, 6);
      const lm = new THREE.Mesh(lg, lianaMat); lm.castShadow = true; g.add(lm);
    }
    // musgo na base
    const mg = new THREE.CylinderGeometry(r * 1.12, r * 1.25, r * 1.4, 16, 1, true);
    const ms = new THREE.Mesh(mg, mossMat); ms.position.y = r * 0.6; g.add(ms);
    // copa: cards de folhas em cachos
    const nCl = big ? 9 : 6;
    for (let i = 0; i < nCl; i++) {
      const cx = x + (R() - 0.5) * 5, cy = h + (R() - 0.3) * 2.5, cz = z + (R() - 0.5) * 5;
      for (let j = 0; j < 14; j++) leafCards[j % 2].push([cx + (R() - 0.5) * 2.4, cy + (R() - 0.5) * 1.6, cz + (R() - 0.5) * 2.4, 1.6 + R() * 1.4]);
    }
    // bromélia no tronco
    if (R() < 0.7) { const b = bromelia(0.5 + R() * 0.3); b.position.set(r * 0.85, h * (0.25 + R() * 0.35), 0); b.rotation.z = -0.5; g.add(b); }
    return g;
  }
  function bromelia(s) {
    const g = new THREE.Group();
    const m1 = new THREE.MeshStandardMaterial({ color: "#5f8a34", roughness: 0.7, side: THREE.DoubleSide });
    const m2 = new THREE.MeshStandardMaterial({ color: "#b8452c", roughness: 0.6 });
    for (let i = 0; i < 12; i++) {
      const lg = new THREE.PlaneGeometry(0.07 * s * 2, s, 1, 6); lg.translate(0, s / 2, 0);
      const pp = lg.attributes.position; for (let k = 0; k < pp.count; k++) { const y = pp.getY(k); pp.setZ(k, -Math.pow(y / s, 2) * s * 0.5); }
      lg.computeVertexNormals();
      const lf = new THREE.Mesh(lg, m1); lf.rotation.set(0.35, (i / 12) * 6.28, 0); g.add(lf);
    }
    const fl = new THREE.Mesh(new THREE.ConeGeometry(0.05 * s * 2, s * 0.7, 8), m2); fl.position.y = s * 0.35; g.add(fl);
    return g;
  }
  // palmeira juçara: tronco fino anelado e folhas arqueadas
  function palm(x, z, h) {
    const g = new THREE.Group(); g.position.set(x, 0, z); root.add(g);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, h, 10, 1), barks[1]); tr.position.y = h / 2; tr.castShadow = true; g.add(tr);
    for (let i = 0; i < 10; i++) {
      const fg = new THREE.PlaneGeometry(0.55, 2.6, 1, 12); fg.translate(0, 1.3, 0);
      const pp = fg.attributes.position; for (let k = 0; k < pp.count; k++) { const y = pp.getY(k); pp.setZ(k, -Math.pow(y / 2.6, 2) * 1.4); }
      fg.computeVertexNormals();
      const fr = new THREE.Mesh(fg, palmMat); fr.customDepthMaterial = depthFor(palmMat);
      fr.position.y = h; fr.rotation.set(0.5 + R() * 0.3, (i / 10) * 6.28 + R() * 0.3, 0, "YXZ"); fr.castShadow = true; g.add(fr);
    }
  }
  // samambaia: frondes arqueadas em roseta
  function fern(x, z, s) {
    const g = new THREE.Group(); g.position.set(x, 0, z); root.add(g);
    const n = 9 + Math.floor(R() * 5);
    for (let i = 0; i < n; i++) {
      const L = s * (0.9 + R() * 0.5);
      const fg = new THREE.PlaneGeometry(L * 0.36, L, 1, 8); fg.translate(0, L / 2, 0);
      const pp = fg.attributes.position; for (let k = 0; k < pp.count; k++) { const y = pp.getY(k); pp.setZ(k, -Math.pow(y / L, 2) * L * 0.55); }
      fg.computeVertexNormals();
      const fr = new THREE.Mesh(fg, fernMat); fr.customDepthMaterial = depthFor(fernMat);
      fr.rotation.set(0.25 + R() * 0.35, (i / n) * 6.28 + R() * 0.4, 0, "YXZ"); fr.castShadow = true; fr.receiveShadow = true; g.add(fr);
    }
  }

  // --- distribuição (a ação acontece em x -4..5, z 0..1.2; câmeras em z 2..6)
  const nearTrees = [[-4.6, -1.8, 1.0, true], [7.2, -1.4, 0.75, true], [-1.2, -3.6, 0.55, false], [2.9, -4.9, 0.85, true], [10.5, -3.0, 0.6, false], [-7.8, -3.2, 0.7, true], [5.2, -2.6, 0.38, false], [13.5, -1.6, 0.9, true]];
  for (const [x, z, r, big] of nearTrees) tree(x, z, 14 + R() * 5, r, big);
  for (let i = 0; i < 60; i++) tree((R() - 0.5) * 50, -7 - R() * 26, 13 + R() * 7, 0.3 + R() * 0.5, R() < 0.3);
  for (let i = 0; i < 6; i++) tree((R() < 0.5 ? -1 : 1) * (8 + R() * 10), 4 + R() * 4, 14, 0.4 + R() * 0.3, false); // atrás da câmera (sombras)
  for (let i = 0; i < 16; i++) palm((R() - 0.5) * 30, -2.4 - R() * 10, 4.5 + R() * 4);
  for (let i = 0; i < 70; i++) {
    const x = (R() - 0.5) * 30, z = (R() - 0.5) * 12 - 2.5;
    if (Math.abs(z - 0.4) < 1.7 && Math.abs(x) < 9) continue;
    fern(x, z, 0.6 + R() * 0.7);
  }
  // sub-bosque denso ao fundo (arbustos de cards)
  for (let i = 0; i < 160; i++) {
    const x = (R() - 0.5) * 40, z = -2.2 - R() * 14, y = 0.4 + R() * 2.6;
    leafCards[i % 2].push([x, y, z, 1.0 + R() * 1.0]);
  }
  for (let k = 0; k < 2; k++) {
    const arr = leafCards[k];
    const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), canopyMat[k], arr.length);
    const o = new THREE.Object3D();
    arr.forEach(([x, y, z, s], i) => { o.position.set(x, y, z); o.rotation.set(R() * 6.28, R() * 6.28, R() * 6.28); o.scale.setScalar(s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    im.castShadow = true; im.receiveShadow = true; im.customDepthMaterial = depthFor(canopyMat[k]);
    root.add(im);
  }
  // capim em tufos (cards cruzados), fora da trilha
  {
    const tg = new THREE.PlaneGeometry(0.5, 0.42); tg.translate(0, 0.21, 0);
    const tg2 = tg.clone(); tg2.rotateY(Math.PI / 2);
    const merged = mergeTwo(tg, tg2);
    const N = 2400; const im = new THREE.InstancedMesh(merged, grassMat, N); const o = new THREE.Object3D(); let k = 0;
    while (k < N) {
      const x = (R() - 0.5) * 30, z = (R() - 0.5) * 12 - 1.5;
      const onPath = Math.abs(z - 0.4) < 1.5 && Math.abs(x) < 10;
      if (onPath || z > 0.9) continue;
      o.position.set(x, 0, z); o.rotation.set(0, R() * 6.28, 0); o.scale.set(0.6 + R() * 0.6, 0.45 + R() * 0.5, 0.6 + R() * 0.6);
      o.updateMatrix(); im.setMatrixAt(k++, o.matrix);
    }
    im.receiveShadow = true; root.add(im);
  }
  // tronco caído com musgo e pedras
  {
    const lg = new THREE.CylinderGeometry(0.28, 0.34, 5, 14, 8); lg.rotateZ(Math.PI / 2);
    const log = new THREE.Mesh(lg, barks[2]); log.position.set(-3.5, 0.22, -1.4); log.rotation.y = 0.35; log.castShadow = true; log.receiveShadow = true; root.add(log);
    const mm = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 4.6, 14, 1, true, -0.9, 1.8), mossMat); mm.rotation.z = Math.PI / 2; mm.position.copy(log.position).add(new THREE.Vector3(0, 0.02, 0)); mm.rotation.y = 0.35; root.add(mm);
    const rockM = new THREE.MeshStandardMaterial({ color: "#7d7a6a", roughness: 0.9 });
    for (let i = 0; i < 14; i++) {
      const rg = new THREE.IcosahedronGeometry(0.2 + R() * 0.35, 2); const rp = rg.attributes.position;
      for (let j = 0; j < rp.count; j++) { const f = 0.8 + 0.4 * TX.fbm(rp.getX(j) + 3, rp.getY(j) + 5, i, 2, 2); rp.setXYZ(j, rp.getX(j) * f, rp.getY(j) * f * 0.6, rp.getZ(j) * f); }
      rg.computeVertexNormals();
      const rk = new THREE.Mesh(rg, R() < 0.5 ? rockM : mossMat);
      let x = (R() - 0.5) * 22, z = (R() - 0.5) * 8 - 1.5; if (Math.abs(z - 0.4) < 1.6 && Math.abs(x) < 8) z -= 2.2;
      rk.position.set(x, 0.05, z); rk.castShadow = true; rk.receiveShadow = true; root.add(rk);
    }
  }
  // raios de sol
  const shafts = [];
  const sTex = TX.shaft();
  for (let i = 0; i < 12; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.0 + R() * 2.2, 16), new THREE.MeshBasicMaterial({ map: sTex, transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide }));
    m.position.set(-10 + i * 2.2 + R(), 6, -2.0 - R() * 6); m.rotation.set(0, R() * 0.6 - 0.3, 0.5); m.userData.s = R() * 10;
    root.add(m); shafts.push(m);
  }
  // poeira dourada e folhas caindo
  const motes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.006, 4, 3), new THREE.MeshBasicMaterial({ color: "#fff0c0", transparent: true, opacity: 0.85, fog: false }), 400);
  const moteSeed = Array.from({ length: 400 }, () => [(R() - 0.5) * 16, R() * 3.5, (R() - 0.5) * 6, R() * 6.28]);
  root.add(motes);
  const fallTex = TX.leafCard(31, [["#c08b45", "#8c5a2c"], ["#a36a32", "#6e4420"]]);
  const falling = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.12, 0.12), new THREE.MeshStandardMaterial({ map: fallTex, alphaTest: 0.4, side: THREE.DoubleSide }), 40);
  const fallSeed = Array.from({ length: 40 }, () => [(R() - 0.5) * 14, R() * 5, (R() - 0.5) * 5 - 0.5, R() * 6.28, 0.3 + R() * 0.3]);
  root.add(falling);

  const o = new THREE.Object3D();
  return {
    update(t, cx) {
      wind.value = t;
      shafts.forEach((m) => { m.material.opacity = 0.09 + 0.05 * Math.sin(t * 0.5 + m.userData.s); });
      moteSeed.forEach((s, i) => {
        o.position.set(s[0] + cx * 0.8 + Math.sin(t * 0.3 + s[3]) * 0.3, s[1] + ((t * 0.04 + s[3]) % 1) * 0.5, s[2] + Math.cos(t * 0.25 + s[3]) * 0.25);
        o.rotation.set(0, 0, 0); o.scale.setScalar(1); o.updateMatrix(); motes.setMatrixAt(i, o.matrix);
      });
      motes.instanceMatrix.needsUpdate = true;
      fallSeed.forEach((s, i) => {
        const cyc = 5 / s[4]; const k = ((t + s[3] * 3) % cyc) / cyc;
        o.position.set(s[0] + cx * 0.8 + Math.sin(t * 1.3 + s[3]) * 0.35, 5 - k * 5, s[2] + Math.cos(t * 0.9 + s[3]) * 0.2);
        o.rotation.set(t * 2 + s[3], t * 1.5, Math.sin(t * 3 + s[3])); o.scale.setScalar(1); o.updateMatrix(); falling.setMatrixAt(i, o.matrix);
      });
      falling.instanceMatrix.needsUpdate = true;
    },
  };
}

function mergeTwo(a, b) {
  const g = new THREE.BufferGeometry();
  for (const name of ["position", "normal", "uv"]) {
    const A = a.attributes[name].array, B = b.attributes[name].array;
    const arr = new Float32Array(A.length + B.length); arr.set(A); arr.set(B, A.length);
    g.setAttribute(name, new THREE.BufferAttribute(arr, a.attributes[name].itemSize));
  }
  const ia = a.index.array, ib = b.index.array, off = a.attributes.position.count;
  const idx = new Uint16Array(ia.length + ib.length); idx.set(ia); ib.forEach((v, i) => (idx[ia.length + i] = v + off));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  return g;
}
