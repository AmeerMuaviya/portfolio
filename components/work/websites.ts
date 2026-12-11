import { clamp, INK, ink, lerp, noise, type Scene, smooth, spread } from "./scene";

/* Agency Website Platform: one server, 54 websites. Each update it sends refreshes a page. */

const COUNT = 54;
const PAPER = "#f1f1ee";

type Ctx = CanvasRenderingContext2D;

/** A tiny website, 100 units wide and 72 tall. `lit` turns it from asleep to freshly served. */
function website(ctx: Ctx, design: number, lit: number, load: number) {
  ctx.beginPath();
  ctx.roundRect(-50, -36, 100, 72, 7);
  ctx.fillStyle = "#171717";
  ctx.fill();
  ctx.fillStyle = ink(lit * 0.96);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = ink(0.62 + lit * 0.38);
  ctx.stroke();

  // Page content goes from light on dark to dark on light.
  const shade = Math.round(lerp(168, 20, lit));
  const dark = `rgb(${shade}, ${shade}, ${shade})`;
  ctx.fillStyle = dark;
  for (let i = 0; i < 3; i++) ctx.fillRect(-43 + i * 8, -30, 5, 5);
  ctx.fillRect(-14, -30, 57, 5);

  // While an update loads, the page fills in from the top.
  if (load < 1) {
    ctx.beginPath();
    ctx.rect(-50, -20, 100, 56 * load);
    ctx.clip();
  }
  const block = (x: number, y: number, w: number, h: number) => ctx.fillRect(x, y, w, h);
  if (design === 0) {
    // A wide picture over two columns.
    block(-43, -18, 86, 24);
    block(-43, 12, 38, 5);
    block(-43, 22, 28, 5);
    block(5, 12, 38, 5);
    block(5, 22, 28, 5);
  } else if (design === 1) {
    // A headline beside a picture.
    block(-43, -14, 36, 8);
    block(-43, -2, 30, 5);
    block(-43, 7, 34, 5);
    block(-43, 20, 20, 8);
    block(3, -18, 40, 48);
  } else if (design === 2) {
    // A listing: one big picture, a price and its details.
    block(-43, -18, 54, 48);
    block(17, -18, 26, 8);
    block(17, -4, 26, 5);
    block(17, 6, 20, 5);
    block(17, 22, 26, 8);
  } else {
    // Centred, with a search bar.
    block(-24, -15, 48, 8);
    ctx.beginPath();
    ctx.roundRect(-36, 0, 72, 12, 6);
    ctx.fill();
    block(-43, 20, 24, 10);
    block(-12, 20, 24, 10);
    block(19, 20, 24, 10);
  }
}

/** Three stacked machines with lights and vents, 100 units wide. */
function server(ctx: Ctx, t: number, beat: number, still: boolean) {
  for (let i = 0; i < 3; i++) {
    const y = -58 + i * 30;
    ctx.beginPath();
    ctx.roundRect(-50, y, 100, 25, 5);
    ctx.fillStyle = PAPER;
    ctx.fill();
    ctx.fillStyle = "#101010";
    for (let n = 0; n < 4; n++) ctx.fillRect(6 + n * 9, y + 7, 4, 11);
    for (let n = 0; n < 2; n++) {
      const blink = still ? 1 : 0.25 + 0.75 * Math.max(beat, Number(Math.sin(t * (5 + i * 2.3 + n)) > -0.2));
      ctx.globalAlpha = blink;
      ctx.beginPath();
      ctx.arc(-37 + n * 13, y + 12.5, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
}

export function websites(): Scene {
  const sites = Array.from({ length: COUNT }, (_, i) => ({
    angle: lerp(-1.46, 1.46, (i * 0.618034) % 1),
    reach: Math.sqrt(lerp(0.15, 1, (i + 0.5) / COUNT)),
    design: Math.floor(noise(i + 9) * 4),
    size: 0.88 + noise(i + 70) * 0.28,
    zoom: 0,
  }));
  let homes: { x: number; y: number }[] = [];
  let laidOut = "";
  const order = sites.map((_, i) => i);
  let pulses: number[] = [0.15];
  let next = 3.4;
  let now = 0;

  return {
    press() {
      pulses.push(now);
    },
    draw(ctx, { w, h, t, dt, progress, px, py, force, still }) {
      now = t;
      if (t > next) {
        pulses.push(t);
        next = t + 3.4;
      }
      pulses = pulses.filter((start) => t - start < 5);

      const rack = clamp(w * 0.105, 46, 104) / 100;
      const rootX = w / 2;
      const rootY = h - rack * 50 - Math.max(14, h * 0.035);
      const unit = clamp(w / 14.2, 25, 78);
      const rx = w * 0.5 - unit * 0.72;
      const ry = rootY - unit * 0.62;
      const ease = 1 - Math.exp(-dt * 9);

      if (laidOut !== `${w} ${h}`) {
        laidOut = `${w} ${h}`;
        const seeds = sites.map((site) => ({
          x: rootX + Math.sin(site.angle) * rx * site.reach,
          y: rootY - (0.06 + 0.94 * Math.cos(site.angle)) * ry * site.reach,
        }));
        homes = spread(seeds, unit * 1.16, unit * 0.9, (spot) => {
          spot.x = clamp(spot.x, unit * 0.66, w - unit * 0.66);
          spot.y = clamp(spot.y, unit * 0.55, rootY + unit * 0.2);
          // Leave the server some room.
          if (spot.y > rootY - rack * 110 && Math.abs(spot.x - rootX) < rack * 60 + unit * 0.75) {
            spot.y = rootY - rack * 110;
          }
        });
      }

      const placed = sites.map((site, i) => {
        const { x, y } = homes[i];
        const near = Math.exp(-((Math.hypot(x - px, y - py) / (unit * 1.15)) ** 2)) * force;
        site.zoom += (near - site.zoom) * ease;
        const float = still ? 0 : Math.sin(t * 0.9 + i * 1.7) * unit * 0.05;
        return { x, y: y + float };
      });

      // Faint paths, and the updates that travel along them.
      ctx.lineWidth = 1;
      ctx.strokeStyle = ink(0.1);
      ctx.beginPath();
      for (const { x, y } of placed) {
        ctx.moveTo(rootX, rootY);
        ctx.quadraticCurveTo(rootX + (x - rootX) * 0.14, lerp(rootY, y, 0.7), x, y);
      }
      ctx.globalAlpha = smooth(progress * 1.4);
      ctx.stroke();
      ctx.globalAlpha = 1;

      const arrival = sites.map((site) => 0.2 + site.reach * 0.65);
      ctx.fillStyle = INK;
      for (const start of pulses) {
        placed.forEach(({ x, y }, i) => {
          const u = (t - start) / arrival[i];
          if (u <= 0 || u >= 1 || still) return;
          const v = 1 - u;
          const cx = rootX + (x - rootX) * 0.14;
          const cy = lerp(rootY, y, 0.7);
          const size = unit * 0.15;
          ctx.fillRect(
            v * v * rootX + 2 * v * u * cx + u * u * x - size / 2,
            v * v * rootY + 2 * v * u * cy + u * u * y - size / 2,
            size,
            size,
          );
        });
      }

      // The site under the pointer comes forward, so it is drawn last.
      order.sort((a, b) => sites[a].zoom - sites[b].zoom || a - b);
      for (const i of order) {
        const site = sites[i];
        const shown = smooth(progress * 2.1 - 0.15 - site.reach * 0.9);
        if (shown <= 0) continue;
        let lit = still && i % 3 === 0 ? 1 : 0;
        let load = 1;
        for (const start of pulses) {
          const age = t - start - arrival[i];
          if (age < 0 || still) continue;
          const glow = age < 0.12 ? age / 0.12 : clamp(1 - (age - 1.9) / 0.5);
          if (glow > lit) lit = glow;
          load = Math.min(load, clamp(age / 0.28));
        }
        const scale = (unit / 100) * site.size * (0.5 + shown * 0.5) * (1 + site.zoom * 1.4);
        const { x, y } = placed[i];
        ctx.save();
        ctx.globalAlpha = shown;
        ctx.translate(clamp(x, 52 * scale, w - 52 * scale), clamp(y, 38 * scale, h));
        ctx.scale(scale, scale);
        website(ctx, site.design, Math.max(lit, site.zoom), Math.max(load, site.zoom));
        ctx.restore();
      }

      const beat = still ? 0 : Math.max(0, ...pulses.map((start) => 1 - Math.abs(t - start) * 3));
      ctx.save();
      ctx.translate(rootX, rootY + rack * 14);
      ctx.scale(rack * (1 + beat * 0.07), rack * (1 + beat * 0.07));
      server(ctx, t, beat, still);
      ctx.restore();
    },
  };
}
