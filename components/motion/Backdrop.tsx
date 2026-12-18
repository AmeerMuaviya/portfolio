"use client";

import { useEffect, useRef } from "react";
import { onFrame, wake } from "./ticker";
import styles from "./Backdrop.module.css";

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/**
 * One light behind the whole page. A soft grey band lies across the screen on the
 * diagonal and travels from the top-left corner to the bottom-right as the page is read,
 * brightening and dimming on the way. Only its transform and opacity change.
 */
export function Backdrop() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const band = ref.current;
    if (!band) return;
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let shown = -1;
    let eased = -1;

    const frame = (_now: number, dt: number) => {
      const room = document.documentElement.scrollHeight - window.innerHeight;
      const target = motionQuery.matches ? 0.5 : clamp(room > 0 ? window.scrollY / room : 0);
      // Follows the scroll a little behind it, so the light drifts rather than jumps.
      eased = eased < 0 || motionQuery.matches ? target : eased + (target - eased) * (1 - Math.exp(-dt * 5));
      if (Math.abs(eased - shown) < 0.0005) return false;
      shown = eased;
      const p = shown;
      // Corner to corner: centre of the band from (-34%, -34%) to (34%, 34%) of the screen.
      const travel = (p - 0.5) * 68;
      // Brighter in the middle of the page, softer at the very top and bottom.
      const strength = 0.6 + 0.4 * Math.sin(p * Math.PI);
      band.style.transform = `translate3d(${travel.toFixed(2)}vw, ${travel.toFixed(2)}vh, 0)`;
      band.style.opacity = strength.toFixed(3);
      return Math.abs(target - eased) > 0.0005;
    };

    const removeFrame = onFrame(frame, 1);
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake, { passive: true });
    motionQuery.addEventListener("change", wake);
    wake();
    return () => {
      removeFrame();
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
      motionQuery.removeEventListener("change", wake);
    };
  }, []);

  return (
    <div className={styles.backdrop} aria-hidden="true">
      <div ref={ref} className={styles.band}>
        <div className={styles.strip} />
      </div>
      <div className={styles.grain} />
    </div>
  );
}
