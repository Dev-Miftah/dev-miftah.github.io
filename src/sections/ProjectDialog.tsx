import { useCallback, useEffect, useRef, useState } from "react";

import { CATEGORY_LABEL, type Project } from "../data/projects";
import { useScrollLock } from "../hooks/use-scroll-lock";

/** The artwork refuses the context menu outright, menu entries and all. */
const blockMenu = (e: React.MouseEvent) => e.preventDefault();

const FOCUSABLE = 'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])';

type Props = { project: Project | null; onClose: () => void };

export function ProjectDialog({ project, onClose }: Props) {
  useScrollLock(Boolean(project));

  if (!project) return null;

  // Keyed on the slug so gallery state resets with the project, not in an effect
  return <Dialog key={project.slug} project={project} onClose={onClose} />;
}

function Dialog({ project, onClose }: { project: Project; onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null);
  const [shot, setShot] = useState(0);

  const step = useCallback(
    (dir: 1 | -1) => {
      const n = project.gallery.length;
      setShot((s) => (s + dir + n) % n);
    },
    [project.gallery.length],
  );

  // Esc closes, arrows move the gallery, Tab stays inside the panel
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onClose();
      if (e.key === "ArrowRight") return step(1);
      if (e.key === "ArrowLeft") return step(-1);
      if (e.key !== "Tab" || !panel.current) return;

      const items = [...panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
        (el) => el.offsetParent !== null,
      );
      if (!items.length) return;

      const first = items[0];
      const last = items[items.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, step]);

  useEffect(() => {
    panel.current?.focus({ preventScroll: true });
  }, []);

  const current = project.gallery[shot];
  const isPhone = current.height > current.width;

  return (
    <div
      /* Lenis swallows wheel events page-wide; this opts the dialog out of it. */
      data-lenis-prevent
      className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto overscroll-contain bg-ink-950/80 p-0 backdrop-blur-md sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dialog-title"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={panel}
        tabIndex={-1}
        className="panel relative my-0 w-full max-w-5xl rounded-none outline-none sm:my-4 sm:rounded-3xl"
        style={{ animation: "dialog-in .45s cubic-bezier(.16,1,.3,1) both" }}
      >
        {/* ── Header ── */}
        <div className="sticky top-0 z-20 flex items-start justify-between gap-4 border-b border-white/[0.07] bg-ink-900/80 px-5 py-4 backdrop-blur-xl sm:rounded-t-3xl sm:px-8 sm:py-5">
          <div className="flex min-w-0 items-center gap-3.5">
            {project.icon && (
              /* Wrapped so the menu is blocked over the icon alone — the title
                 beside it stays selectable and copyable. */
              <span className="shrink-0" onContextMenu={blockMenu}>
                <img
                  src={project.icon}
                  alt=""
                  width={192}
                  height={192}
                  draggable={false}
                  className="shielded h-11 w-11 rounded-xl border border-white/12"
                />
              </span>
            )}
            <div className="min-w-0">
              <h2 id="dialog-title" className="display truncate text-[length:var(--step-lg)]">
                {project.title}
              </h2>
              <p className="mono truncate text-dim">
                {project.name} · {CATEGORY_LABEL[project.category]}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/12 text-muted transition-colors hover:border-amber-400/50 hover:text-amber-300"
          >
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="px-5 py-7 sm:px-8 sm:py-9">
          <p className="max-w-3xl text-[length:var(--step-md)] leading-relaxed text-paper/90">
            {project.tagline}
          </p>
          <p className="lede mt-4 max-w-3xl text-[length:var(--step-sm)]">{project.summary}</p>

          <div className="mt-7 flex flex-wrap gap-3">
            {project.links.map((l) => {
              const internal = l.href.startsWith("#");
              return (
                <a
                  key={l.label}
                  href={l.href}
                  onClick={internal ? onClose : undefined}
                  target={internal ? undefined : "_blank"}
                  rel={internal ? undefined : "noreferrer noopener"}
                  className={`btn ${l.primary ? "btn-primary" : "btn-ghost"}`}
                >
                  {l.label}
                </a>
              );
            })}
          </div>

          {/* ── Gallery ── */}
          <div className="mt-10">
            <div
              onContextMenu={blockMenu}
              className={`relative overflow-hidden rounded-2xl border border-white/[0.07] bg-ink-900 ${
                isPhone ? "grid place-items-center py-6" : ""
              }`}
            >
              <img
                key={current.src}
                src={current.src}
                alt={current.alt}
                width={current.width}
                height={current.height}
                loading="lazy"
                decoding="async"
                draggable={false}
                className={
                  isPhone
                    ? "shielded max-h-[62vh] w-auto rounded-xl"
                    : "shielded aspect-[5/3] w-full object-cover object-top"
                }
                style={{ animation: "fade-in .35s ease both" }}
              />

              {project.gallery.length > 1 && (
                <>
                  <GalleryButton side="left" onClick={() => step(-1)} />
                  <GalleryButton side="right" onClick={() => step(1)} />
                </>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <p className="text-[length:var(--step-xs)] text-muted">{current.caption}</p>
              <p className="mono shrink-0 text-dim">
                {shot + 1} / {project.gallery.length}
              </p>
            </div>

            {project.gallery.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1" onContextMenu={blockMenu}>
                {project.gallery.map((g, i) => (
                  <button
                    key={g.src}
                    type="button"
                    onClick={() => setShot(i)}
                    aria-label={`Show image ${i + 1}: ${g.caption}`}
                    aria-current={i === shot}
                    className={`h-14 shrink-0 overflow-hidden rounded-lg border transition-colors ${
                      i === shot ? "border-amber-400" : "border-white/10 hover:border-white/30"
                    }`}
                    style={{ aspectRatio: `${g.width} / ${g.height}` }}
                  >
                    <img
                      src={g.src}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      className="shielded h-full w-full object-cover object-top"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── Detail ── */}
          <div className="mt-11 grid gap-x-10 gap-y-9 lg:grid-cols-[minmax(0,1fr)_16rem] lg:items-start">
            <div>
              <h3 className="mono text-amber-400">What it took</h3>
              <ul className="mt-4 space-y-3.5">
                {project.highlights.map((h) => (
                  <li key={h} className="flex gap-3 text-[length:var(--step-sm)] text-paper/85">
                    <span
                      aria-hidden="true"
                      className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400/70"
                    />
                    {h}
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-8">
              <div>
                <h3 className="mono text-amber-400">Facts</h3>
                <dl className="mt-4 space-y-2.5">
                  {project.facts.map((f) => (
                    <div
                      key={f.label}
                      className="flex justify-between gap-4 border-b border-white/[0.06] pb-2.5"
                    >
                      <dt className="shrink-0 text-[length:var(--step-xs)] text-dim">{f.label}</dt>
                      <dd className="text-right text-[length:var(--step-xs)] text-paper">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div>
                <h3 className="mono text-amber-400">Built with</h3>
                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {project.tech.map((t) => (
                    <li
                      key={t}
                      className="rounded border border-white/[0.07] bg-white/[0.025] px-2 py-0.5 text-[length:var(--step-xs)] text-muted"
                    >
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function GalleryButton({ side, onClick }: { side: "left" | "right"; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={side === "left" ? "Previous image" : "Next image"}
      className={`absolute top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-ink-950/70 text-paper backdrop-blur transition-colors hover:border-amber-400/60 hover:text-amber-300 ${
        side === "left" ? "left-3" : "right-3"
      }`}
    >
      <svg
        width="15"
        height="15"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
        style={side === "left" ? { transform: "rotate(180deg)" } : undefined}
      >
        <path
          d="M5 2l6 6-6 6"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
