"use client";
import { Environment, Lightformer } from "@react-three/drei";

/** Warm studio lighting built from light-formers (no HDR download needed). */
export function Studio({ intensity = 1 }: { intensity?: number }) {
  return (
    <>
      <ambientLight intensity={0.25 * intensity} color="#ffe9c9" />
      <spotLight position={[4, 6, 5]} angle={0.35} penumbra={1} intensity={60 * intensity} color="#ffd9a0" castShadow />
      <pointLight position={[-4, 1, -3]} intensity={12 * intensity} color="#b98b3e" />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} color="#fff1d6" position={[0, 4, 4]} scale={[8, 2, 1]} />
        <Lightformer form="rect" intensity={2.2} color="#dcb873" position={[-5, 1, 0]} rotation-y={Math.PI / 2} scale={[6, 4, 1]} />
        <Lightformer form="rect" intensity={1.6} color="#ffffff" position={[5, 1, -1]} rotation-y={-Math.PI / 2} scale={[4, 6, 1]} />
        <Lightformer form="ring" intensity={1.2} color="#b98b3e" position={[0, 0, -6]} scale={4} />
      </Environment>
    </>
  );
}
