// Roteiro: estado dos personagens e câmera em função do tempo (segundos).
import { key, pulse, clamp, lerp } from "./util.js";
// tomadas: 0–6 contra-plongée no adulto; 6–12 entrada do Lucas; 12–22 caminhada lateral; 22–25 pose; 25–30 close dos dois
export const T = { s2: 6.0, s3: 12.0, s4: 22.0, s5: 25.0 };
const blinkAt = (t, list, dur = 0.16) => list.reduce((m, b) => Math.max(m, pulse(t, b, b + dur, "sine")), 0);

export function adultState(t) {
  const s = { t, gait: 0, phase: 0, stride: 0.42, knee: 0.9, bob: 0.03, breath: Math.sin(t * 2.2) };
  s.blink = blinkAt(t, [2.4, 5.3, 8.6, 11.2, 15.8, 19.9, 23.6, 27.1]);
  s.earL = 0.18 * pulse(t, 1.0, 1.35) + 0.15 * pulse(t, 9.4, 9.8);
  s.earR = 0.12 * pulse(t, 4.6, 5.0);
  s.tail = 0.25 * pulse(t, 7.0, 7.4) + 0.2 * pulse(t, 10.2, 10.5);
  if (t < T.s3) {
    s.x = 0; s.z = 0;
    // 0–6: de frente para a câmera; 6+: vira de perfil, orgulhoso
    s.heading = key([[0, -1.05], [6.0, -1.05], [6.01, -0.55]], t);
    s.neck = key([[0, 0.05], [1.9, 0.05], [2.3, 0.14], [3.2, 0.14], [3.5, 0.22, "back"], [6.0, 0.2], [6.01, 0.05], [6.5, 0.05], [7.2, 0.24, "back"]], t);
    s.headPitch = key([[0, 0.0], [1.9, 0.0], [2.3, 0.12], [3.3, 0.12], [3.55, 0.2, "back"], [6.0, 0.2], [6.01, 0.0], [6.5, 0.0], [7.2, 0.24, "back"], [9.2, 0.24], [9.8, 0.0], [12, 0.0]], t);
    s.headYaw = key([[0, 0.0], [6.01, 0.0], [6.5, 0.0], [7.2, -0.75, "back"], [9.2, -0.75], [9.8, 0.35], [12, 0.35]], t);
    s.chest = key([[0, 0.2], [3.3, 0.2], [3.6, 0.6, "back"], [6, 0.6], [6.01, 0.4], [7.2, 0.8, "back"], [12, 0.8]], t);
    s.browTilt = 0;
  } else {
    // 12–21: caminhada elegante para +x, para em 20.7
    const x = key([[12, -3.0], [20.4, 3.2, "lin"], [21.1, 3.45, "out"]], t);
    s.x = x; s.z = 0; s.heading = 0;
    const walking = clamp((t - 12) / 0.4) * (1 - clamp((t - 20.6) / 0.5));
    s.gait = walking;
    s.phase = (x + 3.0) / 1.15; // passo longo e lento
    s.stride = 0.48; s.knee = 1.15; s.bob = 0.025;
    s.neck = 0.18; s.headPitch = 0.16;
    s.chest = key([[12, 0.6], [20.8, 0.6], [21.3, 1.0, "back"]], t);
    s.headYaw = 0;
    if (t >= T.s4) { // pose e close
      s.heading = key([[22, -0.25], [25, -0.25], [25.01, -0.45]], t);
      s.neck = key([[22, 0.22], [25, 0.26], [25.01, 0.2], [28.85, 0.2], [29.3, -0.15, "out"], [30, -0.17]], t);
      s.headRoll = key([[28.85, 0], [29.3, 0.18, "out"], [30, 0.2]], t);
      s.headPitch = key([[22, 0.22], [24.0, 0.3], [25, 0.3], [25.01, 0.1], [28.85, 0.1], [29.3, -0.75, "out"], [30, -0.78]], t);
      s.headYaw = 0; s.lookCam = key([[22, 0.2], [25, 0.2], [25.01, 1], [28.85, 1], [29.3, 0, "out"], [30, 0]], t);
      s.lookLucas = key([[28.85, 0], [29.3, 1, "out"], [30, 1]], t);
      s.chest = 1.0;
      s.brow = key([[22, 0], [28.9, 0], [29.3, -0.6], [30, -0.6]], t);
    }
  }
  return s;
}

export function lucasState(t) {
  const s = { t, gait: 0, phase: 0, stride: 0.5, knee: 1.0, bob: 0.03, breath: Math.sin(t * 4.1 + 1), splay: 0.08 };
  s.blink = blinkAt(t, [9.0, 13.4, 17.2, 23.1, 26.0, 29.3], 0.14);
  s.earBack = 0; s.earFlop = 0.35; s.wobble = 0.35;
  if (t < T.s2) { s.x = 30; s.z = 0; s.heading = 0; return s; }
  if (t < T.s3) {
    // entra pela direita trotando, para do lado do adulto, imita a pose
    const x = key([[6.0, 3.6], [6.8, 3.6], [8.5, 1.25, "out"]], t);
    s.x = x; s.z = 0.55; s.heading = key([[6, Math.PI], [8.5, Math.PI], [9.1, -2.3, "back"], [12, -2.3]], t);
    s.gait = clamp((t - 6.8) / 0.2) * (1 - clamp((t - 8.3) / 0.35));
    s.phase = (3.6 - x) / 0.26;
    s.stride = 0.6; s.knee = 1.1; s.bob = 0.05;
    s.wobble = 0.35 + pulse(t, 8.3, 9.1) * 1.2; // desequilíbrio ao frear
    s.roll = 0.08 * Math.sin(t * 9) * pulse(t, 8.3, 9.1);
    s.headYaw = 0; s.lookCam = key([[8.6, 0], [9.0, 1, "back"], [12, 1]], t); // olha para a câmera
    s.neck = key([[6, 0], [9.42, 0], [9.8, 0.45, "back"], [12, 0.45]], t); // estufa e levanta o queixo
    s.headPitch = key([[6, 0], [9.42, 0], [9.8, 0.35, "back"], [12, 0.32]], t);
    s.chest = key([[6, 0], [9.42, 0], [9.8, 1.0, "back"], [12, 1.0]], t);
    s.blink = Math.max(s.blink, key([[9.7, 0], [10.1, 0.45], [12, 0.45]], t)); // olhar convencido
    s.earOut = key([[9.42, 0], [9.8, -0.25, "back"], [12, -0.25]], t);
    return s;
  }
  // 12–22: tenta acompanhar com passos curtos e bambos; tropeça em 19.0
  const x = key([[12, -3.4], [18.9, 2.6, "lin"], [19.25, 2.75, "out"], [19.75, 2.8], [20.6, 4.05, "out"], [21.0, 4.1]], t);
  s.x = x; s.z = key([[12, 0.85], [20.2, 0.85], [20.8, 1.15]], t); s.heading = key([[12, 0], [20.2, 0], [20.8, -0.2]], t);
  s.gait = clamp((t - 12) / 0.3) * (1 - pulse(t, 19.0, 19.7, "lin")) * (1 - clamp((t - 20.6) / 0.3));
  s.phase = (x + 3.4) / 0.26; // passos curtos e rápidos
  s.stride = 0.62; s.knee = 1.25; s.bob = 0.06; s.splay = 0.14; s.earFlop = 0.6;
  s.wobble = 0.55;
  // tropeço: dianteiras dobram, corpo mergulha, recupera com quique
  const trip = key([[18.95, 0], [19.2, 1, "out"], [19.5, 1], [19.85, 0, "back"]], t);
  s.buckle = [-1.2 * trip, -0.9 * trip, 0, 0];
  s.legSpread = [0.35 * trip, 0.2 * trip, 0, 0];
  s.pitch = -0.32 * trip; s.lift = -0.07 * trip;
  s.headPitch = -0.3 * trip; s.earBack = 0.5 * trip;
  s.blink = Math.max(s.blink, 0.9 * pulse(t, 19.1, 19.5));
  // pose orgulhosa depois de recuperar
  const proud = key([[20.6, 0], [21.0, 1, "back"]], t);
  s.neck = 0.45 * proud; s.headPitch += 0.38 * proud; s.chest = 1.1 * proud;
  if (t >= T.s4) {
    // tenta a mesma pose do adulto: treme as pernas
    s.heading = key([[22, -0.25], [25, -0.25], [25.01, -0.5]], t);
    s.neck = 0.55; s.headPitch = key([[22, 0.42], [23.0, 0.55, "back"], [25, 0.55], [25.01, 0.2], [30, 0.2]], t);
    s.chest = key([[22, 1.1], [23.0, 1.5, "back"], [30, 1.5]], t);
    s.wobble = 0.9; s.gait = 0; s.splay = 0.18;
    s.headYaw = 0; s.lookCam = key([[22, 0.3], [25, 0.3], [25.01, 1], [30, 1]], t);
    s.blink = Math.max(s.blink, key([[25, 0.4], [30, 0.4]], t));
    s.earL = 0.25 * pulse(t, 29.2, 29.6);
  }
  return s;
}

// câmera por tomada (posição, alvo, fov)
export function cameraAt(t, ax, lx) {
  if (t < T.s2) {
    return {
      p: key([[0, [2.1, 0.3, 5.6]], [6, [1.15, 0.42, 2.9], "io"]], t),
      q: key([[0, [0.2, 1.2, 0]], [6, [0.35, 1.55, 0], "io"]], t),
      f: key([[0, 40], [6, 36]], t), focusOn: "adult",
    };
  }
  if (t < T.s3) {
    return {
      p: key([[6, [0.95, 1.0, 5.9]], [8.9, [1.0, 0.95, 5.7]], [10.6, [1.75, 0.5, 2.55]], [12, [1.8, 0.48, 2.4]]], t),
      q: key([[6, [0.6, 1.0, 0.2]], [8.9, [0.65, 0.95, 0.2]], [10.6, [1.3, 0.46, 0.55]], [12, [1.3, 0.46, 0.55]]], t),
      f: 40, focusOn: t < 8.9 ? "both" : "lucas",
    };
  }
  if (t < T.s4) {
    const mid = (ax + 0.55 + lx) / 2;
    return { p: [mid, 0.62, 4.4], q: [mid, 0.42, 0.3], f: 40, focusOn: "both" };
  }
  if (t < T.s5) {
    return {
      p: key([[22, [6.7, 0.38, 1.9]], [25, [6.45, 0.42, 1.75]]], t),
      q: [4.2, 0.72, 0.8],
      f: 44, focusOn: "both",
    };
  }
  return {
    p: key([[25, [6.0, 1.32, 3.55]], [30, [5.85, 1.3, 3.3], "sine"]], t),
    q: [4.1, 1.3, 0.55],
    f: 48, focusOn: "both",
  };
}

// vira a cabeça para um ponto (câmera ou outro personagem)
export function aimYaw(st, tx, tz) {
  let y = Math.atan2(-(tz - st.z), tx - st.x) - st.heading;
  while (y > Math.PI) y -= 2 * Math.PI;
  while (y < -Math.PI) y += 2 * Math.PI;
  return clamp(y, -1.25, 1.25);
}

