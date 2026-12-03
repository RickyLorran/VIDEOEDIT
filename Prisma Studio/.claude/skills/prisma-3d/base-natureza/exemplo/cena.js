// Cena 3D "O maior veado do Brasil" (v2): floresta realista, pelagem, lente e transições.
// Tudo é função do tempo t (segundos). Nada de relógio nem Math.random sem semente.
// A v1 (formas simples) está em versoes/cena-v1.js.
import * as THREE from "three";
import { pulse, clamp, lerp, E, noise1 } from "./util.js";
import { buildForest } from "./floresta.js";
import { makeDeer, pose } from "./veado.js";
import { buildPost } from "./pos.js";
import { adultState, lucasState, cameraAt, aimYaw } from "./roteiro.js";
import * as TX from "./texturas.js";

const W = 1080, H = 1920;
const host = window.__cena;

const canvas = document.getElementById("cena-canvas");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(new THREE.Color("#b8ad82"), 0.05);
const camera = new THREE.PerspectiveCamera(38, W / H, 0.03, 160);
scene.add(camera);

// luz: sol baixo e quente atrás à esquerda (contraluz), céu esverdeado, rebatimento quente
scene.add(new THREE.HemisphereLight("#d9e2bb", "#5a4228", 0.75));
const sun = new THREE.DirectionalLight("#ffc27a", 4.2);
sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
scene.add(sun, sun.target);
const fill = new THREE.DirectionalLight("#ffe0bd", 0.9); fill.position.set(5, 3, 8); scene.add(fill);
const rimLite = new THREE.DirectionalLight("#ffd9a0", 1.2); rimLite.position.set(-3, 2, -6); scene.add(rimLite);

const forest = buildForest(scene, renderer);
// ambiente de reflexo (olhos e focinho úmidos)
{
  const pm = new THREE.PMREMGenerator(renderer);
  const env = new THREE.Scene();
  env.background = new THREE.Color("#c9c08f");
  env.add(new THREE.HemisphereLight("#e8e6c0", "#4a3a22", 1.2));
  scene.environment = pm.fromScene(env, 0.04).texture;
  scene.environmentIntensity = 0.45;
}

const adult = makeDeer({ s: 1.0, seed: 3, colors: { back: "#5e3a20", base: "#8f5c33", belly: "#e2cdae", white: "#efe6d6" }, sheen: "#e4c79c" });
const lucas = makeDeer({ s: 0.62, seed: 5, fawn: true, colors: { back: "#8a4e24", base: "#b8763e", belly: "#f0dec2", white: "#f6eee2" }, sheen: "#f0d2a6" });
scene.add(adult.root, lucas.root);

const post = buildPost(renderer, scene, camera, W, H);

// transição 1 (6 s): folhagem presa à câmera atravessa a lente
const wipe = new THREE.Group(); camera.add(wipe);
{
  const m = new THREE.MeshStandardMaterial({ map: TX.frond(77, "#1c3314", "#3a6224"), alphaTest: 0.3, side: THREE.DoubleSide, roughness: 0.8, fog: false });
  for (let i = 0; i < 9; i++) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.8), m);
    p.position.set((i - 4) * 0.05, (i % 3) * 0.06 - 0.06, -0.28 - i * 0.008); p.rotation.z = -0.5 + i * 0.12;
    wipe.add(p);
  }
}

// mão na câmera: tremor sutil (determinístico)
const shake = (t, amt) => [noise1(t * 0.9, 1.3) * amt, noise1(t * 0.8, 4.1) * amt * 0.7, noise1(t * 0.7, 7.7) * amt * 0.5];

host.render = (t) => {
  const A = adultState(t), L = lucasState(t);
  const c = cameraAt(t, A.x, L.x);
  for (const st of [A, L]) if (st.lookCam) st.headYaw = lerp(st.headYaw || 0, aimYaw(st, c.p[0], c.p[2]), st.lookCam);
  if (A.lookLucas) A.headYaw = lerp(A.headYaw || 0, aimYaw(A, L.x + 0.35, L.z), A.lookLucas);
  pose(adult, A); pose(lucas, L);

  const sh = shake(t, 0.012);
  camera.position.set(c.p[0] + sh[0], c.p[1] + sh[1], c.p[2] + sh[2]);
  camera.lookAt(c.q[0], c.q[1], c.q[2]);
  // transição 2 (12 s): chicote para a direita que chega girando e assenta
  const whipOut = E.in(clamp((t - 11.72) / 0.28)), whipIn = 1 - E.out(clamp((t - 12.0) / 0.34));
  camera.rotateY(t < 12 ? -whipOut * 0.85 : whipIn * 0.85);
  camera.fov = c.f; camera.updateProjectionMatrix();
  camera.updateMatrixWorld();

  sun.position.set(c.q[0] - 7, 8, -6); sun.target.position.set(c.q[0], 0, 0);
  forest.update(t, c.q[0]);

  const wk = clamp((t - 5.72) / 0.56);
  wipe.visible = wk > 0 && wk < 1;
  wipe.position.x = lerp(0.45, -0.45, E.io(wk));

  // foco no assunto da tomada
  const subj = c.focusOn === "lucas" ? [L.x + 0.25, 0.65, L.z] : c.focusOn === "both" ? [(A.x + L.x) / 2 + 0.4, 1.0, (A.z + L.z) / 2] : [A.x + 0.6, 1.5, A.z];
  const focus = Math.hypot(camera.position.x - subj[0], camera.position.y - subj[1], camera.position.z - subj[2]);
  const pull = pulse(t, 24.7, 25.3, "sine"); // transição 4 (25 s): puxada de foco esconde o corte
  const inWhip = t > 11.7 && t < 12.36;
  post.render({
    frame: Math.floor(t * 30),
    focus,
    aperture: 0.0009 + pull * 0.07,
    maxblur: 0.009 + pull * 0.045 + pulse(t, 5.75, 6.25) * 0.02,
    whip: inWhip ? Math.max(t < 12 ? whipOut : whipIn, 0) : 0,
    flash: pulse(t, 21.8, 22.3, "sine") * 0.32, // transição 3 (22 s): o sol estoura a lente
    bloom: 0.32 + pulse(t, 21.7, 22.4, "sine") * 0.9,
    vig: 0.3 + clamp((t - 28.8) / 1.2) * 0.12,
  });
};

await renderer.compileAsync(scene, camera);
host.render(host.clock.t);
host.ready();
