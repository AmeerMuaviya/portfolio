import { MARK, drawMark } from "./pagestencilMark";
import { clamp, INK, lerp, type Scene, smooth, SOFT } from "./scene";

/* PageStencil: the stencil logo becomes an A4 invoice, a pointer lays out the
   template, data fills it across two pages, and it fans into five client documents
   before folding back into the mark. */

type Ctx = CanvasRenderingContext2D;

const PAPER = "#f1f1ee";
const PRINT = "#0b0b0b";
const GREY = "#5c5c58";
const EDGE = "#8a8a86";
const A4 = 595 / 842;
const MARGIN = 0.045;

// Beat durations in seconds (total loop 13.35s).
const D_LOGO = 1.8;
const D_MORPH = 0.9;
const D_DESIGN = 3.6;
const D_DATA = 1.8;
const D_FAN = 4.05;
const D_CLOSE = 1.3;
const BEATS = [D_LOGO, D_MORPH, D_DESIGN, D_DATA, D_FAN, D_CLOSE] as const;

const DEAL_STEP = 0.9;
const CLIENTS = ["Fielding & Co.", "Harbour Books", "Mill Road Studio", "Oak & Pine", "Lantern Cafe"] as const;

// Generic invoice rows shown when 15px text fits comfortably inside the table.
const ROWS_P1: readonly [string, string][] = [
  ["Workshop", "480"],
  ["Brand design", "640"],
  ["Photography", "520"],
  ["Copywriting", "310"],
  ["Print proofs", "290"],
  ["Posters", "410"],
];
const ROWS_P2: readonly [string, string][] = [
  ["Paper stock", "360"],
  ["Binding", "280"],
  ["Delivery", "190"],
];

// Unit [0..1] pointer arrow so it scales cleanly without per-frame Path2D allocations.
const POINTER_PATH = new Path2D("M0 0L0 17L4.2 13L7.2 19.5L9.8 18.2L6.8 11.7L12 11.2Z");

// Unit [0..1] QR code modules (three finder squares + deterministic data pattern).
const QR_PATH = (() => {
  const p = new Path2D();
  const finder = (x: number, y: number) => {
    p.rect(x, y, 0.28, 0.05);
    p.rect(x, y + 0.23, 0.28, 0.05);
    p.rect(x, y + 0.05, 0.05, 0.18);
    p.rect(x + 0.23, y + 0.05, 0.05, 0.18);
    p.rect(x + 0.09, y + 0.09, 0.1, 0.1);
  };
  finder(0.04, 0.04);
  finder(0.68, 0.04);
  finder(0.04, 0.68);
  const cells: readonly [number, number][] = [
    [0.4, 0.08], [0.52, 0.08], [0.44, 0.2], [0.56, 0.24],
    [0.08, 0.4], [0.22, 0.42], [0.38, 0.38], [0.52, 0.42], [0.68, 0.4], [0.84, 0.4],
    [0.14, 0.54], [0.32, 0.52], [0.46, 0.56], [0.62, 0.54], [0.78, 0.54],
    [0.42, 0.68], [0.56, 0.7], [0.72, 0.68], [0.86, 0.72],
    [0.4, 0.84], [0.54, 0.84], [0.68, 0.86], [0.84, 0.84],
  ];
  for (const [x, y] of cells) p.rect(x, y, 0.085, 0.085);
  return p;
})();

const easeOutCubic = (v: number) => {
  const x = clamp(v);
  return 1 - (1 - x) ** 3;
};

/** Small overshoot past 1.0 then settles at zero velocity, like snapping into place. */
const overshoot = (v: number) => {
  const x = clamp(v);
  return 1 + 2.0 * (x - 1) ** 3 + (x - 1) ** 2;
};

/** Smooth RGB blend between INK (#f4f4f2) and PAPER (#f1f1ee) so Beat 2 never jumps. */
function plateColor(t: number) {
  const k = clamp(t);
  const r = Math.round(lerp(244, 241, k));
  const g = Math.round(lerp(244, 241, k));
  const b = Math.round(lerp(242, 238, k));
  return `rgb(${r}, ${g}, ${b})`;
}

type Box = { x: number; y: number; w: number; h: number };

type PageLayout = {
  pw: number;
  ph: number;
  padX: number;
  contentW: number;
  logo: Box;
  titleY: number;
  titleSize: number;
  titleBox: Box;
  clientY: number;
  clientSize: number;
  clientBox: Box;
  header: Box;
  tableTop: number;
  rowPitch: number;
  maxRows: number;
  showRowText: boolean;
  rowSize: number;
  qr: Box;
  footerY: number;
  footerSize: number;
};

type Beat3Spec = {
  start: number;
  dur: number;
  guide: "left" | "right" | "bottom";
};

const BEAT3_ITEMS: readonly Beat3Spec[] = [
  { start: 0.0, dur: 0.68, guide: "right" },
  { start: 0.68, dur: 0.68, guide: "left" },
  { start: 1.36, dur: 0.56, guide: "left" },
  { start: 1.92, dur: 0.56, guide: "left" },
  { start: 2.48, dur: 0.56, guide: "left" },
  { start: 3.04, dur: 0.56, guide: "bottom" },
];

export function stencil(): Scene {
  let beat = 0;
  let beatClock = 0;
  const widthCache = new Map<string, number>();

  const measure = (ctx: Ctx, font: string, value: string) => {
    const key = `${font}|${value}`;
    let hit = widthCache.get(key);
    if (hit === undefined) {
      ctx.font = font;
      hit = ctx.measureText(value).width;
      widthCache.set(key, hit);
    }
    return hit;
  };

  /** Computes element positions inside a page of size pw x ph centered at (0, 0). */
  const layoutPage = (ctx: Ctx, pw: number, ph: number, w: number, display: string, text: string): PageLayout => {
    const x0 = -pw / 2;
    const y0 = -ph / 2;
    const padX = pw * 0.08;
    const contentW = pw - padX * 2;

    const logoSize = clamp(pw * 0.118, 22, 44);
    const logo: Box = {
      x: x0 + padX,
      y: y0 + ph * 0.06,
      w: logoSize,
      h: logoSize,
    };

    const titleSize = Math.round(clamp(pw * 0.115, 20, 46));
    const titleFont = `400 ${titleSize}px ${display}`;
    const titleW = measure(ctx, titleFont, "Invoice");
    const titleY = y0 + ph * 0.06 + logoSize * 0.72;
    const titleBox: Box = {
      x: x0 + pw - padX - titleW,
      y: titleY - titleSize * 0.82,
      w: titleW,
      h: titleSize * 0.9,
    };

    const clientSize = Math.round(clamp(pw * 0.056, 15, 22));
    const clientFont = `600 ${clientSize}px ${text}`;
    const clientW = Math.min(contentW, measure(ctx, clientFont, "Mill Road Studio"));
    const clientY = y0 + ph * 0.255;
    const clientBox: Box = {
      x: x0 + padX,
      y: clientY - clientSize * 0.82,
      w: clientW,
      h: clientSize * 1.05,
    };

    const header: Box = {
      x: x0 + padX,
      y: y0 + ph * 0.34,
      w: contentW,
      h: clamp(ph * 0.04, 10, 22),
    };

    const tableTop = header.y + header.h + ph * 0.02;
    const tableBottom = y0 + ph * 0.755;
    const compact = w < 560;
    const maxRows = compact ? 4 : 6;
    const rowPitch = (tableBottom - tableTop) / maxRows;
    // Only render row copy as text when 15px fits comfortably inside both width and pitch.
    const showRowText = !compact && rowPitch >= 22 && contentW >= 195;
    const rowSize = Math.round(clamp(pw * 0.042, 15, 18));

    const qrSize = clamp(pw * 0.16, 26, 62);
    const qr: Box = {
      x: x0 + padX,
      y: y0 + ph * 0.79,
      w: qrSize,
      h: qrSize,
    };

    const footerSize = Math.round(clamp(pw * 0.044, 15, 17));
    const footerY = y0 + ph * 0.915;

    return {
      pw,
      ph,
      padX,
      contentW,
      logo,
      titleY,
      titleSize,
      titleBox,
      clientY,
      clientSize,
      clientBox,
      header,
      tableTop,
      rowPitch,
      maxRows,
      showRowText,
      rowSize,
      qr,
      footerY,
      footerSize,
    };
  };

  /** Draws the Beat 1 / Beat 6 logo lockup metrics centered in (w, h). */
  const logoMetrics = (w: number, h: number) => {
    const titleSize = Math.round(clamp(Math.min(w * 0.088, h * 0.115), 24, 62));
    const subSize = Math.round(clamp(Math.min(w * 0.032, h * 0.044), 15, 22));
    const gap1 = Math.max(12, titleSize * 0.34);
    const gap2 = Math.max(6, subSize * 0.35);
    const availH = h * (1 - MARGIN * 2) - titleSize - subSize - gap1 - gap2;
    const markSize = clamp(Math.min(w * 0.44, availH * 0.88), 92, 260);
    const totalH = markSize + gap1 + titleSize + gap2 + subSize;
    const markX = (w - markSize) / 2;
    const markY = (h - totalH) / 2;
    const plate = {
      x: markX + (5 / 48) * markSize,
      y: markY + (2 / 48) * markSize,
      w: (38 / 48) * markSize,
      h: (44 / 48) * markSize,
      r: (5 / 48) * markSize,
    };
    return { markX, markY, markSize, plate, titleSize, subSize, gap1, gap2 };
  };

  /** Draws the Mark's bowl using exact canvas path commands (matches MARK.bowl). */
  const traceBowl = (ctx: Ctx, ox: number, oy: number, scale: number) => {
    const cx = ox + 26 * scale;
    const cy = oy + 19 * scale;
    const r = 9 * scale;
    ctx.moveTo(ox + 23.5 * scale, oy + 10 * scale);
    ctx.lineTo(ox + 23.5 * scale, oy + 28 * scale);
    ctx.lineTo(cx, oy + 28 * scale);
    ctx.arc(cx, cy, r, Math.PI / 2, -Math.PI / 2, true);
    ctx.closePath();
  };

  const drawSelection = (ctx: Ctx, box: Box, alpha: number) => {
    if (alpha <= 0.01) return;
    const pad = 4;
    const x = box.x - pad;
    const y = box.y - pad;
    const w = box.w + pad * 2;
    const h = box.h + pad * 2;
    const hs = 4.5;
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.lineJoin = "miter";
    ctx.strokeStyle = PRINT;
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = PAPER;
    for (const [hx, hy] of [
      [x, y],
      [x + w, y],
      [x, y + h],
      [x + w, y + h],
    ]) {
      ctx.fillRect(hx - hs / 2, hy - hs / 2, hs, hs);
      ctx.strokeRect(hx - hs / 2, hy - hs / 2, hs, hs);
    }
    ctx.restore();
  };

  const drawPointer = (ctx: Ctx, x: number, y: number, scale: number, alpha: number) => {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.lineJoin = "miter";
    ctx.fillStyle = PRINT;
    ctx.strokeStyle = PAPER;
    ctx.lineWidth = 1.4;
    ctx.fill(POINTER_PATH);
    ctx.stroke(POINTER_PATH);
    ctx.restore();
  };

  /** Draws one table row (either placeholder bars or filled data). */
  const drawRow = (
    ctx: Ctx,
    L: PageLayout,
    index: number,
    y: number,
    fillK: number,
    rowData: readonly [string, string],
    textFont: string,
    clientShift: number,
  ) => {
    const x0 = L.header.x;
    const w = L.contentW;
    const cy = y + L.rowPitch * 0.52;

    // Divider line at bottom of row.
    ctx.fillStyle = "#d2d2ce";
    ctx.fillRect(x0, y + L.rowPitch - 1, w, 1);

    if (!L.showRowText) {
      // Template bars turn darker when filled; small variation per client keeps cards distinct.
      const leftFrac = clamp(0.36 + ((index * 13 + clientShift * 7) % 19) * 0.012, 0.34, 0.56);
      const rightFrac = clamp(0.14 + ((index + clientShift) % 3) * 0.03, 0.14, 0.21);
      const barH = clamp(L.rowPitch * 0.24, 3.5, 5.5);
      ctx.fillStyle = fillK > 0.5 ? PRINT : "#b2b2ae";
      ctx.beginPath();
      ctx.roundRect(x0, cy - barH / 2, w * leftFrac, barH, barH / 2);
      ctx.fill();
      ctx.fillStyle = fillK > 0.5 ? GREY : "#c2c2be";
      ctx.beginPath();
      ctx.roundRect(x0 + w * (1 - rightFrac), cy - barH / 2, w * rightFrac, barH, barH / 2);
      ctx.fill();
      return;
    }

    if (fillK < 0.05) {
      const barH = 4;
      ctx.fillStyle = "#bcbcb8";
      ctx.beginPath();
      ctx.roundRect(x0, cy - barH / 2, w * (0.42 + (index % 2) * 0.08), barH, 2);
      ctx.roundRect(x0 + w * 0.82, cy - barH / 2, w * 0.18, barH, 2);
      ctx.fill();
      return;
    }

    ctx.save();
    ctx.globalAlpha *= clamp(fillK);
    ctx.font = `400 ${L.rowSize}px ${textFont}`;
    ctx.textBaseline = "middle";
    ctx.fillStyle = PRINT;
    ctx.textAlign = "left";
    ctx.fillText(rowData[0], x0, cy);
    ctx.fillStyle = GREY;
    ctx.textAlign = "right";
    ctx.fillText(rowData[1], x0 + w, cy);
    ctx.restore();
  };

  /** Draws a complete or partially constructed page centered at (0, 0) inside current transform. */
  const drawPageSurface = (ctx: Ctx, pw: number, ph: number, radius: number, bordered: boolean) => {
    ctx.beginPath();
    ctx.roundRect(-pw / 2, -ph / 2, pw, ph, radius);
    ctx.fillStyle = PAPER;
    ctx.fill();
    if (bordered) {
      ctx.strokeStyle = EDGE;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  };

  /** Draws the static full-invoice contents on an already-placed page centered at (0, 0). */
  const drawFinishedInvoice = (
    ctx: Ctx,
    L: PageLayout,
    clientIndex: number,
    display: string,
    text: string,
    contentAlpha = 1,
    footerLabel?: string,
  ) => {
    // Letterhead logo + dark table header bar belong to the page frame itself.
    drawMark(ctx, L.logo.x, L.logo.y, L.logo.w, PRINT);
    ctx.fillStyle = PRINT;
    ctx.beginPath();
    ctx.roundRect(L.header.x, L.header.y, L.header.w, L.header.h, Math.max(1.5, L.pw * 0.006));
    ctx.fill();

    if (contentAlpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha *= contentAlpha;

    // Title
    ctx.fillStyle = PRINT;
    ctx.font = `400 ${L.titleSize}px ${display}`;
    ctx.textAlign = "right";
    ctx.textBaseline = "alphabetic";
    ctx.fillText("Invoice", L.header.x + L.contentW, L.titleY);

    // Client name
    ctx.font = `600 ${L.clientSize}px ${text}`;
    ctx.textAlign = "left";
    ctx.fillText(CLIENTS[clientIndex], L.header.x, L.clientY);

    // Table rows
    for (let r = 0; r < L.maxRows; r++) {
      const base = ROWS_P1[r % ROWS_P1.length];
      const val = String(Number(base[1]) + clientIndex * 40);
      drawRow(ctx, L, r, L.tableTop + r * L.rowPitch, 1, [base[0], val], text, clientIndex);
    }

    // QR code
    ctx.save();
    ctx.translate(L.qr.x, L.qr.y);
    ctx.scale(L.qr.w, L.qr.h);
    ctx.fillStyle = PRINT;
    ctx.fill(QR_PATH);
    ctx.restore();

    if (footerLabel) {
      ctx.font = `500 ${L.footerSize}px ${text}`;
      ctx.fillStyle = GREY;
      ctx.textAlign = "right";
      ctx.textBaseline = "alphabetic";
      ctx.fillText(footerLabel, L.header.x + L.contentW, L.footerY);
    }

    ctx.restore();
  };

  /** Draws Page 2 continuation sheet centered at (0, 0). */
  const drawPageTwo = (ctx: Ctx, L: PageLayout, text: string, revealRows: number, footerAlpha: number) => {
    const hdrY = -L.ph / 2 + L.ph * 0.08;
    ctx.fillStyle = PRINT;
    ctx.beginPath();
    ctx.roundRect(L.header.x, hdrY, L.header.w, L.header.h, Math.max(1.5, L.pw * 0.006));
    ctx.fill();

    const startY = hdrY + L.header.h + L.ph * 0.025;
    const count = L.maxRows <= 4 ? 2 : 3;
    for (let r = 0; r < count; r++) {
      const k = smooth((revealRows - r * 0.25) / 0.5);
      if (k <= 0.01) continue;
      ctx.save();
      ctx.globalAlpha *= k;
      drawRow(ctx, L, r, startY + r * L.rowPitch, 1, ROWS_P2[r % ROWS_P2.length], text, 1);
      ctx.restore();
    }

    if (footerAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha *= footerAlpha;
      ctx.font = `500 ${L.footerSize}px ${text}`;
      ctx.fillStyle = GREY;
      ctx.textAlign = "right";
      ctx.textBaseline = "alphabetic";
      ctx.fillText("Page 2 of 2", L.header.x + L.contentW, L.footerY);
      ctx.restore();
    }
  };

  /** Computes fan slot offsets and safe scale so all 5 cards fit within MARGIN on every side. */
  const fanParams = (w: number, h: number, baseW: number, baseH: number, availH = h * (1 - MARGIN * 2)) => {
    const compact = w < 560;
    const stepAngle = compact ? 0.048 : 0.08;
    const stepXFrac = compact ? 0.068 : 0.135;
    const stepYFrac = compact ? 0.014 : 0.022;
    const maxAngle = stepAngle * 2;
    // Worst-case horizontal & vertical span of rotated + shifted cards (plus modest swap swing).
    const swingFrac = compact ? 0.14 : 0.26;
    const rotW = baseW * Math.cos(maxAngle) + baseH * Math.sin(maxAngle);
    const rotH = baseH * Math.cos(maxAngle) + baseW * Math.sin(maxAngle);
    const totalW = rotW + 2 * stepXFrac * baseW + swingFrac * baseW;
    const totalH = rotH + 2 * stepYFrac * baseH;
    const maxW = w * (1 - MARGIN * 2);
    const scale = clamp(Math.min(maxW / totalW, availH / totalH), 0.55, 0.94);
    return {
      pw: baseW * scale,
      ph: baseH * scale,
      stepX: baseW * scale * stepXFrac,
      stepY: baseH * scale * stepYFrac,
      stepAngle,
      swingX: baseW * scale * (compact ? 0.24 : 0.42),
    };
  };

  /** Maps fan slot index s (0 = front .. 4 = back) to symmetric offset & tilt. */
  const fanSlot = (slot: number, stepX: number, stepY: number, stepAngle: number) => {
    const signed = [0, 1, -1, 2, -2][clamp(Math.round(slot), 0, 4)];
    return {
      dx: signed * stepX,
      dy: Math.abs(signed) * stepY,
      rot: signed * stepAngle,
    };
  };

  /** Checks if pointer (px, py) hovers an interactive element on a front page at (cx, cy, rot). */
  const hoveredElement = (
    px: number,
    py: number,
    cx: number,
    cy: number,
    rot: number,
    boxes: readonly (Box | null)[],
  ): Box | null => {
    const dx = px - cx;
    const dy = py - cy;
    const cos = Math.cos(-rot);
    const sin = Math.sin(-rot);
    const lx = dx * cos - dy * sin;
    const ly = dx * sin + dy * cos;
    const hitPad = 6;
    for (const box of boxes) {
      if (!box) continue;
      if (lx >= box.x - hitPad && lx <= box.x + box.w + hitPad && ly >= box.y - hitPad && ly <= box.y + box.h + hitPad) {
        return box;
      }
    }
    return null;
  };

  /** Draws Beat 1 / Beat 6 logo + wordmark + url, or the morph between logo and A4 page. */
  const drawLogoMorph = (
    ctx: Ctx,
    w: number,
    h: number,
    m: number,
    textAlpha: number,
    px: number,
    py: number,
    force: number,
    display: string,
    text: string,
  ) => {
    const metrics = logoMetrics(w, h);
    const parX = (px / w - 0.5) * 10 * force;
    const parY = (py / h - 0.5) * 8 * force;

    const singleH = Math.min(h * (1 - MARGIN * 2), (w * (1 - MARGIN * 2)) / A4);
    const singleW = singleH * A4;
    const L = layoutPage(ctx, singleW, singleH, w, display, text);

    const k = smooth(m);
    const pw = lerp(metrics.plate.w, singleW, k);
    const ph = lerp(metrics.plate.h, singleH, k);
    const cx = lerp(metrics.plate.x + metrics.plate.w / 2, w / 2, k) + parX;
    const cy = lerp(metrics.plate.y + metrics.plate.h / 2, h / 2, k) + parY;
    const radius = lerp(metrics.plate.r, Math.max(2, singleW * 0.012), k);
    const rot = (px / w - 0.5) * 0.022 * force * k;

    // The stem drops to its foot first and only then widens into the table header, so it never
    // crosses the bowl.
    const drop = smooth(k / 0.42);
    const widen = smooth((k - 0.34) / 0.66);
    const stemX0 = metrics.markX + (13 / 48) * metrics.markSize;
    const stemY0 = metrics.markY + (10 / 48) * metrics.markSize;
    const stemW0 = (7 / 48) * metrics.markSize;
    const stemH0 = (28 / 48) * metrics.markSize;
    const stemX = lerp(stemX0, w / 2 + L.header.x, k) - cx;
    const stemW = lerp(stemW0, L.header.w, widen);
    const stemH = lerp(stemH0, L.header.h, drop);
    const stemY = lerp(stemY0 + stemH0, h / 2 + L.header.y + L.header.h, k) - cy - stemH;
    const stemR = lerp(0, Math.max(1.5, singleW * 0.006), k);

    // Bowl morphs cleanly in 48x48 coordinates from the large mark to the letterhead mark.
    const bowlOx = lerp(metrics.markX, w / 2 + L.logo.x, k) - cx;
    const bowlOy = lerp(metrics.markY, h / 2 + L.logo.y, k) - cy;
    const bowlScale = lerp(metrics.markSize / 48, L.logo.w / 48, k);

    const solidify = smooth(m / 0.32);
    const crossLogo = smooth((m - 0.65) / 0.35);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);

    if (solidify < 1) {
      // Cut stem & bowl out of the plate so the P begins and ends as a real transparent hole.
      ctx.beginPath();
      ctx.roundRect(-pw / 2, -ph / 2, pw, ph, radius);
      ctx.rect(stemX, stemY, stemW, stemH);
      traceBowl(ctx, bowlOx, bowlOy, bowlScale);
      ctx.fillStyle = plateColor(k);
      ctx.fill("evenodd");
    } else {
      ctx.beginPath();
      ctx.roundRect(-pw / 2, -ph / 2, pw, ph, radius);
      ctx.fillStyle = plateColor(k);
      ctx.fill();
    }

    if (solidify > 0.005) {
      ctx.save();
      ctx.globalAlpha = solidify;
      ctx.fillStyle = PRINT;
      ctx.beginPath();
      ctx.roundRect(stemX, stemY, stemW, stemH, stemR);
      ctx.fill();
      ctx.restore();
    }

    if (crossLogo > 0.005) {
      ctx.save();
      ctx.globalAlpha = crossLogo;
      // It forms around the moving bowl and lands with it.
      drawMark(ctx, bowlOx, bowlOy, bowlScale * 48, PRINT);
      ctx.restore();
    }

    if (solidify > 0.005 && crossLogo < 0.995) {
      ctx.save();
      ctx.globalAlpha = solidify * (1 - crossLogo);
      ctx.fillStyle = PRINT;
      ctx.beginPath();
      traceBowl(ctx, bowlOx, bowlOy, bowlScale);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();

    if (textAlpha > 0.005) {
      const sink = (1 - textAlpha) * 8;
      ctx.save();
      ctx.globalAlpha = textAlpha;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillStyle = INK;
      ctx.font = `400 ${metrics.titleSize}px ${display}`;
      ctx.fillText("PageStencil", w / 2 + parX, metrics.markY + metrics.markSize + metrics.gap1 + parY + sink);
      ctx.fillStyle = SOFT;
      ctx.font = `400 ${metrics.subSize}px ${text}`;
      ctx.fillText(
        "pagestencil.com",
        w / 2 + parX,
        metrics.markY + metrics.markSize + metrics.gap1 + metrics.titleSize + metrics.gap2 + parY + sink,
      );
      ctx.restore();
    }
  };

  /** Draws the static reduced-motion frame: fan of five + finished invoice + bottom lockup. */
  const drawStill = (ctx: Ctx, w: number, h: number, display: string, text: string) => {
    const titleSize = Math.round(clamp(Math.min(w * 0.055, h * 0.068), 22, 34));
    const subSize = Math.round(clamp(Math.min(w * 0.025, h * 0.032), 15, 18));
    const lockH = Math.max(titleSize + subSize + 4, 42);
    const markSize = clamp(lockH * 0.92, 34, 48);
    const gap = Math.max(12, h * 0.025);
    const bottomPad = h * MARGIN;
    const availH = h - bottomPad * 2 - lockH - gap;

    const baseH = Math.min(availH, (w * (1 - MARGIN * 2)) / A4);
    const baseW = baseH * A4;
    const fan = fanParams(w, h, baseW, baseH, availH);
    const L = layoutPage(ctx, fan.pw, fan.ph, w, display, text);
    const fanCy = bottomPad + availH / 2;

    for (let slot = 4; slot >= 0; slot--) {
      const { dx, dy, rot } = fanSlot(slot, fan.stepX, fan.stepY, fan.stepAngle);
      ctx.save();
      ctx.translate(w / 2 + dx, fanCy + dy);
      ctx.rotate(rot);
      drawPageSurface(ctx, fan.pw, fan.ph, Math.max(2, fan.pw * 0.012), true);
      drawFinishedInvoice(ctx, L, slot, display, text, 1);
      ctx.restore();
    }

    // Lockup below the fan: mark beside "PageStencil" + "pagestencil.com".
    const titleFont = `400 ${titleSize}px ${display}`;
    const subFont = `400 ${subSize}px ${text}`;
    const textW = Math.max(measure(ctx, titleFont, "PageStencil"), measure(ctx, subFont, "pagestencil.com"));
    const markGap = 12;
    const lockW = markSize + markGap + textW;
    const lockX = (w - lockW) / 2;
    const lockY = h - bottomPad - lockH;

    drawMark(ctx, lockX, lockY + (lockH - markSize) / 2, markSize, INK);
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = INK;
    ctx.font = titleFont;
    ctx.fillText("PageStencil", lockX + markSize + markGap, lockY);
    ctx.fillStyle = SOFT;
    ctx.font = subFont;
    ctx.fillText("pagestencil.com", lockX + markSize + markGap, lockY + titleSize + 2);
  };

  const nextBeatOrDeal = () => {
    if (beat === 4) {
      const frontIdx = Math.min(CLIENTS.length - 1, Math.floor(beatClock / DEAL_STEP));
      if (frontIdx < CLIENTS.length - 1) {
        const swapStart = frontIdx * DEAL_STEP + (DEAL_STEP - 0.34);
        beatClock = beatClock < swapStart ? swapStart : (frontIdx + 1) * DEAL_STEP + (DEAL_STEP - 0.34);
        if (beatClock < (CLIENTS.length - 1) * DEAL_STEP) return;
      }
    }
    beat = (beat + 1) % BEATS.length;
    beatClock = 0;
  };

  /** Computes the Beat 4 two-page spread dimensions and horizontal separation. */
  const spreadMetrics = (w: number, singleW: number, singleH: number) => {
    const compact = w < 560;
    const baseScale = compact ? 0.78 : 1;
    const idealSep = compact ? singleW * 0.64 : singleW * 1.07;
    const fitScale = Math.min(baseScale, (w * (1 - MARGIN * 2)) / (singleW + idealSep));
    const pw = singleW * fitScale;
    const ph = singleH * fitScale;
    const sep = Math.min(idealSep * fitScale, w * (1 - MARGIN * 2) - pw);
    return { pw, ph, sep, fitScale };
  };

  return {
    press: nextBeatOrDeal,
    draw(ctx, { w, h, dt, progress, px, py, force, still, display, text }) {
      if (w <= 0 || h <= 0) return;
      if (still) {
        drawStill(ctx, w, h, display, text);
        return;
      }

      if (progress > 0.2) {
        // Cap dt so returning from a hidden tab never skips beats abruptly.
        beatClock += Math.min(Math.max(dt, 0), 0.05);
        while (beatClock >= BEATS[beat]) {
          beatClock -= BEATS[beat];
          beat = (beat + 1) % BEATS.length;
        }
      }

      const parX = (px / w - 0.5) * 10 * force;
      const parY = (py / h - 0.5) * 8 * force;
      const tilt = (px / w - 0.5) * 0.022 * force;

      // Beat 1: Logo + name + address.
      if (beat === 0) {
        drawLogoMorph(ctx, w, h, 0, 1, px, py, force, display, text);
        return;
      }

      // Beat 2: Logo morphs into A4 page with letterhead mark and dark table header.
      if (beat === 1) {
        const u = beatClock / D_MORPH;
        const textAlpha = 1 - smooth(u / 0.24);
        drawLogoMorph(ctx, w, h, u, textAlpha, px, py, force, display, text);
        return;
      }

      const singleH = Math.min(h * (1 - MARGIN * 2), (w * (1 - MARGIN * 2)) / A4);
      const singleW = singleH * A4;

      // Beat 3: Pointer brings in title, {{client}}, three rows, and QR code with selection frames.
      if (beat === 2) {
        const L = layoutPage(ctx, singleW, singleH, w, display, text);
        const cx = w / 2 + parX;
        const cy = h / 2 + parY;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(tilt);
        drawPageSurface(ctx, singleW, singleH, Math.max(2, singleW * 0.012), false);
        drawMark(ctx, L.logo.x, L.logo.y, L.logo.w, PRINT);
        ctx.fillStyle = PRINT;
        ctx.beginPath();
        ctx.roundRect(L.header.x, L.header.y, L.header.w, L.header.h, Math.max(1.5, singleW * 0.006));
        ctx.fill();

        const settledBoxes: Box[] = [L.logo, L.header];
        const pointerScale = clamp(singleW / 260, 0.9, 1.25);

        let activePtrX = L.titleBox.x + L.titleBox.w * 0.7 - singleW * 0.12;
        let activePtrY = L.titleBox.y + L.titleBox.h + 24;
        let activePtrAlpha = 0;

        BEAT3_ITEMS.forEach((spec, idx) => {
          const p = (beatClock - spec.start) / spec.dur;
          if (p <= 0) return;

          const travel = overshoot(p / 0.76);
          const itemAlpha = smooth(p / 0.14);
          // Keep pickup offset inside the paper sheet so elements always read against PAPER.
          const itemStartX = idx === 0 ? -singleW * 0.12 : -singleW * 0.05;
          const dx = lerp(itemStartX, 0, travel);
          const dy = lerp(singleH * 0.045, 0, travel);
          const frameAlpha = p < 0.78 ? itemAlpha : 1 - smooth((p - 0.78) / 0.16);

          // Target box & drawing callback for item idx.
          let targetBox: Box;
          const paintItem = () => {
            if (idx === 0) {
              ctx.fillStyle = PRINT;
              ctx.font = `400 ${L.titleSize}px ${display}`;
              ctx.textAlign = "right";
              ctx.textBaseline = "alphabetic";
              ctx.fillText("Invoice", L.header.x + L.contentW, L.titleY);
            } else if (idx === 1) {
              ctx.fillStyle = GREY;
              ctx.font = `600 ${L.clientSize}px ${text}`;
              ctx.textAlign = "left";
              ctx.textBaseline = "alphabetic";
              ctx.fillText("{{client}}", L.header.x, L.clientY);
            } else if (idx <= 4) {
              const r = idx - 2;
              drawRow(ctx, L, r, L.tableTop + r * L.rowPitch, 0, ROWS_P1[r], text, 0);
            } else {
              ctx.save();
              ctx.translate(L.qr.x, L.qr.y);
              ctx.scale(L.qr.w, L.qr.h);
              ctx.fillStyle = PRINT;
              ctx.fill(QR_PATH);
              ctx.restore();
            }
          };

          if (idx === 0) targetBox = L.titleBox;
          else if (idx === 1) {
            const cw = measure(ctx, `600 ${L.clientSize}px ${text}`, "{{client}}");
            targetBox = { x: L.header.x, y: L.clientBox.y, w: cw, h: L.clientBox.h };
          } else if (idx <= 4) {
            const r = idx - 2;
            targetBox = { x: L.header.x, y: L.tableTop + r * L.rowPitch, w: L.contentW, h: L.rowPitch };
          } else {
            targetBox = L.qr;
          }

          ctx.save();
          ctx.translate(dx, dy);
          ctx.globalAlpha = itemAlpha;
          paintItem();
          drawSelection(ctx, targetBox, frameAlpha);
          ctx.restore();

          // Flash one dashed alignment guide when the element snaps.
          if (p >= 0.64 && p <= 0.96) {
            const flash = Math.sin(((p - 0.64) / 0.32) * Math.PI);
            ctx.save();
            ctx.globalAlpha = flash * 0.78;
            ctx.strokeStyle = GREY;
            ctx.lineWidth = 1;
            ctx.setLineDash([4, 4]);
            ctx.beginPath();
            if (spec.guide === "right") {
              const gx = L.header.x + L.contentW;
              ctx.moveTo(gx, -singleH * 0.45);
              ctx.lineTo(gx, singleH * 0.45);
            } else if (spec.guide === "left") {
              const gx = L.header.x;
              ctx.moveTo(gx, -singleH * 0.45);
              ctx.lineTo(gx, singleH * 0.45);
            } else {
              const gy = L.qr.y + L.qr.h;
              ctx.moveTo(-singleW * 0.44, gy);
              ctx.lineTo(singleW * 0.44, gy);
            }
            ctx.stroke();
            ctx.restore();
          }

          if (p >= 0.85) settledBoxes.push(targetBox);

          // Track active pointer between pickup, drop, and moving to the next item.
          if (p < 1) {
            const grabX = targetBox.x + targetBox.w * 0.78;
            const grabY = targetBox.y + targetBox.h * 0.85;
            if (p <= 0.78) {
              activePtrX = grabX + dx;
              activePtrY = grabY + dy;
              activePtrAlpha = idx === 0 ? smooth(p / 0.14) : 1;
            } else {
              const nextSpec = BEAT3_ITEMS[idx + 1];
              const glide = smooth((p - 0.78) / 0.22);
              if (nextSpec) {
                const nextBox =
                  idx + 1 === 1
                    ? L.clientBox
                    : idx + 1 <= 4
                      ? { x: L.header.x, y: L.tableTop + (idx + 1 - 2) * L.rowPitch, w: L.contentW, h: L.rowPitch }
                      : L.qr;
                activePtrX = lerp(grabX, nextBox.x + nextBox.w * 0.78 - singleW * 0.05, glide);
                activePtrY = lerp(grabY, nextBox.y + nextBox.h * 0.85 + singleH * 0.045, glide);
                activePtrAlpha = 1;
              } else {
                activePtrX = grabX + glide * 24;
                activePtrY = grabY + glide * 18;
                activePtrAlpha = 1 - glide;
              }
            }
          }
        });

        if (force > 0.05) {
          const hit = hoveredElement(px, py, cx, cy, tilt, settledBoxes);
          if (hit) drawSelection(ctx, hit, 0.9 * force);
        }

        drawPointer(ctx, activePtrX, activePtrY, pointerScale, activePtrAlpha);
        ctx.restore();
        return;
      }

      // Beat 4: Data fills {{client}} -> Fielding & Co., fills rows, Page 2 slides out behind.
      const spread = spreadMetrics(w, singleW, singleH);
      if (beat === 3) {
        const u = beatClock;
        const spreadT = smooth((u - 0.75) / 0.55);
        const sc = lerp(1, spread.fitScale, spreadT);
        const pw = singleW * sc;
        const ph = singleH * sc;
        const sep = lerp(0, spread.sep, spreadT);

        const L = layoutPage(ctx, pw, ph, w, display, text);
        const p1X = w / 2 - sep / 2 + parX;
        const p1Y = h / 2 + parY;
        const p2X = w / 2 + lerp(-sep / 2, sep / 2, spreadT) + parX * 0.72;
        const p2Y = h / 2 + parY * 0.72;

        // Page 2 behind Page 1.
        if (spreadT > 0.01) {
          const footerAlpha = smooth((u - 1.15) / 0.38);
          ctx.save();
          ctx.translate(p2X, p2Y);
          ctx.rotate(tilt * 0.8);
          drawPageSurface(ctx, pw, ph, Math.max(2, pw * 0.012), true);
          drawPageTwo(ctx, L, text, (u - 0.92) / 0.75, footerAlpha);
          ctx.restore();
        }

        // Page 1 in front.
        ctx.save();
        ctx.translate(p1X, p1Y);
        ctx.rotate(tilt);
        drawPageSurface(ctx, pw, ph, Math.max(2, pw * 0.012), spreadT > 0.01);
        drawMark(ctx, L.logo.x, L.logo.y, L.logo.w, PRINT);
        ctx.fillStyle = PRINT;
        ctx.beginPath();
        ctx.roundRect(L.header.x, L.header.y, L.header.w, L.header.h, Math.max(1.5, pw * 0.006));
        ctx.fill();

        ctx.font = `400 ${L.titleSize}px ${display}`;
        ctx.textAlign = "right";
        ctx.textBaseline = "alphabetic";
        ctx.fillText("Invoice", L.header.x + L.contentW, L.titleY);

        // Letter-by-letter replacement of {{client}} with Fielding & Co.
        const targetName = CLIENTS[0];
        let shownClient = "{{client}}";
        let clientColor = GREY;
        if (u < 0.22) {
          const remain = Math.max(0, Math.round(lerp(10, 0, u / 0.22)));
          shownClient = "{{client}}".slice(0, remain);
        } else {
          const typed = Math.min(targetName.length, Math.round(lerp(0, targetName.length, smooth((u - 0.22) / 0.45))));
          shownClient = targetName.slice(0, typed);
          clientColor = PRINT;
        }
        ctx.fillStyle = clientColor;
        ctx.font = `600 ${L.clientSize}px ${text}`;
        ctx.textAlign = "left";
        ctx.fillText(shownClient, L.header.x, L.clientY);

        // First 3 rows fill in, then remaining rows arrive to reach bottom of page.
        for (let r = 0; r < L.maxRows; r++) {
          if (r < 3) {
            const fillK = smooth((u - (0.24 + r * 0.14)) / 0.25);
            drawRow(ctx, L, r, L.tableTop + r * L.rowPitch, fillK, ROWS_P1[r], text, 0);
          } else {
            const arriveK = smooth((u - (0.62 + (r - 3) * 0.14)) / 0.28);
            if (arriveK <= 0.01) continue;
            ctx.save();
            ctx.globalAlpha = arriveK;
            drawRow(ctx, L, r, L.tableTop + r * L.rowPitch + (1 - arriveK) * 8, 1, ROWS_P1[r], text, 0);
            ctx.restore();
          }
        }

        ctx.save();
        ctx.translate(L.qr.x, L.qr.y);
        ctx.scale(L.qr.w, L.qr.h);
        ctx.fillStyle = PRINT;
        ctx.fill(QR_PATH);
        ctx.restore();

        const p1Footer = smooth((u - 1.1) / 0.35);
        if (p1Footer > 0.01) {
          ctx.save();
          ctx.globalAlpha = p1Footer;
          ctx.font = `500 ${L.footerSize}px ${text}`;
          ctx.fillStyle = GREY;
          ctx.textAlign = "right";
          ctx.fillText("Page 1 of 2", L.header.x + L.contentW, L.footerY);
          ctx.restore();
        }

        if (force > 0.05) {
          const hit = hoveredElement(px, py, p1X, p1Y, tilt, [L.logo, L.titleBox, L.clientBox, L.header, L.qr]);
          if (hit) drawSelection(ctx, hit, 0.9 * force);
        }
        ctx.restore();
        return;
      }

      // Beat 5 & Beat 6 share fan geometry so closing the fan is completely continuous.
      const fan = fanParams(w, h, singleW, singleH);

      if (beat === 4) {
        const u = beatClock;
        // Gather from Beat 4's two-page spread into the centered fan without a jump.
        const gather = smooth(u / 0.42);
        const curW = lerp(spread.pw, fan.pw, gather);
        const curH = lerp(spread.ph, fan.ph, gather);
        const curL = layoutPage(ctx, curW, curH, w, display, text);
        const pageR = Math.max(2, curW * 0.012);
        const originX = lerp(-spread.sep / 2, 0, gather);

        const cycle = Math.min(4, Math.floor(u / DEAL_STEP));
        const inCycle = u - cycle * DEAL_STEP;
        const swapStart = DEAL_STEP - 0.34;
        const swapK = cycle < 4 && inCycle > swapStart ? clamp((inCycle - swapStart) / 0.34) : 0;

        type CardDraw = {
          client: number;
          dx: number;
          dy: number;
          rot: number;
          z: number;
          depth: number;
          alpha: number;
          isFront: boolean;
        };
        const cards: CardDraw[] = [];

        for (let s = 0; s < 5; s++) {
          const client = (cycle + s) % 5;
          // Cards 1..4 deal out sequentially from behind card 0 once gathered.
          const cardOpen = s === 0 ? 1 : smooth((u - 0.12 - (s - 1) * 0.07) / 0.36);
          const posA = fanSlot(s, fan.stepX, fan.stepY, fan.stepAngle);
          const posB = fanSlot(s === 0 ? 4 : s - 1, fan.stepX, fan.stepY, fan.stepAngle);

          let dx: number;
          let dy: number;
          let rot: number;
          let z: number;

          if (s === 0 && swapK > 0) {
            const swing = Math.sin(smooth(swapK) * Math.PI) * fan.swingX;
            dx = lerp(posA.dx, posB.dx, smooth(swapK)) + swing;
            dy = lerp(posA.dy, posB.dy, smooth(swapK)) - Math.sin(smooth(swapK) * Math.PI) * curH * 0.04;
            rot = lerp(posA.rot, posB.rot, smooth(swapK)) + Math.sin(smooth(swapK) * Math.PI) * 0.09;
            z = swapK < 0.5 ? 5 : -1;
          } else {
            const move = smooth(swapK);
            dx = lerp(posA.dx, posB.dx, move) * cardOpen;
            dy = lerp(posA.dy, posB.dy, move) * cardOpen;
            rot = lerp(posA.rot, posB.rot, move) * cardOpen;
            z = 4 - s;
          }

          cards.push({
            client,
            dx: originX + dx,
            dy,
            rot,
            z,
            depth: s === 0 && swapK >= 0.5 ? 4 : s,
            alpha: 1,
            isFront: (swapK < 0.5 && s === 0) || (swapK >= 0.5 && s === 1),
          });
        }

        // Page 2 from Beat 4 tucks solidly behind the stack during the opening 0.42s.
        if (gather < 0.98) {
          ctx.save();
          ctx.translate(w / 2 + lerp(spread.sep / 2, 0, gather) + parX * 0.72, h / 2 + parY * 0.72);
          ctx.rotate(tilt * 0.8);
          drawPageSurface(ctx, curW, curH, pageR, true);
          drawPageTwo(ctx, curL, text, 2, 1);
          ctx.restore();
        }

        cards.sort((a, b) => a.z - b.z);
        for (const card of cards) {
          const depthScale = 1 - card.depth * 0.14;
          const cx = w / 2 + card.dx + parX * depthScale;
          const cy = h / 2 + card.dy + parY * depthScale;
          const r = card.rot + tilt * depthScale;
          const footerFade = card.isFront && u < 0.3 ? 1 - smooth(u / 0.3) : 0;

          ctx.save();
          ctx.globalAlpha = card.alpha;
          ctx.translate(cx, cy);
          ctx.rotate(r);
          drawPageSurface(ctx, curW, curH, pageR, true);
          drawFinishedInvoice(
            ctx,
            curL,
            card.client,
            display,
            text,
            1,
            footerFade > 0.02 ? "Page 1 of 2" : undefined,
          );
          if (card.isFront && force > 0.05) {
            const hit = hoveredElement(px, py, cx, cy, r, [curL.logo, curL.titleBox, curL.clientBox, curL.header, curL.qr]);
            if (hit) drawSelection(ctx, hit, 0.9 * force);
          }
          ctx.restore();
        }
        return;
      }

      // Beat 6: Fan closes onto Lantern Cafe, content clears, page shrinks back into logo hole.
      const u = beatClock;
      const closeFan = 1 - smooth(u / 0.38);
      const contentFade = 1 - smooth((u - 0.1) / 0.32);

      if (u < 0.44) {
        // Fan closes solidly onto the 5th client (Lantern Cafe, index 4) while resizing to single page.
        const expand = smooth(u / 0.44);
        const curW = lerp(fan.pw, singleW, expand);
        const curH = lerp(fan.ph, singleH, expand);
        const curL = layoutPage(ctx, curW, curH, w, display, text);
        const curR = Math.max(2, curW * 0.012);

        for (let s = 4; s >= 0; s--) {
          if (s > 0 && closeFan <= 0.01) continue;
          const { dx, dy, rot } = fanSlot(s, fan.stepX, fan.stepY, fan.stepAngle);
          const client = (4 + s) % 5;
          const cx = w / 2 + dx * closeFan + parX * (1 - s * 0.12);
          const cy = h / 2 + dy * closeFan + parY * (1 - s * 0.12);
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(rot * closeFan + tilt);
          drawPageSurface(ctx, curW, curH, curR, closeFan > 0.02);
          drawFinishedInvoice(ctx, curL, client, display, text, contentFade);
          ctx.restore();
        }
        return;
      }

      // Shrink back from A4 page (m = 1) to logo plate with cutout P (m = 0).
      const shrinkK = (u - 0.44) / 0.66;
      const m = 1 - clamp(shrinkK);
      // Wait until the shrinking plate is clear above the wordmark before fading text back in.
      const textFade = smooth((u - 1.05) / 0.25);
      drawLogoMorph(ctx, w, h, m, textFade, px, py, force, display, text);
    },
  };
}
