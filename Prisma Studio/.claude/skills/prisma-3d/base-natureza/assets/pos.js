// Pós-processamento de "lente": profundidade de campo, bloom, gradação quente, vinheta, aberração, granulação
// e os efeitos de transição (borrão de chicote, clarão).
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { BokehPass } from "three/addons/postprocessing/BokehPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

const Grade = {
  uniforms: {
    tDiffuse: { value: null }, uFrame: { value: 0 }, uWhip: { value: 0 }, uFlash: { value: 0 },
    uVig: { value: 0.32 }, uGrain: { value: 0.035 }, uCA: { value: 0.0012 }, uRes: { value: new THREE.Vector2(1080, 1920) },
  },
  vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float uFrame, uWhip, uFlash, uVig, uGrain, uCA; uniform vec2 uRes; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + uFrame*0.6180339) * 43758.5453); }
    vec3 samp(vec2 uv){
      vec2 d = (uv - 0.5); float r = dot(d,d);
      return vec3(texture2D(tDiffuse, uv + d*uCA*r*8.0).r, texture2D(tDiffuse, uv).g, texture2D(tDiffuse, uv - d*uCA*r*8.0).b);
    }
    void main(){
      vec3 c = vec3(0.0);
      if (uWhip > 0.001) { // borrão horizontal do chicote
        float w = 0.0;
        for (int i = -10; i <= 10; i++) { float k = float(i)/10.0; float wt = 1.0 - abs(k); c += samp(vUv + vec2(k*uWhip*0.12, 0.0))*wt; w += wt; }
        c /= w;
      } else { c = samp(vUv); }
      // gradação: sombras levemente verde-azuladas, altas luzes douradas, contraste suave
      float l = dot(c, vec3(0.299,0.587,0.114));
      c = mix(c, c*vec3(0.92,1.0,1.02), (1.0-smoothstep(0.0,0.45,l))*0.35);
      c = mix(c, c*vec3(1.07,1.0,0.86), smoothstep(0.45,1.0,l)*0.5);
      c = (c - 0.5)*1.06 + 0.5;
      c = mix(vec3(l), c, 1.08);
      // clarão de transição (sol estourando a lente)
      c += vec3(1.0,0.86,0.62) * uFlash;
      // vinheta
      vec2 q = vUv - 0.5; q.x *= uRes.x/uRes.y*1.2;
      c *= 1.0 - uVig * smoothstep(0.25, 0.85, length(q)*1.35);
      // granulação de filme
      c += (h(vUv*uRes) - 0.5) * uGrain;
      gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
    }`,
};

export function buildPost(renderer, scene, camera, W, H) {
  const composer = new EffectComposer(renderer);
  composer.setPixelRatio(1); composer.setSize(W, H);
  composer.addPass(new RenderPass(scene, camera));
  const bokeh = new BokehPass(scene, camera, { focus: 4.0, aperture: 0.0008, maxblur: 0.008 });
  composer.addPass(bokeh);
  const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.35, 0.6, 0.86);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const grade = new ShaderPass(Grade);
  composer.addPass(grade);
  return {
    composer, bokeh, bloom, grade,
    render(p) {
      bokeh.uniforms.focus.value = p.focus;
      bokeh.uniforms.aperture.value = p.aperture;
      bokeh.uniforms.maxblur.value = p.maxblur ?? 0.009;
      bloom.strength = p.bloom ?? 0.35;
      grade.uniforms.uFrame.value = p.frame;
      grade.uniforms.uWhip.value = p.whip || 0;
      grade.uniforms.uFlash.value = p.flash || 0;
      grade.uniforms.uVig.value = p.vig ?? 0.32;
      composer.render();
    },
  };
}
