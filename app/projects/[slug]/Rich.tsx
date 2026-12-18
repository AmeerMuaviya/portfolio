import d from "./detail.module.css";

/**
 * Story text with two marks: **an important line** and __a defined term__. The term is
 * always followed by its definition in the sentence itself, so nothing hides in a tooltip.
 */
export function Rich({ text }: { text: string }) {
  return text.split(/(\*\*[^*]+\*\*|__[^_]+__)/).map((part, i) => {
    if (part.startsWith("**")) return <strong key={i} className={d.key}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("__")) return <dfn key={i} className={d.term}>{part.slice(2, -2)}</dfn>;
    return part;
  });
}
