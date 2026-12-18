"use client";

import { useEffect, useRef } from "react";
import { onFrame, wake } from "@/components/motion/ticker";
import { clamp, INK, noise, smooth } from "@/components/work/scene";

type Props = {
  /** The words for each topic. Elements with data-topic="n" in the same section pick one. */
  topics: readonly (readonly string[])[];
  label: string;
  className?: string;
};

const RATIO = 1080 / 908;
const REWRITE = 0.95;

type Row = { y: number; h: number; delay: number };

/** Smaller type where the face has its detail, larger on the forehead and the shirt. */
function layRows(height: number): Row[] {
  const rows: Row[] = [];
  const unit = height / 100;
  for (let y = 0, i = 0; y < height; i++) {
    const detail = Math.exp(-(((y / height - 0.52) / 0.2) ** 2));
    const h = Math.max(7, unit * (2.8 - 1.5 * detail + (noise(i) - 0.5) * 0.7));
    rows.push({ y, h, delay: noise(i + 40) * 0.35 });
    y += h;
  }
  return rows;
}

const sheet = (w: number, h: number) => {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext("2d", { willReadFrequently: false }) as CanvasRenderingContext2D };
};

/**
 * His portrait, set in type. The words are the ones beside it, and change as you read:
 * every line of the face is typed over with what is in front of you now.
 */
export function WordPortrait({ topics, label, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const section = canvas?.closest("section");
    const ctx = canvas?.getContext("2d");
    if (!canvas || !section || !ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const places = Array.from(section.querySelectorAll<HTMLElement>("[data-topic]"));
    const pages = new Map<number, HTMLCanvasElement>();
    const face = new Image();
    let disposed = false;
    let ready = false;
    let visible = false;
    let dirty = true;
    let rows: Row[] = [];
    let mask: HTMLCanvasElement | null = null;
    let before = sheet(1, 1);
    let now = sheet(1, 1);
    let topic = -1;
    let age = 99;

    /** A full page of one topic's words, edge to edge. */
    const page = (index: number) => {
      const known = pages.get(index);
      if (known) return known;
      const { width: W, height: H } = canvas;
      const { canvas: made, ctx: pen } = sheet(W, H);
      const family = getComputedStyle(document.documentElement).getPropertyValue("--font-display").trim();
      const words = topics[index];
      pen.fillStyle = INK;
      pen.textBaseline = "alphabetic";
      rows.forEach(({ y, h }, i) => {
        const size = h * 1.14;
        pen.font = `400 ${size}px ${family}, Impact, sans-serif`;
        // Each line starts at another word, a little off the edge, so no columns form.
        let x = -noise(i + 7) * size * 5;
        for (let n = Math.floor(noise(i + 90) * words.length); x < W; n++) {
          const word = words[n % words.length];
          pen.fillText(word, x, y + h * 0.88);
          x += pen.measureText(word).width + size * 0.34;
        }
      });
      pages.set(index, made);
      return made;
    };

    /** How strongly the words show at each point: the portrait, as transparency. */
    const makeMask = () => {
      const { width: W, height: H } = canvas;
      const made = sheet(W, H);
      const height = Math.min(H, W / RATIO);
      const width = height * RATIO;
      made.ctx.drawImage(face, (W - width) / 2, H - height, width, height);
      const image = made.ctx.getImageData(0, 0, W, H);
      const { data } = image;
      for (let i = 0; i < data.length; i += 4) {
        const bright = (data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11) / 255;
        data[i + 3] *= 0.1 + 0.9 * bright ** 1.5;
        data[i] = data[i + 1] = data[i + 2] = 244;
      }
      made.ctx.putImageData(image, 0, 0);
      mask = made.canvas;
    };

    const choose = () => {
      // Whatever is being read: the last topic to pass the reading line.
      const line = window.innerHeight * (window.innerWidth > 860 ? 0.56 : 0.68);
      let next = 0;
      for (const place of places) if (place.getBoundingClientRect().top < line) next = Number(place.dataset.topic);
      if (next === topic || !ready) return;
      for (const place of places) place.toggleAttribute("data-on", Number(place.dataset.topic) === next);
      // Start from what is on the page at this moment, finished or not.
      if (topic >= 0) {
        before.ctx.clearRect(0, 0, canvas.width, canvas.height);
        before.ctx.drawImage(now.canvas, 0, 0);
      }
      age = topic < 0 || motionQuery.matches ? 99 : 0;
      topic = next;
      dirty = true;
      wake();
    };

    const draw = () => {
      const { width: W, height: H } = canvas;
      const page_ = page(topic);
      const t = now.ctx;
      t.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, W, H);
      if (age >= REWRITE + 0.35) t.drawImage(page_, 0, 0);
      else {
        for (const { y, h, delay } of rows) {
          const edge = Math.round(smooth((age - delay) / (REWRITE - 0.35)) * W);
          if (edge > 0) t.drawImage(page_, 0, y, edge, h, 0, y, edge, h);
          if (edge < W) t.drawImage(before.canvas, edge, y, W - edge, h, edge, y, W - edge, h);
        }
      }
      ctx.drawImage(now.canvas, 0, 0);
      // The head of each line as it is typed. Drawn before the portrait cuts the page out,
      // so it only shows inside the face, never as loose blocks on the black around it.
      if (age < REWRITE + 0.35) {
        ctx.fillStyle = INK;
        for (const { y, h, delay } of rows) {
          const k = (age - delay) / (REWRITE - 0.35);
          if (k > 0 && k < 1) ctx.fillRect(smooth(k) * W, y + h * 0.1, h * 0.55, h * 0.8);
        }
      }
      ctx.globalCompositeOperation = "destination-in";
      if (mask) ctx.drawImage(mask, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      // A little tone under the type keeps the fine lines of the face.
      ctx.globalAlpha = 0.36;
      if (mask) ctx.drawImage(mask, 0, 0);
      ctx.globalAlpha = 1;
    };

    const frame = (_now: number, dt: number) => {
      if (!ready || !visible) return false;
      choose();
      const typing = age < REWRITE + 0.35;
      if (typing) age += dt;
      if (typing || dirty) draw();
      dirty = false;
      return typing;
    };

    const resize = () => {
      if (!ready) return;
      const dpr = Math.min(window.devicePixelRatio || 1, canvas.clientWidth < 700 ? 2 : 1.5);
      const W = Math.round(canvas.clientWidth * dpr);
      const H = Math.round(canvas.clientHeight * dpr);
      if (W === 0 || H === 0 || (W === canvas.width && H === canvas.height && mask)) return;
      canvas.width = W;
      canvas.height = H;
      pages.clear();
      rows = layRows(H);
      makeMask();
      before = sheet(W, H);
      now = sheet(W, H);
      age = 99;
      dirty = true;
      wake();
    };

    const near = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        near.disconnect();
        face.src = "/portrait-still.webp";
        void Promise.all([face.decode(), document.fonts.ready]).then(() => {
          if (disposed) return;
          ready = true;
          section.setAttribute("data-reading", "");
          resize();
          choose();
        });
      },
      { rootMargin: "900px 0px" },
    );
    const onScreen = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1].isIntersecting;
      wake();
    });
    const sizes = new ResizeObserver(resize);
    const removeFrame = onFrame(frame, 3);
    near.observe(canvas);
    onScreen.observe(canvas);
    sizes.observe(canvas);
    window.addEventListener("scroll", wake, { passive: true });
    return () => {
      disposed = true;
      removeFrame();
      near.disconnect();
      onScreen.disconnect();
      sizes.disconnect();
      window.removeEventListener("scroll", wake);
      section.removeAttribute("data-reading");
    };
  }, [topics]);

  return <canvas ref={ref} className={className} role="img" aria-label={label} />;
}
