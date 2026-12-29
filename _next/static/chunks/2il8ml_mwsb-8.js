(()=>{"use strict";(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,45226,a=>{var b=a.i(88177);function c(a){let c,d,e,f=-1,g=0;for(let b=0;b<a.length;++b){let h=a[b];if(void 0===c&&(c=h.array.constructor),c!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(void 0===d&&(d=h.itemSize),d!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(void 0===e&&(e=h.normalized),e!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(-1===f&&(f=h.gpuType),f!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;g+=h.count*d}let h=new c(g),i=new b.f5(h,d,e),j=0;for(let b=0;b<a.length;++b){let c=a[b];if(c.isInterleavedBufferAttribute){let a=j/d;for(let b=0,e=c.count;b<e;b++)for(let e=0;e<d;e++){let d=c.getComponent(b,e);i.setComponent(b+a,e,d)}}else h.set(c.array,j);j+=c.count*d}return void 0!==f&&(i.gpuType=f),i}a.s(["M",0,function(a,d=!1){let e=null!==a[0].index,f=new Set(Object.keys(a[0].attributes)),g=new Set(Object.keys(a[0].morphAttributes)),h={},i={},j=a[0].morphTargetsRelative,k=new b.ld;k.morphTargetsRelative=j;let l=0;for(let b=0;b<a.length;++b){let c=a[b],m=0,n=0;if(e!==(null!==c.index))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+b+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let a in c.attributes){if(!f.has(a))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+b+'. All geometries must have compatible attributes; make sure "'+a+'" attribute exists among all geometries, or in none of them.'),null;void 0===h[a]&&(h[a]=[]),h[a].push(c.attributes[a]),m++}if(m!==f.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+b+". Make sure all geometries have the same number of attributes."),null;if(j!==c.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+b+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let d in c.morphAttributes){if(!g.has(d))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+b+".  .morphAttributes must be consistent throughout all geometries."),null;if(c.morphAttributes[d].length!==a[0].morphAttributes[d].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+b+'. All geometries must have the same number of morph targets for the "'+d+'" morph attribute.'),null;void 0===i[d]&&(i[d]=[]),i[d].push(c.morphAttributes[d]),n++}if(n!==g.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+b+". Make sure all geometries have the same number of morph attributes."),null;if(d){let a;if(e)a=c.index.count;else{if(void 0===c.attributes.position)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+b+". The geometry must have either an index or a position attribute"),null;a=c.attributes.position.count}k.addGroup(l,a,b),l+=a}}if(e){let b=0,c=[];for(let d=0;d<a.length;++d){let e=a[d].index;for(let a=0;a<e.count;++a)c.push(e.getX(a)+b);b+=a[d].attributes.position.count}k.setIndex(c)}for(let a in h){let b=c(h[a]);if(!b)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+a+" attribute."),null;k.setAttribute(a,b)}for(let a in i){let b=i[a][0].length;if(0!==b){k.morphAttributes=k.morphAttributes||{},k.morphAttributes[a]=[];for(let d=0;d<b;++d){let b=[];for(let c=0;c<i[a].length;++c)b.push(i[a][c][d]);let e=c(b);if(!e)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+a+" morphAttribute."),null;k.morphAttributes[a].push(e)}}}return k},"v",0,function(a,c){if(c===b.pV)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),a;if(c!==b.wD&&c!==b.ol)return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",c),a;{let d=a.getIndex();if(null===d){let b=[],c=a.getAttribute("position");if(void 0===c)return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),a;for(let a=0;a<c.count;a++)b.push(a);a.setIndex(b),d=a.getIndex()}let e=d.count-2,f=[];if(c===b.wD)for(let a=1;a<=e;a++)f.push(d.getX(0)),f.push(d.getX(a)),f.push(d.getX(a+1));else for(let a=0;a<e;a++)a%2==0?(f.push(d.getX(a)),f.push(d.getX(a+1)),f.push(d.getX(a+2))):(f.push(d.getX(a+2)),f.push(d.getX(a+1)),f.push(d.getX(a)));return f.length/3!==e&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles."),a.setIndex(f),a.clearGroups(),a}}])},99501,a=>{let b={width:.82,height:.352,x:0,y:.318,z:-.12},c=Math.tan(17.5*Math.PI/180),d=a=>Math.min(1,Math.max(0,a)),e=(a,b,c)=>{let e=d((c-a)/(b-a));return e*e*(3-2*e)};a.s(["E",0,a=>e(.1,.32,a),"L",0,.85,"S",0,35,"W",0,a=>e(.5,.82,a),"j",0,e,"l",0,a=>d((a-.03)/.36),"s",0,b,"w",0,function(a,d){let f=e(.16,.85,a),g=Math.log(Math.max(1.7,b.width/(1.12*d*2*c))),h=Math.exp(g+(Math.log(.86*Math.min(b.height/(2*c),b.width/(2*c*d)))-g)*f),i=1-e(.02,.62,a),j=-.36*i,k=.17*i;return{position:[b.x+h*Math.sin(j)*Math.cos(k),b.y+h*Math.sin(k),b.z+h*Math.cos(j)*Math.cos(k)],target:[b.x,b.y,b.z],shift:1-e(.08,.6,a),distance:h}}])},60751,a=>{var b=a.i(88177);let c=["#e0a614","#1c3f9e","#b3241c","#4b2a78","#d2601a","#17683a","#6d1a20"],d="#f1ecdc";a.s(["f",0,function(){let a=document.createElement("canvas");a.width=1024,a.height=512;let e=a.getContext("2d");for(let a=0;a<16;a++){let[b,f]=[a%4*256,128*Math.floor(a/4)],g=0===a?d:8===a?"#0b0c0b":c[(a-1)%8%7];if(e.fillStyle=a>8?d:g,e.fillRect(b,f,256,128),a>8&&(e.fillStyle=c[a-9],e.fillRect(b,f+36,256,56)),0!==a)for(let c of[b+64,b+192])e.fillStyle=d,e.beginPath(),e.arc(c,f+64,19,0,2*Math.PI),e.fill(),e.fillStyle="#111311",e.font="700 25px Arial, Helvetica, sans-serif",e.textAlign="center",e.textBaseline="middle",e.fillText(String(a),c,f+65.5)}let f=new b.Nk(a);return f.colorSpace=b.nj,f.anisotropy=4,f}])},59530,a=>{var b=a.i(5480),c=a.i(71832),d=a.i(88177);function e(a,b){a.envMap!==b.environment&&(a.envMap=b.environment,a.needsUpdate=!0)}a.s(["I",0,function(a){let[b]=(0,c.useState)(a);return(0,c.useEffect)(()=>()=>b.dispose(),[b]),b},"N",0,function(a){let b=new d.t;return a.map(({x:a,y:c=0,z:d,turn:e=0,tilt:f=0,scale:g=1})=>(b.position.set(a,c,d),b.rotation.set(f,e,0,"YXZ"),b.scale.setScalar(g),b.updateMatrix(),b.matrix.clone()))},"r",0,function(a,{roughness:f,metalness:g=0,env:h=1}){let[i]=(0,c.useState)(()=>new d.aV({color:a,roughness:f,metalness:g,envMapIntensity:.55*h}));return(0,c.useEffect)(()=>()=>i.dispose(),[i]),(0,b.f)(({scene:a})=>e(i,a)),i},"s",0,e,"y",0,function(a,b){let c=a.getAttribute("uv"),e=a.getAttribute("position"),f=new Float32Array(c.count);for(let a=0;a<c.count;a++)f[a]=b(c.getX(a),c.getY(a),e.getX(a),e.getY(a));return a.setAttribute("along",new d.f5(f,1)),a}])},91031,a=>{let b=()=>new Promise(a=>setTimeout(a));a.s(["f",0,class{recipes;made;constructor(a){this.recipes=a,this.made=new Map}get(a){let b=this.made.get(a);if(b)return b;let c=this.recipes[a]();return this.made.set(a,c),c}async prepare(){for(let a of Object.keys(this.recipes))this.made.has(a)||(this.get(a),await b())}}])},79125,a=>{var b=a.i(63181),c=a.i(52e3);let d=a=>a.toFixed(3),[e,,f]=b.L.min,[g,h,i]=b.L.max,j=`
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
}`;a.s(["C",0,j,"D",0,{size:[g-e,h,i-f],middle:[(e+g)/2,h/2,(f+i)/2]},"F",0,l,"H",0,s,"T",0,m,"W",0,k,"Y",0,n,"f",0,d,"k",0,o,"o",0,r,"p",0,q,"t",0,p])},79194,a=>{let[b,c]=[20,43],d=[2,104,188,272,316],e=[8,4,2,1].flatMap((a,e)=>{let f=c*2**e,g=b+(f-c)/2;return Array.from({length:a},(b,c)=>{let h=g+c*f,[i,j]=[d[e],d[e+1]],k=[[i,h],[j,h]];return a>1&&k.push([j,h+(c%2?-f/2:f/2)]),{round:e,points:k}})});a.s(["K",0,3,"i",0,e,"s",0,{width:560,height:340}])}]);})()