"use client";
import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { createBeanGeometry } from "./geometry";

function rand(n: number) {
  const x = Math.sin(n * 91.345 + 12.17) * 43758.5453;
  return x - Math.floor(x);
}

export function Beans({ count = 26, still = false, spread = 1 }: { count?: number; still?: boolean; spread?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => createBeanGeometry(), []);
  const beans = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        // ring around the cup, leaving its silhouette clear
        const side = i % 2 === 0 ? 1 : -1;
        const x = side * (1.25 + rand(i) * 2.6) * spread;
        const y = -1.7 + rand(i + 20) * 3.8;
        const z = -2.2 + rand(i + 40) * 3.1;
        return {
          base: new THREE.Vector3(x, y, z),
          rot: new THREE.Euler(rand(i + 1) * 6, rand(i + 2) * 6, rand(i + 3) * 6),
          spin: new THREE.Vector3((rand(i + 4) - 0.5) * 0.6, (rand(i + 5) - 0.5) * 0.8, (rand(i + 6) - 0.5) * 0.5),
          bob: 0.08 + rand(i + 7) * 0.16,
          phase: rand(i + 8) * Math.PI * 2,
          scale: 0.07 + rand(i + 9) * 0.07,
        };
      }),
    [count, spread],
  );
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const write = (t: number) => {
    const mesh = ref.current;
    if (!mesh) return;
    beans.forEach((b, i) => {
      dummy.position.set(b.base.x, b.base.y + Math.sin(t * 0.6 + b.phase) * b.bob, b.base.z);
      dummy.rotation.set(b.rot.x + t * b.spin.x, b.rot.y + t * b.spin.y, b.rot.z + t * b.spin.z);
      dummy.scale.setScalar(b.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  };

  useLayoutEffect(() => write(0));
  useFrame((state) => {
    if (!still) write(state.clock.elapsedTime);
  });

  return (
    <instancedMesh ref={ref} args={[geo, undefined, count]} castShadow>
      <meshPhysicalMaterial color="#3a2114" roughness={0.42} clearcoat={0.6} clearcoatRoughness={0.35} sheen={0.4} sheenColor="#8a5a34" />
    </instancedMesh>
  );
}
