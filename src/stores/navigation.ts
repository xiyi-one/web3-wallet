import { create } from 'zustand';
import type { TokenDetailTarget } from '@/components/wallet/TokenDetailPage';
import type { ChainId } from '@/core/chains/types';

export type Page =
  | 'home'
  | 'wallet-list'
  | 'add-wallet'
  | 'import-wallet'
  | 'create'
  | 'import-mnemonic'
  | 'import-key'
  | 'watch-wallet'
  | 'manage'
  | 'receive'
  | 'select-network'
  | 'token-detail'
  | 'select-send-token'
  | 'send'
  | 'send-confirm'
  | 'settings'
  | 'password-reset';

export interface SendContext {
  symbol: string;
  chainId: ChainId;
  isNative: boolean;
  tokenAddress?: string;
  decimals: number;
  toAddress?: string;
  amount?: string;
  balance?: string;
  gasPrice?: bigint;
  gasLimit?: bigint;
  nonce?: number;
}

interface NavigationState {
  page: Page;
  tokenDetailTarget: TokenDetailTarget | null;
  sendContext: SendContext | null;
  sendReturnPage: Page;

  navigate: (page: Page) => void;
  navigateToTokenDetail: (target: TokenDetailTarget) => void;
  navigateToSend: (ctx: SendContext) => void;
  navigateToSendConfirm: (ctx: SendContext) => void;
  setSendContext: (ctx: Partial<SendContext>) => void;
  goHome: () => void;
}

export const useNavigationStore = create<NavigationState>((set, get) => ({
  page: 'home',
  tokenDetailTarget: null,
  sendContext: null,
  sendReturnPage: 'home',

  navigate: (page) => set({ page }),
  navigateToTokenDetail: (target) =>
    set({ page: 'token-detail', tokenDetailTarget: target }),
  navigateToSend: (ctx) =>
    set({ page: 'send', sendContext: ctx, sendReturnPage: get().page }),
  navigateToSendConfirm: (ctx) =>
    set({ page: 'send-confirm', sendContext: ctx }),
  setSendContext: (partial) =>
    set((s) => ({
      sendContext: s.sendContext ? { ...s.sendContext, ...partial } : null,
    })),
  goHome: () => set({ page: 'home' }),
}));
