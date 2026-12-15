import { education, jobs, languages } from "../data/experience";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";

export function Experience() {
  return (
    <section id="experience" className="section">
      <div className="shell">
        <SectionHeading
          index="04"
          eyebrow="Experience"
          title={
            <>
              Four years, <span className="text-gradient">twenty-plus releases.</span>
            </>
          }
        />

        <ol className="relative">
          {/* The spine the timeline hangs from */}
          <span
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-[7px] w-px bg-gradient-to-b from-amber-400/55 via-white/10 to-transparent"
          />

          {jobs.map((job, i) => (
            <li key={job.role + job.org} className="relative pb-10 pl-8 sm:pl-10">
              <span
                aria-hidden="true"
                className={`absolute top-[0.55rem] left-0 h-[15px] w-[15px] rounded-full border-2 ${
                  job.current ? "border-amber-400 bg-ink-950" : "border-white/25 bg-ink-950"
                }`}
              >
                {job.current && (
                  <span
                    className="absolute inset-[3px] rounded-full bg-amber-400"
                    style={{ animation: "pulse-dot 2.4s ease-in-out infinite" }}
                  />
                )}
              </span>

              <Reveal delay={i * 90}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-1">
                  <h3 className="display text-[length:var(--step-lg)] text-paper">{job.role}</h3>
                  <span className="mono shrink-0 text-amber-400">{job.period}</span>
                </div>

                <p className="mt-1 text-[length:var(--step-sm)] text-muted">
                  {job.org}
                  {job.note && <span className="text-dim"> · {job.note}</span>}
                  {job.badge && (
                    <span className="ml-2 inline-block rounded border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-[length:var(--step-xs)] text-amber-200">
                      {job.badge}
                    </span>
                  )}
                </p>

                <ul className="mt-4 space-y-2.5">
                  {job.points.map((p) => (
                    <li key={p} className="flex gap-3 text-[length:var(--step-sm)] text-paper/80">
                      <span
                        aria-hidden="true"
                        className="mt-[0.62em] h-1.5 w-1.5 shrink-0 rounded-full bg-white/25"
                      />
                      {p}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </li>
          ))}
        </ol>

        <div className="mt-6 grid gap-4 sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <Reveal className="panel p-6 sm:p-7">
            <h3 className="mono text-amber-400">Education & training</h3>
            <ul className="mt-5 space-y-4">
              {education.map((e) => (
                <li key={e.title + e.org} className="flex flex-wrap justify-between gap-x-4 gap-y-1">
                  <div>
                    <p className="text-[length:var(--step-sm)] font-semibold text-paper">{e.title}</p>
                    <p className="text-[length:var(--step-xs)] text-dim">{e.org}</p>
                  </div>
                  <span className="mono shrink-0 text-muted">{e.year}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={90} className="panel p-6 sm:p-7">
            <h3 className="mono text-amber-400">Languages</h3>
            <ul className="mt-5 space-y-4">
              {languages.map((l) => (
                <li key={l.name} className="flex flex-wrap justify-between gap-x-4">
                  <span className="text-[length:var(--step-sm)] font-semibold text-paper">{l.name}</span>
                  <span className="text-[length:var(--step-xs)] text-dim">{l.level}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
