import { clamp, noise } from "./scene";

type Ctx = CanvasRenderingContext2D;
export type Point = readonly [x: number, y: number];

/** The pen: which redraw this is, and how far the hand wanders, in units of the drawing. */
export type Pen = { seed: number; wander: number };

/** A new seed a few times a second, so lines look drawn by hand over and over. */
export const penSeed = (t: number, still: boolean) => (still ? 1 : Math.floor(t * 5) % 4);

const shake = ({ seed, wander }: Pen, n: number) => (noise(seed * 17.3 + n * 3.7) - 0.5) * 2 * wander;

/** A curve through the points, never quite the same twice. */
export function trace(ctx: Ctx, points: readonly Point[], pen: Pen, id = 0) {
  const p = points.map(([x, y], i): Point => [x + shake(pen, id + i), y + shake(pen, id + i + 50)]);
  ctx.moveTo(p[0][0], p[0][1]);
  for (let i = 1; i < p.length - 1; i++) {
    const end = i === p.length - 2 ? p[i + 1] : [(p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2];
    ctx.quadraticCurveTo(p[i][0], p[i][1], end[0], end[1]);
  }
  if (p.length === 2) ctx.lineTo(p[1][0], p[1][1]);
}

/** Straight strokes that overshoot a little, drawn up to `shown` (0 to 1). */
export function strokes(ctx: Ctx, lines: readonly (readonly Point[])[], pen: Pen, shown = 1) {
  ctx.beginPath();
  lines.forEach((line, n) => {
    // One stroke follows the other, as a hand would draw them.
    let left = clamp(shown * (lines.length + 1) - n) * (line.length - 1);
    if (left <= 0) return;
    const at = (i: number): Point => [
      line[i][0] + shake(pen, n * 11 + i),
      line[i][1] + shake(pen, n * 11 + i + 50),
    ];
    ctx.moveTo(...at(0));
    for (let i = 1; i < line.length && left > 0; i++, left--) {
      const a = at(i - 1);
      const b = at(i);
      const k = Math.min(1, left);
      ctx.lineTo(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k);
    }
  });
  ctx.stroke();
}
