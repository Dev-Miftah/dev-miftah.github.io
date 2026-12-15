import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

import { particleFrag, particleVert } from "./shaders";

const WARM = new THREE.Color("#ffc72c");
const COOL = new THREE.Color("#3ddcff");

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
  pointer: React.RefObject<{ x: number; y: number }>;
};

/**
 * A shell of points around a wireframe core. Most of the motion lives in the
 * vertex shader, so the CPU only ever touches three uniforms per frame.
 */
export function ParticleCore({ count, progress, pointer }: Props) {
  const group = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const ringA = useRef<THREE.Mesh>(null);
  const ringB = useRef<THREE.Mesh>(null);
  const width = useThree((s) => s.size.width);

  // On wide screens the whole system slides right, leaving the headline clean space
  const offsetX = width >= 1280 ? 2.9 : width >= 1024 ? 2.1 : 0;

  const geometry = useMemo(() => {
    const random = rng(0x5eed);
    const pos = new Float32Array(count * 3);
    const scale = new Float32Array(count);
    const seed = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // A third of the points sit in a flat band, the rest on the shell —
      // the band is what reads as an orbit rather than a fog of dots.
      const inBand = i % 3 === 0;

      const u = random();
      const v = random();
      const theta = u * Math.PI * 2;
      const phi = inBand
        ? Math.PI / 2 + (random() - 0.5) * 0.34
        : Math.acos(2 * v - 1);

      const radius = inBand
        ? 2.5 + random() * 1.25
        : 1.55 + Math.pow(random(), 0.65) * 1.75;

      pos[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = radius * Math.cos(phi) * (inBand ? 0.35 : 0.78);
      pos[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);

      scale[i] = 0.3 + Math.pow(random(), 2.4) * 0.7;
      seed[i] = random();
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aScale", new THREE.BufferAttribute(scale, 1));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    return g;
  }, [count]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: particleVert,
        fragmentShader: particleFrag,
        uniforms: {
          uTime: { value: 0 },
          uSize: { value: 17 },
          uDisperse: { value: 0 },
          uWarm: { value: WARM },
          uCool: { value: COOL },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const p = progress.current;

    material.uniforms.uTime.value = t;
    material.uniforms.uDisperse.value = p;
    material.uniforms.uSize.value = 17 * Math.min(state.viewport.dpr, 2);

    if (group.current) {
      // Parallax: ease toward the pointer rather than snapping to it
      const tx = pointer.current.y * 0.18;
      const ty = pointer.current.x * 0.3;
      group.current.rotation.x += (tx - group.current.rotation.x) * Math.min(delta * 3, 1);
      group.current.rotation.y += (ty - group.current.rotation.y) * Math.min(delta * 3, 1);
      group.current.position.x = offsetX;
      group.current.position.y = p * -1.6;
    }

    if (coreRef.current) {
      coreRef.current.rotation.y -= delta * 0.14;
      coreRef.current.rotation.x += delta * 0.05;
      const s = 1 + Math.sin(t * 0.9) * 0.035;
      coreRef.current.scale.setScalar(s * (1 - p * 0.5));
    }

    if (ringA.current) ringA.current.rotation.z += delta * 0.09;
    if (ringB.current) ringB.current.rotation.z -= delta * 0.055;
  });

  return (
    <group ref={group}>
      <points geometry={geometry} material={material} frustumCulled={false} />

      <mesh ref={coreRef}>
        <icosahedronGeometry args={[1.18, 1]} />
        <meshBasicMaterial
          color={WARM}
          wireframe
          transparent
          opacity={0.16}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      <mesh ref={ringA} rotation={[Math.PI / 2.1, 0.3, 0]}>
        <torusGeometry args={[2.62, 0.007, 3, 128]} />
        <meshBasicMaterial
          color={WARM}
          transparent
          opacity={0.5}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      <mesh ref={ringB} rotation={[Math.PI / 1.7, -0.5, 0.6]}>
        <torusGeometry args={[3.15, 0.005, 3, 128]} />
        <meshBasicMaterial
          color={COOL}
          transparent
          opacity={0.35}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
