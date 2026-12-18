import type { CSSProperties, ReactNode } from "react";
import s from "./Story.module.css";

// Small drawing pieces for the story figures. Every drawing is 560 by 360 units.
// Any piece can take a cue: `at` is the step it appears at, `off` the step it leaves at,
// `from` the offset it slides in from, `grow` makes it grow into place, `draw` draws the
// line in. Pieces without a cue are always there.

export type Cue = {
  at?: number;
  off?: number;
  from?: readonly [number, number];
  grow?: boolean;
  draw?: boolean;
};

type Extra = { className?: string };

export function cue({ at, off, from, grow, draw }: Cue, { className }: Extra = {}) {
  const cued = at !== undefined || off !== undefined || draw;
  const classes = [
    cued && s.cue,
    draw && s.draw,
    from && s.slide,
    grow && s.grow,
    className,
  ]
    .filter(Boolean)
    .join(" ");
  return {
    ...(cued ? { "data-at": at ?? 0, "data-off": off } : {}),
    ...(draw ? { pathLength: 1 } : {}),
    className: classes || undefined,
    style: from ? ({ "--fx": `${from[0]}px`, "--fy": `${from[1]}px` } as CSSProperties) : undefined,
  };
}

const W = 560;
const H = 360;

export function Figure({
  steps,
  pace,
  label,
  children,
}: {
  steps: number;
  pace?: number;
  label: string;
  children: ReactNode;
}) {
  return (
    <figure className={s.figure} data-figure="" data-steps={steps} data-pace={pace}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
        {children}
      </svg>
    </figure>
  );
}

type Piece = Cue & { children?: ReactNode; soft?: boolean; dashed?: boolean };

const tone = ({ soft, dashed }: { soft?: boolean; dashed?: boolean }) =>
  [soft && s.soft, dashed && s.dashed].filter(Boolean).join(" ") || undefined;

export function G({ children, soft, dashed, draw, ...c }: Piece) {
  // A group can't draw itself in: its lines don't share one length. Treat it as cued.
  const cues = draw ? { at: 0, ...c } : c;
  return <g {...cue(cues, { className: tone({ soft, dashed }) })}>{children}</g>;
}

/** A mouse pointer, its tip at x, y. */
export function Pointer({ x, y, ...c }: Piece & { x: number; y: number }) {
  return (
    <Path
      d={`M${x} ${y}V${y + 30}L${x + 8} ${y + 22}L${x + 14} ${y + 35}L${x + 20} ${y + 32}L${x + 14} ${y + 20}H${x + 24}Z`}
      {...c}
    />
  );
}

/** A house, the sign for a property listing. Its base sits at y. */
export function House({ x, y, size = 1, ...c }: Piece & { x: number; y: number; size?: number }) {
  const k = size;
  return (
    <Path
      d={`M${x - 16 * k} ${y}V${y - 18 * k}L${x} ${y - 32 * k}L${x + 16 * k} ${y - 18 * k}V${y}ZM${x - 5 * k} ${y}V${y - 10 * k}H${x + 5 * k}V${y}`}
      {...c}
    />
  );
}

/** A loop that turns while the drawing is on screen, centred on x, y. */
export function Spinner({ x, y, r, children }: { x: number; y: number; r: number; children: ReactNode }) {
  return (
    <g className={s.spin}>
      <circle cx={x} cy={y} r={r} stroke="none" />
      {children}
    </g>
  );
}

export function Path({ d, soft, dashed, ...c }: Piece & { d: string }) {
  return <path d={d} {...cue(c, { className: tone({ soft, dashed }) })} />;
}

export function Fill({ d, ...c }: Cue & { d: string }) {
  return <path d={d} {...cue(c, { className: s.fill })} />;
}

export function Dot({ x, y, r = 5, ...c }: Cue & { x: number; y: number; r?: number }) {
  return <circle cx={x} cy={y} r={r} {...cue(c, { className: s.fill })} />;
}

export function Circle({ x, y, r, soft, dashed, ...c }: Piece & { x: number; y: number; r: number }) {
  return <circle cx={x} cy={y} r={r} {...cue(c, { className: tone({ soft, dashed }) })} />;
}

export function Box({
  x,
  y,
  w,
  h,
  r = 10,
  solid,
  soft,
  dashed,
  ...c
}: Piece & { x: number; y: number; w: number; h: number; r?: number; solid?: boolean }) {
  const className = [solid && s.ground, tone({ soft, dashed })].filter(Boolean).join(" ") || undefined;
  return <rect x={x} y={y} width={w} height={h} rx={r} {...cue(c, { className })} />;
}

export function Label({
  x,
  y,
  size = 30,
  anchor = "middle",
  note,
  children,
  ...c
}: Cue & { x: number; y: number; size?: number; anchor?: "start" | "middle" | "end"; note?: boolean; children: ReactNode }) {
  return (
    <text x={x} y={y} fontSize={size} textAnchor={anchor} {...cue(c, { className: note ? s.note : s.label })}>
      {children}
    </text>
  );
}

/** A sheet of paper with a folded corner and a few lines of text. */
export function Page({
  x,
  y,
  w = 150,
  h = 200,
  lines = 5,
  solid = true,
  ...c
}: Piece & { x: number; y: number; w?: number; h?: number; lines?: number; solid?: boolean }) {
  const f = Math.min(28, w * 0.18);
  return (
    <G {...c}>
      <path
        d={`M${x} ${y}H${x + w - f}L${x + w} ${y + f}V${y + h}H${x}Z`}
        className={solid ? s.ground : undefined}
      />
      <path d={`M${x + w - f} ${y}V${y + f}H${x + w}`} />
      {Array.from({ length: lines }, (_, i) => (
        <path
          key={i}
          className={s.soft}
          d={`M${x + 18} ${y + 34 + i * 20}H${x + w - (i === lines - 1 ? w * 0.45 : 18)}`}
        />
      ))}
    </G>
  );
}

/** A person: a head and shoulders. */
export function Person({ x, y, size = 1, ...c }: Piece & { x: number; y: number; size?: number }) {
  const k = size;
  return (
    <G {...c}>
      <circle cx={x} cy={y} r={13 * k} />
      <path d={`M${x - 25 * k} ${y + 46 * k}C${x - 25 * k} ${y + 22 * k} ${x + 25 * k} ${y + 22 * k} ${x + 25 * k} ${y + 46 * k}`} />
    </G>
  );
}

export function Check({ x, y, size = 1, ...c }: Piece & { x: number; y: number; size?: number }) {
  const k = size;
  return <Path d={`M${x - 12 * k} ${y}L${x - 3 * k} ${y + 10 * k}L${x + 14 * k} ${y - 11 * k}`} {...c} />;
}

export function Cross({ x, y, size = 1, ...c }: Piece & { x: number; y: number; size?: number }) {
  const k = 11 * size;
  return <Path d={`M${x - k} ${y - k}L${x + k} ${y + k}M${x + k} ${y - k}L${x - k} ${y + k}`} {...c} />;
}

export function Lock({ x, y, size = 1, open, ...c }: Piece & { x: number; y: number; size?: number; open?: boolean }) {
  const k = size;
  return (
    <G {...c}>
      <rect x={x - 15 * k} y={y - 4 * k} width={30 * k} height={24 * k} rx={4 * k} className={s.ground} />
      <path
        d={
          open
            ? `M${x - 9 * k} ${y - 4 * k}V${y - 14 * k}A${9 * k} ${9 * k} 0 0 1 ${x + 9 * k} ${y - 16 * k}`
            : `M${x - 9 * k} ${y - 4 * k}V${y - 12 * k}A${9 * k} ${9 * k} 0 0 1 ${x + 9 * k} ${y - 12 * k}V${y - 4 * k}`
        }
      />
    </G>
  );
}

export function Envelope({ x, y, w = 64, h = 44, ...c }: Piece & { x: number; y: number; w?: number; h?: number }) {
  return (
    <G {...c}>
      <rect x={x} y={y} width={w} height={h} rx={5} className={s.ground} />
      <path d={`M${x + 3} ${y + 4}L${x + w / 2} ${y + h * 0.58}L${x + w - 3} ${y + 4}`} />
    </G>
  );
}

export function Server({ x, y, w = 84, h = 110, ...c }: Piece & { x: number; y: number; w?: number; h?: number }) {
  const rows = 3;
  const rh = h / rows;
  return (
    <G {...c}>
      {Array.from({ length: rows }, (_, i) => (
        <g key={i}>
          <rect x={x} y={y + i * rh} width={w} height={rh - 6} rx={6} className={s.ground} />
          <circle cx={x + 16} cy={y + i * rh + (rh - 6) / 2} r={3.5} className={s.fill} />
          <path className={s.soft} d={`M${x + 32} ${y + i * rh + (rh - 6) / 2}H${x + w - 14}`} />
        </g>
      ))}
    </G>
  );
}

/** A browser window, with a bar of three dots on top. */
export function Browser({ x, y, w = 150, h = 100, lines = 2, ...c }: Piece & { x: number; y: number; w?: number; h?: number; lines?: number }) {
  return (
    <G {...c}>
      <rect x={x} y={y} width={w} height={h} rx={8} className={s.ground} />
      <path d={`M${x} ${y + 20}H${x + w}`} />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={x + 12 + i * 10} cy={y + 10} r={2.5} className={s.fill} />
      ))}
      {Array.from({ length: lines }, (_, i) => (
        <path key={i} className={s.soft} d={`M${x + 14} ${y + 38 + i * 16}H${x + w - (i ? w * 0.4 : 14)}`} />
      ))}
    </G>
  );
}

export function Phone({ x, y, w = 76, h = 136, ...c }: Piece & { x: number; y: number; w?: number; h?: number }) {
  return (
    <G {...c}>
      <rect x={x} y={y} width={w} height={h} rx={14} className={s.ground} />
      <path d={`M${x + w / 2 - 10} ${y + 10}H${x + w / 2 + 10}`} />
    </G>
  );
}

/** A chat bubble, with its tail on one side. */
export function Bubble({
  x,
  y,
  w = 120,
  h = 44,
  tail = "left",
  lines = 1,
  ...c
}: Piece & { x: number; y: number; w?: number; h?: number; tail?: "left" | "right"; lines?: number }) {
  const tx = tail === "left" ? x + 14 : x + w - 14;
  const dir = tail === "left" ? -1 : 1;
  return (
    <G {...c}>
      <path
        className={s.ground}
        d={`M${x + 12} ${y}H${x + w - 12}Q${x + w} ${y} ${x + w} ${y + 12}V${y + h - 12}Q${x + w} ${y + h} ${x + w - 12} ${y + h}H${tx + 8 * -dir}L${tx + dir * 10} ${y + h + 12}L${tx - 4 * dir} ${y + h}H${x + 12}Q${x} ${y + h} ${x} ${y + h - 12}V${y + 12}Q${x} ${y} ${x + 12} ${y}Z`}
      />
      {Array.from({ length: lines }, (_, i) => (
        <path key={i} className={s.soft} d={`M${x + 16} ${y + h / (lines + 1) * (i + 1)}H${x + w - (i === lines - 1 && lines > 1 ? w * 0.4 : 16)}`} />
      ))}
    </G>
  );
}

export function Clock({ x, y, r = 28, hand = 0, ...c }: Piece & { x: number; y: number; r?: number; hand?: number }) {
  const a = (hand / 12) * Math.PI * 2 - Math.PI / 2;
  return (
    <G {...c}>
      <circle cx={x} cy={y} r={r} className={s.ground} />
      <path d={`M${x} ${y}V${y - r * 0.6}M${x} ${y}L${x + Math.cos(a) * r * 0.45} ${y + Math.sin(a) * r * 0.45}`} />
    </G>
  );
}

/** A public building with columns: the Deeds Office. */
export function Building({ x, y, w = 150, ...c }: Piece & { x: number; y: number; w?: number }) {
  const h = w * 0.78;
  const cols = 4;
  return (
    <G {...c}>
      <path className={s.ground} d={`M${x - 8} ${y + h * 0.3}L${x + w / 2} ${y}L${x + w + 8} ${y + h * 0.3}Z`} />
      {Array.from({ length: cols }, (_, i) => {
        const cx = x + 16 + (i * (w - 32)) / (cols - 1);
        return <path key={i} d={`M${cx} ${y + h * 0.38}V${y + h * 0.88}`} />;
      })}
      <path d={`M${x} ${y + h * 0.34}H${x + w}M${x - 6} ${y + h * 0.92}H${x + w + 6}M${x - 12} ${y + h}H${x + w + 12}`} />
    </G>
  );
}

/** A straight arrow from one point to another. */
export function Arrow({ x1, y1, x2, y2, soft, dashed, ...c }: Piece & { x1: number; y1: number; x2: number; y2: number }) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const k = 11;
  const h1 = [x2 - k * Math.cos(a - 0.5), y2 - k * Math.sin(a - 0.5)];
  const h2 = [x2 - k * Math.cos(a + 0.5), y2 - k * Math.sin(a + 0.5)];
  return (
    <G soft={soft} {...c}>
      <path className={dashed ? s.dashed : undefined} d={`M${x1} ${y1}L${x2} ${y2}`} />
      <path d={`M${h1[0]} ${h1[1]}L${x2} ${y2}L${h2[0]} ${h2[1]}`} />
    </G>
  );
}

/** A signature scribble that fits in a box. */
export function Scribble({ x, y, w = 110, ...c }: Piece & { x: number; y: number; w?: number }) {
  const k = w / 110;
  const p = (px: number, py: number) => `${x + px * k} ${y + py * k}`;
  return (
    <Path
      d={`M${p(0, 10)}C${p(10, -22)} ${p(22, -18)} ${p(18, 8)}S${p(26, 30)} ${p(40, 0)}S${p(52, 10)} ${p(58, 4)}C${p(64, -4)} ${p(70, 14)} ${p(78, 6)}S${p(96, -6)} ${p(110, -2)}`}
      {...c}
    />
  );
}

export { s as styles };
