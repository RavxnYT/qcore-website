/** Small functions used by several shaders. */
export const NOISE = /* glsl */ `
float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p, int octaves) {
  float sum = 0.0, size = 0.5;
  for (int i = 0; i < 4; i++) {
    if (i >= octaves) break;
    sum += size * noise(p);
    p = p * 2.03 + 17.1;
    size *= 0.5;
  }
  return sum;
}`

export const COLOR = /* glsl */ `
const vec3 LAMP = vec3(1.0, 0.445, 0.069); /* #ffb14a in linear light */
/* Never pow(x, 2.0): it is undefined when x is negative. Computers calculate it anyway, phones paint it black. */
float sq(float x) { return x * x; }
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
vec3 hueTurn(vec3 color, float turn) {
  const vec3 k = vec3(0.57735);
  float a = turn * 6.28318;
  return max(vec3(0.0), color * cos(a) + cross(k, color) * sin(a) + k * dot(k, color) * (1.0 - cos(a)));
}`

/** Outline of the logo hexagon: 1.0 on the edge, smaller inside. radius is the distance to the top corner. */
export const HEXAGON = /* glsl */ `
float logoHexagon(vec2 p, float radius) {
  vec2 q = abs(p) / radius;
  return max(q.x / 0.8134, q.y + q.x * (0.5 / 0.8134));
}`

/**
 * Keeps every colour up to full brightness exactly as designed, so the logo green and the page
 * background match the CSS. Only light brighter than the screen bleaches toward white, like a real LED.
 * The tiny dither hides stripes in dark gradients.
 */
export const BLEACH = /* glsl */ `
vec3 bleach(vec3 color) {
  float peak = max(color.r, max(color.g, color.b));
  if (peak > 1.0) color = mix(color / peak, vec3(1.0), (1.0 - 1.0 / peak) * 0.55);
  float grain = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))) - 0.5;
  vec3 screen = pow(max(color, vec3(0.0)), vec3(1.0 / 2.2)) + grain / 255.0;
  return pow(max(screen, vec3(0.0)), vec3(2.2));
}`
