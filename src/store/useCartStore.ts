import { create } from 'zustand';
import toast from 'react-hot-toast';

export interface CartItem {
  id: number; // unique cart item id (e.g. database id, or product.id + attributes string hash for guest)
  product: {
    id: number;
    name: string;
    slug: string;
    description: string;
    price: string | number;
    sale_price?: string | number | null;
    stock: number;
    sku: string;
    images?: string[] | null;
    category?: {
      name: string;
    };
    user?: any;
  };
  quantity: number;
  selected_attributes?: Record<string, string> | null;
}

interface CartState {
  items: CartItem[];
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (product: any, quantity?: number, attributes?: Record<string, string>) => Promise<void>;
  removeFromCart: (cartItemId: number) => Promise<void>;
  updateQuantity: (cartItemId: number, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  getTotalItems: () => number;
  getTotalPrice: () => number;
  syncWithBackend: () => Promise<void>;
}

const getInitialItems = (): CartItem[] => {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem('cart_items');
  return stored ? JSON.parse(stored) : [];
};

const saveToLocalStorage = (items: CartItem[]) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('cart_items', JSON.stringify(items));
  }
};

export const useCartStore = create<CartState>((set, get) => ({
  items: getInitialItems(),
  isCartOpen: false,
  setCartOpen: (open) => set({ isCartOpen: open }),

  syncWithBackend: async () => {
    const token = localStorage.getItem('auth_token');
    if (!token) return;

    try {
      const api = (await import('@/lib/axios')).default;
      const currentLocalItems = get().items;
      
      // If there are local items, sync/merge them to backend first
      if (currentLocalItems.length > 0) {
        const payload = currentLocalItems.map(item => ({
          product_id: item.product.id,
          quantity: item.quantity,
          selected_attributes: item.selected_attributes
        }));
        
        const res = await api.post('/cart/sync', { items: payload });
        set({ items: res.data });
        saveToLocalStorage(res.data);
      } else {
        // Fetch current cart from backend
        const res = await api.get('/cart');
        set({ items: res.data });
        saveToLocalStorage(res.data);
      }
    } catch (e) {
      console.error("Failed to sync cart from backend", e);
    }
  },

  addToCart: async (product, quantity = 1, attributes = {}) => {
    const items = get().items;
    
    // Generate a unique ID based on product ID and selected attributes for optimistic guest cart
    const attributeString = Object.entries(attributes || {})
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([k, v]) => `${k}:${v}`)
      .join('|');
      
    const cartItemId = attributeString 
      ? `${product.id}-${attributeString}`
      : `${product.id}`;

    const numericId = typeof cartItemId === 'string' ? parseInt(cartItemId.replace(/[^0-9]/g, '')) || product.id : product.id;

    const existingIndex = items.findIndex(
      (item) => 
        item.product.id === product.id && 
        JSON.stringify(item.selected_attributes || {}) === JSON.stringify(attributes || {})
    );

    let updatedItems = [...items];
    const availableStock = product.stock !== undefined ? product.stock : 99;

    if (existingIndex > -1) {
      const currentQty = updatedItems[existingIndex].quantity;
      if (currentQty + quantity > availableStock) {
        toast.error(`Stock Limit Reached! Only ${availableStock} unit(s) of "${product.name}" are available in our collection.`);
      }
      const newQty = Math.min(currentQty + quantity, availableStock);
      updatedItems[existingIndex] = {
        ...updatedItems[existingIndex],
        quantity: newQty,
      };
    } else {
      if (quantity > availableStock) {
        toast.error(`Stock Limit Reached! Only ${availableStock} unit(s) of "${product.name}" are available in our collection.`);
      }
      updatedItems.push({
        id: numericId,
        product: {
          id: product.id,
          name: product.name,
          slug: product.slug,
          description: product.description,
          price: product.price,
          sale_price: product.sale_price,
          stock: product.stock,
          sku: product.sku,
          images: product.images,
          category: product.category,
          user: product.user,
        },
        quantity: Math.min(quantity, availableStock),
        selected_attributes: attributes,
      });
    }

    // Set client-side cart immediately for responsiveness
    set({ items: updatedItems });
    saveToLocalStorage(updatedItems);

    const token = localStorage.getItem('auth_token');
    if (token) {
      try {
        const api = (await import('@/lib/axios')).default;
        const res = await api.post('/cart', {
          product_id: product.id,
          quantity: quantity,
          selected_attributes: attributes
        });
        // Sync cart with backend database result (which contains correct DB IDs)
        set({ items: res.data });
        saveToLocalStorage(res.data);
      } catch (error) {
        console.error("Failed to sync cart add with backend", error);
      }
    }
  },

  removeFromCart: async (cartItemId) => {
    const updatedItems = get().items.filter((item) => item.id !== cartItemId);
    set({ items: updatedItems });
    saveToLocalStorage(updatedItems);

    const token = localStorage.getItem('auth_token');
    if (token) {
      try {
        const api = (await import('@/lib/axios')).default;
        const res = await api.delete(`/cart/${cartItemId}`);
        set({ items: res.data });
        saveToLocalStorage(res.data);
      } catch (error) {
        console.error("Failed to sync cart remove with backend", error);
      }
    }
  },

  updateQuantity: async (cartItemId, quantity) => {
    const updatedItems = get().items.map((item) => {
      if (item.id === cartItemId) {
        const stockLimit = item.product.stock || 99;
        return { ...item, quantity: Math.max(1, Math.min(quantity, stockLimit)) };
      }
      return item;
    });
    set({ items: updatedItems });
    saveToLocalStorage(updatedItems);

    const token = localStorage.getItem('auth_token');
    if (token) {
      try {
        const api = (await import('@/lib/axios')).default;
        const res = await api.put(`/cart/${cartItemId}`, { quantity });
        set({ items: res.data });
        saveToLocalStorage(res.data);
      } catch (error) {
        console.error("Failed to sync cart update with backend", error);
      }
    }
  },

  clearCart: async () => {
    set({ items: [] });
    saveToLocalStorage([]);

    const token = localStorage.getItem('auth_token');
    if (token) {
      try {
        const api = (await import('@/lib/axios')).default;
        await api.delete('/cart/clear');
      } catch (error) {
        console.error("Failed to sync cart clear with backend", error);
      }
    }
  },

  getTotalItems: () => {
    return get().items.reduce((total, item) => total + item.quantity, 0);
  },

  getTotalPrice: () => {
    return get().items.reduce((total, item) => {
      const price = parseFloat(String(item.product.sale_price || item.product.price));
      return total + price * item.quantity;
    }, 0);
  },
}));
