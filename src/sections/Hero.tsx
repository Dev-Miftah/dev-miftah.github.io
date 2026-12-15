import { Suspense, lazy, useEffect, useRef, useState } from "react";

import { profile, stats } from "../data/profile";
import { detectTier, type Tier } from "../lib/device";
import { Magnetic } from "../ui/Magnetic";
import { navClick } from "../lib/scroll";

const HeroCanvas = lazy(() => import("../three/HeroCanvas"));

export function Hero() {
  const [tier, setTier] = useState<Tier>("off");
  const progress = useRef(0);
  const section = useRef<HTMLElement>(null);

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
      className="relative flex min-h-[100svh] items-center overflow-hidden pt-24 pb-16 sm:pt-28"
    >
      {/* Static backdrop — also the whole background at the "off" tier */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60rem_40rem_at_50%_42%,rgba(255,199,44,0.11),transparent_68%),radial-gradient(44rem_30rem_at_82%_8%,rgba(61,220,255,0.07),transparent_60%)]"
      />

      {tier !== "off" && (
        <Suspense fallback={null}>
          <div className="absolute inset-0 animate-[fade-in_1.2s_ease_both]">
            <HeroCanvas tier={tier} progress={progress} />
          </div>
        </Suspense>
      )}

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

      <div className="shell relative z-10">
        <p className="mono reveal flex items-center gap-2.5 text-amber-400" data-shown="true">
          <span
            className="h-1.5 w-1.5 rounded-full bg-amber-400"
            style={{ animation: "pulse-dot 2.4s ease-in-out infinite" }}
          />
          Available for remote work · {profile.timezone}
        </p>

        <h1 className="display mt-5 text-[length:var(--step-3xl)]">
          <span className="block overflow-hidden">
            <span className="block animate-[rise_1s_cubic-bezier(.16,1,.3,1)_both]">Miftah</span>
          </span>
          <span className="block overflow-hidden">
            <span className="text-gradient block animate-[rise_1s_cubic-bezier(.16,1,.3,1)_.08s_both]">
              Uddin Rahi
            </span>
          </span>
        </h1>

        <p className="mt-6 max-w-xl text-[length:var(--step-lg)] leading-[1.25] font-medium text-paper/90 sm:mt-7">
          {profile.role} <span className="text-dim">—</span>{" "}
          <span className="text-muted">{profile.focus}</span>
        </p>

        <p className="lede mt-5 max-w-lg text-[length:var(--step-md)]">{profile.pitch}</p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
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

      <div className="absolute inset-x-0 bottom-5 z-10 hidden justify-center lg:flex">
        <a
          href="#work"
          onClick={navClick("work")}
          aria-hidden="true"
          tabIndex={-1}
          className="mono text-dim transition-colors hover:text-amber-400"
        >
          Scroll ↓
        </a>
      </div>
    </section>
  );
}
