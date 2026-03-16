import { create } from 'zustand';
import { fetchAllTokenPrices } from '@/core/api/dexscreener';

const FETCH_INTERVAL = 60_000;

interface PriceState {
  /** symbol -> price in USD (USDT) */
  prices: Record<string, number>;
  /** Aggregate portfolio value set by TokenList */
  totalBalance: number;
  loading: boolean;
  lastFetch: number;

  fetchPrices: () => Promise<void>;
  setTotalBalance: (total: number) => void;
}

export const usePriceStore = create<PriceState>((set, get) => ({
  prices: {},
  totalBalance: 0,
  loading: false,
  lastFetch: 0,

  fetchPrices: async () => {
    const now = Date.now();
    const state = get();
    if (state.loading) return;
    if (now - state.lastFetch < FETCH_INTERVAL && Object.keys(state.prices).length > 0) return;

    set({ loading: true, lastFetch: now });
    try {
      const prices = await fetchAllTokenPrices();
      set({ prices, loading: false });
    } catch {
      set({ loading: false });
    }
  },

  setTotalBalance: (totalBalance) => set({ totalBalance }),
}));
