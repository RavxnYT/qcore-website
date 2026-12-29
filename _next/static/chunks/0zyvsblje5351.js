(()=>{"use strict";(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,45226,a=>{var b=a.i(88177);function c(a){let c,d,e,f=-1,g=0;for(let b=0;b<a.length;++b){let h=a[b];if(void 0===c&&(c=h.array.constructor),c!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(void 0===d&&(d=h.itemSize),d!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(void 0===e&&(e=h.normalized),e!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(-1===f&&(f=h.gpuType),f!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;g+=h.count*d}let h=new c(g),i=new b.f5(h,d,e),j=0;for(let b=0;b<a.length;++b){let c=a[b];if(c.isInterleavedBufferAttribute){let a=j/d;for(let b=0,e=c.count;b<e;b++)for(let e=0;e<d;e++){let d=c.getComponent(b,e);i.setComponent(b+a,e,d)}}else h.set(c.array,j);j+=c.count*d}return void 0!==f&&(i.gpuType=f),i}a.s(["M",0,function(a,d=!1){let e=null!==a[0].index,f=new Set(Object.keys(a[0].attributes)),g=new Set(Object.keys(a[0].morphAttributes)),h={},i={},j=a[0].morphTargetsRelative,k=new b.ld;k.morphTargetsRelative=j;let l=0;for(let b=0;b<a.length;++b){let c=a[b],m=0,n=0;if(e!==(null!==c.index))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+b+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let a in c.attributes){if(!f.has(a))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+b+'. All geometries must have compatible attributes; make sure "'+a+'" attribute exists among all geometries, or in none of them.'),null;void 0===h[a]&&(h[a]=[]),h[a].push(c.attributes[a]),m++}if(m!==f.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+b+". Make sure all geometries have the same number of attributes."),null;if(j!==c.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+b+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let d in c.morphAttributes){if(!g.has(d))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+b+".  .morphAttributes must be consistent throughout all geometries."),null;if(c.morphAttributes[d].length!==a[0].morphAttributes[d].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+b+'. All geometries must have the same number of morph targets for the "'+d+'" morph attribute.'),null;void 0===i[d]&&(i[d]=[]),i[d].push(c.morphAttributes[d]),n++}if(n!==g.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+b+". Make sure all geometries have the same number of morph attributes."),null;if(d){let a;if(e)a=c.index.count;else{if(void 0===c.attributes.position)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+b+". The geometry must have either an index or a position attribute"),null;a=c.attributes.position.count}k.addGroup(l,a,b),l+=a}}if(e){let b=0,c=[];for(let d=0;d<a.length;++d){let e=a[d].index;for(let a=0;a<e.count;++a)c.push(e.getX(a)+b);b+=a[d].attributes.position.count}k.setIndex(c)}for(let a in h){let b=c(h[a]);if(!b)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+a+" attribute."),null;k.setAttribute(a,b)}for(let a in i){let b=i[a][0].length;if(0!==b){k.morphAttributes=k.morphAttributes||{},k.morphAttributes[a]=[];for(let d=0;d<b;++d){let b=[];for(let c=0;c<i[a].length;++c)b.push(i[a][c][d]);let e=c(b);if(!e)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+a+" morphAttribute."),null;k.morphAttributes[a].push(e)}}}return k},"v",0,function(a,c){if(c===b.pV)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),a;if(c!==b.wD&&c!==b.ol)return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",c),a;{let d=a.getIndex();if(null===d){let b=[],c=a.getAttribute("position");if(void 0===c)return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),a;for(let a=0;a<c.count;a++)b.push(a);a.setIndex(b),d=a.getIndex()}let e=d.count-2,f=[];if(c===b.wD)for(let a=1;a<=e;a++)f.push(d.getX(0)),f.push(d.getX(a)),f.push(d.getX(a+1));else for(let a=0;a<e;a++)a%2==0?(f.push(d.getX(a)),f.push(d.getX(a+1)),f.push(d.getX(a+2))):(f.push(d.getX(a+2)),f.push(d.getX(a+1)),f.push(d.getX(a)));return f.length/3!==e&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles."),a.setIndex(f),a.clearGroups(),a}}])},99962,a=>{var b=a.i(86083),c=a.i(5480),d=a.i(71832),e=a.i(88177),f=a.i(70360),g=a.i(27579),h=a.i(46296),i=a.i(45226),j=a.i(75270),k=a.i(91031);function l(a,b,c=!1){let d=[],e=[],f=(a,b,c)=>{let d=a*Math.PI/3,e=b*Math.tan(Math.PI/6)*.87*c;return[Math.sin(d)*b+Math.cos(d)*e,Math.cos(d)*b-Math.sin(d)*e]},g=a.slice(1).map(([b,c],d)=>{let[e,f]=a[d],g=Math.hypot(b-e,c-f)||1;return[(c-f)/g,-(b-e)/g]}),h=(a,b)=>{let[c,d]=[g[a],g[b]??g[a]];if(c[0]*d[0]+c[1]*d[1]<.82)return c;let e=Math.hypot(c[0]+d[0],c[1]+d[1]);return[(c[0]+d[0])/e,(c[1]+d[1])/e]},i=c?-1:1;for(let b=0;b+1<a.length;b++){let[[g,j],[k,l]]=[a[b],a[b+1]],[m,n]=[h(b,b-1),h(b,b+1)];for(let a=0;a<6;a++)for(let b of[!1,!0]){let h=(a+.5*!!b)*Math.PI/3,o=(c,d)=>b?d?f(a+1,c,-1):f(a,c,1):f(a,c,d?1:-1),[p,q,r,s]=[o(g,!1),o(g,!0),o(k,!0),o(k,!1)],t=([a,b],c,[f,g])=>{d.push(a,c,b),e.push(Math.sin(h)*f*i,g*i,Math.cos(h)*f*i)},u=[()=>t(p,j,m),()=>t(q,j,m),()=>t(r,l,n),()=>t(p,j,m),()=>t(r,l,n),()=>t(s,l,n)];(c?u.reverse():u).forEach(a=>a())}}return m(d,e,b)}function m(a,b,c){let d=new e.ld;return d.setAttribute("position",new e.f5(Float32Array.from(a),3)),d.setAttribute("normal",new e.f5(Float32Array.from(b),3)),d.setAttribute("tone",new e.f5(new Float32Array(d.getAttribute("position").count).fill(c),1)),d}function n(a){let b=[[.2,.905],[.335,.905],[.43,.745],[.26,.475],[.13,.475],[.13,.515],[.236,.515],[.38,.745],[.312,.862],[.2,.862]].map(([b,c])=>[b*a,c]),c=new e.Jy((0,j.A)(a>0?b:b.toReversed()),{depth:.03,bevelEnabled:!0,bevelSize:.008,bevelThickness:.008,bevelOffset:-.008,bevelSegments:1}).translate(0,0,-.015),d=m(c.getAttribute("position").array,c.getAttribute("normal").array,0);return c.dispose(),d}let o=[[.052,.4],[.115,.445],[.165,.51],[.193,.59],[.206,.68],[.213,.78],[.226,.87],[.25,.935],[.258,.95]],p=a=>{let b=(0,i.M)(a);return a.forEach(a=>a.dispose()),b},q=new k.f({cup:()=>p([l(o,0),l([[.258,.95],[.254,.957],[.243,.957],[.238,.95]],0),l(o.map(([a,b])=>[Math.max(.01,a-.02),Math.max(.42,b)]),1,!0),n(1),n(-1)]),foot:()=>p([l([[.135,.172],[.128,.19],[.07,.225],[.044,.28],[.04,.315],[.068,.33],[.074,.352],[.068,.374],[.042,.388],[.052,.4]],0),l([[.245,0],[.245,.012],[.238,.02],[.225,.095],[.217,.103],[.19,.103]],2),l([[.19,.103],[.19,.113],[.176,.113]],0),l([[.176,.113],[.168,.166],[.162,.172],[.12,.172]],2),function(){let[a,b,c]=[.092,.032,.083],d=[[-a,b],[a,b],[a,c],[-a,b],[a,c],[-a,c]];return m(d.flatMap(([a,b])=>[a,b,.238-(b-.02)/.075*.013+.0016]),d.flatMap(()=>[0,.17,.985]),3)}()]),dust:function(){let a=(0,j.K)(77),b=new e.ld,c=Array.from({length:90},()=>{let[b,c]=[a()*Math.PI*2,.12+.55*a()];return[Math.cos(b)*c,1.5*a(),Math.sin(b)*c*.6,a()]});return b.setAttribute("position",new e.f5(Float32Array.from(c.flatMap(([a,b,c])=>[a,b,c])),3)),b.setAttribute("seed",new e.f5(Float32Array.from(c.map(a=>a[3])),1)),b}});var r=a.i(79125),s=a.i(52e3);let t=`
attribute float tone;
varying vec3 vOwn, vNormal2, vWorld, vOwnNormal;
flat varying int vTone;
void main() {
  vTone = int(tone + 0.5);
  vOwn = position;
  vOwnNormal = normal;
  vNormal2 = normalize(mat3(modelMatrix) * normal);
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}`,u=`
${s.K}
uniform float uFade, uLamp, uEngraved, uMirror, uSize;
uniform vec3 uAccent, uBrand, uMiddle;
uniform sampler2D uMark;
varying vec3 vOwn, vNormal2, vWorld, vOwnNormal;
flat varying int vTone;
const vec3 WARM = vec3(1.0, 0.74, 0.42);

/* A long soft lamp in the direction d, along u. */
float box(vec3 r, vec3 d, vec3 u, vec2 size, float soft) {
  float c = dot(r, d);
  vec2 p = abs(vec2(dot(r, u), dot(r, cross(d, u))) / max(c, 0.001)) - size;
  vec2 lit = 1.0 - smoothstep(vec2(-soft), vec2(soft), p);
  return lit.x * lit.y * smoothstep(0.0, 0.25, c);
}
/* What the metal mirrors. */
vec3 hall(vec3 r, float soft) {
  vec3 up = vec3(0.0, 1.0, 0.0);
  vec3 night = vec3(0.01, 0.0085, 0.006) + WARM * uLamp * (
    3.4 * box(r, normalize(vec3(0.05, 0.86, 0.5)), vec3(1.0, 0.0, 0.0), vec2(0.42, 0.24), 0.14 + soft)
    /* A large soft window in front gives every face a gradient of its own. */
    + 0.85 * pow(max(dot(r, normalize(vec3(-0.42, 0.42, 0.8))), 0.0), 9.0)
    + 0.3 * pow(max(dot(r, normalize(vec3(0.62, -0.3, 0.72))), 0.0), 14.0)
    + 1.55 * box(r, normalize(vec3(-0.78, 0.16, 0.6)), up, vec2(1.3, 0.1), 0.16 + soft)
    + 1.5 * box(r, normalize(vec3(0.72, 0.1, 0.69)), up, vec2(1.1, 0.08), 0.05 + soft)
    + 0.16 * smoothstep(-0.2, 1.0, r.y) + 0.07 * smoothstep(0.1, -0.9, r.y));
  /* Two thin lamps behind it draw the edge. They are there from the beginning. */
  night += uAccent * (box(r, normalize(vec3(-0.93, 0.12, -0.34)), up, vec2(1.6, 0.13), 0.08) + box(r, normalize(vec3(0.95, 0.05, -0.3)), up, vec2(1.6, 0.11), 0.08)) * mix(1.7, 0.02, uLamp);
  return night;
}

void main() {
  vec3 n = normalize(vNormal2);
  vec3 v = normalize(cameraPosition - vWorld);
  float mark = 0.0, line = 0.0, wall = 0.0, lip = 0.0;
  /* The logo on the front face: a groove with two slopes. */
  if (vTone == 0 && vOwnNormal.z > 0.86 && uEngraved > 0.0) {
    vec2 at = (vOwn.xy - vec2(0.0, ${(0,r.f)(.735)})) / ${(0,r.f)(.2)};
    if (max(abs(at.x), abs(at.y)) < 0.62) {
      vec2 uv = 0.5 + at * 0.5;
      float from = 0.56 - uEngraved * 1.12;
      float done = smoothstep(from - 0.01, from + 0.01, at.y);
      vec2 e = vec2(0.0045, 0.0);
      mark = texture2D(uMark, uv).r * done;
      vec2 slope = vec2(texture2D(uMark, uv - e.xy).r - texture2D(uMark, uv + e.xy).r, texture2D(uMark, uv - e.yx).r - texture2D(uMark, uv + e.yx).r) * done;
      n = normalize(n - vec3(slope.x, slope.y, 0.0) * 0.4);
      /* The groove: its upper left wall lies in the shade, the lower right one catches the lamp. */
      wall = clamp(dot(slope, vec2(-0.6, 0.8)), 0.0, 1.0);
      lip = clamp(dot(slope, vec2(0.6, -0.8)), 0.0, 1.0);
      line = exp(-abs(at.y - from) * 46.0) * step(uEngraved, 0.999) * smoothstep(0.55, 0.4, abs(at.x));
    }
  }
  /* The lamps are near, so their mirror image slides over flat faces. */
  vec3 own = (vWorld - uMiddle) / uSize;
  vec3 r = normalize(reflect(-v, n) + own * vec3(1.5, 0.75, 0.4));
  float facing = clamp(dot(n, v), 0.0, 1.0);
  float edge = pow(1.0 - facing, 5.0);
  vec3 color;
  if (vTone == 2) {
    /* Polished black stone. */
    float vein = smoothstep(0.04, 0.0, abs(noise(vOwn.xy * vec2(7.0, 11.0) + noise(vOwn.zy * 9.0) * 2.0) - 0.5));
    vec3 base = vec3(0.006, 0.007, 0.0065) + vein * 0.007 * uLamp;
    color = base * (0.4 + uLamp * 2.0 * max(n.y * 0.7 + 0.3, 0.0)) + hall(r, 0.03) * (0.05 + 0.95 * edge) * 0.8;
  } else {
    vec3 gold = vTone == 3 ? vec3(1.0, 0.76, 0.42) : vec3(1.0, 0.66, 0.24);
    /* Fine brushing around the axis keeps it from looking like plastic. */
    float brush = (noise(vec2(vOwn.y * 420.0, vOwn.x * 5.0 + vOwn.z * 5.0)) - 0.5) * (vTone == 3 ? 0.1 : 0.035) * (1.0 - uMirror);
    r = normalize(r + vec3(0.0, brush, 0.0));
    vec3 f0 = gold + (1.0 - gold) * edge;
    color = hall(r, vTone == 1 ? 0.35 : 0.06) * f0;
    /* Second bounce: gold that sees gold. */
    color += gold * gold * (0.004 + 0.085 * uLamp) * (0.4 + 0.6 * smoothstep(-1.0, 1.0, n.y));
    if (vTone == 1) color *= mix(0.16, 1.0, smoothstep(0.45, 0.97, vOwn.y)) * vec3(1.0, 0.86, 0.66);
    /* Less light under the bowl and beside the knot. */
    color *= 0.45 + 0.55 * max(smoothstep(0.4, 0.52, vOwn.y), smoothstep(0.42, 0.18, vOwn.y));
    color = mix(color, color * 0.16 + uBrand * 1.05 * (0.75 + 0.25 * uLamp), mark * 0.9);
    color = mix(color, color * 0.12, wall * 0.9) + WARM * lip * (0.25 + 1.1 * uLamp);
    color += uBrand * line * 3.0;
  }
  float alpha = uFade;
  /* The picture in the floor gets weaker with the distance from it. */
  if (uMirror > 0.5) alpha *= smoothstep(0.34, 0.0, vOwn.y) * 0.42;
  gl_FragColor = vec4(color, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,v=`
varying vec2 vAt;
void main() {
  vAt = uv * 2.0 - 1.0;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,w=`
uniform float uLamp, uFade;
varying vec2 vAt;
void main() {
  float far = length(vAt);
  float light = exp(-far * far * 7.5) * smoothstep(1.0, 0.6, far) * uLamp;
  float shadow = exp(-pow(far / 0.29, 4.0)) * 0.75;
  vec3 color = vec3(1.0, 0.62, 0.26) * light * 0.2;
  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  /* Adds light and takes some away in one step. */
  gl_FragColor = vec4(gl_FragColor.rgb * (1.0 - shadow), shadow) * uFade;
}`,x=`
${s.K}
uniform float uLamp, uTime;
varying vec2 vAt;
void main() {
  float down = 0.5 - vAt.y * 0.5;
  float wide = mix(0.07, 0.86, down);
  float across = abs(vAt.x) / wide;
  float body = smoothstep(1.0, 0.25, across) * (0.35 + 0.65 * smoothstep(1.0, 0.0, across));
  float smoke = 0.72 + 0.4 * noise(vec2(vAt.x * 2.4 + uTime * 0.05, down * 3.0 - uTime * 0.07));
  float fade = mix(1.0, 0.16, smoothstep(0.0, 0.95, down)) * smoothstep(1.0, 0.82, down);
  gl_FragColor = vec4(vec3(1.0, 0.68, 0.34) * body * smoke * fade * uLamp * 0.3, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,y=`
attribute float seed;
uniform float uTime, uPoint;
varying float vLight;
void main() {
  vec3 at = position;
  at.y = mod(at.y - uTime * (0.012 + 0.02 * seed), 1.5);
  at.x += sin(uTime * (0.2 + 0.3 * seed) + seed * 40.0) * 0.03;
  /* Seen only inside the cone. */
  float wide = mix(0.62, 0.1, at.y / 1.5);
  vLight = smoothstep(wide, wide * 0.4, length(at.xz)) * (0.35 + 0.65 * fract(seed * 17.0)) * smoothstep(1.5, 1.2, at.y) * smoothstep(0.0, 0.15, at.y);
  vec4 view = modelViewMatrix * vec4(at, 1.0);
  gl_Position = projectionMatrix * view;
  gl_PointSize = uPoint * (0.6 + seed) ;
}`,z=`
uniform float uLamp;
varying float vLight;
void main() {
  float dot2 = smoothstep(0.5, 0.0, length(gl_PointCoord - 0.5));
  gl_FragColor = vec4(vec3(1.0, 0.78, 0.48) * dot2 * vLight * uLamp * 0.7, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;var A=a.i(56065),B=a.i(10416),C=a.i(59530),D=a.i(99501);let E=a=>Math.min(1,Math.max(0,a));a.s(["default",0,function({progress:a,quality:i}){let j=(0,d.useRef)(null),k=(0,d.useRef)(null),l=(0,d.useRef)(null),m=(0,d.useRef)(null),n=(0,d.useRef)(null),[o]=(0,d.useState)(()=>({uFade:{value:0},uLamp:{value:0},uEngraved:{value:0},uSize:{value:1},uMiddle:{value:new e.cE},uBrand:{value:new e.Es(f.Y)},uMark:{value:(0,B.f)()},uPoint:{value:4}})),[p]=(0,d.useState)(()=>{let a={...o,...(0,A.O)("uAccent","uTime")},b=b=>new e.Zg({vertexShader:t,fragmentShader:u,uniforms:{...a,uMirror:{value:b}},transparent:!0}),c={transparent:!0,depthWrite:!1,blending:e.tq};return{cup:b(0),mirror:b(1),pool:new e.Zg({vertexShader:v,fragmentShader:w,uniforms:a,transparent:!0,depthWrite:!1,blending:e.UM,blendSrc:e.Vt,blendDst:e.oL}),beam:new e.Zg({vertexShader:v,fragmentShader:x,uniforms:a,...c}),dust:new e.Zg({vertexShader:y,fragmentShader:z,uniforms:a,...c})}});(0,d.useEffect)(()=>()=>Object.values(p).forEach(a=>a.dispose()),[p]);let r={cup:(0,C.I)(()=>q.get("cup")),foot:(0,C.I)(()=>q.get("foot")),dust:(0,C.I)(()=>q.get("dust")),pool:(0,C.I)(()=>new e.CQ(2.6,2.6).rotateX(-Math.PI/2)),beam:(0,C.I)(()=>new e.CQ(1.5,1.75))};return(0,c.f)(({camera:b,gl:c})=>{var d;let f,i=j.current;if(!i||!k.current||!l.current||!m.current)return;let p=h.v.chapters.find(({id:a})=>"c8"===a),q=h.v.anchors["c8-trophy"],{y:r,viewport:s}=h.v,{width:t,height:u}=s,v=(f=E(((d=a())-.35)/.53),{shape:(0,D.j)(.35,.43,d),lamp:(0,D.j)(.45,.58,d),turn:-2.5*(1-f)**2.2,engraved:E((d-.8)/.12)}),w=p?e.rB.clamp((r-p.end)/u,0,1):1;if(i.visible=!!p?.pinned&&!!q?.fixed&&v.shape>0&&w<1,!i.visible||!q)return;let x=2*Math.tan(e.rB.degToRad(b.fov)/2)*b.position.z/u,y=Math.min(.88*q.height,1.05*q.width)*x,z=u/2-(q.y+.93*q.height)+w*u;i.position.set((q.x+q.width/2-t/2)*x,z*x,0),i.scale.setScalar(y);let{freeze:B}=(0,g.E)(),C=+!B,{x:F,y:G}=A.F.uPointer.value;i.rotation.set(.13-.04*G*C,0,0);let H=v.turn+(.22*F+.05*Math.sin(.5*A.F.uTime.value))*C*v.lamp;k.current.rotation.y=l.current.rotation.y=H,o.uFade.value=v.shape,o.uLamp.value=v.lamp,o.uEngraved.value=v.engraved,o.uSize.value=y,o.uMiddle.value.copy(i.position),o.uMiddle.value.y+=.5*y,o.uPoint.value=Math.max(2,u/260)*c.getPixelRatio(),m.current.visible=v.lamp>0,n.current&&(n.current.visible=m.current.visible)}),(0,b.jsxs)("group",{ref:j,visible:!1,children:[(0,b.jsx)("mesh",{ref:m,geometry:r.beam,material:p.beam,position:[0,.8,-.35],renderOrder:-9}),(0,b.jsx)("group",{ref:l,scale:[1,-1,1],children:(0,b.jsx)("mesh",{geometry:r.foot,material:p.mirror,renderOrder:-8})}),(0,b.jsx)("mesh",{geometry:r.pool,material:p.pool,renderOrder:-7}),(0,b.jsxs)("group",{ref:k,children:[(0,b.jsx)("mesh",{geometry:r.foot,material:p.cup,renderOrder:-6}),(0,b.jsx)("mesh",{geometry:r.cup,material:p.cup,renderOrder:-6})]}),"low"!==i&&(0,b.jsx)("points",{geometry:r.dust,material:p.dust,ref:n,renderOrder:-5,frustumCulled:!1})]})},"prepare",0,()=>q.prepare()],99962)},10416,a=>{let b;var c=a.i(88177),d=a.i(70360);a.s(["f",0,()=>b??=function(){let a=document.createElement("canvas");a.width=a.height=1024;let b=a.getContext("2d"),[e,f,g,h]=d.b.viewBox.split(" ").map(Number),i=new Path2D(d.b.path),j=512/h;b.fillStyle="#000",b.fillRect(0,0,1024,1024),b.globalCompositeOperation="lighter";let k=(a=0)=>b.setTransform(j,0,0,j,512-(e+g/2)*j-a,512-(f+h/2)*j);for(let[a,c]of[[40,90],[130,120],[260,130]])k(2048),b.shadowColor=`rgb(0 ${c} 0)`,b.shadowBlur=a,b.shadowOffsetX=2048,b.fillStyle="#fff",b.fill(i);b.shadowColor="transparent",k(),b.fillStyle="#f00",b.fill(i);let l=new c.Nk(a);return l.minFilter=c.Q4,l.magFilter=c.VV,l.anisotropy=4,l}()])},99501,a=>{let b={width:.82,height:.352,x:0,y:.318,z:-.12},c=Math.tan(17.5*Math.PI/180),d=a=>Math.min(1,Math.max(0,a)),e=(a,b,c)=>{let e=d((c-a)/(b-a));return e*e*(3-2*e)};a.s(["E",0,a=>e(.1,.32,a),"L",0,.85,"S",0,35,"W",0,a=>e(.5,.82,a),"j",0,e,"l",0,a=>d((a-.03)/.36),"s",0,b,"w",0,function(a,d){let f=e(.16,.85,a),g=Math.log(Math.max(1.7,b.width/(1.12*d*2*c))),h=Math.exp(g+(Math.log(.86*Math.min(b.height/(2*c),b.width/(2*c*d)))-g)*f),i=1-e(.02,.62,a),j=-.36*i,k=.17*i;return{position:[b.x+h*Math.sin(j)*Math.cos(k),b.y+h*Math.sin(k),b.z+h*Math.cos(j)*Math.cos(k)],target:[b.x,b.y,b.z],shift:1-e(.08,.6,a),distance:h}}])},59530,a=>{var b=a.i(5480),c=a.i(71832),d=a.i(88177);function e(a,b){a.envMap!==b.environment&&(a.envMap=b.environment,a.needsUpdate=!0)}a.s(["I",0,function(a){let[b]=(0,c.useState)(a);return(0,c.useEffect)(()=>()=>b.dispose(),[b]),b},"N",0,function(a){let b=new d.t;return a.map(({x:a,y:c=0,z:d,turn:e=0,tilt:f=0,scale:g=1})=>(b.position.set(a,c,d),b.rotation.set(f,e,0,"YXZ"),b.scale.setScalar(g),b.updateMatrix(),b.matrix.clone()))},"r",0,function(a,{roughness:f,metalness:g=0,env:h=1}){let[i]=(0,c.useState)(()=>new d.aV({color:a,roughness:f,metalness:g,envMapIntensity:.55*h}));return(0,c.useEffect)(()=>()=>i.dispose(),[i]),(0,b.f)(({scene:a})=>e(i,a)),i},"s",0,e,"y",0,function(a,b){let c=a.getAttribute("uv"),e=a.getAttribute("position"),f=new Float32Array(c.count);for(let a=0;a<c.count;a++)f[a]=b(c.getX(a),c.getY(a),e.getX(a),e.getY(a));return a.setAttribute("along",new d.f5(f,1)),a}])},91031,a=>{let b=()=>new Promise(a=>setTimeout(a));a.s(["f",0,class{recipes;made;constructor(a){this.recipes=a,this.made=new Map}get(a){let b=this.made.get(a);if(b)return b;let c=this.recipes[a]();return this.made.set(a,c),c}async prepare(){for(let a of Object.keys(this.recipes))this.made.has(a)||(this.get(a),await b())}}])},79125,a=>{var b=a.i(63181),c=a.i(52e3);let d=a=>a.toFixed(3),[e,,f]=b.L.min,[g,h,i]=b.L.max,j=`
const float LAMP_Y = ${d(b.u.bottom)};
float nearestLamp(vec2 at) {
  return length(vec2(at.x - clamp(floor(at.x / ${d(b.u.spacing)} + 0.5), -1.0, 1.0) * ${d(b.u.spacing)}, at.y));
}
float pool(vec2 at, float size) {
  float sum = 0.0;
  for (int i = -1; i <= 1; i++) {
    vec2 d = at - vec2(float(i) * ${d(b.u.spacing)}, 0.0);
    sum += exp(-dot(d, d) / (size * size));
  }
  return sum;
}`,k=`
${c.K}
${c.A}
${j}
uniform vec3 uBackground;
varying vec3 vWorld, vNormal2;

vec2 table(int i) {
  ${b.o.map(({x:a,z:b},c)=>`if (i == ${c}) return vec2(${d(a)}, ${d(b)});`).join("\n  ")}
  return vec2(0.0);
}
float boxDistance(vec2 p, vec2 halfSize) {
  vec2 q = abs(p) - halfSize;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
}
vec3 wallColor(vec3 at, float along) {
  /* Wooden slats below, plaster above, a wall light every 2.6 m. */
  float slat = abs(fract(along / 0.14) - 0.5) * 0.14;
  float wood = step(at.y, 1.15);
  vec3 plaster = vec3(0.012, 0.0095, 0.0065);
  vec3 planks = vec3(0.016, 0.0085, 0.0042) * (0.65 + 0.5 * hash(vec2(floor(along / 0.14), 3.0))) * mix(smoothstep(0.002, 0.009, slat), 0.9, smoothstep(3.0, 10.0, distance(at, cameraPosition)));
  vec3 color = mix(plaster, planks, wood);
  float across = (fract(along / 2.6) - 0.5) * 2.6;
  float up = at.y - 1.95;
  float wash = exp(-abs(across) / 0.42) * exp(-abs(up) / 0.62);
  float fixture = step(abs(across), 0.05) * step(abs(up), 0.14);
  color += LAMP * wash * 0.2 * mix(1.0, 0.7, wood);
  color = mix(color, LAMP * 1.5, fixture);
  color *= 1.0 - 0.6 * step(abs(at.y - 1.15), 0.018);
  return color;
}

void main() {
  vec3 view = normalize(vWorld - cameraPosition);
  vec3 color;
  if (abs(vNormal2.x) > 0.5) {
    if (vNormal2.x > 0.5 && vWorld.z > ${d(b.B.from)} && vWorld.z < ${d(b.B.to)} && vWorld.y < ${d(b.B.height)}) discard;
    color = wallColor(vWorld, vWorld.z - 0.55);
  } else if (abs(vNormal2.z) > 0.5) {
    color = wallColor(vWorld, vWorld.x);
  } else if (vNormal2.y < -0.5) {
    color = vec3(0.006, 0.0052, 0.004);
    for (int i = 0; i < ${b.o.length}; i++) color += LAMP * exp(-length(vWorld.xz - table(i)) / 1.1) * 0.02;
  } else {
    /* Floor boards along the room. */
    float board = floor(vWorld.z / 0.16);
    float grain = noise(vec2(vWorld.x * 1.3 + board * 7.0, vWorld.z * 60.0));
    vec3 wood = vec3(0.022, 0.0125, 0.0068) * (0.6 + 0.35 * hash(vec2(board, 1.0)) + 0.3 * grain);
    float joint = smoothstep(0.0, 0.006, abs(fract(vWorld.z / 0.16) - 0.5) * 0.16);
    /* Joints fade out where they would be thinner than a pixel. */
    joint = mix(min(joint, 1.0), 0.94, smoothstep(2.5, 9.0, distance(vWorld, cameraPosition)));
    float light = 0.35;
    vec3 mirror = vec3(0.0);
    vec3 ray = reflect(view, normalize(vec3((grain - 0.5) * 0.02, 1.0, (hash(vec2(board, 5.0)) - 0.5) * 0.02)));
    vec2 hit = vWorld.xz + ray.xz * (LAMP_Y / max(ray.y, 0.03));
    for (int i = 0; i < ${b.o.length}; i++) {
      vec2 at = vWorld.xz - table(i);
      float d = boxDistance(at, vec2(${d(b.J.length/2)}, ${d(b.J.width/2)}));
      /* The table keeps the light off the floor right beside it: long soft shadows. */
      light *= 1.0 - 0.85 * exp(-max(d, 0.0) / 0.16);
      light += exp(-abs(d - 0.75) / 0.6) * 1.1;
      float blur = 0.05 + length(hit - vWorld.xz) * 0.05;
      mirror += LAMP * smoothstep(0.17 + blur, 0.17 - blur, nearestLamp(hit - table(i))) / (1.0 + blur * 9.0);
    }
    color = wood * light * joint * vec3(1.0, 0.78, 0.5);
    color += mirror * mix(0.05, 0.5, pow(max(1.0 - abs(view.y), 0.0), 4.0));
  }
  float far = smoothstep(9.0, 20.0, distance(vWorld, cameraPosition));
  color = mix(color, vec3(0.011, 0.008, 0.005), far * 0.4);
  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,l=`
varying vec2 vAt;
varying vec3 vWorld;
void main() {
  vAt = position.xz;
  #ifdef USE_INSTANCING
  vec4 world = modelMatrix * instanceMatrix * vec4(position, 1.0);
  #else
  vec4 world = modelMatrix * vec4(position, 1.0);
  #endif
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}`,m=`
${c.K}
${c.A}
${j}
uniform vec3 uBackground;
uniform vec3 uBalls[16]; /* x, z, 1 = there is a ball */
varying vec2 vAt;
varying vec3 vWorld;
void main() {
  float weave = 0.93 + 0.07 * noise(vAt * 900.0) + 0.05 * (noise(vAt * 14.0) - 0.5);
  float light = pool(vAt, 0.52) * 0.95 + 0.1;
  float shadow = 1.0;
  for (int i = 0; i < 16; i++) {
    if (uBalls[i].z < 0.5) continue;
    vec2 d = vAt - uBalls[i].xy;
    /* The shadow falls away from the nearest lamp. */
    float lampX = clamp(floor(uBalls[i].x / ${d(b.u.spacing)} + 0.5), -1.0, 1.0) * ${d(b.u.spacing)};
    vec2 away = (uBalls[i].xy - vec2(lampX, 0.0)) * 0.03;
    shadow *= 1.0 - 0.8 * exp(-dot(d, d) / 0.00045);
    shadow *= 1.0 - 0.45 * exp(-dot(d - away, d - away) / 0.0014);
  }
  /* Rails throw a narrow shadow on the cloth. */
  vec2 toRail = vec2(${d(b.J.playLength/2-.045)}, ${d(b.J.playWidth/2-.045)}) - abs(vAt);
  shadow *= 1.0 - 0.45 * exp(-max(min(toRail.x, toRail.y), 0.0) / 0.018);
  vec3 cloth = vec3(0.018, 0.2, 0.062) * weave;
  vec3 color = cloth * (LAMP * light * 1.5 + vec3(0.5, 0.62, 0.55) * 0.03) * shadow;
  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,n=`
attribute vec3 ball; /* x, z of the table middle, number */
varying vec2 vField;
varying vec3 vWorld, vNormal2, vTable;
void main() {
  vec4 world = modelMatrix * instanceMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  vNormal2 = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
  vTable = ball;
  vField = (vec2(mod(ball.z, 4.0), 3.0 - floor(ball.z / 4.0)) + clamp(uv, 0.004, 0.996)) / 4.0;
  gl_Position = projectionMatrix * viewMatrix * world;
}`,o=`
${c.A}
${j}
uniform sampler2D uFields;
uniform vec3 uBackground;
varying vec2 vField;
varying vec3 vWorld, vNormal2, vTable;
void main() {
  vec3 n = normalize(vNormal2);
  vec3 view = normalize(vWorld - cameraPosition);
  vec3 paint = texture2D(uFields, vField).rgb;
  vec2 at = vWorld.xz - vTable.xy;
  float above = smoothstep(-0.35, 1.0, n.y);
  vec3 light = LAMP * (pool(at, 0.6) * 1.15 + 0.1) * above + vec3(0.02, 0.16, 0.055) * smoothstep(0.3, -0.9, n.y) * 0.8;
  vec3 color = paint * light;
  /* Polished surface. */
  vec3 ray = reflect(view, n);
  float fresnel = 0.045 + 0.95 * pow(1.0 - clamp(-dot(view, n), 0.0, 1.0), 5.0);
  if (ray.y > 0.02) {
    vec2 hit = at + ray.xz * ((LAMP_Y - vWorld.y) / ray.y);
    float d = nearestLamp(hit);
    color += LAMP * smoothstep(0.19, 0.15, d) * (0.35 + fresnel * 2.0) * 2.4;
    color += vec3(0.02, 0.014, 0.009) * fresnel;
  } else color += vec3(0.02, 0.2, 0.06) * LAMP * fresnel;
  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,p=`
varying float vDown;
varying vec3 vNormal2, vView;
void main() {
  vDown = 1.0 - uv.y;
  vec4 world = modelMatrix * instanceMatrix * vec4(position, 1.0);
  vNormal2 = normalize(mat3(instanceMatrix) * normal);
  vView = normalize(cameraPosition - world.xyz);
  gl_Position = projectionMatrix * viewMatrix * world;
}`,q=`
${c.A}
varying float vDown;
varying vec3 vNormal2, vView;
void main() {
  float soft = pow(clamp(abs(dot(normalize(vNormal2), normalize(vView))), 0.0001, 1.0), 2.2);
  float fade = pow(clamp(1.0 - vDown, 0.0, 1.0), 1.6) * soft;
  gl_FragColor = vec4(LAMP * 0.26, fade);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,r=`
void main() { gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`,s=`
${c.A}
void main() {
  gl_FragColor = vec4(LAMP * 2.3, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;a.s(["C",0,j,"D",0,{size:[g-e,h,i-f],middle:[(e+g)/2,h/2,(f+i)/2]},"F",0,l,"H",0,s,"T",0,m,"W",0,k,"Y",0,n,"f",0,d,"k",0,o,"o",0,r,"p",0,q,"t",0,p])}]);})()