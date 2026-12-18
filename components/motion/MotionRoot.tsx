"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { onFrame, wake } from "./ticker";
import { whenActive } from "./prerender";

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function MotionRoot() {
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ring = ringRef.current;
    if (!ring) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fineQuery = window.matchMedia("(hover: hover) and (pointer: fine)");

    let pointerX = window.innerWidth * 0.5;
    let pointerY = window.innerHeight * 0.5;
    let ringVisible = false;
    let hotEl: HTMLElement | null = null;
    // The hovered element's own shape, read once per element.
    let shapeOf: HTMLElement | null = null;
    let ownRadius = 0;
    let filled = false;

    const current = { x: pointerX, y: pointerY, w: 14, h: 14, r: 7 };

    const getTarget = () => {
      if (hotEl && hotEl.isConnected) {
        const rect = hotEl.getBoundingClientRect();
        const isButton = hotEl.tagName === "BUTTON" || hotEl.className.includes("button");
        // In the menu it traces the link's own pill, so the current page never shows two outlines.
        // The project pager is a nav too, but its big links get the ordinary outline.
        const inMenu = hotEl.closest("nav:not([data-pager])") !== null;
        const padX = inMenu ? 0 : isButton ? 5 : 10;
        const padY = inMenu ? 0 : isButton ? 5 : -2;
        const h = Math.max(20, rect.height + padY * 2);
        // The outline copies the shape of something that already is a shaped button: one
        // with its own background and rounded corners (and the menu's pill links). Anything
        // else gets a gently rounded box, never a big stadium shape.
        if (shapeOf !== hotEl) {
          const style = getComputedStyle(hotEl);
          ownRadius = parseFloat(style.borderTopLeftRadius) || 0;
          filled = style.backgroundColor !== "rgba(0, 0, 0, 0)" && style.backgroundColor !== "transparent";
          shapeOf = hotEl;
        }
        const shaped = ownRadius > 0 && (filled || inMenu);
        return {
          x: rect.left + rect.width * 0.5,
          y: rect.top + rect.height * 0.5,
          w: rect.width + padX * 2,
          h,
          r: shaped ? Math.round(Math.min(h * 0.5, ownRadius + Math.max(padX, padY, 0))) : 12,
        };
      }
      return { x: pointerX, y: pointerY, w: 14, h: 14, r: 7 };
    };

    const resetHot = () => {
      if (!hotEl) return;
      hotEl.style.transition = "transform 0.7s var(--spring)";
      hotEl.style.transform = "";
      hotEl = null;
    };

    const ringFrame = (_now: number, dt: number) => {
      if (!ringVisible || !fineQuery.matches || motionQuery.matches) return false;
      const target = getTarget();
      const q = 1 - Math.exp(-dt * 16);
      current.x += (target.x - current.x) * q;
      current.y += (target.y - current.y) * q;
      current.w += (target.w - current.w) * q;
      current.h += (target.h - current.h) * q;
      current.r += (target.r - current.r) * q;

      ring.style.width = `${current.w.toFixed(2)}px`;
      ring.style.height = `${current.h.toFixed(2)}px`;
      ring.style.borderRadius = `${current.r.toFixed(2)}px`;
      ring.style.transform = `translate3d(${(current.x - current.w * 0.5).toFixed(2)}px, ${(current.y - current.h * 0.5).toFixed(2)}px, 0)`;

      return (
        Math.abs(target.x - current.x) > 0.15 ||
        Math.abs(target.y - current.y) > 0.15 ||
        Math.abs(target.w - current.w) > 0.2 ||
        Math.abs(target.h - current.h) > 0.2 ||
        Math.abs(target.r - current.r) > 0.2
      );
    };

    // Scrolling itself is left to the browser. This only clears up when motion is turned off.
    const setup = () => {
      if (fineQuery.matches && !motionQuery.matches) return;
      resetHot();
      ringVisible = false;
      ring.style.opacity = "0";
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch" || !fineQuery.matches || motionQuery.matches) return;

      pointerX = e.clientX;
      pointerY = e.clientY;
      if (!ringVisible) {
        ringVisible = true;
        current.x = pointerX;
        current.y = pointerY;
        ring.style.opacity = "1";
      }

      const targetEl = (e.target instanceof Element ? e.target.closest("[data-magnet]") : null) as HTMLElement | null;
      if (hotEl && hotEl !== targetEl) resetHot();

      if (targetEl) {
        hotEl = targetEl;
        const rect = targetEl.getBoundingClientRect();
        const dx = e.clientX - rect.left - rect.width * 0.5;
        const dy = e.clientY - rect.top - rect.height * 0.5;
        const tx = clamp(dx * 0.16, -8, 8);
        const ty = clamp(dy * 0.22, -8, 8);
        targetEl.style.transition = "transform 0.12s cubic-bezier(0.22, 1, 0.36, 1)";
        targetEl.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
        targetEl.style.setProperty("--x", `${(e.clientX - rect.left).toFixed(1)}px`);
        targetEl.style.setProperty("--y", `${(e.clientY - rect.top).toFixed(1)}px`);
      }

      wake();
    };

    const onPointerLeaveWindow = () => {
      resetHot();
      ringVisible = false;
      ring.style.opacity = "0";
    };

    // Lay out the rest of the page in idle moments, two blocks at a time. See globals.css.
    const later = Array.from(document.querySelectorAll("[data-later]"));
    let laterTimer: ReturnType<typeof setTimeout> | undefined;
    const layOut = (count: number) => {
      for (const el of later.splice(0, count)) el.removeAttribute("data-later");
      clearTimeout(laterTimer);
      if (later.length > 0) laterTimer = setTimeout(() => layOut(2), 60);
    };
    const cancelLater = whenActive(() => {
      if (later.length > 0) laterTimer = setTimeout(() => layOut(2), 300);
    });

    // The browser scrolls to the target. The whole page has to be measured before that.
    const onAnchorClick = (e: MouseEvent) => {
      if (e.target instanceof Element && e.target.closest("a[href^='#']")) layOut(later.length);
    };

    const removeRingFrame = onFrame(ringFrame, 2);
    setup();
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeaveWindow);
    document.addEventListener("click", onAnchorClick, { capture: true });
    motionQuery.addEventListener("change", setup);
    fineQuery.addEventListener("change", setup);

    return () => {
      cancelLater();
      clearTimeout(laterTimer);
      removeRingFrame();
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("pointerleave", onPointerLeaveWindow);
      document.removeEventListener("click", onAnchorClick, { capture: true });
      motionQuery.removeEventListener("change", setup);
      fineQuery.removeEventListener("change", setup);
      resetHot();
    };
  }, []);

  // After moving to another page in place, lay its deferred blocks out at once, so a jump
  // to a section (such as /#contact) lands on the right spot.
  const pathname = usePathname();
  const arrived = useRef(false);
  useEffect(() => {
    if (!arrived.current) {
      arrived.current = true;
      return;
    }
    for (const el of document.querySelectorAll("[data-later]")) el.removeAttribute("data-later");
  }, [pathname]);

  return <div ref={ringRef} className="cursorRing" aria-hidden="true" />;
}
