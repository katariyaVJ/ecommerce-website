import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '@/lib/axios';

export interface Currency {
  code: string;
  symbol: string;
  exchange_rate: number | string;
  is_default: boolean;
}

interface CurrencyState {
  currencies: Currency[];
  activeCurrency: Currency | null;
  fetchCurrencies: () => Promise<void>;
  setCurrency: (code: string) => void;
  formatPrice: (priceInUSD: number | string) => string;
}

export const useCurrencyStore = create<CurrencyState>()(
  persist(
    (set, get) => ({
      currencies: [],
      activeCurrency: null,
      
      fetchCurrencies: async () => {
        try {
          const response = await api.get('/currencies');
          const currencies = response.data;
          set({ currencies });
          
          const currentActive = get().activeCurrency;
          if (!currentActive || !currencies.find((c: Currency) => c.code === currentActive.code)) {
            const defaultCurrency = currencies.find((c: Currency) => c.is_default) || currencies[0];
            set({ activeCurrency: defaultCurrency });
          }
        } catch (error) {
          console.error("Failed to fetch currencies", error);
        }
      },
      
      setCurrency: (code: string) => {
        const { currencies } = get();
        const selected = currencies.find(c => c.code === code);
        if (selected) {
          set({ activeCurrency: selected });
        }
      },
      
      formatPrice: (priceInUSD: number | string) => {
        const { activeCurrency } = get();
        const numPrice = typeof priceInUSD === 'string' ? parseFloat(priceInUSD) : priceInUSD;
        
        if (!activeCurrency) {
          return `$${numPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}`;
        }
        
        const converted = numPrice * parseFloat(String(activeCurrency.exchange_rate));
        return `${activeCurrency.symbol}${converted.toLocaleString(undefined, { minimumFractionDigits: 2 })}`;
      }
    }),
    {
      name: 'currency-storage',
    }
  )
);
