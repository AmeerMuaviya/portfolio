"use client";

import { Icon } from "@/components/icons/Icon";
import { useEffect, useRef, useState } from "react";
import { mountScene } from "./Drawing";
import type { SignatureScene } from "./signature";
import styles from "./Work.module.css";

const AGREED = "talk to";
const CHANGED = "forget about";
const sentence = (verb: string) => `I would like to ${verb} Ameer Muaviya.`;
/** How long the pen must stay lifted before the signature counts as finished. */
const SEAL_AFTER = 1100;

export function SignDemo() {
  const visualRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const padRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<SignatureScene | null>(null);
  const [changed, setChanged] = useState(false);
  const [own, setOwn] = useState(false);
  // Between strokes: the signature is still being written, so it is not sealed yet.
  const [signing, setSigning] = useState(false);
  const sealTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // The sentence in force when the visitor last signed.
  const [signed, setSigned] = useState(AGREED);
  const verb = changed ? CHANGED : AGREED;
  const verbRef = useRef(verb);

  useEffect(() => {
    verbRef.current = verb;
    sceneRef.current?.setText(sentence(verb));
    // With motion reduced the canvas only repaints when asked to.
    canvasRef.current?.dispatchEvent(new Event("repaint"));
  }, [verb]);

  useEffect(() => {
    const visual = visualRef.current;
    const bar = barRef.current;
    if (!visual || !bar) return;
    const update = () => {
      const bottom = parseFloat(getComputedStyle(bar).bottom) || 0;
      visual.style.setProperty("--bar", `${Math.ceil(bar.offsetHeight + bottom + 12)}px`);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(bar);
    observer.observe(visual);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const pad = padRef.current;
    if (!canvas || !pad) return;
    const unmount = mountScene(canvas, async () => {
      const { createSignature } = await import("./signature");
      const scene = createSignature(sentence(AGREED));
      scene.setText(sentence(verbRef.current));
      sceneRef.current = scene;
      return scene;
    });

    let active = -1;
    // A finger may be scrolling the page. It only signs once it moves sideways first.
    let pending: { id: number; x: number; y: number } | null = null;
    const repaint = () => canvas.dispatchEvent(new Event("repaint"));
    const at = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return [e.clientX - rect.left, e.clientY - rect.top] as const;
    };
    const start = (id: number, x: number, y: number) => {
      if (!sceneRef.current?.begin(x, y)) return false;
      clearTimeout(sealTimer.current);
      setSigning(true);
      active = id;
      try {
        pad.setPointerCapture(active);
      } catch {
        // Ignore if capture is rejected.
      }
      repaint();
      return true;
    };
    const down = (e: PointerEvent) => {
      if (!sceneRef.current || e.button !== 0 || active !== -1) return;
      const [x, y] = at(e);
      if (e.pointerType === "touch") {
        if (sceneRef.current.inBounds(x, y)) pending = { id: e.pointerId, x, y };
        return;
      }
      start(e.pointerId, x, y);
    };
    const cancel = (e: PointerEvent) => {
      if (pending?.id === e.pointerId) pending = null;
      up(e);
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== active) return;
      active = -1;
      if (pad.hasPointerCapture(e.pointerId)) {
        try {
          pad.releasePointerCapture(e.pointerId);
        } catch {
          // Ignore if already released.
        }
      }
      setOwn(Boolean(sceneRef.current?.finish()));
      repaint();
      // Like a real pad, the pen can be lifted and put down again: the signature is only
      // sealed once the visitor stops for a moment.
      clearTimeout(sealTimer.current);
      sealTimer.current = setTimeout(() => {
        const sealed = Boolean(sceneRef.current?.seal());
        setOwn(sealed);
        setSigning(false);
        if (sealed) setSigned(verbRef.current);
        repaint();
      }, SEAL_AFTER);
    };
    const move = (e: PointerEvent) => {
      const pos = at(e);
      if (pending?.id === e.pointerId) {
        const dx = pos[0] - pending.x;
        const dy = pos[1] - pending.y;
        if (Math.hypot(dx, dy) < 6) return;
        const { x, y } = pending;
        pending = null;
        // Mostly up or down: the browser is scrolling the page, so leave it be.
        if (Math.abs(dx) < Math.abs(dy) || !start(e.pointerId, x, y)) return;
      }
      if (e.pointerId !== active) {
        pad.style.cursor = sceneRef.current?.inBounds(...pos) ? "crosshair" : "default";
        return;
      }
      if (e.pointerType !== "touch" && (e.buttons & 1) === 0) {
        up(e);
        return;
      }
      sceneRef.current?.extend(...pos);
      repaint();
    };
    pad.addEventListener("pointerdown", down);
    pad.addEventListener("pointermove", move);
    pad.addEventListener("pointerup", cancel);
    pad.addEventListener("pointercancel", cancel);
    pad.addEventListener("lostpointercapture", up);
    return () => {
      pad.removeEventListener("pointerdown", down);
      pad.removeEventListener("pointermove", move);
      pad.removeEventListener("pointerup", cancel);
      pad.removeEventListener("pointercancel", cancel);
      pad.removeEventListener("lostpointercapture", up);
      clearTimeout(sealTimer.current);
      unmount();
    };
  }, []);

  const clear = () => {
    clearTimeout(sealTimer.current);
    setSigning(false);
    sceneRef.current?.reset();
    canvasRef.current?.dispatchEvent(new Event("repaint"));
    setSigned(verb);
    setOwn(false);
  };

  return (
    <div ref={visualRef} className={styles.visual}>
      <p className={styles.contract}>
        I would like to <span className={changed ? styles.altered : undefined}>{verb}</span> Ameer Muaviya.
      </p>
      <canvas
        ref={canvasRef}
        className={styles.drawing}
        role="img"
        aria-label="A signature on a line, with an engraved seal that breaks apart if the wording above it changes."
      />
      <div ref={padRef} className={styles.pad} />
      <div ref={barRef} className={styles.demoBar}>
        <button type="button" className={styles.demoButton} onClick={() => setChanged(!changed)}>
          <Icon name="pencil" />
          {changed ? "Put the wording back" : "Change the wording"}
        </button>
        {own ? (
          <button type="button" className={styles.demoButton} onClick={clear}>
            <Icon name="eraser" />
            Clear my signature
          </button>
        ) : null}
        <p className={styles.demoStatus} aria-live="polite">
          {signing
            ? "Signing. It seals when you stop."
            : verb === signed
              ? "Signed and sealed."
              : "Changed after signing. The seal breaks."}
        </p>
      </div>
    </div>
  );
}
