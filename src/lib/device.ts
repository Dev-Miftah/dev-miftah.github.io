export type Tier = "full" | "light" | "off";

const query = (q: string) => typeof window !== "undefined" && window.matchMedia(q).matches;

export const prefersReducedMotion = () => query("(prefers-reduced-motion: reduce)");

export const isCoarsePointer = () => query("(pointer: coarse)");

/* A throwaway context is the only honest way to know WebGL will actually work */
function hasWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") ?? c.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Decided once at startup. The hero canvas reads this to size its particle
 * budget, and skips mounting entirely at "off".
 */
export function detectTier(): Tier {
  if (typeof window === "undefined") return "off";
  if (prefersReducedMotion() || !hasWebGL()) return "off";

  const cores = navigator.hardwareConcurrency ?? 4;
  const narrow = window.innerWidth < 1024;
  // deviceMemory is Chromium-only; absent means "assume fine"
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;

  return narrow || cores <= 4 || memory <= 4 ? "light" : "full";
}

export const TIER_CONFIG = {
  full: { particles: 14000, dpr: [1, 2] as [number, number], floor: true },
  light: { particles: 4500, dpr: [1, 1.5] as [number, number], floor: false },
  off: { particles: 0, dpr: [1, 1] as [number, number], floor: false },
} satisfies Record<Tier, { particles: number; dpr: [number, number]; floor: boolean }>;
