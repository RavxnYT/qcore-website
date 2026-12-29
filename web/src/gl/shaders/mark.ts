import { LED } from './s07-led'

export const faceVertex = /* glsl */ `
varying vec2 vPosition2;
varying vec3 vView, vNormal2;
void main() {
  vPosition2 = position.xy;
  vec4 view = modelViewMatrix * vec4(position, 1.0);
  vView = -view.xyz;
  vNormal2 = normalMatrix * normal;
  gl_Position = projectionMatrix * view;
}`

/** The lit front of the sign: logo green. Always the brand colour, never RGB. */
export const faceFragment = /* glsl */ `
uniform float uPower;
uniform vec3 uBrand;
varying vec2 vPosition2;
varying vec3 vView, vNormal2;
void main() {
  float facing = clamp(dot(normalize(vView), normalize(vNormal2)), 0.0, 1.0);
  /* Acrylic looks a little darker from the side. */
  vec3 lit = uBrand * mix(0.45, 1.0, smoothstep(0.2, 0.85, facing)) * uPower + uBrand * 0.03;
  gl_FragColor = vec4(lit, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

/** Light that the sign throws on the wall behind it. Gives a glow at every quality level. */
export const haloFragment = /* glsl */ `
${LED}
uniform float uPower;
varying vec2 vUv;
void main() {
  float d = length((vUv - 0.5) * 2.0);
  float fade = pow(max(0.0, 1.0 - d), 2.4);
  gl_FragColor = vec4(ledLight(0.0) * 0.16 * uPower, fade);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`
export const haloVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`
