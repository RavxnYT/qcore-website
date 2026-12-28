import { COLOR, NOISE } from './common'

/**
 * Drawn pictures of the four branches, until there are real photos. Original artwork, inspired only by the address:
 * a coast highway, the sea, hills above a bay, a main street. The Qcore sign lights every one of them.
 *
 * p has the height 1 and its middle at 0. `sign` is the place (xy) and height (z) of the logo.
 */
export const BRANCH_ART = /* glsl */ `
uniform sampler2D uMark;
uniform vec3 uBrand, uInk;
/* Height and size of the sign on upright cards, where it has to fit above the name. */
uniform vec2 uPointer, uSign;
uniform float uTime, uTheme;
uniform int uOctaves;
${NOISE}
${COLOR}

/* x = the logo itself, y = its soft light. */
vec2 markAt(vec2 p, vec3 sign) { return texture2D(uMark, (p - sign.xy) / sign.z * 0.5 + 0.5).rg; }
vec3 themed(vec3 night, vec3 day) { return mix(night, day, uTheme); }

vec3 sky(vec2 p, float horizon) {
  float h = clamp((p.y - horizon) / (0.5 - horizon), 0.0, 1.0);
  vec3 night = mix(vec3(0.012, 0.034, 0.021), vec3(0.0022, 0.0052, 0.0036), pow(h, 0.55));
  night += LAMP * 0.05 * exp(-h * 9.0);
  vec3 day = mix(vec3(0.95, 0.89, 0.72), vec3(0.7, 0.85, 0.76), pow(h, 0.6));
  vec2 grid = p * 85.0;
  float star = step(0.985, hash(floor(grid))) * smoothstep(0.22, 0.0, length(fract(grid) - 0.5)) * (0.4 + hash(floor(grid) + 5.0));
  return themed(night + star * h * 0.3, day);
}
/* The lit logo with the light around it, or a dark sign on a wall by day. */
vec3 withSign(vec3 color, vec2 p, vec3 sign) {
  vec2 mark = markAt(p, sign);
  color += uBrand * mark.y * mark.y * 0.5 * (1.0 - uTheme);
  return mix(color, themed(uBrand, uInk), smoothstep(0.35, 0.65, mark.x));
}
/* Small lit windows. density 0 to 1. */
vec3 windows(vec2 p, vec2 cell, float density) {
  vec2 id = floor(p / cell), f = abs(fract(p / cell) - 0.5);
  float lit = step(1.0 - density, hash(id + 3.7));
  float shape = step(f.x, 0.27) * step(f.y, 0.3);
  return mix(LAMP, vec3(0.75, 1.0, 0.72), step(0.9, hash(id + 11.0))) * lit * shape * mix(0.75, 0.0, uTheme) * (0.35 + hash(id));
}

/* Lights of far houses: small, round and in groups like villages. */
vec3 village(vec2 p, float cell, float density) {
  vec2 id = floor(p / cell);
  vec2 f = fract(p / cell) - 0.5 + (vec2(hash(id + 1.3), hash(id + 8.1)) - 0.5) * 0.74;
  float group = smoothstep(0.42, 0.8, noise(id * 0.11 + 3.0));
  float lit = step(1.0 - density * group, hash(id + 3.7));
  return mix(LAMP, vec3(0.8, 1.0, 0.72), step(0.86, hash(id + 11.0))) * lit * smoothstep(0.2, 0.05, length(f)) * (0.3 + 1.1 * hash(id + 2.0)) * (1.0 - uTheme);
}

/* Every picture is its own small program (ART), so that none of them takes long to prepare. */
#if ART == 0
vec3 roadArt(vec2 p, vec3 sign, float left) {
  const float horizon = 0.09;
  /* A pole beside the road carries the sign. */
  float pole = step(abs(p.x - sign.x), 0.007) * step(p.y, sign.y - sign.z * 0.45) * step(-0.09, p.y);
  vec3 poleColor = themed(vec3(0.012, 0.03, 0.016), vec3(0.2, 0.28, 0.22));
  float ridge = horizon + 0.05 + 0.09 * fbm(vec2(p.x * 2.2 + 3.0, 1.0), uOctaves) * smoothstep(0.55, -0.5, p.x);
  /* One way out at the end: with an early return the compiler of Windows warns about an empty result (BUG-032). */
  vec3 color;
  if (p.y > horizon) {
    color = sky(p, horizon);
    if (p.y < ridge) color = themed(vec3(0.0045, 0.0105, 0.0075), vec3(0.48, 0.63, 0.53)) + village(p, 0.0085, 0.3);
  } else {
    float depth = horizon - p.y;
    float far = 1.0 / (depth + 0.004);
    float side = (p.x - left) * far + 0.12;
    float along = log(far + 1.0);
    float edge = smoothstep(1.62, 1.55, abs(side));
    color = mix(themed(vec3(0.0035, 0.0075, 0.005), vec3(0.62, 0.7, 0.55)), themed(vec3(0.0055, 0.008, 0.0068), vec3(0.4, 0.46, 0.43)), edge);
    float dash = step(fract(along * 7.0 + uTime * 0.7), 0.5) * smoothstep(0.03, 0.018, abs(abs(side) - 0.8));
    color += dash * edge * themed(vec3(0.07), vec3(0.4));
    /* Light of passing cars, drawn out like in a long exposure: white coming, red leaving. */
    for (int i = 0; i < 4; i++) {
      float n = float(i);
      float lane = 0.28 + 0.36 * n;
      float a = smoothstep(0.35, 0.95, noise(vec2(along * 1.6 - uTime * (0.55 + n * 0.12), n * 9.1)));
      float b = smoothstep(0.35, 0.95, noise(vec2(along * 1.6 + uTime * (0.7 + n * 0.1), n * 5.3 + 40.0)));
      float right = abs(side - lane), leftLane = abs(side + lane);
      color += vec3(1.0, 0.05, 0.02) * (smoothstep(0.045, 0.0, right) * 1.7 + 0.26 * exp(-right * 9.0)) * a * mix(1.0, 0.3, uTheme);
      color += vec3(1.0, 0.78, 0.45) * (smoothstep(0.045, 0.0, leftLane) * 1.8 + 0.28 * exp(-leftLane * 9.0)) * b * mix(1.0, 0.22, uTheme);
    }
    /* The wet road mirrors the sign. */
    float wet = markAt(vec2(p.x + (noise(vec2(p.x * 40.0, along * 30.0)) - 0.5) * 0.05, horizon + depth * 0.62), sign).y;
    color += uBrand * wet * 0.2 * (1.0 - uTheme);
  }
  return withSign(mix(color, poleColor, pole), p, sign);
}
#elif ART == 1
vec3 waterArt(vec2 p, vec3 sign) {
  const float horizon = 0.0;
  float coast = horizon + 0.012 + 0.055 * noise(vec2(p.x * 2.6 + 8.0, 4.0)) * smoothstep(-0.1, -0.75, p.x);
  vec3 color;
  if (p.y > horizon) {
    color = sky(p, horizon);
    if (p.y < coast) color = themed(vec3(0.004, 0.009, 0.0075), vec3(0.45, 0.6, 0.55)) + village(p, 0.0075, 0.6);
    color = withSign(color, p, sign);
  } else {
    float depth = horizon - p.y;
    float far = 1.0 / (depth + 0.03);
    float wave = noise(vec2(p.x * far * 1.1 + uTime * 0.12, far * 5.0 + uTime * 0.55));
    wave += 0.5 * noise(vec2(p.x * far * 2.6 - uTime * 0.3, far * 11.0 + uTime * 0.9));
    float swing = wave - 0.75;
    vec2 mirror = vec2(p.x + swing * (0.012 + depth * 0.26), horizon + depth * 0.82 + swing * 0.05);
    color = sky(mirror, horizon) * themed(vec3(0.75, 0.95, 1.05), vec3(0.62, 0.78, 0.76));
    vec2 mark = markAt(mirror, sign);
    color += uBrand * (mark.x * 0.62 + mark.y * mark.y * 0.6) * exp(-depth * 1.5) * (1.0 - uTheme);
    color = mix(color, uInk * 2.0, mark.x * 0.3 * uTheme);
    /* Lamps of the pier with long reflections. */
    float lamp = exp(-pow(abs(fract(p.x * 5.0 + swing * depth * 1.4) - 0.5) * 7.0, 2.0)) * step(0.45, hash(vec2(floor(p.x * 5.0), 2.0)));
    color += LAMP * lamp * exp(-depth * 11.0) * 0.32 * (1.0 - uTheme);
    color += smoothstep(1.02, 1.3, wave) * themed(uBrand * 0.05 + 0.008, vec3(0.2)) * smoothstep(0.0, 0.1, depth);
  }
  return color;
}
#elif ART == 2
vec3 hillsArt(vec2 p, vec3 sign) {
  vec3 color = sky(p, -0.1);
  for (int i = 0; i < 5; i++) {
    float n = float(i);
    vec2 q = p + vec2(uPointer.x * 0.006 * n, 0.0);
    float ridge = 0.19 - n * 0.125 + (fbm(vec2(q.x * (1.5 + n * 0.35) + n * 7.3, n), uOctaves) - 0.45) * 0.3;
    /* The sign stands on the third hill, so that hill reaches its foot. */
    if (i == 2) ridge = mix(ridge, sign.y - sign.z * 0.47, smoothstep(0.4, 0.08, abs(q.x - sign.x)));
    float inside = smoothstep(-0.0012, 0.0012, ridge - p.y);
    float close = n / 4.0;
    float below = ridge - p.y;
    vec3 hill = themed(mix(vec3(0.0085, 0.022, 0.016), vec3(0.0022, 0.0048, 0.0034), close), mix(vec3(0.62, 0.77, 0.66), vec3(0.24, 0.4, 0.28), close));
    /* Mist collects between the hills. */
    hill += themed(vec3(0.012, 0.03, 0.02), vec3(0.2, 0.2, 0.15)) * smoothstep(0.02, 0.2, below) * (1.0 - close);
    hill += village(q + vec2(0.0, n), 0.009 * (1.0 + close * 0.7), 0.36) * step(0.008, below) * smoothstep(0.3, 0.05, below);
    if (i >= 2) hill += uBrand * markAt(p, sign).y * 0.035 * (1.0 - uTheme);
    color = mix(color, hill, inside);
    if (i == 2) color = withSign(color, p, sign);
  }
  return color;
}
#else
/* One row of houses. x = 1 inside a house, y = its roof, z = number of the house. */
vec3 houses(float x, float width, float low, float high, float seed) {
  float id = floor(x / width);
  float roof = low + (high - low) * hash(vec2(id, seed));
  return vec3(step(0.03, fract(x / width)), roof, id);
}
vec3 streetArt(vec2 p, vec3 sign) {
  const float street = -0.17;
  vec3 color = sky(p, street);
  vec3 back = houses(p.x + 5.0 + uPointer.x * 0.004, 0.13, 0.04, 0.27, 1.0);
  if (p.y < back.y) color = themed(vec3(0.0065, 0.016, 0.0115), vec3(0.6, 0.74, 0.64)) + windows(p, vec2(0.0135, 0.018), 0.3) * 0.6;
  vec3 front = houses(p.x + 9.0 + uPointer.x * 0.008, 0.29, -0.06, 0.14, 7.0);
  if (p.y < front.y && front.x > 0.5) color = themed(vec3(0.003, 0.0068, 0.005), vec3(0.42, 0.56, 0.47)) + windows(p + 0.31, vec2(0.021, 0.029), 0.42);

  /* The house of the lounge: the sign, light bars like chevrons on both sides, and amber windows below. */
  vec2 h = p - vec2(sign.x, sign.y);
  float wide = sign.z * 0.98;
  if (abs(h.x) < wide && p.y < sign.y + sign.z * 0.68) {
    color = themed(vec3(0.0038, 0.0082, 0.006), vec3(0.8, 0.86, 0.78));
    float side = abs(h.x) - sign.z * 0.56;
    float bars = step(0.0, side) * step(side, sign.z * 0.3) * step(abs(h.y), sign.z * 0.3);
    float bar = smoothstep(0.32, 0.26, abs(fract((side - abs(h.y) * 0.62) / (sign.z * 0.12)) - 0.5));
    color = mix(color, themed(uBrand * 0.95, uInk * 3.0), bars * bar * 0.9);
    float window = step(abs(h.x), wide * 0.88) * step(street + 0.03, p.y) * step(p.y, sign.y - sign.z * 0.68) * step(abs(fract(h.x / (sign.z * 0.36)) - 0.5), 0.45);
    color = mix(color, themed(LAMP * 0.8, vec3(0.3, 0.36, 0.32)) * (0.6 + 0.5 * noise(p * vec2(26.0, 9.0))), window);
    color = withSign(color, p, sign);
  } else color += uBrand * pow(markAt(p, sign).y, 2.0) * 0.3 * (1.0 - uTheme);

  if (p.y < street) {
    float depth = street - p.y;
    color = themed(vec3(0.0045, 0.0078, 0.006), vec3(0.56, 0.62, 0.55));
    float shine = noise(vec2(p.x * 34.0, p.y * 160.0));
    float light = markAt(vec2(p.x + (shine - 0.5) * 0.06, street + depth * 0.95), sign).y;
    color += (uBrand * light * 0.35 + LAMP * exp(-abs(h.x) / wide * 1.5) * exp(-depth * 7.0) * 0.35 * (0.5 + shine)) * (1.0 - uTheme);
  }
  /* Street lamps. */
  float gap = 0.42;
  vec2 q = vec2((fract(p.x / gap + 0.18) - 0.5) * gap, p.y - (street + 0.2));
  float post = step(abs(q.x), 0.0028) * step(q.y, 0.0) * step(street - 0.012, p.y);
  color = mix(color, themed(vec3(0.012, 0.017, 0.012), vec3(0.18, 0.24, 0.2)), post);
  color += LAMP * (smoothstep(0.011, 0.005, length(q)) * 1.5 + 0.09 * exp(-length(q) * 17.0)) * (1.0 - uTheme * 0.95);
  float cone = smoothstep(0.42, 0.0, abs(q.x) / max(0.02, -q.y + 0.03)) * step(q.y, 0.0) * step(street, p.y);
  return color + LAMP * cone * 0.05 * (1.0 - uTheme);
}
#endif

vec3 branchArt(vec2 p, float aspect) {
  float wide = smoothstep(0.75, 1.3, aspect);
  vec3 sign = mix(vec3(0.0, uSign), vec3(aspect * 0.23, 0.21, 0.3), wide);
  p.x += uPointer.x * 0.004;
#if ART == 0
  return roadArt(p, sign, mix(-0.05, -aspect * 0.12, wide));
#elif ART == 1
  return waterArt(p, sign);
#elif ART == 2
  return hillsArt(p, sign);
#else
  return streetArt(p, sign);
#endif
}`
