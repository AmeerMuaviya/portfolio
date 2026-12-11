import { clamp, INK, lerp, type Scene, smooth } from "./scene";
import { type Pen, penSeed, type Point, strokes, trace } from "./sketch";

/* Dealverse: two people pass the papers of a property transfer between them. When the last
   one has changed hands the deal is registered, and they shake on it. */

type Ctx = CanvasRenderingContext2D;

const PAPERS = ["FICA documents", "Bond approval", "Transfer duty"];
const PASS = 1.45;
const SHAKE = 4.6;
const SKIN = "#121212";
const INKED = "#141414";
const LINE = 0.05;

/** A finger: a rounded tube along a curve, outlined. */
function finger(ctx: Ctx, points: readonly Point[], width: number, pen: Pen, id: number) {
  for (const [w, colour] of [[width, INK], [width - LINE * 2, SKIN]] as const) {
    ctx.beginPath();
    trace(ctx, points, pen, id);
    ctx.lineWidth = w;
    ctx.strokeStyle = colour;
    ctx.stroke();
  }
}

// One unit is the height of a palm. The hand points right, thumb up, knuckles at 0, 0.
const FINGERS = [
  { y: 0.37, reach: 0.86, width: 0.25 },
  { y: 0.14, reach: 1.14, width: 0.28 },
  { y: -0.11, reach: 1.22, width: 0.29 },
  { y: -0.35, reach: 1.06, width: 0.29 },
];

/** Sleeve, palm and fingers. `curl` bends the fingers round whatever they hold. */
function hand(ctx: Ctx, curl: number, solid: boolean, pen: Pen) {
  FINGERS.forEach(({ y, reach, width }, i) => {
    const bend = curl * (0.2 + i * 0.03);
    finger(
      ctx,
      [[-0.35, y * 0.95], [reach * 0.42, y - 0.03], [reach * 0.76, y + bend * 0.35], [reach * (1 - curl * 0.1), y + bend]],
      width,
      pen,
      i * 7,
    );
  });

  // The back of the hand covers where the fingers begin.
  const top: Point[] = [[-1.2, -0.31], [-0.95, -0.36], [-0.5, -0.5], [-0.12, -0.5]];
  const bottom: Point[] = [[-0.08, 0.5], [-0.5, 0.53], [-0.9, 0.42], [-1.2, 0.36]];
  ctx.fillStyle = SKIN;
  ctx.beginPath();
  ctx.moveTo(-1.2, -0.31);
  ctx.quadraticCurveTo(-0.6, -0.5, -0.1, -0.48);
  ctx.quadraticCurveTo(0.12, 0, -0.06, 0.48);
  ctx.quadraticCurveTo(-0.7, 0.52, -1.2, 0.36);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = LINE;
  ctx.beginPath();
  trace(ctx, top, pen, 40);
  trace(ctx, bottom, pen, 46);
  // Knuckles.
  for (const { y } of FINGERS) trace(ctx, [[-0.1, y - 0.07], [-0.03, y], [-0.1, y + 0.07]], pen, 60 + y * 10);
  ctx.stroke();

  // Cuff, then sleeve.
  const sleeve: Point[] = [[-1.5, -0.6], [-9, -1.05], [-9, 1.2], [-1.5, 0.64]];
  ctx.beginPath();
  sleeve.forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.closePath();
  ctx.fillStyle = solid ? INK : SKIN;
  ctx.fill();
  strokes(ctx, [[...sleeve, sleeve[0]]], pen);
  if (!solid) {
    const hatch: Point[][] = [];
    for (let x = -1.85; x > -8.8; x -= 0.34) hatch.push([[x, -0.5 + x * 0.05], [x - 0.42, 0.62 - x * 0.06]]);
    ctx.lineWidth = LINE * 0.6;
    strokes(ctx, hatch, pen);
    ctx.lineWidth = LINE;
  }
  ctx.beginPath();
  ctx.roundRect(-1.56, -0.47, 0.42, 0.98, 0.08);
  ctx.fillStyle = solid ? SKIN : INK;
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-1.35, 0.3, 0.045, 0, 7);
  ctx.fillStyle = solid ? INK : INKED;
  ctx.fill();
}

function thumb(ctx: Ctx, grip: number, pen: Pen) {
  const tip: Point = [lerp(0.5, 0.42, grip), lerp(-0.86, -0.42, grip)];
  finger(ctx, [[-0.72, -0.2], [-0.36, -0.5], [0.05, lerp(-0.72, -0.5, grip)], tip], 0.31, pen, 80);
  // The base of the thumb runs on into the hand.
  ctx.fillStyle = SKIN;
  ctx.beginPath();
  ctx.ellipse(-0.7, -0.17, 0.3, 0.17, -0.5, 0, 7);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = LINE * 0.7;
  ctx.beginPath();
  trace(ctx, [[tip[0] - 0.05, tip[1] - 0.07], [tip[0] + 0.06, tip[1] - 0.03], [tip[0] + 0.07, tip[1] + 0.06]], pen, 90);
  ctx.stroke();
}

function paper(ctx: Ctx, title: string, display: string, pen: Pen) {
  const w = 1.32;
  const h = 1.75;
  ctx.fillStyle = "#f1f1ee";
  ctx.beginPath();
  ctx.moveTo(-w, -h);
  ctx.lineTo(w - 0.42, -h);
  ctx.lineTo(w, -h + 0.42);
  ctx.lineTo(w, h);
  ctx.lineTo(-w, h);
  ctx.fill();
  ctx.strokeStyle = INKED;
  ctx.lineWidth = 0.035;
  strokes(ctx, [[[w - 0.42, -h], [w - 0.42, -h + 0.42], [w, -h + 0.42]]], pen);
  ctx.fillStyle = INKED;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  // Type is set at a readable size and scaled, because canvas rounds tiny fonts.
  ctx.save();
  ctx.translate(-w + 0.24, -h + 0.92);
  ctx.scale(0.01, 0.01);
  ctx.font = `400 52px ${display}`;
  ctx.fillText(title, 0, 0);
  ctx.restore();
  const lines: Point[][] = [-0.5, -0.22, 0.06, 0.34].map((y, i) => [[-w + 0.24, y], [w - (i === 3 ? 1.1 : 0.26), y]]);
  strokes(ctx, lines, pen);
  // Signed at the bottom.
  ctx.beginPath();
  ctx.lineWidth = 0.045;
  trace(ctx, [[-0.2, 1.2], [0, 0.8], [0.1, 1.3], [0.28, 0.92], [0.36, 1.24], [0.54, 1], [0.62, 1.2], [1, 1.06]], pen, 30);
  ctx.stroke();
  ctx.lineWidth = 0.025;
  strokes(ctx, [[[-0.3, 1.38], [1.06, 1.38]]], pen);
}

/** The arm from the right fades into the card instead of stopping at the drawing's edge. */
function soften(ctx: Ctx, w: number, h: number) {
  const fade = ctx.createLinearGradient(w * 0.86, 0, w, 0);
  fade.addColorStop(0, "rgba(0, 0, 0, 0)");
  fade.addColorStop(1, "#000");
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillStyle = fade;
  ctx.fillRect(w * 0.86, 0, w * 0.14, h);
  ctx.globalCompositeOperation = "source-over";
}

// The clasped hands, on a 24 by 24 grid. Outline from Lucide (lucide.dev, ISC licence).
const LEFT = ["m11 17 2 2a1 1 0 1 0 3-3", "M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3", "M3 4h8"];
const RIGHT = [
  "m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4",
  "m21 3 1 11h-2",
];

/** One side of the handshake: the drawn hand, and a sleeve that runs off the drawing. */
function clasp(ctx: Ctx, lines: readonly string[], side: number, pen: Pen) {
  const cuff: Point[] = side < 0 ? [[3, 2.6], [2, 14.4], [0.2, 14.5], [1.2, 2.3]] : [[21, 2.6], [22, 14.4], [23.8, 14.5], [22.8, 2.3]];
  const sleeve: Point[] = side < 0 ? [[1.3, 1.5], [0.1, 15.4], [-40, 22], [-40, -1]] : [[22.7, 1.5], [23.9, 15.4], [64, 22], [64, -1]];
  ctx.lineWidth = 0.62;
  ctx.strokeStyle = INK;
  for (const line of lines) ctx.stroke(new Path2D(line));
  for (const [points, fill] of [[sleeve, side < 0 ? SKIN : INK], [cuff, side < 0 ? INK : SKIN]] as const) {
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 0.45;
    strokes(ctx, [[...points, points[0]]], { seed: pen.seed, wander: 0.07 });
    if (points !== sleeve || side > 0) continue;
    ctx.lineWidth = 0.3;
    strokes(ctx, Array.from({ length: 14 }, (_, i): Point[] => [[-0.6 - i * 2.8, 1.6 - i * 0.16], [-2.6 - i * 2.8, 15.7 + i * 0.46]]), { seed: pen.seed, wander: 0.07 });
  }
}

export function handshake(): Scene {
  let stage = 0;
  // The first paper is already on its way.
  let clock = 0.22;
  const next = () => {
    stage = (stage + 1) % (PAPERS.length + 1);
    clock = 0;
  };

  return {
    press: next,
    draw(ctx, { w, h, t, dt, progress, px, py, force, still, display }) {
      if (still) {
        stage = PAPERS.length;
        clock = 2.6;
      } else if (progress > 0.2) {
        clock += dt;
        if (clock > (stage < PAPERS.length ? PASS : SHAKE)) next();
      }

      const u = Math.min(w * 0.118, h * 0.17);
      const pen: Pen = { seed: penSeed(t, still), wander: 0.012 };
      const x = w / 2 + (px / w - 0.5) * 14 * force;
      const y = h * 0.55 + (py / h - 0.5) * 12 * force;
      // Far enough out that a hand and its paper are off the drawing.
      const away = w / 2 / u + 2.2;

      // side -1 comes from the left, 1 from the right.
      const place = (side: number, dx: number, dy: number, tilt: number, draw: () => void) => {
        ctx.save();
        ctx.translate(x + side * dx * u, y + dy * u);
        ctx.scale(-side * u, u);
        ctx.rotate(tilt);
        draw();
        ctx.restore();
      };

      if (stage < PAPERS.length) {
        const k = clock / PASS;
        const giver = stage % 2 === 0 ? -1 : 1;
        const gives = k < 0.5 ? 1 - smooth(k / 0.34) : smooth((k - 0.58) / 0.34);
        const takes = k < 0.58 ? 1 - smooth((k - 0.1) / 0.36) : smooth((k - 0.66) / 0.34);
        const carrier = k < 0.58 ? giver : -giver;
        const carried = k < 0.58 ? gives : takes;
        const grips = [smooth((0.58 - k) / 0.07), smooth((k - 0.45) / 0.07)];
        const hands = [
          { side: giver, off: gives * away, grip: grips[0] },
          { side: -giver, off: takes * away, grip: grips[1] },
        ];
        const tilt = -0.1;
        for (const { side, off, grip } of hands) {
          place(side, 1.5 + off, 0.25 + off * 0.1, tilt, () => hand(ctx, grip * 0.3, side > 0, pen));
        }
        ctx.save();
        ctx.translate(x + carrier * carried * away * u, y + carried * away * 0.1 * u);
        ctx.rotate(carrier * carried * 0.12);
        ctx.scale(u, u);
        paper(ctx, PAPERS[stage], display, pen);
        ctx.restore();
        for (const { side, off, grip } of hands) {
          place(side, 1.5 + off, 0.25 + off * 0.1, tilt, () => thumb(ctx, grip, pen));
        }
        soften(ctx, w, h);
        return;
      }

      // The deal is done: the hands meet, then shake.
      const meet = smooth(clock / 0.4);
      const leave = still ? 0 : smooth((clock - SHAKE + 0.4) / 0.4);
      const off = (1 - meet + leave) * away;
      const since = Math.max(0, clock - 0.4);
      const pump = still ? 0 : Math.sin(since * 13) * Math.exp(-since * 1.5) * 0.3;
      const size = u * 0.155;
      for (const [side, lines] of [[-1, LEFT], [1, RIGHT]] as const) {
        ctx.save();
        ctx.translate(x + side * off * u, y + pump * u);
        ctx.scale(size, size);
        ctx.translate(-12, -11);
        clasp(ctx, lines, side, pen);
        ctx.restore();
      }
      soften(ctx, w, h);

      const said = clamp((clock - 0.42) / 0.16) * (1 - leave);
      if (said <= 0) return;
      ctx.globalAlpha = said;
      ctx.strokeStyle = INK;
      ctx.lineWidth = Math.max(2, u * 0.045);
      const burst: Point[][] = [-2, -1, 0, 1, 2].map((i) => {
        const a = -Math.PI / 2 + i * 0.28;
        const near = 1.75 * u;
        const far = (1.75 + 0.42 * smooth(since * 5)) * u;
        return [[x + Math.cos(a) * near, y + Math.sin(a) * near], [x + Math.cos(a) * far, y + Math.sin(a) * far]];
      });
      strokes(ctx, burst, { seed: pen.seed, wander: 1.2 });
      const type = u * 1.05;
      ctx.font = `400 ${type * lerp(1.25, 1, said)}px ${display}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = INK;
      ctx.fillText("Registered", x, y - u * 2.35);
      ctx.globalAlpha = 1;
    },
  };
}
