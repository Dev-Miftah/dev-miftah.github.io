import { useRef, type ReactNode } from "react";

import { useMediaQuery } from "../hooks/use-media-query";

type Props = {
  children: ReactNode;
  className?: string;
  /** Degrees of rotation at the far corner */
  max?: number;
};

/**
 * Pointer-follow tilt plus a glow that tracks the cursor. Writes CSS custom
 * properties straight to the node — no state, so no re-render per mousemove.
 * Disabled on touch, where there is no hover to respond to.
 */
export function TiltCard({ children, className = "", max = 6 }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const fine = useMediaQuery("(hover: hover) and (pointer: fine)");
  const frame = useRef(0);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!fine || !ref.current) return;

    const el = ref.current;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;

    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      el.style.setProperty("--rx", `${(0.5 - py) * max}deg`);
      el.style.setProperty("--ry", `${(px - 0.5) * max}deg`);
      el.style.setProperty("--mx", `${px * 100}%`);
      el.style.setProperty("--my", `${py * 100}%`);
    });
  };

  const reset = () => {
    if (!ref.current) return;
    cancelAnimationFrame(frame.current);
    ref.current.style.setProperty("--rx", "0deg");
    ref.current.style.setProperty("--ry", "0deg");
  };

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={reset}
      className={`tilt ${className}`}
    >
      {children}
    </div>
  );
}
