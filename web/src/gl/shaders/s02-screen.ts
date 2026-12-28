import { LED } from './s07-led'

export const worldVertex = /* glsl */ `
varying vec2 vUv;
varying vec3 vWorld;
void main() {
  vUv = uv;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}`

/** Fits the lounge picture (shape of the window) onto the monitor (wide shape) without stretching it. */
export const COVER_FIT = /* glsl */ `
vec2 coverFit(vec2 uv, float screenShape, float pictureShape) {
  vec2 scale = screenShape > pictureShape ? vec2(1.0, pictureShape / screenShape) : vec2(screenShape / pictureShape, 1.0);
  return 0.5 + (uv - 0.5) * scale;
}`

/** S02: the monitor. Standby chevrons, switching on, visible pixels up close, then the picture fills the view. */
export const screenFragment = /* glsl */ `
${LED}
${COVER_FIT}
uniform sampler2D uPicture;
uniform vec2 uResolution;
uniform float uPixelRatio, uTheme, uOn, uFit, uShape;
varying vec2 vUv;

void main() {
  vec2 onView = gl_FragCoord.xy / (uResolution * uPixelRatio);
  vec2 onMonitor = coverFit(vUv, uShape, uResolution.x / uResolution.y);
  vec3 picture = texture2D(uPicture, mix(onMonitor, onView, uFit)).rgb;

  /* Real pixels appear while coming closer and melt together before the picture takes over. */
  vec2 cell = vUv * vec2(150.0 * uShape, 150.0);
  float cellSize = 1.0 / max(fwidth(cell.y), 0.0001);
  float pixels = smoothstep(3.5, 9.0, cellSize) * (1.0 - smoothstep(0.0, 0.75, uFit));
  float third = fract(cell.x) * 3.0;
  vec3 stripe = vec3(step(third, 0.8), step(1.0, third) * step(third, 1.8), step(2.0, third) * step(third, 2.8));
  float gap = step(0.1, fract(cell.y));
  picture *= mix(vec3(1.0), (0.25 + stripe * 2.1) * gap, pixels);
  picture *= mix(1.25, 1.0, uFit);

  /* Standby: a dark panel with three chevrons walking to the right. */
  vec2 p = (vUv - 0.5) * vec2(uShape, 1.0);
  float march = p.x + abs(p.y) * 0.62;
  float bars = step(abs(fract(march / 0.09) - 0.5), 0.16) * step(abs(p.y), 0.1) * step(abs(march), 0.135);
  float walk = 0.35 + 0.65 * smoothstep(0.3, 0.0, abs(fract(uTime * 0.6) - (march / 0.27 + 0.5)));
  /* By day the panel is bright, so the dark logo in front of it stays readable. */
  vec3 standby = mix(vec3(0.0035, 0.006, 0.004) + uAccent * bars * walk * 0.55, mix(vec3(0.74, 0.83, 0.75), uAccent * 0.8, bars * walk * 0.6), uTheme);

  /* Switching on opens from a bright line in the middle. */
  float open = uOn * 0.52;
  float distance = abs(vUv.y - 0.5);
  float inside = step(distance, open) * step(0.001, uOn);
  float edge = exp(-abs(distance - open) * 60.0) * step(0.001, uOn) * (1.0 - smoothstep(0.8, 1.0, uOn));
  vec3 color = mix(standby, picture, inside) + uAccent * edge * 1.6;

  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

/** The same picture directly over the view, used after the switch. */
export const insideFragment = /* glsl */ `
uniform sampler2D uPicture;
uniform vec2 uResolution;
uniform float uPixelRatio, uAlpha;
void main() {
  gl_FragColor = vec4(texture2D(uPicture, gl_FragCoord.xy / (uResolution * uPixelRatio)).rgb, uAlpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`
