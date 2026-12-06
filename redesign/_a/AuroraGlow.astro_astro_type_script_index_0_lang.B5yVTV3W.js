var e=5,t=3,n={stops:[`#36d3df`,`#3a6df0`,`#ff5d6c`],amplitude:1.1,blend:.55,speed:.55,height:.55,scale:1,glow:.7,brightness:1,layers:2,opacity:1},r=`#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`,i=`#version 300 es
precision highp float;
precision highp int;
uniform vec2 uResolution;
uniform float uTime;
uniform vec3 uStops[${e}];
uniform int uStopCount;
uniform float uAmplitude;
uniform float uBlend;
uniform float uHeight;
uniform float uScale;
uniform float uGlow;
uniform float uBrightness;
uniform int uLayers;
uniform vec3 uPointer;
uniform float uReveal;
uniform float uOpacity;
out vec4 outColor;

vec3 permute(vec3 x) {
  return mod(((x * 34.0) + 1.0) * x, 289.0);
}

float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float smootherstep(float edge0, float edge1, float x) {
  float t = clamp((x - edge0) / (edge1 - edge0), 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

vec3 oklabToLinear(vec3 c) {
  float l = c.x + 0.3963377774 * c.y + 0.2158037573 * c.z;
  float m = c.x - 0.1055613458 * c.y - 0.0638541728 * c.z;
  float s = c.x - 0.0894841775 * c.y - 1.2914855480 * c.z;
  l = l * l * l;
  m = m * m * m;
  s = s * s * s;
  return vec3(
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
  );
}

vec3 toSrgb(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

vec3 ramp(float t) {
  float x = clamp(t, 0.0, 1.0) * float(uStopCount - 1);
  int i = int(min(floor(x), float(uStopCount - 2)));
  float f = x - float(i);
  f = f * f * (3.0 - 2.0 * f);
  vec3 lch = mix(uStops[i], uStops[i + 1], f);
  lch.x = min(lch.x, 0.7);
  return toSrgb(oklabToLinear(vec3(lch.x, lch.y * cos(lch.z), lch.y * sin(lch.z))));
}

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  float y = 1.0 - frag.y / uResolution.y;
  float u = frag.x / uResolution.x;
  float X = (frag.x - uResolution.x * 0.5) / uResolution.y;
  float t = uTime;
  float reach = uPointer.z * exp(-pow((X - uPointer.x) / 0.38, 2.0));

  vec3 glow = vec3(0.0);
  float cover = 0.0;
  for (int k = 0; k < ${t}; k++) {
    if (k >= uLayers) break;
    float layer = float(k);
    float seed = layer * 13.7;
    float pace = t * (1.0 - layer * 0.18);
    float warp = snoise(vec2(X * 0.45 * uScale + pace * 0.02 + seed, pace * 0.05 + seed));
    float wave = snoise(vec2(X * 0.75 * uScale + warp * 0.35 - pace * 0.03 + seed, pace * 0.07 - seed)) * 0.72
      + snoise(vec2(X * 1.6 * uScale + warp * 0.5 + pace * 0.04 - seed, pace * 0.1 + seed * 0.5)) * 0.28;
    float hem = uHeight + layer * 0.07 + wave * 0.15 * uAmplitude;
    hem += reach * 0.08 * (layer < 0.5 ? 1.0 : 0.4);
    hem = mix(-0.25, hem, uReveal);

    float soft = (0.04 + uBlend * 0.16) * (1.0 + layer * 0.9);
    float rise = hem - y;
    float low = -soft - uGlow * 0.14;
    float high = 0.26 + soft * 0.6;
    float body = pow(smootherstep(low, high, rise), 1.5 + uGlow * 0.6);
    float lobes = 0.86 + 0.14 * snoise(vec2(X * 0.9 * uScale - pace * 0.025 + seed, y * 0.3 + pace * 0.04));
    float alpha = body * lobes * (layer < 0.5 ? 1.0 : 0.32 / layer);
    alpha = clamp(alpha * (1.0 + reach * 0.25 * smootherstep(0.9, 0.0, abs(y - hem))), 0.0, 1.0);

    vec3 tint = ramp(u + 0.05 * sin(pace * 0.08 + layer * 2.3) + layer * 0.1 + max(rise, 0.0) * 0.05);
    glow = 1.0 - (1.0 - glow) * (1.0 - tint * alpha);
    cover = 1.0 - (1.0 - cover) * (1.0 - alpha);
  }

  float fade = smootherstep(0.0, 0.7, uReveal) * uOpacity;
  float strength = clamp(uBrightness, 0.0, 2.0);
  glow *= fade * min(strength, 1.0);
  cover *= fade * min(strength, 1.0);
  glow = 1.0 - pow(1.0 - glow, vec3(max(strength, 1.0)));
  float dither = (hash(frag) - 0.5) / 255.0;

  vec3 tint = cover > 0.0001 ? glow / cover : vec3(0.0);
  cover *= smootherstep(0.0, 0.25, cover);
  float alpha = cover * 0.7;
  outColor = vec4(tint * alpha + dither, clamp(alpha + dither, 0.0, 1.0));
}`,a=(e,t,n)=>Math.min(n,Math.max(t,e));function o(e){let t=parseInt(e.slice(1),16);return[(t>>16&255)/255,(t>>8&255)/255,(t&255)/255]}function s(e){let[t,n,r]=e.map(e=>e<=.04045?e/12.92:((e+.055)/1.055)**2.4),i=Math.cbrt(.4122214708*t+.5363325363*n+.0514459929*r),a=Math.cbrt(.2119034982*t+.6806995451*n+.1073969566*r),o=Math.cbrt(.0883024619*t+.2817188376*n+.6299787005*r),s=[.2104542553*i+.793617785*a-.0040720468*o,1.9779984951*i-2.428592205*a+.4505937099*o,.0259040371*i+.7827717662*a-.808675766*o];return[s[0],Math.hypot(s[1],s[2]),Math.atan2(s[2],s[1])]}function c(e){let t=e.findIndex(e=>e[1]>.02),n=t===-1?0:e[t][2];return e.map(e=>{let t=e[1]>.02?e[2]:n;for(;t-n>Math.PI;)t-=Math.PI*2;for(;t-n<-Math.PI;)t+=Math.PI*2;return n=t,[e[0],e[1],t]})}function l(e,t,n){let r=e.createShader(t);return r?(e.shaderSource(r,n),e.compileShader(r),e.getShaderParameter(r,e.COMPILE_STATUS)?r:(e.deleteShader(r),null)):null}function u(e){let t=l(e,e.VERTEX_SHADER,r),n=l(e,e.FRAGMENT_SHADER,i),a=e.createProgram();if(!t||!n||!a)return null;if(e.attachShader(a,t),e.attachShader(a,n),e.bindAttribLocation(a,0,`aPosition`),e.linkProgram(a),e.deleteShader(t),e.deleteShader(n),!e.getProgramParameter(a,e.LINK_STATUS))return e.deleteProgram(a),null;let o={},s=e.getProgramParameter(a,e.ACTIVE_UNIFORMS);for(let t=0;t<s;t++){let n=e.getActiveUniform(a,t);n&&(o[n.name.replace(`[0]`,``)]=e.getUniformLocation(a,n.name))}return{program:a,uniforms:o}}var d=new Float32Array(15);c(n.stops.map(e=>s(o(e)))).forEach((e,t)=>d.set(e,t*3));function f(e){let t=e.querySelector(`canvas`),r=t?.getContext(`webgl2`,{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1});if(!t||!r)return;let i=u(r);if(!i)return;let o=i.uniforms,s=r.createVertexArray();r.bindVertexArray(s),r.bindBuffer(r.ARRAY_BUFFER,r.createBuffer()),r.bufferData(r.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),r.STATIC_DRAW),r.enableVertexAttribArray(0),r.vertexAttribPointer(0,2,r.FLOAT,!1,0,0);let c=window.matchMedia(`(prefers-reduced-motion: reduce)`).matches,l=n,f={width:1,height:1},p={x:0,y:0,inside:!1},m={clock:0,px:0,py:.5,reach:0,reveal:+!!c},h=0,g=0,_=!0,v=!1,y=()=>{r.viewport(0,0,t.width,t.height),r.useProgram(i.program),r.bindVertexArray(s),r.uniform2f(o.uResolution,t.width,t.height),r.uniform1f(o.uTime,m.clock),r.uniform3fv(o.uStops,d),r.uniform1i(o.uStopCount,l.stops.length),r.uniform1f(o.uAmplitude,l.amplitude),r.uniform1f(o.uBlend,l.blend),r.uniform1f(o.uHeight,l.height),r.uniform1f(o.uScale,l.scale),r.uniform1f(o.uGlow,l.glow),r.uniform1f(o.uBrightness,l.brightness),r.uniform1i(o.uLayers,l.layers),r.uniform3f(o.uPointer,m.px,m.py,m.reach),r.uniform1f(o.uReveal,1-(1-m.reveal)**3),r.uniform1f(o.uOpacity,l.opacity),r.drawArrays(r.TRIANGLES,0,3),v||(v=!0,e.classList.add(`is-live`))},b=e=>{if(h=0,!_||document.hidden)return;let t=g?a((e-g)/1e3,5e-4,.05):1/60;g=e,m.clock+=t*l.speed;let n=p.inside,r=1-Math.exp(-t/.6);n&&(m.px+=((p.x-f.width/2)/f.height-m.px)*r,m.py+=(p.y/f.height-m.py)*r),m.reach+=(+!!n-m.reach)*(1-Math.exp(-t/(n?.9:1.4))),m.reveal<1&&(m.reveal=Math.min(1,m.reveal+t/2.4)),y(),h=requestAnimationFrame(b)},x=()=>{c||!h&&_&&!document.hidden&&(h=requestAnimationFrame(b))},S=()=>{let n=Math.max(1,e.clientWidth),r=Math.max(1,e.clientHeight),i=Math.min(window.devicePixelRatio||1,2);f.width=n,f.height=r,t.width=Math.max(1,Math.round(n*i)),t.height=Math.max(1,Math.round(r*i)),y(),x()};if(new ResizeObserver(S).observe(e),new IntersectionObserver(e=>{_=e.some(e=>e.isIntersecting),_&&(g=0,x())}).observe(e),document.addEventListener(`visibilitychange`,()=>{g=0,x()}),!c){let t=t=>{let n=e.getBoundingClientRect();p.x=t.clientX-n.left,p.y=t.clientY-n.top;let r=p.inside;p.inside=p.x>=0&&p.y>=0&&p.x<=n.width&&p.y<=n.height,p.inside&&!r&&(m.px=(p.x-n.width/2)/Math.max(1,n.height),m.py=p.y/Math.max(1,n.height)),x()};window.addEventListener(`pointermove`,t,{passive:!0}),window.addEventListener(`pointerdown`,t,{passive:!0}),window.addEventListener(`pointerup`,e=>{e.pointerType!==`mouse`&&(p.inside=!1)},{passive:!0}),document.documentElement.addEventListener(`pointerleave`,()=>{p.inside=!1})}S()}document.querySelectorAll(`[data-aurora]`).forEach(f);