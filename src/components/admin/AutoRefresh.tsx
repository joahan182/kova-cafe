"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

/** Refreshes the orders board and plays a chime when a new paid order arrives. */
export function AutoRefresh({ newCount, every = 15000 }: { newCount: number; every?: number }) {
  const router = useRouter();
  const prev = useRef(newCount);
  useEffect(() => {
    const id = setInterval(() => router.refresh(), every);
    return () => clearInterval(id);
  }, [router, every]);
  useEffect(() => {
    if (newCount > prev.current) {
      try {
        const ctx = new AudioContext();
        [880, 1320].forEach((f, i) => {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.frequency.value = f;
          g.gain.setValueAtTime(0.2, ctx.currentTime + i * 0.18);
          g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.18 + 0.5);
          o.connect(g).connect(ctx.destination);
          o.start(ctx.currentTime + i * 0.18);
          o.stop(ctx.currentTime + i * 0.18 + 0.5);
        });
      } catch {}
      document.title = `(${newCount}) Pedidos · Panel KOVA`;
    }
    prev.current = newCount;
  }, [newCount]);
  return null;
}
