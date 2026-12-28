/** S05: water surface in a small texture. Red is the height now, green the height one step before (F12). */
export const rippleVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`

export const rippleFragment = /* glsl */ `
uniform sampler2D uPast;
uniform vec2 uCell, uShape;
/* xy = place, z = strength. */
uniform vec3 uDrop;
uniform float uKeep;
varying vec2 vUv;
float at(vec2 offset) { return texture2D(uPast, vUv + offset * uCell).r; }
void main() {
  vec2 past = texture2D(uPast, vUv).rg;
  float around = at(vec2(1, 0)) + at(vec2(-1, 0)) + at(vec2(0, 1)) + at(vec2(0, -1));
  float height = (around * 0.5 - past.g) * 0.982;
  float d = length((vUv - uDrop.xy) * uShape) / 0.03;
  /* A dent with a rim: no water is added, or the surface would slowly fill up. */
  height += uDrop.z * (1.0 - d * d) * exp(-d * d);
  gl_FragColor = vec4(clamp(height, -1.0, 1.0) * uKeep, past.r * uKeep, 0.0, 1.0);
}`

/** Bends a picture like the water above it. xy = shift of the picture, z = light on the slope. */
export const LIQUID = /* glsl */ `
uniform sampler2D uRipple;
uniform float uRippleOn;
uniform vec2 uRippleCell;
vec3 liquid(vec2 uv) {
  if (uRippleOn < 0.5) return vec3(0.0);
  float right = texture2D(uRipple, uv + vec2(uRippleCell.x, 0.0)).r, left = texture2D(uRipple, uv - vec2(uRippleCell.x, 0.0)).r;
  float up = texture2D(uRipple, uv + vec2(0.0, uRippleCell.y)).r, down = texture2D(uRipple, uv - vec2(0.0, uRippleCell.y)).r;
  vec2 slope = vec2(right - left, up - down);
  return vec3(clamp(slope * 0.06, -0.009, 0.009), clamp(dot(slope, vec2(-0.7, 0.7)), -0.12, 0.12));
}`
