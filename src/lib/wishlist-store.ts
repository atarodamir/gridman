"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface WishlistItem {
  id: string;
  slug: string;
  name: string;
  price: number;
  image?: string;
}

interface WishlistState {
  items: WishlistItem[];
  toggle: (item: WishlistItem & { price?: number | bigint }) => boolean;
  has: (id: string) => boolean;
  remove: (id: string) => void;
  clear: () => void;
  count: () => number;
}

export const useWishlist = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      toggle: (item) => {
        // Convert BigInt price → number (Prisma BigInt columns return bigint)
        const safeItem = { ...item, price: Number(item.price ?? 0) };
        const exists = get().items.some((i) => i.id === safeItem.id);
        if (exists) {
          set({ items: get().items.filter((i) => i.id !== safeItem.id) });
          return false;
        }
        set({ items: [...get().items, safeItem] });
        return true;
      },
      has: (id) => get().items.some((i) => i.id === id),
      remove: (id) => set({ items: get().items.filter((i) => i.id !== id) }),
      clear: () => set({ items: [] }),
      count: () => get().items.length,
    }),
    { name: "appleplus-wishlist" }
  )
);
