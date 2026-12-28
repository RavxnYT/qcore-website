import { SCREEN } from '../scenes/desk/path'
import { HEXAGON, NOISE } from './common'
import { COVER_FIT } from './s02-screen'
import { LED } from './s07-led'
import { WALLPAPER } from './wallpaper'

const f = (value: number) => value.toFixed(4)
const SCREEN_GLSL = /* glsl */ `
const vec3 SCREEN_AT = vec3(${f(SCREEN.x)}, ${f(SCREEN.y)}, ${f(SCREEN.z)});
const vec2 SCREEN_HALF = vec2(${f(SCREEN.width / 2)}, ${f(SCREEN.height / 2)});
float boxDistance(vec2 p, vec2 halfSize) {
  vec2 q = abs(p) - halfSize;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
}`

/** Wall of hexagon panels behind the desk, lit from below by an LED strip and from the back of the monitor. */
export const wallFragment = /* glsl */ `
${LED}
${NOISE}
${SCREEN_GLSL}
uniform vec3 uBackground;
uniform float uTheme, uOn;
varying vec3 vWorld;

void main() {
  vec2 p = vWorld.xy;
  const float SIZE = 0.21;
  const vec2 s = vec2(1.0, 1.7320508);
  vec2 g = p / SIZE;
  vec4 cell = floor(vec4(g, g - vec2(0.5, 1.0)) / s.xyxy) + 0.5;
  vec4 local = vec4(g - cell.xy * s, g - (cell.zw + 0.5) * s);
  bool first = dot(local.xy, local.xy) < dot(local.zw, local.zw);
  vec2 q = first ? local.xy : local.zw;
  float id = hash(first ? cell.xy : cell.zw + 40.5);

  /* The nearest of the six edges, and the direction it faces. */
  vec3 along = vec3(q.x, dot(q, vec2(0.5, 0.8660254)), dot(q, vec2(0.5, -0.8660254)));
  vec3 size = abs(along);
  vec2 normal = size.x > size.y && size.x > size.z ? vec2(sign(along.x), 0.0)
    : size.y > size.z ? vec2(0.5, 0.8660254) * sign(along.y) : vec2(0.5, -0.8660254) * sign(along.z);
  float edge = (0.5 - max(size.x, max(size.y, size.z))) * SIZE;
  float soft = fwidth(p.y) * 1.2;
  float bevel = 1.0 - smoothstep(0.007 - soft, 0.009 + soft, edge);
  float gap = 1.0 - smoothstep(0.0012, 0.0024 + soft, edge);

  vec3 strip = ledLight(p.x * 0.4 + 0.5);
  float up = max(p.y + 0.02, 0.0);
  float ledFall = exp(-up / 0.13) * smoothstep(1.35, 0.6, abs(p.x - 0.05));
  float around = max(boxDistance(p - SCREEN_AT.xy, SCREEN_HALF), 0.0);
  float back = exp(-around / 0.12);
  float lampFall = exp(-length((p - vec2(1.02, 0.5)) * vec2(1.0, 0.85)) / 0.36);

  /* Edges that face down catch the strip, edges that face the monitor catch its light. */
  float fromStrip = ledFall * (0.55 + 0.45 * id + bevel * max(-normal.y, 0.0) * 2.2);
  float fromBack = back * (0.5 + bevel * max(dot(normal, normalize(SCREEN_AT.xy - p)), 0.0) * 1.8);
  vec3 light = strip * fromStrip * 0.15 + uAccent * fromBack * (0.03 + 0.045 * uOn) + LAMP * lampFall * (0.5 + bevel * 1.4) * 0.2;
  /* Under the desk it is dark. */
  float under = smoothstep(-0.015, -0.12, p.y);
  vec3 night = (uBackground * (0.72 + 0.5 * id) + light * (1.0 - under)) * (1.0 - gap * 0.75) * (1.0 - under * 0.6);

  float sun = 0.965 + 0.035 * id + bevel * dot(normal, vec2(-0.45, 0.89)) * 0.05;
  vec3 day = uBackground * sun * (1.0 - gap * 0.16) * (1.0 - 0.1 * exp(-up / 0.05));
  day = mix(day, day * (strip * 0.75 + 0.35), min(ledFall * 0.42 + back * 0.12, 1.0) * (1.0 - under));
  day *= 1.0 - under * 0.22;

  gl_FragColor = vec4(mix(night, day, uTheme), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

/**
 * Desk top. Its reflections are calculated, not drawn a second time: each point sends one ray to the screen
 * and the wall behind it, and the farther the ray travels the softer the reflection gets.
 */
export const deskFragment = /* glsl */ `
${LED}
${NOISE}
${SCREEN_GLSL}
${COVER_FIT}
uniform sampler2D uPicture;
uniform vec2 uResolution;
uniform vec3 uBackground, uLogoAt;
uniform float uTheme, uOn, uShape, uFloating, uLogoSize;
varying vec3 vWorld;
#ifdef EXIT
${WALLPAPER}
#else
${HEXAGON}
#endif

float shade(vec2 p, vec2 center, vec2 halfSize, float reach) {
  return exp(-max(boxDistance(p - center, halfSize), 0.0) / reach);
}

void main() {
  vec3 view = normalize(vWorld - cameraPosition);
  vec2 grain = vec2(noise(vWorld.xz * vec2(9.0, 420.0)), noise(vWorld.xz * vec2(420.0, 9.0))) - 0.5;
  vec3 ray = reflect(view, normalize(vec3(grain.x * 0.006, 1.0, grain.y * 0.006)));
  float facing = clamp(-view.y, 0.0, 1.0);
  float mirror = mix(0.62, 0.07, pow(facing, 0.55));

  vec3 seen = uBackground * mix(0.55, 0.92, uTheme);
  if (ray.z < -0.01) {
    float toWall = (-0.5 - vWorld.z) / ray.z;
    vec3 wall = vWorld + ray * toWall;
    vec3 strip = ledLight(wall.x * 0.4 + 0.5);
    float strength = exp(-max(wall.y, 0.0) / 0.12) * smoothstep(1.35, 0.5, abs(wall.x - 0.05));
    seen += strip * strength * mix(0.2, 0.1, uTheme);
    seen += LAMP * exp(-length(wall.xy - vec2(1.02, 0.45)) / 0.4) * 0.22 * (1.0 - uTheme);

    float toScreen = (SCREEN_AT.z - vWorld.z) / ray.z;
    if (toScreen > 0.0) {
      vec3 hit = vWorld + ray * toScreen;
      float blur = 0.006 + toScreen * 0.05;
      float cover = smoothstep(blur, -blur, boxDistance(hit.xy - SCREEN_AT.xy, SCREEN_HALF));
      vec2 uv = coverFit((hit.xy - SCREEN_AT.xy) / (SCREEN_HALF * 2.0) + 0.5, uShape, uResolution.x / uResolution.y);
      vec3 picture = vec3(0.0);
      for (int i = 0; i < 5; i++) {
        float turn = float(i) * 1.2566 + hash(gl_FragCoord.xy) * 1.2;
        vec2 at = clamp(uv + vec2(cos(turn), sin(turn)) * blur * vec2(0.5, 1.1), 0.01, 0.99);
        #ifdef EXIT
        picture += wallpaper(at);
        #else
        picture += texture2D(uPicture, at).rgb;
        #endif
      }
      vec3 panel = mix(mix(uAccent * 0.012, vec3(0.74, 0.83, 0.75), uTheme), picture / 5.0 * 1.25, uOn);
      seen = mix(seen, panel, cover * 0.95);
    }
  }
  /* The floating logo in front of the monitor. */
  float toLogo = (uLogoAt.z - vWorld.z) / ray.z;
  if (uFloating > 0.0 && toLogo > 0.0) {
    vec2 hit = (vWorld + ray * toLogo).xy - uLogoAt.xy;
    float shape = logoHexagon(hit, uLogoSize * 0.5);
    seen += uAccent * uFloating * smoothstep(1.25, 0.55, shape) * mix(0.3, 0.05, uTheme);
  }

  float wood = 0.86 + 0.14 * noise(vec2(vWorld.x * 3.0, vWorld.z * 90.0)) + 0.05 * noise(vec2(vWorld.x * 12.0, vWorld.z * 340.0));
  vec3 base = mix(vec3(0.0085, 0.0115, 0.0092) * wood, uBackground * 0.84 * mix(1.0, wood, 0.22), uTheme);
  vec3 color = mix(base, seen, mirror * mix(1.0, 0.5, uTheme));

  /* Soft contact shadows under everything that stands here. */
  vec2 p = vWorld.xz;
  float dark = max(max(shade(p, vec2(-0.03, 0.17), vec2(0.19, 0.07), 0.018), shade(p, vec2(0.0, -0.16), vec2(0.13, 0.09), 0.03)),
    max(shade(p, vec2(0.83, -0.08), vec2(0.12, 0.2), 0.05), shade(p, vec2(-0.385, 0.03), vec2(0.008), 0.02)));
  color *= 1.0 - dark * mix(0.8, 0.45, uTheme);

  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`
