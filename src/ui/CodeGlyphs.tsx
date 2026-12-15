import { useEffect, useRef } from "react";

import { prefersReducedMotion } from "../lib/device";

/**
 * Home position in % of the hero, drift amplitude in px, and a phase offset.
 * `wide` ones sit in the left gutter and only appear once there is a gutter.
 */
const GLYPHS = [
  { t: "</>", x: 61, y: 20, size: 1.05, amp: 16, phase: 0.0, tone: "warm" },
  { t: "{ }", x: 87, y: 31, size: 0.82, amp: 13, phase: 1.3, tone: "cool" },
  { t: "=>", x: 56, y: 70, size: 0.88, amp: 18, phase: 2.2, tone: "cool" },
  { t: "[ ]", x: 79, y: 81, size: 0.76, amp: 14, phase: 3.1, tone: "warm" },
  { t: "( )", x: 93, y: 60, size: 0.7, amp: 11, phase: 1.8, tone: "warm" },
  { t: "&&", x: 68, y: 47, size: 0.66, amp: 15, phase: 2.7, tone: "cool" },
  { t: "#!", x: 7, y: 27, size: 0.68, amp: 12, phase: 0.7, tone: "cool", wide: true },
  { t: "::", x: 8.5, y: 74, size: 0.6, amp: 14, phase: 3.6, tone: "warm", wide: true },
] as const;

type Node = {
  el: HTMLButtonElement;
  hx: number; // home, px from the container's top-left
  hy: number;
  dx: number; // current offset from home
  dy: number;
  vx: number;
  vy: number;
  spin: number;
  held: boolean;
  grabX: number;
  grabY: number;
};

/**
 * Code glyphs drifting over the hero that can be picked up and thrown. Each one
 * is a real button so it is reachable by keyboard, and the whole layer sits
 * behind the copy — only the glyphs themselves take pointer events.
 *
 * All of the motion is written straight to `style.transform` from one rAF loop:
 * six springs at 60fps through React state would re-render the hero every frame.
 */
export function CodeGlyphs() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = host.current;
    if (!root || prefersReducedMotion()) return;

    const els = [...root.querySelectorAll<HTMLButtonElement>("[data-glyph]")];
    const nodes: Node[] = els.map((el) => ({
      el,
      hx: 0,
      hy: 0,
      dx: 0,
      dy: 0,
      vx: 0,
      vy: 0,
      spin: 0,
      held: false,
      grabX: 0,
      grabY: 0,
    }));

    const measure = () => {
      const r = root.getBoundingClientRect();
      nodes.forEach((n, i) => {
        n.hx = (GLYPHS[i].x / 100) * r.width;
        n.hy = (GLYPHS[i].y / 100) * r.height;
      });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);

    // ── Dragging ────────────────────────────────────────────────────────────
    const onDown = (e: PointerEvent, n: Node) => {
      // The hero itself spins on drag; a glyph grab is not that
      e.stopPropagation();
      e.preventDefault();

      n.held = true;
      n.vx = 0;
      n.vy = 0;

      const r = root.getBoundingClientRect();
      n.grabX = e.clientX - r.left - (n.hx + n.dx);
      n.grabY = e.clientY - r.top - (n.hy + n.dy);

      n.el.setPointerCapture(e.pointerId);
      n.el.dataset.held = "true";
    };

    const onMove = (e: PointerEvent, n: Node) => {
      if (!n.held) return;

      const r = root.getBoundingClientRect();
      const nx = e.clientX - r.left - n.grabX - n.hx;
      const ny = e.clientY - r.top - n.grabY - n.hy;

      n.vx = nx - n.dx;
      n.vy = ny - n.dy;
      n.dx = nx;
      n.dy = ny;
    };

    const onUp = (n: Node) => {
      n.held = false;
      delete n.el.dataset.held;
    };

    const cleanups = nodes.map((n) => {
      const down = (e: PointerEvent) => onDown(e, n);
      const move = (e: PointerEvent) => onMove(e, n);
      const up = () => onUp(n);

      n.el.addEventListener("pointerdown", down);
      n.el.addEventListener("pointermove", move);
      n.el.addEventListener("pointerup", up);
      n.el.addEventListener("pointercancel", up);

      return () => {
        n.el.removeEventListener("pointerdown", down);
        n.el.removeEventListener("pointermove", move);
        n.el.removeEventListener("pointerup", up);
        n.el.removeEventListener("pointercancel", up);
      };
    });

    // ── Loop ────────────────────────────────────────────────────────────────
    let frame = 0;
    let last = performance.now();

    const tick = (now: number) => {
      // Clamped so a backgrounded tab does not fling everything on return
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const t = now / 1000;

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const g = GLYPHS[i];

        // Idle drift is a slow figure-of-eight around the home position
        const driftX = Math.sin(t * 0.32 + g.phase) * g.amp;
        const driftY = Math.cos(t * 0.23 + g.phase * 1.4) * g.amp * 0.8;

        if (!n.held) {
          // Spring back toward the drift path, with the throw still carrying
          n.dx += n.vx;
          n.dy += n.vy;
          n.vx *= 0.93;
          n.vy *= 0.93;
          n.dx += (driftX - n.dx) * 0.035;
          n.dy += (driftY - n.dy) * 0.035;
        }

        const speed = Math.hypot(n.vx, n.vy);
        // Lean into the throw, but a fast flick should not spin it like a top
        const lean = Math.max(-22, Math.min(22, n.vx * 0.45));
        const target = n.held ? lean : Math.sin(t * 0.4 + g.phase) * 5 + lean * 0.6;
        n.spin += (target - n.spin) * Math.min(dt * 6, 1);

        n.el.style.transform =
          `translate3d(${(n.hx + n.dx).toFixed(2)}px, ${(n.hy + n.dy).toFixed(2)}px, 0)` +
          ` translate(-50%, -50%) rotate(${n.spin.toFixed(2)}deg) scale(${n.held ? 1.12 : 1})`;
        n.el.style.setProperty("--heat", String(Math.min(speed / 14, 1)));
      }

      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      cleanups.forEach((c) => c());
    };
  }, []);

  return (
    <div
      ref={host}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[6] hidden lg:block"
    >
      {GLYPHS.map((g) => (
        <button
          key={g.t}
          type="button"
          tabIndex={-1}
          data-glyph
          data-tone={g.tone}
          className={`glyph${"wide" in g && g.wide ? " max-2xl:hidden" : ""}`}
          style={{
            left: 0,
            top: 0,
            fontSize: `calc(${g.size} * var(--step-lg))`,
            transform: `translate3d(${g.x}%, ${g.y}%, 0) translate(-50%, -50%)`,
          }}
        >
          {g.t}
        </button>
      ))}
    </div>
  );
}
