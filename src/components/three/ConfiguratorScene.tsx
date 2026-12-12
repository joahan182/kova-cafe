"use client";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useMemo, useRef } from "react";
import { usePrefersReducedMotion } from "@/lib/hooks";
import * as THREE from "three";
import { FLAVOR_PALETTES } from "@/components/menu/CupArt";
import { CupModel } from "./CupModel";
import { Studio } from "./Studio";

const FOAM_COLORS: Record<string, string> = {
  vanilla: "#f8f0de",
  caramelo: "#ecd09c",
  caramel: "#ecd09c",
  biscoff: "#e4c391",
  banana: "#f5e6a4",
};

function Cup({ slug, foam, large, still }: { slug: string; foam?: string; large: boolean; still: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const p = FLAVOR_PALETTES[slug] ?? FLAVOR_PALETTES.vainilla;
  const look = useMemo(
    () => ({
      coffee: p.coffee,
      milk: p.milk,
      foam: (foam && FOAM_COLORS[foam.toLowerCase()]) || p.foam,
      topping: p.topping,
      toppingShape: p.shape,
    }),
    [p, foam],
  );
  useFrame((_, dt) => {
    if (!ref.current) return;
    const target = large ? 1 : 0.86;
    const s = THREE.MathUtils.damp(ref.current.scale.x, target, 6, dt);
    ref.current.scale.set(s, s, s);
    ref.current.position.y = -0.15 - (1 - s) * 1.1;
    if (!still) ref.current.rotation.y += dt * 0.25;
  });
  return (
    <group ref={ref}>
      <CupModel look={look} glass="simple" />
    </group>
  );
}

export default function ConfiguratorScene({ slug, foam, large }: { slug: string; foam?: string; large: boolean }) {
  const still = usePrefersReducedMotion();
  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0.6, 5.2], fov: 32 }} gl={{ alpha: true, antialias: true }} frameloop={still ? "demand" : "always"}>
      <Suspense fallback={null}>
        <Studio intensity={1.1} />
        <Cup slug={slug} foam={foam} large={large} still={still} />
        <ContactShadows position={[0, -1.3, 0]} opacity={0.45} scale={4} blur={2.4} far={2} />
      </Suspense>
      <OrbitControls enableZoom={false} enablePan={false} minPolarAngle={Math.PI / 3} maxPolarAngle={Math.PI / 1.9} />
    </Canvas>
  );
}
