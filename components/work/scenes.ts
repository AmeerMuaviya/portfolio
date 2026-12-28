import { handshake } from "./handshake";
import { listing } from "./listing";
import { stencil } from "./stencil";
import { clamp, INK, ink, lerp, noise, type Scene, smooth, SOFT, TAU } from "./scene";
import { websites } from "./websites";

type Ctx = CanvasRenderingContext2D;

/** Cut a shape out of what is already drawn, so the card shows through. */
function cutOut(ctx: Ctx, paint: () => void) {
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillStyle = INK;
  ctx.strokeStyle = INK;
  paint();
  ctx.globalCompositeOperation = "source-over";
}

/* Enterprise suite: five linked rings, one per application, with a job passing through. */

function enterprise(): Scene {
  const names = ["Service", "Admin", "Expense", "Statements", "Inventory"];
  return {
    draw(ctx, { w, h, t, px, py, force, still, text }) {
      const time = still ? 1.2 : t;
      const step = (w * 0.9) / 5.4;
      const r = Math.min(step * 0.72, h * 0.36);
      const cy = h * 0.43;
      const x0 = w / 2 - step * 2;
      const body = Math.max(4, r * 0.07);
      const ring = (i: number, a: number): [number, number] => {
        const steer = ((px / w - 0.5) * 0.7 + (py / h - 0.5) * 0.3) * force;
        const tilt = 0.85 + Math.sin(time * 0.5 + i * 1.3) * 0.24 + steer;
        const roll = i % 2 ? 0.5 : -0.5;
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r * Math.sin(tilt);
        return [x0 + i * step + x * Math.cos(roll) - y * Math.sin(roll), cy + x * Math.sin(roll) + y * Math.cos(roll)];
      };
      const half = (i: number, front: boolean) => {
        ctx.beginPath();
        for (let k = 0; k <= 40; k++) {
          const [x, y] = ring(i, (front ? 0 : Math.PI) + (k / 40) * Math.PI);
          if (k === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        if (front) {
          // A dark edge makes the front half pass over its neighbour.
          ctx.lineCap = "butt";
          ctx.lineWidth = body + 8;
          cutOut(ctx, () => ctx.stroke());
          ctx.lineCap = "round";
        }
        ctx.strokeStyle = front ? INK : "#6d6d6a";
        ctx.lineWidth = front ? body : body * 0.8;
        ctx.stroke();
      };
      for (let i = 0; i < 5; i++) half(i, false);
      for (let i = 0; i < 5; i++) half(i, true);

      const along = (time * 0.42) % 5;
      const active = Math.floor(along);
      const [bx, by] = ring(active, Math.PI - (along - active) * Math.PI);
      ctx.beginPath();
      ctx.arc(bx, by, r * 0.15 + 4, 0, TAU);
      cutOut(ctx, () => ctx.fill());
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(bx, by, r * 0.15, 0, TAU);
      ctx.fill();

      ctx.font = `500 16px ${text}`;
      ctx.textAlign = "center";
      names.forEach((name, i) => {
        // Narrow drawings stagger the names so they never touch.
        const drop = w < 560 && i % 2 ? 24 : 0;
        ctx.fillStyle = i === active ? INK : SOFT;
        ctx.fillText(name, x0 + i * step, h * 0.88 + drop);
      });
    },
  };
}

/* Shopify: everything queues through one narrow gate, then reaches its store. */

function shopify(): Scene {
  return {
    draw(ctx, { w, h, t, px, py, force, still }) {
      const time = still ? 3 : t;
      const count = w < 480 ? 650 : 1100;
      const gate = w * 0.44;
      const cy = h / 2;
      const lane = (n: number) => h * (0.13 + n * 0.185);
      // Drawn in four batches by brightness, which is far cheaper than one by one.
      const batches = [0.5, 0.65, 0.8, 1].map((alpha) => ({ alpha, path: new Path2D() }));
      for (let i = 0; i < count; i++) {
        const u = (noise(i) + time * 0.075) % 1;
        let x: number;
        let y: number;
        if (u < 0.55) {
          const k = u / 0.55;
          x = lerp(-10, gate, k);
          y = cy + (noise(i + 4000) - 0.5) * h * 1.05 * (1 - smooth(k * 1.08)) + Math.sin(i + time) * 3 * (1 - k);
        } else {
          const k = (u - 0.55) / 0.45;
          x = lerp(gate, w * 0.91, k);
          y = lerp(cy, lane(i % 5), smooth(k * 1.2)) + (noise(i + 900) - 0.5) * 12 * smooth(k * 3);
        }
        if (force > 0.01) {
          const d = Math.hypot(x - px, y - py) || 1;
          const push = Math.exp(-((d / 60) ** 2)) * 44 * force;
          x += ((x - px) / d) * push;
          y += ((y - py) / d) * push;
        }
        const s = 1.4 + noise(i + 77) * 1.8;
        batches[i % 4].path.rect(x, y - s / 2, s, s);
      }
      ctx.fillStyle = INK;
      for (const { alpha, path } of batches) {
        ctx.globalAlpha = alpha;
        ctx.fill(path);
      }
      ctx.globalAlpha = 1;

      // The gate, and five shopping bags.
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(gate, cy - h * 0.3);
      ctx.lineTo(gate, cy - 9);
      ctx.moveTo(gate, cy + 9);
      ctx.lineTo(gate, cy + h * 0.3);
      ctx.stroke();
      const b = Math.min(h * 0.052, w * 0.035);
      ctx.lineWidth = 2.4;
      for (let n = 0; n < 5; n++) {
        const x = w * 0.93;
        const y = lane(n) - (still ? 0 : Math.max(0, Math.sin(time * 5 + n * 1.9)) * 1.5);
        ctx.beginPath();
        ctx.moveTo(x - b, y - b * 0.7);
        ctx.lineTo(x + b, y - b * 0.7);
        ctx.lineTo(x + b * 1.2, y + b * 1.2);
        ctx.lineTo(x - b * 1.2, y + b * 1.2);
        ctx.closePath();
        cutOut(ctx, () => ctx.fill());
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x, y - b * 0.7, b * 0.5, Math.PI, TAU);
        ctx.stroke();
      }
    },
  };
}

/* Internal ERP: six departments braided into one rope. */

function erp(): Scene {
  const names = ["Sales", "Projects", "Invoicing", "Payroll", "Assets", "HR"];
  return {
    draw(ctx, { w, h, t, px, py, force, still, text }) {
      const time = still ? 0.6 : t;
      const x0 = 100;
      const thick = Math.max(5, h * 0.026);
      const at = (i: number, x: number) => {
        const joined = smooth((x - x0) / (w * 0.42));
        const phase = (x * 12) / Math.max(w, 420) - time * 0.9 + (i / 6) * TAU;
        const near = Math.exp(-(((x - px) / 70) ** 2)) * force;
        const centre = lerp(h / 2, py, 0.3 * Math.exp(-(((x - px) / 160) ** 2)) * force);
        const woven = centre + Math.sin(phase) * h * 0.17 * (1 - near * 0.75);
        return { y: lerp(h * (0.12 + i * 0.152), woven, joined), z: Math.cos(phase) * joined };
      };
      const dx = clamp(w / 66, 5, 12);
      ctx.lineCap = "butt";
      for (let x = x0; x < w + dx; x += dx) {
        // Back strands first, each with a cut edge, so they pass over and under.
        const strands = names.map((_, i) => ({ a: at(i, x), b: at(i, x + dx) })).sort((m, n) => m.a.z - n.a.z);
        for (const { a, b } of strands) {
          const slope = (b.y - a.y) / dx;
          const piece = (extra: number) => {
            ctx.beginPath();
            ctx.moveTo(x - extra, a.y - slope * extra);
            ctx.lineTo(x + dx + extra, b.y + slope * extra);
            ctx.stroke();
          };
          ctx.strokeStyle = "#131313";
          ctx.lineWidth = thick + 6;
          piece(0);
          const shade = Math.round(168 + a.z * 76);
          ctx.strokeStyle = `rgb(${shade}, ${shade}, ${shade})`;
          ctx.lineWidth = thick;
          // The overlap hides the joins between pieces.
          piece(2.5);
        }
      }
      // The rope runs on out of sight.
      const fade = ctx.createLinearGradient(w * 0.78, 0, w, 0);
      fade.addColorStop(0, ink(0));
      fade.addColorStop(1, ink(1));
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = fade;
      ctx.fillRect(w * 0.78, 0, w * 0.22, h);
      ctx.globalCompositeOperation = "source-over";
      ctx.font = `500 16px ${text}`;
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillStyle = INK;
      names.forEach((name, i) => ctx.fillText(name, x0 - 14, at(i, x0).y));
      ctx.textBaseline = "alphabetic";
    },
  };
}

export const scenes = {
  dealverse: handshake,
  "agency-website-platform": websites,
  pagestencil: stencil,
  propverse: listing,
  "enterprise-service-management": enterprise,
  "shopify-catalog-automation": shopify,
  "internal-erp": erp,
} satisfies Record<string, () => Scene>;

export type SceneName = keyof typeof scenes;
