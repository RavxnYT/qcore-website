(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,82457,a=>{"use strict";let b,c,d,e;var f=a.i(86083),g=a.i(5480),h=a.i(71832),i=a.i(88177),j=a.i(79194),k=a.i(79369),l=a.i(27579);let m=null;function n(a){m?.isConnected||(m=document.getElementById("c8"),b=void 0),m&&a!==b&&(b=a,a&&(m.dataset.lines=a),a?m.querySelectorAll("[data-bracket] path").forEach(a=>{a.setAttribute("pathLength","1"),a.style.strokeDasharray="1",a.style.strokeDashoffset="0"}):delete m.dataset.lines)}var o=a.i(46296),p=a.i(73211),q=a.i(56065),r=a.i(99501),s=a.i(60751),t=a.i(63181),u=a.i(45226),v=a.i(75270),w=a.i(91031),x=a.i(77309);let y={x:t.J.playLength/2-.045,z:t.J.playWidth/2-.045},z=[{x:-1.262,z:-.627,r:.061},{x:0,z:-.655,r:.056},{x:1.262,z:-.627,r:.061},{x:1.262,z:.627,r:.061},{x:0,z:.655,r:.056},{x:-1.262,z:.627,r:.061}],A=x.default.balls.map(a=>a.map(([a,b,c,d,e,f,g])=>({from:a,x:b,z:c,vx:d,vz:e,ax:f,az:g}))),B=x.default.ends,C=Math.atan2(A[0][0].vz,A[0][0].vx);function D(a,b){let c=((a,b)=>{let c=a.length-1;for(;c>0&&a[c].from>b;)c--;return a[c]})(A[a],b),d=Math.max(0,Math.min(b,B)-c.from);return{x:c.x+c.vx*d+c.ax*d*d/2,z:c.z+c.vz*d+c.az*d*d/2}}function E(a){let b=A[a],c=[],d=0;return b.forEach((e,f)=>{let g=b[f+1]?.from??e.from,h=g>e.from?6:1;for(let b=0;b<h;b++){let f=e.from+(g-e.from)*b/h,{x:i,z:j}=D(a,f),k=c.at(-1),l=k?Math.hypot(i-k.x,j-k.z):0;k&&l<.002||(d+=l,c.push({x:i,z:j,way:d,time:f}))}}),{points:c,length:d}}let F=(e=[...[(d=(c=A.map((a,b)=>({ball:b,...D(b,B)}))).filter(({ball:a})=>0!==a&&8!==a).sort((a,b)=>a.x-b.x)).slice(0,8),d.slice(8,12),d.slice(12)].flatMap(a=>a.sort((a,b)=>a.z-b.z)),c[8]],A.map((a,b)=>b?e.findIndex(a=>a.ball===b):null));function G(a,b){let c=a.slice(1).map((b,c)=>Math.hypot(b.x-a[c].x,b.y-a[c].y)),d=b*c.reduce((a,b)=>a+b,0);for(let[b,e]of c.entries()){if(d<=e||b===c.length-1){let c=e?Math.min(1,d/e):0,[f,g]=[a[b],a[b+1]];return{x:f.x+(g.x-f.x)*c,y:f.y+(g.y-f.y)*c}}d-=e}return a[0]}let H=a=>{let b=0;return a.map((c,d)=>(d&&(b+=Math.hypot(c.x-a[d-1].x,c.y-a[d-1].y)),b)).map(a=>a/b)},{height:I,length:J,width:K,playLength:L,playWidth:M}=t.J;function N(a,b){let c=a.index?a.toNonIndexed():a;return c.deleteAttribute("uv"),c.setAttribute("tone",new i.f5(new Float32Array(c.getAttribute("position").count).fill(b),1)),c}let O=a=>{let b=(0,u.M)(a);return a.forEach(a=>a.dispose()),b},P=(a,b,c,d)=>new i.Jy(a,{depth:Math.max(.001,b-2*d),bevelEnabled:d>0,bevelSize:d,bevelThickness:d,bevelSegments:2,bevelOffset:-d,curveSegments:6}).rotateX(-Math.PI/2).translate(0,c+d,0),Q=new w.f({wood:function(){return O([N(P(function(){let[a,b,c]=[J/2,K/2,.075],d=new i.Ow;return d.moveTo(-a+c,-b).lineTo(a-c,-b).absarc(a-c,-b+c,c,-Math.PI/2,0),d.lineTo(a,b-c).absarc(a-c,b-c,c,0,Math.PI/2),d.lineTo(-a+c,b).absarc(-a+c,b-c,c,Math.PI/2,Math.PI),d.lineTo(-a,-b+c).absarc(-a+c,-b+c,c,Math.PI,1.5*Math.PI),d.holes.push(function(){let[a,b]=[L/2,M/2],c=new i.pB,d=[];for(let c of[1,2,3,4,5,0]){let{x:e,z:f,r:g}=z[c],h=0===e,[i,j]=[Math.sqrt(g*g-(b-Math.abs(f))**2),Math.sqrt(g*g-(a-Math.abs(e))**2)],k=f<0,l=h?[[k?-i:i,k?-b:b],[k?i:-i,k?-b:b]]:[[e-Math.sign(e)*i,Math.sign(f)*b],[Math.sign(e)*a,f-Math.sign(f)*j]];h||e>0==f<0||l.reverse();let[m,n]=l.map(([a,b])=>Math.atan2(b-f,a-e)),o=((n-m)%(2*Math.PI)+2*Math.PI)%(2*Math.PI);for(let a=0;a<=14;a++){let b=m+o*a/14;d.push([e+Math.cos(b)*g,f+Math.sin(b)*g])}}return d.forEach(([a,b],d)=>d?c.lineTo(a,b):c.moveTo(a,b)),c.closePath(),c}()),d}(),.056,I,.006),0),N(new i.kG(J-.07,.19,K-.07).translate(0,I-.0965,0),0),...(function(){let[a,b]=[L/2,M/2],c=(a,c)=>{let d=new i.Ow,e=[.054*c,.072*c],f=[1.2015*c,1.1595*c];return d.moveTo(e[0],a*b).lineTo(f[0],a*b),d.lineTo(f[1],a*y.z).lineTo(e[1],a*y.z).closePath()},d=b=>{let c=new i.Ow,[d,e]=[.5665,.5245];return c.moveTo(b*a,-d).lineTo(b*a,d),c.lineTo(b*y.x,e).lineTo(b*y.x,-e).closePath()};return[c(-1,-1),c(-1,1),c(1,-1),c(1,1),d(-1),d(1)]})().map(a=>N(P(a,.038,I,.005),1))])},details:function(){let a=[];for(let b of[-1,1])for(let c of[-1,1])a.push(N(new i.o1(.085,.055,I-.19,20).translate(b*(J/2-.27),(I-.19)/2,c*(K/2-.24)),0));for(let{x:b,z:c,r:d}of z){a.push(N(new i.x5(d+.001,32).rotateX(-Math.PI/2).translate(b,I+.0012,c),2));let e=0===b?1.16*Math.PI:1.42*Math.PI,f=Math.atan2(c,0===b?0:Math.sign(b)*Math.abs(c));a.push(N(new i.fa(d+.003,.0055,6,22,e).rotateZ(f-e/2).rotateX(Math.PI/2).translate(b,I+.0555,c),3))}let b=(a,b,c)=>{let[d,e]=c?[.0055,.0115]:[.0115,.0055],f=new i.Ow().moveTo(-d,0).lineTo(0,-e).lineTo(d,0).lineTo(0,e).closePath();return N(new i.pY(f).rotateX(-Math.PI/2).translate(a,I+.0564,b),4)};for(let c of[-1,1]){for(let d of[-3,-2,-1,1,2,3])a.push(b(d*L/8,c*(M/2+.077),!1));for(let d of[-1,0,1])a.push(b(c*(L/2+.077),d*M/4,!0))}return O(a)},cue:function(){let a=(a,b,c,d,e)=>N(new i.o1(c,d,b-a,20).rotateZ(-Math.PI/2).translate(-(a+b)/2,0,0),e);return O([a(0,.008,.0058,.0062,6),a(.008,.03,.0062,.0064,4),a(.03,.74,.0064,.0103,5),a(.74,.76,.0104,.0106,3),a(.76,1.45,.0106,.0148,0)])},trails:function(){let a={table:[],tableNext:[],bracket:[],bracketNext:[],way:[]};for(let{ball:b,share:c,table:d,bracket:e}of function(a=A.map((a,b)=>E(b))){return a.map((a,b)=>{let c=a.points.map(({x:a,z:b})=>({x:a,y:b})),d=F[b],e=null==d?c:j.i[d].points.map(([a,b])=>({x:a,y:b})),f=H(c).map((a,b)=>({share:a,table:c[b],bracket:G(e,a)})),g=(a,b,d)=>{let g=f.find(b=>.004>Math.abs(b.share-a));g&&d?Object.assign(g,b):g||f.push({share:a,table:G(c,a),bracket:G(e,a),...b})};H(e).forEach((a,b)=>g(a,{bracket:e[b]},!0));for(let a=0;a<=44;a++)g(a/44,{},!1);return f.sort((a,b)=>a.share-b.share),{ball:b,share:f.map(({share:a})=>a),table:f.map(a=>a.table),bracket:f.map(a=>a.bracket)}})}())for(let f=0;f+1<c.length;f++){let g=(b,c,...d)=>d.forEach(d=>{let{x:e,y:f}=c[Math.max(0,Math.min(c.length-1,d))];a[b].push(e,f)});g("table",d,f,f+1),g("tableNext",d,f-1,f+2),g("bracket",e,f,f+1),g("bracketNext",e,f-1,f+2),a.way.push(c[f],c[f+1],b,+!f+(f+2<c.length?0:2))}let b=new i.Kx;for(let[c,d]of(b.setAttribute("position",new i.f5(new Float32Array([0,-1,0,1,-1,0,1,1,0,0,1,0]),3)),b.setIndex([0,1,2,0,2,3]),Object.entries(a)))b.setAttribute(c,new i.VZ(new Float32Array(d),4));return b.instanceCount=a.way.length/4,b}});var R=a.i(79125),S=a.i(52e3);let T=`
attribute float tone;
varying vec3 vAt, vNormal2;
flat varying int vTone;
#ifdef CUE
uniform mat4 uCue;
#endif
void main() {
  vTone = int(tone + 0.5);
  vec4 at = vec4(position, 1.0);
  vNormal2 = normal;
  #ifdef CUE
  at = uCue * at;
  vNormal2 = mat3(uCue) * normal;
  #endif
  vAt = at.xyz;
  gl_Position = projectionMatrix * modelViewMatrix * at;
}`,U=`
uniform float uTop;
void cutEdge() { if (gl_FragCoord.y > uTop) discard; }`,V=`
${U}
${S.K}
${S.A}
${R.C}
uniform float uShow;
uniform vec3 uEye;
/* The lamps of this table are a little whiter than in the hall, or the colours of the balls would be lost. */
const vec3 WARM = vec3(1.0, 0.66, 0.33);`,W=`
  #include <tonemapping_fragment>
  #include <colorspace_fragment>`,X=`
${V}
varying vec3 vAt, vNormal2;
flat varying int vTone;
/* Wood, cloth, hole, metal, inlay, maple, tip of the cue. */
const vec3 TONE[7] = vec3[7](vec3(0.06, 0.026, 0.012), vec3(0.012, 0.13, 0.05), vec3(0.0), vec3(0.16, 0.14, 0.11), vec3(0.75, 0.68, 0.52), vec3(0.5, 0.3, 0.13), vec3(0.05, 0.14, 0.32));
void main() {
  cutEdge();
  vec3 n = normalize(vNormal2);
  vec3 view = normalize(vAt - uEye);
  vec3 base = TONE[vTone];
  float gloss = 0.0;
  if (vTone == 0) {
    /* The grain follows each side of the frame. The corners meet at 45 degrees. */
    #ifdef CUE
    vec2 g = vec2(vAt.x * 3.0, vAt.z * 90.0);
    #else
    vec2 room = vec2(${(0,R.f)(t.J.length/2)}, ${(0,R.f)(t.J.width/2)}) - abs(vAt.xz);
    vec2 g = room.x > room.y ? vAt.xz * vec2(1.6, 34.0) : vAt.zx * vec2(1.6, 34.0) + 9.0;
    #endif
    float grain = noise(g) * 0.55 + noise(g * vec2(2.1, 3.7) + 5.0) * 0.45;
    base *= 0.55 + 0.9 * grain;
    gloss = 0.55;
  } else if (vTone == 1) {
    base *= 0.93 + 0.1 * noise(vAt.xz * 700.0);
  } else if (vTone == 3) gloss = 1.2;
  else if (vTone == 5) {
    base *= 0.86 + 0.24 * noise(vec2(vAt.x * 5.0, vAt.z * 160.0));
    gloss = 0.5;
  }
  float up = 0.5 + 0.5 * n.y;
  vec3 light = WARM * (pool(vAt.xz, 0.6) * 1.2 + 0.1) * up * up;
  /* Light that comes back from the cloth. */
  light += vec3(0.02, 0.1, 0.035) * (1.0 - up);
  vec3 color = base * light;
  /* Lacquer mirrors the row of lamps as one soft band. */
  vec3 ray = reflect(view, n);
  if (gloss > 0.0 && ray.y > 0.05) {
    vec2 hit = vAt.xz + ray.xz * ((LAMP_Y - vAt.y) / ray.y);
    float band = exp(-sq(max(abs(hit.x) - 0.95, 0.0) / 0.35) - sq(hit.y / 0.34));
    float fresnel = 0.05 + 0.95 * pow(1.0 - clamp(-dot(view, n), 0.0, 1.0), 5.0);
    color += LAMP * band * 1.5 * fresnel * gloss;
  }
  gl_FragColor = vec4(color, uShow);
  ${W}
}`,Y=`
varying vec2 vAt;
void main() {
  vAt = position.xz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,Z=`
${V}
varying vec2 vAt;
void main() {
  cutEdge();
  float weave = 0.93 + 0.07 * noise(vAt * 900.0) + 0.07 * (noise(vAt * 11.0) - 0.5);
  float light = pool(vAt * vec2(1.0, 1.12), 0.5) + 0.035;
  vec2 toRail = vec2(${(0,R.f)(t.J.playLength/2-.045)}, ${(0,R.f)(t.J.playWidth/2-.045)}) - abs(vAt);
  float shadow = 1.0 - 0.55 * exp(-max(min(toRail.x, toRail.y), 0.0) / 0.02);
  /* Head string and foot spot, as thin as chalk. */
  float line = fwidth(vAt.x);
  float marks = 0.1 * smoothstep(0.0011 + line, 0.0011, abs(vAt.x + ${(0,R.f)(t.J.playLength/4)}));
  marks = max(marks, 0.3 * smoothstep(0.0075 + line, 0.0075, distance(vAt, vec2(0.5, 0.0))));
  vec3 cloth = mix(vec3(0.012, 0.17, 0.066) * weave, vec3(0.5), marks);
  vec3 color = cloth * (WARM * light * 0.92 + vec3(0.5, 0.62, 0.55) * 0.028) * shadow;
  gl_FragColor = vec4(color, uShow);
  ${W}
}`,$=`
varying vec2 vOff, vAway;
void main() {
  vec2 ball = instanceMatrix[3].xz;
  vOff = position.xz * 0.17;
  float lampX = clamp(floor(ball.x / ${(0,R.f)(t.u.spacing)} + 0.5), -1.0, 1.0) * ${(0,R.f)(t.u.spacing)};
  vAway = (ball - vec2(lampX, 0.0)) * 0.034;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(ball.x + vOff.x, ${(0,R.f)(t.J.height+.0016)}, ball.y + vOff.y, 1.0);
}`,_=`
${U}
uniform float uShow, uBalls;
varying vec2 vOff, vAway;
void main() {
  cutEdge();
  float dark = 1.0 - 0.85 * exp(-dot(vOff, vOff) / 0.00042);
  dark *= 1.0 - 0.5 * exp(-dot(vOff - vAway, vOff - vAway) / 0.0013);
  gl_FragColor = vec4(vec3(0.0), (1.0 - dark) * uShow * uBalls);
}`,aa=`
attribute float number;
varying vec2 vField;
varying vec3 vAt, vNormal2;
void main() {
  vec4 at = instanceMatrix * vec4(position, 1.0);
  vAt = at.xyz;
  vNormal2 = normalize(mat3(instanceMatrix) * normal);
  vField = (vec2(mod(number, 4.0), 3.0 - floor(number / 4.0)) + clamp(uv, 0.004, 0.996)) / 4.0;
  gl_Position = projectionMatrix * modelViewMatrix * at;
}`,ab=`
${V}
uniform sampler2D uFields;
uniform float uBalls;
varying vec2 vField;
varying vec3 vAt, vNormal2;
void main() {
  cutEdge();
  vec3 n = normalize(vNormal2);
  vec3 view = normalize(vAt - uEye);
  vec3 paint = texture2D(uFields, vField).rgb;
  float above = smoothstep(-0.4, 1.0, n.y);
  vec3 light = WARM * (pool(vAt.xz, 0.66) * 0.95 + 0.1) * above + vec3(0.02, 0.16, 0.055) * smoothstep(0.3, -0.9, n.y) * 0.8;
  vec3 color = paint * light * mix(0.6, 1.0, uShow);
  vec3 ray = reflect(view, n);
  float fresnel = 0.045 + 0.95 * pow(1.0 - clamp(-dot(view, n), 0.0, 1.0), 5.0);
  if (ray.y > 0.02) {
    vec2 hit = vAt.xz + ray.xz * ((LAMP_Y - vAt.y) / ray.y);
    color += LAMP * smoothstep(0.2, 0.14, nearestLamp(hit)) * (0.32 + fresnel * 2.0) * 2.4 * uShow;
    /* The 8 at the end of the bracket has no lamps above it, only a soft light from the upper left. */
    color += vec3(0.8, 1.0, 0.85) * smoothstep(0.93, 1.0, dot(ray, vec3(-0.72, 0.5, -0.48))) * 0.4 * (1.0 - uShow);
  } else color += vec3(0.02, 0.2, 0.06) * LAMP * fresnel;
  gl_FragColor = vec4(color, uBalls);
  ${W}
}`,ac=`
varying vec2 vAt;
void main() {
  vAt = position.xz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,ad=`
${U}
uniform float uShow;
varying vec2 vAt;
void main() {
  cutEdge();
  vec2 q = max(abs(vAt) - vec2(${(0,R.f)(t.J.length/2-.12)}, ${(0,R.f)(t.J.width/2-.12)}), 0.0);
  float dark = smoothstep(0.62, 0.0, length(q));
  gl_FragColor = vec4(vec3(0.0), dark * dark * 0.75 * uShow);
}`,ae=t.J.height+t.$,af=`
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
}`,ag=`
${S.A}
${U}
uniform float uShow, uWidth, uGlow, uFade, uReach;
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
  float light = max(core, halo * uGlow);
  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor = vec4(gl_FragColor.rgb * light, core) * alpha;
}`,ah=["#fff4dc","#ffc62e","#4f86ff","#ff4b3a","#a46bff","#ff8a2e","#2fe08a","#ff5f7c","#d9e6da"],ai=()=>({uEye:{value:new i.cE},uTop:{value:1e9},uBuffer:{value:new i.wq(1,1)},uShow:{value:1},uBalls:{value:1},uCue:{value:new i.nd},uCueShow:{value:1},uBoxX:{value:new i.$i},uBoxY:{value:new i.wq},uHead:{value:new Float32Array(16)},uStraight:{value:new Float32Array(16)},uWidth:{value:3},uGlow:{value:1},uFade:{value:1},uReach:{value:20},uInk:{value:new i.Es}}),aj=new i.nd,ak=new i.nd,al=new i.FS,am=new i.nd,an=new i.cE,ao=new i.cE;class ap{paths=A.map((a,b)=>E(b));turns;axis=new i.cE;step=new i.as;constructor(a){this.turns=this.paths.map(({points:b},c)=>{let{tilt:d,turn:e}=a[c],f=[new i.as().setFromEuler(new i.FS(d,e,0,"YXZ"))];return b.slice(1).forEach((a,d)=>{let e=this.roll(c,d,a.way-b[d].way);f.push(f[d].clone().premultiply(e))}),f})}roll(a,b,c){let{points:d}=this.paths[a],[e,f]=[d[b],d[b+1]??d[b]],g=Math.hypot(f.x-e.x,f.z-e.z)||1;return this.axis.set((f.z-e.z)/g,0,-(f.x-e.x)/g),this.step.setFromAxisAngle(this.axis,c/t.$)}at(a,b,c,d){let e=this.paths[a],f=function(a,b,c){let{points:d}=a,e=d.length-1;for(;e>0&&d[e].time>c;)e--;let f=d[e],{x:g,z:h}=D(b,c);return Math.min(d[e+1]?.way??a.length,f.way+Math.hypot(g-f.x,h-f.z))}(e,a,b),g=e.points.length-1;for(;g>0&&e.points[g].way>f;)g--;d.copy(this.turns[a][g]).premultiply(this.roll(a,g,f-e.points[g].way));let{x:h,z:i}=D(a,b);return c.set(h,ae,i),f/e.length}}let aq=a=>Math.min(1,Math.max(0,a)),ar=(a,b,c)=>a+(b-a)*c,as=2*Math.tan(17.5*Math.PI/180);var at=a.i(59530);let au=new i.FS,av=new i.as,aw=new i.as,ax=new i.cE,ay=new i.cE(0,1,0),az=new i.cE,aA=new i.as,aB=new i.cE,aC=new i.nd;a.s(["default",0,function({progress:a,quality:b}){let c=(0,h.useRef)(null),d=(0,h.useRef)(null),e=(0,h.useRef)(null),m=(0,h.useRef)(null),u=(0,h.useRef)(null),w=(0,h.useRef)(null),[x]=(0,h.useState)(ai),[y]=(0,h.useState)(()=>{let a;return new ap((a=(0,v.K)(29),Array.from({length:16},()=>({tilt:(a()-.5)*1.5,turn:a()*Math.PI*2}))))}),[z]=(0,h.useState)(s.f);(0,h.useEffect)(()=>()=>z.dispose(),[z]),(0,h.useEffect)(()=>()=>n(null),[]);let A={wood:(0,at.I)(()=>Q.get("wood")),details:(0,at.I)(()=>Q.get("details")),cue:(0,at.I)(()=>Q.get("cue")),trails:(0,at.I)(()=>Q.get("trails")),cloth:(0,at.I)(()=>new i.CQ(t.J.playLength,t.J.playWidth).rotateX(-Math.PI/2).translate(0,t.J.height+6e-4,0)),ground:(0,at.I)(()=>new i.CQ(t.J.length+1.4,t.J.width+1.4).rotateX(-Math.PI/2).translate(0,.35,0)),spot:(0,at.I)(()=>new i.CQ(1,1).rotateX(-Math.PI/2))},[E]=(0,h.useState)(()=>(function(a){let[b,c]="high"===a?[40,26]:"medium"===a?[30,20]:[22,14],d=new i.Gu(t.$,b,c);return d.setAttribute("number",new i.VZ(Float32Array.from({length:16},(a,b)=>b),1)),d})(b));(0,h.useEffect)(()=>()=>E.dispose(),[E]);let[G]=(0,h.useState)(()=>{let a;return a={uEye:x.uEye,uShow:x.uShow,uTop:x.uTop},{table:new i.Zg({vertexShader:T,fragmentShader:X,uniforms:a,transparent:!0}),cue:new i.Zg({vertexShader:T,fragmentShader:X,defines:{CUE:1},uniforms:{...a,uShow:x.uCueShow,uCue:x.uCue},transparent:!0}),cloth:new i.Zg({vertexShader:Y,fragmentShader:Z,uniforms:a,transparent:!0}),ground:new i.Zg({vertexShader:ac,fragmentShader:ad,uniforms:a,transparent:!0,depthWrite:!1}),spot:new i.Zg({vertexShader:$,fragmentShader:_,uniforms:{uShow:x.uShow,uTop:x.uTop,uBalls:x.uBalls},transparent:!0,depthWrite:!1}),ball:new i.Zg({vertexShader:aa,fragmentShader:ab,uniforms:{...a,uBalls:{value:1},uFields:{value:z}},transparent:!0}),trail:new i.Zg({vertexShader:af,fragmentShader:ag,uniforms:{...x,...(0,q.O)("uResolution"),uHeight:{value:ae},uPaint:{value:Array.from({length:16},(a,b)=>new i.Es(ah[b>8?b-8:b]))}},transparent:!0,depthTest:!1,depthWrite:!1,blending:i.UM,blendSrc:i.Vt,blendDst:i.oL})}});return(0,h.useEffect)(()=>()=>Object.values(G).forEach(a=>a.dispose()),[G]),(0,g.f)(({camera:b,gl:f})=>{var g,h;let s,v,z,A,E,H=c.current;if(!H||!d.current||!e.current||!m.current||!u.current||!w.current)return;let I=o.v.chapters.find(({id:a})=>"c7"===a),{y:J,viewport:K,anchors:L}=o.v,{width:M,height:N,free:O}=K,P=I?i.rB.clamp((I.start-J)/N,0,1):1,Q=I?Math.max(0,J-I.end):N,R=L["c7-bracket"],S=M>=1024?L["c8-bracket"]:void 0,T=!!(I?.pinned&&R&&S),U=o.v.chapters.find(({id:a})=>"c8"===a),V=T?S.y+(S.fixed?U?.top??0:0)-J-R.y:0;if(H.visible=!!I?.pinned&&!!R&&P<1&&(T?V>0:Q<N),n(T?V>0?"wait":"here":null),!H.visible||!R)return;let W=a(),{freeze:X}=(0,l.E)(),Y=L["c7-intro"],Z=function(a,b,c,d,e){let f=b<c,g=b>=1024||b/d>1.5,h=(0,r.j)(.14,.5,a),i=84/c,[j,k]=f?[t.J.width,t.J.length]:[t.J.length,t.J.width],l=d/c-i-.025,m=Math.max(1.02*k/l,1.05*j*c/b)/as,n=g?l:Math.max(.25,(e??.7*d)/c-i),o=g?ar(2.15,2.5,aq(1.9-b/c)):2.3/Math.min(1.15,1.5*n);return{x:ar(g?-.1:-.13,0,h),z:0,yaw:ar(g?-1.27:-1.38,f?-Math.PI/2:0,h),pitch:ar(g?.42:.6,Math.PI/2,h),distance:Math.exp(ar(Math.log(o),Math.log(m),h)),right:ar(g?b/c*(b>=1280?.225:.28):0,0,h),up:ar(g?-.05:.5-i-.47*n,((c-d)/c-i)/2,h)}}(W,M,N,O,Y?.fixed?Y.y:void 0),$=X?0:1-(0,r.j)(.3,.5,W);Z.yaw-=.07*q.F.uPointer.value.x*$,Z.pitch-=.04*q.F.uPointer.value.y*$,Z.up+=(Q-o.v.drop/2)/N-P,g=H.matrix,s=2*Math.tan(i.rB.degToRad(b.fov)/2)*Z.distance,g.copy(b.matrixWorld),g.multiply(ak.makeTranslation(Z.right*s,Z.up*s,-Z.distance)),al.set(-Z.pitch,Z.yaw,0,"YXZ"),g.multiply(aj.makeRotationFromEuler(al).invert()),g.multiply(ak.makeTranslation(-Z.x,-t.J.height,-Z.z)),H.matrixWorldNeedsUpdate=!0;let _=(h=H.matrix,am.copy(h).invert(),an.setFromMatrixPosition(b.matrixWorld).applyMatrix4(am),{eye:v=an.clone(),at(a,c){ao.set(a/M*2-1,1-c/N*2,.5).unproject(b).applyMatrix4(am).sub(v);let d=(ae-v.y)/ao.y;return{x:v.x+ao.x*d,z:v.z+ao.z*d}}});x.uEye.value.copy(_.eye);let aa=f.getDrawingBufferSize(x.uBuffer.value);x.uTop.value=P>0?(1-P)*aa.y:1e9;let ab=R.y-(T?0:Q)-P*N,ac=_.at(R.x,ab),ad=_.at(R.x+R.width,ab),af=_.at(R.x,ab+R.height),{uBoxX:ag,uBoxY:ah,uHead:ai,uStraight:ap}=x;ag.value.set(ac.x,ac.z,ad.x-ac.x,ad.z-ac.z),ag.value.z/=j.s.width,ag.value.w/=j.s.width,ah.value.set(af.x-ac.x,af.z-ac.z).divideScalar(j.s.height);let at=B*aq((W-.17)/(.6-.17))**2.4,aD=1-(0,r.j)(.66,.78,W);x.uShow.value=aD,x.uBalls.value=1-(0,r.j)(.655,.69,W),d.current.visible=aD>0,u.current.visible=x.uBalls.value>0;let aE=T?(0,r.j)(.1*N,.45*N,V):1;for(let a=0;a<16;a++){ai.value[a]=y.at(a,at,az,aA);let b=F[a],c=1-aD;if(null!=b){let{round:d,points:e}=j.i[b],f=j.i.findIndex(a=>a.round===d),g=function(a,b,c){let d=aq((a-(.66+(b+.8*c)/3.8*(.87-.66-.13)))/.13);return d*d*d*(d*(6*d-15)+10)}(W,d,(b-f)/Math.max(1,8/2**d-1));ap.value[a]=g;let[h,k]=e.at(-1),{x:l,y:m,z:n,w:o}=ag.value;if(az.x+=(l+n*h+ah.value.x*k-az.x)*g,az.z+=(m+o*h+ah.value.y*k-az.z)*g,c=(0,r.j)(.1,.8,g),8===a){let a=(0,r.j)(.1,1,g),b=34*Math.hypot(n,o);az.x+=34*n*a,az.z+=34*o*a,av.setFromEuler(au.set(-Math.PI/2,M<N?-Math.PI/2:0,0,"YXZ")),ax.subVectors(_.eye,az).normalize(),aA.slerp(av.premultiply(aw.setFromUnitVectors(ay,ax)),a),c=1-i.rB.lerp(1,b/t.$*aE,a)}}m.current.setMatrixAt(a,aC.compose(az,aA,aB.setScalar(1-c))),u.current.setMatrixAt(a,aC.makeTranslation(az))}m.current.instanceMatrix.needsUpdate=!0,u.current.instanceMatrix.needsUpdate=!0,G.ball.depthTest=W<.665;let aF=(z=.17*(0,r.j)(.03,.115,W),A=aq((W-.115)/(.17-.115))**2,E=(0,r.j)(.17+.01,.17+.13,W),{gap:W<.17?ar(.016+z,0,A):-.045*(0,r.j)(.17,.17+.012,W)+.75*E,lift:.12*E,shown:1-(0,r.j)(.17+.05,.17+.12,W)});!X&&W<.03&&(aF.gap+=(1+Math.sin(2.3*q.F.uTime.value))*.011*(0,r.j)(.03,.01,W)),function(a,{gap:b,lift:c}){let{x:d,z:e}=D(0,0),f=t.$+b;a.makeTranslation(d-Math.cos(C)*f,ae+.003+c,e-Math.sin(C)*f),a.multiply(aj.makeRotationFromEuler(al.set(0,-C,-.062,"YXZ")))}(x.uCue.value,aF),x.uCueShow.value=aF.shown,e.current.visible=aF.shown>0,w.current.visible=at>0;let aG=(0,r.j)(.7,.88,W),aH=R.width/j.s.width*j.K;x.uWidth.value=i.rB.lerp(i.rB.clamp(M/520,1.7,3),S?aH:Math.max(2,aH),aG),x.uGlow.value=T?(0,r.j)(0,.3*N,V):1,x.uReach.value=6*x.uWidth.value,x.uFade.value=.75*aD;let{hue:aI}=p.j.getState(),aJ=document.querySelector('#c8 [data-ink="lamp"]')?"#ffb14a":null===aI?k.u:(0,k.h)(aI);x.uInk.value.set(aJ)}),(0,f.jsxs)("group",{ref:c,visible:!1,matrixAutoUpdate:!1,children:[(0,f.jsxs)("group",{ref:d,children:[(0,f.jsx)("mesh",{geometry:A.ground,material:G.ground,renderOrder:-30}),(0,f.jsx)("mesh",{geometry:A.details,material:G.table,renderOrder:-21}),(0,f.jsx)("mesh",{geometry:A.wood,material:G.table,renderOrder:-20}),(0,f.jsx)("mesh",{geometry:A.cloth,material:G.cloth,renderOrder:-19})]}),(0,f.jsx)("instancedMesh",{ref:u,args:[A.spot,G.spot,16],renderOrder:-18,frustumCulled:!1}),(0,f.jsx)("mesh",{ref:w,geometry:A.trails,material:G.trail,renderOrder:-10,frustumCulled:!1}),(0,f.jsx)("instancedMesh",{ref:m,args:[E,G.ball,16],renderOrder:-5,frustumCulled:!1}),(0,f.jsx)("mesh",{ref:e,geometry:A.cue,material:G.cue,renderOrder:-4,frustumCulled:!1})]})},"prepare",0,()=>Q.prepare()],82457)},77309,(a,b,c)=>{b.exports=JSON.parse('{"ends":4.2358,"balls":[[[0,-0.66,0.05,6.48693,-0.16156,-1.96139,0.04885],[0.175293,0.446977,0.022431,0.69904,1.30758,1.57794,-1.16599],[0.181295,0.451201,0.030259,-0.10865,1.31915,1.7427,-0.90135],[0.614067,0.567375,0.516743,0.64554,0.92907,-0.16793,-0.24169],[0.662421,0.598393,0.561386,0.59917,-0.5963,-1.39067,1.38401],[0.699351,0.619573,0.540308,0.54781,-0.54519,-0.2086,0.2076],[0.778024,0.662025,0.498058,-0.17143,-1.19853,1.42045,1.35343],[0.919395,0.651985,0.342147,0.02938,-1.00719,-0.00858,0.29417],[1.007625,0.654544,0.254426,0.15772,0.02711,-0.24916,-1.94611],[1.155664,0.675163,0.237115,0.12084,-0.26099,-0.12365,0.26706],[2.13292,0.734207,0.109587,0,0,0,0]],[[0,0.499818,0.000453,0,0,0,0],[0.175293,0.499818,0.000453,5.44407,-1.46058,-1.89499,0.5084],[0.175585,0.50141,0.000026,0.10265,-0.09312,-1.44679,1.32523],[0.179055,0.501757,-0.00029,-0.96368,0.00471,1.96172,-0.03326],[0.181295,0.499603,-0.000279,-0.14212,-0.01394,1.96176,0.03052],[0.184429,0.499167,-0.000323,-0.41123,-0.49191,1.25384,1.50908],[0.184841,0.498998,-0.000525,-0.90667,-0.29896,1.86882,0.59747],[0.321361,0.392634,-0.035771,-0.65154,-0.21739,0.27917,0.09315],[1.341285,-0.126684,-0.209044,-0.80333,0.06057,1.80949,-0.7584],[1.41021,-0.177756,-0.206671,-0.67861,0.0083,0.29428,-0.0036],[3.71622,-0.960194,-0.197105,0,0,0,0]],[[0,0.550524,0.029972,0,0,0,0],[0.17886,0.550524,0.029972,-0.7503,-0.38114,1.74925,0.88858],[0.179055,0.550378,0.029898,0.31135,-0.4742,-1.07959,1.63827],[0.180843,0.550933,0.029053,-0.90212,0.26192,1.88048,-0.55967],[0.184429,0.547711,0.029988,-0.62012,0.73797,1.24389,-1.51729],[0.32391,0.473315,0.118162,-0.44663,0.52634,0.19041,-0.2244],[1.142055,0.171638,0.473684,-0.56066,-0.18625,0.89148,1.74777],[1.228531,0.126487,0.464113,-0.48357,-0.0351,0.29353,0.02131],[2.875977,-0.271841,0.435197,0,0,0,0]],[[0,0.602263,0.058479,0,0,0,0],[0.177027,0.602263,0.058479,-2.44887,2.06473,1.49999,-1.2647],[0.17886,0.597775,0.062263,-1.69582,2.44355,1.11736,-1.61275],[0.399133,0.251339,0.561385,-1.36271,-1.3574,1.39005,1.38463],[0.483162,0.14174,0.452213,-1.24591,-1.24105,0.20851,0.20769],[1.364953,-0.875828,-0.561386,-0.99833,0.68764,1.61579,-1.11295],[1.417912,-0.926433,-0.52653,-0.91275,0.6287,0.24237,-0.16694],[1.726294,-1.196385,-0.340588,0.54471,0.54258,-1.39005,-1.38463],[1.759883,-1.178874,-0.323145,0.49802,0.49608,-0.20851,-0.20769],[4.148372,-0.584118,0.269291,0,0,0,0]],[[0,0.653207,0.088184,0,0,0,0],[0.177643,0.653207,0.088184,0.58461,0.89275,-1.07486,-1.64138],[0.179263,0.654153,0.089628,-0.20135,0.40509,0.90005,-1.74337],[0.187901,0.652447,0.093062,-0.03488,0.80915,0.05077,-1.96134],[0.299319,0.648876,0.171042,-0.02923,0.59062,0.01454,-0.29394],[0.672019,0.638993,0.37075,-1.35311,0.65968,1.94452,-0.26128],[0.867338,0.411797,0.494614,-0.97331,0.60865,0.24953,-0.15604],[0.97863,0.30502,0.561385,-0.88881,-0.38433,1.80085,0.77871],[1.018193,0.271266,0.54679,-0.54143,-0.13142,-1.51032,-1.25235],[1.06716,0.242943,0.538853,-0.61539,-0.19274,0.28085,0.08796],[1.142055,0.197641,0.524664,-0.32453,0.34284,-0.89148,-1.74777],[1.228531,0.166243,0.547777,-0.40162,0.1917,0.2656,-0.12677],[1.301268,0.137733,0.561385,-0.35937,-0.11861,1.86314,0.61494],[1.317801,0.132046,0.559509,-0.32857,-0.10845,0.27947,0.09224],[2.493469,-0.061095,0.495761,0,0,0,0]],[[0,0.703797,-0.117302,0,0,0,0],[0.176564,0.703797,-0.117302,3.07282,-4.32148,-1.13697,1.59898],[0.281357,1.019565,-0.561384,2.77645,2.70005,-1.40656,-1.36785],[0.346105,1.196385,-0.38943,-1.7455,2.45479,1.13697,-1.59898],[0.477695,0.976538,-0.080247,-1.59589,2.24438,0.17055,-0.23985],[0.615721,0.757889,0.227252,-1.0537,2.43544,-1.80098,-0.7784],[0.672019,0.695714,0.363128,0.17421,2.213,-1.9569,0.14133],[0.761351,0.703468,0.561385,-0.00057,-1.44666,0.00077,1.962],[0.778024,0.703459,0.537537,0.70227,-0.74427,-1.75605,-0.87507],[0.892357,0.772274,0.446724,0.5015,-0.84432,-0.15029,0.25303],[1.885974,1.196385,-0.267304,-0.22891,-0.55733,0.74542,1.81488],[1.912296,1.190618,-0.281345,-0.20929,-0.50956,0.11181,0.27223],[2.581491,1.075599,-0.561385,-0.1264,0.2128,1.00195,-1.68687],[2.592304,1.07429,-0.559183,-0.11556,0.19456,0.15029,-0.25303],[3.361221,1.029861,-0.484383,0,0,0,0]],[[0,0.704426,0.058344,0,0,0,0],[0.180794,0.704426,0.058344,0.82946,0.37328,-1.78917,-0.80518],[0.313251,0.798598,0.100724,0.59247,0.26663,-0.26838,-0.12078],[1.139146,1.196385,0.279741,-0.24103,0.15687,1.64441,-1.07021],[1.151709,1.193487,0.281627,-0.22037,0.14342,0.24666,-0.16053],[2.045128,1.095044,0.345695,0,0,0,0]],[[0,0.653258,-0.028904,0,0,0,0],[0.176346,0.653258,-0.028904,3.10388,3.16389,-1.374,-1.40056],[0.176615,0.654092,-0.028053,5.12771,0.17889,-1.96082,-0.06806],[0.176691,0.654484,-0.028039,-0.1351,0.47154,0.54622,-1.88443],[0.18087,0.653924,-0.026086,0.4093,-0.26315,-1.61794,1.10983],[0.185498,0.655801,-0.027292,0.19436,0.33145,-0.9538,-1.71456],[0.239432,0.664896,-0.011909,0.14292,0.23898,-0.15105,-0.25258],[0.492701,0.696249,0.040516,-0.3806,0.01507,1.8634,0.61416],[0.567105,0.673089,0.043337,-0.24195,0.06077,0.28544,-0.07169],[1.137329,0.581528,0.066332,-0.37577,-0.13508,1.73892,0.90863],[1.186059,0.565282,0.060828,-0.29103,-0.09081,0.28094,0.08766],[2.221974,0.414539,0.013795,0,0,0,0]],[[0,0.602581,0.000432,0,0,0,0],[0.17784,0.602581,0.000432,0.53332,0.94086,-0.96752,-1.70685],[0.178934,0.603164,0.00146,-0.63655,0.87171,1.16423,-1.57924],[0.180843,0.60195,0.003122,0.57721,0.13552,-1.91913,-0.40792],[0.183778,0.603636,0.003518,0.06661,-0.25579,-0.39325,1.92219],[0.224057,0.606,-0.005226,0.05077,-0.17836,-0.08057,0.28306],[0.435234,0.614924,-0.03658,-0.36341,0.84797,0.7457,-1.81477],[0.587408,0.568256,0.071446,-0.24994,0.57181,0.11787,-0.26967],[1.77908,0.354106,0.561386,-0.10291,-0.1628,1.04832,1.65845],[1.787494,0.353277,0.560074,-0.09409,-0.14884,0.15725,0.24877],[2.38582,0.325131,0.515546,0,0,0,0]],[[0,0.550684,-0.029081,0,0,0,0],[0.175585,0.550684,-0.029081,5.34087,-1.3673,-1.9007,0.48659],[0.17597,0.552738,-0.029607,-0.69943,-1.45393,0.85257,1.76708],[0.178131,0.551229,-0.032745,-1.28403,-0.7169,1.71789,0.94778],[0.184841,0.542651,-0.037534,-0.77654,-0.90287,1.27022,1.49532],[0.352403,0.430364,-0.167829,-0.5637,-0.65231,0.19243,0.22268],[1.035332,0.090269,-0.561385,-0.40635,0.32516,1.53192,-1.22583],[1.058068,0.081426,-0.554309,-0.37152,0.29729,0.22979,-0.18387],[2.67486,-0.21891,-0.313984,0,0,0,0]],[[0,0.602099,-0.058566,0,0,0,0],[0.17597,0.602099,-0.058566,6.03957,0.08681,-1.9618,-0.0282],[0.176266,0.60389,-0.05854,2.66387,4.11676,-1.06548,-1.64748],[0.176346,0.604102,-0.058212,-0.4401,0.95274,0.82558,-1.77985],[0.17784,0.603446,-0.056791,-0.97218,0.00922,1.96199,-0.00449],[0.178131,0.603163,-0.056788,-0.38517,-0.72399,0.90931,1.73856],[0.298261,0.563454,-0.131217,-0.27593,-0.51514,0.13896,0.25943],[0.800745,0.442345,-0.357313,-0.75946,0.81645,0.82089,-1.78202],[0.90132,0.370115,-0.284211,-0.17299,0.20123,-1.7002,-0.97917],[0.94157,0.361775,-0.276905,-0.24143,0.16181,0.24447,-0.16385],[1.929127,0.242563,-0.197005,0,0,0,0]],[[0,0.652731,-0.088369,0,0,0,0],[0.176266,0.652731,-0.088369,3.37512,-4.02996,-1.25974,1.50416],[0.176564,0.653736,-0.089569,0.30193,0.29198,-1.40565,-1.36879],[0.181274,0.655142,-0.088209,0.0781,-0.1086,-0.8639,1.76157],[0.20132,0.656534,-0.090032,0.06078,-0.07328,-0.18788,0.22652],[0.413467,0.665201,-0.100481,-1.33036,0.51169,1.82334,-0.72448],[0.435234,0.636675,-0.089515,-0.89351,-0.47064,1.68631,1.0029],[0.573357,0.529346,-0.144954,-0.66059,-0.33211,0.26294,0.13219],[0.90132,0.326837,-0.246765,-1.07826,0.14725,1.4837,-1.28377],[0.998356,0.229192,-0.238521,-0.93429,0.02267,0.29421,-0.00714],[1.341285,-0.073904,-0.231165,-0.39688,-0.16273,-1.80949,0.7584],[1.41021,-0.105557,-0.24058,-0.5216,-0.11046,0.28791,0.06097],[3.221842,-0.578026,-0.340635,0,0,0,0]],[[0,0.704,0.117742,0,0,0,0],[0.179263,0.704,0.117742,0.78423,0.485,-1.66868,-1.03197],[0.31354,0.79426,0.173563,0.56016,0.34643,-0.2503,-0.1548],[1.211609,1.196385,0.422252,-0.21799,0.19496,1.46244,-1.30794],[1.224385,1.19372,0.424637,-0.19931,0.17825,0.21937,-0.19619],[2.132947,1.103178,0.505613,0,0,0,0]],[[0,0.703976,-0.058369,0,0,0,0],[0.181274,0.703976,-0.058369,0.2172,0.39413,-0.94698,-1.71833],[0.185498,0.704885,-0.05672,0.42066,-0.20259,-1.72816,0.92894],[0.253391,0.729462,-0.068333,0.30333,-0.13952,-0.26737,0.12299],[0.390692,0.768589,-0.086331,-2.2236,-1.56033,1.69915,0.98098],[0.413467,0.718386,-0.121614,-0.83361,-2.07491,0.91764,1.73418],[0.648498,0.547807,-0.561385,-0.58086,1.08376,0.92684,-1.72928],[0.702217,0.517941,-0.505662,-0.53107,0.99087,0.13903,-0.25939],[0.800745,0.46629,-0.409292,0.03598,-0.23592,-0.82089,1.78202],[0.993342,0.457994,-0.42168,-0.12212,0.10728,0.2211,-0.19424],[1.545686,0.424267,-0.392051,0,0,0,0]],[[0,0.652961,0.029165,0,0,0,0],[0.176615,0.652961,0.029165,-2.0242,2.98463,1.10126,-1.62378],[0.177027,0.652128,0.030394,0.42512,0.91923,-0.82661,-1.77937],[0.177643,0.65239,0.03096,-0.16,0.02539,1.94539,-0.25479],[0.178934,0.652185,0.030993,1.01131,0.09234,-1.95485,-0.16735],[0.180794,0.654063,0.031164,0.17822,-0.28126,-1.02185,1.67489],[0.18087,0.654076,0.031143,-0.36398,0.44568,1.257,-1.50645],[0.183778,0.653023,0.032433,0.14465,0.83141,-0.35672,-1.9293],[0.187901,0.653617,0.035845,-0.01551,0.40434,0.07037,-1.96074],[0.241495,0.652886,0.054699,-0.01174,0.29925,0.01154,-0.29407],[1.007625,0.647276,0.197661,-0.132,-0.9344,0.24916,1.94611],[1.137329,0.632251,0.092836,0.1969,-0.52701,-1.95082,-0.20916],[1.178424,0.638695,0.071002,0.11673,-0.5356,-0.06267,0.28755],[3.041061,0.747407,-0.427814,0,0,0,0]],[[0,0.704337,0.000064,0,0,0,0],[0.176691,0.704337,0.000064,5.26267,-0.29266,-1.95897,0.10894],[0.271875,1.196385,-0.027299,-3.29953,-0.26535,1.95569,0.15728],[0.390692,0.818151,-0.057717,-0.57695,1.19103,-1.67105,-1.02813],[0.492701,0.750602,0.05843,-0.26215,1.24609,-1.71745,-0.94858],[0.615721,0.705356,0.204546,-0.99208,0.90523,-1.66878,-1.0318],[0.777371,0.523184,0.337397,-1.26184,0.73844,0.254,-0.14865],[1.018193,0.226672,0.510919,-1.47679,0.48054,1.5288,1.22972],[1.069797,0.152498,0.537355,-1.3979,0.544,0.27426,-0.10673],[1.114165,0.090747,0.561386,-1.30259,-0.35052,1.8946,0.50983],[1.173095,0.017274,0.541614,-1.19094,-0.32048,0.28419,0.07647],[2.360359,-1.196385,0.215023,0.55479,-0.2159,-1.82843,0.71154],[2.386367,-1.182575,0.209649,0.50724,-0.19739,-0.27426,0.10673],[4.235823,-0.713516,0.027112,0,0,0,0]]]}')}]);