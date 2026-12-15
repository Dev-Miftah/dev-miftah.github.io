import { ticker } from "../data/profile";

/** Two identical halves translating -50% gives a seamless loop with no JS. */
export function Ticker() {
  const row = [...ticker, ...ticker];

  return (
    <div className="hair-top relative overflow-hidden border-b border-white/[0.07] bg-ink-900/40 py-4">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-gradient-to-r from-ink-950 to-transparent sm:w-32"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-ink-950 to-transparent sm:w-32"
      />

      <ul
        className="flex w-max items-center gap-8 pr-8 will-change-transform sm:gap-12 sm:pr-12"
        style={{ animation: "marquee 48s linear infinite" }}
      >
        {row.map((item, i) => (
          <li
            key={`${item}-${i}`}
            aria-hidden={i >= ticker.length}
            className="mono flex shrink-0 items-center gap-8 text-muted sm:gap-12"
          >
            {item}
            <span className="h-1 w-1 rounded-full bg-amber-400/55" />
          </li>
        ))}
      </ul>
    </div>
  );
}
