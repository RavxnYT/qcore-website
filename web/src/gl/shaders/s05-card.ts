import { BRANCH_ART } from './branch-art'
import { LIQUID } from './s05-liquid'

export const cardVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`

/** Picture of one branch card: photo or drawn artwork, seen through water, with the cut corners of the site. */
export const cardFragment = /* glsl */ `
uniform vec2 uSize;
uniform vec3 uAccent;
uniform float uCut, uDim, uMode, uPixelRatio;
/* Height in CSS pixels below which the next card covers this one. */
uniform float uCoveredBelow;
uniform sampler2D uPhoto;
/* Width divided by height, 0 without a photo. */
uniform float uPhotoShape;
varying vec2 vUv;
${BRANCH_ART}
${LIQUID}

/* Distance to the outline in pixels, negative inside. The same shape as .cut in globals.css. */
float outline(vec2 q) {
  vec2 box = abs(q - uSize * 0.5) - uSize * 0.5;
  vec2 normal = normalize(vec2(0.6, 1.0));
  float topRight = dot(q - vec2(uSize.x - uCut, 0.0), vec2(normal.x, -normal.y));
  float bottomLeft = dot(q - vec2(uCut, uSize.y), vec2(-normal.x, normal.y));
  return max(max(box.x, box.y), max(topRight, bottomLeft));
}

void main() {
  if (gl_FragCoord.y < uCoveredBelow * uPixelRatio) discard;
  float edge = outline(vec2(vUv.x, 1.0 - vUv.y) * uSize);
  float soft = max(fwidth(edge), 0.75);
  float alpha = 1.0 - smoothstep(-soft, 0.0, edge);
  if (alpha <= 0.0) discard;

  vec3 water = liquid(vUv);
  vec2 uv = vUv + water.xy;
  float aspect = uSize.x / uSize.y;
  vec3 color;
  if (uPhotoShape > 0.0) {
    vec2 fit = vec2(min(1.0, aspect / uPhotoShape), min(1.0, uPhotoShape / aspect));
    color = texture2D(uPhoto, (uv - 0.5) * fit + 0.5).rgb;
  } else color = branchArt((uv - 0.5) * vec2(aspect, 1.0), aspect);

  /* Only the bright side of a wave shows. */
  color += max(water.z, 0.0) * (uBrand * 0.1 + 0.06);
  /* The edge of a card is a thin strip of the lounge lighting. */
  vec3 led = uMode > 1.5 ? hueTurn(uAccent, uMode < 2.5 ? vUv.x - uTime * 0.125 : uPointer.x * 0.5) : uAccent;
  color = mix(color, led * 0.42, smoothstep(-1.6 - soft, -1.6, edge) * 0.8);
  gl_FragColor = vec4(max(color, 0.0) * uDim, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`
