import { create } from 'zustand';
import { fetchAllTokenPrices as fetchDexScreenerPrices } from '@/core/api/dexscreener';
import { fetchAllTokenPrices as fetchDefiLlamaPrices } from '@/core/api/defillama';
import { usePriceSourceStore } from '@/stores/price-source';

const FETCH_INTERVAL = 60_000;

interface PriceState {
  /** symbol -> price in USD (USDT) */
  prices: Record<string, number>;
  /** Aggregate portfolio value set by TokenList */
  totalBalance: number;
  loading: boolean;
  lastFetch: number;
  /** Track which source was used for the last fetch so we refetch on source change */
  lastSource: string;

  fetchPrices: () => Promise<void>;
  setTotalBalance: (total: number) => void;
}

export const usePriceStore = create<PriceState>((set, get) => ({
  prices: {},
  totalBalance: 0,
  loading: false,
  lastFetch: 0,
  lastSource: '',

  fetchPrices: async () => {
    const now = Date.now();
    const state = get();
    const currentSource = usePriceSourceStore.getState().priceSource;

    if (state.loading) return;

    const sourceChanged = state.lastSource !== currentSource;
    if (
      !sourceChanged &&
      now - state.lastFetch < FETCH_INTERVAL &&
      Object.keys(state.prices).length > 0
    ) {
      return;
    }

    set({ loading: true, lastFetch: now, lastSource: currentSource });
    try {
      const fetcher = currentSource === 'defillama' ? fetchDefiLlamaPrices : fetchDexScreenerPrices;
      const prices = await fetcher();
      set({ prices, loading: false });
    } catch {
      set({ loading: false });
    }
  },

  setTotalBalance: (totalBalance) => set({ totalBalance }),
}));
