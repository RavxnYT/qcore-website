import { NOISE } from './common'
import { LED } from './s07-led'

/**
 * S06, second use: the same particles are first the Q, then a billiard ball, then a crosshair (F19).
 * Every position follows from the scroll progress, so scrolling back plays everything in reverse.
 */
export const shapesVertex = /* glsl */ `
${NOISE}
${LED}
attribute vec4 random;
attribute vec3 ball, crosshair;
attribute float paint;
uniform float uGather, uToBall, uToCrosshair, uRoll, uSize, uHeight, uPushOn, uTheme, uStrength;
uniform vec3 uBrand, uInk;
varying vec3 vColor;
varying float vFront;

/* Particles do not all leave at the same time. */
float own(float t, float delay) { return smoothstep(0.0, 1.0, clamp((t * 1.45 - delay * 0.45), 0.0, 1.0)); }
vec3 anyDirection(vec4 r) {
  float up = r.x * 2.0 - 1.0, a = r.y * 6.28318;
  return vec3(cos(a) * sqrt(1.0 - up * up), up, sin(a) * sqrt(1.0 - up * up));
}

void main() {
  float toBall = own(uToBall, random.x);
  float toCross = own(uToCrosshair, random.y);

  /* The ball turns around its upright axis. Its light stays above, so the shading does not turn with it. */
  float c = cos(uRoll), s = sin(uRoll);
  vec3 onBall = vec3(ball.x * c + ball.z * s, ball.y, -ball.x * s + ball.z * c);
  vec3 normal = onBall / 0.43;

  vec3 shape = mix(mix(position, onBall, toBall), crosshair, toCross);
  float broken = sin(toBall * 3.14159) + sin(toCross * 3.14159);
  vec3 away = anyDirection(random);
  if (broken > 0.0001) {
    vec3 wind = vec3(noise(shape.xy * 3.0 + uTime * 0.1), noise(shape.yz * 3.0 + 7.0), noise(shape.zx * 3.0 - uTime * 0.08)) - 0.5;
    shape += (away * (0.16 + 0.42 * random.z * random.z) + wind * 0.5) * broken;
  }
  /* Before the Q: a wide cloud of dust. */
  float gather = own(uGather, random.w);
  shape = mix(away * vec3(1.5, 0.9, 0.9) * (0.45 + random.z), shape, gather);
  shape += (random.xyz - 0.5) * 0.007 * sin(uTime * (0.5 + random.y) + random.z * 6.28318);

  vec4 world = modelMatrix * vec4(shape, 1.0);
  vec4 seen = projectionMatrix * viewMatrix * world;
  vec2 gap = seen.xy / seen.w - uPointer;
  gap.x *= projectionMatrix[1][1] / projectionMatrix[0][0];
  float push = uPushOn * exp(-dot(gap, gap) * 30.0);
  world.xy += gap / max(length(gap), 0.02) * push * (0.12 + 0.12 * random.x);
  world.z += push * 0.3 * random.z;
  vec4 view = viewMatrix * world;
  gl_Position = projectionMatrix * view;
  gl_PointSize = max(uSize * (0.65 + 0.7 * random.y) * (1.0 + broken * 0.25 + 0.4 * toBall * (1.0 - toCross)) * uHeight / -view.z, 1.0);

  float isBall = toBall * (1.0 - toCross);
  float shade = clamp(normal.y * 0.62 + normal.z * 0.3 + 0.12, 0.0, 1.0);
  float shine = pow(clamp(dot(normal, normalize(vec3(-0.34, 0.74, 0.58))), 0.0, 1.0), 38.0);
  /* The far side of the ball is hidden. */
  float front = smoothstep(-0.02, 0.16, normal.z);
  vFront = mix(1.0, front, isBall) * mix(0.25, 1.0, gather);
  /* What cannot be seen is not drawn at all. */
  if (vFront < 0.01) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);

  /* A particle has one colour, so it is calculated here once and not for each of its pixels. */
  vec3 ivory = vec3(0.92, 0.84, 0.66);
  float white = step(0.5, paint) * step(paint, 1.5);
  float number = step(1.5, paint);
  /* Night: light on a dark room. The 8 is simply missing light. */
  vec3 body = LAMP * (0.05 + 0.75 * shade * shade);
  vec3 ballNight = mix(mix(body, ivory * (0.35 + 0.75 * shade), white), LAMP * 0.012, number) + vec3(1.0, 0.86, 0.6) * shine * 1.8;
  vec3 night = mix(mix(uBrand, ballNight, isBall), ledLight(0.0) * 0.25, toCross) * uStrength;
  /* Day: ink on bright paper, like a real black 8-ball. */
  vec3 ballDay = mix(mix(uInk * (0.7 + 1.6 * shade), vec3(0.84, 0.8, 0.7), white), uInk, number) + vec3(0.9) * shine;
  vec3 day = mix(mix(uInk, ballDay, isBall), uBrand * vec3(0.12, 0.17, 0.12), toCross);
  vColor = mix(night, day, uTheme);
}`

export const shapesFragment = /* glsl */ `
varying vec3 vColor;
varying float vFront;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float alpha = smoothstep(1.0, 0.35, d) * vFront;
  if (alpha < 0.01) discard;
  gl_FragColor = vec4(vColor, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

/** Light behind the shapes: a lamp cone from above for the ball, thin range rings for the crosshair. */
export const shapesLightFragment = /* glsl */ `
${LED}
uniform float uTheme, uBall, uCross;
varying vec2 vUv;
void main() {
  vec2 p = (vUv - 0.5) * 2.0;
  float down = 0.5 - p.y * 0.5;
  float cone = smoothstep(0.1 + down * 0.62, 0.02 + down * 0.3, abs(p.x)) * smoothstep(0.0, 0.06, down) * pow(max(1.0 - down, 0.0), 1.5) * 1.35;
  float pool = exp(-dot((p - vec2(0.0, -0.6)) * vec2(2.6, 9.0), (p - vec2(0.0, -0.6)) * vec2(2.6, 9.0)));
  vec3 lamp = LAMP * (cone * 0.13 + pool * 0.1) * uBall;
  float r = length(p);
  float a = atan(p.y, p.x) / 6.28318;
  float ring = smoothstep(0.004, 0.0015, abs(r - 0.55)) * step(0.35, fract(a * 24.0)) + smoothstep(0.0035, 0.001, abs(r - 0.62)) * 0.5;
  vec3 range = ledLight(a + 0.5) * (ring * 0.5 + exp(-r * r * 5.0) * 0.05) * uCross;
  vec3 light = (lamp + range) * mix(1.0, 0.55, uTheme);
  gl_FragColor = vec4(light, max(max(light.r, light.g), light.b) > 0.0005 ? 1.0 : 0.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`
