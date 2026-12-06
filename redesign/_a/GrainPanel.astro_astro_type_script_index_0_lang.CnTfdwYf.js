var e=8,t=24,n=1.3,r={colors:[`#050f24`,`#0a2a66`,`#10479b`,`#1a64b0`],angle:130,speed:.35,flow:.6,scale:1,softness:1,silk:.5,grainAmount:.07,grainSize:1.2,stir:.6},i=`#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`,a=`#version 300 es
precision highp float;
precision highp int;
uniform float uAspect;
uniform float uTime;
uniform vec3 uRamp[${e}];
uniform int uCount;
uniform vec2 uDir;
uniform float uExtent;
uniform float uSoftness;
uniform float uFlow;
uniform float uScale;
uniform float uSilk;
uniform vec4 uStir[${t}];
uniform float uStirWeight[${t}];
uniform float uSettle;
uniform float uReveal;
in vec2 vUv;
out vec4 outColor;

vec2 hash2(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.103, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.xx + q.yz) * q.zy) * 2.0 - 1.0;
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = dot(hash2(i), f);
  float b = dot(hash2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));
  float c = dot(hash2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0));
  float d = dot(hash2(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));
  return 0.5 + 0.5 * mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

vec2 drift(vec2 p, float t) {
  vec2 w1 = vec2(
    noise(p * 0.85 + vec2(t * 0.11, t * 0.07)),
    noise(p * 0.85 + vec2(4.1, 1.7) - vec2(t * 0.08, t * 0.12))
  );
  vec2 w2 = vec2(
    noise(p * 1.55 + w1 * 1.8 + vec2(1.3, 7.1) + t * 0.05),
    noise(p * 1.55 + w1 * 1.8 + vec2(6.4, 2.2) - t * 0.06)
  );
  return (w1 - 0.5) * 1.1 + (w2 - 0.5) * 0.55;
}

vec2 warp(vec2 p) {
  vec2 q = p / uScale;
  q += vec2(-uDir.y, uDir.x) * uTime * 0.45;
  return p + drift(q, uTime) * uFlow * uScale * uSettle;
}

float coord(vec2 p) {
  vec2 w = warp(p);
  return dot(w, uDir) / uExtent + 0.5;
}

vec3 labToRgb(vec3 lab) {
  float l = lab.x + 0.3963377774 * lab.y + 0.2158037573 * lab.z;
  float m = lab.x - 0.1055613458 * lab.y - 0.0638541728 * lab.z;
  float s = lab.x - 0.0894841775 * lab.y - 1.2914855480 * lab.z;
  l = l * l * l;
  m = m * m * m;
  s = s * s * s;
  return vec3(
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
  );
}

vec3 encode(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

void main() {
  vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
  for (int i = 0; i < ${t}; i++) {
    float w = uStirWeight[i];
    if (w <= 0.0) continue;
    vec2 d = p - uStir[i].xy;
    p -= uStir[i].zw * w * exp(-dot(d, d) / 0.045);
  }
  float raw = coord(p);
  float s = clamp(raw, 0.0, 1.0);
  float scaled = s * float(uCount - 1);
  int index = int(min(floor(scaled), float(uCount - 2)));
  float f = scaled - float(index);
  float edge = max(uSoftness * 0.5, fwidth(scaled) * 0.75);
  float shaped = smoothstep(0.5 - edge, 0.5 + edge, f);
  vec3 from = uRamp[0];
  vec3 to = uRamp[1];
  for (int i = 0; i < 7; i++) {
    if (i == index) {
      from = uRamp[i];
      to = uRamp[i + 1];
    }
  }
  vec3 lab = mix(from, to, shaped);
  if (uSilk > 0.0) {
    vec2 grad = vec2(coord(p + vec2(0.004, 0.0)) - raw, coord(p + vec2(0.0, 0.004)) - raw) / 0.004;
    vec2 slope = grad * sin(3.14159265 * clamp(raw, 0.0, 1.0)) * uSilk * 4.0;
    vec3 normal = normalize(vec3(-slope, 1.0));
    vec3 light = normalize(vec3(-uDir.y, uDir.x, 1.2));
    float diffuse = dot(normal, light) - light.z;
    lab = uRamp[0] + (lab - uRamp[0]) * (1.0 + (diffuse * 0.35 + max(diffuse, 0.0) * diffuse * 0.6) * uSilk);
  }
  lab = mix(uRamp[0], lab, smoothstep(0.0, 1.0, uReveal * 1.5 - length(vUv - 0.5) * 0.6));
  outColor = vec4(encode(labToRgb(lab)), 1.0);
}`,o=`#version 300 es
precision highp float;
uniform sampler2D uField;
uniform float uGrain;
uniform float uGrainSize;
uniform float uFrame;
in vec2 vUv;
out vec4 outColor;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float clump(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

void main() {
  vec3 color = texture(uField, vUv).rgb;
  vec2 pixel = gl_FragCoord.xy + uFrame * vec2(17.0, 59.0);
  float fine = hash(pixel) + hash(pixel + 7.13) - 1.0;
  float coarse = (clump(pixel / max(uGrainSize, 1.0)) - 0.5) * 2.0;
  float grain = mix(fine, coarse, clamp(uGrainSize - 1.0, 0.0, 1.0) * 0.8);
  float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
  color += grain * uGrain * (0.45 + 2.2 * luma * (1.0 - luma));
  outColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}`,s=(e,t,n)=>Math.min(n,Math.max(t,e)),c=window.matchMedia(`(prefers-reduced-motion: reduce)`).matches;function l(e){let t=parseInt(e.slice(1),16),n=e=>{let t=e/255;return t<=.04045?t/12.92:((t+.055)/1.055)**2.4},r=n(t>>16&255),i=n(t>>8&255),a=n(t&255),o=Math.cbrt(.4122214708*r+.5363325363*i+.0514459929*a),s=Math.cbrt(.2119034982*r+.6806995451*i+.1073969566*a),c=Math.cbrt(.0883024619*r+.2817188376*i+.6299787005*a);return[.2104542553*o+.793617785*s-.0040720468*c,1.9779984951*o-2.428592205*s+.4505937099*c,.0259040371*o+.7827717662*s-.808675766*c]}function u(e,t){let n=(t,n)=>{let r=e.createShader(t);return r?(e.shaderSource(r,n),e.compileShader(r),e.getShaderParameter(r,e.COMPILE_STATUS)?r:(e.deleteShader(r),null)):null},r=n(e.VERTEX_SHADER,i),a=n(e.FRAGMENT_SHADER,t),o=e.createProgram();if(!r||!a||!o)return null;if(e.attachShader(o,r),e.attachShader(o,a),e.linkProgram(o),e.deleteShader(r),e.deleteShader(a),!e.getProgramParameter(o,e.LINK_STATUS))return e.deleteProgram(o),null;let s={},c=e.getProgramParameter(o,e.ACTIVE_UNIFORMS);for(let t=0;t<c;t++){let n=e.getActiveUniform(o,t);if(!n)continue;let r=n.name.replace(/\[0\]$/,``);s[r]=e.getUniformLocation(o,r)}return{program:o,u:s}}function d(e){let i=e.querySelector(`canvas`),d=i?.getContext(`webgl2`,{alpha:!1,antialias:!1,depth:!1,stencil:!1});if(!i||!d)return;let f=u(d,a),p=u(d,o);if(!f||!p)return;let m=r,h=d.createVertexArray(),g=d.createTexture();d.bindTexture(d.TEXTURE_2D,g),d.texParameteri(d.TEXTURE_2D,d.TEXTURE_MIN_FILTER,d.LINEAR),d.texParameteri(d.TEXTURE_2D,d.TEXTURE_MAG_FILTER,d.LINEAR),d.texParameteri(d.TEXTURE_2D,d.TEXTURE_WRAP_S,d.CLAMP_TO_EDGE),d.texParameteri(d.TEXTURE_2D,d.TEXTURE_WRAP_T,d.CLAMP_TO_EDGE);let _=d.createFramebuffer(),v={width:0,height:0},y=new Float32Array(24);m.colors.forEach((e,t)=>y.set(l(e),t*3));let b=new Float32Array(96),x=new Float32Array(t),S=[],C={x:.5,y:.5,sx:.5,sy:.5,inside:!1,fresh:!0},w={width:1,height:1,ratio:1},T=m.angle*Math.PI/180,E=0,D=+!!c,O=0,k=0,A=0,j=0,M=!1,N=!1,P=()=>{let t=w.width/w.height;d.bindVertexArray(h),d.disable(d.BLEND),d.bindFramebuffer(d.FRAMEBUFFER,_),d.viewport(0,0,v.width,v.height),d.useProgram(f.program);let n=f.u;d.uniform1f(n.uAspect,t),d.uniform1f(n.uTime,E),d.uniform3fv(n.uRamp,y),d.uniform1i(n.uCount,m.colors.length),d.uniform2f(n.uDir,Math.sin(T),Math.cos(T)),d.uniform1f(n.uExtent,t*Math.abs(Math.sin(T))+Math.abs(Math.cos(T))),d.uniform1f(n.uSoftness,m.softness),d.uniform1f(n.uFlow,m.flow),d.uniform1f(n.uScale,m.scale),d.uniform1f(n.uSilk,m.silk),d.uniform4fv(n.uStir,b),d.uniform1fv(n.uStirWeight,x),d.uniform1f(n.uSettle,D*D*(3-2*D)),d.uniform1f(n.uReveal,D),d.drawArrays(d.TRIANGLES,0,3),d.bindFramebuffer(d.FRAMEBUFFER,null),d.viewport(0,0,i.width,i.height),d.useProgram(p.program),d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,g),d.uniform1i(p.u.uField,0),d.uniform1f(p.u.uGrain,m.grainAmount),d.uniform1f(p.u.uGrainSize,m.grainSize*w.ratio),d.uniform1f(p.u.uFrame,O),d.drawArrays(d.TRIANGLES,0,3),N||(N=!0,e.classList.add(`is-live`))},F=(e,r)=>{let i=1-Math.exp(-e/.06),a=C.sx,o=C.sy;C.sx+=(C.x-C.sx)*i,C.sy+=(C.y-C.sy)*i;let s=(C.sx-a)/e*r,l=(C.sy-o)/e,u=S[0];if(S.forEach(t=>{t.done&&(t.age+=e)}),C.inside&&Math.hypot(s,l)>.02&&!c){(!u||u.done)&&(S.unshift({x:0,y:0,vx:0,vy:0,age:0,grow:0,done:!1}),S.length>t&&S.pop());let n=S[0];n.x=(C.sx-.5)*r,n.y=C.sy-.5,n.vx=s,n.vy=l,n.grow=Math.min(1,n.grow+e/.06),n.done=n.grow>=1}else u&&(u.done=!0);for(;S.length&&S[S.length-1].age>n;)S.pop();for(let e=0;e<t;e++){let t=S[e];if(!t){x[e]=0;continue}let r=1-t.age/n,i=Math.min(1,2.2/Math.max(Math.hypot(t.vx,t.vy),.001));b.set([t.x,t.y,t.vx*i,t.vy*i],e*4),x[e]=r*r*t.grow*m.stir*.05}},I=e=>{if(A=0,!M||document.hidden)return;let t=j?s((e-j)/1e3,.001,.05):1/60;j=e,E+=t*m.speed*.16,D<1&&(D=Math.min(1,D+t/1.6)),k+=t,k>1/24&&(k=0,O=(O+1)%97),F(t,w.width/w.height),P(),A=requestAnimationFrame(I)},L=()=>{c||!A&&M&&!document.hidden&&(A=requestAnimationFrame(I))},R=()=>{w.width=Math.max(1,e.clientWidth),w.height=Math.max(1,e.clientHeight),w.ratio=Math.min(window.devicePixelRatio||1,2),i.width=Math.max(1,Math.round(w.width*w.ratio)),i.height=Math.max(1,Math.round(w.height*w.ratio));let t=Math.max(1,Math.round(i.width/2)),n=Math.max(1,Math.round(i.height/2));(t!==v.width||n!==v.height)&&(v.width=t,v.height=n,d.bindTexture(d.TEXTURE_2D,g),d.texImage2D(d.TEXTURE_2D,0,d.RGBA8,t,n,0,d.RGBA,d.UNSIGNED_BYTE,null),d.bindFramebuffer(d.FRAMEBUFFER,_),d.framebufferTexture2D(d.FRAMEBUFFER,d.COLOR_ATTACHMENT0,d.TEXTURE_2D,g,0),d.bindFramebuffer(d.FRAMEBUFFER,null)),P()};new ResizeObserver(R).observe(e),new IntersectionObserver(e=>{M=e.some(e=>e.isIntersecting),M&&(j=0,L())}).observe(e),document.addEventListener(`visibilitychange`,()=>{j=0,L()}),c||window.addEventListener(`pointermove`,t=>{let n=e.getBoundingClientRect(),r=(t.clientX-n.left)/Math.max(1,n.width),i=1-(t.clientY-n.top)/Math.max(1,n.height);C.inside=r>=0&&r<=1&&i>=0&&i<=1,C.x=r,C.y=i,(C.fresh||!C.inside)&&(C.sx=r,C.sy=i,C.fresh=!1)},{passive:!0}),R()}function f(e){if(c)return;let t=0,n=!1,r=()=>{t=0;let n=window.innerHeight||1,r=s((n-e.getBoundingClientRect().top)/(n*.85),0,1);e.style.setProperty(`--grain-p`,r.toFixed(4))},i=()=>{n&&!t&&(t=requestAnimationFrame(r))};new IntersectionObserver(e=>{n=e.some(e=>e.isIntersecting),n&&i()},{rootMargin:`20% 0px`}).observe(e),window.addEventListener(`scroll`,i,{passive:!0}),window.addEventListener(`resize`,i,{passive:!0}),e.classList.add(`is-widening`),r()}document.querySelectorAll(`[data-grain]`).forEach(d),document.querySelectorAll(`[data-grain-panel]`).forEach(f);