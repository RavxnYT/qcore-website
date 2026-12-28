import { EDGE } from './break'
import { COLOR } from './common'

/**
 * Trails of light behind the balls, which straighten into the lines of a bracket. Every small part of a trail is one
 * rectangle that knows both of its shapes. It is drawn as a line with round ends of constant width on the screen.
 */
export const trailVertex = /* glsl */ `
attribute vec4 table, tableNext, bracket, bracketNext;
attribute vec4 way; /* share of the way at both ends, ball, 1 = first part, 2 = last part */
uniform vec2 uResolution;
uniform vec4 uBoxX; /* place on the table of the corner of the bracket (xy) and its direction to the right (zw) */
uniform vec2 uBoxY; /* direction downwards */
uniform float uHeight;
uniform float uHead[16];
uniform float uStraight[16];
uniform float uReach;
/* flat: neighbours must calculate with exactly the same numbers, or a hairline stays free between them. */
flat varying vec2 vFrom, vTo, vBefore, vAfter;
varying vec3 vInfo; /* way behind the ball, straight, ball */
vec2 direction(vec2 v) {
  float size = length(v);
  return size > 1e-4 ? v / size : vec2(0.0);
}
vec2 place(vec2 onTable, vec2 inBracket, float straight) {
  vec2 p = mix(onTable, uBoxX.xy + uBoxX.zw * inBracket.x + uBoxY * inBracket.y, straight);
  vec4 clip = projectionMatrix * modelViewMatrix * vec4(p.x, uHeight, p.y, 1.0);
  return clip.xy / clip.w * 0.5 * uResolution;
}
void main() {
  int ball = int(way.z + 0.5);
  float head = uHead[ball], straight = uStraight[ball];
  if (way.x >= head) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  vec2 a = place(table.xy, bracket.xy, straight);
  vec2 b = place(table.zw, bracket.zw, straight);
  vec2 before = place(tableNext.xy, bracketNext.xy, straight);
  vec2 after = place(tableNext.zw, bracketNext.zw, straight);
  /* The last part ends at the ball. */
  float part = clamp((head - way.x) / max(way.y - way.x, 1e-6), 0.0, 1.0);
  vec2 end = part < 1.0 ? mix(a, b, part) : b;
  vec2 along = direction(b - a);
  float flags = floor(way.w + 0.5);
  bool first = mod(flags, 2.0) > 0.5, last = flags > 1.5 || part < 1.0;
  /* Two neighbours share the space around their corner, so nothing is drawn twice. */
  vBefore = first ? vec2(0.0) : direction(a - before) + along;
  vAfter = last ? vec2(0.0) : along + direction(after - b);
  if (along == vec2(0.0)) along = vec2(1.0, 0.0);
  vec2 p = mix(a - along * uReach, end + along * uReach, position.x) + vec2(-along.y, along.x) * position.y * uReach;
  vFrom = a;
  vTo = end;
  vInfo = vec3(head - mix(way.x, way.y, position.x * part), straight, way.z);
  gl_Position = vec4(p / (0.5 * uResolution), 0.0, 1.0);
}`

export const trailFragment = /* glsl */ `
${COLOR}
${EDGE}
uniform float uTheme, uShow, uWidth, uGlow, uFade, uReach;
uniform vec3 uInk;
uniform vec3 uPaint[16];
flat varying vec2 vFrom, vTo, vBefore, vAfter;
varying vec3 vInfo;
uniform vec2 uResolution, uBuffer;
void main() {
  cutEdge();
  /* The place comes from the pixel itself. An interpolated one would differ a little between two neighbours, and
     single pixels would stay free or be drawn twice. */
  vec2 at = (gl_FragCoord.xy / uBuffer - 0.5) * uResolution;
  if (dot(at - vFrom, vBefore) < 0.0 || dot(at - vTo, vAfter) > 0.0) discard;
  vec2 line = vTo - vFrom;
  float t = clamp(dot(at - vFrom, line) / max(dot(line, line), 1e-6), 0.0, 1.0);
  float d = distance(at, vFrom + line * t);
  float half2 = uWidth * 0.5;
  float core = smoothstep(half2 + 0.7, half2 - 0.7, d);
  /* Ends at the edge of the rectangle, or the rectangle would show. */
  float edge = smoothstep(uReach, uReach * 0.35, d);
  float halo = (exp(-d * d / (uWidth * uWidth * 2.6)) * 0.42 + exp(-d / (uWidth * 2.2)) * 0.2) * edge;
  int ball = int(vInfo.z + 0.5);
  float straight = vInfo.y;
  /* The colour of the ball turns into the colour of the site while the line finds its place. */
  vec3 color = mix(uPaint[ball], uInk, smoothstep(0.35, 0.95, straight));
  /* Fresh light is brighter. */
  float fresh = exp(-vInfo.x * 5.0) * (1.0 - straight);
  color = mix(color, vec3(1.0, 0.93, 0.8), fresh * 0.55) * (1.0 + fresh * 0.9);
  float alpha = ball == 0 ? uFade : 1.0;
  /* On the light page of the day the line covers like ink. Everywhere else it adds light. */
  float ink = uTheme * (1.0 - uShow);
  float light = max(core, halo * uGlow * mix(1.0, 0.16, ink));
  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor = vec4(gl_FragColor.rgb * light, mix(core, light, ink)) * alpha;
}`
