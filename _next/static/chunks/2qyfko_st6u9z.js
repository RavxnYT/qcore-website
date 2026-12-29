(()=>{"use strict";(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,71635,a=>{var b=a.i(86083),c=a.i(5480),d=a.i(71832),e=a.i(88177),f=a.i(70360),g=a.i(27579),h=a.i(46296),i=a.i(63498),j=a.i(12407),k=a.i(52e3),l=a.i(5151),m=a.i(90709);let n=`
vec3 ballBody(vec3 n) {
  float shade = clamp(n.y * 0.62 + n.z * 0.3 + 0.12, 0.0, 1.0);
  float edge = 1.0 - clamp(n.z, 0.0, 1.0);
  return vec3(0.011, 0.009, 0.007) + LAMP * (0.3 * shade * shade * shade + 0.42 * edge * edge * edge * (0.25 + 0.75 * shade));
}`,o=`
${k.K}
${l.H}
${n}
attribute vec4 random;
attribute vec3 ball, crosshair;
attribute float paint;
uniform float uGather, uToBall, uToCrosshair, uRoll, uSize, uHeight, uPushOn, uStrength;
uniform vec3 uBrand;
varying vec3 vColor;
varying float vFront;

/* Particles do not all leave at the same time. */
float own(float t, float delay) { return smoothstep(0.0, 1.0, clamp((t * 1.45 - delay * 0.45), 0.0, 1.0)); }
vec3 anyDirection(vec4 r) {
  float up = r.x * 2.0 - 1.0, a = r.y * 6.28318;
  return vec3(cos(a) * sqrt(1.0 - up * up), up, sin(a) * sqrt(1.0 - up * up));
}

void main() {
  float toBall = own(uToBall, random.x);
  float toCross = own(uToCrosshair, random.y);

  /* The ball turns around its upright axis. Its light stays above, so the shading does not turn with it. */
  float c = cos(uRoll), s = sin(uRoll);
  vec3 onBall = vec3(ball.x * c + ball.z * s, ball.y, -ball.x * s + ball.z * c);
  vec3 normal = onBall / ${m.e.toFixed(4)};

  vec3 shape = mix(mix(position, onBall, toBall), crosshair, toCross);
  float broken = sin(toBall * 3.14159) + sin(toCross * 3.14159);
  vec3 away = anyDirection(random);
  if (broken > 0.0001) {
    vec3 wind = vec3(noise(shape.xy * 3.0 + uTime * 0.1), noise(shape.yz * 3.0 + 7.0), noise(shape.zx * 3.0 - uTime * 0.08)) - 0.5;
    shape += (away * (0.16 + 0.42 * random.z * random.z) + wind * 0.5) * broken;
  }
  /* Before the Q: a wide cloud of dust. */
  float gather = own(uGather, random.w);
  shape = mix(away * vec3(1.5, 0.9, 0.9) * (0.45 + random.z), shape, gather);
  shape += (random.xyz - 0.5) * 0.007 * sin(uTime * (0.5 + random.y) + random.z * 6.28318);

  vec4 world = modelMatrix * vec4(shape, 1.0);
  vec4 seen = projectionMatrix * viewMatrix * world;
  vec2 gap = seen.xy / seen.w - uPointer;
  gap.x *= projectionMatrix[1][1] / projectionMatrix[0][0];
  float push = uPushOn * exp(-dot(gap, gap) * 30.0);
  world.xy += gap / max(length(gap), 0.02) * push * (0.12 + 0.12 * random.x);
  world.z += push * 0.3 * random.z;
  vec4 view = viewMatrix * world;
  gl_Position = projectionMatrix * view;
  gl_PointSize = max(uSize * (0.65 + 0.7 * random.y) * (1.0 + broken * 0.25 - 0.3 * toBall * (1.0 - toCross)) * uHeight / -view.z, 1.0);

  float isBall = toBall * (1.0 - toCross);
  float shade = clamp(normal.y * 0.62 + normal.z * 0.3 + 0.12, 0.0, 1.0);
  float shine = pow(clamp(dot(normal, normalize(vec3(-0.34, 0.74, 0.58))), 0.0, 1.0), 38.0);
  /* The far side of the ball is hidden. */
  float front = smoothstep(-0.02, 0.16, normal.z);
  vFront = mix(1.0, front, isBall) * mix(0.25, 1.0, gather);
  /* What cannot be seen is not drawn at all. */
  if (vFront < 0.01) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);

  /* A particle has one colour, so it is calculated here once and not for each of its pixels. */
  vec3 ivory = vec3(0.92, 0.84, 0.66);
  float white = step(0.5, paint) * step(paint, 1.5);
  float number = step(1.5, paint);
  /* Light in a dark room. The 8 is simply missing light. */
  vec3 body = ballBody(normal);
  vec3 onTheBall = mix(mix(body, ivory * (0.35 + 0.75 * shade), white), LAMP * 0.012, number) + vec3(1.0, 0.86, 0.6) * shine * 1.8;
  vColor = mix(mix(uBrand, onTheBall, isBall), ledLight(0.0) * 0.25, toCross) * uStrength;
}`,p=`
varying vec3 vColor;
varying float vFront;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float alpha = smoothstep(1.0, 0.35, d) * vFront;
  if (alpha < 0.01) discard;
  gl_FragColor = vec4(vColor, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,q=`
varying vec2 vPlace;
void main() {
  vPlace = position.xy;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,r=`
${l.H}
${n}
uniform float uBall, uRoll;
uniform vec3 uEye;
uniform mat3 uTurn;
varying vec2 vPlace;
const float R = ${m.e.toFixed(4)};
void main() {
  /* Where the look of the visitor meets the ball. */
  vec3 look = normalize(vec3(vPlace, 0.0) - uEye);
  float middle = -dot(uEye, look);
  float miss = R * R - dot(uEye, uEye) + middle * middle;
  float pixel = fwidth(miss);
  if (miss < 0.0) discard;
  vec3 n = (uEye + look * (middle - sqrt(miss))) / R;
  float c = cos(uRoll), s = sin(uRoll);
  vec3 lean = uTurn * n;
  vec3 on = vec3(lean.x * c - lean.z * s, lean.y, lean.x * s + lean.z * c) * R;

  /* The white field and the 8 on it, at the same place as in points.ts. */
  vec2 d = on.xy - vec2(${m.g.x.toFixed(4)}, ${m.g.y.toFixed(4)});
  float field = length(d) - ${m.g.radius.toFixed(4)};
  float eight = min(${m.N.map(({y:a,radius:b})=>`abs(length(d - vec2(0.0, ${a.toFixed(4)})) - ${b.toFixed(4)})`).join(", ")}) - ${m.v.toFixed(4)};
  float soft = max(length(fwidth(d)), 0.0005);
  float white = smoothstep(soft, -soft, field) * step(0.0, on.z);
  float number = smoothstep(soft, -soft, eight);
  vec3 printed = mix(vec3(0.62, 0.55, 0.42) * (0.45 + 0.6 * clamp(n.y * 0.62 + n.z * 0.3 + 0.12, 0.0, 1.0)), vec3(0.012, 0.01, 0.008), number);
  vec3 color = mix(ballBody(n), printed, white);
  gl_FragColor = vec4(color, smoothstep(0.72, 1.0, uBall) * smoothstep(0.0, max(pixel * 1.5, 0.0001), miss));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,s=`
${l.H}
uniform float uBall, uCross;
varying vec2 vUv;
void main() {
  vec2 p = (vUv - 0.5) * 2.0;
  float down = 0.5 - p.y * 0.5;
  float cone = smoothstep(0.1 + down * 0.62, 0.02 + down * 0.3, abs(p.x)) * smoothstep(0.0, 0.06, down) * pow(max(1.0 - down, 0.0), 1.5) * 1.35;
  float pool = exp(-dot((p - vec2(0.0, -0.6)) * vec2(2.6, 9.0), (p - vec2(0.0, -0.6)) * vec2(2.6, 9.0)));
  vec3 lamp = LAMP * (cone * 0.13 + pool * 0.1) * uBall;
  float r = length(p);
  float a = atan(p.y, p.x) / 6.28318;
  vec3 range = ledLight(a + 0.5) * exp(-r * r * 5.0) * 0.07 * uCross;
  vec3 light = (lamp + range);
  gl_FragColor = vec4(light, max(max(light.r, light.g), light.b) > 0.0005 ? 1.0 : 0.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;var t=a.i(56065),u=a.i(59530),v=a.i(8283),w=a.i(69645);let x=new e.nd,y=["uTime","uMode","uPointer","uAccent"];a.s(["default",0,function({progress:a,quality:k}){let l=(0,d.useRef)(null),m=i.x[k],n=(0,d.useMemo)(()=>{let a=(0,v.a)(m),b=new e.ld;return b.setAttribute("position",new e.f5(a.mark,3)),b.setAttribute("ball",new e.f5(a.ball,3)),b.setAttribute("crosshair",new e.f5(a.crosshair,3)),b.setAttribute("random",new e.f5(a.random,4)),b.setAttribute("paint",new e.f5(a.paint,1)),b},[m]);(0,u.I)(()=>n);let z=(0,u.I)(()=>new e.Zg({vertexShader:o,fragmentShader:p,uniforms:{...(0,t.O)(...y),uGather:{value:0},uToBall:{value:0},uToCrosshair:{value:0},uRoll:{value:0},uSize:{value:.01},uHeight:{value:1},uPushOn:{value:0},uStrength:{value:.86},uBrand:{value:new e.Es(f.Y)}},transparent:!0,depthWrite:!1,depthTest:!1})),A=(0,u.I)(()=>new e.Zg({vertexShader:j.f,fragmentShader:s,uniforms:{...(0,t.O)(...y),uBall:{value:0},uCross:{value:0}},blending:e.tq,transparent:!0,depthWrite:!1,depthTest:!1})),B=(0,u.I)(()=>new e.Zg({vertexShader:q,fragmentShader:r,uniforms:{...(0,t.O)(...y),uBall:{value:0},uRoll:{value:0},uEye:{value:new e.cE(0,0,1)},uTurn:{value:new e.hm}},transparent:!0,depthWrite:!1,depthTest:!1})),C=(0,d.useRef)(null);return(0,c.f)(({gl:b,camera:c})=>{let d=l.current,f=h.v.anchors["c3-shape"],i=h.v.chapters.find(({id:a})=>"c3"===a);if(!d||!f||!i)return;let{width:j,height:k}=h.v.viewport,n=e.rB.clamp((h.v.y+k-i.top)/k,0,1),o=e.rB.clamp((h.v.y-i.end)/k,0,1);if(d.visible=n>0&&o<1&&!t.n.has("c2"),!d.visible)return;let p=(0,w.Q)(n,a()),q=c.fov,r=2*Math.tan(e.rB.degToRad(q)/2)*c.position.z/k,s=(f.fixed?f.y-o*k:f.y-h.v.y)+function(a,{toBall:b,toCrosshair:c}){let[d,f,g]=[0,1,2].map(a=>h.v.anchors[`c3-text-${a}`]?.y??0),i=Math.min(d,f,g);return i<(a.base??a.y)+a.height?0:(e.rB.lerp(e.rB.lerp(d,f,b),g,c)-i)/2}(f,p),u=f.height*r,v=j>=1024?.065*j*(p.toBall-2*p.toCrosshair):0;d.position.set((f.x+f.width/2-j/2+v)*r,(k/2-(s+f.height/2))*r,0),d.scale.setScalar(u);let y=.34-.2*p.toBall+.22*p.toCrosshair;d.rotation.set(-t.F.uPointer.value.y*y*.7,t.F.uPointer.value.x*y,0),d.position.x+=t.F.uPointer.value.x*p.toCrosshair*u*.05,d.position.y+=t.F.uPointer.value.y*p.toCrosshair*u*.05;let{uniforms:D}=z;D.uGather.value=p.gather,D.uToBall.value=p.toBall,D.uToCrosshair.value=p.toCrosshair,D.uRoll.value=p.roll,D.uSize.value=1.3/Math.sqrt(m)*u,D.uHeight.value=k*b.getPixelRatio()/(2*Math.tan(e.rB.degToRad(q)/2)),D.uPushOn.value=h.v.pointerSeen&&!(0,g.E)().freeze?1:0,z.blending=p.toBall>.5&&p.toCrosshair<.5?e.F_:e.tq,A.uniforms.uBall.value=p.toBall*(1-p.toCrosshair),B.uniforms.uBall.value=A.uniforms.uBall.value,C.current&&(C.current.visible=B.uniforms.uBall.value>.72,C.current.quaternion.copy(d.quaternion).invert(),B.uniforms.uRoll.value=p.roll,B.uniforms.uEye.value.copy(c.position).sub(d.position).divideScalar(u),B.uniforms.uTurn.value.setFromMatrix4(x.makeRotationFromQuaternion(C.current.quaternion))),A.uniforms.uCross.value=p.toCrosshair}),(0,b.jsxs)("group",{ref:l,visible:!1,children:[(0,b.jsx)("mesh",{material:A,scale:2.1,renderOrder:10,children:(0,b.jsx)("planeGeometry",{})}),(0,b.jsx)("mesh",{ref:C,material:B,renderOrder:15,visible:!1,children:(0,b.jsx)("planeGeometry",{})}),(0,b.jsx)("points",{geometry:n,material:z,frustumCulled:!1,renderOrder:20})]})}],71635)},99501,a=>{let b={width:.82,height:.352,x:0,y:.318,z:-.12},c=Math.tan(17.5*Math.PI/180),d=a=>Math.min(1,Math.max(0,a)),e=(a,b,c)=>{let e=d((c-a)/(b-a));return e*e*(3-2*e)};a.s(["E",0,a=>e(.1,.32,a),"L",0,.85,"S",0,35,"W",0,a=>e(.5,.82,a),"j",0,e,"l",0,a=>d((a-.03)/.36),"s",0,b,"w",0,function(a,d){let f=e(.16,.85,a),g=Math.log(Math.max(1.7,b.width/(1.12*d*2*c))),h=Math.exp(g+(Math.log(.86*Math.min(b.height/(2*c),b.width/(2*c*d)))-g)*f),i=1-e(.02,.62,a),j=-.36*i,k=.17*i;return{position:[b.x+h*Math.sin(j)*Math.cos(k),b.y+h*Math.sin(k),b.z+h*Math.cos(j)*Math.cos(k)],target:[b.x,b.y,b.z],shift:1-e(.08,.6,a),distance:h}}])},59530,a=>{var b=a.i(5480),c=a.i(71832),d=a.i(88177);function e(a,b){a.envMap!==b.environment&&(a.envMap=b.environment,a.needsUpdate=!0)}a.s(["I",0,function(a){let[b]=(0,c.useState)(a);return(0,c.useEffect)(()=>()=>b.dispose(),[b]),b},"N",0,function(a){let b=new d.t;return a.map(({x:a,y:c=0,z:d,turn:e=0,tilt:f=0,scale:g=1})=>(b.position.set(a,c,d),b.rotation.set(f,e,0,"YXZ"),b.scale.setScalar(g),b.updateMatrix(),b.matrix.clone()))},"r",0,function(a,{roughness:f,metalness:g=0,env:h=1}){let[i]=(0,c.useState)(()=>new d.aV({color:a,roughness:f,metalness:g,envMapIntensity:.55*h}));return(0,c.useEffect)(()=>()=>i.dispose(),[i]),(0,b.f)(({scene:a})=>e(i,a)),i},"s",0,e,"y",0,function(a,b){let c=a.getAttribute("uv"),e=a.getAttribute("position"),f=new Float32Array(c.count);for(let a=0;a<c.count;a++)f[a]=b(c.getX(a),c.getY(a),e.getX(a),e.getY(a));return a.setAttribute("along",new d.f5(f,1)),a}])},69645,a=>{var b=a.i(99501);a.s(["F",0,.22,"G",0,[.47,.92],"Q",0,(a,c)=>({gather:(0,b.j)(.15,.9,a),toBall:(0,b.j)(.2,.33,c),toCrosshair:(0,b.j)(.6,.73,c),roll:-((1-(0,b.j)(.21,.37,c))*2.4)+.5*(0,b.j)(.37,.7,c)}),"m",0,[{from:.29,to:.64},{from:.7,to:2}]])},12407,a=>{var b=a.i(5151);let c=`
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
}`;a.s(["_",0,e,"f",0,f,"l",0,d,"z",0,c])},5151,a=>{var b=a.i(52e3);let c=`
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