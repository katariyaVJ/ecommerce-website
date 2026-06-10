import { create } from 'zustand';
import api from '@/lib/axios';
import { useCartStore } from './useCartStore';

interface User {
    id: number;
    name: string;
    email: string;
    total_points?: number;
}

interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    login: (credentials: any) => Promise<void>;
    socialLogin: (provider: string, email: string, name: string) => Promise<void>;
    register: (userData: any) => Promise<void>;
    logout: () => void;
    fetchUser: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    token: typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null,
    isAuthenticated: false,

    login: async (credentials) => {
        const response = await api.post('/login', credentials);
        const { user, access_token } = response.data;
        localStorage.setItem('auth_token', access_token);
        set({ user, token: access_token, isAuthenticated: true });
        // Sync cart to database
        useCartStore.getState().syncWithBackend();
    },

    socialLogin: async (provider, email, name) => {
        const response = await api.post('/auth/social', {
            provider,
            email,
            name,
            provider_id: provider + '_' + email,
        });
        const { user, access_token } = response.data;
        localStorage.setItem('auth_token', access_token);
        set({ user, token: access_token, isAuthenticated: true });
        useCartStore.getState().syncWithBackend();
    },

    register: async (userData) => {
        const response = await api.post('/register', userData);
        const { user, access_token } = response.data;
        localStorage.setItem('auth_token', access_token);
        set({ user, token: access_token, isAuthenticated: true });
        // Sync cart to database
        useCartStore.getState().syncWithBackend();
    },

    logout: async () => {
        try {
            await api.post('/logout');
        } finally {
            localStorage.removeItem('auth_token');
            set({ user: null, token: null, isAuthenticated: false });
        }
    },

    fetchUser: async () => {
        try {
            const response = await api.get('/user');
            set({ user: response.data, isAuthenticated: true });
        } catch (error) {
            localStorage.removeItem('auth_token');
            set({ user: null, token: null, isAuthenticated: false });
        }
    }
}));
