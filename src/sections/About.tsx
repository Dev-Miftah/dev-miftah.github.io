import { profile } from "../data/profile";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";

const FACTS = [
  { label: "Based in", value: `${profile.location} · ${profile.timezone}` },
  { label: "Working", value: profile.availability },
  { label: "Currently", value: "Lead Flutter Developer at Anexa Soft" },
  { label: "Open source", value: "Home Cams and OCR Scanner" },
];

export function About() {
  return (
    <section id="about" className="section">
      <div className="shell">
        <SectionHeading
          index="02"
          eyebrow="About"
          title={
            <>
              I build the parts of an app <br className="hidden sm:block" />
              <span className="text-gradient">most people outsource.</span>
            </>
          }
        />

        <div className="grid gap-[clamp(2rem,4vw,4rem)] lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
          <div>
            <Reveal>
              <p className="text-[length:var(--step-md)] leading-relaxed text-paper/90">
                {profile.summary}
              </p>
            </Reveal>

            <Reveal delay={90}>
              <p className="lede mt-5 text-[length:var(--step-md)]">
                Live streaming and real-time video is where I spend most of my time — Agora,
                ZEGOCLOUD and LiveKit in production, plus RTSP and HLS pipelines for camera work.
                When Flutter runs out of road I write the native side myself: Swift platform
                channels, GLSL shaders on the GPU, motion detection in a background isolate.
              </p>
            </Reveal>

            <dl className="mt-10 grid gap-x-8 gap-y-6 sm:grid-cols-2">
              {FACTS.map((f, i) => (
                <Reveal key={f.label} delay={120 + i * 60}>
                  <dt className="mono text-dim">{f.label}</dt>
                  <dd className="mt-1.5 text-[length:var(--step-sm)] text-paper">{f.value}</dd>
                </Reveal>
              ))}
            </dl>
          </div>

          <Reveal delay={100} className="mx-auto w-full max-w-[22rem] lg:mx-0">
            {/* Clipped: the marker dot below rides a ring that spins, and its
                bounding box sweeps a few px past this square all the way up to
                the document — which is a horizontal scrollbar on a phone. */}
            <div className="relative aspect-square overflow-hidden">
              {/* Two counter-rotating rings, so the portrait reads as part of the system */}
              <div
                aria-hidden="true"
                className="absolute inset-[2%] rounded-full border border-amber-400/25"
                style={{ animation: "spin-slow 26s linear infinite" }}
              >
                <span className="absolute top-0 left-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-400 glow-amber" />
              </div>
              <div
                aria-hidden="true"
                className="absolute inset-[7%] rounded-full border border-dashed border-cyan-400/20"
                style={{ animation: "spin-slow 38s linear infinite reverse" }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-[14%] rounded-full bg-amber-400/15 blur-2xl"
              />

              <img
                src={profile.photo}
                alt={`${profile.name}, Lead Flutter Developer`}
                width={760}
                height={760}
                loading="lazy"
                decoding="async"
                className="absolute inset-[13%] h-[74%] w-[74%] rounded-full object-cover"
              />
            </div>

            <p className="mono mt-6 text-center text-dim lg:text-left">
              {profile.name} · {profile.location}
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
