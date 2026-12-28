// The glass phone in front of the computer: one WebGL2 canvas, drawn only while something moves.
// Same lens as the app (android/.../ui/glass/LiquidGlass.kt): convex rim, frost, light from upper left.

const VERT = `#version 300 es
in vec2 p; out vec2 uv;
void main() { uv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;

const COMPOSE = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform sampler2D back, arrow; uniform vec2 res; uniform vec4 plate; // cx, cy, scale, alpha
uniform vec2 lift; uniform vec4 at; // arrow x, y, size, alpha
void main() {
  vec2 p = vec2(uv.x, 1.0 - uv.y) * res;
  vec2 q = (p - plate.xy - lift) / plate.z + plate.xy;
  vec2 b = q / res;
  vec4 c = (b.x < 0.0 || b.y < 0.0 || b.x > 1.0 || b.y > 1.0) ? vec4(0.0) : texture(back, b);
  vec2 a = (p - at.xy) / at.z;
  if (at.w > 0.0 && a.x > 0.0 && a.y > 0.0 && a.x < 1.0 && a.y < 1.0) {
    vec4 t = texture(arrow, a) * at.w; c = t + c * (1.0 - t.a);
  }
  o = c * plate.w;
}`;

const BLUR = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o; uniform sampler2D src; uniform vec2 d;
void main() {
  vec4 c = texture(src, uv) * 0.1964;
  c += (texture(src, uv + d * 1.411) + texture(src, uv - d * 1.411)) * 0.2969;
  c += (texture(src, uv + d * 3.294) + texture(src, uv - d * 3.294)) * 0.0945;
  c += (texture(src, uv + d * 5.176) + texture(src, uv - d * 5.176)) * 0.0104;
  o = c;
}`;

const GLASS = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform sampler2D scene, soft, ui, ui2;
uniform vec2 res; uniform vec4 box; // x, y, w, h of the phone
uniform float radius, bezel, dp, dark, frost, seen, swap, focus;
uniform vec3 canvas; uniform vec3 ember; // x, y, strength
float sdf(vec2 p, vec2 c, vec2 h, float r) {
  vec2 q = abs(p - c) - (h - r);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
vec3 behind(vec2 p, float f) {
  vec2 t = vec2(p.x / res.x, 1.0 - p.y / res.y);
  vec4 a = texture(scene, t), b = texture(soft, t);
  vec4 c = mix(a, b, f);
  return c.rgb + canvas * (1.0 - c.a);
}
vec4 over(vec4 t, vec4 c) { return t + c * (1.0 - t.a); }
void main() {
  vec2 p = vec2(uv.x, 1.0 - uv.y) * res;
  vec4 under = texture(scene, uv);
  vec2 h = box.zw * 0.5, c = box.xy + h;
  float sd = sdf(p, c, h, radius);
  // the phone's own shade on what is behind it, falling away from the light
  float shade = 0.0;
  if (sd > -1.0) {
    float far = sdf(p - vec2(7.0, 14.0) * dp, c, h, radius);
    float near = sdf(p - vec2(2.0, 4.0) * dp, c, h, radius);
    shade = exp(-max(far, 0.0) / (19.0 * dp)) * mix(0.20, 0.46, dark) + exp(-max(near, 0.0) / (5.0 * dp)) * mix(0.10, 0.24, dark);
  }
  vec2 wall = min(p, res - p) / (60.0 * dp); // nothing may end at the canvas's own edge
  shade *= smoothstep(0.0, 1.0, min(wall.x, wall.y));
  vec4 outside = vec4(0.0, 0.0, 0.0, clamp(shade, 0.0, 0.8) * seen);
  outside = outside + under * (1.0 - outside.a);
  if (sd > 1.0) { o = outside; return; }

  float d = max(-sd, 0.0), t = clamp(d / bezel, 0.0, 1.0);
  float bend = 1.0 - sqrt(max(1.0 - (1.0 - t) * (1.0 - t), 0.0));
  float e = 0.75 * dp;
  vec2 n = vec2(sdf(p + vec2(e, 0.0), c, h, radius) - sdf(p - vec2(e, 0.0), c, h, radius),
                sdf(p + vec2(0.0, e), c, h, radius) - sdf(p - vec2(0.0, e), c, h, radius));
  n /= max(length(n), 0.0001);
  vec2 sp = c + (p - c) * 0.965 + n * bend * bezel * 1.7;
  float ds = bend * bend * bezel * 0.26;
  float f = mix(frost, frost * 0.35, bend);
  vec3 g = vec3(behind(sp + n * ds, f).r, behind(sp, f).g, behind(sp - n * ds, f).b);
  vec3 paper = mix(vec3(1.0), vec3(0.059, 0.063, 0.075), dark);
  g = mix(g, paper, mix(0.34, 0.50, dark) * mix(0.35, 1.0, frost));
  g += mix(0.05, 0.035, dark) * bend;
  // light entering at the upper left and dying toward the lower right
  float fall = clamp(dot((p - box.xy) / box.zw, vec2(0.42, 0.58)), 0.0, 1.0);
  g += (1.0 - fall) * mix(0.05, 0.075, dark) - fall * mix(0.02, 0.03, dark);
  // the ember: where the finger is, and what it leaves
  float er = distance(p, ember.xy) / (70.0 * dp);
  float glow = exp(-er * er * 2.6) * ember.z;
  vec3 hot = mix(vec3(0.933, 0.522, 0.349), vec3(1.0, 0.690, 0.478), exp(-er * er * 9.0));
  g = mix(g, hot, clamp(glow * mix(0.72, 0.86, dark), 0.0, 1.0));
  // what the phone shows
  vec2 q = (p - box.xy) / box.zw;
  vec2 q1 = (q - 0.5) / mix(1.0, 1.03, swap) + 0.5, q2 = (q - 0.5) / mix(0.97, 1.0, swap) + 0.5;
  float lod1 = swap * focus, lod2 = (1.0 - swap) * focus;
  vec4 u = textureLod(ui, clamp(q1, 0.0, 1.0), lod1) * (1.0 - swap);
  u += textureLod(ui2, clamp(q2, 0.0, 1.0), lod2) * swap;
  vec4 r = over(u, vec4(g, 1.0));
  // the rim: strongest facing the light, echoed opposite
  vec2 L = normalize(vec2(-0.62, -0.78));
  float face = 0.18 + 0.82 * pow(max(dot(n, L), 0.0), 1.4) + 0.5 * pow(max(dot(n, -L), 0.0), 2.2);
  float edge = exp(-d / (0.9 * dp)) * 0.85 + exp(-d / (3.5 * dp)) * 0.22;
  r.rgb += edge * face * mix(0.62, 0.55, dark);
  float line = exp(-pow((d - 0.5 * dp) / (0.7 * dp), 2.0)) * (1.0 - dark) * 0.16 * (1.0 - face);
  r.rgb -= line;
  // a hair of noise keeps wide soft shades from banding
  r.rgb += (fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
  float a = clamp(0.5 - sd, 0.0, 1.0) * seen;
  o = vec4(clamp(r.rgb, 0.0, 1.0), 1.0) * a + outside * (1.0 - a);
}`;

export class Spring {
  constructor(x, response = 0.46, damping = 0.88) { this.x = x; this.to = x; this.v = 0; this.set(response, damping); }
  set(response, damping) { this.k = (2 * Math.PI / response) ** 2; this.c = 4 * Math.PI * damping / response; return this; }
  go(to) { this.to = to; return this; }
  jump(x) { this.x = this.to = x; this.v = 0; return this; }
  step(dt) {
    for (let left = dt; left > 0; left -= 0.004) {
      const h = Math.min(left, 0.004);
      this.v += (this.k * (this.to - this.x) - this.c * this.v) * h;
      this.x += this.v * h;
    }
    if (Math.abs(this.to - this.x) < 0.0006 * (1 + Math.abs(this.to)) && Math.abs(this.v) < 0.01 * (1 + Math.abs(this.to))) { this.x = this.to; this.v = 0; return false; }
    return true;
  }
}

export class Stage {
  /** @param scene {layout(w,h), back(ctx), ui(ctx), ui2?(ctx), arrow?(ctx), step(dt)→moving, frame()→uniforms} */
  constructor(canvas, scene) {
    this.canvas = canvas; this.scene = scene;
    const gl = this.gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "default" });
    if (!gl) throw new Error("no webgl2");
    this.programs = {};
    for (const [k, src] of Object.entries({ compose: COMPOSE, blur: BLUR, glass: GLASS })) this.programs[k] = this.link(src);
    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    this.tex = {}; this.pads = {};
    for (const k of ["back", "arrow", "ui", "ui2"]) { this.tex[k] = this.texture(k.startsWith("ui")); this.pads[k] = document.createElement("canvas"); }
    this.fbo = { scene: this.target(), a: this.target(), b: this.target() };
    this.cap = 2; this.last = 0; this.raf = 0; this.slow = 0; this.visible = true;
    canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); this.dead = true; canvas.dispatchEvent(new CustomEvent("stagelost")); });
  }
  link(frag) {
    const gl = this.gl, pr = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "shader");
      gl.attachShader(pr, s);
    }
    gl.bindAttribLocation(pr, 0, "p"); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr) || "link");
    const u = {};
    for (let i = 0; i < gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(pr, i).name; u[n] = gl.getUniformLocation(pr, n); }
    return { pr, u };
  }
  texture(mip) {
    const gl = this.gl, t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    return t;
  }
  target() { return { t: this.texture(false), f: this.gl.createFramebuffer(), w: 1, h: 1 }; }
  size(f, w, h) {
    const gl = this.gl; f.w = Math.max(1, w); f.h = Math.max(1, h);
    gl.bindTexture(gl.TEXTURE_2D, f.t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, f.w, f.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f.f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, f.t, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  resize() {
    const box = this.canvas.getBoundingClientRect();
    if (!box.width || !box.height || this.dead) return;
    const dpr = Math.min(window.devicePixelRatio || 1, this.cap);
    this.w = box.width; this.h = box.height; this.dpr = dpr;
    const w = Math.round(box.width * dpr), h = Math.round(box.height * dpr);
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w; this.canvas.height = h;
      this.size(this.fbo.scene, w, h); this.size(this.fbo.a, w >> 1, h >> 1); this.size(this.fbo.b, w >> 1, h >> 1);
    }
    this.scene.layout(this.w, this.h);
    this.paint("back"); this.paint("ui"); this.paint("ui2"); this.paint("arrow");
    this.draw();
  }
  /** Draws one of the flat pictures again and hands it to the GPU. */
  paint(name) {
    const make = this.scene[name]; if (!make || this.dead) return;
    const s = name === "back" ? [this.w, this.h] : name === "arrow" ? [32, 32] : [this.scene.phone.w, this.scene.phone.h];
    const pad = this.pads[name], w = Math.max(1, Math.round(s[0] * this.dpr)), h = Math.max(1, Math.round(s[1] * this.dpr));
    if (pad.width !== w || pad.height !== h) { pad.width = w; pad.height = h; }
    const x = pad.getContext("2d");
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); x.scale(this.dpr, this.dpr);
    make.call(this.scene, x);
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, this.tex[name]);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pad);
    if (name.startsWith("ui")) gl.generateMipmap(gl.TEXTURE_2D);
  }
  wake() { if (!this.raf && this.visible && !this.dead) { this.last = 0; this.raf = requestAnimationFrame((t) => this.tick(t)); } }
  tick(now) {
    this.raf = 0; if (!this.w) return;
    const real = this.last ? now - this.last : 16; this.last = now;
    // A machine that cannot keep up gets fewer pixels, not a slower motion.
    if (real > 34 && real < 400) { if (++this.slow === 12 && this.cap > 1) { this.cap = this.cap > 1.4 ? 1.25 : 1; this.resize(); this.slow = 0; } } else if (this.slow > 0) this.slow -= 0.5;
    const moving = this.scene.step(Math.min(real, 50) / 1000);
    this.draw();
    if (moving && this.visible) this.raf = requestAnimationFrame((t) => this.tick(t)); else this.last = 0;
  }
  bind(unit, t) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); }
  draw() {
    if (this.dead || !this.w) return;
    const gl = this.gl, k = this.dpr, f = this.scene.frame(), W = this.canvas.width, H = this.canvas.height;
    gl.disable(gl.BLEND);
    const run = (p, to, w, h) => { gl.bindFramebuffer(gl.FRAMEBUFFER, to); gl.viewport(0, 0, w, h); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    let { pr, u } = this.programs.compose;
    gl.useProgram(pr); this.bind(0, this.tex.back); this.bind(1, this.tex.arrow);
    gl.uniform1i(u.back, 0); gl.uniform1i(u.arrow, 1); gl.uniform2f(u.res, W, H);
    gl.uniform4f(u.plate, f.plate.x * k, f.plate.y * k, f.plate.scale, f.plate.alpha); gl.uniform2f(u.lift, 0, f.plate.lift * k);
    gl.uniform4f(u.at, f.arrow.x * k, f.arrow.y * k, 32 * k * f.arrow.scale, f.arrow.alpha);
    run(pr, this.fbo.scene.f, W, H);
    ({ pr, u } = this.programs.blur);
    gl.useProgram(pr); gl.uniform1i(u.src, 0); gl.activeTexture(gl.TEXTURE0);
    const { a, b } = this.fbo, r = 1.15 * k;
    for (const [from, to, dx, dy] of [[this.fbo.scene, a, r, 0], [a, b, 0, r], [b, a, r * 1.7, 0], [a, b, 0, r * 1.7]]) {
      gl.bindTexture(gl.TEXTURE_2D, from.t); gl.uniform2f(u.d, dx / a.w, dy / a.h); run(pr, to.f, a.w, a.h);
    }
    ({ pr, u } = this.programs.glass);
    gl.useProgram(pr); this.bind(0, this.fbo.scene.t); this.bind(1, b.t); this.bind(2, this.tex.ui); this.bind(3, this.tex.ui2);
    gl.uniform1i(u.scene, 0); gl.uniform1i(u.soft, 1); gl.uniform1i(u.ui, 2); gl.uniform1i(u.ui2, 3);
    gl.uniform2f(u.res, W, H);
    gl.uniform4f(u.box, f.phone.x * k, f.phone.y * k, f.phone.w * k, f.phone.h * k);
    gl.uniform1f(u.radius, f.phone.r * k); gl.uniform1f(u.bezel, f.phone.bezel * k); gl.uniform1f(u.dp, k * f.phone.unit);
    gl.uniform1f(u.dark, f.dark ? 1 : 0); gl.uniform1f(u.frost, f.frost); gl.uniform1f(u.seen, f.seen);
    gl.uniform1f(u.swap, f.swap || 0); gl.uniform1f(u.focus, 4.2);
    gl.uniform3f(u.canvas, ...f.canvas); gl.uniform3f(u.ember, f.ember.x * k, f.ember.y * k, f.ember.z);
    run(pr, null, W, H);
  }
}

/** Keeps a stage sized, and still while nobody can see it. */
export function live(stage, onSeen) {
  const c = stage.canvas; stage.resize();
  new ResizeObserver(() => stage.resize()).observe(c);
  new IntersectionObserver((e) => {
    const seen = e[e.length - 1].isIntersecting;
    stage.visible = seen; if (seen) stage.wake();
  }).observe(c);
  if (onSeen) {
    const once = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { once.disconnect(); onSeen(); } }, { threshold: 0.45 });
    once.observe(c);
  }
}
