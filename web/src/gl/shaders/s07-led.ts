import { COLOR } from './common'

/** S07: LED light with the four RGB modes. along runs 0 to 1 along the strip. */
export const LED = /* glsl */ `
uniform float uTime, uMode;
uniform vec2 uPointer;
uniform vec3 uAccent;
${COLOR}
vec3 ledLight(float along) {
  if (uMode < 0.5) return uAccent;
  if (uMode < 1.5) return uAccent * (0.62 + 0.38 * sin(uTime * 1.5708));
  if (uMode < 2.5) return hueTurn(uAccent, along - uTime * 0.125);
  return hueTurn(uAccent, uPointer.x * 0.5);
}`

export const ledVertex = /* glsl */ `
attribute float along;
varying float vAlong;
void main() {
  vAlong = along;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`

export const ledFragment = /* glsl */ `
${LED}
uniform float uPower, uTheme;
varying float vAlong;
void main() {
  /* Brighter than the screen at night, so it blooms. By day it is a plain bright line. */
  gl_FragColor = vec4(ledLight(vAlong) * uPower * mix(2.1, 1.0, uTheme), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`
