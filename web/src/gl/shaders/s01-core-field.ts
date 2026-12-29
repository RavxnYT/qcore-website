import { COLOR, NOISE } from './common'

/** S01: page background. Soft light in the chapter colours that drifts slowly and follows the pointer (F20). */
export const coreFieldVertex = /* glsl */ `
void main() { gl_Position = vec4(position.xy, 1.0, 1.0); }`

/**
 * The slow clouds of light are hundreds of pixels wide. Calculated on a fine grid they look the same as calculated
 * for every pixel, and cost almost nothing.
 */
export const fieldVertex = /* glsl */ `
uniform float uTime, uScroll;
uniform int uOctaves;
uniform vec2 uResolution;
uniform vec3 uTransition;
varying float vDrift;
${NOISE}
void main() {
  vec2 centred = position.xy * 0.5 * uResolution;
  if (uTransition.x > 1.5 && uTransition.x < 2.5) centred /= 1.0 + uTransition.y * uTransition.y * 2.5;
  vec2 floorPosition = centred + vec2(0.0, -uScroll * uResolution.y * 0.22);
  vDrift = fbm(floorPosition / 620.0 + vec2(uTime * 0.018, -uTime * 0.012), uOctaves);
  gl_Position = vec4(position.xy, 1.0, 1.0);
}`

export const coreFieldFragment = /* glsl */ `
uniform float uPixelRatio, uTheme, uMood, uGlow;
varying float vDrift;
uniform vec2 uResolution, uPointer;
uniform vec3 uAccent, uBackground, uTransition;
uniform vec4 uHole;
${NOISE}
${COLOR}

void main() {
  vec2 screen = gl_FragCoord.xy / uPixelRatio;
  if (all(greaterThan(screen, uHole.xy)) && all(lessThan(screen, uHole.zw))) discard;
  vec2 centred = screen - 0.5 * uResolution;

  /* Page changes: the portal pulls the floor toward you, the glitch shifts it in blocks. */
  float hidden = uTransition.y;
  if (uTransition.x > 1.5 && uTransition.x < 2.5) centred /= 1.0 + hidden * hidden * 2.5;
  if (uTransition.x > 2.5) {
    float row = floor(screen.y / 46.0);
    float step4 = floor(hidden * 5.0);
    centred.x += (hash(vec2(row, step4)) - 0.5) * 180.0 * step(0.55, hash(vec2(step4, row + 7.0))) * step(0.01, hidden);
  }

  vec2 pointer = uPointer * 0.5 * uResolution;
  float reach = max(300.0, min(uResolution.x, uResolution.y) * 0.62);
  float near = length(centred - pointer) / reach;
  float pointerLight = exp(-near * near * 2.2);
  float ambient = smoothstep(0.42, 0.78, vDrift);
  float light = (pointerLight * 0.55 + ambient * 0.42) * uGlow;

  vec3 tint = mix(uAccent, LAMP, uMood);

  /* Night adds light. It is limited so that muted text keeps a contrast of 4.5:1 (plan 4.1). */
  vec3 glow = tint * light * 0.055;
  glow *= min(1.0, 0.036 / max(luma(glow), 0.0001));
  vec3 night = uBackground + glow;

  /* Day tints the paper instead of adding light. */
  vec3 day = mix(uBackground, uBackground * mix(vec3(1.0), tint, 0.4) + 0.05 * tint, light * 0.42);

  gl_FragColor = vec4(mix(night, day, uTheme), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`
