"use client";

import { type CSSProperties, useEffect, useRef } from "react";
import styles from "./Footer.module.css";

/**
 * The name that closes the page. Its letters rise into place as the footer arrives, and,
 * like the portrait at the top, it is lit by the cursor: full white near it, grey further off.
 */
export function FooterName({ name }: { name: string }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const arrival = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        arrival.disconnect();
        el.setAttribute("data-in", "");
      },
      { threshold: 0.3 },
    );
    arrival.observe(el);

    // The light needs a mouse or trackpad. On touch screens the name stays fully white.
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      return () => arrival.disconnect();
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
      arrival.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);

  const letters = Array.from(name, (char, i) => (
    <span key={i} className={styles.char} style={{ "--i": i } as CSSProperties}>
      {char === " " ? " " : char}
    </span>
  ));

  return (
    <p ref={ref} className={styles.name}>
      <span className={styles.srOnly}>{name}</span>
      <span className={styles.base} aria-hidden="true">
        {letters}
      </span>
      <span className={styles.lit} aria-hidden="true">
        {letters}
      </span>
    </p>
  );
}
