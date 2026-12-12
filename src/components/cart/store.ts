"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartLine {
  key: string;
  productId: string;
  sizeId: string;
  optionIds: string[];
  quantity: number;
  instructions: string;
  // Display-only copies. The server reprices everything at checkout.
  name: string;
  sizeLabel: string;
  optionLabels: string[];
  unitPriceCents: number;
  image: string | null;
}

interface CartState {
  lines: CartLine[];
  open: boolean;
  add: (line: Omit<CartLine, "key">) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  setOpen: (open: boolean) => void;
}

const keyOf = (l: Omit<CartLine, "key">) =>
  [l.productId, l.sizeId, [...l.optionIds].sort().join("+"), l.instructions.trim()].join("|");

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      open: false,
      add: (line) =>
        set((s) => {
          const key = keyOf(line);
          const existing = s.lines.find((l) => l.key === key);
          const lines = existing
            ? s.lines.map((l) => (l.key === key ? { ...l, quantity: Math.min(50, l.quantity + line.quantity) } : l))
            : [...s.lines, { ...line, key }];
          return { lines, open: true };
        }),
      setQty: (key, qty) =>
        set((s) => ({
          lines: qty <= 0 ? s.lines.filter((l) => l.key !== key) : s.lines.map((l) => (l.key === key ? { ...l, quantity: Math.min(50, qty) } : l)),
        })),
      remove: (key) => set((s) => ({ lines: s.lines.filter((l) => l.key !== key) })),
      clear: () => set({ lines: [] }),
      setOpen: (open) => set({ open }),
    }),
    { name: "kova-cart-v1", partialize: (s) => ({ lines: s.lines }) },
  ),
);

export const cartCount = (lines: CartLine[]) => lines.reduce((n, l) => n + l.quantity, 0);
export const cartSubtotal = (lines: CartLine[]) => lines.reduce((n, l) => n + l.unitPriceCents * l.quantity, 0);
