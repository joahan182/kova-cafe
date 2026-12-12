"use client";
import { useSyncExternalStore } from "react";

const noop = () => () => {};

/** false during SSR and hydration, true afterwards (for persisted client state like the cart). */
export function useHydrated() {
  return useSyncExternalStore(noop, () => true, () => false);
}

function mediaStore(query: string) {
  return {
    subscribe: (cb: () => void) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    get: () => window.matchMedia(query).matches,
  };
}
const reduced = mediaStore("(prefers-reduced-motion: reduce)");

export function usePrefersReducedMotion() {
  return useSyncExternalStore(reduced.subscribe, reduced.get, () => false);
}

const scrollSubscribe = (cb: () => void) => {
  window.addEventListener("scroll", cb, { passive: true });
  return () => window.removeEventListener("scroll", cb);
};
export function useScrolledPast(px: number) {
  return useSyncExternalStore(scrollSubscribe, () => window.scrollY > px, () => false);
}
