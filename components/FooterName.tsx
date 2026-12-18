"use client";

import { type CSSProperties, useEffect, useRef } from "react";
import { onFrame, wake } from "@/components/motion/ticker";
import { whenActive } from "@/components/motion/prerender";
import styles from "./Footer.module.css";

const SEPARATOR = " · ";

/**
 * The name that closes the page, running edge to edge as one endless line. It drifts on
 * its own, runs faster while the page is scrolled, and turns back when the reader scrolls
 * up. Its letters rise into place as the footer arrives, and the cursor lights it.
 */
export function FooterName({ name }: { name: string }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const tracks = Array.from(el.querySelectorAll<HTMLElement>("[data-track]"));
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let inView = false;
    const arrival = new IntersectionObserver(
      (entries) => {
        const seen = entries.some((entry) => entry.isIntersecting);
        inView = seen;
        if (seen) {
          el.setAttribute("data-in", "");
          wake();
        }
      },
      { threshold: 0.2 },
    );
    const cancelArrival = whenActive(() => arrival.observe(el));

    // Distance run, as a share of one copy of the name; the track holds two copies.
    let offset = 0;
    let direction = 1;
    let boost = 0;
    let lastY = window.scrollY;
    const run = (_now: number, dt: number) => {
      if (!inView || motionQuery.matches) return false;
      const width = tracks[0]?.offsetWidth / 2 || 1;
      const speed = 70 + boost;
      offset = (offset + (direction * speed * dt) / width) % 1;
      if (offset < 0) offset += 1;
      boost *= Math.exp(-dt * 3);
      const x = `translate3d(${(-offset * 50).toFixed(3)}%, 0, 0)`;
      for (const track of tracks) track.style.transform = x;
      return true;
    };
    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - lastY;
      lastY = y;
      if (delta === 0) return;
      direction = delta > 0 ? 1 : -1;
      boost = Math.min(1600, boost + Math.abs(delta) * 6);
      wake();
    };
    const removeRun = onFrame(run, 4);
    window.addEventListener("scroll", onScroll, { passive: true });

    // The light needs a mouse or trackpad. On touch screens the name stays fully white.
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      return () => {
        cancelArrival();
        arrival.disconnect();
        removeRun();
        window.removeEventListener("scroll", onScroll);
      };
    }
    let frame = 0;
    let x = 0;
    let y = 0;
    const paint = () => {
      frame = 0;
      const box = el.getBoundingClientRect();
      el.style.setProperty("--x", `${x - box.left}px`);
      el.style.setProperty("--y", `${y - box.top}px`);
      el.setAttribute("data-lit", "");
    };
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const leave = () => el.removeAttribute("data-lit");
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      cancelArrival();
      arrival.disconnect();
      removeRun();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);

  const line = `${name}${SEPARATOR}`;
  // Two copies, so the line can run for ever: when the first has gone, the second is in its place.
  const track = (
    <span className={styles.track} data-track="">
      {Array.from(line + line, (char, i) => (
        <span key={i} className={styles.char} style={{ "--i": i % line.length } as CSSProperties}>
          {char === " " ? "\u00a0" : char}
        </span>
      ))}
    </span>
  );

  return (
    <p ref={ref} className={styles.name}>
      <span className={styles.srOnly}>{name}</span>
      <span className={styles.base} aria-hidden="true">
        {track}
      </span>
      <span className={styles.lit} aria-hidden="true">
        {track}
      </span>
    </p>
  );
}
