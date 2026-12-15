import { skillGroups } from "../data/skills";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";
import { TiltCard } from "../ui/TiltCard";

export function Skills() {
  return (
    <section id="stack" className="section">
      <div className="shell">
        <SectionHeading
          index="03"
          eyebrow="Stack"
          title={
            <>
              What I reach for, <span className="text-gradient">and why.</span>
            </>
          }
          lede="Six areas, built up over four years of shipping to the stores. Every one of these is in something currently live."
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {skillGroups.map((group, i) => (
            <Reveal key={group.id} delay={i * 70} className="h-full">
              <TiltCard max={5} className="h-full">
                <article className="panel tilt-glow h-full overflow-hidden p-6 sm:p-7">
                  <span className="mono text-dim">0{i + 1}</span>

                  <h3 className="display mt-3 text-[length:var(--step-lg)] text-paper">
                    {group.title}
                  </h3>

                  <p className="lede mt-2 text-[length:var(--step-sm)]">{group.blurb}</p>

                  <ul className="mt-6 flex flex-wrap gap-1.5">
                    {group.items.map((item) => (
                      <li
                        key={item}
                        className="rounded-md border border-white/[0.07] bg-white/[0.025] px-2.5 py-1 text-[length:var(--step-xs)] text-muted"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </article>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
