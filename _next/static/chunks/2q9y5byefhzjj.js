(()=>{"use strict";(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,55142,a=>{var b=a.i(88177);let c=new b.cE;function d(a,b,d,e,f,g){let h=2*Math.PI*f/4,i=Math.max(g-2*f,0),j=Math.PI/4;c.copy(b),c[e]=0,c.normalize();let k=.5*h/(h+i),l=1-c.angleTo(a)/j;return 1===Math.sign(c[d])?l*k:i/(h+i)+k+k*(1-l)}class e extends b.kG{constructor(a=1,c=1,e=1,f=2,g=.1){let h=2*f+1;if(g=Math.min(a/2,c/2,e/2,g),super(1,1,1,h,h,h),this.type="RoundedBoxGeometry",this.parameters={width:a,height:c,depth:e,segments:f,radius:g},1===h)return;let i=this.toNonIndexed();this.index=null,this.attributes.position=i.attributes.position,this.attributes.normal=i.attributes.normal,this.attributes.uv=i.attributes.uv;let j=new b.cE,k=new b.cE,l=new b.cE(a,c,e).divideScalar(2).subScalar(g),m=this.attributes.position.array,n=this.attributes.normal.array,o=this.attributes.uv.array,p=m.length/6,q=new b.cE,r=.5/h;for(let b=0,f=0;b<m.length;b+=3,f+=2)switch(j.fromArray(m,b),k.copy(j),k.x-=Math.sign(k.x)*r,k.y-=Math.sign(k.y)*r,k.z-=Math.sign(k.z)*r,k.normalize(),m[b+0]=l.x*Math.sign(j.x)+k.x*g,m[b+1]=l.y*Math.sign(j.y)+k.y*g,m[b+2]=l.z*Math.sign(j.z)+k.z*g,n[b+0]=k.x,n[b+1]=k.y,n[b+2]=k.z,Math.floor(b/p)){case 0:q.set(1,0,0),o[f+0]=d(q,k,"z","y",g,e),o[f+1]=1-d(q,k,"y","z",g,c);break;case 1:q.set(-1,0,0),o[f+0]=1-d(q,k,"z","y",g,e),o[f+1]=1-d(q,k,"y","z",g,c);break;case 2:q.set(0,1,0),o[f+0]=1-d(q,k,"x","z",g,a),o[f+1]=d(q,k,"z","x",g,e);break;case 3:q.set(0,-1,0),o[f+0]=1-d(q,k,"x","z",g,a),o[f+1]=1-d(q,k,"z","x",g,e);break;case 4:q.set(0,0,1),o[f+0]=1-d(q,k,"x","y",g,a),o[f+1]=1-d(q,k,"y","x",g,c);break;case 5:q.set(0,0,-1),o[f+0]=d(q,k,"x","y",g,a),o[f+1]=1-d(q,k,"y","x",g,c)}}static fromJSON(a){return new e(a.width,a.height,a.depth,a.segments,a.radius)}}a.s(["f",0,e])},26577,a=>{var b=a.i(86083),c=a.i(5480),d=a.i(71832),e=a.i(88177),f=a.i(70360),g=a.i(12407),h=a.i(5151),i=a.i(56065),j=a.i(59530),k=a.i(75270);a.s(["f",0,function({power:a,halo:l=!0}){let m=(0,d.useRef)(null),n=(0,d.useMemo)(()=>({body:(0,k.I)(),face:(0,k.J)(),led:(0,k._)(),faceMaterial:new e.Zg({vertexShader:g.z,fragmentShader:g.l,uniforms:{uPower:a,uBrand:{value:new e.Es(f.Y)}}}),ledMaterial:new e.Zg({vertexShader:h.j,fragmentShader:h.x,uniforms:{...(0,i.O)("uTime","uMode","uPointer","uAccent"),uPower:a},side:2}),haloMaterial:new e.Zg({vertexShader:g.f,fragmentShader:g._,uniforms:{...(0,i.O)("uTime","uMode","uPointer","uAccent"),uPower:a},blending:e.tq,transparent:!0,depthWrite:!1})}),[a]);return(0,d.useEffect)(()=>()=>Object.values(n).forEach(a=>a.dispose()),[n]),(0,c.f)(({scene:a})=>{m.current&&(0,j.s)(m.current,a)}),(0,b.jsxs)(b.Fragment,{children:[l&&(0,b.jsx)("mesh",{material:n.haloMaterial,"position-z":-.5,scale:2.6,renderOrder:-5,children:(0,b.jsx)("planeGeometry",{})}),(0,b.jsx)("mesh",{geometry:n.body,children:(0,b.jsx)("meshStandardMaterial",{ref:m,color:"#141b16",envMapIntensity:1.1,metalness:.92,roughness:.32})}),(0,b.jsx)("mesh",{geometry:n.face,material:n.faceMaterial}),(0,b.jsx)("mesh",{geometry:n.led,material:n.ledMaterial,"position-z":-.008})]})}])},3783,a=>{var b=a.i(86083),c=a.i(5480),d=a.i(98197),e=a.i(71832),f=a.i(88177),g=a.i(70360),h=a.i(27579),i=a.i(46296),j=a.i(15385),k=a.i(34677),l=a.i(5151),m=a.i(52578),n=a.i(56065),o=a.i(10416),p=a.i(98415),q=a.i(85214),r=a.i(99501),s=a.i(75270);let t=[[0,259.4],[-211,129.5],[-211,-50],[0,70.5],[211,-52.3],[211,129.5]].map(([a,b])=>[a/802.9,b/802.9]);function u(){let[a,b]=[7,5],c=(0,s.A)([[-a,-b],[a,-b],[a,b],[-a,b]]),d=new f.pB;(0,s.Q)(t,.012).forEach(([a,b],c)=>c?d.lineTo(a,b):d.moveTo(a,b)),d.closePath(),c.holes.push(d);let e=new f.pY(c),g=e.getAttribute("position"),h=Float32Array.from({length:g.count},(a,b)=>+(1>Math.abs(g.getX(b))));return e.setAttribute("edge",new f.f5(h,1)),e}let v=()=>(0,s._)(-.016,.007,t);var w=a.i(63181);let x=Math.tan(17.5*Math.PI/180);var y=a.i(59530),z=a.i(26577);let A=s.e+.018,B=[.045,.095,.145],C=new f.cE,D=new f.cE,E=new f.cE,F=new f.cE;a.s(["default",0,function({progress:a}){let s=(0,d.f)(a=>a.camera),t=(0,e.useRef)(null),G=(0,e.useRef)(null),H=(0,e.useRef)(null),I=(0,e.useRef)(null),[J]=(0,e.useState)(()=>({uPower:{value:1},uRings:{value:1},uOpen:{value:0}})),[K]=(0,e.useState)(()=>{let a=(0,n.O)("uTime","uMode","uPointer","uAccent"),b={uMark:{value:(0,o.f)()},uBrand:{value:new f.Es(g.Y)}},c={value:1};return{screen:new f.Zg({vertexShader:k.j,fragmentShader:m.M,uniforms:{...a,...b}}),wall:new f.Zg({vertexShader:k.j,fragmentShader:j.p,uniforms:{...a,...(0,n.O)("uBackground"),uOn:c}}),top:new f.Zg({vertexShader:k.j,fragmentShader:j.y,defines:{EXIT:1},uniforms:{...a,...b,...(0,n.O)("uBackground"),uPicture:{value:null},uResolution:{value:new f.wq(r.s.width,r.s.height)},uShape:{value:r.s.width/r.s.height},uOn:c,uFloating:{value:0},uLogoAt:{value:new f.cE},uLogoSize:{value:.5}}})}}),[L]=(0,e.useState)(()=>{let a=(0,n.O)("uTime","uMode","uPointer","uAccent"),b={uOpen:J.uOpen,uEye:{value:new f.wq(0,w._)}};return{wall:new f.Zg({vertexShader:m.e,fragmentShader:m.c,uniforms:b,colorWrite:!1,side:2}),glow:new f.Zg({vertexShader:m.e,fragmentShader:m.d,uniforms:{...a,...b,uPower:J.uPower},blending:f.tq,transparent:!0,depthWrite:!1}),ring:new f.Zg({vertexShader:l.j,fragmentShader:l.x,uniforms:{...a,uPower:J.uRings},side:2})}});(0,e.useEffect)(()=>()=>[...Object.values(K),...Object.values(L)].forEach(a=>a.dispose()),[K,L]);let M=(0,y.I)(u),N=(0,y.I)(v);return(0,e.useEffect)(()=>()=>{n.n.delete("c11"),(0,p._)(s,"c11")},[s]),(0,c.f)(()=>{var b,c,d,e;let g,j,k,l;if(!t.current||!G.current||!H.current)return;let m=i.v.chapters.find(({id:a})=>"c11"===a),{y:o,viewport:q,anchors:u}=i.v,{width:v,height:y}=q,[z,B]=[u["exit-mark"],u["exit-desk"]],K=m?f.rB.clamp((m.start-o)/y,0,1):1;if(t.current.visible=!!m?.pinned&&!!z?.fixed&&!!B&&K<1,!t.current.visible||!m||!z||!B)return n.n.delete("c11"),(0,p._)(s,"c11");(0,p.U)("c11");let L=a(),M=2.2/(2*x*(z.height/y)),N=(d=L,-(e=M)+(e+1.75)*((l=Math.min(1,Math.max(0,(d-.17)/.57)))*l*l*(l*(6*l-15)+10))),{position:O,target:P}=(0,r.w)(0,v/y);s.position.set(...O),s.up.set(0,1,0),s.lookAt(F.set(...P)),C.set(0,0,-1).applyQuaternion(s.quaternion),D.set(0,1,0).applyQuaternion(s.quaternion),E.set(1,0,0).applyQuaternion(s.quaternion),H.current.position.copy(s.position).addScaledVector(C,-1.75),H.current.position.addScaledVector(D,-(2.2*w._)),H.current.quaternion.copy(s.quaternion),H.current.rotateY(-1.9*K**1.4),H.current.scale.set(2.2,2.2,2.2*2.1),s.position.addScaledVector(C,N-1.75);let Q=(0,h.E)().freeze?0:1-(0,r.j)(-(.8*M),-(.25*M),N);s.position.addScaledVector(E,.28*n.F.uPointer.value.x*Q),s.position.addScaledVector(D,.16*n.F.uPointer.value.y*Q),s.updateMatrixWorld(),s.updateProjectionMatrix();let{x:R,y:S}=(b=(0,p.z)(z),c=(0,p.z)(B),g=1-(0,r.j)(-M,-(.12*M),N),j=(0,r.j)(.1,1.75,N),k=-(2.2*w._)/(M*x),{x:b.x*g+c.x*j,y:(b.y-k)*g+c.y*j});(0,p.G)(s,R,S-2*K+2*Math.max(0,o-m.end)/y);let T=(0,r.j)(.01,.13,L);J.uOpen.value=T;let U=(0,r.j)(-(.85*M),-(.2*M),N);J.uPower.value=(.25+.75*(1-K))*f.rB.lerp(1,.16,U),J.uRings.value=.35+1.1*(0,r.j)(.1,.4,L),H.current.visible=N<2.2*A*2.1+.05,G.current.visible=T>0,H.current.visible?n.n.delete("c11"):n.n.add("c11"),I.current?.light(1,0)}),(0,b.jsxs)("group",{ref:t,visible:!1,children:[(0,b.jsxs)("group",{ref:H,children:[(0,b.jsx)("mesh",{geometry:M,material:L.wall,"position-z":-A,renderOrder:-50,frustumCulled:!1}),(0,b.jsx)("mesh",{geometry:M,material:L.glow,"position-z":-A+.004,frustumCulled:!1}),(0,b.jsx)(z.f,{power:J.uPower,halo:!1}),B.map(a=>(0,b.jsx)("mesh",{geometry:N,material:L.ring,"position-z":-a},a))]}),(0,b.jsx)("group",{ref:G,children:(0,b.jsx)(q.f,{...K,lamps:I})})]})}],3783)},10416,a=>{let b;var c=a.i(88177),d=a.i(70360);a.s(["f",0,()=>b??=function(){let a=document.createElement("canvas");a.width=a.height=1024;let b=a.getContext("2d"),[e,f,g,h]=d.b.viewBox.split(" ").map(Number),i=new Path2D(d.b.path),j=512/h;b.fillStyle="#000",b.fillRect(0,0,1024,1024),b.globalCompositeOperation="lighter";let k=(a=0)=>b.setTransform(j,0,0,j,512-(e+g/2)*j-a,512-(f+h/2)*j);for(let[a,c]of[[40,90],[130,120],[260,130]])k(2048),b.shadowColor=`rgb(0 ${c} 0)`,b.shadowBlur=a,b.shadowOffsetX=2048,b.fillStyle="#fff",b.fill(i);b.shadowColor="transparent",k(),b.fillStyle="#f00",b.fill(i);let l=new c.Nk(a);return l.minFilter=c.Q4,l.magFilter=c.VV,l.anisotropy=4,l}()])},99501,a=>{let b={width:.82,height:.352,x:0,y:.318,z:-.12},c=Math.tan(17.5*Math.PI/180),d=a=>Math.min(1,Math.max(0,a)),e=(a,b,c)=>{let e=d((c-a)/(b-a));return e*e*(3-2*e)};a.s(["E",0,a=>e(.1,.32,a),"L",0,.85,"S",0,35,"W",0,a=>e(.5,.82,a),"j",0,e,"l",0,a=>d((a-.03)/.36),"s",0,b,"w",0,function(a,d){let f=e(.16,.85,a),g=Math.log(Math.max(1.7,b.width/(1.12*d*2*c))),h=Math.exp(g+(Math.log(.86*Math.min(b.height/(2*c),b.width/(2*c*d)))-g)*f),i=1-e(.02,.62,a),j=-.36*i,k=.17*i;return{position:[b.x+h*Math.sin(j)*Math.cos(k),b.y+h*Math.sin(k),b.z+h*Math.cos(j)*Math.cos(k)],target:[b.x,b.y,b.z],shift:1-e(.08,.6,a),distance:h}}])},59530,a=>{var b=a.i(5480),c=a.i(71832),d=a.i(88177);function e(a,b){a.envMap!==b.environment&&(a.envMap=b.environment,a.needsUpdate=!0)}a.s(["I",0,function(a){let[b]=(0,c.useState)(a);return(0,c.useEffect)(()=>()=>b.dispose(),[b]),b},"N",0,function(a){let b=new d.t;return a.map(({x:a,y:c=0,z:d,turn:e=0,tilt:f=0,scale:g=1})=>(b.position.set(a,c,d),b.rotation.set(f,e,0,"YXZ"),b.scale.setScalar(g),b.updateMatrix(),b.matrix.clone()))},"r",0,function(a,{roughness:f,metalness:g=0,env:h=1}){let[i]=(0,c.useState)(()=>new d.aV({color:a,roughness:f,metalness:g,envMapIntensity:.55*h}));return(0,c.useEffect)(()=>()=>i.dispose(),[i]),(0,b.f)(({scene:a})=>e(i,a)),i},"s",0,e,"y",0,function(a,b){let c=a.getAttribute("uv"),e=a.getAttribute("position"),f=new Float32Array(c.count);for(let a=0;a<c.count;a++)f[a]=b(c.getX(a),c.getY(a),e.getX(a),e.getY(a));return a.setAttribute("along",new d.f5(f,1)),a}])},15385,52578,98415,85214,a=>{var b=a.i(99501),c=a.i(52e3),d=a.i(34677),e=a.i(5151);let f=`
${c.x}
uniform sampler2D uMark;
uniform vec3 uBrand;
vec3 wallpaper(vec2 uv) {
  vec2 p = (uv - 0.5) * vec2(${(b.s.width/b.s.height).toFixed(4)}, 1.0);
  float ring = logoHexagon(p, 0.5);
  /* Rings run outwards and get weaker. */
  float wave = fract(ring * 1.35 - uTime * 0.09);
  float line = smoothstep(0.1, 0.0, abs(wave - 0.5)) * exp(-ring * 0.7) * smoothstep(0.62, 0.8, ring);
  float light = exp(-ring * 1.1);
  vec3 color = uAccent * (0.015 + 0.2 * light + 0.62 * line);
  vec2 at = 0.5 + p / 0.62 * 0.5;
  vec2 mark = all(greaterThan(at, vec2(0.0))) && all(lessThan(at, vec2(1.0))) ? texture2D(uMark, at).rg : vec2(0.0);
  color += uBrand * mark.g * 0.3;
  /* The Q is always Qcore green. */
  return mix(color, uBrand * 1.05, mark.r);
}`,g=`
${e.H}
varying vec2 vUv;
${f}
void main() {
  gl_FragColor = vec4(wallpaper(vUv) * 1.25, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,h=`
attribute float edge;
uniform float uOpen;
uniform vec2 uEye;
varying vec2 vAt;
void main() {
  vec3 at = position;
  if (edge > 0.5) at.xy = mix(uEye, at.xy, uOpen);
  vAt = at.xy;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(at, 1.0);
}`,i=`
${e.H}
uniform float uPower;
varying vec2 vAt;
void main() {
  float fade = pow(max(0.0, 1.0 - length(vAt) / 1.25), 2.4);
  gl_FragColor = vec4(ledLight(0.0) * 0.17 * uPower, fade);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;a.s(["M",0,g,"c",0,"void main() { gl_FragColor = vec4(0.0); }","d",0,i,"e",0,h,"u",0,f],52578);let j=`
const vec3 SCREEN_AT = vec3(${b.s.x.toFixed(4)}, ${b.s.y.toFixed(4)}, ${b.s.z.toFixed(4)});
const vec2 SCREEN_HALF = vec2(${(b.s.width/2).toFixed(4)}, ${(b.s.height/2).toFixed(4)});
float boxDistance(vec2 p, vec2 halfSize) {
  vec2 q = abs(p) - halfSize;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
}`,k=`
${e.H}
${c.K}
${j}
uniform vec3 uBackground;
uniform float uOn;
varying vec3 vWorld;

void main() {
  vec2 p = vWorld.xy;
  const float SIZE = 0.21;
  const vec2 s = vec2(1.0, 1.7320508);
  vec2 g = p / SIZE;
  vec4 cell = floor(vec4(g, g - vec2(0.5, 1.0)) / s.xyxy) + 0.5;
  vec4 local = vec4(g - cell.xy * s, g - (cell.zw + 0.5) * s);
  bool first = dot(local.xy, local.xy) < dot(local.zw, local.zw);
  vec2 q = first ? local.xy : local.zw;
  float id = hash(first ? cell.xy : cell.zw + 40.5);

  /* The nearest of the six edges, and the direction it faces. */
  vec3 along = vec3(q.x, dot(q, vec2(0.5, 0.8660254)), dot(q, vec2(0.5, -0.8660254)));
  vec3 size = abs(along);
  vec2 normal = size.x > size.y && size.x > size.z ? vec2(sign(along.x), 0.0)
    : size.y > size.z ? vec2(0.5, 0.8660254) * sign(along.y) : vec2(0.5, -0.8660254) * sign(along.z);
  float edge = (0.5 - max(size.x, max(size.y, size.z))) * SIZE;
  float soft = fwidth(p.y) * 1.2;
  float bevel = 1.0 - smoothstep(0.007 - soft, 0.009 + soft, edge);
  float gap = 1.0 - smoothstep(0.0012, 0.0024 + soft, edge);

  vec3 strip = ledLight(p.x * 0.4 + 0.5);
  float up = max(p.y + 0.02, 0.0);
  float ledFall = exp(-up / 0.13) * smoothstep(1.35, 0.6, abs(p.x - 0.05));
  float around = max(boxDistance(p - SCREEN_AT.xy, SCREEN_HALF), 0.0);
  float back = exp(-around / 0.12);
  float lampFall = exp(-length((p - vec2(1.02, 0.5)) * vec2(1.0, 0.85)) / 0.36);

  /* Edges that face down catch the strip, edges that face the monitor catch its light. */
  float fromStrip = ledFall * (0.55 + 0.45 * id + bevel * max(-normal.y, 0.0) * 2.2);
  float fromBack = back * (0.5 + bevel * max(dot(normal, normalize(SCREEN_AT.xy - p)), 0.0) * 1.8);
  vec3 light = strip * fromStrip * 0.15 + uAccent * fromBack * (0.03 + 0.045 * uOn) + LAMP * lampFall * (0.5 + bevel * 1.4) * 0.2;
  /* Under the desk it is dark. */
  float under = smoothstep(-0.015, -0.12, p.y);
  vec3 color = (uBackground * (0.72 + 0.5 * id) + light * (1.0 - under)) * (1.0 - gap * 0.75) * (1.0 - under * 0.6);


  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,l=`
${e.H}
${c.K}
${j}
${d.F}
uniform sampler2D uPicture;
uniform vec2 uResolution;
uniform vec3 uBackground, uLogoAt;
uniform float uOn, uShape, uFloating, uLogoSize;
varying vec3 vWorld;
#ifdef EXIT
${f}
#else
${c.x}
#endif

float shade(vec2 p, vec2 center, vec2 halfSize, float reach) {
  return exp(-max(boxDistance(p - center, halfSize), 0.0) / reach);
}

void main() {
  vec3 view = normalize(vWorld - cameraPosition);
  vec2 grain = vec2(noise(vWorld.xz * vec2(9.0, 420.0)), noise(vWorld.xz * vec2(420.0, 9.0))) - 0.5;
  vec3 ray = reflect(view, normalize(vec3(grain.x * 0.006, 1.0, grain.y * 0.006)));
  float facing = clamp(-view.y, 0.0, 1.0);
  float mirror = mix(0.62, 0.07, pow(facing, 0.55));

  vec3 seen = uBackground * 0.55;
  if (ray.z < -0.01) {
    float toWall = (-0.5 - vWorld.z) / ray.z;
    vec3 wall = vWorld + ray * toWall;
    vec3 strip = ledLight(wall.x * 0.4 + 0.5);
    float strength = exp(-max(wall.y, 0.0) / 0.12) * smoothstep(1.35, 0.5, abs(wall.x - 0.05));
    seen += strip * strength * 0.2;
    seen += LAMP * exp(-length(wall.xy - vec2(1.02, 0.45)) / 0.4) * 0.22;

    float toScreen = (SCREEN_AT.z - vWorld.z) / ray.z;
    if (toScreen > 0.0) {
      vec3 hit = vWorld + ray * toScreen;
      float blur = 0.006 + toScreen * 0.05;
      float cover = smoothstep(blur, -blur, boxDistance(hit.xy - SCREEN_AT.xy, SCREEN_HALF));
      vec2 uv = coverFit((hit.xy - SCREEN_AT.xy) / (SCREEN_HALF * 2.0) + 0.5, uShape, uResolution.x / uResolution.y);
      vec3 picture = vec3(0.0);
      for (int i = 0; i < 5; i++) {
        float turn = float(i) * 1.2566 + hash(gl_FragCoord.xy) * 1.2;
        vec2 at = clamp(uv + vec2(cos(turn), sin(turn)) * blur * vec2(0.5, 1.1), 0.01, 0.99);
        #ifdef EXIT
        picture += wallpaper(at);
        #else
        picture += texture2D(uPicture, at).rgb;
        #endif
      }
      vec3 panel = mix(uAccent * 0.012, picture / 5.0 * 1.25, uOn);
      seen = mix(seen, panel, cover * 0.95);
    }
  }
  /* The floating logo in front of the monitor. */
  float toLogo = (uLogoAt.z - vWorld.z) / ray.z;
  if (uFloating > 0.0 && toLogo > 0.0) {
    vec2 hit = (vWorld + ray * toLogo).xy - uLogoAt.xy;
    float shape = logoHexagon(hit, uLogoSize * 0.5);
    seen += uAccent * uFloating * smoothstep(1.25, 0.55, shape) * 0.3;
  }

  float wood = 0.86 + 0.14 * noise(vec2(vWorld.x * 3.0, vWorld.z * 90.0)) + 0.05 * noise(vec2(vWorld.x * 12.0, vWorld.z * 340.0));
  vec3 base = vec3(0.0085, 0.0115, 0.0092) * wood;
  vec3 color = mix(base, seen, mirror);

  /* Soft contact shadows under everything that stands here. */
  vec2 p = vWorld.xz;
  float dark = max(max(shade(p, vec2(-0.03, 0.17), vec2(0.19, 0.07), 0.018), shade(p, vec2(0.0, -0.16), vec2(0.13, 0.09), 0.03)),
    max(shade(p, vec2(0.83, -0.08), vec2(0.12, 0.2), 0.05), shade(p, vec2(-0.385, 0.03), vec2(0.008), 0.02)));
  color *= 1.0 - dark * 0.8;

  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;a.s(["p",0,k,"y",0,l],15385);var m=a.i(88177),n=a.i(46296);let o=new m.cE,p=null,q=a=>void(p=a);function r(a,b,c){a.projectionMatrix.elements[8]=-b,a.projectionMatrix.elements[9]=-c,a.projectionMatrixInverse.copy(a.projectionMatrix).invert()}function s(a){let{width:b,height:c}=n.v.viewport;return{x:(a.x+a.width/2)/b*2-1,y:1-(a.y+a.height/2)/c*2}}a.s(["G",0,r,"N",0,function(a,c){q("c1");let{width:d,height:e}=n.v.viewport,{position:f,target:g,shift:h}=(0,b.w)(c,d/e);a.position.set(...f),a.up.set(0,1,0),a.lookAt(o.set(...g)),a.updateMatrixWorld(),a.updateProjectionMatrix();let i=n.v.anchors["hero-mark"];if(!i)return;let{x:j,y:k}=s(i);r(a,j*h,k*h)},"U",0,q,"_",0,function(a,b){p===b&&(p=null,a.position.set(0,0,10),a.rotation.set(0,0,0),a.updateMatrixWorld(),a.updateProjectionMatrix())},"z",0,s],98415);var t=a.i(86083),u=a.i(71832),v=a.i(56065),w=a.i(55142),x=a.i(59530),y=a.i(75270);let z=[[1,-1,1,1,1,1,-.5,1,1,1,1,-.5,1,1,1,1],[...Array(13).fill(1),2],[1.5,...Array(12).fill(1),1.5],[1.75,...Array(11).fill(1),2.25],[2.25,...Array(10).fill(1),2.75],[1.25,1.25,1.25,6.25,1.25,1.25,1.25,1.25]],A=[[0,1,2],[0,1,2],[0,1,2],[],[1],[0,1,2]],B={width:18.4*.019,depth:.1235},C=a=>(0,x.I)(()=>new m.Zg({vertexShader:e.j,fragmentShader:e.x,uniforms:{...(0,v.O)("uTime","uMode","uPointer","uAccent"),uPower:{value:a}},side:2}));function D({children:a}){let c=(0,x.r)("#0b0e0c",{roughness:.42,env:.7}),d=(0,x.r)("#1a201c",{roughness:.3,metalness:.85}),e=(0,x.I)(()=>new w.f(b.s.width+.018,b.s.height+.026,.022,3,.006)),f=(0,x.I)(()=>new m.Jy((0,y.A)([[0,.1],[.13,.055],[.13,-.055],[0,-.1],[-.13,-.055],[-.13,.055]]),{depth:.007,bevelEnabled:!0,bevelSize:.002,bevelThickness:.002,bevelSegments:2}).rotateX(-Math.PI/2));return(0,t.jsxs)("group",{children:[(0,t.jsxs)("group",{position:[b.s.x,b.s.y,b.s.z],children:[(0,t.jsx)("mesh",{geometry:e,material:c,position:[0,-.003,-.0122]}),a]}),(0,t.jsx)("mesh",{material:d,position:[0,.17,b.s.z-.045],"rotation-x":.1,children:(0,t.jsx)("boxGeometry",{args:[.055,.34,.016]})}),(0,t.jsx)("mesh",{geometry:f,material:d,position:[0,.001,b.s.z-.04]})]})}function E(){let a=(0,u.useMemo)(()=>{let a;return a=[],z.forEach((b,c)=>{let d=c+.25*(c>0),e=0;for(let c of b)c>0&&a.push({x:e+c/2,z:d,width:c}),e+=Math.abs(c);for(let b of A[c])a.push({x:15.25+b+.5,z:d,width:1})}),a.map(({x:a,z:b,width:c})=>({x:(a-9.125)*.019,z:(b-2.625)*.019,width:.019*c}))},[]),b=(0,u.useRef)(null),c=(0,x.r)("#0d110e",{roughness:.6,env:.6}),d=(0,x.r)("#0a0d0b",{roughness:.35,metalness:.5,env:.8}),e=C(.36),f=(0,x.I)(()=>new w.f(1,1,1,2,.14)),g=(0,x.I)(()=>(function(a){let b=[],c=[];for(let{x:d,z:e,width:f}of a){let[a,g]=[f/2+4e-4,.0095+4e-4];for(let[f,h]of[[-1,1],[1,1],[1,-1],[-1,1],[1,-1],[-1,-1]])b.push(d+f*a,0,e+h*g),c.push((d+f*a)/B.width+.5)}let d=new m.ld;return d.setAttribute("position",new m.f5(new Float32Array(b),3)),d.setAttribute("along",new m.f5(new Float32Array(c),1)),d})(a)),h=(0,x.I)(()=>new w.f(B.width+.012,.016,B.depth+.012,3,.005));return(0,u.useLayoutEffect)(()=>{let c=new m.nd;a.forEach((a,d)=>{c.makeScale(a.width-.0026,.0095,.019-.0026).setPosition(a.x,.0225,a.z),b.current?.setMatrixAt(d,c)}),b.current&&(b.current.instanceMatrix.needsUpdate=!0)},[a]),(0,t.jsxs)("group",{position:[-.03,.004,.17],"rotation-x":.05,children:[(0,t.jsx)("mesh",{geometry:h,material:d,"position-y":.008}),(0,t.jsx)("mesh",{geometry:g,material:e,"position-y":.0168}),(0,t.jsx)("instancedMesh",{ref:b,args:[f,c,a.length],frustumCulled:!1})]})}function F(){let a=(0,x.r)("#0a0e0b",{roughness:.95,env:.3}),b=(0,x.r)("#101511",{roughness:.38,env:.9}),c=C(.55),d=C(.8),e=[[-.29,-.16],[.4,-.16],[.46,-.125],[.46,.16],[-.23,.16],[-.29,.125]],f=(0,x.I)(()=>new m.Jy((0,y.A)(e),{depth:.0035,bevelEnabled:!1}).rotateX(-Math.PI/2)),g=(0,x.I)(()=>(0,y._)(-.0035,.0028,e).rotateX(-Math.PI/2)),h=(0,x.I)(()=>(0,x.y)(new m.kG(.004,.006,.03),a=>a));return(0,t.jsxs)(t.Fragment,{children:[(0,t.jsxs)("group",{position:[0,6e-4,.19],children:[(0,t.jsx)("mesh",{geometry:f,material:a}),(0,t.jsx)("mesh",{geometry:g,material:c,"position-y":.0041})]}),(0,t.jsxs)("group",{position:[.31,.012,.18],"rotation-y":.18,children:[(0,t.jsx)("mesh",{material:b,scale:[.031,.026,.059],children:(0,t.jsx)("sphereGeometry",{args:[1,40,24]})}),(0,t.jsx)("mesh",{geometry:h,material:d,position:[0,.0225,-.027],"rotation-x":-.35})]})]})}function G(){let a=(0,x.r)("#0a0e0b",{roughness:.4,metalness:.2}),b=(0,x.r)("#050705",{roughness:.25,env:1.1}),c=C(.85),d=(0,x.r)("#111712",{roughness:.5}),e=(0,x.I)(()=>new w.f(.22,.46,.42,3,.008)),f=(0,x.I)(()=>(0,x.y)(new m.qZ(.056,.0605,64),(a,b,c,d)=>Math.atan2(d,c)/(2*Math.PI)+.5));return(0,t.jsxs)("group",{position:[.83,.235,-.08],"rotation-y":-.42,children:[(0,t.jsx)("mesh",{geometry:e,material:a}),(0,t.jsx)("mesh",{material:b,"position-z":.2105,children:(0,t.jsx)("planeGeometry",{args:[.19,.43]})}),[.138,0,-.138].map(a=>(0,t.jsxs)("group",{position:[0,a,.2125],children:[(0,t.jsx)("mesh",{geometry:f,material:c}),(0,t.jsx)("mesh",{material:d,children:(0,t.jsx)("circleGeometry",{args:[.018,32]})}),Array.from({length:7},(a,b)=>(0,t.jsx)("mesh",{material:d,"rotation-z":b/7*Math.PI*2,"position-z":-6e-4,children:(0,t.jsx)("planeGeometry",{args:[.014,.1]})},b))]},a))]})}function H(){let[a]=(0,u.useState)(()=>{let a=document.createElement("canvas");a.width=512,a.height=256;let b=a.getContext("2d");for(let[a,c]of(b.fillStyle="#070807",b.fillRect(0,0,512,256),b.fillStyle="#f4f1e6",b.beginPath(),b.ellipse(256,118,46,46,0,0,2*Math.PI),b.fill(),b.strokeStyle="#070807",b.lineWidth=8.5,[[104,9.5],[130,12.5]]))b.beginPath(),b.ellipse(256,a,c,c,0,0,2*Math.PI),b.stroke();let c=new m.Nk(a);return c.colorSpace=m.nj,c.anisotropy=4,c});return(0,u.useEffect)(()=>()=>a.dispose(),[a]),(0,t.jsxs)("mesh",{position:[-.385,.0286,.03],rotation:[.5,-2.05,.1],children:[(0,t.jsx)("sphereGeometry",{args:[.0286,48,32]}),(0,t.jsx)("meshPhysicalMaterial",{map:a,roughness:.22,clearcoat:1,clearcoatRoughness:.06})]})}a.s(["f",0,function({screen:a,wall:c,top:d,lamps:e,children:f}){let g=(0,u.useRef)(null),h=(0,u.useRef)(null);return(0,u.useImperativeHandle)(e,()=>({light(a,b,c){g.current&&(g.current.color.copy(v.F.uAccent.value),g.current.intensity=.04+.16*a),h.current&&(c&&h.current.position.copy(c),h.current.color.copy(v.F.uAccent.value),h.current.intensity=.2*b)}})),(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("pointLight",{ref:g,position:[0,.4,.12],distance:2.5,decay:1.6}),(0,t.jsx)("pointLight",{ref:h,distance:2,decay:1.6}),(0,t.jsx)("pointLight",{position:[.86,.42,.36],color:"#ffb14a",intensity:.75,distance:1.6,decay:1.8}),(0,t.jsx)("mesh",{material:c,position:[0,.7,-.5],children:(0,t.jsx)("planeGeometry",{args:[14,8]})}),(0,t.jsx)("mesh",{material:d,position:[.05,0,-.03],"rotation-x":-Math.PI/2,children:(0,t.jsx)("planeGeometry",{args:[7,.9]})}),(0,t.jsxs)("mesh",{position:[.05,-.021,.4],children:[(0,t.jsx)("boxGeometry",{args:[7,.04,.04]}),(0,t.jsx)("meshStandardMaterial",{color:"#0c100d",roughness:.5})]}),(0,t.jsx)(D,{children:(0,t.jsx)("mesh",{material:a,children:(0,t.jsx)("planeGeometry",{args:[b.s.width,b.s.height]})})}),(0,t.jsx)(E,{}),(0,t.jsx)(F,{}),(0,t.jsx)(G,{}),(0,t.jsx)(H,{}),f]})}],85214)},12407,a=>{var b=a.i(5151);let c=`
varying vec2 vPosition2;
varying vec3 vView, vNormal2;
void main() {
  vPosition2 = position.xy;
  vec4 view = modelViewMatrix * vec4(position, 1.0);
  vView = -view.xyz;
  vNormal2 = normalMatrix * normal;
  gl_Position = projectionMatrix * view;
}`,d=`
uniform float uPower;
uniform vec3 uBrand;
varying vec2 vPosition2;
varying vec3 vView, vNormal2;
void main() {
  float facing = clamp(dot(normalize(vView), normalize(vNormal2)), 0.0, 1.0);
  /* Acrylic looks a little darker from the side. */
  vec3 lit = uBrand * mix(0.45, 1.0, smoothstep(0.2, 0.85, facing)) * uPower + uBrand * 0.03;
  gl_FragColor = vec4(lit, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,e=`
${b.H}
uniform float uPower;
varying vec2 vUv;
void main() {
  float d = length((vUv - 0.5) * 2.0);
  float fade = pow(max(0.0, 1.0 - d), 2.4);
  gl_FragColor = vec4(ledLight(0.0) * 0.16 * uPower, fade);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,f=`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;a.s(["_",0,e,"f",0,f,"l",0,d,"z",0,c])},34677,a=>{var b=a.i(5151);let c=`
varying vec2 vUv;
varying vec3 vWorld;
void main() {
  vUv = uv;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}`,d=`
vec2 coverFit(vec2 uv, float screenShape, float pictureShape) {
  vec2 scale = screenShape > pictureShape ? vec2(1.0, pictureShape / screenShape) : vec2(screenShape / pictureShape, 1.0);
  return 0.5 + (uv - 0.5) * scale;
}`,e=`
${b.H}
${d}
uniform sampler2D uPicture;
uniform vec2 uResolution;
uniform float uPixelRatio, uOn, uFit, uShape;
varying vec2 vUv;

void main() {
  vec2 onView = gl_FragCoord.xy / (uResolution * uPixelRatio);
  vec2 onMonitor = coverFit(vUv, uShape, uResolution.x / uResolution.y);
  vec3 picture = texture2D(uPicture, mix(onMonitor, onView, uFit)).rgb;

  /* Real pixels appear while coming closer and melt together before the picture takes over. */
  vec2 cell = vUv * vec2(150.0 * uShape, 150.0);
  float cellSize = 1.0 / max(fwidth(cell.y), 0.0001);
  float pixels = smoothstep(3.5, 9.0, cellSize) * (1.0 - smoothstep(0.0, 0.75, uFit));
  float third = fract(cell.x) * 3.0;
  vec3 stripe = vec3(step(third, 0.8), step(1.0, third) * step(third, 1.8), step(2.0, third) * step(third, 2.8));
  float gap = step(0.1, fract(cell.y));
  picture *= mix(vec3(1.0), (0.25 + stripe * 2.1) * gap, pixels);
  picture *= mix(1.25, 1.0, uFit);

  /* Standby: a dark panel with three chevrons walking to the right. */
  vec2 p = (vUv - 0.5) * vec2(uShape, 1.0);
  float march = p.x + abs(p.y) * 0.62;
  float bars = step(abs(fract(march / 0.09) - 0.5), 0.16) * step(abs(p.y), 0.1) * step(abs(march), 0.135);
  float walk = 0.35 + 0.65 * smoothstep(0.3, 0.0, abs(fract(uTime * 0.6) - (march / 0.27 + 0.5)));
  vec3 standby = vec3(0.0035, 0.006, 0.004) + uAccent * bars * walk * 0.55;

  /* Switching on opens from a bright line in the middle. */
  float open = uOn * 0.52;
  float distance = abs(vUv.y - 0.5);
  float inside = step(distance, open) * step(0.001, uOn);
  float edge = exp(-abs(distance - open) * 60.0) * step(0.001, uOn) * (1.0 - smoothstep(0.8, 1.0, uOn));
  vec3 color = mix(standby, picture, inside) + uAccent * edge * 1.6;

  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,f=`
uniform sampler2D uPicture;
uniform vec2 uResolution;
uniform float uPixelRatio, uAlpha;
void main() {
  gl_FragColor = vec4(texture2D(uPicture, gl_FragCoord.xy / (uResolution * uPixelRatio)).rgb, uAlpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;a.s(["F",0,d,"b",0,e,"j",0,c,"w",0,f])},5151,a=>{var b=a.i(52e3);let c=`
uniform float uTime, uMode;
uniform vec2 uPointer;
uniform vec3 uAccent;
${b.A}
vec3 ledLight(float along) {
  if (uMode < 0.5) return uAccent;
  if (uMode < 1.5) return uAccent * (0.62 + 0.38 * sin(uTime * 1.5708));
  if (uMode < 2.5) return hueTurn(uAccent, along - uTime * 0.125);
  return hueTurn(uAccent, uPointer.x * 0.5);
}`,d=`
attribute float along;
varying float vAlong;
void main() {
  vAlong = along;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,e=`
${c}
uniform float uPower;
varying float vAlong;
void main() {
  /* Brighter than the screen, so it blooms. */
  gl_FragColor = vec4(ledLight(vAlong) * uPower * 2.1, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;a.s(["H",0,c,"j",0,d,"x",0,e])}]);})()