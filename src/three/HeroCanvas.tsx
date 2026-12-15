import { useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";

import { TIER_CONFIG, type Tier } from "../lib/device";
import type { HeroInput } from "../lib/hero-input";
import { GridFloor } from "./GridFloor";
import { ParticleCore } from "./ParticleCore";

type Props = {
  tier: Exclude<Tier, "off">;
  /** Hero scroll progress, 0 → 1. A ref so scrolling never re-renders React. */
  progress: React.RefObject<number>;
  /** Pointer state owned by the hero section — see lib/hero-input. */
  input: React.RefObject<HeroInput>;
};

export default function HeroCanvas({ tier, progress, input }: Props) {
  const config = TIER_CONFIG[tier];
  const host = useRef<HTMLDivElement>(null);
  const [running, setRunning] = useState(true);

  // Stop the render loop the moment the hero leaves the viewport
  useEffect(() => {
    const el = host.current;
    if (!el || !("IntersectionObserver" in window)) return;

    const io = new IntersectionObserver(([e]) => setRunning(e.isIntersecting), {
      threshold: 0,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // …and whenever the tab is in the background
  useEffect(() => {
    const onVisibility = () => setRunning(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // Not a hit target: the hero section handles the dragging, and a canvas that
  // takes pointer events gets Chrome's image context menu on right click —
  // "Save image as…" offered over a decorative background.
  return (
    <div ref={host} className="pointer-events-none absolute inset-0" aria-hidden="true">
      <Canvas
        /* r3f writes pointer-events:auto inline on its own container, which
           re-enables the subtree the host just switched off. */
        style={{ pointerEvents: "none" }}
        frameloop={running ? "always" : "never"}
        dpr={config.dpr}
        gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
        camera={{ position: [0, 0, 7.4], fov: 46, near: 0.1, far: 60 }}
      >
        <ParticleCore count={config.particles} progress={progress} input={input} />
        {config.floor && <GridFloor progress={progress} />}
      </Canvas>
    </div>
  );
}
