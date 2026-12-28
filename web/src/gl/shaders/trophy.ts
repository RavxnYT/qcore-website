import { MARK_AT } from '../scenes/trophy/model'
import { f } from './billiards'
import { NOISE } from './common'

/**
 * The trophy of C8. Its lamps are calculated here, so it adds none to the canvas. Before the lamp comes on, only a thin
 * edge of light in the colour of the site shows its shape.
 */
export const trophyVertex = /* glsl */ `
attribute float tone;
varying vec3 vOwn, vNormal2, vWorld, vOwnNormal;
flat varying int vTone;
void main() {
  vTone = int(tone + 0.5);
  vOwn = position;
  vOwnNormal = normal;
  vNormal2 = normalize(mat3(modelMatrix) * normal);
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}`

export const trophyFragment = /* glsl */ `
${NOISE}
uniform float uTheme, uFade, uLamp, uEngraved, uMirror, uSize;
uniform vec3 uAccent, uBrand, uMiddle;
uniform sampler2D uMark;
varying vec3 vOwn, vNormal2, vWorld, vOwnNormal;
flat varying int vTone;
const vec3 WARM = vec3(1.0, 0.74, 0.42);

/* A long soft lamp in the direction d, along u. */
float box(vec3 r, vec3 d, vec3 u, vec2 size, float soft) {
  float c = dot(r, d);
  vec2 p = abs(vec2(dot(r, u), dot(r, cross(d, u))) / max(c, 0.001)) - size;
  vec2 lit = 1.0 - smoothstep(vec2(-soft), vec2(soft), p);
  return lit.x * lit.y * smoothstep(0.0, 0.25, c);
}
/* What the metal mirrors. */
vec3 hall(vec3 r, float soft) {
  vec3 up = vec3(0.0, 1.0, 0.0);
  vec3 night = vec3(0.01, 0.0085, 0.006) + WARM * uLamp * (
    3.4 * box(r, normalize(vec3(0.05, 0.86, 0.5)), vec3(1.0, 0.0, 0.0), vec2(0.42, 0.24), 0.14 + soft)
    /* A large soft window in front gives every face a gradient of its own. */
    + 0.85 * pow(max(dot(r, normalize(vec3(-0.42, 0.42, 0.8))), 0.0), 9.0)
    + 0.3 * pow(max(dot(r, normalize(vec3(0.62, -0.3, 0.72))), 0.0), 14.0)
    + 1.55 * box(r, normalize(vec3(-0.78, 0.16, 0.6)), up, vec2(1.3, 0.1), 0.16 + soft)
    + 1.5 * box(r, normalize(vec3(0.72, 0.1, 0.69)), up, vec2(1.1, 0.08), 0.05 + soft)
    + 0.16 * smoothstep(-0.2, 1.0, r.y) + 0.07 * smoothstep(0.1, -0.9, r.y));
  /* Two thin lamps behind it draw the edge. They are there from the beginning. */
  night += uAccent * (box(r, normalize(vec3(-0.93, 0.12, -0.34)), up, vec2(1.6, 0.13), 0.08) + box(r, normalize(vec3(0.95, 0.05, -0.3)), up, vec2(1.6, 0.11), 0.08)) * mix(1.7, 0.02, uLamp);
  vec3 day = mix(vec3(0.3, 0.33, 0.29), vec3(0.95, 1.0, 0.94), smoothstep(-0.5, 0.7, r.y)) * (0.55 + 0.35 * uLamp)
    + WARM * uLamp * (0.75 * box(r, normalize(vec3(-0.7, 0.3, 0.64)), up, vec2(1.2, 0.14), 0.2 + soft) + 1.3 * box(r, normalize(vec3(0.05, 0.86, 0.5)), vec3(1.0, 0.0, 0.0), vec2(0.42, 0.24), 0.15));
  /* Dark cards between the bright walls. Without them gold looks like yellow paint. */
  day *= 1.0 - 0.72 * box(r, normalize(vec3(0.55, 0.0, 0.83)), up, vec2(1.6, 0.2), 0.12) - 0.6 * box(r, normalize(vec3(-0.3, -0.1, 0.95)), up, vec2(1.6, 0.1), 0.12);
  return mix(night, day, uTheme);
}

void main() {
  vec3 n = normalize(vNormal2);
  vec3 v = normalize(cameraPosition - vWorld);
  float mark = 0.0, line = 0.0, wall = 0.0, lip = 0.0;
  /* The logo on the front face: a groove with two slopes. */
  if (vTone == 0 && vOwnNormal.z > 0.86 && uEngraved > 0.0) {
    vec2 at = (vOwn.xy - vec2(0.0, ${f(MARK_AT.y)})) / ${f(MARK_AT.height)};
    if (max(abs(at.x), abs(at.y)) < 0.62) {
      vec2 uv = 0.5 + at * 0.5;
      float from = 0.56 - uEngraved * 1.12;
      float done = smoothstep(from - 0.01, from + 0.01, at.y);
      vec2 e = vec2(0.0045, 0.0);
      mark = texture2D(uMark, uv).r * done;
      vec2 slope = vec2(texture2D(uMark, uv - e.xy).r - texture2D(uMark, uv + e.xy).r, texture2D(uMark, uv - e.yx).r - texture2D(uMark, uv + e.yx).r) * done;
      n = normalize(n - vec3(slope.x, slope.y, 0.0) * 0.4);
      /* The groove: its upper left wall lies in the shade, the lower right one catches the lamp. */
      wall = clamp(dot(slope, vec2(-0.6, 0.8)), 0.0, 1.0);
      lip = clamp(dot(slope, vec2(0.6, -0.8)), 0.0, 1.0);
      line = exp(-abs(at.y - from) * 46.0) * step(uEngraved, 0.999) * smoothstep(0.55, 0.4, abs(at.x));
    }
  }
  /* The lamps are near, so their mirror image slides over flat faces. */
  vec3 own = (vWorld - uMiddle) / uSize;
  vec3 r = normalize(reflect(-v, n) + own * vec3(1.5, 0.75, 0.4));
  float facing = clamp(dot(n, v), 0.0, 1.0);
  float edge = pow(1.0 - facing, 5.0);
  vec3 color;
  if (vTone == 2) {
    /* Polished black stone. */
    float vein = smoothstep(0.04, 0.0, abs(noise(vOwn.xy * vec2(7.0, 11.0) + noise(vOwn.zy * 9.0) * 2.0) - 0.5));
    vec3 base = mix(vec3(0.006, 0.007, 0.0065), vec3(0.03, 0.034, 0.031), uTheme) + vein * 0.007 * uLamp;
    color = base * (0.4 + uLamp * 2.0 * max(n.y * 0.7 + 0.3, 0.0)) + hall(r, 0.03) * (0.05 + 0.95 * edge) * 0.8;
  } else {
    vec3 gold = vTone == 3 ? vec3(1.0, 0.76, 0.42) : vec3(1.0, 0.66, 0.24);
    /* Fine brushing around the axis keeps it from looking like plastic. */
    float brush = (noise(vec2(vOwn.y * 420.0, vOwn.x * 5.0 + vOwn.z * 5.0)) - 0.5) * (vTone == 3 ? 0.1 : 0.035) * (1.0 - uMirror);
    r = normalize(r + vec3(0.0, brush, 0.0));
    vec3 f0 = gold + (1.0 - gold) * edge;
    color = hall(r, vTone == 1 ? 0.35 : 0.06) * f0;
    /* Second bounce: gold that sees gold. */
    color += gold * gold * (0.004 + 0.085 * uLamp) * mix(1.0, 2.2, uTheme) * (0.4 + 0.6 * smoothstep(-1.0, 1.0, n.y));
    if (vTone == 1) color *= mix(0.16, 1.0, smoothstep(0.45, 0.97, vOwn.y)) * vec3(1.0, 0.86, 0.66);
    /* Less light under the bowl and beside the knot. */
    color *= 0.45 + 0.55 * max(smoothstep(0.4, 0.52, vOwn.y), smoothstep(0.42, 0.18, vOwn.y));
    color = mix(color, color * 0.16 + uBrand * mix(1.05, 0.42, uTheme) * (0.75 + 0.25 * uLamp), mark * mix(0.9, 0.86, uTheme));
    color = mix(color, color * 0.12, wall * 0.9) + WARM * lip * (0.25 + 1.1 * uLamp);
    color += uBrand * line * 3.0;
  }
  float alpha = uFade;
  /* The picture in the floor gets weaker with the distance from it. */
  if (uMirror > 0.5) alpha *= smoothstep(0.34, 0.0, vOwn.y) * mix(0.42, 0.2, uTheme);
  gl_FragColor = vec4(color, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

/** The floor: a round pool of light, and the shadow of the foot. */
export const poolVertex = /* glsl */ `
varying vec2 vAt;
void main() {
  vAt = uv * 2.0 - 1.0;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`
export const poolFragment = /* glsl */ `
uniform float uTheme, uLamp, uFade;
varying vec2 vAt;
void main() {
  float far = length(vAt);
  float light = exp(-far * far * 7.5) * smoothstep(1.0, 0.6, far) * uLamp;
  float shadow = exp(-pow(far / 0.29, 4.0)) * mix(0.75, 0.5, uTheme);
  shadow = max(shadow, uTheme * 0.24 * exp(-far * far * 9.0));
  vec3 color = vec3(1.0, 0.62, 0.26) * light * mix(0.2, 0.0, uTheme);
  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  /* Adds light and takes some away in one step. */
  gl_FragColor = vec4(gl_FragColor.rgb * (1.0 - shadow), shadow) * uFade;
}`

/** S08: the cone of the lamp, drawn on a flat rectangle behind the trophy. x from -1 to 1, y from 0 at the lamp to 1. */
export const beamFragment = /* glsl */ `
${NOISE}
uniform float uTheme, uLamp, uTime;
varying vec2 vAt;
void main() {
  float down = 0.5 - vAt.y * 0.5;
  float wide = mix(0.07, 0.86, down);
  float across = abs(vAt.x) / wide;
  float body = smoothstep(1.0, 0.25, across) * (0.35 + 0.65 * smoothstep(1.0, 0.0, across));
  float smoke = 0.72 + 0.4 * noise(vec2(vAt.x * 2.4 + uTime * 0.05, down * 3.0 - uTime * 0.07));
  float fade = mix(1.0, 0.16, smoothstep(0.0, 0.95, down)) * smoothstep(1.0, 0.82, down);
  gl_FragColor = vec4(vec3(1.0, 0.68, 0.34) * body * smoke * fade * uLamp * mix(0.3, 0.0, uTheme), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

export const dustVertex = /* glsl */ `
attribute float seed;
uniform float uTime, uPoint;
varying float vLight;
void main() {
  vec3 at = position;
  at.y = mod(at.y - uTime * (0.012 + 0.02 * seed), 1.5);
  at.x += sin(uTime * (0.2 + 0.3 * seed) + seed * 40.0) * 0.03;
  /* Seen only inside the cone. */
  float wide = mix(0.62, 0.1, at.y / 1.5);
  vLight = smoothstep(wide, wide * 0.4, length(at.xz)) * (0.35 + 0.65 * fract(seed * 17.0)) * smoothstep(1.5, 1.2, at.y) * smoothstep(0.0, 0.15, at.y);
  vec4 view = modelViewMatrix * vec4(at, 1.0);
  gl_Position = projectionMatrix * view;
  gl_PointSize = uPoint * (0.6 + seed) ;
}`
export const dustFragment = /* glsl */ `
uniform float uLamp, uTheme;
varying float vLight;
void main() {
  float dot2 = smoothstep(0.5, 0.0, length(gl_PointCoord - 0.5));
  gl_FragColor = vec4(vec3(1.0, 0.78, 0.48) * dot2 * vLight * uLamp * mix(0.7, 0.0, uTheme), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`
