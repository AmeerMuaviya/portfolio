import { buildMesh } from "./mesh";
import type { IconName } from "./names";

const SIDE = 1152;

const VERTEX = `#version 300 es
layout(location = 0) in vec4 point;
layout(location = 1) in vec4 facing;
uniform mat3 turn;
uniform float size;
out vec3 n;
out vec3 eye;
out float open;
out float lit;
void main() {
  vec3 p = turn * (point.xyz * 1.25 * size);
  n = turn * facing.xyz;
  open = point.w;
  lit = facing.w;
  float depth = 5.2 - p.z;
  eye = vec3(-p.xy, depth);
  gl_Position = vec4(p.xy * 3.72, (depth - 5.2) * 0.4 * depth, depth);
}`;

const FRAGMENT = `#version 300 es
precision mediump float;
in vec3 n;
in vec3 eye;
in float open;
in float lit;
uniform float tone;
uniform vec3 light;
out vec4 color;
void main() {
  vec3 N = normalize(n);
  float key = max(0.0, (dot(N, light) + 0.18) / 1.18) * mix(0.3, 1.0, lit);
  float sky = 0.5 + 0.5 * N.y;
  float edge = pow(1.0 - max(0.0, dot(N, normalize(eye))), 3.0);
  float back = max(0.0, dot(N, normalize(vec3(0.75, 0.25, -0.55))));
  float shade = key * 0.92 + mix(0.035, 0.17, sky) * open * open;
  float v = tone * shade + (edge * 0.07 + back * 0.1) * (0.35 + tone) * open;
  color = vec4(vec3(pow(v, 0.4545)), 1.0);
}`;

const TONES = { paper: [0.9, 0.035, 0.26], ink: [0.03, 0.72, 0.13] } as const;

/** How an icon stands at rest, when a plain three-quarter view is not its best side. */
const REST: Partial<Record<IconName, readonly [yaw: number, pitch: number]>> = {
  cap: [0.35, 0.42],
  house: [-0.62, 0.3],
  laptop: [-0.5, 0.36],
  database: [-0.4, 0.46],
  github: [-0.34, 0.14],
  linkedin: [-0.42, 0.18],
  whatsapp: [-0.42, 0.18],
  check: [-0.4, 0.15],
  pin: [-0.4, 0.2],
};

function initRenderer() {
  const canvas = document.createElement("canvas");
  canvas.width = SIDE;
  canvas.height = SIDE;
  const rawGl = canvas.getContext("webgl2", { antialias: true, preserveDrawingBuffer: true, alpha: true });
  if (!rawGl) throw new Error("WebGL2 unavailable");
  const gl: WebGL2RenderingContext = rawGl;

  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(shader) || "Shader compile error");
    }
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) || "Program link error");
  }
  gl.useProgram(program);

  const at = (name: string) => gl.getUniformLocation(program, name);
  const uniforms = { turn: at("turn"), size: at("size"), tone: at("tone"), light: at("light") };

  const light = [-0.42, 0.68, 0.66];
  const len = Math.hypot(light[0], light[1], light[2]);
  gl.uniform3f(uniforms.light, light[0] / len, light[1] / len, light[2] / len);

  // Explicit multisampled FBO -> resolved single-sampled FBO so MSAA is guaranteed even offscreen.
  const samples = Math.min(8, gl.getParameter(gl.MAX_SAMPLES) as number);
  const msaaFbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, msaaFbo);

  const colorMsaa = gl.createRenderbuffer();
  gl.bindRenderbuffer(gl.RENDERBUFFER, colorMsaa);
  gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.RGBA8, SIDE, SIDE);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, colorMsaa);

  const depthMsaa = gl.createRenderbuffer();
  gl.bindRenderbuffer(gl.RENDERBUFFER, depthMsaa);
  gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH_COMPONENT24, SIDE, SIDE);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depthMsaa);

  const resolveFbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, resolveFbo);
  const colorResolve = gl.createRenderbuffer();
  gl.bindRenderbuffer(gl.RENDERBUFFER, colorResolve);
  gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, SIDE, SIDE);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, colorResolve);

  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  gl.viewport(0, 0, SIDE, SIDE);

  const turn = new Float32Array(9);
  const pixels = new Uint8Array(SIDE * SIDE * 4);
  const meshCache = new Map<
    IconName,
    { tone: number; vao: WebGLVertexArrayObject; buffers: WebGLBuffer[]; count: number; type: number }[]
  >();

  const upload = (slot: number, data: Int16Array<ArrayBuffer> | Int8Array<ArrayBuffer>, type: number) => {
    const buf = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(slot);
    gl.vertexAttribPointer(slot, 4, type, true, 0, 0);
    return buf;
  };

  function getMesh(name: IconName) {
    const cached = meshCache.get(name);
    if (cached) return cached;
    const parts = buildMesh(name).map((part) => {
      const vao = gl.createVertexArray()!;
      gl.bindVertexArray(vao);
      const b0 = upload(0, part.points, gl.SHORT);
      const b1 = upload(1, part.facing, gl.BYTE);
      const idx = gl.createBuffer()!;
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idx);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, part.faces, gl.STATIC_DRAW);
      const wide = part.faces instanceof Uint32Array;
      return {
        tone: part.tone,
        vao,
        buffers: [b0, b1, idx],
        count: part.faces.length,
        type: wide ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT,
      };
    });
    gl.bindVertexArray(null);
    meshCache.set(name, parts);
    return parts;
  }

  return async function renderAndUpload(name: IconName, toneName: "paper" | "ink") {
    const parts = getMesh(name);
    const [yaw, pitch] = REST[name] ?? [-0.5, 0.26];
    const cy = Math.cos(yaw);
    const sy = Math.sin(yaw);
    const cp = Math.cos(pitch);
    const sp = Math.sin(pitch);
    turn.set([cy, sp * sy, -cp * sy, 0, cp, sp, sy, -sp * cy, cp * cy]);

    gl.bindFramebuffer(gl.FRAMEBUFFER, msaaFbo);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix3fv(uniforms.turn, false, turn);
    gl.uniform1f(uniforms.size, 0.95);

    const tones = TONES[toneName];
    for (const part of parts) {
      gl.uniform1f(uniforms.tone, tones[part.tone]);
      gl.bindVertexArray(part.vao);
      gl.drawElements(gl.TRIANGLES, part.count, part.type, 0);
    }
    gl.bindVertexArray(null);

    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, msaaFbo);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, resolveFbo);
    gl.blitFramebuffer(0, 0, SIDE, SIDE, 0, 0, SIDE, SIDE, gl.COLOR_BUFFER_BIT, gl.NEAREST);

    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, resolveFbo);
    gl.readPixels(0, 0, SIDE, SIDE, gl.RGBA, gl.UNSIGNED_BYTE, pixels);

    // Un-premultiply alpha so sharp gets straight RGBA with no dark or light edge fringe.
    for (let i = 0; i < pixels.length; i += 4) {
      const a = pixels[i + 3];
      if (a === 0) {
        pixels[i] = pixels[i + 1] = pixels[i + 2] = 0;
      } else if (a < 255) {
        const s = 255 / a;
        pixels[i] = Math.min(255, Math.round(pixels[i] * s));
        pixels[i + 1] = Math.min(255, Math.round(pixels[i + 1] * s));
        pixels[i + 2] = Math.min(255, Math.round(pixels[i + 2] * s));
      }
    }

    const res = await fetch(`/upload?name=${encodeURIComponent(name)}&tone=${encodeURIComponent(toneName)}`, {
      method: "POST",
      body: pixels,
    });
    if (!res.ok) throw new Error(`Upload failed for ${name}-${toneName}: ${res.status}`);
  };
}

declare global {
  interface Window {
    renderIcon: (name: IconName, toneName: "paper" | "ink") => Promise<void>;
  }
}

window.renderIcon = initRenderer();
