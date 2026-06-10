import { create } from 'zustand';

interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  sale_price?: number;
  stock: number;
  images: string[];
  category?: {
    name: string;
  };
}

interface WishlistState {
  items: Product[];
  addToWishlist: (product: any) => Promise<void>;
  removeFromWishlist: (productId: number) => Promise<void>;
  isInWishlist: (productId: number) => boolean;
  clearWishlist: () => Promise<void>;
  setWishlistItems: (items: Product[]) => void;
  syncWithBackend: () => Promise<void>;
}

export const useWishlistStore = create<WishlistState>((set, get) => ({
  items: typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('wishlist_items') || '[]') : [],

  syncWithBackend: async () => {
    const token = localStorage.getItem('auth_token');
    if (!token) return;
    try {
      const api = (await import('@/lib/axios')).default;
      const res = await api.get('/wishlist');
      // Guard: only update if the API returned a valid array
      const data = Array.isArray(res.data) ? res.data : [];
      set({ items: data });
      localStorage.setItem('wishlist_items', JSON.stringify(data));
    } catch (e: any) {
      // Keep existing localStorage items on failure; do not wipe state
      const status = e?.response?.status;
      if (status === 401 || status === 403) {
        // Token expired – clean up silently
        localStorage.removeItem('auth_token');
      } else {
        console.warn("Wishlist backend sync skipped:", e?.message ?? e);
      }
    }
  },

  setWishlistItems: (items) => {
    localStorage.setItem('wishlist_items', JSON.stringify(items));
    set({ items });
  },

  addToWishlist: async (product) => {
    const currentItems = get().items;
    const exists = currentItems.some((item) => item.id === product.id);
    if (!exists) {
      const updated = [...currentItems, product];
      localStorage.setItem('wishlist_items', JSON.stringify(updated));
      set({ items: updated });
      
      const token = localStorage.getItem('auth_token');
      if (token) {
        try {
          const api = (await import('@/lib/axios')).default;
          await api.post('/wishlist', { product_id: product.id });
        } catch (error) {
          console.error("Failed to sync wishlist add", error);
        }
      }
    }
  },

  removeFromWishlist: async (productId) => {
    const currentItems = get().items;
    const updated = currentItems.filter((item) => item.id !== productId);
    localStorage.setItem('wishlist_items', JSON.stringify(updated));
    set({ items: updated });
    
    const token = localStorage.getItem('auth_token');
    if (token) {
      try {
        const api = (await import('@/lib/axios')).default;
        await api.delete(`/wishlist/${productId}`);
      } catch (error) {
        console.error("Failed to sync wishlist remove", error);
      }
    }
  },

  isInWishlist: (productId) => {
    return get().items.some((item) => item.id === productId);
  },

  clearWishlist: async () => {
    localStorage.removeItem('wishlist_items');
    set({ items: [] });
    
    const token = localStorage.getItem('auth_token');
    if (token) {
      try {
        const api = (await import('@/lib/axios')).default;
        await api.delete('/wishlist/clear');
      } catch (error) {
        console.error("Failed to sync wishlist clear", error);
      }
    }
  },
}));
