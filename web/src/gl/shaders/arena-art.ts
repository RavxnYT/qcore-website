import { COLOR, NOISE } from './common'
import { FIELD, MAGIC, RIVER, SAND, STORM } from './arena-scenes'

/**
 * C6: one environment for each game (F30). Original, abstract pictures that only share a mood with the game: no logos,
 * characters or screenshots (plan 15.4). Each one is its own small program, so none of them takes long to prepare.
 */

/** Covers the part of the screen that belongs to this game right now, so nothing is calculated twice. */
export const arenaVertex = /* glsl */ `
uniform vec2 uView;
uniform vec4 uBox;
uniform float uShift, uLean;
varying vec2 vScreen;
void main() {
  /* uBox: left, top, right, bottom of the chapter on the screen in pixels. The slanted edge needs a little more. */
  float slant = (uBox.w - uBox.y) * 0.3 * uLean;
  float left = clamp(uShift * uView.x - slant, 0.0, uView.x), right = clamp((uShift + 1.0) * uView.x + slant, 0.0, uView.x);
  vScreen = vec2(mix(left, right, position.x + 0.5), mix(uBox.w, uBox.y, position.y + 0.5));
  gl_Position = vec4(vScreen.x / uView.x * 2.0 - 1.0, 1.0 - vScreen.y / uView.y * 2.0, 0.0, 1.0);
}`

export const arenaFragment = /* glsl */ `
uniform vec2 uView, uPointer;
uniform vec4 uBox;
uniform float uTime, uTheme, uShift, uLean, uFirst, uLast, uTall;
uniform vec3 uAccent;
uniform int uOctaves;
varying vec2 vScreen;
${NOISE}
${COLOR}
vec3 themed(vec3 night, vec3 day) { return mix(night, day, uTheme); }
/* Moves a layer less than the picture: far things pass by slowly (F02). depth 1 = on the horizon, 0 = right here. */
vec2 layer(vec2 p, float depth) {
  return p + vec2((uShift * uView.x / uView.y) * depth * 0.62 - uPointer.x * 0.022 * (1.0 - depth), uPointer.y * 0.008 * (1.0 - depth));
}
/* 1 inside a rectangle, with a soft edge of about a pixel. */
float rect(vec2 p, vec2 centre, vec2 half2) {
  vec2 d = abs(p - centre) - half2;
  return 1.0 - smoothstep(0.0, 0.0022, max(d.x, d.y));
}
float disc(vec2 p, vec2 centre, float radius) { return 1.0 - smoothstep(radius - 0.0022, radius, length(p - centre)); }
/* Small lights or dust that drift slowly. */
float motes(vec2 p, float size, float density) {
  vec2 id = floor(p / size);
  vec2 f = fract(p / size) - 0.5 + (vec2(hash(id), hash(id + 7.7)) - 0.5) * 0.7;
  float size1 = 0.03 + 0.07 * hash(id + 5.3);
  return step(1.0 - density, hash(id + 3.1)) * smoothstep(size1, 0.0, length(f)) * (0.55 + 0.45 * sin(uTime * (0.5 + hash(id + 9.0)) + hash(id) * 6.3));
}

#if ART == 0
${SAND}
#elif ART == 1
${RIVER}
#elif ART == 2
${MAGIC}
#elif ART == 3
${STORM}
#else
${FIELD}
#endif

void main() {
  float height = uBox.w - uBox.y;
  /* Place inside this picture: height 1, middle at 0, x in the same unit. */
  vec2 p = vec2((vScreen.x - (uShift + 0.5) * uView.x) / height, 0.5 - (vScreen.y - uBox.y) / height);

  /* The border between two games leans like the light bars beside the sign. */
  float lean = (0.5 - (vScreen.y - uBox.y) / height) * height * 0.58 * uLean;
  float left = uFirst > 0.5 ? 1e5 : vScreen.x - uShift * uView.x - lean;
  float right = uLast > 0.5 ? 1e5 : (uShift + 1.0) * uView.x + lean - vScreen.x;
  if (min(left, right) < 0.0) discard;

  vec3 color = arena(p, uView.x / height);
  /* A line of light runs along that border while it crosses the screen. */
  float edge = min(left, right);
  color += themed(uAccent, uAccent * 0.6) * uLean * (exp(-edge / 2.5) + 0.35 * step(edge, 46.0) * step(fract(edge / 15.0), 0.3) * exp(-edge / 22.0));

  /* The first picture rises out of the page and the last one sinks back into it. */
  float above = clamp(uBox.y / height * 5.0, 0.0, 1.0), below = clamp((uView.y - uBox.w) / height * 5.0, 0.0, 1.0);
  float fade = smoothstep(0.0, 0.2 * above + 0.0001, (vScreen.y - uBox.y) / height) * smoothstep(0.0, 0.2 * below + 0.0001, (uBox.w - vScreen.y) / height);
  gl_FragColor = vec4(color, fade);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`
