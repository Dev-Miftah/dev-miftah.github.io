import { profile } from "../data/profile";

const LINKS = [
  {
    label: "GitHub",
    href: profile.links.github,
    path: "M8 .2a8 8 0 0 0-2.53 15.6c.4.07.55-.17.55-.38l-.01-1.49c-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.4 7.4 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48l-.01 2.2c0 .21.15.46.55.38A8 8 0 0 0 8 .2Z",
  },
  {
    label: "LinkedIn",
    href: profile.links.linkedin,
    path: "M3.6 14.5H.9V5.9h2.7v8.6ZM2.25 4.7a1.57 1.57 0 1 1 0-3.14 1.57 1.57 0 0 1 0 3.14ZM15.1 14.5h-2.7v-4.2c0-1 0-2.28-1.39-2.28-1.4 0-1.6 1.09-1.6 2.21v4.27H6.7V5.9h2.6v1.17h.03a2.85 2.85 0 0 1 2.56-1.4c2.74 0 3.24 1.8 3.24 4.14v4.69Z",
  },
  {
    label: "Email",
    href: `mailto:${profile.email}`,
    path: "M14.5 2.5h-13A1.5 1.5 0 0 0 0 4v8a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 16 12V4a1.5 1.5 0 0 0-1.5-1.5Zm-.33 1.5L8 8.2 1.83 4h12.34ZM1.5 12V4.83l6.08 4.14a.75.75 0 0 0 .84 0L14.5 4.83V12h-13Z",
  },
];

/**
 * The hero's left gutter is dead space on a wide screen. This fills it with the
 * links people actually look for, hung off a hairline. Only shown past 1400px,
 * where the 80rem shell leaves a margin wide enough to hold it clear of the copy.
 */
export function SideRail() {
  return (
    <div className="pointer-events-none absolute inset-y-0 left-0 z-20 hidden w-20 flex-col items-center gap-5 py-10 min-[1400px]:flex">
      <span className="w-px flex-1 bg-gradient-to-b from-transparent to-white/12" />

      {LINKS.map((l) => (
        <a
          key={l.label}
          href={l.href}
          target={l.href.startsWith("mailto:") ? undefined : "_blank"}
          rel="noreferrer noopener"
          aria-label={l.label}
          className="pointer-events-auto grid h-9 w-9 place-items-center rounded-xl border border-white/[0.07] text-dim transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-400/40 hover:bg-amber-400/10 hover:text-amber-400"
        >
          <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d={l.path} />
          </svg>
        </a>
      ))}

      <span className="h-14 w-px bg-white/10" />

      <a
        href={`mailto:${profile.email}`}
        className="mono pointer-events-auto text-[0.68rem] tracking-[0.2em] text-dim transition-colors hover:text-amber-400 [writing-mode:vertical-rl]"
      >
        {profile.email}
      </a>

      <span className="w-px flex-1 bg-gradient-to-t from-transparent to-white/12" />
    </div>
  );
}
