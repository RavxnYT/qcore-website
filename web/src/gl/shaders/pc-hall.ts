import { PASSAGE, PC_HALL, ROWS, SEAT, SEATS_PER_SIDE, SIGN } from '../scenes/lounge/plan'
import { HEXAGON, NOISE } from './common'
import { LED } from './s07-led'

const f = (value: number) => value.toFixed(3)
const [x0, , z0] = PC_HALL.min
const [x1, top, z1] = PC_HALL.max
const rowWidth = SEATS_PER_SIDE * SEAT.spacing
const rowFrom = SEAT.first - SEAT.spacing / 2

/** Position for walls, floor and ceiling: one box seen from inside, whose sides know which way they face. */
export const roomVertex = /* glsl */ `
varying vec3 vWorld, vNormal2;
void main() {
  vNormal2 = -normal;
  vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
}`

/** S10: view through a window onto the sea, by day and by night (F40). */
export const WINDOW = /* glsl */ `
vec3 seaView(vec3 direction, float theme) {
  float height = direction.y / max(length(direction.xz), 0.001);
  float sky = smoothstep(-0.004, 0.004, height);
  vec3 day = mix(vec3(0.2, 0.5, 0.56) * (0.8 + 0.4 * smoothstep(-0.35, 0.0, height)), mix(vec3(0.86, 0.95, 0.98), vec3(0.42, 0.68, 0.88), smoothstep(0.0, 0.7, height)), sky);
  float glitter = step(0.93, noise(vec2(atan(direction.z, direction.x) * 260.0, height * 420.0)));
  vec3 night = mix(vec3(0.0022, 0.006, 0.0085) + glitter * vec3(0.006, 0.013, 0.013) * smoothstep(-0.14, -0.01, height), vec3(0.0026, 0.0062, 0.0082) + vec3(0.004, 0.012, 0.012) * exp(-max(height, 0.0) * 6.0), sky);
  return mix(night, day, theme);
}`

/** PC hall. Hexagon LED frames on the ceiling, their reflection in the floor, windows on the left. */
export const pcHallFragment = /* glsl */ `
${LED}
${NOISE}
${HEXAGON}
${WINDOW}
uniform vec3 uBackground;
uniform float uTheme, uWake;
varying vec3 vWorld, vNormal2;
const float TOP = ${f(top)};

/* Hexagon frames of light. x, y in metres. */
vec3 frames(vec2 p, float blur, float share) {
  const float SIZE = 1.75;
  const vec2 s = vec2(1.0, 1.7320508);
  vec2 g = p / SIZE;
  vec4 cell = floor(vec4(g, g - vec2(0.5, 1.0)) / s.xyxy) + 0.5;
  vec4 local = vec4(g - cell.xy * s, g - (cell.zw + 0.5) * s);
  bool first = dot(local.xy, local.xy) < dot(local.zw, local.zw);
  vec2 q = abs(first ? local.xy : local.zw);
  float id = hash(first ? cell.xy : cell.zw + 40.5);
  float edge = (0.5 - max(dot(q, s * 0.5), q.x)) * SIZE;
  float d = abs(edge - 0.17);
  float lit = step(1.0 - share, id) * (0.35 + 0.65 * smoothstep(id * 0.6, id * 0.6 + 0.3, uWake));
  /* Far away the line is thinner than a pixel. It is then drawn one pixel wide and darker, so it never breaks up. */
  float px = min(max(length(dFdx(p)), length(dFdy(p))), 0.4);
  float line = smoothstep(0.024 + blur + px, 0.017 - blur * 0.4, d) / (1.0 + blur * 14.0 + px * 22.0);
  return ledLight(id * 0.5 + p.y * 0.02) * lit * (line * mix(2.2, 1.0, uTheme) + exp(-d / 0.15) * mix(0.13, 0.1, uTheme));
}
float inside(float v, float from, float to, float soft) { return smoothstep(from - soft, from + soft, v) * smoothstep(to + soft, to - soft, v); }

/* Three tall windows in the left wall. */
float windowAt(float z, float y) {
  float w = 0.0;
  for (int i = 0; i < 3; i++) {
    float middle = -11.6 - float(i) * 3.6;
    float pane = inside(z, middle - 1.15, middle + 1.15, 0.006) * inside(y, 0.95, 2.7, 0.006);
    float bar = step(0.022, abs(z - middle)) * step(0.018, abs(y - 2.1));
    w = max(w, pane * bar);
  }
  return w;
}

void main() {
  vec3 view = normalize(vWorld - cameraPosition);
  vec3 wall = mix(uBackground * 0.85 + 0.002, uBackground * 0.8, uTheme);
  vec3 color;

  if (vNormal2.z < -0.5) {
    /* Back of the sign wall, open where the Q is. */
    if (logoHexagon(vWorld.xy - vec2(${f(SIGN.center[0])}, ${f(SIGN.center[1])}), ${f(SIGN.height / 2)}) < 0.985) discard;
    color = wall;
  } else if (vNormal2.x < -0.5) {
    /* Right wall with the passage to the billiards hall. */
    float open = step(${f(PASSAGE.from)}, vWorld.z) * step(vWorld.z, ${f(PASSAGE.to)}) * step(vWorld.y, ${f(PASSAGE.height)});
    if (open > 0.5) discard;
    vec2 out2 = vec2(max(max(${f(PASSAGE.from)} - vWorld.z, vWorld.z - ${f(PASSAGE.to)}), 0.0), max(vWorld.y - ${f(PASSAGE.height)}, 0.0));
    float d = length(out2);
    color = wall * (0.8 + 0.2 * step(0.012, abs(fract(vWorld.z / 1.2) - 0.5) * 1.2));
    color += LAMP * (smoothstep(0.05, 0.035, abs(d - 0.06)) * mix(1.5, 0.8, uTheme) + exp(-d / 0.5) * 0.09);
  } else if (vNormal2.x > 0.5) {
    float pane = windowAt(vWorld.z, vWorld.y);
    color = wall * (0.82 + 0.18 * step(0.012, abs(fract(vWorld.z / 1.2) - 0.5) * 1.2));
    color += ledLight(vWorld.z * 0.06) * exp(-abs(vWorld.y - 0.42) / 0.12) * 0.07;
    color = mix(color, seaView(view, uTheme), pane);
  } else if (vNormal2.z > 0.5) {
    /* Far wall: hexagon panels, some of them lit. */
    color = wall * 0.9 + frames(vWorld.xy * 1.5 + vec2(0.4, 0.55), 0.0, 0.46) * 0.8;
  } else if (vNormal2.y < -0.5) {
    color = mix(uBackground * 0.4, uBackground * 0.95, uTheme) + frames(vWorld.xz, 0.0, 0.5);
  } else {
    vec2 wave = vec2(noise(vWorld.xz * 3.1), noise(vWorld.zx * 3.1 + 7.0)) - 0.5;
    vec3 ray = reflect(view, normalize(vec3(wave.x * 0.012, 1.0, wave.y * 0.012)));
    float travel = TOP / max(ray.y, 0.02);
    vec3 hit = vWorld + ray * travel;
    float onCeiling = step(${f(x0)}, hit.x) * step(hit.x, ${f(x1)}) * step(${f(z0)}, hit.z) * step(hit.z, ${f(z1)});
    vec3 seen = wall * 0.7 + frames(hit.xz, 0.02 + travel * 0.006, 0.5) * onCeiling;
    float mirror = mix(0.16, 0.8, pow(max(1.0 - abs(view.y), 0.0), 4.0));
    float joint = smoothstep(0.0, 0.008, abs(fract(vWorld.x / 1.6) - 0.5) * 1.6) * smoothstep(0.0, 0.008, abs(fract(vWorld.z / 1.6) - 0.5) * 1.6);
    vec3 base = mix(uBackground * 0.6, uBackground * 0.62, uTheme) * mix(0.6, 1.0, joint);
    color = mix(base, seen, mirror * mix(1.0, 0.45, uTheme));

    /* Desks darken the floor under them, their screens light it in front. */
    float side = abs(vWorld.x) - ${f(rowFrom)};
    float beside = smoothstep(-0.35, 0.15, side) * smoothstep(${f(rowWidth + 0.35)}, ${f(rowWidth - 0.15)}, side);
    float dark = 0.0, glow = 0.0;
    ${ROWS.map(({ z, sides }) => {
      const both = sides.length === 2 ? '1.0' : 'step(vWorld.x, 0.0)'
      return `dark = max(dark, ${both} * smoothstep(0.75, 0.2, abs(vWorld.z - ${f(z)})));
    glow += ${both} * smoothstep(0.2, 0.7, vWorld.z - ${f(z)}) * exp(-max(vWorld.z - ${f(z + 0.7)}, 0.0) / 0.7);`
    }).join('\n    ')}
    color *= 1.0 - dark * beside * mix(0.8, 0.4, uTheme);
    color += ledLight(vWorld.x * 0.1) * glow * beside * 0.03 * uWake;
    /* Lamp light from the billiards hall comes in through the passage. */
    float door = max(max(${f(PASSAGE.from)} - vWorld.z, vWorld.z - ${f(PASSAGE.to)}), 0.0);
    color += LAMP * exp(-(${f(x1)} - vWorld.x) / 1.9) * exp(-door * door / 0.9) * mix(0.045, 0.02, uTheme) * (0.7 + 0.3 * joint);
    /* Sun from the windows falls on the floor by day. */
    float beam = 0.0;
    for (int i = 0; i < 3; i++) {
      float middle = -11.6 - float(i) * 3.6;
      float along = vWorld.x - ${f(x0)};
      beam += inside(vWorld.z - along * 0.35, middle - 1.15, middle + 1.15, 0.08) * inside(along, 0.9, 2.9, 0.12);
    }
    color += vec3(0.2, 0.18, 0.13) * min(beam, 1.0) * uTheme;
  }
  /* Air. Distant things melt into the background a little. */
  float far = smoothstep(9.0, 22.0, distance(vWorld, cameraPosition));
  color = mix(color, uBackground, far * mix(0.35, 0.25, uTheme));
  color *= mix(1.0, mix(uWake, 1.0, 0.25), 1.0 - uTheme);
  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

/** LED strips that exist many times (desk edges, fans). */
export const manyLedVertex = /* glsl */ `
attribute float along;
varying float vAlong;
varying float vLight;
uniform float uWake;
void main() {
  vec4 world = modelMatrix * instanceMatrix * vec4(position, 1.0);
  vAlong = along + world.x * 0.05 + world.z * 0.04;
  vLight = uWake;
  gl_Position = projectionMatrix * viewMatrix * world;
}`
export const manyLedFragment = /* glsl */ `
${LED}
uniform float uPower, uTheme;
varying float vAlong, vLight;
void main() {
  gl_FragColor = vec4(ledLight(vAlong) * uPower * vLight * mix(2.0, 1.0, uTheme), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

/**
 * Screens of the PC rows. Each wakes up when the visitor comes near. The pictures are five original, abstract
 * moods, one for each game (plan C6 and 15.4: no logos, characters or screenshots).
 */
export const screensVertex = /* glsl */ `
attribute vec2 seat; /* x: which picture, y: random number */
uniform float uCameraZ;
varying vec2 vUv, vSeat;
varying float vOn;
void main() {
  vUv = uv;
  vSeat = seat;
  vec4 world = modelMatrix * instanceMatrix * vec4(position, 1.0);
  float ahead = uCameraZ - world.z;
  vOn = smoothstep(6.6 + seat.y * 1.4, 4.6 + seat.y * 1.4, ahead);
  gl_Position = projectionMatrix * viewMatrix * world;
}`
export const screensFragment = /* glsl */ `
${LED}
${NOISE}
uniform float uTheme;
varying vec2 vUv, vSeat;
varying float vOn;

vec3 mood(float kind, vec2 uv, float seed) {
  vec2 p = (uv - 0.5) * vec2(1.78, 1.0);
  float t = uTime * 0.25 + seed * 20.0;
  if (kind < 0.5) {
    /* Dusty sun behind walls. */
    vec3 c = mix(vec3(0.55, 0.3, 0.12), vec3(0.95, 0.62, 0.28), uv.y);
    c += vec3(0.7, 0.45, 0.2) * exp(-length(p - vec2(0.3, 0.16)) * 5.0);
    float block = floor((uv.x + t * 0.03) * 7.0);
    float wall = step(uv.y, 0.22 + 0.3 * hash(vec2(block, floor(seed * 9.0))));
    return mix(c, vec3(0.13, 0.07, 0.035) * (0.7 + uv.y), wall);
  }
  if (kind < 1.5) {
    /* River between two sides. */
    float river = p.x + p.y * 0.9 + (noise(p * 3.0 + t) - 0.5) * 0.35;
    vec3 c = mix(vec3(0.05, 0.28, 0.09), vec3(0.34, 0.05, 0.035), smoothstep(-0.03, 0.03, river));
    c *= 0.6 + 0.8 * noise(p * 7.0 + seed * 30.0);
    return c + vec3(0.12, 0.5, 0.5) * exp(-abs(river) * 14.0);
  }
  if (kind < 2.5) {
    /* Blue haze with a turning circle of light. */
    float r = length(p - vec2(0.05, -0.04));
    float a = atan(p.y, p.x);
    vec3 c = mix(vec3(0.02, 0.06, 0.2), vec3(0.06, 0.26, 0.42), noise(p * 3.5 + t));
    return c + vec3(0.35, 0.75, 1.0) * (exp(-abs(r - 0.26) * 40.0) * step(0.2, fract(a * 0.95 + t)) + exp(-r * 9.0) * 0.6);
  }
  if (kind < 3.5) {
    /* Storm closing in over open land. */
    vec3 c = mix(vec3(0.16, 0.42, 0.14), vec3(0.32, 0.6, 0.9), smoothstep(0.38, 0.44, uv.y + noise(vec2(uv.x * 5.0, seed * 9.0)) * 0.1));
    float storm = smoothstep(-0.05, 0.1, p.x - 0.28 + sin(uv.y * 5.0 + t * 3.0) * 0.05);
    return mix(c, vec3(0.32, 0.1, 0.55) + noise(p * 8.0 - t * 2.0) * 0.25, storm * 0.85);
  }
  /* Dry field, morning light. */
  float ridge = 0.45 + noise(vec2(uv.x * 4.0 + seed * 7.0, 1.0)) * 0.14;
  vec3 c = mix(vec3(0.35, 0.33, 0.12) * (0.5 + noise(uv * vec2(30.0, 60.0)) * 0.7), vec3(0.75, 0.74, 0.55), smoothstep(ridge, ridge + 0.02, uv.y));
  return c + vec3(0.7, 0.55, 0.25) * exp(-length(p - vec2(-0.45, 0.2)) * 6.0) * 0.6;
}

void main() {
  vec2 p = (vUv - 0.5) * vec2(1.78, 1.0);
  vec3 picture = mood(vSeat.x, vUv, vSeat.y);
  /* Simple game signs: a crosshair, a corner map and two bars. */
  float cross2 = max(step(abs(p.x), 0.004) * step(abs(abs(p.y) - 0.03), 0.016), step(abs(p.y), 0.004) * step(abs(abs(p.x) - 0.03), 0.016));
  float map = step(abs(vUv.x - 0.1), 0.065) * step(abs(vUv.y - 0.84), 0.11);
  float bar = step(abs(vUv.y - 0.06), 0.014) * step(abs(vUv.x - 0.5), 0.16) * step(vUv.x, 0.4 + vSeat.y * 0.26);
  picture = mix(picture, vec3(0.03, 0.05, 0.04), map * 0.6);
  picture += vec3(0.75) * cross2 + uAccent * (bar + map * step(0.93, noise(vUv * 60.0 + floor(uTime))) ) * 0.8;

  float open = vOn * 0.52;
  float d = abs(vUv.y - 0.5);
  float lit = step(d, open) * step(0.001, vOn);
  float edge = exp(-abs(d - open) * 40.0) * step(0.001, vOn) * (1.0 - smoothstep(0.85, 1.0, vOn));
  float standby = exp(-length(p - vec2(0.0, 0.0)) * 26.0) * 0.5;
  vec3 dark = mix(vec3(0.002, 0.0035, 0.0025), vec3(0.03, 0.04, 0.032), uTheme) + uAccent * standby;
  gl_FragColor = vec4(mix(dark, picture * 1.05, lit) + ledLight(0.0) * edge * 1.4, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`
