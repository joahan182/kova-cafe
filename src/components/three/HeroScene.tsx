"use client";
import { ContactShadows, PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/hooks";
import * as THREE from "three";
import { Beans } from "./Beans";
import { CupModel, type CupLook } from "./CupModel";
import { Steam } from "./Steam";
import { Studio } from "./Studio";

const BISCOFF: CupLook = { coffee: "#93592c", milk: "#e8cfa8", foam: "#f6ead4", topping: "#9b5f2a", toppingShape: "dust" };

function Rig({ still }: { still: boolean }) {
  const cup = useRef<THREE.Group>(null);
  const beans = useRef<THREE.Group>(null);
  const { viewport } = useThree();
  const start = useRef<number | null>(null);
  const mobile = viewport.width < 5;

  useFrame((state, dt) => {
    const g = cup.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    start.current ??= t;
    const intro = still ? 1 : Math.min(1, (t - start.current) / 2.2);
    const ease = 1 - Math.pow(1 - intro, 4);
    const scroll = typeof window === "undefined" ? 0 : Math.min(1.2, window.scrollY / window.innerHeight);
    const px = still ? 0 : state.pointer.x;
    const py = still ? 0 : state.pointer.y;

    const baseX = mobile ? 0.3 : 1.35;
    const baseY = mobile ? 0.9 : -0.32;
    g.position.x = THREE.MathUtils.damp(g.position.x, baseX + px * 0.12, 4, dt);
    g.position.y = THREE.MathUtils.damp(g.position.y, baseY + (1 - ease) * 3 - scroll * 1.6 + (still ? 0 : Math.sin(t * 0.9) * 0.05), 5, dt);
    g.rotation.y = still ? -0.15 : (1 - ease) * -2.4 + Math.sin(t * 0.35) * 0.45 - 0.1 + scroll * 2.6 + px * 0.35;
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, 0.08 - py * 0.12 + scroll * 0.25, 4, dt);
    g.rotation.z = THREE.MathUtils.damp(g.rotation.z, -0.06 - px * 0.06, 4, dt);
    const s = (mobile ? 0.52 : 0.9) * (0.6 + ease * 0.4);
    g.scale.setScalar(s);

    if (beans.current) {
      beans.current.rotation.y = THREE.MathUtils.damp(beans.current.rotation.y, px * 0.25 + scroll * 0.8, 2.5, dt);
      beans.current.rotation.x = THREE.MathUtils.damp(beans.current.rotation.x, -py * 0.12, 2.5, dt);
      beans.current.position.y = scroll * 0.9;
    }
  });

  return (
    <>
      <group ref={cup}>
        <CupModel look={BISCOFF} glass={mobile ? "simple" : "physical"} />
        {!mobile && <Steam count={3} y={0.82} still={still} />}
      </group>
      <group ref={beans} position={[mobile ? 0 : 0.9, 0, 0]}>
        <Beans count={mobile ? 14 : 26} still={still} spread={mobile ? 0.75 : 1} />
      </group>
      {!mobile && <ContactShadows position={[1.35, -1.75, 0]} opacity={0.55} scale={6} blur={2.6} far={3} color="#000000" frames={still ? 1 : Infinity} />}
    </>
  );
}

export default function HeroScene() {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const still = usePrefersReducedMotion();
  const [dpr, setDpr] = useState(1.5);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0 });
    if (wrap.current) io.observe(wrap.current);
    return () => {
      io.disconnect();
    };
  }, []);

  return (
    <div ref={wrap} className="absolute inset-0" aria-hidden>
      <Canvas
        dpr={dpr}
        frameloop={!visible ? "never" : still ? "demand" : "always"}
        camera={{ position: [0, 0.4, 6.2], fov: 34 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping }}
        shadows="percentage"
      >
        <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(Math.min(2, window.devicePixelRatio))} />
        <Suspense fallback={null}>
          <Studio />
          <Rig still={still} />
        </Suspense>
      </Canvas>
    </div>
  );
}
