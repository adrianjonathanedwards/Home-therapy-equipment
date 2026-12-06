/**
 * Grainy navy gradient for `[data-grain]` containers (src/components/GrainPanel.astro),
 * plus the panel's "container to no container" widening on scroll.
 *
 * The gradient is a dependency-free port of the React Bits "Grainient"
 * component (reactbits.dev, MIT): raw WebGL2, a slowly flowing gradient field
 * rendered at half resolution, then composited with film grain. Trimmed to the
 * options this site uses (linear, one band, pointer "stir", no click swirl).
 *
 * Progressive: the container's CSS gradient is the no-JS / no-WebGL2 picture;
 * once the first frame renders, `is-live` fades the canvas in over it.
 * Reduced motion: one still frame, no flow, no stir, no widening.
 * Off-screen or hidden tab: the loop stops.
 *
 * Widening: the panel's fill is clipped to an inset rounded box (same inset and
 * radius as the grey boxes) and opens to the full page width as the panel's
 * top travels from the bottom of the viewport to 15 % from its top. The script
 * only writes `--grain-p` (0 → 1); the clip-path lives in the component CSS.
 */

const MAX_COLORS = 8;
const MAX_STIRS = 24;
const STIR_LIFE = 1.3;
const STIR_STEP = 0.06;
const INTRO_SECONDS = 1.6;

/**
 * The demo 6 look the client picked (2026-12-05), with the lightest stop
 * darkened so white text keeps at least 4.5:1 everywhere on the panel.
 */
const SETTINGS = {
  colors: ['#050f24', '#0a2a66', '#10479b', '#1a64b0'],
  angle: 130,
  speed: 0.35,
  flow: 0.6,
  scale: 1,
  softness: 1,
  silk: 0.5,
  grainAmount: 0.07,
  grainSize: 1.2,
  stir: 0.6,
};

const VERTEX = `#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FIELD = `#version 300 es
precision highp float;
precision highp int;
uniform float uAspect;
uniform float uTime;
uniform vec3 uRamp[${MAX_COLORS}];
uniform int uCount;
uniform vec2 uDir;
uniform float uExtent;
uniform float uSoftness;
uniform float uFlow;
uniform float uScale;
uniform float uSilk;
uniform vec4 uStir[${MAX_STIRS}];
uniform float uStirWeight[${MAX_STIRS}];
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
  for (int i = 0; i < ${MAX_STIRS}; i++) {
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
  for (int i = 0; i < ${MAX_COLORS - 1}; i++) {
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
}`;

const COMPOSITE = `#version 300 es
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
}`;

type Program = { program: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };

const clamp = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v));
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** "#rrggbb" → OKLab (the shader mixes in OKLab, like the original). */
function hexToLab(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  const lin = (c: number): number => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  const r = lin((n >> 16) & 255);
  const g = lin((n >> 8) & 255);
  const b = lin(n & 255);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function link(gl: WebGL2RenderingContext, fragmentSource: string): Program | null {
  const compile = (type: number, src: string): WebGLShader | null => {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return sh;
    gl.deleteShader(sh);
    return null;
  };
  const vs = compile(gl.VERTEX_SHADER, VERTEX);
  const fs = compile(gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  if (!vs || !fs || !program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  const u: Program['u'] = {};
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number;
  for (let i = 0; i < count; i++) {
    const info = gl.getActiveUniform(program, i);
    if (!info) continue;
    const name = info.name.replace(/\[0\]$/, '');
    u[name] = gl.getUniformLocation(program, name);
  }
  return { program, u };
}

/* ---- The gradient --------------------------------------------------------- */

function mountGradient(container: HTMLElement): void {
  const canvas = container.querySelector('canvas');
  const gl = canvas?.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false });
  if (!canvas || !gl) return;
  const field = link(gl, FIELD);
  const composite = link(gl, COMPOSITE);
  if (!field || !composite) return;

  const s = SETTINGS;
  const vao = gl.createVertexArray();
  const target = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, target);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const buffer = gl.createFramebuffer();
  const fieldSize = { width: 0, height: 0 };

  const ramp = new Float32Array(MAX_COLORS * 3);
  s.colors.forEach((c, i) => ramp.set(hexToLab(c), i * 3));
  const stirs = new Float32Array(MAX_STIRS * 4);
  const stirWeights = new Float32Array(MAX_STIRS);
  type Sample = { x: number; y: number; vx: number; vy: number; age: number; grow: number; done: boolean };
  const trail: Sample[] = [];
  const pointer = { x: 0.5, y: 0.5, sx: 0.5, sy: 0.5, inside: false, fresh: true };
  const view = { width: 1, height: 1, ratio: 1 };
  const radians = (s.angle * Math.PI) / 180;
  let time = 0;
  let intro = reduce ? 1 : 0;
  let frameSeed = 0;
  let grainClock = 0;
  let raf = 0;
  let last = 0;
  let visible = false;
  let live = false;

  const draw = (): void => {
    const aspect = view.width / view.height;
    gl.bindVertexArray(vao);
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
    gl.viewport(0, 0, fieldSize.width, fieldSize.height);
    gl.useProgram(field.program);
    const fu = field.u;
    gl.uniform1f(fu.uAspect, aspect);
    gl.uniform1f(fu.uTime, time);
    gl.uniform3fv(fu.uRamp, ramp);
    gl.uniform1i(fu.uCount, s.colors.length);
    gl.uniform2f(fu.uDir, Math.sin(radians), Math.cos(radians));
    gl.uniform1f(fu.uExtent, aspect * Math.abs(Math.sin(radians)) + Math.abs(Math.cos(radians)));
    gl.uniform1f(fu.uSoftness, s.softness);
    gl.uniform1f(fu.uFlow, s.flow);
    gl.uniform1f(fu.uScale, s.scale);
    gl.uniform1f(fu.uSilk, s.silk);
    gl.uniform4fv(fu.uStir, stirs);
    gl.uniform1fv(fu.uStirWeight, stirWeights);
    gl.uniform1f(fu.uSettle, intro * intro * (3 - 2 * intro));
    gl.uniform1f(fu.uReveal, intro);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(composite.program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, target);
    gl.uniform1i(composite.u.uField, 0);
    gl.uniform1f(composite.u.uGrain, s.grainAmount);
    gl.uniform1f(composite.u.uGrainSize, s.grainSize * view.ratio);
    gl.uniform1f(composite.u.uFrame, frameSeed);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    if (!live) {
      live = true;
      container.classList.add('is-live');
    }
  };

  const updateStirs = (dt: number, aspect: number): void => {
    const follow = 1 - Math.exp(-dt / 0.06);
    const px = pointer.sx;
    const py = pointer.sy;
    pointer.sx += (pointer.x - pointer.sx) * follow;
    pointer.sy += (pointer.y - pointer.sy) * follow;
    const vx = ((pointer.sx - px) / dt) * aspect;
    const vy = (pointer.sy - py) / dt;
    const head = trail[0];
    trail.forEach((t) => {
      if (t.done) t.age += dt;
    });
    if (pointer.inside && Math.hypot(vx, vy) > 0.02 && !reduce) {
      if (!head || head.done) {
        trail.unshift({ x: 0, y: 0, vx: 0, vy: 0, age: 0, grow: 0, done: false });
        if (trail.length > MAX_STIRS) trail.pop();
      }
      const cur = trail[0];
      cur.x = (pointer.sx - 0.5) * aspect;
      cur.y = pointer.sy - 0.5;
      cur.vx = vx;
      cur.vy = vy;
      cur.grow = Math.min(1, cur.grow + dt / STIR_STEP);
      cur.done = cur.grow >= 1;
    } else if (head) {
      head.done = true;
    }
    while (trail.length && trail[trail.length - 1].age > STIR_LIFE) trail.pop();
    for (let i = 0; i < MAX_STIRS; i++) {
      const t = trail[i];
      if (!t) {
        stirWeights[i] = 0;
        continue;
      }
      const fade = 1 - t.age / STIR_LIFE;
      const cap = Math.min(1, 2.2 / Math.max(Math.hypot(t.vx, t.vy), 0.001));
      stirs.set([t.x, t.y, t.vx * cap, t.vy * cap], i * 4);
      stirWeights[i] = fade * fade * t.grow * s.stir * 0.05;
    }
  };

  const frame = (now: number): void => {
    raf = 0;
    if (!visible || document.hidden) return;
    const dt = last ? clamp((now - last) / 1000, 0.001, 0.05) : 1 / 60;
    last = now;
    time += dt * s.speed * 0.16;
    if (intro < 1) intro = Math.min(1, intro + dt / INTRO_SECONDS);
    grainClock += dt;
    if (grainClock > 1 / 24) {
      grainClock = 0;
      frameSeed = (frameSeed + 1) % 97;
    }
    updateStirs(dt, view.width / view.height);
    draw();
    raf = requestAnimationFrame(frame);
  };

  const wake = (): void => {
    if (reduce) return;
    if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame);
  };

  const resize = (): void => {
    view.width = Math.max(1, container.clientWidth);
    view.height = Math.max(1, container.clientHeight);
    view.ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(view.width * view.ratio));
    canvas.height = Math.max(1, Math.round(view.height * view.ratio));
    const w = Math.max(1, Math.round(canvas.width / 2));
    const h = Math.max(1, Math.round(canvas.height / 2));
    if (w !== fieldSize.width || h !== fieldSize.height) {
      fieldSize.width = w;
      fieldSize.height = h;
      gl.bindTexture(gl.TEXTURE_2D, target);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    draw();
  };

  new ResizeObserver(resize).observe(container);
  new IntersectionObserver((entries) => {
    visible = entries.some((e) => e.isIntersecting);
    if (visible) {
      last = 0;
      wake();
    }
  }).observe(container);
  document.addEventListener('visibilitychange', () => {
    last = 0;
    wake();
  });

  if (!reduce) {
    window.addEventListener(
      'pointermove',
      (event) => {
        const rect = container.getBoundingClientRect();
        const x = (event.clientX - rect.left) / Math.max(1, rect.width);
        const y = 1 - (event.clientY - rect.top) / Math.max(1, rect.height);
        pointer.inside = x >= 0 && x <= 1 && y >= 0 && y <= 1;
        pointer.x = x;
        pointer.y = y;
        if (pointer.fresh || !pointer.inside) {
          pointer.sx = x;
          pointer.sy = y;
          pointer.fresh = false;
        }
      },
      { passive: true },
    );
  }

  resize();
}

/* ---- Widening on scroll ------------------------------------------------------ */

function mountWiden(panel: HTMLElement): void {
  if (reduce) return;
  let raf = 0;
  let near = false;
  const update = (): void => {
    raf = 0;
    const vh = window.innerHeight || 1;
    const top = panel.getBoundingClientRect().top;
    /* 0 when the top edge enters at the bottom of the viewport, 1 when it reaches 15 % from the top. */
    const p = clamp((vh - top) / (vh * 0.85), 0, 1);
    panel.style.setProperty('--grain-p', p.toFixed(4));
  };
  const onScroll = (): void => {
    if (near && !raf) raf = requestAnimationFrame(update);
  };
  new IntersectionObserver(
    (entries) => {
      near = entries.some((e) => e.isIntersecting);
      if (near) onScroll();
    },
    { rootMargin: '20% 0px' },
  ).observe(panel);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  panel.classList.add('is-widening');
  update();
}

document.querySelectorAll<HTMLElement>('[data-grain]').forEach(mountGradient);
document.querySelectorAll<HTMLElement>('[data-grain-panel]').forEach(mountWiden);

/* A module, so its top-level names stay private to this file. */
export {};
