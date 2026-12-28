import { LED } from './s07-led'

/**
 * S09 and the surfaces of the PC in C5. All parts share this one program with its own light, so the PC does not add
 * lights to the canvas, which would force every other scene to prepare new programs.
 */
export const rigVertex = /* glsl */ `
#define TONES 13
attribute float tone, along;
attribute vec4 spin;
uniform mat4 uHome;
uniform float uSpin, uTheme;
uniform vec3 uTransition;
uniform vec3 uNight[TONES], uDay[TONES];
uniform vec2 uSurface[TONES];
varying vec3 vNormal3, vWorld, vRig, vPart, vColor, vPartNormal;
varying vec2 vSurface;
varying float vAlong;
flat varying int vTone;
vec3 turned(vec3 p, float axis, float angle) {
  float c = cos(angle), s = sin(angle);
  if (axis < 1.5) return vec3(p.x, c * p.y - s * p.z, s * p.y + c * p.z);
  if (axis < 2.5) return vec3(c * p.x + s * p.z, p.y, c * p.z - s * p.x);
  return vec3(c * p.x - s * p.y, s * p.x + c * p.y, p.z);
}
void main() {
  vec3 p = position, n = normal;
  if (spin.w > 0.5) {
    p = turned(p - spin.xyz, spin.w, uSpin) + spin.xyz;
    n = turned(n, spin.w, uSpin);
  }
  vTone = int(tone + 0.5);
  vColor = mix(uNight[vTone], uDay[vTone], uTheme);
  vSurface = uSurface[vTone];
  vAlong = along;
  vPart = p;
  vPartNormal = n;
  vRig = (uHome * vec4(p, 1.0)).xyz;
  vNormal3 = mat3(modelMatrix) * n;
  vec4 world = modelMatrix * vec4(p, 1.0);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
  /* Glitch (F28): slices of the PC jump sideways. */
  if (uTransition.x > 2.5 && uTransition.y > 0.0 && uTransition.y < 1.0) {
    float slice = floor(gl_Position.y / gl_Position.w * 11.0);
    float moment = floor(uTransition.y * 5.0);
    vec2 q = fract(vec2(slice * 0.137 + moment * 0.71, slice * 0.311 + moment * 0.23) * 7.31);
    gl_Position.x += (q.x - 0.5) * 0.42 * step(0.45, q.y) * gl_Position.w;
  }
}`

/** Light of a photo studio as a function of the direction: soft boxes, and the slanted light bars of the sign. */
const STUDIO = /* glsl */ `
/* Every lamp for two surfaces at once: x = the soft one, y = the glossy one. */
vec2 softBox(vec3 r, vec3 d, vec3 u, vec2 size, vec2 soft) {
  float c = dot(r, d);
  vec2 p = abs(vec2(dot(r, u), dot(r, cross(d, u))) / max(c, 0.001)) - size;
  vec2 across = 1.0 - smoothstep(-soft, soft, p.xx), along = 1.0 - smoothstep(-soft, soft, p.yy);
  return across * along * smoothstep(0.0, 0.2, c);
}
vec2 chevronBars(vec3 r, vec2 soft) {
  vec2 p = r.xy / max(r.z + 0.55, 0.05);
  float bars = abs(fract((p.x - abs(p.y - 0.55) * 0.55) * 2.6) - 0.5);
  vec2 lit = 1.0 - smoothstep(0.12 - soft * 0.3, 0.12 + soft * 0.5, vec2(bars));
  return lit * smoothstep(0.95, 0.75, abs(p.y - 0.55) * 1.7) * smoothstep(1.35, 0.9, abs(p.x)) * step(-0.4, r.z);
}
void studio(vec3 r, vec2 rough, out vec3 dull, out vec3 gloss) {
  vec2 soft = 0.05 + rough * 1.1;
  vec2 gain = 1.0 / (1.0 + rough * 2.2);
  vec2 top = 2.4 * gain * softBox(r, vec3(0.0, 0.9701, 0.2425), vec3(1.0, 0.0, 0.0), vec2(1.1, 0.42), soft);
  vec2 left = 2.6 * gain * softBox(r, vec3(-0.8944, 0.0, 0.4472), vec3(0.0, 1.0, 0.0), vec2(1.3, 0.16), soft);
  vec2 right = 0.9 * gain * softBox(r, vec3(0.9285, 0.0, -0.3714), vec3(0.0, 1.0, 0.0), vec2(1.2, 0.2), soft);
  vec2 bars = 1.1 * gain * chevronBars(r, soft);
  mat4 colors = mat4(vec4(0.93, 1.0, 0.95, 0.0), vec4(0.8, 1.0, 0.86, 0.0), vec4(1.0, 0.88, 0.7, 0.0), vec4(0.86, 1.0, 0.88, 0.0));
  vec3 room = vec3(0.05, 0.058, 0.054) * (0.6 + 0.6 * r.y);
  dull = room + (colors * vec4(top.x, left.x, right.x, bars.x)).rgb;
  gloss = room + (colors * vec4(top.y, left.y, right.y, bars.y)).rgb;
}`

export const rigFragment = /* glsl */ `
${LED}
${STUDIO}
uniform float uTheme, uPower, uStudio, uApart, uShell, uScanAt, uScanOn, uTouched;
uniform vec3 uBrand, uSpot;
varying vec3 vNormal3, vWorld, vRig, vPart, vColor, vPartNormal;
varying vec2 vSurface;
varying float vAlong;
flat varying int vTone;

float random2(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
/* Copper paths on a circuit board: straight lines that turn at 45 degrees, and small round contacts. */
float paths(vec2 p) {
  vec2 cell = floor(p / 0.034);
  vec2 f = fract(p / 0.034);
  float kind = random2(cell);
  float lines = kind < 0.4 ? f.x : kind < 0.75 ? f.y : kind < 0.88 ? (f.x + f.y) * 0.5 : (f.x - f.y) * 0.5 + 0.5;
  float w = fwidth(lines) * 1.2 + 0.0001;
  float stripe = abs(fract(lines * 5.0) - 0.5);
  float fade = clamp(0.35 / (w * 5.0), 0.0, 1.0);
  float path = (1.0 - smoothstep(0.17, 0.17 + w * 5.0, stripe)) * step(0.28, random2(cell + 7.0));
  float dots = 1.0 - smoothstep(0.1, 0.16, length(fract(p / 0.0113) - 0.5));
  return max(path, dots * step(0.82, random2(floor(p / 0.0113)))) * fade;
}

void main() {
  /* The scan line dissolves the case from the top, in small blocks. */
  float above = vRig.y - uScanAt;
  if (uShell > 0.5) {
    float block = random2(floor(vec2(vRig.x + vRig.z, vRig.y) * 46.0));
    if (above > (block - 0.5) * 0.11) discard;
  }
  vec3 n = normalize(vNormal3) * (gl_FrontFacing ? 1.0 : -1.0);
  vec3 v = normalize(cameraPosition - vWorld);
  /* The lamps are near, not infinitely far, so their mirror image slides over flat surfaces. */
  vec3 r = normalize(reflect(-v, n) + vec3(vWorld.xy * 0.16, 0.0));
  vec3 base = vColor;
  float rough = vSurface.x, metal = vSurface.y;
  float light = 0.0;

  if (vTone == 3) {
    /* Circuit board. */
    float path = paths(abs(vPartNormal.z) > 0.5 ? vPart.xy : vPart.zy);
    base = mix(base, base * 1.9 + vec3(0.004, 0.012, 0.007), path);
    rough = mix(rough, 0.28, path);
  } else if (vTone == 10) {
    /* Thin metal plates, drawn as lines. */
    float at = vPart.x * 150.0;
    float w = fwidth(at);
    float line = smoothstep(0.62, 0.38, abs(fract(at) - 0.5) * 1.6);
    base *= mix(mix(0.12, 1.25, line), 0.68, clamp(w * 1.6 - 0.35, 0.0, 1.0));
  } else if (vTone == 2) {
    /* Brushed metal. */
    rough += (random2(floor(vPart.yz * vec2(420.0, 60.0)) + floor(vPart.x * 9.0)) - 0.5) * 0.05;
  }

  /* Inside the closed case it is darker the deeper you look. */
  float inner = 1.0 - uApart;
  float inward = uShell > 0.5 ? step(dot(vPartNormal, vRig), -0.001) : 1.0;
  float shade = mix(1.0, 0.22 + 0.78 * smoothstep(-0.26, 0.24, vRig.z), inner * inward);

  float facing = clamp(dot(n, v), 0.0, 1.0);
  vec3 f0 = mix(vec3(0.04), base, metal);
  vec3 fresnel = f0 + (max(vec3(1.0 - rough), f0) - f0) * pow(1.0 - facing, 5.0);
  vec3 matte = base * (1.0 - metal);

  /* Pointer light: a round spot from where the visitor stands (F13). */
  vec3 toSpot = vec3(uSpot.xy, 4.2) - vWorld;
  float away = length(vWorld.xy - uSpot.xy);
  float spot = (exp(-away * away * 0.7) + 0.2 * exp(-away * away * 0.14)) * uSpot.z * (1.0 - 0.75 * uPower);
  vec3 l = normalize(toSpot);
  vec3 h = normalize(l + v);
  float a = max(rough * rough, 0.02);
  float nh = clamp(dot(n, h), 0.0, 1.0);
  float d = nh * nh * (a * a - 1.0) + 1.0;
  float shine = min(a * a / (3.14159 * d * d), 14.0) * 0.25;
  /* The same for the big lamp of the studio. */
  vec3 key = normalize(vec3(-0.45, 0.8, 0.65));
  float kh = clamp(dot(n, normalize(key + v)), 0.0, 1.0);
  d = kh * kh * (a * a - 1.0) + 1.0;
  float keyShine = min(a * a / (3.14159 * d * d), 10.0) * 0.25;
  float hit = clamp(dot(n, l), 0.0, 1.0);

  float day = uTheme;
  float studioLight = mix(0.05 + 0.562 * uStudio, 1.0, day);
  float wrap = clamp(dot(n, key) * 0.8 + 0.2, 0.0, 1.0);
  float sky = 0.5 + 0.5 * n.y;
  vec3 color = (matte * (wrap * mix(1.9, 1.0, day) + sky * mix(0.1, 0.52, day)) + fresnel * keyShine * wrap * mix(1.6, 0.5, day)) * studioLight * shade;
  vec3 dull, gloss;
  studio(r, vec2(rough, 0.14), dull, gloss);
  vec3 around = dull * fresnel;
  /* Painted and plastic surfaces have a thin gloss that mirrors the light bars sharply. */
  if (vTone != 2 && vTone != 5 && vTone != 10) around += gloss * (0.05 + 0.6 * pow(1.0 - facing, 5.0));
  around *= mix(0.6, 1.0, metal);
  color += around * mix(0.13 + 0.87 * uStudio, 0.75, day) * shade;
  color += (matte * 3.4 + fresnel * shine * 0.8) * hit * spot * mix(vec3(0.96, 1.0, 0.92) * 3.4, vec3(1.0, 0.97, 0.88) * 0.35, day) * mix(shade, 1.0, 0.35);
  color += around * spot * 2.2 * (1.0 - day) * mix(shade, 1.0, 0.35);
  /* A cool edge of light keeps the dark shape readable. */
  color += vec3(0.34, 0.6, 0.45) * pow(1.0 - facing, 4.0) * (0.35 + 0.65 * clamp(n.y * 0.6 + 0.4, 0.0, 1.0)) * 0.17 * (1.0 - day) * mix(shade, 1.0, 0.4);

  /* Light strips throw their colour on what stands near them. */
  vec3 led = ledLight(vAlong);
  float power = max(uPower, uTouched * 0.85);
  float near = exp(-length((vRig - vec3(0.4, 0.0, 0.02)) * vec3(2.2, 1.1, 1.8)) * 1.5) + 0.7 * exp(-length(vRig - vec3(-0.17, 0.2, 0.05)) * 7.0) + 0.5 * exp(-abs(vRig.y - 0.34) * 9.0);
  color += uAccent * uPower * near * (matte + f0 * 0.5 + 0.004) * mix(1.6, 0.25, day) * (1.0 - uApart);

  if (vTone == 11) {
    vec3 off = mix(vec3(0.03, 0.036, 0.032), vec3(0.5, 0.56, 0.52), day) * (0.35 + studioLight + spot * (1.0 - day));
    color = mix(off, led * mix(2.1, 1.0, day), power);
  } else if (vTone == 12) {
    /* The Q is always Qcore green, never the RGB colour. */
    vec3 off = mix(uBrand * 0.09, vec3(0.012, 0.035, 0.016), day) * (0.4 + 1.6 * studioLight + spot * 2.0);
    color = mix(off, uBrand * mix(1.45, 1.0, day), power);
  } else if (vTone == 9) {
    color += led * power * 0.07 * (1.0 - day * 0.7);
  }

  /* The scan line itself, on everything that it passes. */
  color += uAccent * uScanOn * (exp(-abs(above) * 90.0) * 1.9 + 0.22 * exp(-abs(above) * 14.0)) * (1.0 - uApart) * mix(1.0, 0.7, day);
  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

/** The side window: reflections only, so everything behind it stays visible. */
export const glassFragment = /* glsl */ `
${STUDIO}
uniform float uTheme, uStudio, uFade;
uniform vec3 uSpot;
varying vec3 vNormal3, vWorld;
void main() {
  vec3 n = normalize(vNormal3) * (gl_FrontFacing ? 1.0 : -1.0);
  vec3 v = normalize(cameraPosition - vWorld);
  float facing = clamp(dot(n, v), 0.0, 1.0);
  float mirror = 0.05 + 0.95 * pow(1.0 - facing, 5.0);
  float away = length(vWorld.xy - uSpot.xy);
  float spot = exp(-away * away * 0.5) * uSpot.z * (1.0 - uTheme);
  vec3 r = normalize(reflect(-v, n) + vec3(vWorld.xy * 0.16, 0.0));
  vec3 dull, gloss;
  studio(r, vec2(0.02), dull, gloss);
  vec3 light = (dull * 0.35 + vec3(0.86, 1.0, 0.88) * chevronBars(r, vec2(0.03)).x * 1.6) * mirror * (mix(0.3, 1.0, uTheme) + spot * 2.4);
  vec3 tint = mix(vec3(0.004, 0.007, 0.005), vec3(0.3, 0.36, 0.32), uTheme);
  float alpha = clamp(mix(0.05, 0.12, uTheme) + max(light.r, max(light.g, light.b)), 0.0, 1.0);
  gl_FragColor = vec4(tint * 0.16 + light, alpha * uFade);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

/** What the scan leaves of the case: thin lines of light. */
export const hologramVertex = /* glsl */ `
varying float vY;
void main() {
  vY = position.y;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`
export const hologramFragment = /* glsl */ `
uniform float uScanAt, uFade, uTheme, uTime;
uniform vec3 uAccent;
varying float vY;
void main() {
  if (vY < uScanAt) discard;
  float near = exp(-(vY - uScanAt) * 9.0);
  float flow = 0.72 + 0.28 * sin(vY * 40.0 - uTime * 2.2);
  gl_FragColor = vec4(mix(uAccent, uAccent * 0.32, uTheme) * (1.0 + near), (uFade * flow + near * 0.6) * mix(1.0, 0.8, uTheme));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

/** The floor: a shadow under the PC, the light of the pointer, and the light of the PC once it is on. */
export const floorFragment = /* glsl */ `
${LED}
uniform float uTheme, uPower, uFade, uStudio;
uniform vec3 uSpot;
varying vec2 vUv;
varying vec3 vWorld;
void main() {
  vec2 p = (vUv - 0.5) * 2.0;
  float d = length(p);
  float edge = smoothstep(1.0, 0.25, d);
  vec2 q = abs(p) - vec2(0.2, 0.1);
  float under = exp(-length(max(q, 0.0)) * 13.0);
  float away = length(vWorld.xy - uSpot.xy);
  float spot = exp(-away * away * 0.35) * uSpot.z;
  /* Three hexagons around the PC, thin like the lines on the floor of the site. */
  vec2 a = abs(p);
  float hex = max(a.x * 0.866 + a.y * 0.5, a.y);
  float w = fwidth(hex) * 1.3;
  float lines = 0.0;
  for (int i = 0; i < 3; i++) lines += (1.0 - smoothstep(0.0, w, abs(hex - 0.46 - float(i) * 0.15) - 0.0012)) * (1.0 - float(i) * 0.3);
  vec3 glow = ledLight(atan(p.y, p.x) / 6.28318 + 0.5) * uPower * (0.34 * exp(-length(max(q, 0.0)) * 5.0) + lines * 0.5);
  vec3 night = vec3(0.5, 0.62, 0.54) * (spot * 0.05 + uStudio * 0.012) * (1.0 + lines * 1.5) + glow * 0.55;
  float dark = under * mix(0.85, 0.5, uTheme);
  vec3 color = mix(night, glow * 0.5, uTheme);
  float alpha = max(dark, max(max(night.r, night.g), night.b) * 1.2 * (1.0 - uTheme) + (lines * 0.12 + uPower * 0.14 * exp(-d * 3.0)) * uTheme) * edge * uFade;
  gl_FragColor = vec4(color * (1.0 - under * 0.8), alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`
export const floorVertex = /* glsl */ `
varying vec2 vUv;
varying vec3 vWorld;
void main() {
  vUv = uv;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}`
