(()=>{"use strict";(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,56962,a=>{a.s(["F",0,["road","water","hills","street"],"O",0,["sand","river","magic","storm","field"]])},1504,a=>{var b=a.i(86083),c=a.i(5480),d=a.i(71832),e=a.i(88177),f=a.i(56962),g=a.i(3297),h=a.i(46296),i=a.i(52e3);let j=`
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
  vec3 haze = vec3(0.5, 0.2, 0.055);
  vec3 color = mix(haze, vec3(0.05, 0.026, 0.026), pow(h, 0.6));
  color += vec3(1.0, 0.42, 0.1) * (0.55 * exp(-glow * 4.5) + 1.6 * smoothstep(0.066, 0.06, glow));

  /* Two rows of towers. The air between them is full of dust. */
  for (int i = 0; i < 2; i++) {
    float n = float(i);
    vec2 q = layer(p, 0.85 - n * 0.25);
    float cell = 0.17 + n * 0.11;
    float id = floor(q.x / cell), f = fract(q.x / cell);
    float top = ground + 0.1 + (0.21 + n * 0.06) * hash(vec2(id, 4.0 + n)) + step(fract(f * 5.0), 0.5) * 0.013;
    float inside = smoothstep(0.002, 0.0, q.y - top) * step(0.05, f);
    vec3 wall = mix(vec3(0.115, 0.05, 0.026), haze, 0.62 - n * 0.32);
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
  vec3 stone = vec3(0.052, 0.025, 0.015) * (0.8 + 0.3 * noise(near * vec2(22.0, 30.0)));
  stone *= 1.0 - 0.35 * step(0.93, fract(near.y * 15.0)) - 0.25 * step(0.95, fract(near.x * 9.0 + 0.5 * floor(near.y * 15.0)));
  color = mix(color, stone, wall * (1.0 - open));

  /* Sand with long shadows that point away from the sun. */
  if (p.y < ground) {
    float d = ground - p.y;
    vec2 q = layer(p, clamp(0.8 - d * 3.0, 0.0, 1.0));
    float along = (q.x - sun.x) / (d + 0.12);
    vec3 sand = mix(haze, vec3(0.17, 0.075, 0.03), smoothstep(0.0, 0.16, d));
    sand *= 0.78 + 0.35 * noise(vec2(along * 5.0, 3.0)) + 0.1 * noise(vec2(q.x / (d + 0.05) * 9.0, 40.0 / (d + 0.12)));
    color = sand + vec3(0.6, 0.25, 0.06) * exp(-abs(along) * 1.8) * 0.5;
  }
  /* Crates. */
  for (int i = 0; i < 3; i++) {
    float n = float(i);
    vec2 c = vec2(wide * 0.31 + (n < 1.5 ? n * 0.115 : 0.052), ground - 0.085 + step(1.5, n) * 0.1);
    vec2 q = layer(p, 0.1);
    float b = rect(q, c, vec2(0.052, 0.05));
    vec2 l = (q - c) / 0.05;
    float plank = step(0.8, max(abs(l.x), abs(l.y))) + step(abs(abs(l.x) - abs(l.y)), 0.13);
    vec3 wood = vec3(0.075, 0.035, 0.016) * (0.75 + 0.5 * min(plank, 1.0)) * (0.8 + 0.25 * l.y);
    color = mix(color, wood, b);
  }
  /* Smoke rolls through the street. */
  vec2 s = layer(p, 0.05) * vec2(2.0, 2.9) + vec2(-uTime * 0.045, 0.0);
  float place = exp(-sq((p.x - wide * 0.07) / (wide * 0.21))) * smoothstep(0.17, -0.28, p.y);
  float smoke = place < 0.002 ? 0.0 : fbm(s + 1.6 * vec2(noise(s * 1.7 + uTime * 0.05), noise(s * 1.7 + 9.0)), uOctaves);
  float amount = smoothstep(0.3, 0.75, smoke) * place;
  color = mix(color, vec3(0.36, 0.2, 0.115) * (0.62 + 0.75 * smoke), amount * 0.93);
  return color + vec3(1.0, 0.55, 0.2) * motes(layer(p, 0.0) + vec2(uTime * 0.012, 0.0), 0.062, 0.3) * 0.6;
}`,k=`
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
  vec3 green = vec3(0.012, 0.1, 0.062), red = vec3(0.17, 0.026, 0.014);
  float h = clamp((p.y - horizon) / 0.55, 0.0, 1.0);
  vec3 mood = mix(green, red, side);
  vec3 color = mix(mood * 1.7, mood * 0.16 + 0.003, pow(h, 0.55));
  color += mix(green, red, side) * vec3(1.6) * fbm(vec2(far.x * 2.2 + uTime * 0.012, p.y * 5.0), uOctaves) * (1.0 - h) * 0.6;
  /* Far mountains on both sides leave the valley open. */
  float ridge = horizon + 0.34 * pow(clamp(abs(far.x) / (wide * 0.5), 0.0, 1.0), 1.25) * (0.55 + 0.65 * fbm(vec2(far.x * 3.4 + 2.0, 1.0), uOctaves));
  color = mix(color, mood * vec3(0.42), smoothstep(0.003, 0.0, p.y - ridge));

  /* The river winds to the horizon and mirrors the sky of both sides. */
  float d = max(horizon - p.y, 0.0);
  float near = 1.0 / (d + 0.045);
  vec2 g = layer(p, clamp(0.95 - d * 2.3, 0.0, 1.0));
  float bend = sin(near * 0.42 + 0.6) * 0.085 * smoothstep(0.0, 0.1, d);
  float bank = 0.016 + d * 0.62;
  float across = (g.x - bend) / bank;
  if (p.y < horizon) {
    float s = smoothstep(-0.05, 0.05, g.x - bend);
    vec3 land = mix(vec3(0.007, 0.036, 0.02), vec3(0.042, 0.011, 0.007), s);
    land *= 0.7 + 0.6 * noise(vec2(g.x * near * 3.0, near * 8.0));
    /* Glowing cracks on the red side, flowers on the green side. */
    float crack = smoothstep(0.045, 0.0, abs(noise(vec2(g.x * near * 1.7, near * 3.2)) - 0.5));
    land += s * vec3(1.0, 0.2, 0.03) * crack * vec3(0.42) * smoothstep(0.02, 0.2, d);
    land += (1.0 - s) * vec3(0.3, 1.0, 0.5) * step(0.975, hash(floor(vec2(g.x * near * 26.0, near * 34.0)))) * vec3(0.3);
    float ripple = noise(vec2(across * 5.0 + uTime * 0.12, near * 7.0 - uTime * 0.7)) + 0.5 * noise(vec2(across * 11.0, near * 17.0 - uTime * 1.3));
    vec3 water = mix(green, red, smoothstep(-0.7, 0.7, across + (ripple - 0.75) * 0.9)) * vec3(1.3) + vec3(0.0, 0.035, 0.05);
    water += smoothstep(1.03, 1.3, ripple) * vec3(0.12, 0.3, 0.3);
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
    vec3 dark = mix(vec3(0.006, 0.034, 0.02), vec3(0.036, 0.009, 0.007), s);
    color = mix(color, mix(dark, mood * vec3(0.7), 0.55 - n * 0.27), tree);
  }
  /* Mist lies on the water. */
  float lies = exp(-sq((p.y - horizon + 0.05) / 0.085));
  float mist = lies < 0.002 ? 0.0 : fbm(vec2(p.x * 2.4 - uTime * 0.03, p.y * 9.0 + uTime * 0.02), uOctaves) * lies;
  color += mix(green, red, side) * vec3(2.6) * mist;
  float sparks = motes(layer(p, 0.0) - vec2(0.0, uTime * 0.018), 0.058, 0.26);
  return color + mix(vec3(0.3, 1.0, 0.6), vec3(1.0, 0.35, 0.08), step(0.0, p.x)) * sparks * vec3(0.6);
}`,l=`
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
  vec3 deep = vec3(0.004, 0.011, 0.045), blue = vec3(0.014, 0.115, 0.36), violet = vec3(0.115, 0.04, 0.33);
  vec3 color = mix(deep, blue, smoothstep(0.25, 0.8, b));
  color = mix(color, violet, smoothstep(0.45, 0.85, a) * 0.65);
  float r = length(far);
  vec3 light = vec3(0.3, 0.85, 1.0);
  color += light * vec3(0.42) * exp(-r * 4.2);

  /* Rings around the source, and a beam from it. */
  float rings = ring(far, 0.255, 0.0032, 48.0, uTime * 0.006) + 0.75 * ring(far, 0.19, 0.0026, 12.0, -uTime * 0.011) + 0.5 * ring(far, 0.31, 0.0018, 6.0, uTime * 0.004);
  float six = max(abs(far.x) * 0.866 + abs(far.y) * 0.5, abs(far.y));
  rings += 0.9 * smoothstep(0.003, 0.0, abs(six - 0.135));
  color = mix(color, color + light, clamp(rings, 0.0, 1.0) * vec3(0.8));
  float beam = exp(-abs(far.x) * 26.0) * (0.55 + 0.45 * noise(vec2(far.x * 60.0, p.y * 3.0 - uTime * 0.5))) * smoothstep(-0.45, 0.1, p.y + 0.3);
  color += light * beam * vec3(0.5);

  /* Crystals float around the light. */
  for (int i = 0; i < 6; i++) {
    float n = float(i);
    float turn = n * 1.047 + uTime * 0.05;
    vec2 at = vec2(cos(turn) * (0.36 + 0.05 * sin(n * 2.3)), sin(turn) * 0.23 + sin(uTime * 0.5 + n * 1.9) * 0.012);
    vec2 q = layer(p, 0.7) - centre - at;
    float size = 0.03 + 0.016 * hash(vec2(n, 2.0));
    float c = crystal(q, size);
    vec3 face = light * (q.x > 0.0 ? 0.35 : 0.8) * vec3(1.1) + (q.y > 0.0 ? 0.08 : 0.0);
    color = mix(color, face, c) + light * exp(-length(q) * 32.0) * vec3(0.24);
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
    vec3 stone = mix(vec3(0.004, 0.009, 0.026), light * vec3(0.24) + vec3(0.0), toLight * 0.65) * groove;
    color = mix(color, mix(stone, blue, 0.35 - n * 0.3), max(column, cap));
  }
  /* The floor mirrors the light. */
  float d = max(-0.31 - p.y, 0.0);
  float ground = smoothstep(0.0, 0.004, d);
  vec3 floor1 = vec3(0.003, 0.01, 0.03) + light * vec3(0.5) * exp(-sq((p.x - centre.x) / (0.12 + d * 1.6))) * (0.35 + 0.65 * noise(vec2(p.x * 30.0, 60.0 / (d + 0.1)))) * exp(-d * 5.0);
  color = mix(color, floor1, ground);
  return color + light * motes(layer(p, 0.0) - vec2(0.0, uTime * 0.025), 0.055, 0.34) * vec3(0.7);
}`,m=`
/* Round clouds with a bright top and a soft shade below. */
vec4 clouds(vec2 q, float seed) {
  float c = fbm(q + seed, uOctaves), up = fbm(q + seed + vec2(0.07, 0.17), uOctaves);
  float a = smoothstep(0.47, 0.6, c);
  return vec4(vec3(clamp(0.5 + (c - up) * 3.2, 0.0, 1.0)), a);
}
vec3 arena(vec2 p, float wide) {
  float h = clamp((p.y + 0.2) / 0.7, 0.0, 1.0);
  vec3 color = mix(vec3(0.16, 0.2, 0.4), vec3(0.012, 0.03, 0.115), pow(h, 0.75));
  vec2 sun = vec2(-wide * 0.27, 0.21);
  color += vec3(0.75, 0.6, 0.85) * (0.3 * exp(-length(layer(p, 1.0) - sun) * 6.0) + smoothstep(0.047, 0.043, length(layer(p, 1.0) - sun)));
  /* Here and below: nothing is calculated where it cannot be seen. */
  if (p.y > -0.12)
  for (int i = 0; i < 2; i++) {
    float n = float(i);
    vec2 q = layer(p, 0.92 - n * 0.16);
    vec4 c = clouds(vec2(q.x * (2.1 - n * 0.6) + uTime * (0.008 + n * 0.006), q.y * (4.4 - n)), n * 13.0);
    float where = smoothstep(-0.12, 0.1, p.y) * (0.75 + 0.25 * n);
    color = mix(color, mix(vec3(0.09, 0.1, 0.25), vec3(0.33, 0.3, 0.52), c.r), c.a * where);
  }
  /* The storm: a curtain that bends, with slow light inside. It never flashes (plan 17). */
  vec2 s = layer(p, 0.55);
  float front = wide * mix(0.23, 0.2, uTall) + 0.05 * sin(s.y * 5.0 + 1.0) + 0.028 * fbm(vec2(s.y * 7.0, uTime * 0.12), 2);
  float inside = smoothstep(0.0, 0.012, s.x - front);
  float swirl = s.x > front - 0.06 ? fbm(vec2((s.x - front) * 5.0 - uTime * 0.06, s.y * 3.4 + uTime * 0.05), uOctaves) : 0.0;
  vec3 purple = mix(vec3(0.05, 0.012, 0.155), vec3(0.3, 0.075, 0.6), smoothstep(0.25, 0.75, swirl));
  float vein = s.x < front - 0.06 ? 0.0 : smoothstep(0.028, 0.0, abs(noise(vec2(s.x * 6.0 + swirl * 2.0, s.y * 9.0 - uTime * 0.12)) - 0.5));
  purple += vec3(0.75, 0.55, 1.0) * vein * (0.1 + 0.08 * sin(uTime * 0.7 + s.y * 6.0));
  color = mix(color, purple, inside * 0.86);
  color += vec3(0.62, 0.36, 1.0) * exp(-abs(s.x - front) * 34.0) * vec3(0.75);

  /* Hills, the near ones brighter, with round trees. */
  for (int i = 0; i < 4; i++) {
    float n = float(i);
    vec2 q = layer(p, 0.72 - n * 0.2);
    if (q.y > 0.075 - n * 0.04) continue;
    float ridge = -0.09 - n * 0.075 + 0.055 * sin(q.x * (2.6 - n * 0.3) + n * 2.1) + 0.03 * sin(q.x * 5.3 + n * 4.0);
    float inside1 = smoothstep(0.002, 0.0, q.y - ridge);
    float below = ridge - q.y;
    vec3 grass = mix(vec3(0.05, 0.11, 0.17), vec3(0.016, 0.088, 0.036), n / 3.0);
    grass *= 0.72 + 0.45 * exp(-below * 13.0) + 0.1 * noise(vec2(q.x * 26.0, below * 60.0));
    grass = mix(grass, purple * vec3(0.55), smoothstep(front - 0.05, front + 0.12, s.x) * 0.72);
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
    vec3 leaf = grass * vec3(0.62) * (1.0 + 0.55 * smoothstep(-size, size, t.y - t.x * 0.6));
    color = mix(color, vec3(0.03, 0.02, 0.03), trunk * step(0.001, size));
    color = mix(color, leaf, crown * step(0.001, size));
    color = mix(color, grass, inside1);
  }
  return color;
}`,n=`
vec3 arena(vec2 p, float wide) {
  float horizon = -0.07;
  float h = clamp((p.y - horizon) / 0.57, 0.0, 1.0);
  vec2 far = layer(p, 1.0);
  vec3 haze = vec3(0.17, 0.165, 0.12);
  vec3 color = mix(haze, vec3(0.03, 0.038, 0.045), pow(h, 0.7));
  float cover = fbm(vec2(far.x * 1.5 + uTime * 0.01, p.y * 6.0), uOctaves);
  color = mix(color, vec3(0.1, 0.105, 0.1), smoothstep(0.42, 0.8, cover) * 0.6 * smoothstep(0.0, 0.25, h));
  color += vec3(0.4, 0.26, 0.1) * exp(-length((far - vec2(-wide * 0.22, horizon + 0.05)) * vec2(1.0, 2.6)) * 4.2);
  /* Low hills and a few roofs on the horizon. */
  for (int i = 0; i < 2; i++) {
    float n = float(i);
    vec2 q = layer(p, 0.97 - n * 0.09);
    float ridge = horizon + 0.012 + (0.085 - n * 0.045) * fbm(vec2(q.x * (2.0 + n * 1.3) + n * 9.0 + 3.0, 2.0), uOctaves);
    color = mix(color, mix(haze, vec3(0.028, 0.034, 0.026), 0.42 + n * 0.3), smoothstep(0.002, 0.0, q.y - ridge));
  }
  vec2 v = layer(p, 0.8);
  for (int i = 0; i < 5; i++) {
    float n = float(i);
    vec2 c = vec2(-wide * 0.1 + n * 0.062 + 0.02 * hash(vec2(n, 1.0)), horizon + 0.005);
    float w = 0.013 + 0.008 * hash(vec2(n, 5.0)), t = 0.013 + 0.012 * hash(vec2(n, 9.0));
    float house = max(rect(v, c + vec2(0.0, t * 0.5), vec2(w, t * 0.5)), smoothstep(0.002, 0.0, abs(v.x - c.x) * 0.75 + (v.y - c.y - t) - w * 0.8) * step(c.y + t, v.y));
    color = mix(color, vec3(0.02, 0.022, 0.019), house);
  }
  /* The field: wind draws waves into the grass. */
  float d = max(horizon - p.y, 0.0);
  float near = 1.0 / (d + 0.03);
  if (p.y < horizon) {
    vec2 g = vec2(layer(p, clamp(0.85 - d * 2.4, 0.0, 1.0)).x * near, near);
    float wind = noise(vec2(g.x * 0.55 - uTime * 0.35, g.y * 1.1)) * 0.65 + noise(vec2(g.x * 1.7 - uTime * 0.6, g.y * 2.6)) * 0.35;
    float blades = noise(vec2(g.x * 24.0, g.y * 3.0)) * smoothstep(0.02, 0.2, d);
    vec3 grass = mix(vec3(0.045, 0.043, 0.018), vec3(0.15, 0.13, 0.05), smoothstep(0.3, 0.72, wind));
    grass *= 0.68 + 0.5 * blades;
    /* Two tracks of a car lead to the horizon. */
    float track = smoothstep(0.045, 0.02, abs(abs(g.x + 1.2 + 0.4 * sin(near * 0.25)) - 0.24));
    grass = mix(grass, vec3(0.05, 0.038, 0.022), track * 0.7);
    color = mix(haze * vec3(0.7), grass, smoothstep(0.0, 0.05, d));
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
  vec3 smoke = mix(vec3(0.24, 0.018, 0.012), vec3(0.62, 0.075, 0.04), clamp(puff * 1.35 - s.x * 0.22, 0.0, 1.0));
  color = mix(color, smoke, column * 0.92);
  /* The crate with its straps, and the canopy that lies beside it. */
  vec2 l = q - crate;
  float shade = exp(-sq(l.x / 0.075) - sq((l.y + 0.032) / 0.011));
  color *= 1.0 - 0.6 * shade;
  float cloth = smoothstep(0.003, 0.0, length((l - vec2(0.105, -0.022)) * vec2(0.42, 1.0)) - 0.022 - 0.004 * noise(vec2(l.x * 90.0, 1.0))) * step(-0.034, l.y);
  color = mix(color, vec3(0.1, 0.1, 0.085) * (0.7 + 0.5 * fract(l.x * 38.0)), cloth);
  float box1 = rect(l, vec2(0.0), vec2(0.042, 0.03));
  float strap = step(abs(abs(l.x) - 0.021), 0.0035) + step(abs(l.y - 0.021), 0.003);
  color = mix(color, mix(vec3(0.024, 0.045, 0.07), vec3(0.17, 0.14, 0.07), min(strap, 1.0)) * (0.75 + 9.0 * max(l.y, 0.0)), box1);
  /* Grass in front of everything. */
  float tall = -0.43 + 0.035 * noise(vec2(p.x * 9.0, 2.0)) + 0.05 * sq(noise(vec2(layer(p, 0.0).x * 95.0 + sin(uTime + p.x * 5.0) * 0.6, 4.0)));
  return mix(color, vec3(0.02, 0.019, 0.009), smoothstep(0.004, 0.0, p.y - tall));
}`,o=`
uniform vec2 uView;
uniform vec4 uBox;
uniform float uShift, uLean;
varying vec2 vScreen;
void main() {
  /* uBox: left, top, right, bottom of the chapter on the screen in pixels. The slanted edge needs a little more. */
  float slant = (uBox.w - uBox.y) * 0.3 * uLean;
  float left = clamp(uShift * uView.x - slant, 0.0, uView.x), right = clamp((uShift + 1.0) * uView.x + slant, 0.0, uView.x);
  vScreen = vec2(mix(left, right, position.x + 0.5), mix(uBox.w, uBox.y, position.y + 0.5));
  gl_Position = vec4(vScreen.x / uView.x * 2.0 - 1.0, 1.0 - vScreen.y / uView.y * 2.0, 0.0, 1.0);
}`,p=`
uniform vec2 uView, uPointer;
uniform vec4 uBox;
uniform float uTime, uShift, uLean, uFirst, uLast, uTall;
uniform vec3 uAccent;
uniform int uOctaves;
varying vec2 vScreen;
${i.K}
${i.A}
/* Moves a layer less than the picture: far things pass by slowly (F02). depth 1 = on the horizon, 0 = right here. */
vec2 layer(vec2 p, float depth) {
  return p + vec2((uShift * uView.x / uView.y) * depth * 0.62 - uPointer.x * 0.022 * (1.0 - depth), uPointer.y * 0.008 * (1.0 - depth));
}
/* 1 inside a rectangle, with a soft edge of about a pixel. */
float rect(vec2 p, vec2 centre, vec2 half2) {
  vec2 d = abs(p - centre) - half2;
  return 1.0 - smoothstep(0.0, 0.0022, max(d.x, d.y));
}
float disc(vec2 p, vec2 centre, float radius) { return 1.0 - smoothstep(radius - 0.0022, radius, length(p - centre)); }
/* Small lights or dust that drift slowly. */
float motes(vec2 p, float size, float density) {
  vec2 id = floor(p / size);
  vec2 f = fract(p / size) - 0.5 + (vec2(hash(id), hash(id + 7.7)) - 0.5) * 0.7;
  float size1 = 0.03 + 0.07 * hash(id + 5.3);
  return step(1.0 - density, hash(id + 3.1)) * smoothstep(size1, 0.0, length(f)) * (0.55 + 0.45 * sin(uTime * (0.5 + hash(id + 9.0)) + hash(id) * 6.3));
}

#if ART == 0
${j}
#elif ART == 1
${k}
#elif ART == 2
${l}
#elif ART == 3
${m}
#else
${n}
#endif

void main() {
  float height = uBox.w - uBox.y;
  /* Place inside this picture: height 1, middle at 0, x in the same unit. */
  vec2 p = vec2((vScreen.x - (uShift + 0.5) * uView.x) / height, 0.5 - (vScreen.y - uBox.y) / height);

  /* The border between two games leans like the light bars beside the sign. */
  float lean = (0.5 - (vScreen.y - uBox.y) / height) * height * 0.58 * uLean;
  float left = uFirst > 0.5 ? 1e5 : vScreen.x - uShift * uView.x - lean;
  float right = uLast > 0.5 ? 1e5 : (uShift + 1.0) * uView.x + lean - vScreen.x;
  if (min(left, right) < 0.0) discard;

  vec3 color = arena(p, uView.x / height);
  /* A line of light runs along that border while it crosses the screen. */
  float edge = min(left, right);
  color += uAccent * uLean * (exp(-edge / 2.5) + 0.35 * step(edge, 46.0) * step(fract(edge / 15.0), 0.3) * exp(-edge / 22.0));

  /* The first picture rises out of the page and the last one sinks back into it. */
  float above = clamp(uBox.y / height * 5.0, 0.0, 1.0), below = clamp((uView.y - uBox.w) / height * 5.0, 0.0, 1.0);
  float fade = smoothstep(0.0, 0.2 * above + 0.0001, (vScreen.y - uBox.y) / height) * smoothstep(0.0, 0.2 * below + 0.0001, (uBox.w - vScreen.y) / height);
  gl_FragColor = vec4(color, fade);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;var q=a.i(56065),r=a.i(99501),s=a.i(59530);a.s(["default",0,function(){let a=(0,d.useRef)([]),i=(0,s.I)(()=>new e.CQ(1,1)),[j]=(0,d.useState)(()=>(0,g.H)().map((a,b,c)=>new e.Zg({vertexShader:o,fragmentShader:p,defines:{ART:Math.max(0,f.O.indexOf(a))},uniforms:{...(0,q.O)("uTime","uPointer","uAccent","uOctaves"),uView:{value:new e.wq(1,1)},uBox:{value:new e.$i},uShift:{value:b},uLean:{value:0},uTall:{value:0},uFirst:{value:+(0===b)},uLast:{value:+(b===c.length-1)}},transparent:!0,depthTest:!1,depthWrite:!1})));return(0,d.useEffect)(()=>()=>{q.n.delete("c6"),j.forEach(a=>a.dispose())},[j]),(0,c.f)(()=>{let b=h.v.chapters.find(({id:a})=>"c6"===a),{width:c,height:d}=h.v.viewport,{y:e}=h.v;if(a.current.forEach(a=>a&&(a.visible=!1)),q.n.delete("c6"),!b)return;let f=b.pinned?Math.max(0,b.start-e)+Math.min(0,b.end-e):b.top-e,i=f+(b.pinned?d:b.bottom-b.top);if(f>=d||i<=0)return;f<=0&&i>=d&&q.n.add("c6");let k=g.U.at-Math.floor(g.U.at),l=(0,r.j)(0,.2,Math.min(k,1-k)),m=(i-f)*.3*l;j.forEach((b,e)=>{let h=a.current[e],j=e-g.U.at;!h||j*c-m>=c-.5||(j+1)*c+m<=.5||(h.visible=!0,b.uniforms.uView.value.set(c,d),b.uniforms.uBox.value.set(0,f,c,i),b.uniforms.uShift.value=j,b.uniforms.uLean.value=l,b.uniforms.uTall.value=(0,r.j)(1,.75,c/d))})}),j.map((c,d)=>(0,b.jsx)("mesh",{ref:b=>void(a.current[d]=b),geometry:i,material:c,visible:!1,frustumCulled:!1,renderOrder:-60},c.uuid))}],1504)},99501,a=>{let b={width:.82,height:.352,x:0,y:.318,z:-.12},c=Math.tan(17.5*Math.PI/180),d=a=>Math.min(1,Math.max(0,a)),e=(a,b,c)=>{let e=d((c-a)/(b-a));return e*e*(3-2*e)};a.s(["E",0,a=>e(.1,.32,a),"L",0,.85,"S",0,35,"W",0,a=>e(.5,.82,a),"j",0,e,"l",0,a=>d((a-.03)/.36),"s",0,b,"w",0,function(a,d){let f=e(.16,.85,a),g=Math.log(Math.max(1.7,b.width/(1.12*d*2*c))),h=Math.exp(g+(Math.log(.86*Math.min(b.height/(2*c),b.width/(2*c*d)))-g)*f),i=1-e(.02,.62,a),j=-.36*i,k=.17*i;return{position:[b.x+h*Math.sin(j)*Math.cos(k),b.y+h*Math.sin(k),b.z+h*Math.cos(j)*Math.cos(k)],target:[b.x,b.y,b.z],shift:1-e(.08,.6,a),distance:h}}])},59530,a=>{var b=a.i(5480),c=a.i(71832),d=a.i(88177);function e(a,b){a.envMap!==b.environment&&(a.envMap=b.environment,a.needsUpdate=!0)}a.s(["I",0,function(a){let[b]=(0,c.useState)(a);return(0,c.useEffect)(()=>()=>b.dispose(),[b]),b},"N",0,function(a){let b=new d.t;return a.map(({x:a,y:c=0,z:d,turn:e=0,tilt:f=0,scale:g=1})=>(b.position.set(a,c,d),b.rotation.set(f,e,0,"YXZ"),b.scale.setScalar(g),b.updateMatrix(),b.matrix.clone()))},"r",0,function(a,{roughness:f,metalness:g=0,env:h=1}){let[i]=(0,c.useState)(()=>new d.aV({color:a,roughness:f,metalness:g,envMapIntensity:.55*h}));return(0,c.useEffect)(()=>()=>i.dispose(),[i]),(0,b.f)(({scene:a})=>e(i,a)),i},"s",0,e,"y",0,function(a,b){let c=a.getAttribute("uv"),e=a.getAttribute("position"),f=new Float32Array(c.count);for(let a=0;a<c.count;a++)f[a]=b(c.getX(a),c.getY(a),e.getX(a),e.getY(a));return a.setAttribute("along",new d.f5(f,1)),a}])},3297,a=>{a.s(["H",0,()=>[...document.querySelectorAll("[data-arena]")].map(({dataset:a})=>a.arena),"U",0,{at:0}])}]);})()