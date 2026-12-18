type PrerenderDocument = Document & { prerendering?: boolean };

export const isPrerendering = () => Boolean((document as PrerenderDocument).prerendering);

/** Runs `fn` now, or once a prerendered page is activated. Returns a cleanup callback. */
export function whenActive(fn: () => void): () => void {
  if (!isPrerendering()) {
    fn();
    return () => {};
  }
  const onActivate = () => {
    if (!isPrerendering()) fn();
  };
  document.addEventListener("prerenderingchange", onActivate, { once: true });
  return () => document.removeEventListener("prerenderingchange", onActivate);
}
