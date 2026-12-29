(()=>{"use strict";(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,56962,a=>{a.s(["F",0,["road","water","hills","street"],"O",0,["sand","river","magic","storm","field"]])},49226,a=>{var b=a.i(86083),c=a.i(5480),d=a.i(98197),e=a.i(71832),f=a.i(88177),g=a.i(27579),h=a.i(27747),i=a.i(46296),j=a.i(45666),k=a.i(56065),l=a.i(70360),m=a.i(56962),n=a.i(52e3);let o=`
uniform sampler2D uMark;
uniform vec3 uBrand;
/* Height and size of the sign on upright cards, where it has to fit above the name. */
uniform vec2 uPointer, uSign;
uniform float uTime;
uniform int uOctaves;
${n.K}
${n.A}

/* x = the logo itself, y = its soft light. */
vec2 markAt(vec2 p, vec3 sign) { return texture2D(uMark, (p - sign.xy) / sign.z * 0.5 + 0.5).rg; }

vec3 sky(vec2 p, float horizon) {
  float h = clamp((p.y - horizon) / (0.5 - horizon), 0.0, 1.0);
  vec3 night = mix(vec3(0.012, 0.034, 0.021), vec3(0.0022, 0.0052, 0.0036), pow(h, 0.55));
  night += LAMP * 0.05 * exp(-h * 9.0);
  vec2 grid = p * 85.0;
  float star = step(0.985, hash(floor(grid))) * smoothstep(0.22, 0.0, length(fract(grid) - 0.5)) * (0.4 + hash(floor(grid) + 5.0));
  return night + star * h * 0.3;
}
/* The lit logo with the light around it. */
vec3 withSign(vec3 color, vec2 p, vec3 sign) {
  vec2 mark = markAt(p, sign);
  color += uBrand * mark.y * mark.y * 0.5;
  return mix(color, uBrand, smoothstep(0.35, 0.65, mark.x));
}
/* Small lit windows. density 0 to 1. */
vec3 windows(vec2 p, vec2 cell, float density) {
  vec2 id = floor(p / cell), f = abs(fract(p / cell) - 0.5);
  float lit = step(1.0 - density, hash(id + 3.7));
  float shape = step(f.x, 0.27) * step(f.y, 0.3);
  return mix(LAMP, vec3(0.75, 1.0, 0.72), step(0.9, hash(id + 11.0))) * lit * shape * 0.75 * (0.35 + hash(id));
}

/* Lights of far houses: small, round and in groups like villages. */
vec3 village(vec2 p, float cell, float density) {
  vec2 id = floor(p / cell);
  vec2 f = fract(p / cell) - 0.5 + (vec2(hash(id + 1.3), hash(id + 8.1)) - 0.5) * 0.74;
  float group = smoothstep(0.42, 0.8, noise(id * 0.11 + 3.0));
  float lit = step(1.0 - density * group, hash(id + 3.7));
  return mix(LAMP, vec3(0.8, 1.0, 0.72), step(0.86, hash(id + 11.0))) * lit * smoothstep(0.2, 0.05, length(f)) * (0.3 + 1.1 * hash(id + 2.0));
}

/* Every picture is its own small program (ART), so that none of them takes long to prepare. */
#if ART == 0
vec3 roadArt(vec2 p, vec3 sign, float left) {
  const float horizon = 0.09;
  /* A pole beside the road carries the sign. */
  float pole = step(abs(p.x - sign.x), 0.007) * step(p.y, sign.y - sign.z * 0.45) * step(-0.09, p.y);
  vec3 poleColor = vec3(0.012, 0.03, 0.016);
  float ridge = horizon + 0.05 + 0.09 * fbm(vec2(p.x * 2.2 + 3.0, 1.0), uOctaves) * smoothstep(0.55, -0.5, p.x);
  /* One way out at the end: with an early return the compiler of Windows warns about an empty result (BUG-032). */
  vec3 color;
  if (p.y > horizon) {
    color = sky(p, horizon);
    if (p.y < ridge) color = vec3(0.0045, 0.0105, 0.0075) + village(p, 0.0085, 0.3);
  } else {
    float depth = horizon - p.y;
    float far = 1.0 / (depth + 0.004);
    float side = (p.x - left) * far + 0.12;
    float along = log(far + 1.0);
    float edge = smoothstep(1.62, 1.55, abs(side));
    color = mix(vec3(0.0035, 0.0075, 0.005), vec3(0.0055, 0.008, 0.0068), edge);
    float dash = step(fract(along * 7.0 + uTime * 0.7), 0.5) * smoothstep(0.03, 0.018, abs(abs(side) - 0.8));
    color += dash * edge * vec3(0.07);
    /* Light of passing cars, drawn out like in a long exposure: white coming, red leaving. */
    for (int i = 0; i < 4; i++) {
      float n = float(i);
      float lane = 0.28 + 0.36 * n;
      float a = smoothstep(0.35, 0.95, noise(vec2(along * 1.6 - uTime * (0.55 + n * 0.12), n * 9.1)));
      float b = smoothstep(0.35, 0.95, noise(vec2(along * 1.6 + uTime * (0.7 + n * 0.1), n * 5.3 + 40.0)));
      float right = abs(side - lane), leftLane = abs(side + lane);
      color += vec3(1.0, 0.05, 0.02) * (smoothstep(0.045, 0.0, right) * 1.7 + 0.26 * exp(-right * 9.0)) * a;
      color += vec3(1.0, 0.78, 0.45) * (smoothstep(0.045, 0.0, leftLane) * 1.8 + 0.28 * exp(-leftLane * 9.0)) * b;
    }
    /* The wet road mirrors the sign. */
    float wet = markAt(vec2(p.x + (noise(vec2(p.x * 40.0, along * 30.0)) - 0.5) * 0.05, horizon + depth * 0.62), sign).y;
    color += uBrand * wet * 0.2;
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
    if (p.y < coast) color = vec3(0.004, 0.009, 0.0075) + village(p, 0.0075, 0.6);
    color = withSign(color, p, sign);
  } else {
    float depth = horizon - p.y;
    float far = 1.0 / (depth + 0.03);
    float wave = noise(vec2(p.x * far * 1.1 + uTime * 0.12, far * 5.0 + uTime * 0.55));
    wave += 0.5 * noise(vec2(p.x * far * 2.6 - uTime * 0.3, far * 11.0 + uTime * 0.9));
    float swing = wave - 0.75;
    vec2 mirror = vec2(p.x + swing * (0.012 + depth * 0.26), horizon + depth * 0.82 + swing * 0.05);
    color = sky(mirror, horizon) * vec3(0.75, 0.95, 1.05);
    vec2 mark = markAt(mirror, sign);
    color += uBrand * (mark.x * 0.62 + mark.y * mark.y * 0.6) * exp(-depth * 1.5);
    /* Lamps of the pier with long reflections. */
    float lamp = exp(-sq(abs(fract(p.x * 5.0 + swing * depth * 1.4) - 0.5) * 7.0)) * step(0.45, hash(vec2(floor(p.x * 5.0), 2.0)));
    color += LAMP * lamp * exp(-depth * 11.0) * 0.32;
    color += smoothstep(1.02, 1.3, wave) * (uBrand * 0.05 + 0.008) * smoothstep(0.0, 0.1, depth);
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
    vec3 hill = mix(vec3(0.0085, 0.022, 0.016), vec3(0.0022, 0.0048, 0.0034), close);
    /* Mist collects between the hills. */
    hill += vec3(0.012, 0.03, 0.02) * smoothstep(0.02, 0.2, below) * (1.0 - close);
    hill += village(q + vec2(0.0, n), 0.009 * (1.0 + close * 0.7), 0.36) * step(0.008, below) * smoothstep(0.3, 0.05, below);
    if (i >= 2) hill += uBrand * markAt(p, sign).y * 0.035;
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
  if (p.y < back.y) color = vec3(0.0065, 0.016, 0.0115) + windows(p, vec2(0.0135, 0.018), 0.3) * 0.6;
  vec3 front = houses(p.x + 9.0 + uPointer.x * 0.008, 0.29, -0.06, 0.14, 7.0);
  if (p.y < front.y && front.x > 0.5) color = vec3(0.003, 0.0068, 0.005) + windows(p + 0.31, vec2(0.021, 0.029), 0.42);

  /* The house of the lounge: the sign, light bars like chevrons on both sides, and amber windows below. */
  vec2 h = p - vec2(sign.x, sign.y);
  float wide = sign.z * 0.98;
  if (abs(h.x) < wide && p.y < sign.y + sign.z * 0.68) {
    color = vec3(0.0038, 0.0082, 0.006);
    float side = abs(h.x) - sign.z * 0.56;
    float bars = step(0.0, side) * step(side, sign.z * 0.3) * step(abs(h.y), sign.z * 0.3);
    float bar = smoothstep(0.32, 0.26, abs(fract((side - abs(h.y) * 0.62) / (sign.z * 0.12)) - 0.5));
    color = mix(color, uBrand * 0.95, bars * bar * 0.9);
    float window = step(abs(h.x), wide * 0.88) * step(street + 0.03, p.y) * step(p.y, sign.y - sign.z * 0.68) * step(abs(fract(h.x / (sign.z * 0.36)) - 0.5), 0.45);
    color = mix(color, LAMP * 0.8 * (0.6 + 0.5 * noise(p * vec2(26.0, 9.0))), window);
    color = withSign(color, p, sign);
  } else color += uBrand * sq(markAt(p, sign).y) * 0.3;

  if (p.y < street) {
    float depth = street - p.y;
    color = vec3(0.0045, 0.0078, 0.006);
    float shine = noise(vec2(p.x * 34.0, p.y * 160.0));
    float light = markAt(vec2(p.x + (shine - 0.5) * 0.06, street + depth * 0.95), sign).y;
    color += (uBrand * light * 0.35 + LAMP * exp(-abs(h.x) / wide * 1.5) * exp(-depth * 7.0) * 0.35 * (0.5 + shine));
  }
  /* Street lamps. */
  float gap = 0.42;
  vec2 q = vec2((fract(p.x / gap + 0.18) - 0.5) * gap, p.y - (street + 0.2));
  float post = step(abs(q.x), 0.0028) * step(q.y, 0.0) * step(street - 0.012, p.y);
  color = mix(color, vec3(0.012, 0.017, 0.012), post);
  color += LAMP * (smoothstep(0.011, 0.005, length(q)) * 1.5 + 0.09 * exp(-length(q) * 17.0));
  float cone = smoothstep(0.42, 0.0, abs(q.x) / max(0.02, -q.y + 0.03)) * step(q.y, 0.0) * step(street, p.y);
  return color + LAMP * cone * 0.05;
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
}`,p=`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`,q=`
uniform sampler2D uPast;
uniform vec2 uCell, uShape;
/* xy = place, z = strength. */
uniform vec3 uDrop;
uniform float uKeep;
varying vec2 vUv;
float at(vec2 offset) { return texture2D(uPast, vUv + offset * uCell).r; }
void main() {
  vec2 past = texture2D(uPast, vUv).rg;
  float around = at(vec2(1, 0)) + at(vec2(-1, 0)) + at(vec2(0, 1)) + at(vec2(0, -1));
  float height = (around * 0.5 - past.g) * 0.982;
  float d = length((vUv - uDrop.xy) * uShape) / 0.03;
  /* A dent with a rim: no water is added, or the surface would slowly fill up. */
  height += uDrop.z * (1.0 - d * d) * exp(-d * d);
  gl_FragColor = vec4(clamp(height, -1.0, 1.0) * uKeep, past.r * uKeep, 0.0, 1.0);
}`,r=`
uniform sampler2D uRipple;
uniform float uRippleOn;
uniform vec2 uRippleCell;
vec3 liquid(vec2 uv) {
  if (uRippleOn < 0.5) return vec3(0.0);
  float right = texture2D(uRipple, uv + vec2(uRippleCell.x, 0.0)).r, left = texture2D(uRipple, uv - vec2(uRippleCell.x, 0.0)).r;
  float up = texture2D(uRipple, uv + vec2(0.0, uRippleCell.y)).r, down = texture2D(uRipple, uv - vec2(0.0, uRippleCell.y)).r;
  vec2 slope = vec2(right - left, up - down);
  return vec3(clamp(slope * 0.06, -0.009, 0.009), clamp(dot(slope, vec2(-0.7, 0.7)), -0.12, 0.12));
}`,s=`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,t=`
uniform vec2 uSize;
uniform vec3 uAccent;
uniform float uCut, uDim, uMode, uPixelRatio;
/* Height in CSS pixels below which the next card covers this one. */
uniform float uCoveredBelow;
uniform sampler2D uPhoto;
/* Width divided by height, 0 without a photo. */
uniform float uPhotoShape;
varying vec2 vUv;
${o}
${r}

/* Distance to the outline in pixels, negative inside. The same shape as .cut in globals.css. */
float outline(vec2 q) {
  vec2 box = abs(q - uSize * 0.5) - uSize * 0.5;
  vec2 normal = normalize(vec2(0.6, 1.0));
  float topRight = dot(q - vec2(uSize.x - uCut, 0.0), vec2(normal.x, -normal.y));
  float bottomLeft = dot(q - vec2(uCut, uSize.y), vec2(-normal.x, normal.y));
  return max(max(box.x, box.y), max(topRight, bottomLeft));
}

void main() {
  if (gl_FragCoord.y < uCoveredBelow * uPixelRatio) discard;
  float edge = outline(vec2(vUv.x, 1.0 - vUv.y) * uSize);
  float soft = max(fwidth(edge), 0.75);
  float alpha = 1.0 - smoothstep(-soft, 0.0, edge);
  if (alpha <= 0.0) discard;

  vec3 water = liquid(vUv);
  vec2 uv = vUv + water.xy;
  float aspect = uSize.x / uSize.y;
  vec3 color;
  if (uPhotoShape > 0.0) {
    vec2 fit = vec2(min(1.0, aspect / uPhotoShape), min(1.0, uPhotoShape / aspect));
    color = texture2D(uPhoto, (uv - 0.5) * fit + 0.5).rgb;
  } else color = branchArt((uv - 0.5) * vec2(aspect, 1.0), aspect);

  /* Only the bright side of a wave shows. */
  color += max(water.z, 0.0) * (uBrand * 0.1 + 0.06);
  /* The edge of a card is a thin strip of the lounge lighting. */
  vec3 led = uMode > 1.5 ? hueTurn(uAccent, uMode < 2.5 ? vUv.x - uTime * 0.125 : uPointer.x * 0.5) : uAccent;
  color = mix(color, led * 0.42, smoothstep(-1.6 - soft, -1.6, edge) * 0.8);
  gl_FragColor = vec4(max(color, 0.0) * uDim, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;var u=a.i(10416),v=a.i(86740);let w=1/60;class x{cell=new f.wq(1/128,1/128);create=()=>new f.qL(128,128,{type:f.HN,depthBuffer:!1,minFilter:f.VV,magFilter:f.VV});targets=[this.create(),this.create()];material=new f.Zg({vertexShader:p,fragmentShader:q,uniforms:{uPast:{value:this.targets[0].texture},uCell:{value:this.cell},uShape:{value:new f.wq(1,1)},uDrop:{value:new f.cE},uKeep:{value:1}},depthTest:!1,depthWrite:!1});geometry=new f.CQ(2,2);scene=new f.P6;camera=new f.VT;waiting=0;left=0;used=!1;constructor(a){let b=new f.kE(this.geometry,this.material);b.frustumCulled=!1,this.scene.add(b),(0,v.w)(a,this.scene,this.camera,this.targets[1])}get texture(){return this.targets[0].texture}get active(){return this.left>0}resize(a){let b=Math.round(128*Math.min(1,a)),c=Math.round(128/Math.max(1,a));(this.targets[0].width!==b||this.targets[0].height!==c)&&(this.targets.forEach(a=>a.setSize(b,c)),this.cell.set(1/b,1/c),this.material.uniforms.uShape.value.set(b/128,c/128),this.left=0)}drop(a,b,c){this.material.uniforms.uDrop.value.set(a,b,c),this.left=4}clear(a){this.left=0,this.material.uniforms.uKeep.value=0,this.step(a),this.step(a),this.material.uniforms.uKeep.value=1}update(a,b){if(this.active)for(this.left-=b,this.waiting=Math.min(this.waiting+b,3*w);this.waiting>=w;this.waiting-=w)this.step(a)}step(a){this.used||(0,v.C)(this.scene),this.used=!0;let b=a.getRenderTarget();this.material.uniforms.uPast.value=this.targets[0].texture,a.setRenderTarget(this.targets[1]),a.render(this.scene,this.camera),a.setRenderTarget(b),this.targets.reverse(),this.material.uniforms.uDrop.value.z=0}dispose(){(0,v.C)(this.scene),this.targets.forEach(a=>a.dispose()),this.material.dispose(),this.geometry.dispose()}}var y=a.i(4031);let z={entered:1,covered:0},A=new f.wq;a.s(["default",0,function({progress:a}){let n=(0,d.f)(a=>a.gl),[o]=(0,e.useState)(h.r),p=(0,e.useRef)([]),q=(0,e.useRef)(null),r=(0,e.useRef)(0),v=(0,e.useRef)({x:0,y:0,card:-1}),w=function(){let[a]=(0,e.useState)(()=>new Map);return(0,e.useEffect)(()=>()=>{a.forEach(a=>a.dispose()),a.clear()},[a]),b=>{let c=a.get(b);c||((c=new f.H5().load(b)).colorSpace=f.nj,a.set(b,c));let d=c.image;return d?.width?{texture:c,shape:d.width/d.height}:null}}(),B=(0,u.f)(),C=(0,e.useMemo)(()=>o.map(({art:a})=>new f.Zg({vertexShader:s,fragmentShader:t,defines:{ART:m.F.indexOf(a)},uniforms:{...(0,k.O)("uTime","uMode","uPointer","uAccent","uOctaves","uPixelRatio"),uMark:{value:B},uBrand:{value:new f.Es(l.Y)},uSize:{value:new f.wq(1,1)},uCut:{value:0},uDim:{value:1},uSign:{value:new f.wq(.2,.19)},uCoveredBelow:{value:0},uPhoto:{value:null},uPhotoShape:{value:0},uRipple:{value:null},uRippleOn:{value:0},uRippleCell:{value:new f.wq(1,1)}},transparent:!0,depthTest:!1,depthWrite:!1})),[o,B]);return(0,e.useEffect)(()=>()=>B.dispose(),[B]),(0,e.useEffect)(()=>()=>C.forEach(a=>a.dispose()),[C]),(0,e.useEffect)(()=>()=>{q.current?.dispose(),q.current=null,r.current=0,delete document.documentElement.dataset.cards},[]),(0,c.f)(({camera:b,size:c},d)=>{p.current.forEach(a=>a&&(a.visible=!1));let e=i.v.chapters.find(({id:a})=>"c4"===a);if(!e||!j.r.has("c4"))return;let{y:l}=i.v,m=e.pinned?Math.max(0,e.start-l)+Math.min(0,e.end-l):-l,s=e.pinned?(0,y.n)(a(),o.length):null,{fov:t}=b,u=2*Math.tan(f.rB.degToRad(t)/2)*b.position.z/c.height,B=0,D=null;o.forEach((a,b)=>{let f=i.v.anchors[`c4-card-${b}`],j=p.current[b],l=s?.[b]??z;if(!f||!j||!(0,y.y)(l))return;let o=(0,y.e)(l,c.height),r=f.y+m+o.y;if(r>c.height||r+f.height<0)return;B+=1,j.visible=!0,j.position.set((f.x+f.width/2-c.width/2)*u,(c.height/2-r-f.height/2)*u,0),j.rotation.x=-o.tilt,j.scale.set(f.width*u*o.scale,f.height*u*o.scale,1);let t=C[b];t.uniforms.uSize.value.set(f.width,f.height),t.uniforms.uCut.value=(0,h.h)(f.width),t.uniforms.uDim.value=o.dim;let E=h.V.at[b],F=i.v.drop/2/f.height;E&&t.uniforms.uSign.value.set(.5-E.middle-F,Math.min(.19,.9*E.height));let G=a.photo?w(a.photo):null;t.uniforms.uPhoto.value=G?.texture??null,t.uniforms.uPhotoShape.value=G?.shape??0,t.uniforms.uRippleOn.value=0,t.uniforms.uCoveredBelow.value=0;let H=.6*(0,h.h)(f.width)+2;e.pinned&&D&&(D.uniforms.uCoveredBelow.value=c.height-r-H),e.pinned&&!o.tilt&&k.F.uHole.value.set(f.x+2,c.height-r-f.height+H,f.x+f.width-2,c.height-r-H),D=t,o.y<1&&l.covered<.02&&((a,b,c,d,e)=>{let f=q.current??=new x(n),{pointer:j,pointerSeen:k}=i.v,l=h.I.at,m=l?.x??(j.x+1)/2*e.x,o=l?.y??(1-j.y)/2*e.y,[p,r]=[(m-c.x)/c.width,1-(o-c.y)/c.height];if(p>0&&p<1&&r>0&&r<1&&(l||k)&&!(0,g.E)().freeze){let b=v.current;b.card!==a&&f.clear(n),f.resize(c.width/c.height);let d=Math.hypot(m-b.x,o-b.y);l?f.drop(p,r,.55):d>1&&b.card===a&&f.drop(p,r,Math.min(.12,.004*d)),v.current={x:m,y:o,card:a}}h.I.at=null,f.active&&v.current.card===a&&(f.update(n,d),b.uniforms.uRippleOn.value=1,b.uniforms.uRipple.value=f.texture,b.uniforms.uRippleCell.value.copy(f.cell))})(b,t,{...f,y:r},d,A.set(c.width,c.height))}),B&&2==++r.current&&(document.documentElement.dataset.cards="live")}),C.map((a,c)=>(0,b.jsx)("mesh",{ref:a=>void(p.current[c]=a),material:a,visible:!1,frustumCulled:!1,renderOrder:30+c,children:(0,b.jsx)("planeGeometry",{})},a.uuid))}],49226)},10416,a=>{let b;var c=a.i(88177),d=a.i(70360);a.s(["f",0,()=>b??=function(){let a=document.createElement("canvas");a.width=a.height=1024;let b=a.getContext("2d"),[e,f,g,h]=d.b.viewBox.split(" ").map(Number),i=new Path2D(d.b.path),j=512/h;b.fillStyle="#000",b.fillRect(0,0,1024,1024),b.globalCompositeOperation="lighter";let k=(a=0)=>b.setTransform(j,0,0,j,512-(e+g/2)*j-a,512-(f+h/2)*j);for(let[a,c]of[[40,90],[130,120],[260,130]])k(2048),b.shadowColor=`rgb(0 ${c} 0)`,b.shadowBlur=a,b.shadowOffsetX=2048,b.fillStyle="#fff",b.fill(i);b.shadowColor="transparent",k(),b.fillStyle="#f00",b.fill(i);let l=new c.Nk(a);return l.minFilter=c.Q4,l.magFilter=c.VV,l.anisotropy=4,l}()])},4031,a=>{let b=a=>Math.min(1,Math.max(0,a)),c=a=>.5*a+Math.max(0,a-1);a.s(["e",0,function({entered:a,covered:b},c){return{y:(1-a)**1.15*c-b*c*.03,scale:1-.1*b,tilt:.2*b,dim:1-.7*b}},"m",0,a=>Math.max(0,a.findLastIndex(a=>a.entered>.5)),"n",0,function(a,d){let e=b(a)*c(d),f=Array.from({length:d},(a,c)=>0===c?1:b(e-(.5*c+(c-1))));return f.map((a,b)=>({entered:a,covered:f[b+1]??0}))},"o",0,(a,b)=>(1.5*a+.25)/c(b),"y",0,({entered:a,covered:b})=>a>0&&b<1])},27747,a=>{a.s(["I",0,{at:null},"V",0,{at:[]},"h",0,a=>Math.min(36,Math.max(20,.024*a)),"r",0,()=>[...document.querySelectorAll("[data-card]")].map(({dataset:a})=>({art:a.art,photo:a.photo||null}))])}]);})()