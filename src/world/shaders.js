/** GLSL shaders for the world. Kept small; all animation is driven by uTime. */

const noise = /* glsl */ `
float hash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vnoise(vec3 x){
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p){ float v = 0.0; float a = 0.5; for (int i = 0; i < 4; i++) { v += a * vnoise(p); p *= 2.03; a *= 0.5; } return v; }
`;

export const skyShader = {
  uniforms: { uTime: { value: 0 } },
  vertexShader: /* glsl */ `
    varying vec3 vDir;
    void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */ `
    uniform float uTime; varying vec3 vDir;
    ${noise}
    void main(){
      vec3 d = normalize(vDir);
      float h = d.y * 0.5 + 0.5;
      vec3 col = mix(vec3(0.004, 0.008, 0.02), vec3(0.012, 0.03, 0.08), smoothstep(0.2, 0.9, h));
      float n = fbm(d * 2.2 + vec3(uTime * 0.004, 0.0, 0.0));
      float by = d.y * 3.2;
      float band = exp(-by * by);
      col += vec3(0.07, 0.16, 0.42) * pow(n, 2.6) * (0.35 + band * 0.9);
      float s = hash(floor(d * 420.0));
      float tw = 0.6 + 0.4 * sin(uTime * 1.5 + s * 40.0);
      col += vec3(0.85, 0.9, 1.0) * step(0.9975, s) * tw * 0.9;
      gl_FragColor = vec4(col, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

export const dustShader = {
  uniforms: { uTime: { value: 0 }, uPixel: { value: 1 } },
  vertexShader: /* glsl */ `
    uniform float uTime; uniform float uPixel; attribute float seed; varying float vA;
    void main(){
      vec3 p = position; p.y += sin(uTime * 0.3 + seed * 30.0) * 0.12;
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_PointSize = (1.4 + seed * 2.6) * uPixel * (18.0 / -mv.z);
      vA = (0.25 + 0.75 * seed) * (0.6 + 0.4 * sin(uTime * 0.8 + seed * 50.0));
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: /* glsl */ `
    varying float vA;
    void main(){
      float d = length(gl_PointCoord - 0.5);
      float a = smoothstep(0.5, 0.0, d) * vA;
      gl_FragColor = vec4(vec3(0.62, 0.76, 1.0), a);
    }`,
};

export const linkShader = {
  uniforms: { uTime: { value: 0 } },
  vertexShader: /* glsl */ `
    attribute float t; attribute float seed; varying float vT; varying float vSeed;
    void main(){ vT = t; vSeed = seed; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */ `
    uniform float uTime; varying float vT; varying float vSeed;
    void main(){
      float pulse = fract(uTime * 0.18 + vSeed * 3.7);
      float x = (vT - pulse) * 14.0;
      float g = exp(-x * x);
      float a = 0.05 + g * 0.75;
      gl_FragColor = vec4(vec3(0.35, 0.58, 1.0), a);
    }`,
};

/** Camera-facing glow disc with a soft falloff. */
export function haloShader(r, g, b) {
  return {
    uniforms: { uColor: { value: [r, g, b] }, uStrength: { value: 0.5 } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uStrength; varying vec2 vUv;
      void main(){
        float d = length(vUv - 0.5) * 2.0;
        float a = pow(max(1.0 - d, 0.0), 2.6) * uStrength;
        gl_FragColor = vec4(uColor, a);
      }`,
  };
}
