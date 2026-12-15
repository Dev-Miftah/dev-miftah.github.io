import { useEffect, useState } from "react";

import { prefersReducedMotion } from "../lib/device";

type Options = { speed?: number; delay?: number };

/**
 * Types a string out one character at a time. Reduced motion gets the whole
 * string on the first render — the text is the point, the typing is decoration.
 */
export function useTypewriter(text: string, { speed = 85, delay = 620 }: Options = {}) {
  const [n, setN] = useState(() => (prefersReducedMotion() ? text.length : 0));

  useEffect(() => {
    if (prefersReducedMotion()) return;

    let i = 0;
    let timer = 0;

    const step = () => {
      i += 1;
      setN(i);
      // A little jitter per key, otherwise it reads as a machine, not a person
      if (i < text.length) timer = window.setTimeout(step, speed + Math.random() * 55 - 20);
    };

    timer = window.setTimeout(step, delay);
    return () => window.clearTimeout(timer);
  }, [text, speed, delay]);

  return { typed: text.slice(0, n), done: n >= text.length };
}
