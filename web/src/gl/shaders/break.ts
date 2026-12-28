import { BALL, LAMP, TABLE } from '../scenes/lounge/plan'
import { f, LAMPS } from './billiards'
import { COLOR, NOISE } from './common'

/**
 * The billiard table of C7. Everything is calculated in the space of the table (metres, y up), because the scene moves
 * the table and not the camera. uEye is the camera in that space. The light is calculated here, so the table adds no
 * lamps to the canvas, which would force every other scene to prepare new programs.
 */
export const tableVertex = /* glsl */ `
attribute float tone;
varying vec3 vAt, vNormal2;
flat varying int vTone;
#ifdef CUE
uniform mat4 uCue;
#endif
void main() {
  vTone = int(tone + 0.5);
  vec4 at = vec4(position, 1.0);
  vNormal2 = normal;
  #ifdef CUE
  at = uCue * at;
  vNormal2 = mat3(uCue) * normal;
  #endif
  vAt = at.xyz;
  gl_Position = projectionMatrix * modelViewMatrix * at;
}`

/**
 * On upright screens the table is higher than its chapter. While it comes in from below, the part above the chapter
 * would cover the end of the chapter before. uTop is the upper edge in pixels of the picture, from its lower end.
 */
export const EDGE = /* glsl */ `
uniform float uTop;
void cutEdge() { if (gl_FragCoord.y > uTop) discard; }`
const HEAD = /* glsl */ `
${EDGE}
${NOISE}
${COLOR}
${LAMPS}
uniform float uTheme, uShow;
uniform vec3 uEye;
/* The lamps of this table are a little whiter than in the hall, or the colours of the balls would be lost. */
const vec3 WARM = vec3(1.0, 0.66, 0.33);`
const TAIL = /* glsl */ `
  #include <tonemapping_fragment>
  #include <colorspace_fragment>`

export const tableFragment = /* glsl */ `
${HEAD}
varying vec3 vAt, vNormal2;
flat varying int vTone;
/* Wood, cloth, hole, metal, inlay, maple, tip of the cue. By night and by day. */
const vec3 NIGHT[7] = vec3[7](vec3(0.06, 0.026, 0.012), vec3(0.012, 0.13, 0.05), vec3(0.0), vec3(0.16, 0.14, 0.11), vec3(0.75, 0.68, 0.52), vec3(0.5, 0.3, 0.13), vec3(0.05, 0.14, 0.32));
const vec3 DAY[7] = vec3[7](vec3(0.23, 0.105, 0.046), vec3(0.018, 0.2, 0.064), vec3(0.003), vec3(0.3, 0.28, 0.25), vec3(0.86, 0.8, 0.68), vec3(0.62, 0.4, 0.2), vec3(0.06, 0.18, 0.4));
void main() {
  cutEdge();
  vec3 n = normalize(vNormal2);
  vec3 view = normalize(vAt - uEye);
  vec3 base = mix(NIGHT[vTone], DAY[vTone], uTheme);
  float gloss = 0.0;
  if (vTone == 0) {
    /* The grain follows each side of the frame. The corners meet at 45 degrees. */
    #ifdef CUE
    vec2 g = vec2(vAt.x * 3.0, vAt.z * 90.0);
    #else
    vec2 room = vec2(${f(TABLE.length / 2)}, ${f(TABLE.width / 2)}) - abs(vAt.xz);
    vec2 g = room.x > room.y ? vAt.xz * vec2(1.6, 34.0) : vAt.zx * vec2(1.6, 34.0) + 9.0;
    #endif
    float grain = noise(g) * 0.55 + noise(g * vec2(2.1, 3.7) + 5.0) * 0.45;
    base *= 0.55 + 0.9 * grain;
    gloss = 0.55;
  } else if (vTone == 1) {
    base *= 0.93 + 0.1 * noise(vAt.xz * 700.0);
  } else if (vTone == 3) gloss = 1.2;
  else if (vTone == 5) {
    base *= 0.86 + 0.24 * noise(vec2(vAt.x * 5.0, vAt.z * 160.0));
    gloss = 0.5;
  }
  float up = 0.5 + 0.5 * n.y;
  vec3 light = WARM * (pool(vAt.xz, 0.6) * 1.2 + 0.1) * up * up * mix(1.0, 0.62, uTheme);
  /* Light that comes back from the cloth. */
  light += vec3(0.02, 0.1, 0.035) * (1.0 - up) * mix(1.0, 2.0, uTheme);
  light += vec3(0.62, 0.68, 0.64) * uTheme * (0.35 + 0.75 * up);
  vec3 color = base * light;
  /* Lacquer mirrors the row of lamps as one soft band. */
  vec3 ray = reflect(view, n);
  if (gloss > 0.0 && ray.y > 0.05) {
    vec2 hit = vAt.xz + ray.xz * ((LAMP_Y - vAt.y) / ray.y);
    float band = exp(-pow(max(abs(hit.x) - 0.95, 0.0) / 0.35, 2.0) - pow(hit.y / 0.34, 2.0));
    float fresnel = 0.05 + 0.95 * pow(1.0 - clamp(-dot(view, n), 0.0, 1.0), 5.0);
    color += (LAMP * band * 1.5 + vec3(0.5, 0.6, 0.55) * uTheme * 0.5) * fresnel * gloss;
  }
  gl_FragColor = vec4(color, uShow);
  ${TAIL}
}`

/** The cloth, with the narrow shadow of the cushions and the usual marks. */
export const clothVertex = /* glsl */ `
varying vec2 vAt;
void main() {
  vAt = position.xz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`
export const clothFragment = /* glsl */ `
${HEAD}
varying vec2 vAt;
void main() {
  cutEdge();
  float weave = 0.93 + 0.07 * noise(vAt * 900.0) + 0.07 * (noise(vAt * 11.0) - 0.5);
  float light = pool(vAt * vec2(1.0, 1.12), 0.5) + 0.035;
  vec2 toRail = vec2(${f(TABLE.playLength / 2 - 0.045)}, ${f(TABLE.playWidth / 2 - 0.045)}) - abs(vAt);
  float shadow = 1.0 - 0.55 * exp(-max(min(toRail.x, toRail.y), 0.0) / 0.02);
  /* Head string and foot spot, as thin as chalk. */
  float line = fwidth(vAt.x);
  float marks = 0.1 * smoothstep(0.0011 + line, 0.0011, abs(vAt.x + ${f(TABLE.playLength / 4)}));
  marks = max(marks, 0.3 * smoothstep(0.0075 + line, 0.0075, distance(vAt, vec2(0.5, 0.0))));
  vec3 cloth = mix(vec3(0.012, 0.17, 0.066) * weave, vec3(0.5), marks);
  vec3 color = cloth * (WARM * light * mix(0.92, 0.7, uTheme) + vec3(0.5, 0.62, 0.55) * mix(0.028, 1.05, uTheme)) * shadow;
  gl_FragColor = vec4(color, uShow);
  ${TAIL}
}`

/** Shadow under a ball: a dark spot where it touches the cloth, and a soft one away from the nearest lamp. */
export const spotVertex = /* glsl */ `
varying vec2 vOff, vAway;
void main() {
  vec2 ball = instanceMatrix[3].xz;
  vOff = position.xz * 0.17;
  float lampX = clamp(floor(ball.x / ${f(LAMP.spacing)} + 0.5), -1.0, 1.0) * ${f(LAMP.spacing)};
  vAway = (ball - vec2(lampX, 0.0)) * 0.034;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(ball.x + vOff.x, ${f(TABLE.height + 0.0016)}, ball.y + vOff.y, 1.0);
}`
export const spotFragment = /* glsl */ `
${EDGE}
uniform float uShow, uBalls;
varying vec2 vOff, vAway;
void main() {
  cutEdge();
  float dark = 1.0 - 0.85 * exp(-dot(vOff, vOff) / 0.00042);
  dark *= 1.0 - 0.5 * exp(-dot(vOff - vAway, vOff - vAway) / 0.0013);
  gl_FragColor = vec4(vec3(0.0), (1.0 - dark) * uShow * uBalls);
}`

/** Balls: numbers from one picture with 16 fields, polished like the ones in the lounge. */
export const breakBallVertex = /* glsl */ `
attribute float number;
varying vec2 vField;
varying vec3 vAt, vNormal2;
void main() {
  vec4 at = instanceMatrix * vec4(position, 1.0);
  vAt = at.xyz;
  vNormal2 = normalize(mat3(instanceMatrix) * normal);
  vField = (vec2(mod(number, 4.0), 3.0 - floor(number / 4.0)) + clamp(uv, 0.004, 0.996)) / 4.0;
  gl_Position = projectionMatrix * modelViewMatrix * at;
}`
export const breakBallFragment = /* glsl */ `
${HEAD}
uniform sampler2D uFields;
uniform float uBalls;
varying vec2 vField;
varying vec3 vAt, vNormal2;
void main() {
  cutEdge();
  vec3 n = normalize(vNormal2);
  vec3 view = normalize(vAt - uEye);
  vec3 paint = texture2D(uFields, vField).rgb;
  float above = smoothstep(-0.4, 1.0, n.y);
  vec3 light = WARM * (pool(vAt.xz, 0.66) * 0.95 + 0.1) * above + vec3(0.02, 0.16, 0.055) * smoothstep(0.3, -0.9, n.y) * 0.8;
  light += vec3(0.55, 0.62, 0.58) * uTheme * (0.35 + 0.65 * above);
  vec3 color = paint * light * mix(0.6, 1.0, uShow);
  vec3 ray = reflect(view, n);
  float fresnel = 0.045 + 0.95 * pow(1.0 - clamp(-dot(view, n), 0.0, 1.0), 5.0);
  if (ray.y > 0.02) {
    vec2 hit = vAt.xz + ray.xz * ((LAMP_Y - vAt.y) / ray.y);
    color += LAMP * smoothstep(0.2, 0.14, nearestLamp(hit)) * (0.32 + fresnel * 2.0) * 2.4 * uShow;
    /* The 8 at the end of the bracket has no lamps above it, only a soft light from the upper left. */
    color += vec3(0.8, 1.0, 0.85) * smoothstep(0.93, 1.0, dot(ray, vec3(-0.72, 0.5, -0.48))) * 0.4 * (1.0 - uShow);
  } else color += vec3(0.02, 0.2, 0.06) * LAMP * fresnel;
  gl_FragColor = vec4(color, uBalls);
  ${TAIL}
}`

/** Soft shadow of the whole table on the page behind it. */
export const groundVertex = /* glsl */ `
varying vec2 vAt;
void main() {
  vAt = position.xz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`
export const groundFragment = /* glsl */ `
${EDGE}
uniform float uTheme, uShow;
varying vec2 vAt;
void main() {
  cutEdge();
  vec2 q = max(abs(vAt) - vec2(${f(TABLE.length / 2 - 0.12)}, ${f(TABLE.width / 2 - 0.12)}), 0.0);
  float dark = smoothstep(0.62, 0.0, length(q));
  gl_FragColor = vec4(vec3(0.0), dark * dark * mix(0.75, 0.3, uTheme) * uShow);
}`
export const BALL_HEIGHT = TABLE.height + BALL
