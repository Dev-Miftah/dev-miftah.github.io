import { useEffect } from "react";

import { prefersReducedMotion } from "./lib/device";
import { About } from "./sections/About";
import { Contact } from "./sections/Contact";
import { Experience } from "./sections/Experience";
import { Footer } from "./sections/Footer";
import { Hero } from "./sections/Hero";
import { Nav } from "./sections/Nav";
import { Skills } from "./sections/Skills";
import { Ticker } from "./sections/Ticker";
import { Work } from "./sections/Work";

export default function App() {
  useSmoothScroll();

  return (
    <>
      <div className="grain" aria-hidden="true" />
      <Nav />

      <main>
        <Hero />
        <Ticker />
        <Work />
        <About />
        <Skills />
        <Experience />
        <Contact />
      </main>

      <Footer />
    </>
  );
}

/** Lenis is loaded only when it will actually be used, and only on fine pointers. */
function useSmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion() || window.matchMedia("(pointer: coarse)").matches) return;

    let lenis: { raf(t: number): void; destroy(): void } | null = null;
    let frame = 0;
    let cancelled = false;

    import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;

      lenis = new Lenis({ duration: 1.05, smoothWheel: true });

      const tick = (time: number) => {
        lenis?.raf(time);
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      lenis?.destroy();
    };
  }, []);
}
