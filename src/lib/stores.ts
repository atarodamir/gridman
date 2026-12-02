export type CartItem =
  | {
      kind: "product";
      id: string;
      slug: string;
      title: string;
      price: number;
      image?: string | null;
      qty: number;
      size?: number | null;
    }
  | {
      kind: "custom";
      id: string;
      title: string;
      price: number;
      qty: number;
      config: string; // JSON design config
      image?: string | null;
    };

export interface CartState {
  items: CartItem[];
  add: (item: Omit<Extract<CartItem, { kind: "product" }>, "qty"> & { qty?: number }) => void;
  addCustom: (item: { title: string; price: number; config: string; image?: string | null }) => void;
  remove: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
  total: () => number;
  count: () => number;
}

import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      add: (item) => {
        const items = [...get().items];
        const idx = items.findIndex((i) => i.id === item.id && i.kind === "product");
        if (idx >= 0) {
          items[idx] = { ...items[idx], qty: (items[idx].qty + (item.qty ?? 1)) } as CartItem;
        } else {
          items.push({ ...item, qty: item.qty ?? 1 } as CartItem);
        }
        set({ items });
      },
      addCustom: (item) => {
        const id = `custom-${Date.now()}`;
        set({ items: [...get().items, { kind: "custom", id, qty: 1, ...item }] });
      },
      remove: (id) => set({ items: get().items.filter((i) => i.id !== id) }),
      setQty: (id, qty) =>
        set({
          items: get().items.map((i) => (i.id === id ? { ...i, qty: Math.max(1, qty) } : i)),
        }),
      clear: () => set({ items: [] }),
      total: () => get().items.reduce((s, i) => s + i.price * i.qty, 0),
      count: () => get().items.reduce((s, i) => s + i.qty, 0),
    }),
    { name: "sangara-cart" }
  )
);

export interface WishlistState {
  ids: string[];
  toggle: (id: string) => void;
  has: (id: string) => boolean;
}

export const useWishlist = create<WishlistState>()(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (id) => {
        const ids = get().ids.includes(id) ? get().ids.filter((x) => x !== id) : [...get().ids, id];
        set({ ids });
      },
      has: (id) => get().ids.includes(id),
    }),
    { name: "sangara-wishlist" }
  )
);

export interface CompareState {
  ids: string[];
  toggle: (id: string) => void;
  has: (id: string) => boolean;
  clear: () => void;
}

export const useCompare = create<CompareState>()(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (id) => {
        const has = get().ids.includes(id);
        let ids = has ? get().ids.filter((x) => x !== id) : [...get().ids, id];
        if (ids.length > 4) ids = ids.slice(-4);
        set({ ids });
      },
      has: (id) => get().ids.includes(id),
      clear: () => set({ ids: [] }),
    }),
    { name: "sangara-compare" }
  )
);
