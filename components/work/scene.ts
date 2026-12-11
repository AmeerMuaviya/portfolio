export const INK = "#f4f4f2";
export const SOFT = "#a6a6a2";

export type Env = {
  w: number;
  h: number;
  /** Seconds since the drawing first came into view. */
  t: number;
  dt: number;
  /** 0 as the drawing enters the screen, 1 once it is well in view. */
  progress: number;
  /** Eased pointer position, and how present the pointer is (0 to 1). */
  px: number;
  py: number;
  force: number;
  /** Reduced motion: draw one finished frame. */
  still: boolean;
  display: string;
  text: string;
};

export type Scene = {
  draw: (ctx: CanvasRenderingContext2D, env: Env) => void;
  press?: (x: number, y: number) => void;
};

export const TAU = Math.PI * 2;
export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (v: number) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};
/** Repeatable pseudo-random number from 0 to 1. */
export const noise = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const ink = (alpha: number) => `rgba(244, 244, 242, ${clamp(alpha).toFixed(3)})`;

type Spot = { x: number; y: number };

/** Push overlapping items apart until each has w by h of its own, keeping the loose order. */
export function spread(spots: Spot[], w: number, h: number, keep: (spot: Spot) => void) {
  for (let round = 0; round < 90; round++) {
    let moved = false;
    for (let i = 0; i < spots.length; i++) {
      for (let j = i + 1; j < spots.length; j++) {
        const a = spots[i];
        const b = spots[j];
        const gapX = w - Math.abs(a.x - b.x);
        const gapY = h - Math.abs(a.y - b.y);
        if (gapX <= 0 || gapY <= 0) continue;
        moved = true;
        // Separate along whichever way is shorter.
        if (gapX / w < gapY / h) {
          const push = (gapX / 2) * (a.x < b.x ? -0.6 : 0.6);
          a.x += push;
          b.x -= push;
        } else {
          const push = (gapY / 2) * (a.y < b.y ? -0.6 : 0.6);
          a.y += push;
          b.y -= push;
        }
      }
    }
    spots.forEach(keep);
    if (!moved) break;
  }
  return spots;
}
