(function () {
// The air: a slow, luminous field behind the hero (Atelier's one ambient loop).
// Domain-warped noise drifting upward in limewash and pale amber veils, mixed in linear light,
// rendered at half size. The pointer's recent path parts it; the chosen weave tints it.
// Paused off screen and in background tabs; one still frame under reduced motion; the paper
// colour alone when WebGL is missing. Colours come from the CSS tokens, never from literals here.

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
precision mediump float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uPointer;
uniform float uPart;
uniform vec3 uPaper;
uniform vec3 uVeil;
uniform vec3 uAmber;
uniform vec3 uTint;
uniform float uTintAmt;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = m * p; a *= 0.5; }
  return v;
}
void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x / uRes.y;
  vec2 p = vec2(uv.x * aspect, uv.y) * 1.55;
  float t = uTime * 0.028;

  vec2 pp = vec2(uPointer.x * aspect, uPointer.y) * 1.55;
  vec2 d = p - pp;
  float r = length(d);
  p += (d / (r + 0.0001)) * uPart * exp(-r * r * 2.6) * 0.42;

  vec2 q = vec2(fbm(p + vec2(0.0, -t)), fbm(p + vec2(5.2, 1.3 - t)));
  vec2 w = vec2(fbm(p + 3.4 * q + vec2(1.7, 9.2) - t * 0.7), fbm(p + 3.4 * q + vec2(8.3, 2.8)));
  float f = fbm(p + 2.8 * w + vec2(0.0, -t * 1.3));

  vec3 col = uPaper;
  col = mix(col, uVeil, smoothstep(0.36, 0.84, f) * 0.78);
  col = mix(col, uAmber, smoothstep(0.5, 1.02, length(q)) * 0.5);
  col = mix(col, uTint, uTintAmt * smoothstep(0.42, 0.92, f) * 0.38);
  col = pow(max(col, 0.0), vec3(1.0 / 2.2));
  gl_FragColor = vec4(col, 1.0);
}
`;

// Resolve any CSS colour (oklch included) to linear RGB through a 1x1 canvas.
const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
function cssToLinear(value) {
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = value;
  probe.fillRect(0, 0, 1, 1);
  const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
  return [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
}
function token(name, el = document.documentElement) {
  return getComputedStyle(el).getPropertyValue(name).trim();
}

function startAir(canvas, { reduce = false } = {}) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false, powerPreference: 'low-power' });
  if (!gl) { canvas.hidden = true; return null; }

  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader');
    return s;
  };
  let prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('link');
  } catch (e) {
    canvas.hidden = true;
    return null;
  }
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const u = {};
  ['uRes', 'uTime', 'uPointer', 'uPart', 'uPaper', 'uVeil', 'uAmber', 'uTint', 'uTintAmt'].forEach((n) => { u[n] = gl.getUniformLocation(prog, n); });

  const paper = cssToLinear(token('--air-paper'));
  gl.uniform3fv(u.uPaper, paper);
  gl.uniform3fv(u.uVeil, cssToLinear(token('--air-veil')));
  gl.uniform3fv(u.uAmber, cssToLinear(token('--air-amber')));

  const state = {
    tint: paper.slice(), tintTarget: paper.slice(), tintAmt: 0, tintAmtTarget: 0,
    pointer: [0.7, 0.5], pointerTarget: [0.7, 0.5], part: 0, partTarget: 0,
    visible: true, running: false, t0: performance.now(), last: 0, raf: 0,
  };

  const resize = () => {
    const scale = Math.min(window.devicePixelRatio || 1, 2) * 0.5;
    const w = Math.max(2, Math.round(canvas.clientWidth * scale));
    const h = Math.max(2, Math.round(canvas.clientHeight * scale));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(u.uRes, w, h);
    }
  };

  const draw = (now) => {
    const k = 0.06;
    for (let i = 0; i < 3; i++) state.tint[i] += (state.tintTarget[i] - state.tint[i]) * k;
    state.tintAmt += (state.tintAmtTarget - state.tintAmt) * k;
    state.pointer[0] += (state.pointerTarget[0] - state.pointer[0]) * 0.08;
    state.pointer[1] += (state.pointerTarget[1] - state.pointer[1]) * 0.08;
    state.part += (state.partTarget - state.part) * 0.05;
    state.partTarget *= 0.965;
    gl.uniform1f(u.uTime, (now - state.t0) / 1000);
    gl.uniform2f(u.uPointer, state.pointer[0], state.pointer[1]);
    gl.uniform1f(u.uPart, state.part);
    gl.uniform3fv(u.uTint, state.tint);
    gl.uniform1f(u.uTintAmt, state.tintAmt);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const loop = (now) => {
    state.raf = 0;
    if (!state.running) return;
    if (now - state.last > 32) { resize(); draw(now); state.last = now; }
    state.raf = requestAnimationFrame(loop);
  };
  const sync = () => {
    const run = state.visible && !document.hidden && !reduce;
    if (run && !state.running) { state.running = true; state.raf = requestAnimationFrame(loop); }
    if (!run) { state.running = false; if (state.raf) cancelAnimationFrame(state.raf); state.raf = 0; }
  };

  // A still frame first, so reduced motion and slow starts both show the field.
  resize();
  draw(performance.now() + 18000);
  canvas.classList.add('is-ready');

  new IntersectionObserver(([e]) => { state.visible = e.isIntersecting; sync(); }).observe(canvas);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('resize', () => { if (reduce) { resize(); draw(performance.now() + 18000); } }, { passive: true });

  const host = canvas.parentElement;
  let lastX = null, lastY = null;
  host.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = 1 - (e.clientY - rect.top) / rect.height;
    if (lastX !== null) {
      const speed = Math.hypot(x - lastX, y - lastY);
      state.partTarget = Math.min(1, state.partTarget + speed * 6);
    }
    lastX = x; lastY = y;
    state.pointerTarget = [x, y];
  }, { passive: true });

  sync();

  return {
    tint(cssColour) {
      state.tintTarget = cssToLinear(cssColour);
      state.tintAmtTarget = 1;
      if (reduce) {
        state.tint = state.tintTarget.slice();
        state.tintAmt = 1;
        draw(performance.now() + 18000);
      }
    },
  };
}

window.startAir = startAir;
})();
