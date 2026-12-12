"use client";
import { useTexture } from "@react-three/drei";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { CUP, createCupGeometry, createFoamGeometry, createLiquidGeometry, radiusAt } from "./geometry";

export interface CupLook {
  coffee: string;
  milk: string;
  foam: string;
  topping?: string;
  toppingShape?: "dot" | "square" | "dust";
}

const FILL_TOP = CUP.height / 2 - 0.2;

function rand(n: number) {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function CupModel({ look, glass = "physical" }: { look: CupLook; glass?: "physical" | "simple" }) {
  const logo = useTexture("/brand/kova-logo.png", (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
  });

  const cupGeo = useMemo(() => createCupGeometry(), []);
  const liquidGeo = useMemo(() => createLiquidGeometry(look, FILL_TOP), [look]);
  const foamGeo = useMemo(() => createFoamGeometry(FILL_TOP), []);

  // Curved label that hugs the tapered cup wall.
  const labelGeo = useMemo(() => {
    const y0 = -0.38, y1 = 0.12;
    const theta = 0.95;
    const g = new THREE.CylinderGeometry(radiusAt(y1) + 0.004, radiusAt(y0) + 0.004, y1 - y0, 48, 1, true, -theta / 2, theta);
    g.translate(0, (y0 + y1) / 2, 0);
    return g;
  }, []);

  // Toppings scattered on the foam dome.
  const toppingRef = useRef<THREE.InstancedMesh>(null);
  const toppingCount = look.topping ? (look.toppingShape === "dust" ? 260 : 34) : 0;
  useLayoutEffect(() => {
    const mesh = toppingRef.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const r = radiusAt(FILL_TOP) - 0.06;
    for (let i = 0; i < toppingCount; i++) {
      const a = rand(i) * Math.PI * 2;
      const d = Math.sqrt(rand(i + 300)) * r * (look.toppingShape === "dust" ? 1 : 0.8);
      const dome = Math.sqrt(Math.max(0, 1 - (d / (r + 0.06)) ** 2)) * 0.32;
      const s = look.toppingShape === "dust" ? 0.012 + rand(i + 9) * 0.014 : 0.055 + rand(i + 9) * 0.02;
      q.setFromEuler(new THREE.Euler(rand(i + 1) * 3, rand(i + 2) * 3, rand(i + 3) * 3));
      m.compose(new THREE.Vector3(Math.cos(a) * d, FILL_TOP + 0.02 + dome + s * 0.5, Math.sin(a) * d), q, new THREE.Vector3(s, s, s));
      mesh.setMatrixAt(i, m);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [toppingCount, look.toppingShape]);

  // Condensation droplets on the outside of the cup.
  const dropsRef = useRef<THREE.InstancedMesh>(null);
  const DROPS = 140;
  useLayoutEffect(() => {
    const mesh = dropsRef.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    for (let i = 0; i < DROPS; i++) {
      const y = -0.9 + rand(i + 40) * 1.6;
      const a = rand(i + 70) * Math.PI * 2;
      const r = radiusAt(y) + 0.006;
      const s = 0.008 + rand(i + 90) * 0.016;
      m.compose(
        new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r),
        new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -a),
        new THREE.Vector3(s * 0.6, s, s * 0.6),
      );
      mesh.setMatrixAt(i, m);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group>
      {/* liquid */}
      <mesh geometry={liquidGeo} castShadow>
        <meshStandardMaterial vertexColors roughness={0.32} metalness={0} />
      </mesh>
      {/* foam band + dome */}
      <mesh position={[0, FILL_TOP - 0.13, 0]}>
        <cylinderGeometry args={[radiusAt(FILL_TOP) - 0.016, radiusAt(FILL_TOP - 0.26) - 0.016, 0.26, 96, 1, true]} />
        <meshStandardMaterial color={look.foam} roughness={0.85} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={foamGeo} position={[0, FILL_TOP, 0]}>
        <meshStandardMaterial color={look.foam} roughness={0.9} />
      </mesh>
      {toppingCount > 0 && (
        <instancedMesh ref={toppingRef} args={[undefined, undefined, toppingCount]} castShadow>
          {look.toppingShape === "square" ? <boxGeometry args={[1, 0.4, 1]} /> : <icosahedronGeometry args={[0.5, 1]} />}
          <meshStandardMaterial color={look.topping} roughness={0.75} />
        </instancedMesh>
      )}

      {/* glass */}
      <mesh geometry={cupGeo} renderOrder={2}>
        {glass === "physical" ? (
          <meshPhysicalMaterial
            transmission={1}
            thickness={0.04}
            roughness={0.06}
            ior={1.46}
            clearcoat={1}
            clearcoatRoughness={0.05}
            attenuationColor="#fff7ea"
            color="#ffffff"
            envMapIntensity={1.4}
            side={THREE.DoubleSide}
          />
        ) : (
          <meshPhysicalMaterial
            transparent
            opacity={0.22}
            roughness={0.05}
            clearcoat={1}
            color="#ffffff"
            envMapIntensity={1.6}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        )}
      </mesh>
      <instancedMesh ref={dropsRef} args={[undefined, undefined, DROPS]} renderOrder={3}>
        <sphereGeometry args={[1, 10, 8]} />
        <meshPhysicalMaterial color="#ffffff" transparent opacity={0.55} roughness={0} clearcoat={1} envMapIntensity={2} />
      </instancedMesh>

      {/* KOVA seal label */}
      <mesh geometry={labelGeo} renderOrder={4}>
        <meshStandardMaterial map={logo} transparent alphaTest={0.05} roughness={0.35} metalness={0.15} side={THREE.FrontSide} />
      </mesh>
    </group>
  );
}
