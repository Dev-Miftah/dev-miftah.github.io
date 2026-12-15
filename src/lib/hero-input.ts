import { WAVE_SLOTS } from "../three/shaders";

/**
 * The hero's pointer state, shared between the DOM section that captures it and
 * the WebGL scene that reacts to it. Deliberately a plain mutable object behind
 * a ref: a drag fires events at pointer rate, and none of them should re-render
 * React.
 */
export type HeroInput = {
  /** Cursor position across the viewport, -1 → 1. Drives the parallax. */
  pointer: { x: number; y: number };
  /** Rotation the visitor has dragged in, in radians. */
  spin: { x: number; y: number };
  /** Angular velocity, so letting go of a drag keeps the globe turning. */
  vel: { x: number; y: number };
  /** 1 while the pointer is held down, eased back to 0 after release. */
  grab: number;
  held: boolean;
  /** One vec4 per wave: xyz the direction it came from, w its age. w < 0 is free. */
  waves: Float32Array;
  /** Where the next wave should be written. */
  slot: number;
};

export function makeHeroInput(): HeroInput {
  const waves = new Float32Array(WAVE_SLOTS * 4);
  for (let i = 0; i < WAVE_SLOTS; i++) waves[i * 4 + 3] = -1;

  return {
    pointer: { x: 0, y: 0 },
    spin: { x: 0, y: 0 },
    vel: { x: 0, y: 0 },
    grab: 0,
    held: false,
    waves,
    slot: 0,
  };
}

/**
 * Fire a wave from a point on screen. The screen position is turned into a
 * rough direction in scene space — the camera sits on +Z looking at the origin,
 * so a click to the upper right comes from the upper right.
 */
export function pushWave(input: HeroInput, nx: number, ny: number) {
  const i = input.slot * 4;
  const x = nx * 1.15;
  const y = -ny * 1.15;
  const z = 0.75;
  const len = Math.hypot(x, y, z) || 1;

  input.waves[i] = x / len;
  input.waves[i + 1] = y / len;
  input.waves[i + 2] = z / len;
  input.waves[i + 3] = 0;

  input.slot = (input.slot + 1) % WAVE_SLOTS;
}
