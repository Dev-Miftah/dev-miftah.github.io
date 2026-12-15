import type { ReactNode } from "react";

import { Reveal } from "./Reveal";

type Props = {
  index: string;
  eyebrow: string;
  title: ReactNode;
  lede?: ReactNode;
};

export function SectionHeading({ index, eyebrow, title, lede }: Props) {
  return (
    <header className="mb-[clamp(2rem,4vw,3.5rem)] max-w-3xl">
      <Reveal className="mono flex items-center gap-3 text-amber-400">
        <span className="text-dim">{index}</span>
        <span className="h-px w-8 bg-amber-400/45" />
        <span>{eyebrow}</span>
      </Reveal>

      <Reveal delay={70}>
        <h2 className="display mt-4 text-[length:var(--step-xl)]">{title}</h2>
      </Reveal>

      {lede && (
        <Reveal delay={140}>
          <p className="lede mt-4 text-[length:var(--step-md)]">{lede}</p>
        </Reveal>
      )}
    </header>
  );
}
