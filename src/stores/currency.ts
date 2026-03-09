import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const CURRENCY_STORAGE_KEY = 'wallet-currency';

export const useCurrencyStore = create<{
  currency: string;
  setCurrency: (c: string) => void;
}>()(
  persist(
    (set) => ({
      currency: 'USD',
      setCurrency: (currency) => set({ currency }),
    }),
    { name: CURRENCY_STORAGE_KEY },
  ),
);
