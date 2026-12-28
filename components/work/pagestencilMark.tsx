// The PageStencil logo in one ink colour, on a 48 by 48 grid: a page with a P cut out of it,
// like a stencil. Shared by the card and its drawing.
export const MARK = {
  page: "M10 2H38A5 5 0 0 1 43 7V41A5 5 0 0 1 38 46H10A5 5 0 0 1 5 41V7A5 5 0 0 1 10 2Z",
  stem: "M13 10V38H20V10Z",
  bowl: "M23.5 10V28H26A9 9 0 0 0 26 10Z",
} as const;

const WHOLE = `${MARK.page}${MARK.stem}${MARK.bowl}`;

/** Draws the logo on a canvas, size by size pixels, with its top left corner at x, y. The P is a real hole. */
export function drawMark(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 48, size / 48);
  ctx.fillStyle = color;
  ctx.fill(new Path2D(WHOLE), "evenodd");
  ctx.restore();
}

/** Decoration only: the project name sits beside it. */
export function PageStencilLogo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path d={WHOLE} fill="currentColor" fillRule="evenodd" />
    </svg>
  );
}
