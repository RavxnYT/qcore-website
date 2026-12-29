import { SCREEN } from '../scenes/desk/path'
import { HEXAGON } from './common'
import { LED } from './s07-led'

/**
 * What the monitor shows at the end of the page (C11): the logo, and rings of light in the colour that the visitor has
 * chosen. The desk mirrors the same function, so nothing has to be drawn twice. Needs LED before it.
 */
export const WALLPAPER = /* glsl */ `
${HEXAGON}
uniform sampler2D uMark;
uniform vec3 uBrand;
vec3 wallpaper(vec2 uv) {
  vec2 p = (uv - 0.5) * vec2(${(SCREEN.width / SCREEN.height).toFixed(4)}, 1.0);
  float ring = logoHexagon(p, 0.5);
  /* Rings run outwards and get weaker. */
  float wave = fract(ring * 1.35 - uTime * 0.09);
  float line = smoothstep(0.1, 0.0, abs(wave - 0.5)) * exp(-ring * 0.7) * smoothstep(0.62, 0.8, ring);
  float light = exp(-ring * 1.1);
  vec3 color = uAccent * (0.015 + 0.2 * light + 0.62 * line);
  vec2 at = 0.5 + p / 0.62 * 0.5;
  vec2 mark = all(greaterThan(at, vec2(0.0))) && all(lessThan(at, vec2(1.0))) ? texture2D(uMark, at).rg : vec2(0.0);
  color += uBrand * mark.g * 0.3;
  /* The Q is always Qcore green. */
  return mix(color, uBrand * 1.05, mark.r);
}`

export const wallpaperFragment = /* glsl */ `
${LED}
varying vec2 vUv;
${WALLPAPER}
void main() {
  gl_FragColor = vec4(wallpaper(vUv) * 1.25, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

/**
 * The invisible wall in which the giant Q stands. It only writes its depth, so the desk behind it can be seen through
 * the opening and nowhere else. The opening grows from its middle.
 */
export const gateVertex = /* glsl */ `
attribute float edge;
uniform float uOpen;
uniform vec2 uEye;
varying vec2 vAt;
void main() {
  vec3 at = position;
  if (edge > 0.5) at.xy = mix(uEye, at.xy, uOpen);
  vAt = at.xy;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(at, 1.0);
}`
export const gateFragment = /* glsl */ `void main() { gl_FragColor = vec4(0.0); }`
/** Light of the sign on the air around it, on the same wall, so it never lies over the opening. */
export const gateGlowFragment = /* glsl */ `
${LED}
uniform float uPower;
varying vec2 vAt;
void main() {
  float fade = pow(max(0.0, 1.0 - length(vAt) / 1.25), 2.4);
  gl_FragColor = vec4(ledLight(0.0) * 0.17 * uPower, fade);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`
