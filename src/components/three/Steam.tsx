"use client";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const fragment = /* glsl */ `
  uniform float uTime; uniform float uSeed; uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    float y = vUv.y;
    float t = uTime * 0.35 + uSeed;
    float x = vUv.x - 0.5;
    x += sin(y * 5.0 - t * 2.2) * 0.16 * y + sin(y * 11.0 + t * 1.3) * 0.05 * y;
    float width = mix(0.05, 0.2, y);
    float core = smoothstep(width, 0.0, abs(x));
    float fade = smoothstep(0.0, 0.18, y) * smoothstep(1.0, 0.45, y);
    float flicker = 0.65 + 0.35 * sin(y * 8.0 - t * 3.0 + uSeed * 4.0);
    gl_FragColor = vec4(vec3(1.0, 0.97, 0.92), core * fade * flicker * uOpacity);
  }
`;

export function Steam({ count = 3, y = 1.2, still = false }: { count?: number; y?: number; still?: boolean }) {
  const mats = useRef<THREE.ShaderMaterial[]>([]);
  const wisps = useMemo(
    () => Array.from({ length: count }, (_, i) => ({ x: (i - (count - 1) / 2) * 0.22, seed: i * 1.7, rot: (i - 1) * 0.5 })),
    [count],
  );
  useFrame((_, dt) => {
    if (still) return;
    mats.current.forEach((m) => m && (m.uniforms.uTime.value += dt));
  });
  return (
    <group position={[0, y, 0]}>
      {wisps.map((w, i) => (
        <mesh key={i} position={[w.x, 0.75, 0.05 * i]} rotation={[0, w.rot, 0]}>
          <planeGeometry args={[0.7, 1.6, 1, 1]} />
          <shaderMaterial
            ref={(m) => {
              if (m) mats.current[i] = m;
            }}
            vertexShader={vertex}
            fragmentShader={fragment}
            uniforms={{ uTime: { value: 0 }, uSeed: { value: w.seed }, uOpacity: { value: 0.22 } }}
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}
    </group>
  );
}
