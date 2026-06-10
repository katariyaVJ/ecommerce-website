import { create } from "zustand";

interface CompareState {
  items: any[];
  addToCompare: (product: any) => void;
  removeFromCompare: (productId: number) => void;
  clearCompare: () => void;
  isInCompare: (productId: number) => boolean;
}

export const useCompareStore = create<CompareState>((set, get) => ({
  items: [],
  addToCompare: (product) => {
    const current = get().items;
    if (current.some((p) => p.id === product.id)) return;
    if (current.length >= 3) {
      // Limit to 3 items side-by-side maximum
      alert("You can compare up to 3 products at the same time.");
      return;
    }
    set({ items: [...current, product] });
  },
  removeFromCompare: (productId) => {
    set({ items: get().items.filter((p) => p.id !== productId) });
  },
  clearCompare: () => set({ items: [] }),
  isInCompare: (productId) => get().items.some((p) => p.id === productId),
}));
