// The Pagewright mark in one ink colour, on a 40 by 40 grid. Shared by the card and its drawing.
export const MARK = {
  corners: "M3.2 8.2V3.2H8.2M31.8 3.2H36.8V8.2M3.2 31.8V36.8H8.2M36.8 31.8V36.8H31.8",
  page: "M8 6.5H27L32 11.5V33.5H8V6.5Z",
  fold: "M27 6.5V11.5H32L27 6.5Z",
  letter:
    "M12.5 11.8H20.8C24.4 11.8 26.4 13.8 26.4 16.7C26.4 19.6 24.4 21.6 20.8 21.6H15.5V28.4H17.4V29.6H11.2V28.4H12.5V11.8ZM15.5 14.2V19.2H20.4C22.3 19.2 23.4 18.2 23.4 16.7C23.4 15.2 22.3 14.2 20.4 14.2H15.5Z",
  wave: "M18.2 24.2L20.5 29.4L22.9 25.1L25.3 29.4L27.6 24.2",
} as const;

/** Draws the mark on a canvas, size by size pixels, with its top left corner at x, y. */
export function drawMark(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 40, size / 40);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.5;
  ctx.lineJoin = "miter";
  ctx.lineCap = "square";
  ctx.stroke(new Path2D(MARK.corners));
  ctx.stroke(new Path2D(MARK.page));
  ctx.fill(new Path2D(MARK.fold));
  ctx.fill(new Path2D(MARK.letter));
  ctx.lineWidth = 1.7;
  ctx.stroke(new Path2D(MARK.wave));
  ctx.beginPath();
  ctx.arc(22.9, 23.1, 1.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Decoration only: the project name sits beside it. */
export function PagewrightLogo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 40" fill="none" aria-hidden="true" focusable="false">
      <g stroke="currentColor" strokeLinecap="square" strokeLinejoin="miter">
        <path d={MARK.corners} strokeWidth="1.5" />
        <path d={MARK.page} strokeWidth="1.5" />
        <path d={MARK.wave} strokeWidth="1.7" />
      </g>
      <g fill="currentColor">
        <path d={MARK.fold} />
        <path d={MARK.letter} />
        <circle cx="22.9" cy="23.1" r="1.2" />
      </g>
    </svg>
  );
}
