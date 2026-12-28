import { HEXAGON, NOISE } from './common'
import { LED } from './s07-led'

export const CORRIDOR = { halfWidth: 1.8, height: 2.8, near: 6, far: -8, sign: 1.52, middle: 1.32 }
const f = (value: number) => value.toFixed(3)

/**
 * Entrance hall. Light bars from the storefront sign run along both walls and point to the glowing logo at the
 * end. Walls, floor and ceiling are one box; the floor calculates its own reflections.
 */
export const corridorVertex = /* glsl */ `
varying vec3 vWorld, vNormal2;
void main() {
  vNormal2 = -normal;
  vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
}`

export const corridorFragment = /* glsl */ `
${LED}
${NOISE}
${HEXAGON}
uniform vec3 uBackground, uBrand;
uniform float uTheme, uWalk;
varying vec3 vWorld, vNormal2;
const float W = ${f(CORRIDOR.halfWidth)};
const float END = ${f(CORRIDOR.far)};
const float MIDDLE = ${f(CORRIDOR.middle)};
const vec3 SIGN = vec3(0.0, ${f(CORRIDOR.sign)}, END);

/* Light of the bars at a wall point. forward grows toward the sign. x = the bar itself, y = its glow. */
vec3 bars(float forward, float height, float blur) {
  const float STEP = 1.3;
  float y = height - MIDDLE;
  float k = forward + abs(y) * 0.6;
  float index = floor(k / STEP);
  float d = abs(fract(k / STEP) - 0.5) * STEP * 0.857;
  float inRange = smoothstep(0.66 + blur, 0.62 - blur, abs(y)) * smoothstep(0.07 - blur, 0.1 + blur, abs(y));
  float lit = 0.05 + 0.95 * smoothstep(index - 0.6, index + 0.4, 5.0 + uWalk * 29.0);
  /* Never thinner than a pixel, only darker. */
  float px = min(max(length(vec2(dFdx(forward), dFdx(height))), length(vec2(dFdy(forward), dFdy(height)))), 0.3);
  float bar = smoothstep(0.023 + blur + px, 0.017 - blur * 0.5, d) * inRange / (1.0 + px * 22.0);
  float reach = max(abs(y) - 0.62, 0.0);
  float glow = exp(-d / 0.13) * exp(-reach / 0.2) * mix(0.55, 1.0, inRange);
  return ledLight(index * 0.09) * lit * (bar * mix(2.4, 1.1, uTheme) / (1.0 + blur * 9.0) + glow * mix(0.17, 0.12, uTheme));
}
/* The end wall with the glow of the sign. */
vec3 endWall(vec2 p, float blur) {
  vec2 q = p - SIGN.xy;
  float body = smoothstep(1.0 + blur * 2.0, 0.9 - blur, logoHexagon(q, 0.78));
  return uBrand * (exp(-length(q) / 0.62) * 0.22 + body * blur * 1.6) * mix(1.0, 0.3, uTheme);
}
/* An open door on the right with warm lamp light behind it: the billiards room. */
vec3 door(float forward, float height, float blur) {
  float inX = smoothstep(9.55 - blur, 9.6 + blur, forward) * smoothstep(11.75 + blur, 11.7 - blur, forward);
  float open = inX * smoothstep(2.12 + blur, 2.1 - blur, height);
  float away = length(vec2(max(abs(forward - 10.65) - 1.05, 0.0), max(height - 2.1, 0.0)));
  vec3 room = LAMP * mix(0.85, 0.3, smoothstep(0.2, 2.0, height));
  return (room * open + LAMP * exp(-away / 0.3) * 0.07 * (1.0 - open)) * mix(1.0, 0.8, uTheme);
}
/* What you see through the door: a lamp over a table, with a warm wall behind. */
vec3 billiardsRoom(vec3 from, vec3 view) {
  vec3 back = from + view * ((W + 3.2 - from.x) / max(view.x, 0.02));
  vec3 at = from + view * ((W + 1.5 - from.x) / max(view.x, 0.02));
  /* The table stands deeper in the room, where the view from the hall falls. */
  float z = at.z - (${f(CORRIDOR.near)} - 10.65 - 2.1);
  vec3 color = LAMP * (0.07 + 0.5 * exp(-length(vec2((back.z - at.z + z) / 1.6, (back.y - 1.15) / 0.75))));
  color = mix(color, LAMP * 0.02, step(back.y, 0.0));
  /* Light cone between lamp and table. */
  float fall = clamp((1.62 - at.y) / 0.78, 0.0, 1.0);
  color += LAMP * 0.35 * smoothstep(0.62 + fall * 0.45, 0.25 + fall * 0.3, abs(z)) * step(at.y, 1.62) * step(0.84, at.y) * (1.0 - fall * 0.55);
  float table = step(abs(z), 1.15) * step(at.y, 0.86);
  vec3 wood = vec3(0.035, 0.016, 0.007);
  vec3 felt = vec3(0.02, 0.2, 0.05) * (0.5 + 0.9 * exp(-z * z * 1.2));
  color = mix(color, at.y > 0.8 ? felt : wood * step(0.0, at.y) * (at.y > 0.62 ? 1.0 : step(0.8, abs(z))) + (at.y <= 0.62 && abs(z) < 0.8 ? LAMP * 0.02 : vec3(0.0)), table);
  float shade = step(abs(z), 0.6) * step(1.62, at.y) * step(at.y, 1.74);
  color = mix(color, at.y < 1.645 ? LAMP * 2.2 : vec3(0.02, 0.07, 0.03), shade);
  return mix(color, color * 1.9 + vec3(0.17, 0.13, 0.085), uTheme);
}
float doorway(float forward, float height) {
  return step(9.58, forward) * step(forward, 11.72) * step(height, 2.11);
}

void main() {
  float forward = ${f(CORRIDOR.near)} - vWorld.z;
  vec3 wallColor = mix(uBackground * 0.8 + 0.0025, uBackground * 0.78, uTheme);
  vec3 color;

  if (abs(vNormal2.x) > 0.5) {
    float panel = smoothstep(0.0, 0.012, abs(fract(vWorld.z / 1.3) - 0.5) * 1.3) * smoothstep(0.0, 0.01, abs(vWorld.y - 0.32));
    float right = step(vNormal2.x, 0.0);
    float opening = right * doorway(forward, vWorld.y);
    color = (wallColor * mix(0.6, 1.0, panel) + bars(forward, vWorld.y, 0.0)) * (1.0 - opening);
    color += opening > 0.5 ? billiardsRoom(vWorld, normalize(vWorld - cameraPosition)) : right * door(forward, vWorld.y, 0.0);
  } else if (vNormal2.z > 0.5) {
    /* Open behind the logo. Through the Q you already see the PC hall. */
    if (logoHexagon(vWorld.xy - SIGN.xy, 0.775) < 0.985) discard;
    color = wallColor + endWall(vWorld.xy, 0.0);
  } else {
    bool ground = vNormal2.y > 0.5;
    vec3 view = normalize(vWorld - cameraPosition);
    vec2 wave = vec2(noise(vWorld.xz * 5.0), noise(vWorld.zx * 5.0 + 9.0)) - 0.5;
    vec3 ray = reflect(view, normalize(vec3(wave.x * 0.012, ground ? 1.0 : -1.0, wave.y * 0.008)));
    float toSide = (sign(ray.x) * W - vWorld.x) / (abs(ray.x) < 0.001 ? 0.001 * sign(ray.x + 0.00001) : ray.x);
    float toEnd = ray.z < -0.001 ? (END - vWorld.z) / ray.z : 1000.0;
    float travel = min(toSide, toEnd);
    vec3 hit = vWorld + ray * travel;
    float blur = (ground ? 0.012 : 0.05) + travel * 0.014;
    float ahead = ${f(CORRIDOR.near)} - hit.z;
    vec3 seen = wallColor;
    if (toSide < toEnd) {
      float opening = step(0.0, ray.x) * doorway(ahead, hit.y);
      seen += bars(ahead, hit.y, blur) * (1.0 - opening) + step(0.0, ray.x) * door(ahead, hit.y, blur * 1.5) * 0.7;
    } else if (ground) seen += endWall(hit.xy, min(blur * 1.6, 0.3));
    float mirror = mix(0.2, 0.75, pow(max(1.0 - abs(view.y), 0.0), 4.0)) * (ground ? 1.0 : 0.35);
    float joint = smoothstep(0.0, 0.01, abs(fract(vWorld.z / 1.3) - 0.5) * 1.3) * smoothstep(0.0, 0.01, abs(fract(vWorld.x / 0.9 + 0.5) - 0.5) * 0.9);
    vec3 base = mix(uBackground * 0.55, uBackground * (ground ? 0.62 : 0.95), uTheme) * mix(0.55, 1.0, joint);
    /* Light from the bars that falls on floor and ceiling next to the walls. */
    float near = exp(-(W - abs(vWorld.x)) / 0.45);
    base += ledLight(0.3) * near * 0.028 * (1.0 - uTheme * 0.6);
    /* Lamp light falling out of the door onto the floor. */
    if (ground) base += LAMP * exp(-(W - vWorld.x) / 0.8) * exp(-pow(abs(forward - 10.65) / 1.15, 4.0)) * 0.13;
    color = mix(base, seen, mirror * mix(1.0, 0.45, uTheme));
  }
  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`
