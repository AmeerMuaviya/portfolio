"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { onFrame, wake } from "@/components/motion/ticker";
import { clamp } from "./scene";
import styles from "./Work.module.css";

/**
 * Cards are position: sticky, so the stacking itself is plain CSS. This adds what CSS
 * cannot: cards taller than the screen scroll to their end before they hold, and the card
 * being covered sinks back. Only transform and opacity change while scrolling, so every
 * card is painted once and then just moved.
 */
const smoothstep = (v: number) => v * v * (3 - 2 * v);

export function CardStack({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stack = ref.current;
    if (!stack) return;
    const cards = Array.from(stack.querySelectorAll<HTMLElement>("[data-card]"), (el) => ({
      el,
      shade: el.querySelector<HTMLElement>("[data-shade]"),
      height: 0,
      start: 0,
      top: 0,
      cover: -1,
      arrive: -1,
      covered: false,
      live: false,
    }));
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let vh = 0;
    let first = 0;

    const measure = () => {
      const style = getComputedStyle(stack);
      first = parseFloat(style.getPropertyValue("--first"));
      const peek = parseFloat(style.getPropertyValue("--peek"));
      const gap = parseFloat(style.rowGap) || 0;
      vh = window.innerHeight;
      let y = stack.getBoundingClientRect().top + window.scrollY;
      for (const card of cards) card.height = card.el.offsetHeight;
      cards.forEach((card, i) => {
        card.start = y;
        y += card.height + gap;
        card.top = Math.min(first + i * peek, vh - 16 - card.height);
      });
      for (const card of cards) card.el.style.top = `${card.top}px`;
      wake();
    };

    const frame = () => {
      const y = window.scrollY;
      if (cards.length === 0 || y + vh * 2 < cards[0].start) return false;
      cards.forEach((card, i) => {
        const here = Math.max(card.start - y, card.top);
        const after = cards[i + 1];
        const next = after ? Math.max(after.start - y, after.top) : Infinity;
        const cover = Math.round(clamp((here + card.height - next) / card.height) * 1000) / 1000;
        // How far the card still has to travel before it lands in the stack.
        const arrive = i === 0 ? 0 : Math.round(clamp((card.start - y - card.top) / (vh * 0.85)) * 1000) / 1000;
        if (cover !== card.cover || arrive !== card.arrive) {
          card.cover = cover;
          card.arrive = arrive;
          // Cards are dealt from alternate sides: each swings in tilted and straightens as it
          // lands, and once covered it leans back the other way, so the pile fans out.
          const side = i % 2 ? 1 : -1;
          const swing = smoothstep(arrive);
          const shift = side * (swing * 7 - cover * 2.4);
          const turn = side * (swing * 5 - cover * 1.8);
          const scale = 1 - 0.045 * cover;
          card.el.style.transform =
            motionQuery.matches || (cover === 0 && arrive === 0)
              ? ""
              : `translate3d(${shift.toFixed(2)}%, 0, 0) rotate(${turn.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
          if (card.shade) card.shade.style.opacity = String(cover * 0.6);
        }

        // Only cards in play, and the one about to come, are kept ready as layers.
        const live = card.start - y < vh * 1.7 && cover < 1;
        if (live !== card.live) {
          card.live = live;
          card.el.toggleAttribute("data-live", live);
        }

        // Judged by what still shows below the nav, so tall cards on phones count too.
        const covered = next - Math.max(here, first, 70) < 48;
        if (covered !== card.covered) {
          card.covered = covered;
          card.el.toggleAttribute("data-covered", covered);
          if (!covered) card.el.querySelector("canvas")?.dispatchEvent(new Event("repaint"));
        }
      });
      return false;
    };

    // A focused control must never sit underneath another card. The browser scrolls to it
    // after focus moves, smoothly, so check once that scroll has settled.
    let focusCheck = 0;
    const onFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement;
      const i = cards.findIndex(({ el }) => el.contains(target));
      if (i === -1) return;
      window.clearTimeout(focusCheck);
      let lastY = -1;
      let still = 0;
      const check = () => {
        const y = window.scrollY;
        still = y === lastY ? still + 1 : 0;
        lastY = y;
        if (still < 3) {
          focusCheck = window.setTimeout(check, 50);
          return;
        }
        const card = cards[i];
        const next = cards[i + 1]?.el.getBoundingClientRect().top ?? Infinity;
        if (target.getBoundingClientRect().bottom > next - 8) {
          window.scrollTo({ top: card.start - card.top, behavior: "instant" });
        }
      };
      focusCheck = window.setTimeout(check, 50);
    };

    const removeFrame = onFrame(frame, 2);
    const sizes = new ResizeObserver(measure);
    sizes.observe(document.body);
    for (const { el } of cards) sizes.observe(el);
    window.addEventListener("resize", measure, { passive: true });
    window.addEventListener("scroll", wake, { passive: true });
    stack.addEventListener("focusin", onFocusIn);
    return () => {
      removeFrame();
      sizes.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", wake);
      stack.removeEventListener("focusin", onFocusIn);
      window.clearTimeout(focusCheck);
    };
  }, []);

  return (
    <div ref={ref} className={styles.stack}>
      {children}
    </div>
  );
}
