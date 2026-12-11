// One animation loop for the whole page, so scrolling, the hero and the cursor ring
// are always computed in the same frame. It stops when nothing is moving.

type FrameCallback = (now: number, dt: number) => boolean;

const callbacks: { run: FrameCallback; order: number }[] = [];
let rafId = 0;
let lastTime = 0;

function tick(now: number) {
  const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 1 / 60;
  lastTime = now;

  let busy = false;
  for (const { run } of [...callbacks]) {
    if (run(now, dt)) busy = true;
  }

  if (busy) {
    rafId = window.requestAnimationFrame(tick);
  } else {
    rafId = 0;
    lastTime = 0;
  }
}

export function wake() {
  if (!rafId) rafId = window.requestAnimationFrame(tick);
}

/** Lower `order` runs first. Return true from the callback to keep the loop alive. */
export function onFrame(run: FrameCallback, order: number) {
  const entry = { run, order };
  callbacks.push(entry);
  callbacks.sort((a, b) => a.order - b.order);
  return () => {
    const index = callbacks.indexOf(entry);
    if (index >= 0) callbacks.splice(index, 1);
  };
}
