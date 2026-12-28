"use client";

import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { onFrame, wake } from "@/components/motion/ticker";
import styles from "./Hero.module.css";
import type { PortraitController } from "./portrait";

type Box = { x: number; y: number; width: number; height: number };

type Layout = {
  /** Scroll distance over which the hero is pushed up into the nav. */
  distance: number;
  portrait: Box;
  portraitDocked: Box;
  words: {
    el: HTMLElement;
    cx: number;
    cy: number;
    dockedCx: number;
    dockedCy: number;
    /** The name lands in the font's normal width, so it widens a little on the way. */
    dockedScaleX: number;
    dockedScaleY: number;
    sway: number;
    /** On phones the name is stacked, so each word swings out around the head. */
    swing: number;
  }[];
};

const IDLE_AFTER = 2600;

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// Where the portrait looks while nobody is pointing at anything: move, hold, move on.
const GAZE: ReadonlyArray<readonly [number, number]> = [
  [0.72, 0.3],
  [0.3, 0.36],
  [0.56, 0.18],
  [0.76, 0.62],
];
const GAZE_SECONDS = 3;
const GAZE_HOLD = 0.5;

function idleGaze(seconds: number) {
  const stop = Math.floor(seconds / GAZE_SECONDS);
  const phase = seconds / GAZE_SECONDS - stop;
  const t = clamp((phase - GAZE_HOLD) / (1 - GAZE_HOLD));
  const eased = t * t * (3 - 2 * t);
  const from = GAZE[stop % GAZE.length];
  const to = GAZE[(stop + 1) % GAZE.length];
  return {
    x: lerp(from[0], to[0], eased),
    y: lerp(from[1], to[1], eased),
    // Seconds until the next glance starts, or 0 while one is under way.
    rest: Math.max(0, GAZE_HOLD - phase) * GAZE_SECONDS,
  };
}

export function HeroPortrait({ children }: { children: ReactNode }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [canvasReady, setCanvasReady] = useState(false);

  useEffect(() => {
    const stage = stageRef.current;
    const frame = frameRef.current;
    const canvas = canvasRef.current;
    const hero = stage?.closest<HTMLElement>("#hero");
    const header = document.querySelector<HTMLElement>("[data-site-header]");
    const slot = header?.querySelector<HTMLElement>("[data-nav-face]");
    const heroWords = hero?.querySelectorAll<HTMLElement>("[data-hero-name] > span");
    const navWords = header?.querySelectorAll<HTMLElement>("[data-nav-word]");
    if (!stage || !frame || !canvas || !hero || !header || !slot || !heroWords || !navWords) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let disposed = false;
    let controller: PortraitController | null = null;
    let ready = false;
    let layout: Layout | null = null;
    let width = 1;
    let height = 1;

    let pointerX = 0;
    let pointerY = 0;
    let pointerAt = -Infinity;
    let lookX = 0;
    let lookY = 0;
    let idleSeconds = 0;
    let idleTimer: ReturnType<typeof setTimeout> | undefined;
    let restingSince = 0;
    let parked = false;

    const maxDpr = () => (window.innerWidth <= 820 ? 1.5 : 1.75);

    const measure = () => {
      const still = motionQuery.matches;
      parked = false;
      hero.toggleAttribute("data-flight", !still);
      header.toggleAttribute("data-flight", !still);

      width = stage.clientWidth;
      height = stage.clientHeight;
      if (!layout) {
        // Arriving at a section from another page (/#work): go straight there. A smooth
        // scroll would drag the visitor through the whole flight into the nav.
        const target = window.location.hash.length > 1 ? document.getElementById(window.location.hash.slice(1)) : null;
        if (target && target !== hero) {
          const root = document.documentElement;
          root.style.scrollBehavior = "auto";
          target.scrollIntoView();
          root.style.scrollBehavior = "";
        }
        // No landing sequence when the page opens part-way down.
        if (window.scrollY > 40) hero.toggleAttribute("data-landed", true);
        lookX = width * GAZE[0][0];
        lookY = height * GAZE[0][1];
      }

      // offset* ignores transforms, so measuring mid-flight is safe.
      const portrait = {
        x: frame.offsetLeft,
        y: frame.offsetTop,
        width: frame.offsetWidth,
        height: frame.offsetHeight,
      };
      const slotRect = slot.getBoundingClientRect();
      const stacked = heroWords[1].offsetTop - heroWords[0].offsetTop > heroWords[0].offsetHeight * 0.5;

      layout = {
        distance: Math.max(200, hero.offsetHeight - header.offsetHeight - 16),
        portrait,
        portraitDocked: {
          x: slotRect.left,
          y: slotRect.top,
          width: slotRect.width,
          height: slotRect.height,
        },
        words: Array.from(heroWords, (el, index) => {
          const rect = navWords[index].getBoundingClientRect();
          return {
            el,
            cx: el.offsetLeft + el.offsetWidth / 2,
            cy: el.offsetTop + el.offsetHeight / 2,
            dockedCx: rect.left + rect.width / 2,
            dockedCy: rect.top + rect.height / 2,
            dockedScaleX: rect.width / el.offsetWidth,
            dockedScaleY: rect.height / el.offsetHeight,
            sway: index === 0 ? -16 : -20,
            swing: stacked ? width * (index === 0 ? -0.19 : 0.19) : 0,
          };
        }),
      };
    };

    const frameCallback = (now: number, dt: number) => {
      if (!layout || document.hidden) return false;
      const still = motionQuery.matches;
      const progress = clamp(window.scrollY / layout.distance);

      if (still) {
        header.style.setProperty("--dock", progress > 0.6 ? "1" : "0");
        hero.style.removeProperty("--away");
        hero.removeAttribute("data-leaving");
        hero.removeAttribute("data-flying");
        hero.removeAttribute("data-docked");
        header.removeAttribute("data-docked");
        frame.style.transform = "";
        for (const word of layout.words) word.el.style.transform = "";
      } else {
        header.style.setProperty("--dock", clamp((progress - 0.82) / 0.18).toFixed(3));
        hero.style.setProperty("--away", clamp(progress / 0.24).toFixed(3));
        hero.toggleAttribute("data-leaving", progress >= 0.24);
        hero.toggleAttribute("data-flying", progress > 0 && progress < 1);
        // Once landed, the nav's own small portrait takes over and this one rests.
        hero.toggleAttribute("data-docked", progress >= 1);
        header.toggleAttribute("data-docked", progress >= 1);
        if (progress >= 1 && parked) return false;
      }

      // Look at the pointer. With no pointer, or after it rests, look around.
      const p = still ? 0 : progress;
      const docked = p >= 1;
      const idle = now - pointerAt > IDLE_AFTER;
      let targetX = pointerX;
      let targetY = pointerY;
      let rest = 0;
      clearTimeout(idleTimer);
      if (still) {
        targetX = width * GAZE[0][0];
        targetY = height * GAZE[0][1];
      } else if (idle) {
        // Nothing is drawn while a glance is held, so add the time slept through.
        if (!docked) idleSeconds += restingSince ? (now - restingSince) / 1000 : dt;
        const gaze = idleGaze(idleSeconds);
        targetX = width * gaze.x;
        targetY = height * gaze.y;
        rest = gaze.rest;
      }
      restingSince = 0;
      const follow = still ? 1 : 1 - Math.exp(-dt * (idle ? 3 : 7));
      lookX += (targetX - lookX) * follow;
      lookY += (targetY - lookY) * follow;

      // One movement: everything travels in a straight line from hero to nav.
      const a = layout.portrait;
      const b = layout.portraitDocked;
      const box = {
        x: lerp(a.x, b.x, p),
        y: lerp(a.y, b.y, p),
        width: lerp(a.width, b.width, p),
        height: lerp(a.height, b.height, p),
      };

      if (!still) {
        const sway = (lookX / width - 0.5) * (1 - p);
        const arc = Math.sin(p * Math.PI);
        for (const word of layout.words) {
          const x = lerp(0, word.dockedCx - word.cx, p) + sway * word.sway + arc * word.swing;
          const y = lerp(0, word.dockedCy - word.cy, p);
          word.el.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${lerp(1, word.dockedScaleX, p).toFixed(5)}, ${lerp(1, word.dockedScaleY, p).toFixed(5)})`;
        }
        if (!ready) {
          frame.style.transform = `translate(${(box.x - a.x).toFixed(2)}px, ${(box.y - a.y).toFixed(2)}px) scale(${(box.width / a.width).toFixed(5)})`;
        }
      }

      let drew = true;
      if (controller) {
        // In the nav the canvas shrinks to the face, so it costs next to nothing.
        const view = docked
          ? { x: Math.floor(b.x) - 4, y: Math.floor(b.y) - 4, width: Math.ceil(b.width) + 8, height: Math.ceil(b.height) + 8 }
          : { x: 0, y: 0, width, height };
        drew = controller.render({ pointerX: lookX, pointerY: lookY, box, view, maxDpr: maxDpr() });
        if (drew && !ready) {
          ready = true;
          setCanvasReady(true);
        }
      }

      parked = docked && drew;
      if (still) return !drew;
      if (!drew || Math.hypot(targetX - lookX, targetY - lookY) > 0.4) return true;
      // Before WebGL is up there is nothing to animate, so let the page load in peace.
      if (!controller || docked) return false;
      if (idle && rest === 0) return true;

      // Sleep until the next glance, or until the pointer has rested long enough.
      if (idle) restingSince = now;
      idleTimer = setTimeout(wake, idle ? rest * 1000 : IDLE_AFTER - (now - pointerAt) + 20);
      return false;
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      pointerAt = performance.now();
      wake();
    };

    const onResize = () => {
      measure();
      wake();
    };

    const removeFrame = onFrame(frameCallback, 1);

    // Observing also reports the first size, right after layout, so startup never has to
    // force one. The words are observed because they change width when the font arrives.
    const observer = new ResizeObserver(onResize);
    for (const el of [hero, header, slot, ...heroWords, ...navWords]) observer.observe(el);
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerMove, { passive: true });
    document.addEventListener("visibilitychange", wake);
    motionQuery.addEventListener("change", onResize);

    // The still image is the first paint. The live version loads once the browser is free.
    const loadLivePortrait = async () => {
      try {
        const image = new Image();
        image.src = "/portrait-map.webp";
        const [{ createPortrait }] = await Promise.all([import("./portrait"), image.decode()]);
        if (disposed) return;
        controller = createPortrait(canvas, image, wake);
        wake();
      } catch {
        // Keep the still portrait.
      }
    };
    // On phones it waits for the page to settle, or for the first touch or scroll.
    let started = false;
    const start = () => {
      if (started || disposed) return;
      started = true;
      void loadLivePortrait();
    };
    const startTimer = setTimeout(start, window.innerWidth <= 820 ? 4000 : 250);
    window.addEventListener("pointerdown", start, { passive: true, once: true });
    window.addEventListener("scroll", start, { passive: true, once: true });

    return () => {
      disposed = true;
      clearTimeout(startTimer);
      clearTimeout(idleTimer);
      window.removeEventListener("pointerdown", start);
      window.removeEventListener("scroll", start);
      removeFrame();
      observer.disconnect();
      window.removeEventListener("scroll", wake);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerMove);
      document.removeEventListener("visibilitychange", wake);
      motionQuery.removeEventListener("change", onResize);
      controller?.dispose();
      // The header outlives the hero when the page changes in place, so hand it back clean.
      header.style.removeProperty("--dock");
      header.removeAttribute("data-flight");
      header.removeAttribute("data-docked");
    };
  }, []);

  return (
    <div ref={stageRef} className={styles.portraitStage}>
      <div ref={frameRef} className={`${styles.portraitFrame} ${canvasReady ? styles.portraitHidden : ""}`}>
        {children}
      </div>
      <canvas
        ref={canvasRef}
        className={`${styles.canvas} ${canvasReady ? styles.canvasReady : ""}`}
        aria-hidden="true"
      />
    </div>
  );
}
