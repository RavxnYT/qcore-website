import { BILLIARDS, LAMP, PASSAGE, TABLE, TABLES } from '../scenes/lounge/plan'
import { COLOR, NOISE } from './common'

export const f = (value: number) => value.toFixed(3)
const [x0, , z0] = BILLIARDS.min
const [x1, top, z1] = BILLIARDS.max

/** Light of the three shades over a table. at is the position on the floor plan relative to the table middle. */
export const LAMPS = /* glsl */ `
const float LAMP_Y = ${f(LAMP.bottom)};
float nearestLamp(vec2 at) {
  return length(vec2(at.x - clamp(floor(at.x / ${f(LAMP.spacing)} + 0.5), -1.0, 1.0) * ${f(LAMP.spacing)}, at.y));
}
float pool(vec2 at, float size) {
  float sum = 0.0;
  for (int i = -1; i <= 1; i++) {
    vec2 d = at - vec2(float(i) * ${f(LAMP.spacing)}, 0.0);
    sum += exp(-dot(d, d) / (size * size));
  }
  return sum;
}`

/** Billiards hall: warm walls, wooden floor with light falling around the tables (S08). */
export const billiardsFragment = /* glsl */ `
${NOISE}
${COLOR}
${LAMPS}
uniform vec3 uBackground;
uniform float uTheme;
varying vec3 vWorld, vNormal2;

vec2 table(int i) {
  ${TABLES.map(({ x, z }, i) => `if (i == ${i}) return vec2(${f(x)}, ${f(z)});`).join('\n  ')}
  return vec2(0.0);
}
float boxDistance(vec2 p, vec2 halfSize) {
  vec2 q = abs(p) - halfSize;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
}
vec3 wallColor(vec3 at, float along) {
  /* Wooden slats below, plaster above, a wall light every 2.6 m. */
  float slat = abs(fract(along / 0.14) - 0.5) * 0.14;
  float wood = step(at.y, 1.15);
  vec3 plaster = mix(vec3(0.012, 0.0095, 0.0065), uBackground * 0.82, uTheme);
  vec3 planks = mix(vec3(0.016, 0.0085, 0.0042), vec3(0.34, 0.22, 0.13), uTheme) * (0.65 + 0.5 * hash(vec2(floor(along / 0.14), 3.0))) * mix(smoothstep(0.002, 0.009, slat), 0.9, smoothstep(3.0, 10.0, distance(at, cameraPosition)));
  vec3 color = mix(plaster, planks, wood);
  float across = (fract(along / 2.6) - 0.5) * 2.6;
  float up = at.y - 1.95;
  float wash = exp(-abs(across) / 0.42) * exp(-abs(up) / 0.62);
  float fixture = step(abs(across), 0.05) * step(abs(up), 0.14);
  color += LAMP * wash * mix(0.2, 0.1, uTheme) * mix(1.0, 0.7, wood);
  color = mix(color, LAMP * mix(1.5, 0.9, uTheme), fixture);
  color *= 1.0 - 0.6 * step(abs(at.y - 1.15), 0.018);
  return color;
}

void main() {
  vec3 view = normalize(vWorld - cameraPosition);
  vec3 color;
  if (abs(vNormal2.x) > 0.5) {
    if (vNormal2.x > 0.5 && vWorld.z > ${f(PASSAGE.from)} && vWorld.z < ${f(PASSAGE.to)} && vWorld.y < ${f(PASSAGE.height)}) discard;
    color = wallColor(vWorld, vWorld.z - 0.55);
  } else if (abs(vNormal2.z) > 0.5) {
    color = wallColor(vWorld, vWorld.x);
  } else if (vNormal2.y < -0.5) {
    color = mix(vec3(0.006, 0.0052, 0.004), uBackground * 0.92, uTheme);
    for (int i = 0; i < ${TABLES.length}; i++) color += LAMP * exp(-length(vWorld.xz - table(i)) / 1.1) * 0.02 * (1.0 - uTheme);
  } else {
    /* Floor boards along the room. */
    float board = floor(vWorld.z / 0.16);
    float grain = noise(vec2(vWorld.x * 1.3 + board * 7.0, vWorld.z * 60.0));
    vec3 wood = mix(vec3(0.022, 0.0125, 0.0068), vec3(0.42, 0.29, 0.18), uTheme) * (0.6 + 0.35 * hash(vec2(board, 1.0)) + 0.3 * grain);
    float joint = smoothstep(0.0, 0.006, abs(fract(vWorld.z / 0.16) - 0.5) * 0.16);
    /* Joints fade out where they would be thinner than a pixel. */
    joint = mix(min(joint, 1.0), 0.94, smoothstep(2.5, 9.0, distance(vWorld, cameraPosition)));
    float light = mix(0.35, 0.95, uTheme);
    vec3 mirror = vec3(0.0);
    vec3 ray = reflect(view, normalize(vec3((grain - 0.5) * 0.02, 1.0, (hash(vec2(board, 5.0)) - 0.5) * 0.02)));
    vec2 hit = vWorld.xz + ray.xz * (LAMP_Y / max(ray.y, 0.03));
    for (int i = 0; i < ${TABLES.length}; i++) {
      vec2 at = vWorld.xz - table(i);
      float d = boxDistance(at, vec2(${f(TABLE.length / 2)}, ${f(TABLE.width / 2)}));
      /* The table keeps the light off the floor right beside it: long soft shadows. */
      light *= 1.0 - 0.85 * exp(-max(d, 0.0) / 0.16);
      light += exp(-abs(d - 0.75) / 0.6) * mix(1.1, 0.15, uTheme);
      float blur = 0.05 + length(hit - vWorld.xz) * 0.05;
      mirror += LAMP * smoothstep(0.17 + blur, 0.17 - blur, nearestLamp(hit - table(i))) / (1.0 + blur * 9.0);
    }
    color = wood * light * joint * mix(vec3(1.0, 0.78, 0.5), vec3(1.0), uTheme);
    color += mirror * mix(0.05, 0.5, pow(max(1.0 - abs(view.y), 0.0), 4.0)) * mix(1.0, 0.5, uTheme);
  }
  float far = smoothstep(9.0, 20.0, distance(vWorld, cameraPosition));
  color = mix(color, mix(vec3(0.011, 0.008, 0.005), uBackground, uTheme), far * 0.4);
  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

/** Cloth. Lit from above in three pools, with a soft shadow under every ball. */
export const feltVertex = /* glsl */ `
varying vec2 vAt;
varying vec3 vWorld;
void main() {
  vAt = position.xz;
  #ifdef USE_INSTANCING
  vec4 world = modelMatrix * instanceMatrix * vec4(position, 1.0);
  #else
  vec4 world = modelMatrix * vec4(position, 1.0);
  #endif
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}`
export const feltFragment = /* glsl */ `
${NOISE}
${COLOR}
${LAMPS}
uniform float uTheme;
uniform vec3 uBackground;
uniform vec3 uBalls[16]; /* x, z, 1 = there is a ball */
varying vec2 vAt;
varying vec3 vWorld;
void main() {
  float weave = 0.93 + 0.07 * noise(vAt * 900.0) + 0.05 * (noise(vAt * 14.0) - 0.5);
  float light = pool(vAt, 0.52) * 0.95 + 0.1;
  float shadow = 1.0;
  for (int i = 0; i < 16; i++) {
    if (uBalls[i].z < 0.5) continue;
    vec2 d = vAt - uBalls[i].xy;
    /* The shadow falls away from the nearest lamp. */
    float lampX = clamp(floor(uBalls[i].x / ${f(LAMP.spacing)} + 0.5), -1.0, 1.0) * ${f(LAMP.spacing)};
    vec2 away = (uBalls[i].xy - vec2(lampX, 0.0)) * 0.03;
    shadow *= 1.0 - 0.8 * exp(-dot(d, d) / 0.00045);
    shadow *= 1.0 - 0.45 * exp(-dot(d - away, d - away) / 0.0014);
  }
  /* Rails throw a narrow shadow on the cloth. */
  vec2 toRail = vec2(${f(TABLE.playLength / 2 - 0.045)}, ${f(TABLE.playWidth / 2 - 0.045)}) - abs(vAt);
  shadow *= 1.0 - 0.45 * exp(-max(min(toRail.x, toRail.y), 0.0) / 0.018);
  vec3 cloth = vec3(0.018, 0.2, 0.062) * weave;
  vec3 color = cloth * (LAMP * light * 1.5 * mix(1.0, 0.7, uTheme) + vec3(0.5, 0.62, 0.55) * mix(0.03, 1.15, uTheme)) * shadow;
  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

/** Balls. Colours come from one picture with 16 fields; the lamps are mirrored by calculation. */
export const ballVertex = /* glsl */ `
attribute vec3 ball; /* x, z of the table middle, number */
varying vec2 vField;
varying vec3 vWorld, vNormal2, vTable;
void main() {
  vec4 world = modelMatrix * instanceMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  vNormal2 = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
  vTable = ball;
  vField = (vec2(mod(ball.z, 4.0), 3.0 - floor(ball.z / 4.0)) + clamp(uv, 0.004, 0.996)) / 4.0;
  gl_Position = projectionMatrix * viewMatrix * world;
}`
export const ballFragment = /* glsl */ `
${COLOR}
${LAMPS}
uniform sampler2D uFields;
uniform float uTheme;
uniform vec3 uBackground;
varying vec2 vField;
varying vec3 vWorld, vNormal2, vTable;
void main() {
  vec3 n = normalize(vNormal2);
  vec3 view = normalize(vWorld - cameraPosition);
  vec3 paint = texture2D(uFields, vField).rgb;
  vec2 at = vWorld.xz - vTable.xy;
  float above = smoothstep(-0.35, 1.0, n.y);
  vec3 light = LAMP * (pool(at, 0.6) * 1.15 + 0.1) * above + vec3(0.02, 0.16, 0.055) * smoothstep(0.3, -0.9, n.y) * 0.8;
  light += vec3(0.55, 0.62, 0.58) * uTheme * (0.35 + 0.65 * above);
  vec3 color = paint * light;
  /* Polished surface. */
  vec3 ray = reflect(view, n);
  float fresnel = 0.045 + 0.95 * pow(1.0 - clamp(-dot(view, n), 0.0, 1.0), 5.0);
  if (ray.y > 0.02) {
    vec2 hit = at + ray.xz * ((LAMP_Y - vWorld.y) / ray.y);
    float d = nearestLamp(hit);
    color += LAMP * smoothstep(0.19, 0.15, d) * (0.35 + fresnel * 2.0) * 2.4;
    color += mix(vec3(0.02, 0.014, 0.009), uBackground * 0.7, uTheme) * fresnel;
  } else color += vec3(0.02, 0.2, 0.06) * LAMP * fresnel;
  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

/** S08: light cone under a lamp shade. Only a thin additive shell, no real volume. */
export const coneVertex = /* glsl */ `
varying float vDown;
varying vec3 vNormal2, vView;
void main() {
  vDown = 1.0 - uv.y;
  vec4 world = modelMatrix * instanceMatrix * vec4(position, 1.0);
  vNormal2 = normalize(mat3(instanceMatrix) * normal);
  vView = normalize(cameraPosition - world.xyz);
  gl_Position = projectionMatrix * viewMatrix * world;
}`
export const coneFragment = /* glsl */ `
${COLOR}
uniform float uTheme;
varying float vDown;
varying vec3 vNormal2, vView;
void main() {
  float soft = pow(clamp(abs(dot(normalize(vNormal2), normalize(vView))), 0.0001, 1.0), 2.2);
  float fade = pow(clamp(1.0 - vDown, 0.0, 1.0), 1.6) * soft;
  gl_FragColor = vec4(LAMP * mix(0.26, 0.12, uTheme), fade);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

/** Inside of a lamp shade. */
export const glowVertex = /* glsl */ `
void main() { gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`
export const glowFragment = /* glsl */ `
${COLOR}
uniform float uTheme;
void main() {
  gl_FragColor = vec4(mix(LAMP * 2.3, vec3(1.1, 0.9, 0.62), uTheme * 0.6), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

export const ROOM = {
  size: [x1 - x0, top, z1 - z0] as const,
  middle: [(x0 + x1) / 2, top / 2, (z0 + z1) / 2] as const,
}
