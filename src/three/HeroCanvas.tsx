import { useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";

import { TIER_CONFIG, isCoarsePointer, type Tier } from "../lib/device";
import { GridFloor } from "./GridFloor";
import { ParticleCore } from "./ParticleCore";

type Props = {
  tier: Exclude<Tier, "off">;
  /** Hero scroll progress, 0 → 1. A ref so scrolling never re-renders React. */
  progress: React.RefObject<number>;
};

export default function HeroCanvas({ tier, progress }: Props) {
  const config = TIER_CONFIG[tier];
  const pointer = useRef({ x: 0, y: 0 });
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

  useEffect(() => {
    if (isCoarsePointer()) return;

    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <div ref={host} className="absolute inset-0" aria-hidden="true">
      <Canvas
        frameloop={running ? "always" : "never"}
        dpr={config.dpr}
        gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
        camera={{ position: [0, 0, 7.4], fov: 46, near: 0.1, far: 60 }}
      >
        <ParticleCore count={config.particles} progress={progress} pointer={pointer} />
        {config.floor && <GridFloor progress={progress} />}
      </Canvas>
    </div>
  );
}
