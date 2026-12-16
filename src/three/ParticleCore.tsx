import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

import type { HeroInput } from "../lib/hero-input";
import { atmosphereFrag, atmosphereVert, particleFrag, particleVert, WAVE_SLOTS } from "./shaders";

const WARM = new THREE.Color("#ffc72c");
const COOL = new THREE.Color("#3ddcff");

const SHELL_R = 2.08;
const GLOBE_R = 1.96;

/** mulberry32 — seeded so the shell is identical on every load and in tests. */
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Props = {
  count: number;
  /** 0 at the top of the hero, 1 once it has scrolled away */
  progress: React.RefObject<number>;
  input: React.RefObject<HeroInput>;
};

/**
 * A globe: an even shell of points over a lat/long wireframe, ringed by an
 * accretion disc and wrapped in a rim light. Nearly all the motion lives in the
 * vertex shader, so a frame costs the CPU a handful of uniform writes.
 */
export function ParticleCore({ count, progress, input }: Props) {
  const group = useRef<THREE.Group>(null);
  const globe = useRef<THREE.LineSegments>(null);
  const ringA = useRef<THREE.Group>(null);
  const ringB = useRef<THREE.Group>(null);
  const ringC = useRef<THREE.Group>(null);
  const baseSpin = useRef(0);
  const TILT = 0.34;
  const width = useThree((s) => s.size.width);
  const viewport = useThree((s) => s.viewport);

  /*
   * How far right the globe can sit is not a CSS-pixel question. The camera
   * shows a fixed slice of world height whatever the canvas is, and the width
   * of that slice is height × aspect — so on a wide, short window there are
   * fewer world units across than the layout suggests, and a hardcoded offset
   * pushes the globe off the edge. Measure the frame and place it in there.
   */
  const halfW = viewport.width / 2;
  const halfH = viewport.height / 2;
  const narrow = width < 1024;

  // The body and its rim. Rings and the outer halo may run off frame — that
  // reads as a system continuing past the edge — but the body may not.
  const CORE_R = 2.34;

  const fit = Math.min(1, (Math.min(halfW, halfH) * 0.86) / CORE_R);
  const baseScale = (narrow ? 0.9 : 0.82) * fit;
  const offsetX = narrow
    ? 0
    : Math.min(halfW * 0.46, Math.max(0, halfW - CORE_R * baseScale - 0.3));

  // ── Points ────────────────────────────────────────────────────────────────
  const geometry = useMemo(() => {
    const random = rng(0x5eed);
    const pos = new Float32Array(count * 3);
    const scale = new Float32Array(count);
    const seed = new Float32Array(count);
    const band = new Float32Array(count);

    const shellCount = Math.round(count * 0.42);
    const discCount = Math.round(count * 0.34);
    const golden = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < count; i++) {
      let x: number;
      let y: number;
      let z: number;

      if (i < shellCount) {
        // Fibonacci lattice. Random spherical sampling clumps badly at this
        // density and reads as noise; an even lattice reads as a surface.
        const t = (i + 0.5) / shellCount;
        const cy = 1 - t * 2;
        const ring = Math.sqrt(Math.max(0, 1 - cy * cy));
        const th = golden * i;
        const r = SHELL_R + (random() - 0.5) * 0.085;

        x = Math.cos(th) * ring * r;
        y = cy * r;
        z = Math.sin(th) * ring * r;
        band[i] = 0;
        scale[i] = 0.28 + Math.pow(random(), 2.4) * 0.5;
      } else if (i < shellCount + discCount) {
        // Accretion disc: density falls off outward, thickness grows slightly
        const k = Math.pow(random(), 0.55);
        const r = 2.46 + k * 1.1;
        const th = random() * Math.PI * 2;
        const thickness = 0.03 + k * 0.1;

        x = Math.cos(th) * r;
        y = (random() - 0.5) * thickness * 2;
        z = Math.sin(th) * r;
        band[i] = 1;
        scale[i] = 0.26 + Math.pow(random(), 2.6) * 0.8;
      } else {
        // Sparse halo for depth — a few bright motes well off the surface
        const u = random();
        const v = random();
        const th = u * Math.PI * 2;
        const phi = Math.acos(2 * v - 1);
        const r = 2.25 + Math.pow(random(), 1.7) * 1.7;

        x = r * Math.sin(phi) * Math.cos(th);
        y = r * Math.cos(phi) * 0.8;
        z = r * Math.sin(phi) * Math.sin(th);
        band[i] = 0.35;
        scale[i] = 0.2 + Math.pow(random(), 3.2) * 0.9;
      }

      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;
      seed[i] = random();
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aScale", new THREE.BufferAttribute(scale, 1));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    g.setAttribute("aBand", new THREE.BufferAttribute(band, 1));
    return g;
  }, [count]);

  const material = useMemo(() => {
    const waves = Array.from({ length: WAVE_SLOTS }, () => new THREE.Vector4(0, 0, 1, -1));

    return new THREE.ShaderMaterial({
      vertexShader: particleVert,
      fragmentShader: particleFrag,
      uniforms: {
        uTime: { value: 0 },
        uSize: { value: 17 },
        uDisperse: { value: 0 },
        uGrab: { value: 0 },
        uWaves: { value: waves },
        uWarm: { value: WARM },
        uCool: { value: COOL },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }, []);

  // ── Lat/long wireframe ────────────────────────────────────────────────────
  const globeGeometry = useMemo(() => {
    const pts: number[] = [];
    const seg = 72;

    // Parallels, skipping the poles where they collapse to a dot
    for (let i = 1; i < 9; i++) {
      const phi = (i / 9) * Math.PI;
      const y = Math.cos(phi) * GLOBE_R;
      const r = Math.sin(phi) * GLOBE_R;

      for (let j = 0; j < seg; j++) {
        const a = (j / seg) * Math.PI * 2;
        const b = ((j + 1) / seg) * Math.PI * 2;
        pts.push(Math.cos(a) * r, y, Math.sin(a) * r, Math.cos(b) * r, y, Math.sin(b) * r);
      }
    }

    // Meridians
    for (let m = 0; m < 14; m++) {
      const th = (m / 14) * Math.PI * 2;
      const cx = Math.cos(th);
      const cz = Math.sin(th);

      for (let j = 0; j < seg; j++) {
        const a = (j / seg) * Math.PI;
        const b = ((j + 1) / seg) * Math.PI;
        pts.push(
          Math.sin(a) * cx * GLOBE_R, Math.cos(a) * GLOBE_R, Math.sin(a) * cz * GLOBE_R,
          Math.sin(b) * cx * GLOBE_R, Math.cos(b) * GLOBE_R, Math.sin(b) * cz * GLOBE_R,
        );
      }
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);

  const atmosphere = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: atmosphereVert,
        fragmentShader: atmosphereFrag,
        uniforms: {
          uColor: { value: new THREE.Color("#ffc75a") },
          uPower: { value: 7.0 },
          uIntensity: { value: 0.5 },
        },
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const p = progress.current;
    const io = input.current;
    const step = Math.min(delta, 0.05);

    material.uniforms.uTime.value = t;
    material.uniforms.uDisperse.value = p;
    material.uniforms.uSize.value = 17 * Math.min(state.viewport.dpr, 2);

    // Age the waves and copy them into the uniform
    const slots = material.uniforms.uWaves.value as THREE.Vector4[];
    for (let i = 0; i < WAVE_SLOTS; i++) {
      const age = io.waves[i * 4 + 3];
      if (age >= 0) io.waves[i * 4 + 3] = age > 3 ? -1 : age + step;
      slots[i].set(io.waves[i * 4], io.waves[i * 4 + 1], io.waves[i * 4 + 2], io.waves[i * 4 + 3]);
    }

    // Hold eases in, release eases out
    io.grab += ((io.held ? 1 : 0) - io.grab) * Math.min(step * 7, 1);
    material.uniforms.uGrab.value = io.grab;

    if (group.current) {
      // Inertia: a flick keeps spinning, then settles back to the idle drift
      if (!io.held) {
        io.spin.x += io.vel.x;
        io.spin.y += io.vel.y;
        io.vel.x *= 0.94;
        io.vel.y *= 0.94;
        io.spin.y *= 0.985; // tilt relaxes to level, yaw is free to stay
      }

      baseSpin.current += step * 0.05;

      const tx = TILT + io.pointer.y * 0.14 + io.spin.y;
      const ty = io.pointer.x * 0.22;

      group.current.rotation.x += (tx - group.current.rotation.x) * Math.min(step * 4, 1);
      group.current.rotation.z = -0.1;
      group.current.rotation.y = baseSpin.current + io.spin.x + ty;
      group.current.position.x = offsetX;
      group.current.position.y = p * -1.6;
      group.current.scale.setScalar(baseScale * (1 - io.grab * 0.025));
    }

    if (globe.current) {
      globe.current.rotation.y -= step * 0.08;
      const m = globe.current.material as THREE.MeshBasicMaterial;
      m.opacity = (0.085 + Math.sin(t * 0.8) * 0.012) * (1 - p);
    }

    atmosphere.uniforms.uIntensity.value = (0.5 + io.grab * 0.25) * (1 - p * 0.8);

    if (ringA.current) ringA.current.rotation.z += step * 0.1;
    if (ringB.current) ringB.current.rotation.z -= step * 0.062;
    if (ringC.current) ringC.current.rotation.z += step * 0.037;
  });

  return (
    <group ref={group}>
      <points geometry={geometry} material={material} frustumCulled={false} />

      <lineSegments ref={globe} geometry={globeGeometry}>
        <lineBasicMaterial
          color={WARM}
          transparent
          opacity={0.085}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </lineSegments>

      <mesh material={atmosphere}>
        <sphereGeometry args={[2.22, 48, 32]} />
      </mesh>

      {/* Orbit rings, each with a mote riding it */}
      <group ref={ringA} rotation={[Math.PI / 2.1, 0.3, 0]}>
        <mesh>
          <torusGeometry args={[2.58, 0.005, 3, 160]} />
          <meshBasicMaterial
            color={WARM}
            transparent
            opacity={0.34}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[2.58, 0, 0]}>
          <sphereGeometry args={[0.035, 8, 8]} />
          <meshBasicMaterial color={WARM} blending={THREE.AdditiveBlending} depthWrite={false} transparent />
        </mesh>
      </group>

      <group ref={ringB} rotation={[Math.PI / 1.7, -0.5, 0.6]}>
        <mesh>
          <torusGeometry args={[2.98, 0.004, 3, 160]} />
          <meshBasicMaterial
            color={COOL}
            transparent
            opacity={0.24}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[2.98, 0, 0]}>
          <sphereGeometry args={[0.028, 8, 8]} />
          <meshBasicMaterial color={COOL} blending={THREE.AdditiveBlending} depthWrite={false} transparent />
        </mesh>
      </group>

      <group ref={ringC} rotation={[Math.PI / 2.4, 0.9, -0.4]}>
        <mesh>
          <torusGeometry args={[3.36, 0.0035, 3, 160]} />
          <meshBasicMaterial
            color={COOL}
            transparent
            opacity={0.12}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      </group>
    </group>
  );
}
