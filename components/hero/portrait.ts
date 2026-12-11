export type PortraitBox = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type PortraitState = {
  pointerX: number;
  pointerY: number;
  box: PortraitBox;
  /** The part of the stage the canvas covers. */
  view: PortraitBox;
  maxDpr: number;
};

export type PortraitController = {
  render: (state: PortraitState) => boolean;
  dispose: () => void;
};

const VERTEX_SHADER = `#version 300 es
in vec2 p;
void main() {
  gl_Position = vec4(p, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;

uniform vec2 R;
uniform vec2 M;
// 0 at hero size, 1 at nav size.
uniform float S;
uniform vec4 B;
uniform sampler2D A;

out vec4 o;

float hh(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  vec2 f = vec2(gl_FragCoord.x, R.y - gl_FragCoord.y);
  vec2 uv = (f - B.xy) / B.zw;
  vec2 mu = (M - B.xy) / B.zw;
  vec2 to = mu - vec2(0.52, 0.45);
  vec2 dir = to / (1.0 + length(to) * 1.3);

  float dep = smoothstep(0.95, 0.1, uv.y);
  uv -= dir * vec2(0.016, 0.011) * dep * smoothstep(0.5, 0.1, abs(uv.x - 0.52));

  vec2 asp = vec2(1.0, B.w / max(B.z, 1.0));
  for (int i = 0; i < 2; i++) {
    vec2 c = i == 0 ? vec2(0.4345, 0.4405) : vec2(0.6115, 0.4455);
    vec2 d = (uv - c) * asp;
    float w = 1.0 - smoothstep(0.35, 1.0, length(d / vec2(0.034, 0.02)));
    uv -= dir * vec2(0.0135, 0.008) * w;
  }

  if (uv.x < 0.001 || uv.x > 0.999 || uv.y < 0.001 || uv.y > 1.0) {
    o = vec4(0.0);
    return;
  }

  vec3 t = texture(A, uv).rgb;
  vec2 e = vec2(0.012, 0.0);
  float hx = texture(A, uv + e.xy).b - texture(A, uv - e.xy).b;
  float hy = texture(A, uv + e.yx).b - texture(A, uv - e.yx).b;

  vec3 N = normalize(vec3(-hx * 3.4, -hy * 3.4, 1.0));
  // The light stays near the face however far away the cursor is.
  vec2 reach = (mu - uv) * vec2(1.5, 1.2);
  reach /= max(1.0, length(reach) / 0.78);
  vec3 L = normalize(vec3(reach, 0.62));
  float dif = clamp(dot(N, L), 0.0, 1.0);
  float ink = smoothstep(0.3, 0.7, t.r);

  float lit = mix(0.30, 1.08, smoothstep(0.05, 0.95, dif));
  lit *= mix(1.0, 0.48, smoothstep(0.74, 0.96, uv.y));
  lit = mix(lit, 0.97, S * 0.8);
  vec3 face = vec3(0.98, 0.98, 0.97) * lit;

  float g = dot(N.xy, normalize(L.xy + 1e-4));
  float rim = pow(1.0 - clamp(N.z, 0.0, 1.0), 2.1) * (0.22 + 0.78 * dif);
  vec3 dark = vec3(0.028)
            + 0.42 * pow(dif, 7.0) * smoothstep(0.02, 0.5, g + 0.12) * smoothstep(0.48, 0.0, uv.y)
            + rim * 0.18;
  vec3 col = mix(dark, face, ink) + rim * 0.08 * ink;

  for (int i = 0; i < 2; i++) {
    vec2 q = i == 0 ? vec2(0.434, 0.4714) : vec2(0.625, 0.4802);
    float r = i == 0 ? 0.0665 : 0.061;
    vec2 d = (uv - q) * asp;
    float k = 1.0 - smoothstep(r - 0.002, r, length(d));
    float s = (d.x * 0.78 + d.y * 0.62) / r + dir.x * 1.5 - 0.1;
    float band = smoothstep(-0.34, -0.31, s) * (1.0 - smoothstep(0.1, 0.13, s))
               + 0.7 * smoothstep(0.2, 0.23, s) * (1.0 - smoothstep(0.29, 0.32, s));
    col = mix(col, col * 0.72 + vec3(0.02), k * 0.55);
    col += k * band * vec3(0.28);
  }

  float bottomFade = smoothstep(0.995, 0.76, uv.y);
  float a = smoothstep(0.35, 0.65, t.g) * bottomFade;
  col += (hh(f) - 0.5) * 0.012;
  o = vec4(clamp(col, 0.0, 1.0) * a, a);
}
`;

export function createPortrait(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  onRestore?: () => void,
): PortraitController | null {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    powerPreference: "high-performance",
  });
  if (!gl) return null;

  const parallelCompile = gl.getExtension("KHR_parallel_shader_compile") as {
    COMPLETION_STATUS_KHR: number;
  } | null;

  let program: WebGLProgram | null = null;
  let vs: WebGLShader | null = null;
  let fs: WebGLShader | null = null;
  let vao: WebGLVertexArrayObject | null = null;
  let vbo: WebGLBuffer | null = null;
  let tex: WebGLTexture | null = null;
  let linked = false;
  let failed = false;

  let uniforms: Record<"R" | "M" | "S" | "B" | "A", WebGLUniformLocation | null> | null = null;

  let width = 0;
  let height = 0;
  let currentDpr = 1;
  let lost = false;
  let disposed = false;

  const compile = (type: number, src: string) => {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    return shader;
  };

  const cleanupGL = () => {
    if (vao) gl.deleteVertexArray(vao);
    if (vbo) gl.deleteBuffer(vbo);
    if (tex) gl.deleteTexture(tex);
    if (program) gl.deleteProgram(program);
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    vao = null;
    vbo = null;
    tex = null;
    program = null;
    vs = null;
    fs = null;
    uniforms = null;
    linked = false;
  };

  const initGL = () => {
    failed = false;
    linked = false;
    vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
    fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) {
      cleanupGL();
      failed = true;
      return false;
    }

    program = gl.createProgram();
    if (!program) {
      cleanupGL();
      failed = true;
      return false;
    }

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.bindAttribLocation(program, 0, "p");
    gl.linkProgram(program);

    vao = gl.createVertexArray();
    gl.bindVertexArray(vao);

    vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);

    return true;
  };

  const ensureLinked = () => {
    if (linked) return true;
    if (failed || !program) return false;
    if (parallelCompile) {
      const done = gl.getProgramParameter(program, parallelCompile.COMPLETION_STATUS_KHR);
      if (!done) return false;
    }
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(program));
      cleanupGL();
      failed = true;
      return false;
    }
    uniforms = {
      R: gl.getUniformLocation(program, "R"),
      M: gl.getUniformLocation(program, "M"),
      S: gl.getUniformLocation(program, "S"),
      B: gl.getUniformLocation(program, "B"),
      A: gl.getUniformLocation(program, "A"),
    };
    linked = true;
    return true;
  };

  if (!initGL()) return null;

  let placed = "";

  const resize = (view: PortraitBox, maxDpr: number) => {
    currentDpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const key = `${view.x} ${view.y} ${view.width} ${view.height} ${currentDpr}`;
    if (key === placed) return;
    placed = key;
    canvas.style.left = `${view.x}px`;
    canvas.style.top = `${view.y}px`;
    canvas.style.width = `${view.width}px`;
    canvas.style.height = `${view.height}px`;
    width = canvas.width = Math.max(1, Math.round(view.width * currentDpr));
    height = canvas.height = Math.max(1, Math.round(view.height * currentDpr));
    gl.viewport(0, 0, width, height);
  };

  const render = (state: PortraitState): boolean => {
    if (disposed || lost) return false;
    if (state.view.width <= 0 || state.view.height <= 0) return false;

    if (!ensureLinked() || !uniforms || !program || !vao || !tex) {
      return false;
    }

    resize(state.view, state.maxDpr);
    const x = state.box.x - state.view.x;
    const y = state.box.y - state.view.y;

    gl.useProgram(program);
    gl.bindVertexArray(vao);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);

    gl.uniform2f(uniforms.R, width, height);
    gl.uniform2f(uniforms.M, (state.pointerX - state.view.x) * currentDpr, (state.pointerY - state.view.y) * currentDpr);
    gl.uniform1f(uniforms.S, Math.min(1, Math.max(0, (420 - state.box.height) / 340)));
    gl.uniform4f(
      uniforms.B,
      x * currentDpr,
      y * currentDpr,
      state.box.width * currentDpr,
      state.box.height * currentDpr,
    );
    gl.uniform1i(uniforms.A, 0);

    gl.disable(gl.SCISSOR_TEST);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    // Only shade the portrait itself, plus a small margin for the lean.
    const margin = state.box.width * 0.03;
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(
      Math.floor((x - margin) * currentDpr),
      Math.floor(height - (y + state.box.height + margin) * currentDpr),
      Math.ceil((state.box.width + margin * 2) * currentDpr),
      Math.ceil((state.box.height + margin * 2) * currentDpr),
    );
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return true;
  };

  const onContextLost = (e: Event) => {
    e.preventDefault();
    lost = true;
  };

  const onContextRestored = () => {
    if (disposed) return;
    lost = false;
    cleanupGL();
    if (initGL()) {
      placed = "";
      onRestore?.();
    }
  };

  canvas.addEventListener("webglcontextlost", onContextLost);
  canvas.addEventListener("webglcontextrestored", onContextRestored);

  return {
    render,
    dispose: () => {
      disposed = true;
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      cleanupGL();
    },
  };
}
