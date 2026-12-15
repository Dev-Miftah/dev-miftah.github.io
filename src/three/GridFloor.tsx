import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

import { gridFrag, gridVert } from "./shaders";

type Props = { progress: React.RefObject<number> };

/** Perspective grid under the core. Desktop tier only — it is pure fill rate. */
export function GridFloor({ progress }: Props) {
  const mesh = useRef<THREE.Mesh>(null);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: gridVert,
        fragmentShader: gridFrag,
        uniforms: {
          uTime: { value: 0 },
          uColor: { value: new THREE.Color("#ffc24a") },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    [],
  );

  useFrame((state) => {
    material.uniforms.uTime.value = state.clock.elapsedTime;
    if (mesh.current) mesh.current.position.y = -4.6 - progress.current * 2.5;
  });

  return (
    <mesh ref={mesh} rotation={[-Math.PI / 2, 0, 0]} position={[0, -4.6, -9]} material={material}>
      <planeGeometry args={[60, 44]} />
    </mesh>
  );
}
