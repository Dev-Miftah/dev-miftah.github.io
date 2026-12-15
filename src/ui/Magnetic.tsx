import { useRef, type ReactNode } from "react";

import { useMediaQuery } from "../hooks/use-media-query";

type Props = { children: ReactNode; strength?: number; className?: string };

/** Nudges a button toward the cursor. Pure transform, so it stays on the compositor. */
export function Magnetic({ children, strength = 0.28, className = "" }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const fine = useMediaQuery("(hover: hover) and (pointer: fine)");

  const onMove = (e: React.PointerEvent<HTMLSpanElement>) => {
    if (!fine || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    ref.current.style.transform = `translate3d(${dx * strength}px, ${dy * strength}px, 0)`;
  };

  const reset = () => {
    if (ref.current) ref.current.style.transform = "translate3d(0,0,0)";
  };

  return (
    <span
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={reset}
      className={`inline-block will-change-transform transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] ${className}`}
    >
      {children}
    </span>
  );
}
