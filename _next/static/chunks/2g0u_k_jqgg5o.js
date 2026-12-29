(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,16191,a=>{"use strict";let b;var c=a.i(86083),d=a.i(5480),e=a.i(71832),f=a.i(88177),g=a.i(27579),h=a.i(17957),i=a.i(46296),j=a.i(56065),k=a.i(55142),l=a.i(75270);let m=["shell","inner","metal","board","plastic","gold","rubber","chip","print","blade","fins","led","mark"],n=new f.t,o=({at:a=[0,0,0],turn:b=[0,0,0]})=>(n.position.set(...a),n.rotation.set(...b),n.updateMatrix(),n.matrix.clone());class p{position=[];normal=[];tone=[];along=[];spin=[];index=[];add(a,b,c={},d=()=>0,e){let f=this.position.length/3,g=b.getAttribute("position"),h=Math.max(0,m.indexOf(a));for(let a=0;a<g.count;a++)this.along.push(d(g.getX(a),g.getY(a),g.getZ(a)));b.applyMatrix4(o(c)),this.position.push(...g.array),this.normal.push(...b.getAttribute("normal").array);for(let a=0;a<g.count;a++)this.tone.push(h),this.spin.push(...e??[0,0,0,0]);let{index:i}=b;for(let a=0;a<(i?.count??g.count);a++)this.index.push(f+(i?i.getX(a):a));return b.dispose(),this}box(a,b,c,d){return this.add(a,new f.kG(...b),c,d)}block(a,b,c,d){return this.add(a,new k.f(...b,1,c),d)}plate(a,b,c,d,e,g=24){let h=Array.isArray(b)?(0,l.A)(b):b,i=new f.Jy(h,{depth:c-2*d,bevelEnabled:d>0,bevelSize:d,bevelThickness:d,bevelOffset:-d,bevelSegments:1,curveSegments:g});return i.translate(0,0,d-c/2),this.add(a,i,e)}rod(a,b,c,d,e=16){return this.add(a,new f.o1(b,b,c,e),d)}disc(a,b,c,d=24){return this.add(a,new f.x5(b,d),c)}ring(a,b,c,d,e=48){return this.add(a,new f.qZ(b,c,e),d,(a,b)=>Math.atan2(b,a)/(2*Math.PI)+.5)}tube(a,b,c,d=28){let e=new f.$7(b.map(a=>new f.cE(...a)));return this.add(a,new f.Dn(e,d,c,8))}rotor(a,b,c){let d=o(c),e=new f.cE().setFromMatrixPosition(d),g=new f.cE(0,0,1).transformDirection(d),[h,i,j]=[Math.abs(g.x),Math.abs(g.y),Math.abs(g.z)],k=[e.x,e.y,e.z,h>.9?1:i>.9?2:3*(j>.9)];for(let d=0;d<b;d++){let e=r(c,d/b*Math.PI*2),g=function(a){let b=[],c=[];for(let c=0;c<=4;c++){let d=c/4,e=a*(.29+.69*d),f=d*d*.5,g=.29+.07*d;for(let c of[-1,-.2,.6,1]){let h=f+c*g;b.push(Math.cos(h)*e,Math.sin(h)*e,(c-.2*c*c)*a*(.13-.05*d))}}for(let a=0;a<4;a++)for(let b=0;b<3;b++){let d=4*a+b;c.push(d,d+4,d+1,d+1,d+4,d+5)}let d=new f.ld;return d.setAttribute("position",new f.f5(new Float32Array(b),3)),d.setIndex(c),d.computeVertexNormals(),d}(a);g.applyMatrix4(e),this.add("blade",g,{},()=>d/b,k)}let l=new f.o1(.3*a,.33*a,.22*a,20).rotateX(Math.PI/2);return l.applyMatrix4(r(c,0)),this.add("plastic",l,{},void 0,k)}build(){let a=new f.ld,b=(b,c,d)=>a.setAttribute(b,new f.f5(new Float32Array(c),d));return b("position",this.position,3),b("normal",this.normal,3),b("tone",this.tone,1),b("along",this.along,1),b("spin",this.spin,4),a.setIndex(this.index),a}}let q=new f.nd,r=(a,b)=>o(a).multiply(q.makeRotationZ(b)),s=(a,b,c)=>{let[d,e]=[a/2,b/2];return[[-d,-e],[d-.58*c,-e],[d,-e+c],[d,e],[-d+.58*c,e],[-d,e-c]]},t=(a,b)=>{let c=(0,l.A)(a);for(let[a,d,e]of b)c.holes.push(new f.pB().absarc(a,d,e,0,2*Math.PI,!0));return c},u=(a,b)=>{let[c,d]=[a/2,b/2];return[[-c,-d],[c,-d],[c,d],[-c,d]]},v=(a,b,c)=>[[-a/2-c/2,-b/2],[a/2-c/2,-b/2],[a/2+c/2,b/2],[-a/2+c/2,b/2]];var w=a.i(96300);let[x,y,z]=[.48,.5,.24];function A(a,b,{size:c=.25,light:d=!0,depth:e=.05}={}){let{at:f,turn:g=[0,0,0]}=b,h=.462*c;if(a.plate("plastic",t(u(c,c),[[0,0,h]]),e,.004,{at:f,turn:g},14),a.rotor(.97*h,9,{at:f,turn:g}),!d)return;let i=e/2+.0015,[j,k]=g,l=[Math.sin(k)*Math.cos(j),-Math.sin(j),Math.cos(k)*Math.cos(j)];a.ring("led",h,h+.028*c,{at:[f[0]+l[0]*i,f[1]+l[1]*i,f[2]+l[2]*i],turn:g})}let B=(a,b=0)=>(0,l.Q)(l.y,b).map(([b,c])=>[b*a,c*a]),C=[.17,.243,.125];var D=a.i(70360),E=a.i(5151);let F=`
#define TONES 13
attribute float tone, along;
attribute vec4 spin;
uniform mat4 uHome;
uniform float uSpin;
uniform vec3 uTransition;
uniform vec3 uPaint[TONES];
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
  vColor = uPaint[vTone];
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
}`,G=`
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
}`,H=`
${E.H}
${G}
uniform float uPower, uStudio, uApart, uShell, uScanAt, uScanOn, uTouched;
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

  float studioLight = 0.05 + 0.562 * uStudio;
  float wrap = clamp(dot(n, key) * 0.8 + 0.2, 0.0, 1.0);
  float sky = 0.5 + 0.5 * n.y;
  vec3 color = (matte * (wrap * 1.9 + sky * 0.1) + fresnel * keyShine * wrap * 1.6) * studioLight * shade;
  vec3 dull, gloss;
  studio(r, vec2(rough, 0.14), dull, gloss);
  vec3 around = dull * fresnel;
  /* Painted and plastic surfaces have a thin gloss that mirrors the light bars sharply. */
  if (vTone != 2 && vTone != 5 && vTone != 10) around += gloss * (0.05 + 0.6 * pow(1.0 - facing, 5.0));
  around *= mix(0.6, 1.0, metal);
  color += around * (0.13 + 0.87 * uStudio) * shade;
  color += (matte * 3.4 + fresnel * shine * 0.8) * hit * spot * vec3(0.96, 1.0, 0.92) * 3.4 * mix(shade, 1.0, 0.35);
  color += around * spot * 2.2 * mix(shade, 1.0, 0.35);
  /* A cool edge of light keeps the dark shape readable. */
  color += vec3(0.34, 0.6, 0.45) * pow(1.0 - facing, 4.0) * (0.35 + 0.65 * clamp(n.y * 0.6 + 0.4, 0.0, 1.0)) * 0.17 * mix(shade, 1.0, 0.4);

  /* Light strips throw their colour on what stands near them. */
  vec3 led = ledLight(vAlong);
  float power = max(uPower, uTouched * 0.85);
  float near = exp(-length((vRig - vec3(0.4, 0.0, 0.02)) * vec3(2.2, 1.1, 1.8)) * 1.5) + 0.7 * exp(-length(vRig - vec3(-0.17, 0.2, 0.05)) * 7.0) + 0.5 * exp(-abs(vRig.y - 0.34) * 9.0);
  color += uAccent * uPower * near * (matte + f0 * 0.5 + 0.004) * 1.6 * (1.0 - uApart);

  if (vTone == 11) {
    vec3 off = vec3(0.03, 0.036, 0.032) * (0.35 + studioLight + spot);
    color = mix(off, led * 2.1, power);
  } else if (vTone == 12) {
    /* The Q is always Qcore green, never the RGB colour. */
    vec3 off = uBrand * 0.09 * (0.4 + 1.6 * studioLight + spot * 2.0);
    color = mix(off, uBrand * 1.45, power);
  } else if (vTone == 9) {
    color += led * power * 0.07;
  }

  /* The scan line itself, on everything that it passes. */
  color += uAccent * uScanOn * (exp(-abs(above) * 90.0) * 1.9 + 0.22 * exp(-abs(above) * 14.0)) * (1.0 - uApart);
  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,I=`
${G}
uniform float uStudio, uFade;
uniform vec3 uSpot;
varying vec3 vNormal3, vWorld;
void main() {
  vec3 n = normalize(vNormal3) * (gl_FrontFacing ? 1.0 : -1.0);
  vec3 v = normalize(cameraPosition - vWorld);
  float facing = clamp(dot(n, v), 0.0, 1.0);
  float mirror = 0.05 + 0.95 * pow(1.0 - facing, 5.0);
  float away = length(vWorld.xy - uSpot.xy);
  float spot = exp(-away * away * 0.5) * uSpot.z;
  vec3 r = normalize(reflect(-v, n) + vec3(vWorld.xy * 0.16, 0.0));
  vec3 dull, gloss;
  studio(r, vec2(0.02), dull, gloss);
  vec3 light = (dull * 0.35 + vec3(0.86, 1.0, 0.88) * chevronBars(r, vec2(0.03)).x * 1.6) * mirror * (0.3 + spot * 2.4);
  vec3 tint = vec3(0.004, 0.007, 0.005);
  float alpha = clamp(0.05 + max(light.r, max(light.g, light.b)), 0.0, 1.0);
  gl_FragColor = vec4(tint * 0.16 + light, alpha * uFade);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,J=`
varying float vY;
void main() {
  vY = position.y;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,K=`
uniform float uScanAt, uFade, uTime;
uniform vec3 uAccent;
varying float vY;
void main() {
  if (vY < uScanAt) discard;
  float near = exp(-(vY - uScanAt) * 9.0);
  float flow = 0.72 + 0.28 * sin(vY * 40.0 - uTime * 2.2);
  gl_FragColor = vec4(uAccent * (1.0 + near), uFade * flow + near * 0.6);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,L=`
${E.H}
uniform float uPower, uFade, uStudio;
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
  vec3 color = vec3(0.5, 0.62, 0.54) * (spot * 0.05 + uStudio * 0.012) * (1.0 + lines * 1.5) + glow * 0.55;
  float dark = under * 0.85;
  float alpha = max(dark, max(max(color.r, color.g), color.b) * 1.2) * edge * uFade;
  gl_FragColor = vec4(color * (1.0 - under * 0.8), alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,M=`
varying vec2 vUv;
varying vec3 vWorld;
void main() {
  vUv = uv;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}`,N={shell:["#1b211e",.4,.2],inner:["#0a0d0b",.7,0],metal:["#7d8782",.3,1],board:["#0e2118",.5,0],plastic:["#141815",.5,0],gold:["#d9a441",.28,1],rubber:["#0a0c0b",.62,0],chip:["#0a0b0b",.34,0],print:["#aab5ae",.7,0],blade:["#1b211d",.36,0],fins:["#5d6862",.4,.85],led:["#000000",.4,0],mark:["#000000",.4,0]},O=(a,b,{shell:c=!1}={})=>new f.Zg({vertexShader:F,fragmentShader:H,uniforms:{...a,uHome:{value:b},uApart:{value:0},uShell:{value:+!!c},uTouched:{value:0}},side:f.Vs});var P=a.i(91031),Q=a.i(35824),R=a.i(87030);let S=new P.f({case:function(){let a=new p,b=[0,Math.PI/2,0],c=[.262,0,-.262].map(a=>[0,a,.119]);for(let[,d]of(a.plate("shell",t(s(.48,1,.06),c),.022,.005,{at:[.026,0,0],turn:b}),c))A(a,{at:[-.013,d,0],turn:b});for(let c of[-1,1])for(let d=0;d<5;d++)a.plate("led",v(.007,.05,-.03*c),.003,0,{at:[.0385,-.2+.1*d,-.19*c],turn:b});return a.build()},board:function(){let a=new p,[b,c]=[w._.width/2,w._.height/2];a.plate("board",u(w._.width,w._.height),.01,.0015);let[d,e]=w.Z;a.plate("metal",t(u(.115,.125),[[0,0,.044]]),.012,.002,{at:[d,e,.01]}),a.box("chip",[.09,.09,.006],{at:[d,e,.008]}),a.rod("metal",.0025,.12,{at:[d+.066,e,.018]},8);let g=(b,c,d,e,f,g)=>{a.block("metal",[b,c,.03],.004,{at:[d,e,.02]});for(let h=0;h<f;h++){let i=(h+.5)/f-.5;a.box("metal",g?[.94*b,c/f/2,.022]:[b/f/2,.94*c,.022],{at:g?[d,e+i*c,.045]:[d+i*b,e,.045]})}};g(.2,.045,d-.01,e+.125,14,!1),g(.048,.2,d-.115,e,12,!0),a.plate("plastic",s(.085,.3,.04),.065,.005,{at:[-b+.046,c-.165,.037]});for(let d=0;d<4;d++)a.plate("led",v(.007,.055,.03),.003,0,{at:[-b+.03+.013*d,c-.08,.071]});for(let b=0;b<4;b++)for(let c of(a.box("plastic",[.0115,.29,.016],{at:[.099+.022*b,.112,.012]}),[-1,1]))a.box("print",[.012,.012,.022],{at:[.099+.022*b,.112+.15*c,.015]});for(let b of(a.block("metal",[.32,.024,.02],.003,{at:[-.055,-.098,.014]}),a.box("plastic",[.3,.008,.021],{at:[-.055,-.098,.0145]}),[-.18,-.255]))a.box("plastic",[b<-.2?.3:.1,.018,.018],{at:[b<-.2?-.055:-.155,b,.013]});a.plate("metal",s(.13,.13,.035),.02,.003,{at:[.155,-.185,.016]}),a.add("mark",new f.pY((0,l.A)(B(.062))),{at:[.155,-.185,.0275]}),a.plate("metal",s(.19,.045,.014),.012,.002,{at:[-.05,-.218,.013]}),a.block("plastic",[.024,.11,.028],.003,{at:[b-.018,.1,.018]}),a.block("plastic",[.075,.022,.026],.003,{at:[-.1,c-.018,.017]});for(let c=0;c<3;c++)a.block("plastic",[.02,.032,.026],.002,{at:[b-.015,-.055-.04*c,.017]});for(let b=0;b<6;b++)a.box("plastic",[.034,.012,.018],{at:[-.2+.056*b,-c+.014,.012]});let h=(0,l.K)(5);for(let b=0;b<9;b++)a.rod("metal",.0065,.018,{at:[d-.07+.0165*b,e+.088,.014],turn:[Math.PI/2,0,0]},10);for(let b=0;b<8;b++)a.box("chip",[.014,.014,.01],{at:[d-.077,e-.07+.02*b,.01]});for(let b=0;b<42;b++){let[b,c]=[(h()-.5)*.46,-.28+.3*h()],d=h()>.8;a.box(d?"chip":h()>.5?"gold":"print",d?[.02,.014,.006]:[.0055,.003,.004],{at:[b,c,.007],turn:[0,0,h()>.5?Math.PI/2:0]})}for(let d of[-b+.015,.03,b-.015])for(let b of[-c+.015,-.02,c-.015])a.ring("gold",.0055,.0095,{at:[d,b,.0056]},16);return a.build()},cpu:function(){let a=new p;for(let[b,c]of(a.plate("board",u(.088,.088),.004,6e-4),a.plate("metal",s(.074,.074,.009),.008,.002,{at:[0,0,.0055]}),a.block("metal",[.058,.066,.006],.0015,{at:[0,0,.009]}),[[.018,.034],[.009,.024],[0,.03]]))a.box("chip",[c,.0022,4e-4],{at:[-.022+c/2,b,.0121]});a.add("mark",new f.pY((0,l.A)(B(.014))),{at:[.016,-.02,.0123]});for(let b=0;b<11;b++)for(let c of[-1,1])a.box("gold",[.003,.004,.0016],{at:[.0405*c,-.033+.0066*b,.0026]}),a.box("gold",[.004,.003,.0016],{at:[-.033+.0066*b,.0405*c,.0026]});return a.disc("gold",.0022,{at:[-.039,-.039,.0022]},3),a.build()},cooler:function(){let a=new p;a.rod("plastic",.064,.05,{at:[0,0,.01],turn:[Math.PI/2,0,0]},48),a.rod("metal",.0655,.012,{at:[0,0,-.012],turn:[Math.PI/2,0,0]},48),a.ring("led",.05,.0585,{at:[0,0,.0358]},64),a.disc("chip",.049,{at:[0,0,.0355]},48),a.add("mark",new f.pY((0,l.A)(B(.052))),{at:[0,0,.0365]});let[b,c,d]=C;for(let e of(a.block("plastic",[.82,.05,.014],.003,{at:[b,c,d+.118]}),a.block("plastic",[.82,.05,.014],.003,{at:[b,c,d-.118]}),[-1,1]))a.block("plastic",[.04,.052,.25],.004,{at:[b+.39*e,c,d]});for(let e of(a.box("fins",[.745,.04,.222],{at:[b,c,d]}),[-.25,0,.25]))A(a,{at:[b+e,c-.052,d],turn:[Math.PI/2,0,0]});for(let e of[-1,1])a.tube("rubber",[[.02*e,.055,0],[.022*e+.05,.1,.09],[.3+.03*e,.13,.13],[b+.33+.028*e,c-.08,d+.03],[b+.36+.02*e,c-.02,d]],.0125,36);return a.build()},gpu:function(){let a=new p,b=[-.212,0,.212].map(a=>[a,0,.0955]);for(let[c]of(a.plate("shell",t(s(.66,.262,.07),b),.03,.005,{at:[0,0,.042]},40),a.plate("plastic",t(s(.644,.248,.06),b),.05,.003,{at:[0,0,.004]},32),b))a.ring("led",.0885,.0945,{at:[c,0,.037]},56),a.rotor(.086,11,{at:[c,0,.034]});for(let b of[-.106,.106])for(let[c,d]of[[.105,-.022],[-.105,.022]])for(let e=0;e<2;e++)a.plate("led",v(.006,.03,d),.002,0,{at:[b-.008+.016*e,c,.058]});a.box("fins",[.62,.225,.045],{at:[0,0,-.018]}),a.plate("board",u(.6,.235),.005,0,{at:[-.015,-.004,-.043]}),a.plate("metal",s(.65,.25,.05),.008,.002,{at:[0,0,-.052]});for(let b=0;b<5;b++)a.plate("inner",v(.012,.13,.075),.002,0,{at:[.12+.03*b,0,-.0565]});a.box("gold",[.29,.018,.004],{at:[-.12,-.13,-.043]}),a.box("led",[.36,.005,.007],{at:[-.09,.1312,.026]},a=>a/.36+.5),a.add("mark",new f.pY((0,l.A)(B(.05))),{at:[.19,.1285,-.005],turn:[-Math.PI/2,0,0]}),a.block("plastic",[.05,.016,.022],.002,{at:[.265,.13,-.02]}),a.box("metal",[.005,.29,.105],{at:[-.334,-.004,0]});for(let b=0;b<4;b++)a.box("inner",[.007,.04,.02],{at:[-.335,-.09+.054*b,-.03]});for(let b=0;b<8;b++)a.box("inner",[.007,.018,.04],{at:[-.335,-.1+.027*b,.02]});return a.build()},ram:function(){let a=new p;for(let b=0;b<4;b++){let c=(b-1.5)*.022,d=[0,Math.PI/2,0];for(let b of(a.plate("board",u(.084,.274),.003,0,{at:[c,0,0],turn:d}),a.plate("shell",s(.082,.278,.03),.0115,.002,{at:[c,0,.006],turn:d}),a.box("gold",[.0036,.25,.008],{at:[c,0,-.04]}),a.box("led",[.0085,.262,.013],{at:[c,0,.052]},(a,b)=>b/.262+.5),[-1,1]))for(let d=0;d<5;d++)a.plate("metal",v(.004,.044,.026),.0012,0,{at:[c+.0062*b,-.09+.045*d,.006],turn:[0,b*Math.PI/2,0]})}return a.build()},ssd:function(){let a=new p;for(let b of(a.plate("board",u(.167,.046),.004,5e-4),[-.03,.014]))a.block("chip",[.036,.034,.007],.0012,{at:[b,0,.005]});a.block("metal",[.026,.026,.006],.0012,{at:[.053,0,.0045]}),a.box("print",[.058,.006,4e-4],{at:[-.012,.0095,.0087]});for(let b=0;b<3;b++)a.plate("mark",v(.003,.011,.006),4e-4,0,{at:[-.034+.007*b,-.006,.0087]});for(let b=0;b<13;b++)9!==b&&a.box("gold",[.008,.0022,.0046],{at:[.0795,-.018+.003*b,0]});a.ring("gold",.0035,.006,{at:[-.079,0,.0022]},14);for(let b=0;b<8;b++)a.box("gold",[.0024,.0044,.0024],{at:[-.058+b%2*.005,-.016+.0045*b,.003]});return a.build()},psu:function(){let a=new p;a.block("shell",[.333,.17,.3],.006);let b=[-Math.PI/2,0,0];for(let c of(a.disc("inner",.118,{at:[0,.0856,0],turn:b},40),a.ring("metal",.118,.124,{at:[0,.0862,0],turn:b},48),a.rotor(.112,9,{at:[0,.088,0],turn:b}),[.045,.07,.095]))a.ring("metal",c-.0016,c+.0016,{at:[0,.0985,0],turn:b},40);for(let b=0;b<4;b++)a.box("metal",[.236,.0025,.0032],{at:[0,.0975,0],turn:[0,b*Math.PI/4,0]});a.disc("mark",.021,{at:[0,.0995,0],turn:b},6),a.plate("inner",s(.29,.125,.035),.003,0,{at:[0,0,.151]});for(let b=0;b<6;b++)a.plate("led",v(.01,.052,.03),.002,0,{at:[-.1+.022*b,.012,.1535]});for(let[b,c]of[[.028,.09],[.012,.07],[-.004,.08]])a.box("print",[c,.005,.001],{at:[.03+c/2,b,.153]});a.box("print",[.24,.0016,.001],{at:[0,-.034,.153]});for(let b=0;b<7;b++)for(let c=0;c<10;c++)a.disc("inner",.0092,{at:[-.1672,-.062+.0205*b,-.128+.0205*c+b%2*.01],turn:[0,-Math.PI/2,0]},6);a.block("plastic",[.012,.05,.068],.002,{at:[-.168,-.03,.1]}),a.block("plastic",[.014,.03,.02],.002,{at:[-.169,.035,.1]});for(let b=0;b<6;b++){let c=-.1+.036*b,d=.028*Math.sin(1.7*b);a.tube("rubber",[[.165,.02,c],[.22,.026,.9*c],[.27,.075+d,.62*c],[.292,.15+d,.45*c]],.0088,16),a.block("plastic",[.03,.034,.018],.002,{at:[.294,.166+d,.44*c],turn:[0,0,-.2]}),a.box("gold",[.02,.005,.01],{at:[.297,.185+d,.44*c],turn:[0,0,-.2]})}return a.build()},frame:function(){let a=new p,b=(b,c)=>a.block("shell",b,.004,{at:c});b([.96,.012,.48],[0,-y+.006,0]),b([.96,1,.012],[0,0,-z+.006]),b([.96,.012,.06],[0,y-.006,z-.03]),b([.96,.012,.06],[0,y-.006,-z+.03]),b([.05,.012,.48],[-x+.025,y-.006,0]),b([.05,.012,.48],[x-.025,y-.006,0]);for(let b=0;b<22;b++)a.box("inner",[.012,.0072,.37],{at:[-x+.07+.82*b/21,y-.006,0],turn:[0,.35,0]});b([.012,1,.05],[-x+.006,0,z-.025]),b([.012,1,.07],[-x+.006,0,-z+.035]),b([.012,.09,.48],[-x+.006,y-.045,0]),b([.012,.12,.48],[-x+.006,0,0]);for(let b=0;b<6;b++)a.box("metal",[.008,.024,.3],{at:[-x+.006,-.08-.034*b,0]});A(a,{at:[-x+.045,.24,.05],turn:[0,Math.PI/2,0]},{depth:.045}),a.plate("shell",[[-x+.01,-y+.012],[x-.14,-y+.012],[x-.14,w.E-.09],[x-.19,w.E],[-x+.01,w.E]],.012,.003,{at:[0,0,z-.05]}),a.box("shell",[.76,.01,.48-.08],{at:[-.095,w.E-.005,-.03]});for(let b=0;b<4;b++)a.plate("led",v(.01,.07,.04),.003,0,{at:[.02+.03*b,-.385,z-.0425]});for(let b of(a.block("shell",[.018,1,.018],.004,{at:[x-.009,0,z-.012]}),[-.36,.36]))for(let c of[-.15,.15])a.rod("rubber",.032,.025,{at:[b,-y-.012,c]},18);return a.build()},glass:function(){let a=new p;return a.plate("metal",s(.95,.98,.05),.008,.002),a.build()},hologram:function(){let a=[],b=(...b)=>a.push(...b),c=(a,c)=>a.forEach(([d,e],f)=>{let[g,h]=a[(f+1)%a.length];b(d,e,c,g,h,c)}),d=(a,d,e,f)=>{let g=u(a,d).map(([a,b])=>[a+f[0],b+f[1]]);for(let[a,d]of(c(g,f[2]-e/2),c(g,f[2]+e/2),g))b(a,d,f[2]-e/2,a,d,f[2]+e/2)};d(.96,1,.48,[0,0,0]),d(.96-.03,.97,.48-.03,[0,0,0]),b(-x,w.E,z,x-.19,w.E,z,x-.19,w.E,z,x-.14,w.E-.09,z),b(x-.14,w.E-.09,z,x-.14,-y,z,-x,w.E,z,-x,w.E,-z),c(u(.53,.63).map(([a,b])=>[a-.15,b+.08]),-z+.05);for(let a=0;a<12;a++){let c=-x+.09+.78*a/11;b(c,y,-z+.06,c,y,z-.06)}let e=new f.ld;return e.setAttribute("position",new f.f5(new Float32Array(a),3)),e}}),T=new f.cE,U=new f.cE,V=new f.as,W=(a,b,c)=>a+(b-a)*c;function X(){let a={...(0,j.O)("uTime","uMode","uPointer","uAccent","uTransition"),uPower:{value:0},uStudio:{value:0},uScanAt:{value:1},uScanOn:{value:0},uSpin:{value:0},uSpot:{value:new f.cE(0,0,1)},uBrand:{value:new f.Es(D.Y)},uPaint:{value:m.map(a=>new f.Es(N[a][0]))},uSurface:{value:m.map(a=>new f.wq(N[a][1],N[a][2]))}},b=new f.C9,c=(a,c=0)=>(a.frustumCulled=!1,a.renderOrder=c,b.add(a),a),d=R.U.map(b=>{let d=O(a,o(Q.G[b].home));return{id:b,material:d,mesh:c(new f.kE(S.get(b),d))}}),e=c(new f.kE(S.get("frame"),O(a,o({}),{shell:!0}))),g=c(new f.kE(S.get("glass"),new f.Zg({vertexShader:F,fragmentShader:I,uniforms:{...a,uHome:{value:new f.nd},uFade:{value:1}},transparent:!0,depthWrite:!1})),12),h=c(new f.a1(S.get("hologram"),new f.Zg({vertexShader:J,fragmentShader:K,uniforms:{...a,uFade:{value:.3}},transparent:!0,depthWrite:!1})),11),i=c(new f.kE(new f.CQ(2.9,2.9),new f.Zg({vertexShader:M,fragmentShader:L,uniforms:{...a,uFade:{value:1}},transparent:!0,depthWrite:!1})),5);return i.position.y=-.526,i.rotation.x=-Math.PI/2,{group:b,uniforms:a,pose:function(c,f,j){let k=(0,R.a)(c);b.scale.setScalar(f.size*j),b.rotation.set(.16,k.turn,0),b.updateMatrixWorld(),V.copy(b.quaternion).invert(),d.forEach(({id:a,mesh:b,material:e},g)=>{let{home:h,wide:i,tall:j}=Q.G[a],k=(0,R.N)(a,c);T.set(W(i.at[0],j.at[0],f.tall)*f.roomX,W(i.at[1],j.at[1],f.tall)*f.roomY,W(i.at[2],j.at[2],f.tall)*f.size).divideScalar(f.size).applyQuaternion(V),b.position.copy(U.set(...h.at)).lerp(T,k);let l=a=>W(h.turn[a],W(i.turn[a],j.turn[a],f.tall),k);b.rotation.set(l(0),l(1),l(2)),b.scale.setScalar(W(1,W(i.grow,j.grow,f.tall),k)),e.uniforms.uApart.value=Math.min(1,2.5*k),e.uniforms.uTouched.value=(0,R.j)(g,d.length,c)**3}),a.uPower.value=k.power,a.uStudio.value=k.studio,a.uScanAt.value=.6-1.2*k.scan,a.uScanOn.value=Math.min(1,14*k.scan,(1-k.scan)*14),e.visible=k.scan<1,h.visible=k.scan>0,h.material.uniforms.uFade.value=.34-.16*k.open,g.visible=k.glass<1,g.position.set(-.12*k.glass,0,.236+.45*k.glass),g.material.uniforms.uFade.value=1-k.glass,i.visible=k.open<1,i.material.uniforms.uFade.value=1-k.open},anchor:(a,b,c)=>{let{id:e,mesh:f}=d[a],g=b>.5&&Q.G[e].tall.anchor||Q.G[e].anchor;return f.localToWorld(c.set(...g))},dispose:function(){for(let a of[e,g,h,i,...d.map(({mesh:a})=>a)])a.geometry.dispose(),a.material.dispose()}}}let Y=new f.cE;a.s(["default",0,function({progress:a}){let[k]=(0,e.useState)(X);return(0,e.useEffect)(()=>()=>k.dispose(),[k]),(0,d.f)(({camera:c},d)=>{let e=i.v.chapters.find(({id:a})=>"c5"===a),{y:l,viewport:m,pointerSeen:n}=i.v,{width:o,height:p}=m,{free:q}=m,r=e?f.rB.clamp((e.start-l)/p,0,1):1,s=e?f.rB.clamp((l-e.end)/p,0,1):1;if(k.group.visible=!!e?.pinned&&r<1&&s<1,!k.group.visible)return;let t=2*Math.tan(f.rB.degToRad(c.fov)/2)*c.position.z,u=t*q/p,v=a()-.35*r,{open:w}=(0,R.a)(v),x=i.v.anchors[v<.5?"c5-intro":"c5-end"],y=(0,Q.Q)(o,q,w,1-w,x?.fixed?x.y:void 0),z=(t-u)/2-i.v.drop/2*t/p;k.group.position.set(y.x*u,y.y*u+z+(s-r)*t,0);let{uSpot:A,uSpin:B,uPower:C}=k.uniforms,{freeze:D}=(0,g.E)(),{x:E,y:F}=j.F.uPointer.value,G=j.F.uTime.value;if(b??=!matchMedia("(any-pointer: fine)").matches,!n||b||D){let a=D?[-.24,.16]:[.2*Math.sin(.62*G),.17*Math.cos(.47*G)];A.value.set((y.x+a[0]*Math.min(1,o/q))*u,(y.y+a[1])*u+z,1)}else A.value.set(E*t*o/p/2,F*t/2,1);k.pose(v,y,u),B.value=D?.4:(B.value+d*C.value*9)%(2*Math.PI),h.f.at=R.U.map((a,b)=>(k.anchor(b,y.tall,Y).project(c),{x:(Y.x+1)/2*o,y:(1-Y.y)/2*p-i.v.drop/2})),h.f.draw?.(a())}),(0,c.jsx)("primitive",{object:k.group,visible:!1})},"prepare",0,()=>S.prepare()],16191)}]);