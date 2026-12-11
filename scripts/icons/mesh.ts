import type { IconName, Part } from "./names";
import { join, type Solid } from "./sculpt";
import { shapes } from "./shapes";

// Turns the distance functions into triangles (surface nets) at a fine grid for offline baking.

const CELLS = 140;
const N = CELLS + 1;
const REACH = 1.2;
const CELL = (REACH * 2) / CELLS;
const BLOCK = 8;
// The light the soft shadows are worked out for.
const LIGHT = [-0.42, 0.68, 0.6];

const CORNERS = [0, 1, N, N + 1, N * N, N * N + 1, N * N + N, N * N + N + 1];
const EDGES = [0, 1, 2, 3, 4, 5, 6, 7, 0, 2, 1, 3, 4, 6, 5, 7, 0, 4, 1, 5, 2, 6, 3, 7];

// Shade needs the whole icon's distance many times over, so it is read from a coarse table.
const M = 49;
const STEP = (REACH * 2) / (M - 1);
const table = new Float32Array(M * M * M);

function measure(whole: Solid) {
  for (let k = 0, at = 0; k < M; k++)
    for (let j = 0; j < M; j++)
      for (let i = 0; i < M; i++) table[at++] = whole(i * STEP - REACH, j * STEP - REACH, k * STEP - REACH);
}

function distance(x: number, y: number, z: number) {
  const a = Math.max(0, Math.min(M - 1.001, (x + REACH) / STEP));
  const b = Math.max(0, Math.min(M - 1.001, (y + REACH) / STEP));
  const c = Math.max(0, Math.min(M - 1.001, (z + REACH) / STEP));
  const i = a | 0;
  const j = b | 0;
  const k = c | 0;
  const u = a - i;
  const v = b - j;
  const w = c - k;
  const at = i + j * M + k * M * M;
  const row = (n: number) => table[n] + (table[n + 1] - table[n]) * u;
  const near = row(at) + (row(at + M) - row(at)) * v;
  const far = row(at + M * M) + (row(at + M * M + M) - row(at + M * M)) * v;
  return near + (far - near) * w;
}

const values = new Float32Array(N * N * N);
const cellVertex = new Int32Array(N * N * N);

function mesh(solid: Solid): Omit<Part, "tone"> {
  // Skip blocks of space that cannot hold any surface.
  const radius = (CELL * BLOCK * Math.sqrt(3)) / 2 + CELL;
  for (let k = 0; k < N; k += BLOCK)
    for (let j = 0; j < N; j += BLOCK)
      for (let i = 0; i < N; i += BLOCK) {
        const middle = solid(
          (i + BLOCK / 2) * CELL - REACH,
          (j + BLOCK / 2) * CELL - REACH,
          (k + BLOCK / 2) * CELL - REACH,
        );
        const skip = Math.abs(middle) > radius;
        for (let c = k; c < Math.min(N, k + BLOCK); c++)
          for (let b = j; b < Math.min(N, j + BLOCK); b++)
            for (let a = i; a < Math.min(N, i + BLOCK); a++)
              values[a + b * N + c * N * N] = skip
                ? middle
                : solid(a * CELL - REACH, b * CELL - REACH, c * CELL - REACH);
      }

  const points: number[] = [];
  const facing: number[] = [];
  const faces: number[] = [];
  cellVertex.fill(-1);
  const e = CELL * 0.6;

  for (let k = 0; k < CELLS; k++)
    for (let j = 0; j < CELLS; j++)
      for (let i = 0; i < CELLS; i++) {
        const at = i + j * N + k * N * N;
        let mask = 0;
        for (let c = 0; c < 8; c++) if (values[at + CORNERS[c]] < 0) mask |= 1 << c;
        if (mask === 0 || mask === 255) continue;

        let x = 0;
        let y = 0;
        let z = 0;
        let count = 0;
        for (let edge = 0; edge < 24; edge += 2) {
          const a = EDGES[edge];
          const b = EDGES[edge + 1];
          if (((mask >> a) & 1) === ((mask >> b) & 1)) continue;
          const va = values[at + CORNERS[a]];
          const t = va / (va - values[at + CORNERS[b]]);
          x += (a & 1) + ((b & 1) - (a & 1)) * t;
          y += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t;
          z += (a >> 2) + ((b >> 2) - (a >> 2)) * t;
          count++;
        }
        x = (i + x / count) * CELL - REACH;
        y = (j + y / count) * CELL - REACH;
        z = (k + z / count) * CELL - REACH;

        // Settle the point onto the true surface, then read which way it faces.
        let nx = 0;
        let ny = 0;
        let nz = 0;
        for (let pass = 0; pass < 2; pass++) {
          nx = solid(x + e, y, z) - solid(x - e, y, z);
          ny = solid(x, y + e, z) - solid(x, y - e, z);
          nz = solid(x, y, z + e) - solid(x, y, z - e);
          const l = Math.hypot(nx, ny, nz) || 1;
          nx /= l;
          ny /= l;
          nz /= l;
          if (pass === 0) {
            const d = Math.max(-CELL, Math.min(CELL, solid(x, y, z)));
            x -= nx * d;
            y -= ny * d;
            z -= nz * d;
          }
        }

        let closed = 0;
        for (let s = 1; s <= 5; s++) {
          const step = s * 0.07;
          closed += Math.max(0, step - distance(x + nx * step, y + ny * step, z + nz * step)) / (step * 5);
        }
        // Walls turned away from the light are dark already, so they need no shadow.
        const towards = nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2];
        let lit = 1;
        for (let t = 0.08; towards > 0 && t < 1.4; ) {
          const d = distance(
            x + nx * 0.04 + LIGHT[0] * t,
            y + ny * 0.04 + LIGHT[1] * t,
            z + nz * 0.04 + LIGHT[2] * t,
          );
          lit = Math.min(lit, (d * 7) / t);
          if (lit <= 0) break;
          t += Math.max(0.05, d);
        }

        lit = 1 - (1 - Math.max(0, lit)) * Math.max(0, Math.min(1, towards * 4));

        cellVertex[at] = points.length / 4;
        const open = Math.max(0, 1 - closed * 1.15);
        points.push((x / 1.25) * 32767, (y / 1.25) * 32767, (z / 1.25) * 32767, open * 32767);
        facing.push(nx * 127, ny * 127, nz * 127, lit * 127);
      }

  const quad = (a: number, b: number, c: number, d: number, flip: boolean) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    if (flip) faces.push(a, c, b, a, d, c);
    else faces.push(a, b, c, a, c, d);
  };
  const [X, Y, Z] = [1, N, N * N];
  for (let k = 1; k < CELLS; k++)
    for (let j = 1; j < CELLS; j++)
      for (let i = 1; i < CELLS; i++) {
        const at = i + j * N + k * N * N;
        const inside = values[at] < 0;
        if (inside !== values[at + X] < 0)
          quad(cellVertex[at - Y - Z], cellVertex[at - Z], cellVertex[at], cellVertex[at - Y], !inside);
        if (inside !== values[at + Y] < 0)
          quad(cellVertex[at - X - Z], cellVertex[at - X], cellVertex[at], cellVertex[at - Z], !inside);
        if (inside !== values[at + Z] < 0)
          quad(cellVertex[at - X - Y], cellVertex[at - Y], cellVertex[at], cellVertex[at - X], !inside);
      }

  return {
    points: Int16Array.from(points),
    facing: Int8Array.from(facing),
    faces: points.length / 4 > 65535 ? Uint32Array.from(faces) : Uint16Array.from(faces),
  };
}

export function buildMesh(name: IconName): Part[] {
  const shape = shapes[name]();
  measure(join(...shape.map((part) => part[1])));
  return shape.map(([tone, solid]) => ({ tone, ...mesh(solid) }));
}
