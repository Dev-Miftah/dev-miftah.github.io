import { useEffect, useState } from "react";

import { profile } from "../data/profile";
import { navClick } from "../lib/scroll";
import { useScrollLock } from "../hooks/use-scroll-lock";

const LINKS = [
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  { id: "stack", label: "Stack" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
];

export function Nav() {
  const [stuck, setStuck] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");

  useScrollLock(open);

  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Scroll spy: the section occupying the middle of the viewport wins
  useEffect(() => {
    const sections = LINKS.map((l) => document.getElementById(l.id)).filter(
      (el): el is HTMLElement => Boolean(el),
    );
    if (!sections.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: [0, 0.25, 0.5] },
    );

    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <a
        href="#work"
        onClick={navClick("work")}
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[80] focus:rounded-full focus:bg-amber-400 focus:px-5 focus:py-2 focus:font-semibold focus:text-ink-950"
      >
        Skip to work
      </a>

      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          stuck ? "border-b border-white/[0.07] bg-ink-950/75 backdrop-blur-xl" : "border-b border-transparent"
        }`}
      >
        <nav className="shell flex h-16 items-center justify-between gap-6 sm:h-[4.5rem]">
          <a href="#top" onClick={navClick("top")} className="group flex items-center gap-2.5" aria-label="Back to top">
            <span className="relative grid h-9 w-9 place-items-center rounded-xl border border-amber-400/35 bg-amber-400/10 font-display text-base font-bold text-amber-400 transition-colors group-hover:bg-amber-400/20">
              M
            </span>
            <span className="hidden whitespace-nowrap text-[length:var(--step-sm)] font-semibold tracking-tight sm:block md:hidden lg:block">
              {profile.name}
            </span>
          </a>

          <ul className="hidden items-center gap-1 md:flex">
            {LINKS.map((l) => (
              <li key={l.id}>
                <a
                  href={`#${l.id}`}
                  onClick={navClick(l.id)}
                  aria-current={active === l.id ? "true" : undefined}
                  className={`rounded-full px-3.5 py-2 text-[length:var(--step-sm)] transition-colors ${
                    active === l.id ? "text-amber-400" : "text-muted hover:text-paper"
                  }`}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <a href={profile.cv} download className="btn btn-primary hidden !px-5 !py-2.5 sm:inline-flex">
              Download CV
            </a>

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? "Close menu" : "Open menu"}
              className="grid h-10 w-10 place-items-center rounded-xl border border-white/12 md:hidden"
            >
              <span className="relative block h-3 w-5">
                <span
                  className={`absolute left-0 h-0.5 w-5 rounded bg-paper transition-all duration-300 ${
                    open ? "top-1.5 rotate-45" : "top-0"
                  }`}
                />
                <span
                  className={`absolute left-0 h-0.5 w-5 rounded bg-paper transition-all duration-300 ${
                    open ? "top-1.5 -rotate-45" : "top-3"
                  }`}
                />
              </span>
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile sheet */}
      <div
        id="mobile-nav"
        hidden={!open}
        className="fixed inset-0 z-40 bg-ink-950/95 backdrop-blur-xl md:hidden"
      >
        <div className="shell flex h-full flex-col justify-center gap-1 pb-16">
          {LINKS.map((l, i) => (
            <a
              key={l.id}
              href={`#${l.id}`}
              onClick={(e) => {
                navClick(l.id)(e);
                setOpen(false);
              }}
              style={{ transitionDelay: `${i * 45}ms` }}
              className="display border-b border-white/[0.07] py-4 text-[length:var(--step-lg)] text-paper transition-colors hover:text-amber-400"
            >
              <span className="mono mr-4 align-middle text-dim">0{i + 1}</span>
              {l.label}
            </a>
          ))}

          <a href={profile.cv} download className="btn btn-primary mt-8 self-start">
            Download CV
          </a>
        </div>
      </div>
    </>
  );
}
