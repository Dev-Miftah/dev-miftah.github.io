import { profile } from "../data/profile";
import { Magnetic } from "../ui/Magnetic";
import { Reveal } from "../ui/Reveal";

const CHANNELS = [
  { label: "Email", value: profile.email, href: `mailto:${profile.email}` },
  { label: "Phone & WhatsApp", value: profile.phone, href: `tel:${profile.phoneHref}` },
  { label: "LinkedIn", value: "in/dev-miftah", href: profile.links.linkedin },
  { label: "GitHub", value: "Dev-Miftah", href: profile.links.github },
];

export function Contact() {
  return (
    <section id="contact" className="section">
      <div className="shell">
        <div className="panel relative overflow-hidden px-[clamp(1.5rem,4vw,4rem)] py-[clamp(2.5rem,6vw,5rem)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-32 -right-24 h-80 w-80 rounded-full bg-amber-400/12 blur-[90px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-40 -left-20 h-80 w-80 rounded-full bg-cyan-400/[0.07] blur-[90px]"
          />

          <div className="relative grid gap-[clamp(2rem,4vw,4rem)] lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-center">
            <div>
              <Reveal className="mono flex items-center gap-3 text-amber-400">
                <span className="text-dim">05</span>
                <span className="h-px w-8 bg-amber-400/45" />
                Contact
              </Reveal>

              <Reveal delay={70}>
                <h2 className="display mt-4 text-[length:var(--step-xl)]">
                  Got an app that needs <br className="hidden sm:block" />
                  <span className="text-gradient">to actually ship?</span>
                </h2>
              </Reveal>

              <Reveal delay={140}>
                <p className="lede mt-5 max-w-lg text-[length:var(--step-md)]">
                  Live streaming, real-time video, or a cross-platform build that has stalled —
                  send me the scope and I will come back with milestones and an estimate.
                  Based in {profile.location} — {profile.availability}.
                </p>
              </Reveal>

              <Reveal delay={200} className="mt-9 flex flex-wrap gap-3">
                <Magnetic>
                  <a href={`mailto:${profile.email}`} className="btn btn-primary">
                    {profile.email}
                  </a>
                </Magnetic>
                <Magnetic>
                  <a href={profile.cv} download className="btn btn-ghost">
                    Download CV
                  </a>
                </Magnetic>
              </Reveal>
            </div>

            <Reveal delay={120}>
              <dl className="divide-y divide-white/[0.07]">
                {CHANNELS.map((c) => (
                  <div key={c.label} className="group flex items-center justify-between gap-4 py-4">
                    <dt className="mono shrink-0 text-dim">{c.label}</dt>
                    <dd className="min-w-0">
                      <a
                        href={c.href}
                        target={c.href.startsWith("http") ? "_blank" : undefined}
                        rel={c.href.startsWith("http") ? "noreferrer noopener" : undefined}
                        className="block truncate text-right text-[length:var(--step-sm)] text-paper transition-colors group-hover:text-amber-300"
                      >
                        {c.value}
                      </a>
                    </dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
