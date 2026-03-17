import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type PriceSource = 'dexscreener' | 'defillama';

const STORAGE_KEY = 'wallet-price-source';

export const usePriceSourceStore = create<{
  priceSource: PriceSource;
  setPriceSource: (source: PriceSource) => void;
}>()(
  persist(
    (set) => ({
      priceSource: 'dexscreener',
      setPriceSource: (priceSource) => set({ priceSource }),
    }),
    { name: STORAGE_KEY },
  ),
);
