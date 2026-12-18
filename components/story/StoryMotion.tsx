"use client";

import { useEffect } from "react";
import { whenActive } from "@/components/motion/prerender";

const FIRST = 700;
const HOLD = 3400;

/**
 * Plays the drawings on a project page. Each drawing is a short story in steps: parts
 * marked data-at="n" show from step n, and leave again at data-off. The story loops while
 * the drawing is on screen and pauses when it isn't. With reduced motion every drawing
 * simply shows its last step.
 *
 * With `still`, every drawing is a plain diagram: its last step, complete, with no motion.
 */
export function StoryMotion({ still: alwaysStill = false }: { still?: boolean }) {
  useEffect(() => {
    const figures = Array.from(document.querySelectorAll<HTMLElement>("[data-figure]"));
    if (alwaysStill) {
      for (const figure of figures) {
        figure.setAttribute("data-still", "");
        const last = Number(figure.dataset.steps) || 0;
        for (const part of figure.querySelectorAll<SVGElement>("[data-at]")) {
          const at = Number(part.getAttribute("data-at"));
          const off = part.getAttribute("data-off");
          part.toggleAttribute("data-on", at <= last && (off === null || last < Number(off)));
        }
      }
      return;
    }
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const steps = new Map<HTMLElement, number>();
    const timers = new Map<HTMLElement, number>();

    const apply = (figure: HTMLElement, step: number) => {
      steps.set(figure, step);
      for (const part of figure.querySelectorAll<SVGElement>("[data-at]")) {
        const at = Number(part.getAttribute("data-at"));
        const off = part.getAttribute("data-off");
        part.toggleAttribute("data-on", at <= step && (off === null || step < Number(off)));
      }
    };

    const stop = (figure: HTMLElement) => {
      window.clearTimeout(timers.get(figure));
      timers.delete(figure);
    };

    const play = (figure: HTMLElement) => {
      stop(figure);
      const last = Number(figure.dataset.steps) || 0;
      if (still.matches) {
        apply(figure, last);
        return;
      }
      const pace = Number(figure.dataset.pace) || 1300;
      const next = () => {
        const current = steps.get(figure) ?? -1;
        const step = current >= last ? 0 : current + 1;
        apply(figure, step);
        timers.set(figure, window.setTimeout(next, step >= last ? HOLD : step === 0 ? FIRST + 300 : pace));
      };
      if (!steps.has(figure)) {
        apply(figure, 0);
        timers.set(figure, window.setTimeout(next, FIRST + 300));
      } else {
        timers.set(figure, window.setTimeout(next, FIRST));
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const figure = entry.target as HTMLElement;
          figure.toggleAttribute("data-live", entry.isIntersecting);
          if (entry.isIntersecting) play(figure);
          else stop(figure);
        }
      },
      { threshold: 0.35 },
    );
    const cancelStart = whenActive(() => {
      for (const figure of figures) observer.observe(figure);
    });

    const onMotionChange = () => {
      for (const figure of figures) if (figure.hasAttribute("data-live")) play(figure);
    };
    still.addEventListener("change", onMotionChange);
    return () => {
      cancelStart();
      observer.disconnect();
      still.removeEventListener("change", onMotionChange);
      for (const figure of figures) stop(figure);
    };
  }, [alwaysStill]);

  return null;
}
