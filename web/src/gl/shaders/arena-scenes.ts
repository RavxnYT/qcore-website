/** The five pictures of C6. Each defines arena(p, wide): p has the height 1 and its middle at 0, wide is the width. */

/** Desert town in the last sun: towers, a gate, crates, smoke. */
export const SAND = /* glsl */ `
float gate(vec2 p, vec2 centre, float w, float h) {
  vec2 q = p - centre;
  return max(rect(q, vec2(0.0, h * 0.5), vec2(w, h * 0.5)), disc(q, vec2(0.0, h), w));
}
vec3 arena(vec2 p, float wide) {
  float ground = -0.19;
  vec2 sun = vec2(wide * 0.2, 0.13);
  vec2 far = layer(p, 1.0);
  float glow = length(far - sun);
  float h = clamp((p.y - ground) / 0.7, 0.0, 1.0);
  vec3 haze = themed(vec3(0.5, 0.2, 0.055), vec3(1.0, 0.86, 0.62));
  vec3 color = mix(haze, themed(vec3(0.05, 0.026, 0.026), vec3(0.6, 0.76, 0.84)), pow(h, 0.6));
  color += themed(vec3(1.0, 0.42, 0.1), vec3(1.0, 0.9, 0.6)) * (0.55 * exp(-glow * 4.5) + 1.6 * smoothstep(0.066, 0.06, glow));

  /* Two rows of towers. The air between them is full of dust. */
  for (int i = 0; i < 2; i++) {
    float n = float(i);
    vec2 q = layer(p, 0.85 - n * 0.25);
    float cell = 0.17 + n * 0.11;
    float id = floor(q.x / cell), f = fract(q.x / cell);
    float top = ground + 0.1 + (0.21 + n * 0.06) * hash(vec2(id, 4.0 + n)) + step(fract(f * 5.0), 0.5) * 0.013;
    float inside = smoothstep(0.002, 0.0, q.y - top) * step(0.05, f);
    vec3 wall = mix(themed(vec3(0.115, 0.05, 0.026), vec3(0.8, 0.62, 0.42)), haze, 0.62 - n * 0.32);
    wall *= 0.86 + 0.28 * smoothstep(0.2, 0.95, f) + 0.07 * (noise(q * 90.0) - 0.5);
    float hole = gate(vec2(f * cell, q.y), vec2(cell * 0.5, top - 0.085), 0.011 + n * 0.005, 0.026 + n * 0.012);
    color = mix(color, mix(wall, wall * 0.35, hole), inside);
  }
  /* The gate in front, with the light of the street behind it. */
  vec2 near = layer(p, 0.22);
  float wallTop = 0.12 + 0.012 * step(0.5, fract(near.x * 13.0));
  float side = -wide * 0.5 + 0.0;
  float wall = smoothstep(0.002, 0.0, near.y - wallTop) * smoothstep(0.0, 0.003, wide * 0.02 - near.x) * step(ground - 0.05, near.y);
  float open = gate(near, vec2(-wide * 0.2, ground - 0.05), 0.085, 0.17);
  vec3 stone = themed(vec3(0.052, 0.025, 0.015), vec3(0.72, 0.53, 0.35)) * (0.8 + 0.3 * noise(near * vec2(22.0, 30.0)));
  stone *= 1.0 - 0.35 * step(0.93, fract(near.y * 15.0)) - 0.25 * step(0.95, fract(near.x * 9.0 + 0.5 * floor(near.y * 15.0)));
  color = mix(color, stone, wall * (1.0 - open));

  /* Sand with long shadows that point away from the sun. */
  if (p.y < ground) {
    float d = ground - p.y;
    vec2 q = layer(p, clamp(0.8 - d * 3.0, 0.0, 1.0));
    float along = (q.x - sun.x) / (d + 0.12);
    vec3 sand = mix(haze, themed(vec3(0.17, 0.075, 0.03), vec3(0.93, 0.77, 0.54)), smoothstep(0.0, 0.16, d));
    sand *= 0.78 + 0.35 * noise(vec2(along * 5.0, 3.0)) + 0.1 * noise(vec2(q.x / (d + 0.05) * 9.0, 40.0 / (d + 0.12)));
    color = sand + themed(vec3(0.6, 0.25, 0.06), vec3(0.1)) * exp(-abs(along) * 1.8) * 0.5;
  }
  /* Crates. */
  for (int i = 0; i < 3; i++) {
    float n = float(i);
    vec2 c = vec2(wide * 0.31 + (n < 1.5 ? n * 0.115 : 0.052), ground - 0.085 + step(1.5, n) * 0.1);
    vec2 q = layer(p, 0.1);
    float b = rect(q, c, vec2(0.052, 0.05));
    vec2 l = (q - c) / 0.05;
    float plank = step(0.8, max(abs(l.x), abs(l.y))) + step(abs(abs(l.x) - abs(l.y)), 0.13);
    vec3 wood = themed(vec3(0.075, 0.035, 0.016), vec3(0.66, 0.45, 0.27)) * (0.75 + 0.5 * min(plank, 1.0)) * (0.8 + 0.25 * l.y);
    color = mix(color, wood, b);
  }
  /* Smoke rolls through the street. */
  vec2 s = layer(p, 0.05) * vec2(2.0, 2.9) + vec2(-uTime * 0.045, 0.0);
  float place = exp(-pow((p.x - wide * 0.07) / (wide * 0.21), 2.0)) * smoothstep(0.17, -0.28, p.y);
  float smoke = place < 0.002 ? 0.0 : fbm(s + 1.6 * vec2(noise(s * 1.7 + uTime * 0.05), noise(s * 1.7 + 9.0)), uOctaves);
  float amount = smoothstep(0.3, 0.75, smoke) * place;
  color = mix(color, themed(vec3(0.36, 0.2, 0.115), vec3(0.98, 0.93, 0.85)) * (0.62 + 0.75 * smoke), amount * 0.93);
  return color + themed(vec3(1.0, 0.55, 0.2), vec3(0.3, 0.25, 0.1)) * motes(layer(p, 0.0) + vec2(uTime * 0.012, 0.0), 0.062, 0.3) * 0.6;
}`

/** A river between a green and a red kingdom. */
export const RIVER = /* glsl */ `
/* Row of trees. x = 1 inside a tree. burnt: thin and bare instead of full. */
float trees(vec2 p, float cell, float base, float size, float seed, float burnt) {
  float result = 0.0;
  for (int k = -1; k <= 1; k++) {
    float id = floor(p.x / cell) + float(k);
    float r = hash(vec2(id, seed));
    vec2 q = vec2(p.x - (id + 0.5 + (r - 0.5) * 0.6) * cell, p.y - base);
    float h = size * (0.55 + 0.7 * hash(vec2(id, seed + 3.0)));
    float up = q.y / h;
    float teeth = 0.7 + 0.3 * abs(fract(up * 6.0) * 2.0 - 1.0);
    float full = h * 0.27 * (1.0 - up) * teeth;
    float bare = h * (0.018 + 0.03 * (1.0 - up)) + h * 0.16 * pow(1.0 - abs(fract(up * 4.0 + r) * 2.0 - 1.0), 14.0) * (1.0 - up);
    float half1 = mix(full, bare, burnt);
    result = max(result, smoothstep(0.0025, 0.0, abs(q.x) - half1) * step(0.0, up) * step(up, 1.0));
  }
  return max(result, smoothstep(0.002, 0.0, p.y - base));
}
vec3 arena(vec2 p, float wide) {
  float horizon = -0.03;
  vec2 far = layer(p, 1.0);
  /* 0 = green side, 1 = red side. */
  float side = smoothstep(-0.14, 0.14, far.x);
  vec3 green = themed(vec3(0.012, 0.1, 0.062), vec3(0.62, 0.86, 0.72)), red = themed(vec3(0.17, 0.026, 0.014), vec3(0.97, 0.7, 0.6));
  float h = clamp((p.y - horizon) / 0.55, 0.0, 1.0);
  vec3 mood = mix(green, red, side);
  vec3 color = mix(mood * 1.7, themed(mood * 0.16 + 0.003, mix(mood, vec3(0.93), 0.45)), pow(h, 0.55));
  color += mix(green, red, side) * themed(vec3(1.6), vec3(0.08)) * fbm(vec2(far.x * 2.2 + uTime * 0.012, p.y * 5.0), uOctaves) * (1.0 - h) * 0.6;
  /* Far mountains on both sides leave the valley open. */
  float ridge = horizon + 0.34 * pow(clamp(abs(far.x) / (wide * 0.5), 0.0, 1.0), 1.25) * (0.55 + 0.65 * fbm(vec2(far.x * 3.4 + 2.0, 1.0), uOctaves));
  color = mix(color, mood * themed(vec3(0.42), vec3(0.8)), smoothstep(0.003, 0.0, p.y - ridge));

  /* The river winds to the horizon and mirrors the sky of both sides. */
  float d = max(horizon - p.y, 0.0);
  float near = 1.0 / (d + 0.045);
  vec2 g = layer(p, clamp(0.95 - d * 2.3, 0.0, 1.0));
  float bend = sin(near * 0.42 + 0.6) * 0.085 * smoothstep(0.0, 0.1, d);
  float bank = 0.016 + d * 0.62;
  float across = (g.x - bend) / bank;
  if (p.y < horizon) {
    float s = smoothstep(-0.05, 0.05, g.x - bend);
    vec3 land = mix(themed(vec3(0.007, 0.036, 0.02), vec3(0.42, 0.62, 0.42)), themed(vec3(0.042, 0.011, 0.007), vec3(0.7, 0.45, 0.36)), s);
    land *= 0.7 + 0.6 * noise(vec2(g.x * near * 3.0, near * 8.0));
    /* Glowing cracks on the red side, flowers on the green side. */
    float crack = smoothstep(0.045, 0.0, abs(noise(vec2(g.x * near * 1.7, near * 3.2)) - 0.5));
    land += s * vec3(1.0, 0.2, 0.03) * crack * themed(vec3(0.42), vec3(0.18)) * smoothstep(0.02, 0.2, d);
    land += (1.0 - s) * vec3(0.3, 1.0, 0.5) * step(0.975, hash(floor(vec2(g.x * near * 26.0, near * 34.0)))) * themed(vec3(0.3), vec3(0.2));
    float ripple = noise(vec2(across * 5.0 + uTime * 0.12, near * 7.0 - uTime * 0.7)) + 0.5 * noise(vec2(across * 11.0, near * 17.0 - uTime * 1.3));
    vec3 water = mix(green, red, smoothstep(-0.7, 0.7, across + (ripple - 0.75) * 0.9)) * themed(vec3(1.3), vec3(0.95)) + themed(vec3(0.0, 0.035, 0.05), vec3(0.02, 0.08, 0.1));
    water += smoothstep(1.03, 1.3, ripple) * themed(vec3(0.12, 0.3, 0.3), vec3(0.3));
    color = mix(land, water, smoothstep(1.0, 0.96, abs(across)));
  }
  /* Forests on both banks, each row nearer and darker. */
  for (int i = 0; i < 3; i++) {
    float n = float(i);
    vec2 q = layer(p, 0.75 - n * 0.33);
    float s = step(0.0, q.x);
    float out1 = abs(q.x) - (0.1 + n * 0.17);
    float base = horizon - 0.012 - n * 0.085 - 0.05 * n * smoothstep(0.0, 0.3, out1);
    float rise = p.y - base;
    if (out1 < 0.0 || rise > (0.13 + n * 0.12) * 1.26 || rise < -0.05 - n * 0.04) continue;
    float tree = trees(q, 0.055 + n * 0.05, base, 0.13 + n * 0.12, n * 7.0 + s * 3.0, s) * smoothstep(0.0, 0.03, out1);
    /* The forest ends at the ground, or it would cover the river bank below it. */
    tree *= smoothstep(-0.05 - n * 0.04, -0.01, p.y - base);
    vec3 dark = mix(themed(vec3(0.006, 0.034, 0.02), vec3(0.2, 0.42, 0.28)), themed(vec3(0.036, 0.009, 0.007), vec3(0.42, 0.21, 0.17)), s);
    color = mix(color, mix(dark, mood * themed(vec3(0.7), vec3(0.95)), 0.55 - n * 0.27), tree);
  }
  /* Mist lies on the water. */
  float lies = exp(-pow((p.y - horizon + 0.05) / 0.085, 2.0));
  float mist = lies < 0.002 ? 0.0 : fbm(vec2(p.x * 2.4 - uTime * 0.03, p.y * 9.0 + uTime * 0.02), uOctaves) * lies;
  color += mix(green, red, side) * themed(vec3(2.6), vec3(0.25)) * mist;
  float sparks = motes(layer(p, 0.0) - vec2(0.0, uTime * 0.018), 0.058, 0.26);
  return color + mix(vec3(0.3, 1.0, 0.6), vec3(1.0, 0.35, 0.08), step(0.0, p.x)) * sparks * themed(vec3(0.6), vec3(0.15));
}`

/** Blue magic in an old ruin: rings of light, crystals, columns. */
export const MAGIC = /* glsl */ `
/* A ring with marks, like an old clock of light. */
float ring(vec2 q, float radius, float width, float marks, float turn) {
  float r = length(q), a = atan(q.y, q.x) / 6.28318 + 0.5 + turn;
  float line = smoothstep(width, 0.0, abs(r - radius));
  float tick = step(fract(a * marks), 0.16) * smoothstep(width * 3.5, 0.0, abs(r - radius - 0.014));
  return line + tick * 0.8;
}
float crystal(vec2 q, float size) {
  q = abs(q);
  return smoothstep(0.003, 0.0, q.x * 2.1 + q.y - size);
}
vec3 arena(vec2 p, float wide) {
  vec2 centre = vec2(wide * mix(0.17, 0.0, uTall), mix(0.09, 0.15, uTall));
  vec2 far = layer(p, 0.95) - centre;
  /* Haze that folds into itself. */
  vec2 w = layer(p, 0.8) * 2.3;
  float a = fbm(w + vec2(uTime * 0.03, -uTime * 0.02), uOctaves);
  float b = fbm(w * 1.4 + a * 2.4 + 5.0, uOctaves);
  vec3 deep = themed(vec3(0.004, 0.011, 0.045), vec3(0.72, 0.84, 0.97)), blue = themed(vec3(0.014, 0.115, 0.36), vec3(0.45, 0.72, 0.98)), violet = themed(vec3(0.115, 0.04, 0.33), vec3(0.76, 0.68, 0.98));
  vec3 color = mix(deep, blue, smoothstep(0.25, 0.8, b));
  color = mix(color, violet, smoothstep(0.45, 0.85, a) * 0.65);
  float r = length(far);
  vec3 light = themed(vec3(0.3, 0.85, 1.0), vec3(0.05, 0.36, 0.78));
  color += light * themed(vec3(0.42), vec3(0.0)) * exp(-r * 4.2);
  color = mix(color, vec3(1.0), uTheme * 0.55 * exp(-r * 3.6));

  /* Rings around the source, and a beam from it. */
  float rings = ring(far, 0.255, 0.0032, 48.0, uTime * 0.006) + 0.75 * ring(far, 0.19, 0.0026, 12.0, -uTime * 0.011) + 0.5 * ring(far, 0.31, 0.0018, 6.0, uTime * 0.004);
  float six = max(abs(far.x) * 0.866 + abs(far.y) * 0.5, abs(far.y));
  rings += 0.9 * smoothstep(0.003, 0.0, abs(six - 0.135));
  color = mix(color, color + light, clamp(rings, 0.0, 1.0) * themed(vec3(0.8), vec3(0.0)));
  color = mix(color, light, clamp(rings, 0.0, 1.0) * uTheme * 0.6);
  float beam = exp(-abs(far.x) * 26.0) * (0.55 + 0.45 * noise(vec2(far.x * 60.0, p.y * 3.0 - uTime * 0.5))) * smoothstep(-0.45, 0.1, p.y + 0.3);
  color += light * beam * themed(vec3(0.5), vec3(0.06));

  /* Crystals float around the light. */
  for (int i = 0; i < 6; i++) {
    float n = float(i);
    float turn = n * 1.047 + uTime * 0.05;
    vec2 at = vec2(cos(turn) * (0.36 + 0.05 * sin(n * 2.3)), sin(turn) * 0.23 + sin(uTime * 0.5 + n * 1.9) * 0.012);
    vec2 q = layer(p, 0.7) - centre - at;
    float size = 0.03 + 0.016 * hash(vec2(n, 2.0));
    float c = crystal(q, size);
    vec3 face = light * (q.x > 0.0 ? 0.35 : 0.8) * themed(vec3(1.1), vec3(1.0)) + (q.y > 0.0 ? 0.08 : 0.0);
    color = mix(color, face, c) + light * exp(-length(q) * 32.0) * themed(vec3(0.24), vec3(0.0));
  }
  /* Broken columns left and right, lit from the middle. */
  for (int i = 0; i < 2; i++) {
    float n = float(i);
    vec2 q = layer(p, 0.4 - n * 0.32);
    float cell = 0.34 + n * 0.3;
    float id = floor(q.x / cell + 0.5), x = q.x - id * cell;
    float top = -0.16 + 0.5 * hash(vec2(id, 8.0 + n)) - n * 0.05 + 0.02 * noise(vec2(q.x * 70.0, id));
    float half1 = 0.036 + n * 0.02;
    float keep = smoothstep(0.1, 0.22, abs(q.x - centre.x) - n * 0.08);
    float column = smoothstep(0.002, 0.0, abs(x) - half1) * smoothstep(0.002, 0.0, q.y - top) * keep;
    float cap = rect(vec2(x, q.y), vec2(0.0, top - 0.012), vec2(half1 * 1.35, 0.013)) * step(0.45, hash(vec2(id, 8.0 + n))) * keep;
    float groove = 0.75 + 0.25 * sin(x / half1 * 14.0);
    float toLight = smoothstep(-1.0, 1.0, -x / half1 * sign(q.x - centre.x));
    vec3 stone = mix(themed(vec3(0.004, 0.009, 0.026), vec3(0.42, 0.52, 0.66)), light * themed(vec3(0.24), vec3(0.8)) + themed(vec3(0.0), vec3(0.2)), toLight * 0.65) * groove;
    color = mix(color, mix(stone, blue, 0.35 - n * 0.3), max(column, cap));
  }
  /* The floor mirrors the light. */
  float d = max(-0.31 - p.y, 0.0);
  float ground = smoothstep(0.0, 0.004, d);
  vec3 floor1 = themed(vec3(0.003, 0.01, 0.03), vec3(0.6, 0.72, 0.86)) + light * themed(vec3(0.5), vec3(0.06)) * exp(-pow((p.x - centre.x) / (0.12 + d * 1.6), 2.0)) * (0.35 + 0.65 * noise(vec2(p.x * 30.0, 60.0 / (d + 0.1)))) * exp(-d * 5.0);
  color = mix(color, floor1, ground);
  return color + light * motes(layer(p, 0.0) - vec2(0.0, uTime * 0.025), 0.055, 0.34) * themed(vec3(0.7), vec3(0.0));
}`

/** Green hills under an open sky, and a wall of storm that comes closer. */
export const STORM = /* glsl */ `
/* Round clouds with a bright top and a soft shade below. */
vec4 clouds(vec2 q, float seed) {
  float c = fbm(q + seed, uOctaves), up = fbm(q + seed + vec2(0.07, 0.17), uOctaves);
  float a = smoothstep(0.47, 0.6, c);
  return vec4(vec3(clamp(0.5 + (c - up) * 3.2, 0.0, 1.0)), a);
}
vec3 arena(vec2 p, float wide) {
  float h = clamp((p.y + 0.2) / 0.7, 0.0, 1.0);
  vec3 color = mix(themed(vec3(0.16, 0.2, 0.4), vec3(0.8, 0.94, 1.0)), themed(vec3(0.012, 0.03, 0.115), vec3(0.26, 0.6, 0.95)), pow(h, 0.75));
  vec2 sun = vec2(-wide * 0.27, 0.21);
  color += themed(vec3(0.75, 0.6, 0.85), vec3(1.0, 0.95, 0.7)) * (0.3 * exp(-length(layer(p, 1.0) - sun) * 6.0) + smoothstep(0.047, 0.043, length(layer(p, 1.0) - sun)));
  /* Here and below: nothing is calculated where it cannot be seen. */
  if (p.y > -0.12)
  for (int i = 0; i < 2; i++) {
    float n = float(i);
    vec2 q = layer(p, 0.92 - n * 0.16);
    vec4 c = clouds(vec2(q.x * (2.1 - n * 0.6) + uTime * (0.008 + n * 0.006), q.y * (4.4 - n)), n * 13.0);
    float where = smoothstep(-0.12, 0.1, p.y) * (0.75 + 0.25 * n);
    color = mix(color, mix(themed(vec3(0.09, 0.1, 0.25), vec3(0.72, 0.82, 0.95)), themed(vec3(0.33, 0.3, 0.52), vec3(1.0)), c.r), c.a * where);
  }
  /* The storm: a curtain that bends, with slow light inside. It never flashes (plan 17). */
  vec2 s = layer(p, 0.55);
  float front = wide * mix(0.23, 0.2, uTall) + 0.05 * sin(s.y * 5.0 + 1.0) + 0.028 * fbm(vec2(s.y * 7.0, uTime * 0.12), 2);
  float inside = smoothstep(0.0, 0.012, s.x - front);
  float swirl = s.x > front - 0.06 ? fbm(vec2((s.x - front) * 5.0 - uTime * 0.06, s.y * 3.4 + uTime * 0.05), uOctaves) : 0.0;
  vec3 purple = mix(themed(vec3(0.05, 0.012, 0.155), vec3(0.42, 0.26, 0.78)), themed(vec3(0.3, 0.075, 0.6), vec3(0.72, 0.52, 0.99)), smoothstep(0.25, 0.75, swirl));
  float vein = s.x < front - 0.06 ? 0.0 : smoothstep(0.028, 0.0, abs(noise(vec2(s.x * 6.0 + swirl * 2.0, s.y * 9.0 - uTime * 0.12)) - 0.5));
  purple += vec3(0.75, 0.55, 1.0) * vein * (0.1 + 0.08 * sin(uTime * 0.7 + s.y * 6.0));
  color = mix(color, purple, inside * 0.86);
  color += vec3(0.62, 0.36, 1.0) * exp(-abs(s.x - front) * 34.0) * themed(vec3(0.75), vec3(0.35));

  /* Hills, the near ones brighter, with round trees. */
  for (int i = 0; i < 4; i++) {
    float n = float(i);
    vec2 q = layer(p, 0.72 - n * 0.2);
    if (q.y > 0.075 - n * 0.04) continue;
    float ridge = -0.09 - n * 0.075 + 0.055 * sin(q.x * (2.6 - n * 0.3) + n * 2.1) + 0.03 * sin(q.x * 5.3 + n * 4.0);
    float inside1 = smoothstep(0.002, 0.0, q.y - ridge);
    float below = ridge - q.y;
    vec3 grass = mix(themed(vec3(0.05, 0.11, 0.17), vec3(0.6, 0.84, 0.66)), themed(vec3(0.016, 0.088, 0.036), vec3(0.36, 0.74, 0.27)), n / 3.0);
    grass *= 0.72 + 0.45 * exp(-below * 13.0) + 0.1 * noise(vec2(q.x * 26.0, below * 60.0));
    grass = mix(grass, purple * themed(vec3(0.55), vec3(0.8)), smoothstep(front - 0.05, front + 0.12, s.x) * 0.72);
    /* Trees stand on the ridge of the hill. */
    float cell = 0.12 + n * 0.05;
    float id = floor(q.x / cell);
    float r = hash(vec2(id, n + 2.0));
    vec2 foot = vec2((id + 0.3 + 0.4 * r) * cell, 0.0);
    foot.y = -0.09 - n * 0.075 + 0.055 * sin(foot.x * (2.6 - n * 0.3) + n * 2.1) + 0.03 * sin(foot.x * 5.3 + n * 4.0);
    float size = (0.017 + n * 0.0085) * (0.7 + 0.6 * r) * step(0.38, r);
    vec2 t = q - foot - vec2(0.0, size * 1.75);
    float crown = max(disc(t, vec2(0.0), size), max(disc(t, vec2(size * 0.75, -size * 0.35), size * 0.72), disc(t, vec2(-size * 0.75, -size * 0.3), size * 0.68)));
    float trunk = rect(q, foot + vec2(0.0, size * 0.5), vec2(size * 0.13, size * 0.7));
    vec3 leaf = grass * themed(vec3(0.62), vec3(0.66)) * (1.0 + 0.55 * smoothstep(-size, size, t.y - t.x * 0.6));
    color = mix(color, themed(vec3(0.03, 0.02, 0.03), vec3(0.42, 0.3, 0.22)), trunk * step(0.001, size));
    color = mix(color, leaf, crown * step(0.001, size));
    color = mix(color, grass, inside1);
  }
  return color;
}`

/** A wide field, a crate that has landed, and its smoke that everybody can see. */
export const FIELD = /* glsl */ `
vec3 arena(vec2 p, float wide) {
  float horizon = -0.07;
  float h = clamp((p.y - horizon) / 0.57, 0.0, 1.0);
  vec2 far = layer(p, 1.0);
  vec3 haze = themed(vec3(0.17, 0.165, 0.12), vec3(0.95, 0.94, 0.87));
  vec3 color = mix(haze, themed(vec3(0.03, 0.038, 0.045), vec3(0.66, 0.76, 0.82)), pow(h, 0.7));
  float cover = fbm(vec2(far.x * 1.5 + uTime * 0.01, p.y * 6.0), uOctaves);
  color = mix(color, themed(vec3(0.1, 0.105, 0.1), vec3(0.98, 0.98, 0.96)), smoothstep(0.42, 0.8, cover) * 0.6 * smoothstep(0.0, 0.25, h));
  color += themed(vec3(0.4, 0.26, 0.1), vec3(0.14, 0.12, 0.04)) * exp(-length((far - vec2(-wide * 0.22, horizon + 0.05)) * vec2(1.0, 2.6)) * 4.2);
  /* Low hills and a few roofs on the horizon. */
  for (int i = 0; i < 2; i++) {
    float n = float(i);
    vec2 q = layer(p, 0.97 - n * 0.09);
    float ridge = horizon + 0.012 + (0.085 - n * 0.045) * fbm(vec2(q.x * (2.0 + n * 1.3) + n * 9.0 + 3.0, 2.0), uOctaves);
    color = mix(color, mix(haze, themed(vec3(0.028, 0.034, 0.026), vec3(0.48, 0.55, 0.46)), 0.42 + n * 0.3), smoothstep(0.002, 0.0, q.y - ridge));
  }
  vec2 v = layer(p, 0.8);
  for (int i = 0; i < 5; i++) {
    float n = float(i);
    vec2 c = vec2(-wide * 0.1 + n * 0.062 + 0.02 * hash(vec2(n, 1.0)), horizon + 0.005);
    float w = 0.013 + 0.008 * hash(vec2(n, 5.0)), t = 0.013 + 0.012 * hash(vec2(n, 9.0));
    float house = max(rect(v, c + vec2(0.0, t * 0.5), vec2(w, t * 0.5)), smoothstep(0.002, 0.0, abs(v.x - c.x) * 0.75 + (v.y - c.y - t) - w * 0.8) * step(c.y + t, v.y));
    color = mix(color, themed(vec3(0.02, 0.022, 0.019), vec3(0.42, 0.43, 0.38)), house);
  }
  /* The field: wind draws waves into the grass. */
  float d = max(horizon - p.y, 0.0);
  float near = 1.0 / (d + 0.03);
  if (p.y < horizon) {
    vec2 g = vec2(layer(p, clamp(0.85 - d * 2.4, 0.0, 1.0)).x * near, near);
    float wind = noise(vec2(g.x * 0.55 - uTime * 0.35, g.y * 1.1)) * 0.65 + noise(vec2(g.x * 1.7 - uTime * 0.6, g.y * 2.6)) * 0.35;
    float blades = noise(vec2(g.x * 24.0, g.y * 3.0)) * smoothstep(0.02, 0.2, d);
    vec3 grass = mix(themed(vec3(0.045, 0.043, 0.018), vec3(0.6, 0.56, 0.3)), themed(vec3(0.15, 0.13, 0.05), vec3(0.93, 0.85, 0.55)), smoothstep(0.3, 0.72, wind));
    grass *= 0.68 + 0.5 * blades;
    /* Two tracks of a car lead to the horizon. */
    float track = smoothstep(0.045, 0.02, abs(abs(g.x + 1.2 + 0.4 * sin(near * 0.25)) - 0.24));
    grass = mix(grass, themed(vec3(0.05, 0.038, 0.022), vec3(0.66, 0.54, 0.38)), track * 0.7);
    color = mix(haze * themed(vec3(0.7), vec3(0.95)), grass, smoothstep(0.0, 0.05, d));
  }
  /* The smoke rises straight, then the wind takes it. */
  vec2 q = layer(p, 0.32);
  vec2 crate = vec2(wide * mix(0.22, 0.12, uTall), horizon - 0.105);
  float up = (q.y - crate.y - 0.03) / 0.62;
  float bend = 0.3 * pow(max(up, 0.0), 1.9) + 0.022 * sin(up * 9.0 - uTime * 0.6);
  float width = 0.017 + 0.125 * pow(max(up, 0.0), 0.85);
  vec2 s = vec2((q.x - crate.x - bend) / width, up * 5.5 - uTime * 0.32);
  float puff = up < 0.0 || up > 1.15 || abs(s.x) > 1.7 ? 0.0 : fbm(s * vec2(1.1, 1.5) + 3.0, uOctaves);
  float column = smoothstep(1.0, 0.25, abs(s.x) + (0.5 - puff) * 1.3) * step(0.0, up) * smoothstep(1.15, 0.5, up);
  vec3 smoke = mix(themed(vec3(0.24, 0.018, 0.012), vec3(0.78, 0.16, 0.13)), themed(vec3(0.62, 0.075, 0.04), vec3(1.0, 0.48, 0.4)), clamp(puff * 1.35 - s.x * 0.22, 0.0, 1.0));
  color = mix(color, smoke, column * 0.92);
  /* The crate with its straps, and the canopy that lies beside it. */
  vec2 l = q - crate;
  float shade = exp(-pow(l.x / 0.075, 2.0) - pow((l.y + 0.032) / 0.011, 2.0));
  color *= 1.0 - 0.6 * shade;
  float cloth = smoothstep(0.003, 0.0, length((l - vec2(0.105, -0.022)) * vec2(0.42, 1.0)) - 0.022 - 0.004 * noise(vec2(l.x * 90.0, 1.0))) * step(-0.034, l.y);
  color = mix(color, themed(vec3(0.1, 0.1, 0.085), vec3(0.86, 0.85, 0.78)) * (0.7 + 0.5 * fract(l.x * 38.0)), cloth);
  float box1 = rect(l, vec2(0.0), vec2(0.042, 0.03));
  float strap = step(abs(abs(l.x) - 0.021), 0.0035) + step(abs(l.y - 0.021), 0.003);
  color = mix(color, mix(themed(vec3(0.024, 0.045, 0.07), vec3(0.24, 0.38, 0.52)), themed(vec3(0.17, 0.14, 0.07), vec3(0.86, 0.76, 0.5)), min(strap, 1.0)) * (0.75 + 9.0 * max(l.y, 0.0)), box1);
  /* Grass in front of everything. */
  float tall = -0.43 + 0.035 * noise(vec2(p.x * 9.0, 2.0)) + 0.05 * pow(noise(vec2(layer(p, 0.0).x * 95.0 + sin(uTime + p.x * 5.0) * 0.6, 4.0)), 2.0);
  return mix(color, themed(vec3(0.02, 0.019, 0.009), vec3(0.46, 0.42, 0.2)), smoothstep(0.004, 0.0, p.y - tall));
}`
