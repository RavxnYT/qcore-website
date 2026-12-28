import { COLOR, HEXAGON, NOISE } from './common'

/**
 * S11 chevron wipe, S03 portal and S04 glitch, drawn over the scene during a page change.
 * The page itself is cut with the same shapes in transitions/shapes.ts, so both edges line up.
 */
export const overlayFragment = /* glsl */ `
uniform float uTime, uPixelRatio, uTheme;
uniform vec2 uResolution;
uniform vec3 uAccent, uTransition;
${NOISE}
${COLOR}
${HEXAGON}

void main() {
  float style = uTransition.x, hidden = uTransition.y, direction = uTransition.z;
  if (style < 0.5 || hidden <= 0.0 || hidden >= 1.0) discard;
  vec2 screen = gl_FragCoord.xy / uPixelRatio;
  float strength = 0.0;
  vec3 color = uAccent;

  if (style < 1.5) {
    /* Same edge as wipeEdge() in shapes.ts. */
    float depth = uResolution.y * 0.3;
    float travel = direction > 0.0 ? hidden : 1.0 - hidden;
    float edge = mix(-depth, uResolution.x, travel) + depth * (1.0 - abs(screen.y / uResolution.y * 2.0 - 1.0));
    float behind = (edge - screen.x) * direction;
    float bar = behind / 46.0;
    strength = step(0.0, behind) * step(fract(bar), 0.3) * exp(-bar * 0.42) * step(bar, 7.0);
  } else if (style < 2.5) {
    vec2 p = screen - 0.5 * uResolution;
    float radius = length(uResolution) * 0.72 * (1.0 - hidden);
    float ring = (logoHexagon(p, max(radius, 1.0)) - 1.0) * radius;
    strength = ring > 0.0 ? exp(-ring / 16.0) + 0.3 * step(fract(ring / 58.0), 0.07) * exp(-ring / 300.0) : exp(ring / 3.0);
  } else {
    float step4 = floor(hidden * 5.0);
    float row = floor(screen.y / 23.0);
    float block = step(0.86, hash(vec2(row, step4 * 3.1))) * step(hash(vec2(row + 3.0, step4)), 0.75);
    float x = hash(vec2(step4, row * 1.7));
    float width = 0.12 + 0.35 * hash(vec2(row, 9.0 + step4));
    float u = screen.x / uResolution.x;
    strength = block * step(x, u) * step(u, x + width) * 0.85;
    color = hash(vec2(row * 2.3, step4)) > 0.6 ? vec3(1.0, 0.1, 0.08) : uAccent;
  }
  if (strength < 0.004) discard;
  gl_FragColor = vec4(color * mix(1.25, 0.9, uTheme), min(strength, 1.0));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`
