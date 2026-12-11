// Solid shapes as distance functions: how far a point is from the surface, negative inside.
// x is right, y is up, z is towards the viewer, and an icon fills -1 to 1.

export type Solid = (x: number, y: number, z: number) => number;
type Point = readonly [number, number];
type Point3 = readonly [number, number, number];

const { abs, cos, max, min, sin, sqrt } = Math;
// Math.hypot guards against overflow, which makes it many times slower.
const hypot = (a: number, b: number, c = 0) => sqrt(a * a + b * b + c * c);

export const box =
  (cx: number, cy: number, cz: number, hx: number, hy: number, hz: number, r = 0.05): Solid =>
  (x, y, z) => {
    const a = abs(x - cx) - hx + r;
    const b = abs(y - cy) - hy + r;
    const c = abs(z - cz) - hz + r;
    return hypot(max(a, 0), max(b, 0), max(c, 0)) + min(max(a, b, c), 0) - r;
  };

export const ball =
  (cx: number, cy: number, cz: number, r: number): Solid =>
  (x, y, z) =>
    hypot(x - cx, y - cy, z - cz) - r;

/** A disc facing the viewer. */
export const disc =
  (cx: number, cy: number, cz: number, radius: number, hz: number, r = 0.04): Solid =>
  (x, y, z) => {
    const a = hypot(x - cx, y - cy) - radius + r;
    const b = abs(z - cz) - hz + r;
    return hypot(max(a, 0), max(b, 0)) + min(max(a, b), 0) - r;
  };

/** A ring facing the viewer. */
export const ring =
  (cx: number, cy: number, cz: number, radius: number, r: number): Solid =>
  (x, y, z) =>
    hypot(hypot(x - cx, y - cy) - radius, z - cz) - r;

/** A round bar through a list of points. */
export const bar = (points: readonly Point3[], r: number): Solid => {
  const parts = points.slice(1).map((b, i) => {
    const a = points[i];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const dz = b[2] - a[2];
    const l = dx * dx + dy * dy + dz * dz;
    return (x: number, y: number, z: number) => {
      const px = x - a[0];
      const py = y - a[1];
      const pz = z - a[2];
      const t = max(0, min(1, (px * dx + py * dy + pz * dz) / l));
      return hypot(px - dx * t, py - dy * t, pz - dz * t) - r;
    };
  });
  return join(...parts);
};

/** Turned on a lathe: an outline of [radius, height] points, spun around the y axis. */
export const turned = (outline: readonly Point[], r = 0.03): Solid => {
  const count = outline.length;
  const px = Float64Array.from(outline, (point) => point[0]);
  const py = Float64Array.from(outline, (point) => point[1]);
  return (x, y, z) => {
    const out = hypot(x, z);
    let d = Infinity;
    let inside = false;
    for (let i = 0, j = count - 1; i < count; j = i++) {
      const ax = px[i];
      const ay = py[i];
      const ex = px[j] - ax;
      const ey = py[j] - ay;
      const wx = out - ax;
      const wy = y - ay;
      // The edge on the axis itself is not a surface.
      if (ax > 0 || ex > 0) {
        const t = max(0, min(1, (wx * ex + wy * ey) / (ex * ex + ey * ey || 1)));
        const qx = wx - ex * t;
        const qy = wy - ey * t;
        d = min(d, qx * qx + qy * qy);
      }
      if (ay > y !== py[j] > y && wx < (ex * wy) / ey) inside = !inside;
    }
    return (inside ? -sqrt(d) : sqrt(d)) - r;
  };
};

export function join(...parts: Solid[]): Solid {
  const count = parts.length;
  return (x, y, z) => {
    let d = parts[0](x, y, z);
    for (let i = 1; i < count; i++) d = min(d, parts[i](x, y, z));
    return d;
  };
}

/** Joined like clay, with a soft seam of about k. */
export const melt =
  (k: number, ...parts: Solid[]): Solid =>
  (x, y, z) => {
    let d = parts[0](x, y, z);
    for (let i = 1; i < parts.length; i++) {
      const e = parts[i](x, y, z);
      const h = max(k - abs(d - e), 0) / k;
      d = min(d, e) - (h * h * k) / 4;
    }
    return d;
  };

export const cut =
  (solid: Solid, hole: Solid): Solid =>
  (x, y, z) =>
    max(solid(x, y, z), -hole(x, y, z));

export const move =
  (solid: Solid, mx: number, my: number, mz: number): Solid =>
  (x, y, z) =>
    solid(x - mx, y - my, z - mz);

export const turnX = (solid: Solid, angle: number): Solid => {
  const c = cos(angle);
  const s = sin(angle);
  return (x, y, z) => solid(x, c * y + s * z, c * z - s * y);
};
export const turnY = (solid: Solid, angle: number): Solid => {
  const c = cos(angle);
  const s = sin(angle);
  return (x, y, z) => solid(c * x - s * z, y, s * x + c * z);
};
export const turnZ = (solid: Solid, angle: number): Solid => {
  const c = cos(angle);
  const s = sin(angle);
  return (x, y, z) => solid(c * x + s * y, c * y - s * x, z);
};

const FIELD = 224;
const REACH = 1.2;
const FAR = 1e10;

/** Squared distance to the nearest filled pixel, one row or column at a time. */
function spread(grid: Float64Array, offset: number, stride: number) {
  const f = new Float64Array(FIELD);
  const v = new Uint16Array(FIELD);
  const edge = new Float64Array(FIELD + 1);
  for (let q = 0; q < FIELD; q++) f[q] = grid[offset + q * stride];
  let k = 0;
  edge[0] = -FAR;
  edge[1] = FAR;
  for (let q = 1; q < FIELD; q++) {
    let s: number;
    do {
      const r = v[k];
      s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2;
    } while (s <= edge[k] && --k > -1);
    k++;
    v[k] = q;
    edge[k] = s;
    edge[k + 1] = FAR;
  }
  k = 0;
  for (let q = 0; q < FIELD; q++) {
    while (edge[k + 1] < q) k++;
    const r = v[k];
    grid[offset + q * stride] = f[r] + (q - r) ** 2;
  }
}

/** Cut from a sheet: an SVG path on a 24 by 24 grid, filled, or drawn with a round pen `pen` wide. */
export function sheet(path: string, { pen = 0, z = 0, half = 0.12, r = 0.05 } = {}): Solid {
  const canvas = new OffscreenCanvas(FIELD, FIELD);
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  const scale = FIELD / (REACH * 2) / 12;
  ctx.setTransform(scale, 0, 0, scale, FIELD / 2 - 12 * scale, FIELD / 2 - 12 * scale);
  const shape = new Path2D(path);
  if (pen) {
    ctx.lineWidth = pen;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke(shape);
  } else {
    ctx.fill(shape);
  }

  const { data } = ctx.getImageData(0, 0, FIELD, FIELD);
  const outside = new Float64Array(FIELD * FIELD);
  const inside = new Float64Array(FIELD * FIELD);
  for (let i = 0; i < FIELD * FIELD; i++) {
    const a = data[i * 4 + 3] / 255;
    outside[i] = a === 1 ? 0 : a === 0 ? FAR : max(0, 0.5 - a) ** 2;
    inside[i] = a === 1 ? FAR : a === 0 ? 0 : max(0, a - 0.5) ** 2;
  }
  for (const grid of [outside, inside]) {
    for (let x = 0; x < FIELD; x++) spread(grid, x, FIELD);
    for (let y = 0; y < FIELD; y++) spread(grid, y * FIELD, 1);
  }
  const unit = (REACH * 2) / FIELD;
  let field = new Float32Array(FIELD * FIELD);
  for (let i = 0; i < field.length; i++) field[i] = (sqrt(outside[i]) - sqrt(inside[i])) * unit;
  // Smooth out the pixels, or slanted walls come out ridged.
  for (const stride of [1, FIELD, 1, FIELD]) {
    const soft = field.slice();
    for (let i = stride * 2; i < field.length - stride * 2; i++)
      soft[i] = (field[i - stride * 2] + field[i + stride * 2] + 4 * (field[i - stride] + field[i + stride]) + 6 * field[i]) / 16;
    field = soft;
  }

  return (x, y, depth) => {
    const u = max(0, min(FIELD - 1.001, (x + REACH) / unit - 0.5));
    const v = max(0, min(FIELD - 1.001, (REACH - y) / unit - 0.5));
    const i = u | 0;
    const j = v | 0;
    const s = u - i;
    const t = v - j;
    const at = j * FIELD + i;
    const flat =
      (field[at] * (1 - s) + field[at + 1] * s) * (1 - t) +
      (field[at + FIELD] * (1 - s) + field[at + FIELD + 1] * s) * t;
    const a = flat + r;
    const b = abs(depth - z) - half + r;
    return hypot(max(a, 0), max(b, 0)) + min(max(a, b), 0) - r;
  };
}
