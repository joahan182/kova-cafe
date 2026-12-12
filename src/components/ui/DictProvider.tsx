"use client";
import { createContext, useContext } from "react";
import type { Dict } from "@/lib/i18n";

const Ctx = createContext<Dict | null>(null);

export function DictProvider({ dict, children }: { dict: Dict; children: React.ReactNode }) {
  return <Ctx.Provider value={dict}>{children}</Ctx.Provider>;
}

export function useDict(): Dict {
  const d = useContext(Ctx);
  if (!d) throw new Error("useDict outside DictProvider");
  return d;
}
