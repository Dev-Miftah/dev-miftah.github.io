import { Suspense, lazy, useEffect, useRef, useState } from "react";

import { profile, stats } from "../data/profile";
import { useTypewriter } from "../hooks/use-typewriter";
import { detectTier, isCoarsePointer, prefersReducedMotion, type Tier } from "../lib/device";
import { makeHeroInput, pushWave } from "../lib/hero-input";
import { navClick } from "../lib/scroll";
import { CodeGlyphs } from "../ui/CodeGlyphs";
import { SideRail } from "../ui/SideRail";
import { Magnetic } from "../ui/Magnetic";

const HeroCanvas = lazy(() => import("../three/HeroCanvas"));

export function Hero() {
  const [tier, setTier] = useState<Tier>("off");
  const progress = useRef(0);
  const section = useRef<HTMLElement>(null);
  const ripples = useRef<HTMLDivElement>(null);
  const input = useRef(makeHeroInput());
  const { typed } = useTypewriter("Uddin Rahi");

  // three.js is ~250 KB gzipped. Hold it back until the page has painted and
  // gone idle, so the hero text is readable long before the canvas arrives.
  useEffect(() => {
    let idle = 0;

    const start = () => {
      const schedule = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 220));
      idle = schedule(() => setTier(detectTier())) as unknown as number;
    };

    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });

    return () => {
      window.removeEventListener("load", start);
      window.cancelIdleCallback?.(idle);
    };
  }, []);

  // Drag to spin the globe, click to send a pulse through it. The hero copy is
  // pointer-events:none so the whole section is grabbable; links opt back in.
  useEffect(() => {
    const el = section.current;
    if (!el || isCoarsePointer() || prefersReducedMotion()) return;

    const io = input.current;
    let id: number | null = null;
    let lastX = 0;
    let lastY = 0;
    let travelled = 0;

    const onMove = (e: PointerEvent) => {
      io.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      io.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;

      if (id === null || e.pointerId !== id) return;

      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      travelled += Math.abs(dx) + Math.abs(dy);

      io.spin.x += dx * 0.005;
      io.spin.y = Math.max(-0.7, Math.min(0.7, io.spin.y + dy * 0.004));
      io.vel.x = dx * 0.005;
      io.vel.y = dy * 0.002;
    };

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;

      // A press on a link or button belongs to it, not to the globe
      if ((e.target as HTMLElement | null)?.closest("a, button, input, textarea, select")) return;

      // Stops the browser starting a selection or an image drag from here
      e.preventDefault();

      id = e.pointerId;
      lastX = e.clientX;
      lastY = e.clientY;
      travelled = 0;
      io.held = true;
      el.setPointerCapture(e.pointerId);
      el.dataset.grabbing = "true";
    };

    const onUp = (e: PointerEvent) => {
      if (id === null || e.pointerId !== id) return;
      id = null;
      io.held = false;
      delete el.dataset.grabbing;

      // A press that barely moved is a click, not a drag
      if (travelled < 7) {
        const r = el.getBoundingClientRect();
        pushWave(io, ((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
        ping(e.clientX - r.left, e.clientY - r.top);
      }
    };

    const ping = (x: number, y: number) => {
      const layer = ripples.current;
      if (!layer) return;

      const ring = document.createElement("span");
      ring.className = "hero-ping";
      ring.style.left = `${x}px`;
      ring.style.top = `${y}px`;
      ring.addEventListener("animationend", () => ring.remove(), { once: true });
      layer.append(ring);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);

    return () => {
      window.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const h = section.current?.offsetHeight ?? window.innerHeight;
      progress.current = Math.min(1, Math.max(0, window.scrollY / h));
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section
      id="top"
      ref={section}
      className="hero-stage relative flex min-h-[100svh] items-center overflow-hidden pt-24 pb-16 sm:pt-28"
    >
      {/* Static backdrop — also the whole background at the "off" tier */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(52rem_36rem_at_72%_46%,rgba(255,199,44,0.1),transparent_66%),radial-gradient(40rem_28rem_at_88%_6%,rgba(61,220,255,0.06),transparent_60%)]"
      />

      {tier !== "off" && (
        <Suspense fallback={null}>
          <div className="absolute inset-0 animate-[fade-in_1.2s_ease_both]">
            <HeroCanvas tier={tier} progress={progress} input={input} />
          </div>
        </Suspense>
      )}

      <SideRail />
      <CodeGlyphs />

      {/* Click pulses are appended here and remove themselves when they finish */}
      <div ref={ripples} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[7]" />

      {/* Keeps the copy legible over the particle field: a flat scrim on small
          screens, and on wide ones a wash that clears where the 3D actually sits. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgba(4,5,10,0.66),rgba(4,5,10,0.58))] lg:bg-[linear-gradient(90deg,rgba(4,5,10,0.94)_0%,rgba(4,5,10,0.78)_30%,rgba(4,5,10,0.2)_50%,transparent_64%)]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-ink-950"
      />

      <div className="shell pointer-events-none relative z-10">
        <p className="mono reveal flex items-center gap-2.5 text-amber-400" data-shown="true">
          <span
            className="h-1.5 w-1.5 rounded-full bg-amber-400"
            style={{ animation: "pulse-dot 2.4s ease-in-out infinite" }}
          />
          Available for remote work · {profile.timezone}
        </p>

        <h1 className="display mt-5 text-[length:var(--step-3xl)]" aria-label={profile.name}>
          <span className="block overflow-hidden" aria-hidden="true">
            <span className="block animate-[rise_1s_cubic-bezier(.16,1,.3,1)_both]">Miftah</span>
          </span>
          {/* aria-label above carries the name; this half is decoration */}
          {/* The box is held open by an invisible copy of the full name, so the
              gradient never resizes and nothing below reflows as it types. */}
          <span className="relative block overflow-hidden">
            <span className="invisible block">Uddin Rahi</span>
            <span className="text-gradient absolute inset-0 block">{typed}</span>
          </span>
        </h1>

        <p className="mt-6 max-w-xl text-[length:var(--step-lg)] leading-[1.25] font-medium text-paper/90 sm:mt-7">
          {profile.role} <span className="text-dim">—</span>{" "}
          <span className="text-muted">{profile.focus}</span>
        </p>

        <p className="lede mt-5 max-w-lg text-[length:var(--step-md)]">{profile.pitch}</p>

        <div className="pointer-events-auto mt-8 flex flex-wrap items-center gap-3">
          <Magnetic>
            <a href="#work" onClick={navClick("work")} className="btn btn-primary">
              See the work
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M3 8h10M9 4l4 4-4 4"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          </Magnetic>

          <Magnetic>
            <a href={profile.cv} download className="btn btn-ghost">
              Download CV
            </a>
          </Magnetic>

          <Magnetic>
            <a href="#contact" onClick={navClick("contact")} className="btn btn-ghost">
              Get in touch
            </a>
          </Magnetic>
        </div>

        <dl className="mt-10 grid max-w-3xl grid-cols-2 gap-x-6 gap-y-6 sm:mt-14 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="border-l border-amber-400/35 pl-3.5">
              <dt className="display text-[length:var(--step-lg)] text-paper">
                {s.value}
                <span className="ml-1 text-[0.5em] font-medium tracking-wide text-amber-400">{s.unit}</span>
              </dt>
              <dd className="mt-1 text-[length:var(--step-xs)] leading-snug text-dim">{s.label}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-5 z-10 hidden items-center justify-between lg:flex">
        <span className="shell flex items-center justify-between">
          <span className="mono text-dim/70">Drag to spin · click to pulse</span>

          <a
            href="#work"
            onClick={navClick("work")}
            aria-hidden="true"
            tabIndex={-1}
            className="mono pointer-events-auto text-dim transition-colors hover:text-amber-400"
          >
            Scroll ↓
          </a>
        </span>
      </div>
    </section>
  );
}
