import { create } from 'zustand';
import type { WalletSummary } from '@/core/wallet-manager';
import * as client from '@/core/messaging/client';

interface WalletState {
  activeWallet: WalletSummary | null;

  setActiveWallet: (wallet: WalletSummary | null) => void;
  loadActiveWallet: () => Promise<void>;
}

export const useWalletStore = create<WalletState>((set) => ({
  activeWallet: null,

  setActiveWallet: (wallet) => set({ activeWallet: wallet }),
  loadActiveWallet: async () => {
    try {
      const wallet = await client.getActiveWallet();
      set({ activeWallet: wallet });
    } catch {
      // ignore
    }
  },
}));
