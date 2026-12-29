(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,71357,a=>{"use strict";var b=a.i(86083),c=a.i(71553),d=a.i(5480),e=a.i(98197),f=a.i(71832),g=a.i(88177),h=a.i(70360),i=a.i(46296),j=a.i(52e3),k=a.i(5151);let l=`
varying vec3 vWorld, vNormal2;
void main() {
  vNormal2 = -normal;
  vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
}`,m=`
${k.H}
${j.K}
${j.x}
uniform vec3 uBackground, uBrand;
uniform float uWalk;
varying vec3 vWorld, vNormal2;
const float W = 1.800;
const float END = -8.000;
const float MIDDLE = 1.320;
const vec3 SIGN = vec3(0.0, 1.520, END);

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
  return ledLight(index * 0.09) * lit * (bar * 2.4 / (1.0 + blur * 9.0) + glow * 0.17);
}
/* The end wall with the glow of the sign. */
vec3 endWall(vec2 p, float blur) {
  vec2 q = p - SIGN.xy;
  float body = smoothstep(1.0 + blur * 2.0, 0.9 - blur, logoHexagon(q, 0.78));
  return uBrand * (exp(-length(q) / 0.62) * 0.22 + body * blur * 1.6);
}
/* An open door on the right with warm lamp light behind it: the billiards room. */
vec3 door(float forward, float height, float blur) {
  float inX = smoothstep(9.55 - blur, 9.6 + blur, forward) * smoothstep(11.75 + blur, 11.7 - blur, forward);
  float open = inX * smoothstep(2.12 + blur, 2.1 - blur, height);
  float away = length(vec2(max(abs(forward - 10.65) - 1.05, 0.0), max(height - 2.1, 0.0)));
  vec3 room = LAMP * mix(0.85, 0.3, smoothstep(0.2, 2.0, height));
  return (room * open + LAMP * exp(-away / 0.3) * 0.07 * (1.0 - open));
}
/* What you see through the door: a lamp over a table, with a warm wall behind. */
vec3 billiardsRoom(vec3 from, vec3 view) {
  vec3 back = from + view * ((W + 3.2 - from.x) / max(view.x, 0.02));
  vec3 at = from + view * ((W + 1.5 - from.x) / max(view.x, 0.02));
  /* The table stands deeper in the room, where the view from the hall falls. */
  float z = at.z - (6.000 - 10.65 - 2.1);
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
  return color;
}
float doorway(float forward, float height) {
  return step(9.58, forward) * step(forward, 11.72) * step(height, 2.11);
}

void main() {
  float forward = 6.000 - vWorld.z;
  vec3 wallColor = uBackground * 0.8 + 0.0025;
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
    float ahead = 6.000 - hit.z;
    vec3 seen = wallColor;
    if (toSide < toEnd) {
      float opening = step(0.0, ray.x) * doorway(ahead, hit.y);
      seen += bars(ahead, hit.y, blur) * (1.0 - opening) + step(0.0, ray.x) * door(ahead, hit.y, blur * 1.5) * 0.7;
    } else if (ground) seen += endWall(hit.xy, min(blur * 1.6, 0.3));
    float mirror = mix(0.2, 0.75, pow(max(1.0 - abs(view.y), 0.0), 4.0)) * (ground ? 1.0 : 0.35);
    float joint = smoothstep(0.0, 0.01, abs(fract(vWorld.z / 1.3) - 0.5) * 1.3) * smoothstep(0.0, 0.01, abs(fract(vWorld.x / 0.9 + 0.5) - 0.5) * 0.9);
    vec3 base = uBackground * 0.55 * mix(0.55, 1.0, joint);
    /* Light from the bars that falls on floor and ceiling next to the walls. */
    float near = exp(-(W - abs(vWorld.x)) / 0.45);
    base += ledLight(0.3) * near * 0.028;
    /* Lamp light falling out of the door onto the floor. */
    if (ground) base += LAMP * exp(-(W - vWorld.x) / 0.8) * exp(-pow(abs(forward - 10.65) / 1.15, 4.0)) * 0.13;
    color = mix(base, seen, mirror);
  }
  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;var n=a.i(34677),o=a.i(37856),p=a.i(56065),q=a.i(86740),r=a.i(63498),s=a.i(99501),t=a.i(26577),u=a.i(45226),v=a.i(79125),w=a.i(63181);let[x,,y]=w.y.min,[z,A,B]=w.y.max,C=w.n*w.e.spacing,D=w.e.first-w.e.spacing/2,E=`
varying vec3 vWorld, vNormal2;
void main() {
  vNormal2 = -normal;
  vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
}`,F=`
vec3 seaView(vec3 direction) {
  float height = direction.y / max(length(direction.xz), 0.001);
  float sky = smoothstep(-0.004, 0.004, height);
  float glitter = step(0.93, noise(vec2(atan(direction.z, direction.x) * 260.0, height * 420.0)));
  return mix(vec3(0.0022, 0.006, 0.0085) + glitter * vec3(0.006, 0.013, 0.013) * smoothstep(-0.14, -0.01, height), vec3(0.0026, 0.0062, 0.0082) + vec3(0.004, 0.012, 0.012) * exp(-max(height, 0.0) * 6.0), sky);
}`,G=`
${k.H}
${j.K}
${j.x}
${F}
uniform vec3 uBackground;
uniform float uWake;
varying vec3 vWorld, vNormal2;
const float TOP = ${A.toFixed(3)};

/* Hexagon frames of light. x, y in metres. */
vec3 frames(vec2 p, float blur, float share) {
  const float SIZE = 1.75;
  const vec2 s = vec2(1.0, 1.7320508);
  vec2 g = p / SIZE;
  vec4 cell = floor(vec4(g, g - vec2(0.5, 1.0)) / s.xyxy) + 0.5;
  vec4 local = vec4(g - cell.xy * s, g - (cell.zw + 0.5) * s);
  bool first = dot(local.xy, local.xy) < dot(local.zw, local.zw);
  vec2 q = abs(first ? local.xy : local.zw);
  float id = hash(first ? cell.xy : cell.zw + 40.5);
  float edge = (0.5 - max(dot(q, s * 0.5), q.x)) * SIZE;
  float d = abs(edge - 0.17);
  float lit = step(1.0 - share, id) * (0.35 + 0.65 * smoothstep(id * 0.6, id * 0.6 + 0.3, uWake));
  /* Far away the line is thinner than a pixel. It is then drawn one pixel wide and darker, so it never breaks up. */
  float px = min(max(length(dFdx(p)), length(dFdy(p))), 0.4);
  float line = smoothstep(0.024 + blur + px, 0.017 - blur * 0.4, d) / (1.0 + blur * 14.0 + px * 22.0);
  return ledLight(id * 0.5 + p.y * 0.02) * lit * (line * 2.2 + exp(-d / 0.15) * 0.13);
}
float inside(float v, float from, float to, float soft) { return smoothstep(from - soft, from + soft, v) * smoothstep(to + soft, to - soft, v); }

/* Three tall windows in the left wall. */
float windowAt(float z, float y) {
  float w = 0.0;
  for (int i = 0; i < 3; i++) {
    float middle = -11.6 - float(i) * 3.6;
    float pane = inside(z, middle - 1.15, middle + 1.15, 0.006) * inside(y, 0.95, 2.7, 0.006);
    float bar = step(0.022, abs(z - middle)) * step(0.018, abs(y - 2.1));
    w = max(w, pane * bar);
  }
  return w;
}

void main() {
  vec3 view = normalize(vWorld - cameraPosition);
  vec3 wall = uBackground * 0.85 + 0.002;
  vec3 color;

  if (vNormal2.z < -0.5) {
    /* Back of the sign wall, open where the Q is. */
    if (logoHexagon(vWorld.xy - vec2(${w.C.center[0].toFixed(3)}, ${w.C.center[1].toFixed(3)}), ${(w.C.height/2).toFixed(3)}) < 0.985) discard;
    color = wall;
  } else if (vNormal2.x < -0.5) {
    /* Right wall with the passage to the billiards hall. */
    float open = step(${w.B.from.toFixed(3)}, vWorld.z) * step(vWorld.z, ${w.B.to.toFixed(3)}) * step(vWorld.y, ${w.B.height.toFixed(3)});
    if (open > 0.5) discard;
    vec2 out2 = vec2(max(max(${w.B.from.toFixed(3)} - vWorld.z, vWorld.z - ${w.B.to.toFixed(3)}), 0.0), max(vWorld.y - ${w.B.height.toFixed(3)}, 0.0));
    float d = length(out2);
    color = wall * (0.8 + 0.2 * step(0.012, abs(fract(vWorld.z / 1.2) - 0.5) * 1.2));
    color += LAMP * (smoothstep(0.05, 0.035, abs(d - 0.06)) * 1.5 + exp(-d / 0.5) * 0.09);
  } else if (vNormal2.x > 0.5) {
    float pane = windowAt(vWorld.z, vWorld.y);
    color = wall * (0.82 + 0.18 * step(0.012, abs(fract(vWorld.z / 1.2) - 0.5) * 1.2));
    color += ledLight(vWorld.z * 0.06) * exp(-abs(vWorld.y - 0.42) / 0.12) * 0.07;
    color = mix(color, seaView(view), pane);
  } else if (vNormal2.z > 0.5) {
    /* Far wall: hexagon panels, some of them lit. */
    color = wall * 0.9 + frames(vWorld.xy * 1.5 + vec2(0.4, 0.55), 0.0, 0.46) * 0.8;
  } else if (vNormal2.y < -0.5) {
    color = uBackground * 0.4 + frames(vWorld.xz, 0.0, 0.5);
  } else {
    vec2 wave = vec2(noise(vWorld.xz * 3.1), noise(vWorld.zx * 3.1 + 7.0)) - 0.5;
    vec3 ray = reflect(view, normalize(vec3(wave.x * 0.012, 1.0, wave.y * 0.012)));
    float travel = TOP / max(ray.y, 0.02);
    vec3 hit = vWorld + ray * travel;
    float onCeiling = step(${x.toFixed(3)}, hit.x) * step(hit.x, ${z.toFixed(3)}) * step(${y.toFixed(3)}, hit.z) * step(hit.z, ${B.toFixed(3)});
    vec3 seen = wall * 0.7 + frames(hit.xz, 0.02 + travel * 0.006, 0.5) * onCeiling;
    float mirror = mix(0.16, 0.8, pow(max(1.0 - abs(view.y), 0.0), 4.0));
    float joint = smoothstep(0.0, 0.008, abs(fract(vWorld.x / 1.6) - 0.5) * 1.6) * smoothstep(0.0, 0.008, abs(fract(vWorld.z / 1.6) - 0.5) * 1.6);
    vec3 base = uBackground * 0.6 * mix(0.6, 1.0, joint);
    color = mix(base, seen, mirror);

    /* Desks darken the floor under them, their screens light it in front. */
    float side = abs(vWorld.x) - ${D.toFixed(3)};
    float beside = smoothstep(-0.35, 0.15, side) * smoothstep(${(C+.35).toFixed(3)}, ${(C-.15).toFixed(3)}, side);
    float dark = 0.0, glow = 0.0;
    ${w.X.map(({z:a,sides:b})=>{let c=2===b.length?"1.0":"step(vWorld.x, 0.0)";return`dark = max(dark, ${c} * smoothstep(0.75, 0.2, abs(vWorld.z - ${a.toFixed(3)})));
    glow += ${c} * smoothstep(0.2, 0.7, vWorld.z - ${a.toFixed(3)}) * exp(-max(vWorld.z - ${(a+.7).toFixed(3)}, 0.0) / 0.7);`}).join("\n    ")}
    color *= 1.0 - dark * beside * 0.8;
    color += ledLight(vWorld.x * 0.1) * glow * beside * 0.03 * uWake;
    /* Lamp light from the billiards hall comes in through the passage. */
    float door = max(max(${w.B.from.toFixed(3)} - vWorld.z, vWorld.z - ${w.B.to.toFixed(3)}), 0.0);
    color += LAMP * exp(-(${z.toFixed(3)} - vWorld.x) / 1.9) * exp(-door * door / 0.9) * 0.045 * (0.7 + 0.3 * joint);
  }
  /* Air. Distant things melt into the background a little. */
  float far = smoothstep(9.0, 22.0, distance(vWorld, cameraPosition));
  color = mix(color, uBackground, far * 0.35);
  color *= mix(uWake, 1.0, 0.25);
  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,H=`
attribute float along;
varying float vAlong;
varying float vLight;
uniform float uWake;
void main() {
  vec4 world = modelMatrix * instanceMatrix * vec4(position, 1.0);
  vAlong = along + world.x * 0.05 + world.z * 0.04;
  vLight = uWake;
  gl_Position = projectionMatrix * viewMatrix * world;
}`,I=`
${k.H}
uniform float uPower;
varying float vAlong, vLight;
void main() {
  gl_FragColor = vec4(ledLight(vAlong) * uPower * vLight * 2.0, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,J=`
attribute vec2 seat; /* x: which picture, y: random number */
uniform float uCameraZ;
varying vec2 vUv, vSeat;
varying float vOn;
void main() {
  vUv = uv;
  vSeat = seat;
  vec4 world = modelMatrix * instanceMatrix * vec4(position, 1.0);
  float ahead = uCameraZ - world.z;
  vOn = smoothstep(6.6 + seat.y * 1.4, 4.6 + seat.y * 1.4, ahead);
  gl_Position = projectionMatrix * viewMatrix * world;
}`,K=`
${k.H}
${j.K}
varying vec2 vUv, vSeat;
varying float vOn;

vec3 mood(float kind, vec2 uv, float seed) {
  vec2 p = (uv - 0.5) * vec2(1.78, 1.0);
  float t = uTime * 0.25 + seed * 20.0;
  if (kind < 0.5) {
    /* Dusty sun behind walls. */
    vec3 c = mix(vec3(0.55, 0.3, 0.12), vec3(0.95, 0.62, 0.28), uv.y);
    c += vec3(0.7, 0.45, 0.2) * exp(-length(p - vec2(0.3, 0.16)) * 5.0);
    float block = floor((uv.x + t * 0.03) * 7.0);
    float wall = step(uv.y, 0.22 + 0.3 * hash(vec2(block, floor(seed * 9.0))));
    return mix(c, vec3(0.13, 0.07, 0.035) * (0.7 + uv.y), wall);
  }
  if (kind < 1.5) {
    /* River between two sides. */
    float river = p.x + p.y * 0.9 + (noise(p * 3.0 + t) - 0.5) * 0.35;
    vec3 c = mix(vec3(0.05, 0.28, 0.09), vec3(0.34, 0.05, 0.035), smoothstep(-0.03, 0.03, river));
    c *= 0.6 + 0.8 * noise(p * 7.0 + seed * 30.0);
    return c + vec3(0.12, 0.5, 0.5) * exp(-abs(river) * 14.0);
  }
  if (kind < 2.5) {
    /* Blue haze with a turning circle of light. */
    float r = length(p - vec2(0.05, -0.04));
    float a = atan(p.y, p.x);
    vec3 c = mix(vec3(0.02, 0.06, 0.2), vec3(0.06, 0.26, 0.42), noise(p * 3.5 + t));
    return c + vec3(0.35, 0.75, 1.0) * (exp(-abs(r - 0.26) * 40.0) * step(0.2, fract(a * 0.95 + t)) + exp(-r * 9.0) * 0.6);
  }
  if (kind < 3.5) {
    /* Storm closing in over open land. */
    vec3 c = mix(vec3(0.16, 0.42, 0.14), vec3(0.32, 0.6, 0.9), smoothstep(0.38, 0.44, uv.y + noise(vec2(uv.x * 5.0, seed * 9.0)) * 0.1));
    float storm = smoothstep(-0.05, 0.1, p.x - 0.28 + sin(uv.y * 5.0 + t * 3.0) * 0.05);
    return mix(c, vec3(0.32, 0.1, 0.55) + noise(p * 8.0 - t * 2.0) * 0.25, storm * 0.85);
  }
  /* Dry field, morning light. */
  float ridge = 0.45 + noise(vec2(uv.x * 4.0 + seed * 7.0, 1.0)) * 0.14;
  vec3 c = mix(vec3(0.35, 0.33, 0.12) * (0.5 + noise(uv * vec2(30.0, 60.0)) * 0.7), vec3(0.75, 0.74, 0.55), smoothstep(ridge, ridge + 0.02, uv.y));
  return c + vec3(0.7, 0.55, 0.25) * exp(-length(p - vec2(-0.45, 0.2)) * 6.0) * 0.6;
}

void main() {
  vec2 p = (vUv - 0.5) * vec2(1.78, 1.0);
  vec3 picture = mood(vSeat.x, vUv, vSeat.y);
  /* Simple game signs: a crosshair, a corner map and two bars. */
  float cross2 = max(step(abs(p.x), 0.004) * step(abs(abs(p.y) - 0.03), 0.016), step(abs(p.y), 0.004) * step(abs(abs(p.x) - 0.03), 0.016));
  float map = step(abs(vUv.x - 0.1), 0.065) * step(abs(vUv.y - 0.84), 0.11);
  float bar = step(abs(vUv.y - 0.06), 0.014) * step(abs(vUv.x - 0.5), 0.16) * step(vUv.x, 0.4 + vSeat.y * 0.26);
  picture = mix(picture, vec3(0.03, 0.05, 0.04), map * 0.6);
  picture += vec3(0.75) * cross2 + uAccent * (bar + map * step(0.93, noise(vUv * 60.0 + floor(uTime))) ) * 0.8;

  float open = vOn * 0.52;
  float d = abs(vUv.y - 0.5);
  float lit = step(d, open) * step(0.001, vOn);
  float edge = exp(-abs(d - open) * 40.0) * step(0.001, vOn) * (1.0 - smoothstep(0.85, 1.0, vOn));
  float standby = exp(-length(p - vec2(0.0, 0.0)) * 26.0) * 0.5;
  vec3 dark = vec3(0.002, 0.0035, 0.0025) + uAccent * standby;
  gl_FragColor = vec4(mix(dark, picture * 1.05, lit) + ledLight(0.0) * edge * 1.4, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;var L=a.i(75270);function M({geometry:a,material:c,at:d}){let e=(0,f.useRef)(null);return(0,f.useLayoutEffect)(()=>{e.current&&(d.forEach((a,b)=>e.current.setMatrixAt(b,a)),e.current.instanceMatrix.needsUpdate=!0,e.current.computeBoundingSphere())},[d]),(0,b.jsx)("instancedMesh",{ref:e,args:[a,c,d.length]})}var N=a.i(59530),O=a.i(60751);let{height:P,length:Q,width:R,playLength:S,playWidth:T}=w.J,U=(a,b,c=0)=>{let[d,e]=[a/2,b/2],f=new g.Ow;return c?(f.moveTo(-d+c,-e).lineTo(d-c,-e).quadraticCurveTo(d,-e,d,-e+c),f.lineTo(d,e-c).quadraticCurveTo(d,e,d-c,e).lineTo(-d+c,e).quadraticCurveTo(-d,e,-d,e-c),f.lineTo(-d,-e+c).quadraticCurveTo(-d,-e,-d+c,-e)):f.moveTo(-d,-e).lineTo(d,-e).lineTo(d,e).lineTo(-d,e).closePath()},V=(a,b,c,d,e,f)=>(a.holes.push(new g.pB(U(b,c).getPoints())),new g.Jy(a,{depth:d,bevelEnabled:f>0,bevelSize:f,bevelThickness:f,bevelSegments:2}).rotateX(-Math.PI/2).translate(0,e,0)),W=a=>{let b=(0,u.M)(a.map(a=>a.index?a.toNonIndexed():a));return a.forEach(a=>a.dispose()),b},X=[[-.7,.2,0],[.32,-.31,5],[.86,.24,11],[-.24,-.42,8],[.1,.36,2],[-.95,-.3,14],[.62,.02,9]];function Y({quality:a}){let c=(0,N.r)("#3a1f10",{roughness:.34,env:.06}),d=(0,N.r)("#0f3d20",{roughness:.3,env:.25}),e=(0,N.r)("#0a3a1a",{roughness:.95,env:0}),h=(0,N.r)("#030303",{roughness:.8,env:0}),i=(0,N.r)("#b98a50",{roughness:.35,env:.1}),j=(0,N.I)(()=>new g.Zg({vertexShader:E,fragmentShader:v.W,side:g.tw,uniforms:(0,p.O)("uBackground")})),k=(0,f.useMemo)(()=>(0,w.a)(),[]),l=a=>new g.Zg({vertexShader:v.F,fragmentShader:v.T,uniforms:{...(0,p.O)("uBackground"),uBalls:{value:Array.from({length:16},(b,c)=>a[c]?new g.cE(a[c].x,a[c].z,1):new g.cE)}}}),m=(0,N.I)(()=>l(X.map(([a,b])=>({x:a,z:b})))),n=(0,N.I)(()=>l(k)),o=(0,N.I)(()=>new g.Zg({vertexShader:v.t,fragmentShader:v.p,blending:g.tq,transparent:!0,depthWrite:!1,side:g.Vs})),q=(0,N.I)(()=>new g.Zg({vertexShader:v.o,fragmentShader:v.H,side:g.tw})),[r]=(0,f.useState)(O.f);(0,f.useEffect)(()=>()=>r.dispose(),[r]);let s=(0,N.I)(()=>new g.Zg({vertexShader:v.Y,fragmentShader:v.k,uniforms:{...(0,p.O)("uBackground"),uFields:{value:r}}})),t=(0,N.I)(()=>{let a=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>new g.kG(.17,P-.16,.17).translate(a*(Q/2-.3),(P-.16)/2,b*(R/2-.26)));return W([V(U(Q-.012,R-.012,.07),S,T,.05,P+.002,.006),new g.kG(Q-.08,.19,R-.08).translate(0,P-.097,0),...a])}),u=(0,N.I)(()=>V(U(S,T),S-.09,T-.09,.034,P,0)),x=(0,N.I)(()=>W([[-1,-1],[0,-1.03],[1,-1],[1,1],[0,1.03],[-1,1]].map(([a,b])=>new g.x5(.064,28).rotateX(-Math.PI/2).translate(a*(S/2-.004),P+.0605,b*(T/2-.004))))),y=(0,N.I)(()=>new g.CQ(S,T).rotateX(-Math.PI/2)),z=(0,N.I)(()=>new g.rj([new g.wq(.2,0),new g.wq(.105,.13),new g.wq(.075,.19),new g.wq(.03,.2)],36)),A=(0,N.I)(()=>W([new g.kG(2*w.u.spacing+.3,.022,.03).translate(0,w.u.bottom+.27,0),...[-1,0,1].map(a=>new g.o1(.008,.008,.08,8).translate(a*w.u.spacing,w.u.bottom+.235,0)),...[-.8,.8].map(a=>new g.o1(.006,.006,1.45,6).translate(a,w.u.bottom+.99,0))])),B=(0,N.I)(()=>new g.o1(.19,.6,w.u.bottom-P-.03,40,1,!0).translate(0,-(w.u.bottom-P-.03)/2,0)),C=(0,N.I)(()=>new g.o1(.0065,.0145,1.45,20).rotateZ(-Math.PI/2).translate(-.725,0,0)),D=(0,f.useMemo)(()=>{let a=(0,L.K)(17),b=w.o.slice(0,4),c=[...b.flatMap((a,b)=>X.map(([c,d,e])=>({table:a,number:e,x:c*(b%2?-1:1),z:d*(b%2?-1:1)}))),...k.map(a=>({table:w.A,...a}))];return{tables:(0,N.N)([...w.o]),games:(0,N.N)(b.map(({x:a,z:b},c)=>({x:a,y:P+8e-4,z:b,turn:c%2?Math.PI:0}))),lamps:(0,N.N)(w.o.flatMap(({x:a,z:b})=>[-1,0,1].map(c=>({x:a+c*w.u.spacing,y:w.u.bottom,z:b})))),balls:(0,N.N)(c.map(({table:b,x:c,z:d})=>({x:b.x+c,y:P+w.$+.001,z:b.z+d,turn:6.28*a(),tilt:(a()-.5)*1.5,scale:w.$}))),numbers:new Float32Array(c.flatMap(({table:a,number:b})=>[a.x,a.z,b]))}},[k]),F=(0,N.I)(()=>{let b="high"===a?new g.Gu(1,40,26):new g.Gu(1,24,16);return b.setAttribute("ball",new g.VZ(D.numbers,3)),b});return(0,b.jsxs)(b.Fragment,{children:[(0,b.jsx)("mesh",{material:j,position:[...v.D.middle],children:(0,b.jsx)("boxGeometry",{args:[...v.D.size]})}),(0,b.jsx)(M,{geometry:t,material:c,at:D.tables}),(0,b.jsx)(M,{geometry:u,material:e,at:D.tables}),(0,b.jsx)(M,{geometry:x,material:h,at:D.tables}),(0,b.jsx)(M,{geometry:y,material:m,at:D.games}),(0,b.jsx)("mesh",{geometry:y,material:n,position:[w.A.x,P+8e-4,w.A.z]}),(0,b.jsx)(M,{geometry:F,material:s,at:D.balls}),(0,b.jsx)(M,{geometry:A,material:h,at:D.tables}),(0,b.jsx)(M,{geometry:z,material:d,at:D.lamps}),(0,b.jsx)(M,{geometry:z,material:q,at:D.lamps}),(0,b.jsx)(M,{geometry:B,material:o,at:D.lamps}),(0,b.jsx)("mesh",{geometry:C,material:i,position:[w.A.x-.72,P+.036,w.A.z+.052],rotation:[0,.012,-.062]})]})}var Z=a.i(55142);let{deskHeight:$,deskDepth:_}=w.e,aa=["uTime","uMode","uPointer","uAccent"],ab=a=>{let b=(0,u.M)(a.map(a=>a.index?a.toNonIndexed():a));return a.forEach(a=>a.dispose()),b},ac=()=>{let a=new g.CQ(.6,.338),b=(0,L.K)(29),c=new Float32Array(2*w.O.length);return w.O.forEach((a,d)=>c.set([(2*d+Math.floor(d/w.n))%5,b()],2*d)),a.setAttribute("seat",new g.VZ(c,2)),a};function ad({wake:a,cameraZ:c,quality:d}){let[e]=(0,f.useState)(()=>{let a;return a="high"===d?2:1,(b,c,d,e,f,h,i=.01,j=0)=>(i?new Z.f(b,c,d,a,i):new g.kG(b,c,d).toNonIndexed()).rotateX(j).translate(e,f,h)}),h=(0,N.r)("#0b0f0c",{roughness:.45,env:1.5}),i=(0,N.r)("#0d110e",{roughness:.55,env:1.9}),j=(0,N.r)("#1c8f22",{roughness:.5,env:.6}),k=(0,N.r)("#101511",{roughness:.35,env:1.4}),l=(0,N.r)("#0c100d",{roughness:.6,env:.6}),m=(0,N.I)(()=>new g.Zg({vertexShader:E,fragmentShader:G,side:g.tw,uniforms:{...(0,p.O)(...aa,"uBackground"),uWake:a}})),n=(0,N.I)(()=>new g.Zg({vertexShader:H,fragmentShader:I,uniforms:{...(0,p.O)(...aa),uWake:a,uPower:{value:.75}},side:2})),o=(0,N.I)(()=>new g.Zg({vertexShader:J,fragmentShader:K,uniforms:{...(0,p.O)(...aa),uCameraZ:c}})),q=(0,N.I)(()=>ab([...Array.from({length:5},(a,b)=>e(.045,.03,.3,0,.075,.15,.008).rotateY(b/5*Math.PI*2)),new g.o1(.028,.028,.32,10).translate(0,.25,0),e(.5,.1,.5,0,.46,0,.04),e(.075,.13,.46,-.245,.5,0,.03),e(.075,.13,.46,.245,.5,0,.03),e(.4,.78,.085,0,.9,.235,.04,.16),e(.1,.5,.13,-.225,.8,.205,.04,.16),e(.1,.5,.13,.225,.8,.205,.04,.16),e(.06,.03,.27,-.31,.69,-.02,.012),e(.06,.03,.27,.31,.69,-.02,.012)])),r=(0,N.I)(()=>ab([e(.014,.5,.135,-.172,.8,.208,0,.16),e(.014,.5,.135,.172,.8,.208,0,.16)])),s=(0,N.I)(L.J),t=(0,N.I)(ac),v=(0,N.I)(()=>{let a=w.n*w.e.spacing;return ab([e(a,.035,_,0,$-.0175,0,.008),e(.04,$-.04,_-.08,-a/2+.03,($-.04)/2,0,0),e(.04,$-.04,_-.08,a/2-.03,($-.04)/2,0,0),e(a-.1,.35,.02,0,$-.22,-_/2+.05,0)])}),x=(0,N.I)(()=>(0,N.y)(new g.CQ(w.n*w.e.spacing,.008),a=>a)),y=(0,N.I)(()=>ab([e(.618,.36,.022,0,$+.345,-.2,.006),e(.04,.2,.018,0,$+.12,-.225,0),new g.o1(.11,.115,.012,6).translate(0,$+.006,-.21)])),z=(0,N.I)(()=>ab([...Array.from({length:5},(a,b)=>e(.33,.012,.0165,0,$+.022,.085+.019*b,.003)),new Z.f(.035,.026,.066,2,.012).translate(.27,$+.013,.13)])),A=(0,N.I)(()=>(0,N.y)(new g.CQ(.345,.108).rotateX(-Math.PI/2).translate(0,$+.0165,.123),a=>a)),B=(0,N.I)(()=>e(.2,.42,.4,.5,$+.21,-.12,.008)),C=(0,N.I)(()=>{let a=[.12,0,-.12].map(a=>(0,N.y)(new g.qZ(.046,.051,32),(a,b,c,d)=>Math.atan2(d,c)/6.2832+.5).translate(.5,$+.21+a,.082));return(0,u.M)(a)}),D=(0,f.useMemo)(()=>{let a=(0,L.K)(5);return{seats:(0,N.N)(w.O),pictures:(0,N.N)(w.O.map(({x:a,z:b})=>({x:a,y:$+.348,z:b-.1885}))),chairs:(0,N.N)(w.O.map(({x:b,z:c})=>({x:b+(a()-.5)*.12,z:c+.72+.14*a(),turn:(a()-.5)*.7}))),rows:(0,N.N)(w.X.flatMap(({z:a,sides:b})=>b.map(b=>({x:b*(w.e.first+(w.n-1)*w.e.spacing/2),z:a}))))}},[]),F=(0,f.useMemo)(()=>{let[a]=(0,N.N)([{x:0,y:1.06,z:.31,tilt:.16,scale:.13}]);return D.chairs.map(b=>b.clone().multiply(a))},[D]),O=(0,f.useMemo)(()=>D.rows.map(a=>a.clone().multiply((0,N.N)([{x:0,y:$-.02,z:_/2+.002}])[0])),[D]),P=w.y.max.map((a,b)=>a-w.y.min[b]),Q=w.y.max.map((a,b)=>(a+w.y.min[b])/2);return(0,b.jsxs)(b.Fragment,{children:[(0,b.jsx)("mesh",{material:m,position:Q,children:(0,b.jsx)("boxGeometry",{args:P})}),(0,b.jsx)(M,{geometry:v,material:k,at:D.rows}),(0,b.jsx)(M,{geometry:x,material:n,at:O}),(0,b.jsx)(M,{geometry:y,material:h,at:D.seats}),(0,b.jsx)(M,{geometry:t,material:o,at:D.pictures}),(0,b.jsx)(M,{geometry:z,material:l,at:D.seats}),(0,b.jsx)(M,{geometry:A,material:n,at:D.seats}),(0,b.jsx)(M,{geometry:B,material:h,at:D.seats}),(0,b.jsx)(M,{geometry:C,material:n,at:D.seats}),(0,b.jsx)(M,{geometry:q,material:i,at:D.chairs}),(0,b.jsx)(M,{geometry:r,material:j,at:D.chairs}),(0,b.jsx)(M,{geometry:s,material:j,at:F})]})}var ae=a.i(16633);let af={high:1,medium:.9,low:.75},ag=new g.wq,ah=new g.Es("#ffb14a"),ai=[[[-3.2,1.75,-9.6],[9.6,2,-17.2]],[[3.2,1.75,-9.6],[13.5,2,-17.2]],[[-2.2,1.9,-15],[16.9,1.95,-17.2]]],aj=new g.cE;a.s(["default",0,function({quality:a}){let j=(0,e.f)(a=>a.gl),k=(0,e.f)(a=>a.scene),[u]=(0,f.useState)(()=>new g.P6),[v]=(0,f.useState)(()=>new g.zm(46,1,.05,40)),[x]=(0,f.useState)(()=>({value:1})),[y]=(0,f.useState)(()=>({value:0})),[z]=(0,f.useState)(()=>({value:0})),[A]=(0,f.useState)(()=>({value:0})),B=(0,f.useRef)(null),C=(0,f.useRef)(null),D=(0,f.useRef)(null),E=(0,f.useRef)([]),[F]=(0,f.useState)(()=>({value:0})),G=(0,f.useRef)(null),H=(0,f.useRef)(null),I=(0,f.useMemo)(()=>{let b=()=>new g.qL(4,4,{type:g.HN,samples:"low"===a?2:4,minFilter:g.VV,magFilter:g.VV,resolveDepthBuffer:!1});return{small:b(),full:b()}},[a]),[J]=(0,f.useState)(()=>new g.Zg({vertexShader:l,fragmentShader:m,side:g.tw,uniforms:{...(0,p.O)("uTime","uMode","uPointer","uAccent","uBackground"),uBrand:{value:new g.Es(h.Y)},uWalk:y}})),[K]=(0,f.useState)(()=>new g.Zg({vertexShader:o.o,fragmentShader:n.w,uniforms:{...(0,p.O)("uResolution","uPixelRatio"),uPicture:ae.n,uAlpha:F},depthTest:!1,depthWrite:!1,transparent:!0}));(0,f.useEffect)(()=>()=>{ae.n.value=null,ae.$.target=null,p.n.delete("c2"),I.small.dispose(),I.full.dispose()},[I]),(0,f.useEffect)(()=>()=>{(0,q.C)(u),J.dispose(),K.dispose()},[J,K,u]),(0,d.f)(()=>{let{viewport:b,chapters:c,y:d}=i.v,e=(0,i.w)("c1");for(let b of(y.value=(0,i.p)(c,d),F.value=e>=s.L?1-(0,s.j)(.955,1,y.value):0,K.visible=F.value>0,1===F.value?p.n.add("c2"):p.n.delete("c2"),[I.small,I.full])){let c=af[a]*(b===I.small?.5:1);j.getDrawingBufferSize(ag).multiplyScalar(c).floor(),(b.width!==ag.x||b.height!==ag.y)&&(b.setSize(ag.x,ag.y),j.initRenderTarget(b))}G.current!==a&&k.environment&&(G.current=a,u.environment=k.environment,(0,q.w)(j,u,v,I.small),H.current&&(0,q.w)(j,H.current,v,"none"===r.H[a].post?null:I.small));let f=e<.42?I.small:I.full;if(ae.n.value=f.texture,ae.$.target=null,y.value>=1||e<s.L&&0===(0,s.E)(e))return;u.environment=k.environment,u.environmentIntensity=k.environmentIntensity,function(a,b,c){let{position:d,look:e}=(0,w.K)(b,c),f=(0,s.j)(.32,.5,b);a.fov=c<1?80-6*f:46+9*f,a.aspect=c,a.position.set(...d),a.lookAt(aj.set(...e));let g=.14*(1-.7*(0,s.j)(.33,.38,b)*(1-(0,s.j)(.42,.47,b)));a.rotateY(-p.F.uPointer.value.x*g),a.rotateX(p.F.uPointer.value.y*g*.5),a.updateProjectionMatrix()}(v,y.value,b.width/b.height);let g=(0,w.d)(y.value);B.current&&(B.current.visible=g.hall),C.current&&(C.current.visible=g.pcs),D.current&&(D.current.visible=g.billiards),A.value=v.position.z,z.value=(0,s.j)(.14,.4,y.value);let h=(0,s.j)(.6,.72,y.value);E.current.forEach((a,b)=>{if(!a)return;let[c,d]=ai[b];a.position.set(...h<.5?c:d),a.color.copy(p.F.uAccent.value).lerp(ah,h),a.intensity=2*Math.abs(h-.5)*(h<.5?4.2*z.value:7)}),j.setRenderTarget(f),j.clear(),j.render(u,v),j.setRenderTarget(null),1!==F.value||p.F.uTransition.value.x||(ae.$.target=f)});let L=14;return(0,b.jsxs)(b.Fragment,{children:[(0,c.f)((0,b.jsxs)(b.Fragment,{children:[ai.map((a,c)=>(0,b.jsx)("pointLight",{ref:a=>void(E.current[c]=a),distance:9,decay:1.7},c)),(0,b.jsxs)("group",{ref:B,children:[(0,b.jsx)("mesh",{material:J,position:[0,1.4,-8+L/2],children:(0,b.jsx)("boxGeometry",{args:[3.6,2.8,L]})}),(0,b.jsx)("group",{position:[...w.C.center],scale:w.C.height,children:(0,b.jsx)(t.f,{power:x,halo:!1})})]}),(0,b.jsx)("group",{ref:C,visible:!1,children:(0,b.jsx)(ad,{wake:z,cameraZ:A,quality:a})}),(0,b.jsx)("group",{ref:D,visible:!1,children:(0,b.jsx)(Y,{quality:a})})]}),u),(0,b.jsx)("mesh",{ref:H,material:K,frustumCulled:!1,renderOrder:50,children:(0,b.jsx)("planeGeometry",{args:[2,2]})})]})}],71357)}]);