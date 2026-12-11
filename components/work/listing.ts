import { clamp, INK, ink, lerp, type Scene, smooth, SOFT, TAU } from "./scene";
import { type Pen, penSeed, type Point, strokes, trace } from "./sketch";

/* Propverse: one property on its way through the platform. Each module does its part in
   turn: it is listed, published on three portals, sent out on WhatsApp, buyers come to see
   it, and the deal closes. */

type Ctx = CanvasRenderingContext2D;

const MODULES = ["Listings", "Portals", "WhatsApp", "Leads", "Deals"];
const STEP = 1.5;
const REST = 4.5;
const DARK = "#131313";
const PAPER = "#f1f1ee";
const LINE = 0.055;
const GROUND = 5.8;

/** Grows past its size and settles, like something put down with a little weight. */
const settle = (v: number) => {
  const x = clamp(v);
  return 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2;
};

function shape(ctx: Ctx, points: readonly Point[], fill: string, pen: Pen) {
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  strokes(ctx, [[...points, points[0]]], pen);
}

/** Type is set large and scaled down, because canvas rounds tiny font sizes. */
function words(ctx: Ctx, value: string, x: number, y: number, size: number, font: string, colour: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 100, size / 100);
  ctx.font = `400 100px ${font}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = colour;
  ctx.fillText(value, 0, 0);
  ctx.restore();
}

/** Something appearing from a point: scaled up from it, gone at 0. */
function appear(ctx: Ctx, k: number, x: number, y: number, draw: () => void) {
  if (k <= 0) return;
  const s = settle(k);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.translate(-x, -y);
  ctx.globalAlpha *= Math.min(1, k * 4);
  draw();
  ctx.restore();
}

function home(ctx: Ctx, lit: number, pen: Pen) {
  ctx.strokeStyle = INK;
  shape(ctx, [[3.75, 2.5], [3.75, 1.45], [4.25, 1.45], [4.25, 2.9]], DARK, pen);
  ctx.fillStyle = PAPER;
  ctx.fillRect(0.95, 3.1, 3.8, GROUND - 3.1);
  shape(ctx, [[0.35, 3.4], [2.85, 1.2], [5.35, 3.4], [4.95, 3.65], [0.75, 3.65]], DARK, pen);
  // Roof tiles, a few quick marks.
  ctx.lineWidth = LINE * 0.6;
  strokes(
    ctx,
    [
      [[2.3, 2.15], [2.6, 2.15]],
      [[2.95, 2.15], [3.3, 2.15]],
      [[1.6, 2.75], [2, 2.75]],
      [[2.4, 2.75], [2.8, 2.75]],
      [[3.2, 2.75], [3.6, 2.75]],
      [[1.2, 3.25], [1.6, 3.25]],
      [[2.1, 3.25], [2.5, 3.25]],
      [[3, 3.25], [3.4, 3.25]],
      [[3.9, 3.25], [4.3, 3.25]],
    ],
    pen,
  );
  ctx.lineWidth = LINE;
  ctx.strokeStyle = DARK;
  // Door, with a handle.
  shape(ctx, [[2.45, GROUND], [2.45, 4.35], [3.25, 4.35], [3.25, GROUND]], DARK, pen);
  ctx.fillStyle = PAPER;
  ctx.beginPath();
  ctx.arc(3.08, 5.1, 0.06, 0, TAU);
  ctx.fill();
  for (const x of [1.3, 3.6]) {
    ctx.fillStyle = DARK;
    ctx.fillRect(x, 4.3, 0.8, 0.8);
    // The lights come on once somebody lives there.
    ctx.fillStyle = `rgba(241, 241, 238, ${lit})`;
    ctx.fillRect(x + 0.07, 4.37, 0.66, 0.66);
    ctx.strokeStyle = lit > 0.5 ? DARK : PAPER;
    ctx.lineWidth = LINE * 0.8;
    strokes(ctx, [[[x + 0.4, 4.36], [x + 0.4, 5.04]], [[x + 0.07, 4.7], [x + 0.73, 4.7]]], pen);
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = LINE;
}

/** The little house that stands for the listing wherever it is published. */
function icon(ctx: Ctx, x: number, y: number, s: number, colour: string) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  for (const [a, b] of [[0, 0.5], [0.5, 0.05], [1, 0.5], [0.84, 0.5], [0.84, 0.95], [0.6, 0.95], [0.6, 0.62], [0.4, 0.62], [0.4, 0.95], [0.16, 0.95], [0.16, 0.5]]) {
    ctx.lineTo(x + a * s, y + b * s);
  }
  ctx.fill();
}

function screen(ctx: Ctx, x: number, y: number, layout: number, pen: Pen) {
  shape(ctx, [[x, y], [x + 1.35, y], [x + 1.35, y + 1], [x, y + 1]], PAPER, pen);
  ctx.fillStyle = DARK;
  ctx.fillRect(x + 0.04, y + 0.04, 1.27, 0.17);
  ctx.fillStyle = PAPER;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(x + 0.14 + i * 0.12, y + 0.125, 0.035, 0, TAU);
    ctx.fill();
  }
  // Every portal lays the listing out its own way.
  const side = layout === 2 ? 0.7 : 0.12;
  icon(ctx, x + (layout === 1 ? 0.42 : side), y + 0.26, layout === 1 ? 0.5 : 0.54, DARK);
  ctx.strokeStyle = DARK;
  ctx.lineWidth = LINE * 0.9;
  if (layout === 1) strokes(ctx, [[[x + 0.3, y + 0.86], [x + 1.05, y + 0.86]]], pen);
  else {
    const from = x + (layout === 2 ? 0.13 : 0.8);
    strokes(ctx, [0.4, 0.56, 0.72].map((dy, i): Point[] => [[from, y + dy], [from + (i === 2 ? 0.26 : 0.42), y + dy]]), pen);
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = LINE;
}

function person(ctx: Ctx, x: number, y: number, tall: number, solid: boolean, pen: Pen) {
  ctx.fillStyle = solid ? PAPER : DARK;
  ctx.beginPath();
  ctx.moveTo(x - 0.3 * tall, y);
  ctx.bezierCurveTo(x - 0.36 * tall, y - 1.05 * tall, x - 0.24 * tall, y - 1.12 * tall, x, y - 1.12 * tall);
  ctx.bezierCurveTo(x + 0.24 * tall, y - 1.12 * tall, x + 0.36 * tall, y - 1.05 * tall, x + 0.3 * tall, y);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y - 1.42 * tall, 0.23 * tall, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  trace(ctx, Array.from({ length: 10 }, (_, i): Point => [x + Math.cos((i / 9) * TAU) * 0.23 * tall, y - 1.42 * tall + Math.sin((i / 9) * TAU) * 0.23 * tall]), pen, 5);
  ctx.stroke();
}

export function listing(): Scene {
  let at = 0;
  let clock = 0.1;
  const next = () => {
    at = at === MODULES.length - 1 ? 0 : at + 1;
    clock = 0;
  };

  return {
    press: next,
    draw(ctx, { w, h, t, dt, progress, px, py, force, still, display, text }) {
      if (still) {
        at = MODULES.length - 1;
        clock = 2;
      } else if (progress > 0.2) {
        clock += dt;
        if (clock > (at === MODULES.length - 1 ? REST : STEP)) next();
      }
      const pen: Pen = { seed: penSeed(t, still), wander: 0.012 };
      const u = Math.min(w / 10.7, h / 7.7);
      const label = clamp(w * 0.021, 15, 21);
      // How long ago each module started. Everything but the house leaves before a new round.
      const age = (i: number) => (i < at ? 99 : i === at ? clock : -1);
      const leave = at === MODULES.length - 1 && !still ? 1 - smooth((clock - REST + 0.35) / 0.35) : 1;

      ctx.save();
      ctx.translate((w - u * 10) / 2 + (px / w - 0.5) * 10 * force, (h - u * 7.2) / 2 + (py / h - 0.5) * 8 * force);
      ctx.scale(u, u);
      ctx.lineWidth = LINE;
      ctx.strokeStyle = INK;

      const sold = smooth((age(4) - 0.25) / 0.2) * leave;
      home(ctx, sold, pen);
      strokes(ctx, [[[0, GROUND], [3.2, GROUND + 0.01], [6.6, GROUND - 0.01], [10, GROUND]]], pen);

      ctx.globalAlpha = leave;

      // Portals: the listing goes out to three screens, one after the other.
      [5.5, 7.05, 8.6].forEach((x, i) => {
        const k = (age(1) - i * 0.28) / 0.3;
        if (k <= 0) return;
        if (i === 0) {
          ctx.save();
          ctx.lineWidth = LINE * 0.8;
          ctx.strokeStyle = ink(0.7);
          ctx.setLineDash([0.1, 0.14]);
          ctx.beginPath();
          ctx.moveTo(4.05, 1.3);
          ctx.quadraticCurveTo(4.25, 0.65, lerp(4.2, 5.35, smooth(k)), 0.65);
          ctx.stroke();
          ctx.restore();
        }
        appear(ctx, k - 0.5, x + 0.67, 0.6, () => screen(ctx, x, 0.15, i, pen));
      });

      // WhatsApp: the same listing goes out as a message, and is read.
      appear(ctx, age(2) / 0.3, 7.5, 3.2, () => {
        ctx.beginPath();
        ctx.roundRect(7.5, 1.75, 2.45, 1.35, 0.26);
        ctx.fillStyle = DARK;
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(7.78, 3.08);
        ctx.lineTo(7.45, 3.5);
        ctx.lineTo(8.2, 3.1);
        ctx.fill();
        ctx.stroke();
        icon(ctx, 7.72, 1.98, 0.8, INK);
        strokes(ctx, [[[8.75, 2.15], [9.65, 2.15]], [[8.75, 2.43], [9.45, 2.43]]], pen);
        const read = clamp((age(2) - 0.6) / 0.25);
        ctx.lineWidth = LINE * 1.15;
        strokes(ctx, [[[9.08, 2.78], [9.2, 2.9], [9.44, 2.64]], [[9.32, 2.86], [9.36, 2.9], [9.62, 2.64]]], pen, read);
        ctx.lineWidth = LINE;
      });

      // Listings: the board goes up in the garden. Deals: it turns over to sold.
      const planted = settle(age(0) / 0.35);
      if (age(0) > 0) {
        ctx.save();
        ctx.translate(0, (1 - planted) * -1.6);
        ctx.lineWidth = LINE * 2.2;
        strokes(ctx, [[[6.1, 3.5], [6.1, GROUND]]], pen);
        ctx.lineWidth = LINE;
        const turn = still ? 1 : clamp((age(4) - 0.1) / 0.3);
        ctx.translate(6.1, 4.2);
        ctx.scale(Math.max(0.04, Math.abs(Math.cos(turn * Math.PI))), 1);
        const done = turn > 0.5;
        shape(ctx, [[-0.92, -0.5], [0.92, -0.5], [0.92, 0.5], [-0.92, 0.5]], done ? DARK : PAPER, pen);
        words(ctx, done ? "Sold" : "For sale", 0, 0.05, done ? 0.82 : 0.62, display, done ? INK : DARK);
        ctx.restore();
      }

      // Leads: buyers walk up to the board.
      [[7.65, 1.02, 1], [8.5, 0.92, 0], [9.35, 1.06, 1]].forEach(([x, tall, solid], i) => {
        const k = clamp((age(3) - i * 0.18) / 0.65);
        if (k <= 0) return;
        const step = Math.abs(Math.sin(k * Math.PI * 3)) * 0.12;
        const cheer = still || age(4) < 0.35 ? 0 : Math.abs(Math.sin((age(4) - 0.35) * 8 + i)) * Math.exp(-(age(4) - 0.35) * 2) * 0.3;
        ctx.globalAlpha = leave * Math.min(1, k * 3);
        person(ctx, lerp(x + 2.2, x, smooth(k)), GROUND - step - cheer, tall, solid === 1, pen);
      });
      ctx.restore();

      // The modules, with the one at work now.
      ctx.globalAlpha = 1;
      ctx.textBaseline = "alphabetic";
      ctx.textAlign = "center";
      ctx.font = `500 ${label}px ${text}`;
      const y = (h - u * 7.2) / 2 + u * 6.85;
      const wide = Math.min(w * 0.94, u * 10);
      MODULES.forEach((name, i) => {
        const x = w / 2 + ((i - 2) * wide) / 5;
        ctx.fillStyle = i === at || still ? INK : SOFT;
        ctx.fillText(name, x, y);
        if (i !== at || still) return;
        const half = (ctx.measureText(name).width / 2) * smooth(clock / 0.25);
        ctx.fillRect(x - half, y + label * 0.45, half * 2, 2);
      });
    },
  };
}
