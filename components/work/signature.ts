import { clamp, INK, ink, lerp, noise, type Scene, smooth, SOFT, TAU } from "./scene";

type Point = { x: number; y: number };

export type SignatureScene = Scene & {
  inBounds: (x: number, y: number) => boolean;
  begin: (x: number, y: number) => boolean;
  extend: (x: number, y: number) => void;
  /** The pen is lifted. The strokes stay: a signature is made of several. */
  finish: () => boolean;
  /** The visitor has stopped signing: seal what is there, or drop a stray tap. */
  seal: () => boolean;
  reset: () => void;
  setText: (text: string) => void;
};

// A signature in pen order, in units of 1/100 of its width.
const PEN: ReadonlyArray<readonly [number, number]> = [
  [3, 37], [10, 24], [19, 7], [25, 1], [26, 8], [25, 22], [27, 36], [24, 29], [15, 23], [9, 22],
  [17, 20], [30, 21], [35, 23], [35, 34], [36, 27], [40, 21], [42, 25], [42, 34], [44, 26], [48, 21],
  [50, 26], [50, 33], [54, 32], [59, 26], [57, 21], [53, 26], [55, 33], [60, 32], [65, 26], [63, 21],
  [59, 26], [61, 33], [67, 31], [71, 22], [72, 19], [73, 23], [78, 22], [77, 30], [81, 33], [90, 27],
  [101, 14], [99, 9], [88, 22], [62, 40], [36, 46], [40, 49], [72, 44], [112, 35],
];

function curve(points: ReadonlyArray<readonly [number, number]>, steps = 10): Point[] {
  const out: Point[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const at = (k: 0 | 1) =>
        0.5 *
        (2 * p1[k] +
          (p2[k] - p0[k]) * t +
          (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t +
          (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t);
      out.push({ x: at(0), y: at(1) });
    }
  }
  return out;
}

const sample = curve(PEN);

function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

export function createSignature(text: string): SignatureScene {
  let own: Point[][] = [];
  let drawing = false;
  let clock = 0;
  let sealAge = 0;
  let sealed = false;
  let signedText = text;
  let currentText = text;
  let damage = 0;
  let size = { w: 0, h: 0 };

  const layout = (w: number, h: number) => {
    const phone = w < 520;
    const width = phone ? w * 0.56 : Math.min(w * 0.47, h * 1.15);
    const left = phone ? w * 0.08 : w * 0.5 - width * 0.72;
    const line = h * (phone ? 0.6 : 0.7);
    const radius = phone ? Math.min(w * 0.15, h * 0.16) : Math.min(h * 0.22, w * 0.1);
    return {
      width,
      left,
      line,
      radius,
      sealX: phone ? w * 0.82 : left + width * 1.42,
      sealY: line - radius * 0.8,
    };
  };

  const bounds = (w: number, h: number) => {
    const { width, left, line } = layout(w, h);
    return {
      minX: left - width * 0.04,
      maxX: left + width * 1.1,
      minY: Math.max(h * 0.24, line - width * 0.42),
      maxY: Math.min(h - 70, line + width * 0.1 + 12),
    };
  };

  const clampToBounds = (x: number, y: number) => {
    if (!size.w || !size.h) return { x, y };
    const b = bounds(size.w, size.h);
    return {
      x: Math.max(b.minX, Math.min(b.maxX, x)),
      y: Math.max(b.minY, Math.min(b.maxY, y)),
    };
  };

  // Pen strokes get thinner the faster the pen moves.
  const stroke = (ctx: CanvasRenderingContext2D, points: Point[], count: number, weight: number) => {
    let width = weight * 0.7;
    ctx.strokeStyle = INK;
    for (let i = 1; i < count; i++) {
      const a = points[i - 1];
      const b = points[i];
      const speed = Math.hypot(b.x - a.x, b.y - a.y) / weight;
      const downstroke = b.y > a.y ? 1.25 : 0.8;
      width = lerp(width, weight * clamp(1.25 - speed * 0.16, 0.35, 1.2) * downstroke, 0.22);
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    if (count === 1) {
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(points[0].x, points[0].y, weight / 2, 0, TAU);
      ctx.fill();
    }
  };

  // An engraved rosette whose shape comes from the wording and the signature together.
  const seal = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, t: number, grow: number) => {
    const seed = hash(signedText + own.map((s) => `${s.length}:${Math.round(s[0].x)}`).join());
    const petals = 7 + (seed % 7);
    const weave = 3 + ((seed >> 5) % 4);
    const layers = 11;
    for (let layer = 0; layer < layers; layer++) {
      const drift = damage * r * (0.25 + noise(layer + 3) * 0.9);
      const angle = noise(layer + 20) * TAU;
      ctx.save();
      ctx.translate(x + Math.cos(angle) * drift, y + Math.sin(angle) * drift + damage * damage * r * 0.25);
      ctx.rotate(t * 0.05 * (layer % 2 ? 1 : -1) + damage * (noise(layer + 9) - 0.5) * 2.2);
      ctx.strokeStyle = ink((0.85 - layer * 0.04) * (1 - damage * 0.45));
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      const whole = 1 - damage * (0.35 + noise(layer + 40) * 0.4);
      const steps = 220;
      const end = Math.round(steps * whole * smooth(grow * 1.5 - layer * 0.045));
      for (let i = 0; i <= end; i++) {
        const a = (i / steps) * TAU;
        const wave = Math.sin(a * petals + layer * 0.57) * 0.13 + Math.sin(a * petals * weave - layer * 0.8) * 0.045;
        const rr = r * (0.36 + layer * 0.052 + wave * (0.5 + layer * 0.06));
        if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
        else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.stroke();
      ctx.restore();
    }
  };

  return {
    inBounds(x, y) {
      if (!size.w || !size.h) return false;
      const b = bounds(size.w, size.h);
      return x >= b.minX && x <= b.maxX && y >= b.minY && y <= b.maxY;
    },
    begin(x, y) {
      if (!size.w || !size.h) return false;
      const b = bounds(size.w, size.h);
      if (x < b.minX || x > b.maxX || y < b.minY || y > b.maxY) return false;
      // A new stroke adds to the signature. Until it is finished again, it is not sealed.
      drawing = true;
      sealed = false;
      sealAge = 0;
      signedText = currentText;
      own.push([{ x, y }]);
      return true;
    },
    extend(x, y) {
      const last = own[own.length - 1];
      if (!drawing || !last) return;
      const target = clampToBounds(x, y);
      const prev = last[last.length - 1];
      // Ease towards the pointer so the line comes out smooth, then fill in the gap.
      const tx = lerp(prev.x, target.x, 0.6);
      const ty = lerp(prev.y, target.y, 0.6);
      const steps = Math.max(1, Math.ceil(Math.hypot(tx - prev.x, ty - prev.y) / 5));
      for (let i = 1; i <= steps; i++) {
        last.push({ x: lerp(prev.x, tx, i / steps), y: lerp(prev.y, ty, i / steps) });
      }
    },
    finish() {
      drawing = false;
      return own.length > 0;
    },
    seal() {
      if (drawing) return false;
      if (own.reduce((n, s) => n + s.length, 0) < 12) {
        own = [];
        clock = 0;
        return false;
      }
      sealed = true;
      sealAge = 0;
      return true;
    },
    reset() {
      own = [];
      drawing = false;
      sealed = false;
      sealAge = 0;
      clock = 0;
      signedText = currentText;
    },
    setText(next) {
      currentText = next;
    },
    draw(ctx, { w, h, t, dt, progress, still, text: font }) {
      size = { w, h };
      const { width, left, line, radius, sealX, sealY } = layout(w, h);
      const b = bounds(w, h);
      const weight = Math.max(4, width * 0.0125);
      if (still) clock = 10;
      else if (progress > 0.2) clock += dt;

      ctx.strokeStyle = ink(0.28);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(left - width * 0.04, line);
      ctx.lineTo(left + width * 1.1, line);
      ctx.stroke();

      if (own.length === 0) {
        const unit = width / 100;
        const points = sample.map((p) => ({ x: left + p.x * unit, y: line + (p.y - 38) * unit }));
        const written = smooth(clock / 1.25);
        if (written > 0) stroke(ctx, points, Math.max(1, Math.ceil(points.length * written)), weight);
        if (written >= 1 && !sealed) {
          sealed = true;
          sealAge = 0;
        }
      } else {
        ctx.save();
        ctx.beginPath();
        ctx.rect(b.minX, b.minY, b.maxX - b.minX, b.maxY - b.minY);
        ctx.clip();
        for (const points of own) stroke(ctx, points, points.length, weight);
        ctx.restore();
      }

      const broken = currentText === signedText ? 0 : 1;
      damage = still ? broken : damage + (broken - damage) * (1 - Math.exp(-dt * (broken ? 5 : 8)));
      if (sealed) {
        sealAge += still ? 10 : dt;
        seal(ctx, sealX, sealY, radius, still ? 0 : t, clamp(sealAge / 0.7));
        ctx.globalAlpha = clamp(sealAge * 2 - 1) * (1 - damage);
        ctx.strokeStyle = INK;
        ctx.lineWidth = Math.max(3, radius * 0.05);
        ctx.beginPath();
        ctx.moveTo(sealX - radius * 0.14, sealY + radius * 0.01);
        ctx.lineTo(sealX - radius * 0.03, sealY + radius * 0.12);
        ctx.lineTo(sealX + radius * 0.16, sealY - radius * 0.12);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      ctx.fillStyle = SOFT;
      ctx.font = `400 16px ${font}`;
      ctx.textAlign = "left";
      ctx.fillText("Sign over it with your own", left - width * 0.04, line + 26 + width * 0.11);
    },
  };
}
