import { LED } from './s07-led'
import { NOISE } from './common'

/**
 * S06: the logo made of particles (F29). Each position is calculated from the scroll progress and the pointer,
 * nothing is stored between frames, so scrolling back builds the logo again exactly.
 */
export const particleVertex = /* glsl */ `
${NOISE}
${LED}
attribute vec4 random;
uniform float uPull, uSize, uHeight, uPushOn, uTheme, uStrength;
uniform vec2 uTarget;
uniform vec3 uScreenAt, uBrand, uInk;
varying vec3 vColor;
varying float vLight;

void main() {
  /* Particles leave one after another: outer ones last, with some disorder. */
  float delay = random.x * 0.42 + length(position.xy) * 0.3;
  float t = clamp((uPull * 1.72 - delay) / 1.0, 0.0, 1.0);
  float go = t * t * (3.0 - 2.0 * t);

  vec3 home = position;
  float breath = sin(uTime * (0.5 + random.y) + random.z * 6.2831);
  home += (random.xyz - 0.5) * 0.012 * breath;
  /* A few loose ones drift around the logo like dust. */
  float loose = step(0.965, random.w);
  if (loose > 0.5) home += (vec3(noise(random.xy * 40.0 + uTime * 0.12), noise(random.yz * 40.0 - uTime * 0.1), noise(random.zx * 40.0 + 5.0)) - 0.5) * vec3(0.55, 0.55, 0.5);
  vec4 world = modelMatrix * vec4(home, 1.0);

  /* The pointer opens a hole that closes again behind it. */
  vec4 seen = projectionMatrix * viewMatrix * world;
  vec2 away = seen.xy / seen.w - uPointer;
  away.x *= projectionMatrix[1][1] / projectionMatrix[0][0];
  float push = uPushOn * exp(-dot(away, away) * 26.0) * (1.0 - go);
  vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  vec3 toEye = vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]);
  vec2 direction = away / max(length(away), 0.02);
  world.xyz += (right * direction.x + up * direction.y) * push * (0.05 + 0.05 * random.x) + toEye * push * 0.07 * random.z;

  /* Into the screen on a slightly turning path. */
  vec3 target = uScreenAt + vec3((random.xy - 0.5) * uTarget, 0.0);
  vec3 path = mix(world.xyz, target, go);
  float swirl = sin(go * 3.14159);
  float turn = random.z * 6.2831 + go * 5.0;
  path += (right * cos(turn) + up * sin(turn)) * swirl * 0.05;
  path.y += swirl * 0.04;

  vec4 view = viewMatrix * vec4(path, 1.0);
  gl_Position = projectionMatrix * view;
  float grow = (0.65 + 0.7 * random.y) * mix(1.0, 0.6, loose);
  gl_PointSize = max(uSize * grow * uHeight / -view.z * (1.0 - go * 0.45), 1.0);
  /* The logo keeps its own green. On the way into the screen it takes the lighting colour. One colour per particle. */
  vec3 night = mix(uBrand, ledLight(0.0) * 1.6, go) * uStrength;
  vec3 day = mix(uInk, uBrand * 0.55, go);
  vColor = mix(night, day, uTheme);
  vLight = (0.72 + 0.28 * breath) * (1.0 - smoothstep(0.93, 1.0, t)) * mix(1.0, 0.45, loose);
  /* What has arrived in the screen is not drawn any more. */
  if (vLight < 0.01) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`

export const particleFragment = /* glsl */ `
varying vec3 vColor;
varying float vLight;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float alpha = smoothstep(1.0, 0.35, d) * vLight;
  if (alpha < 0.01) discard;
  gl_FragColor = vec4(vColor, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`
