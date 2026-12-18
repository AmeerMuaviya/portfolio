"use client";

import { useEffect, useRef } from "react";
import { onFrame, wake } from "@/components/motion/ticker";
import { isPrerendering } from "@/components/motion/prerender";
import { clamp, type Env, type Scene } from "./scene";
import type { SceneName } from "./scenes";

type Props = {
  scene: SceneName;
  label: string;
  className?: string;
};

/** Runs a scene on a canvas, only while it is on screen. */
export function mountScene(canvas: HTMLCanvasElement, load: () => Promise<Scene>) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};

  const card = canvas.closest("[data-card]");
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let scene: Scene | null = null;
  let loading = false;
  let disposed = false;
  let visible = false;
  let dirty = true;
  let pointerX = 0;
  let pointerY = 0;
  let over = false;

  const env: Env = {
    w: 0,
    h: 0,
    t: 0,
    dt: 0,
    progress: 0,
    px: 0,
    py: 0,
    force: 0,
    still: motionQuery.matches,
    display: "Impact, sans-serif",
    text: "sans-serif",
  };

  const redraw = () => {
    dirty = true;
    if (!isPrerendering()) wake();
  };

  const resize = () => {
    env.w = canvas.clientWidth;
    env.h = canvas.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, env.w < 700 ? 2 : 1.5);
    canvas.width = Math.round(env.w * dpr);
    canvas.height = Math.round(env.h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const root = getComputedStyle(document.documentElement);
    env.display = `${root.getPropertyValue("--font-display").trim()}, Impact, sans-serif`;
    env.text = `${root.getPropertyValue("--font-text").trim()}, sans-serif`;
    redraw();
  };

  const frame = (_now: number, dt: number) => {
    if (isPrerendering() || !scene || !visible || env.w === 0 || card?.hasAttribute("data-covered")) return false;
    env.still = motionQuery.matches;
    if (env.still && !dirty) return false;
    dirty = false;

    env.dt = dt;
    if (env.still) {
      env.t = 100;
      env.progress = 1;
      env.force = 0;
    } else {
      env.t += dt;
      const vh = window.innerHeight;
      const target = clamp((vh * 0.92 - canvas.getBoundingClientRect().top) / (vh * 0.72));
      env.progress += clamp((target - env.progress) * (1 - Math.exp(-dt * 7)), -dt, dt * 2);
      if (env.force < 0.02 && over) {
        env.px = pointerX;
        env.py = pointerY;
      }
      const k = 1 - Math.exp(-dt * 9);
      env.px += (pointerX - env.px) * k;
      env.py += (pointerY - env.py) * k;
      env.force += ((over ? 1 : 0) - env.force) * (1 - Math.exp(-dt * 4));
    }

    ctx.clearRect(0, 0, env.w, env.h);
    ctx.globalAlpha = 1;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    scene.draw(ctx, env);
    return !env.still;
  };

  const onMove = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    pointerX = e.clientX - rect.left;
    pointerY = e.clientY - rect.top;
    over = true;
    if (motionQuery.matches) redraw();
  };
  const onLeave = () => {
    over = false;
  };
  const onDown = (e: PointerEvent) => {
    onMove(e);
    scene?.press?.(pointerX, pointerY);
    redraw();
  };

  // Load a little before it is needed, run only while it can be seen.
  const near = new IntersectionObserver(
    (entries) => {
      if (loading || !entries.some((entry) => entry.isIntersecting)) return;
      loading = true;
      near.disconnect();
      void Promise.all([load(), document.fonts.ready]).then(([loaded]) => {
        if (disposed) return;
        scene = loaded;
        redraw();
      });
    },
    { rootMargin: "600px 0px" },
  );
  const onScreen = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    if (visible) redraw();
  });
  const sizes = new ResizeObserver(resize);

  const removeFrame = onFrame(frame, 3);
  near.observe(canvas);
  onScreen.observe(canvas);
  sizes.observe(canvas);

  const listeners = new AbortController();
  const options = { passive: true, signal: listeners.signal };
  canvas.addEventListener("pointermove", onMove, options);
  canvas.addEventListener("pointerdown", onDown, options);
  canvas.addEventListener("pointerleave", onLeave, options);
  canvas.addEventListener("pointercancel", onLeave, options);
  canvas.addEventListener("repaint", redraw, options);
  document.addEventListener("visibilitychange", wake, options);
  document.addEventListener("prerenderingchange", redraw, options);
  motionQuery.addEventListener("change", redraw, options);

  return () => {
    disposed = true;
    removeFrame();
    near.disconnect();
    onScreen.disconnect();
    sizes.disconnect();
    listeners.abort();
  };
}

export function Drawing({ scene, label, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    return mountScene(ref.current, async () => (await import("./scenes")).scenes[scene]());
  }, [scene]);

  return <canvas ref={ref} className={className} role="img" aria-label={label} />;
}
