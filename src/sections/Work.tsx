import { useMemo, useState } from "react";

import { CATEGORY_LABEL, alsoShipped, projects, type Category, type Project } from "../data/projects";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";
import { TiltCard } from "../ui/TiltCard";
import { ProjectDialog } from "./ProjectDialog";

type Filter = Category | "all";

const FILTERS: Filter[] = ["all", "app", "dashboard", "web", "ui"];

export function Work() {
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState<Project | null>(null);

  const shown = useMemo(
    () => (filter === "all" ? projects : projects.filter((p) => p.category === filter)),
    [filter],
  );

  const counts = useMemo(() => {
    const map = { all: projects.length } as Record<Filter, number>;
    for (const f of FILTERS) {
      if (f !== "all") map[f] = projects.filter((p) => p.category === f).length;
    }
    return map;
  }, []);

  return (
    <section id="work" className="section">
      <div className="shell">
        <SectionHeading
          index="01"
          eyebrow="Selected work"
          title={
            <>
              Shipped apps, <span className="text-gradient">not mockups.</span>
            </>
          }
          lede="Live streaming platforms, a logistics app running in Germany, an open-source macOS camera viewer, and the dashboards behind them."
        />

        <div className="mb-8 flex flex-wrap gap-2" role="tablist" aria-label="Filter work by type">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={filter === f}
              onClick={() => setFilter(f)}
              className={`rounded-full border px-4 py-2 text-[length:var(--step-sm)] transition-colors ${
                filter === f
                  ? "border-amber-400/60 bg-amber-400/12 text-amber-200"
                  : "border-white/12 bg-white/[0.03] text-muted hover:border-white/28 hover:text-paper"
              }`}
            >
              {CATEGORY_LABEL[f]}
              <span className="ml-2 text-[0.8em] text-dim">{counts[f]}</span>
            </button>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:[grid-auto-flow:dense]">
          {shown.map((p, i) => (
            <Card
              key={p.slug}
              project={p}
              index={i}
              wide={filter === "all" && Boolean(p.feature)}
              onOpen={() => setOpen(p)}
            />
          ))}
        </div>

        <Reveal className="panel mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 p-5 sm:p-6">
          <span className="mono text-amber-400">Also shipped</span>
          {alsoShipped.map((item) => (
            <span key={item.title} className="text-[length:var(--step-sm)] text-muted">
              <strong className="font-semibold text-paper">{item.title}</strong> — {item.note}{" "}
              <span className="text-dim">({item.tech})</span>
            </span>
          ))}
        </Reveal>
      </div>

      <ProjectDialog project={open} onClose={() => setOpen(null)} />
    </section>
  );
}

// ── Card ──────────────────────────────────────────────────────────────────

type CardProps = { project: Project; index: number; wide: boolean; onOpen: () => void };

function Card({ project, index, wide, onOpen }: CardProps) {
  return (
    <Reveal delay={(index % 3) * 80} className={wide ? "lg:col-span-2" : undefined}>
      <TiltCard max={4} className="h-full">
        <article className="panel tilt-glow group h-full overflow-hidden">
          <button
            type="button"
            onClick={onOpen}
            className="flex h-full w-full flex-col text-left"
            aria-label={`Open case study: ${project.title}`}
          >
            <div className="relative aspect-[5/3] overflow-hidden">
              <img
                src={project.cover.src}
                alt={project.cover.alt}
                width={project.cover.width}
                height={project.cover.height}
                loading={index < 3 ? "eager" : "lazy"}
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.04]"
              />

              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-ink-900/85 via-ink-900/10 to-transparent"
              />

              <span className="mono absolute top-3 right-3 rounded-full border border-white/15 bg-ink-950/65 px-2.5 py-1 text-paper/80 backdrop-blur">
                {CATEGORY_LABEL[project.category]}
              </span>

              {project.icon && (
                <img
                  src={project.icon}
                  alt=""
                  width={192}
                  height={192}
                  loading="lazy"
                  decoding="async"
                  className="absolute bottom-3 left-3 h-10 w-10 rounded-xl border border-white/15 shadow-lg sm:h-12 sm:w-12"
                />
              )}
            </div>

            <div className="flex flex-1 flex-col p-5 sm:p-6">
              <h3 className="display text-[length:var(--step-lg)] text-paper">
                {project.title}
                <span className="ml-2 align-middle text-[0.52em] font-medium tracking-tight text-dim">
                  {project.name}
                </span>
              </h3>

              <p className="lede mt-2.5 line-clamp-3 text-[length:var(--step-sm)]">
                {project.tagline}
              </p>

              <ul className="mt-5 flex flex-wrap gap-1.5">
                {project.tech.slice(0, wide ? 6 : 4).map((t) => (
                  <li
                    key={t}
                    className="rounded border border-white/[0.07] bg-white/[0.025] px-2 py-0.5 text-[length:var(--step-xs)] text-dim"
                  >
                    {t}
                  </li>
                ))}
              </ul>

              <span className="mono mt-6 inline-flex items-center gap-2 text-amber-400 transition-colors group-hover:text-amber-300">
                Case study
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:translate-x-1"
                >
                  <path
                    d="M3 8h10M9 4l4 4-4 4"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </div>
          </button>
        </article>
      </TiltCard>
    </Reveal>
  );
}
