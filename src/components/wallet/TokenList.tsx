import { useMemo, useEffect, useState, useRef, useCallback } from 'react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { CHAIN_CONFIGS, CHAIN_IDS, EVM_CHAIN_IDS, type ChainId } from '@/core/chains/types';
import { getTokensForChain, type TokenInfo } from '@/core/chains/tokens';
import * as evmProvider from '@/core/chains/evm/provider';
import * as btcProvider from '@/core/chains/bitcoin/provider';
import * as solProvider from '@/core/chains/solana/provider';
import * as tronProvider from '@/core/chains/tron/provider';
import { useNetworkStore, ALL_NETWORKS_ID } from '@/stores/network';
import { useNavigationStore } from '@/stores/navigation';
import { useWalletStore } from '@/stores/wallet';
import { usePriceStore } from '@/stores/price';
import { useCurrencyStore } from '@/stores/currency';
import { usePriceSourceStore } from '@/stores/price-source';
import { useRpcNodesStore } from '@/stores/rpc-nodes';
import type { TokenDetailTarget } from './TokenDetailPage';

const STABLE_COLORS: Record<string, string> = {
  USDC: '#2775CA',
  USDT: '#26A17B',
};

const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: '$', EUR: '€', GBP: '£', JPY: '¥', KRW: '₩',
  CNY: '¥', INR: '₹', AUD: 'A$', CAD: 'C$', CHF: 'CHF ',
  HKD: 'HK$', SGD: 'S$',
};

const COIN_TYPE_MAP: Partial<Record<ChainId, number>> = {
  [CHAIN_IDS.BITCOIN]: 0,
  [CHAIN_IDS.SOLANA]: 501,
  [CHAIN_IDS.TRON]: 195,
};

interface BalanceSource {
  chainId: ChainId;
  isNative: boolean;
  address?: string;
  decimals: number;
}

interface TokenDisplayItem {
  key: string;
  symbol: string;
  name: string;
  chainId: ChainId;
  chainName: string;
  chainColor: string;
  isNative: boolean;
  sources: BalanceSource[];
}

function getCoinNumber(chainId: ChainId): number {
  return COIN_TYPE_MAP[chainId] ?? 60;
}

function getWalletAddress(
  accounts: { coin: number; address: string }[] | undefined,
  chainId: ChainId,
): string | null {
  if (!accounts?.length) return null;
  const coin = getCoinNumber(chainId);
  return accounts.find((a) => a.coin === coin)?.address ?? null;
}

function getEffectiveRpcUrl(chainId: ChainId): string {
  const selected = useRpcNodesStore.getState().selectedRpcUrl[chainId];
  return selected || CHAIN_CONFIGS[chainId].rpcUrl;
}

async function fetchSingleBalance(
  source: BalanceSource,
  walletAddress: string,
): Promise<number> {
  const rpc = getEffectiveRpcUrl(source.chainId);
  try {
    let bal: string;
    if (source.isNative) {
      if (source.chainId === CHAIN_IDS.BITCOIN) {
        bal = await btcProvider.getBalance(walletAddress, rpc);
      } else if (source.chainId === CHAIN_IDS.SOLANA) {
        bal = await solProvider.getBalance(walletAddress, rpc);
      } else if (source.chainId === CHAIN_IDS.TRON) {
        bal = await tronProvider.getBalance(walletAddress, rpc);
      } else {
        bal = await evmProvider.getBalance(walletAddress, rpc);
      }
    } else if (EVM_CHAIN_IDS.includes(source.chainId) && source.address) {
      bal = await evmProvider.getErc20Balance(
        source.address,
        walletAddress,
        source.decimals,
        rpc,
      );
    } else {
      return 0;
    }
    return parseFloat(bal) || 0;
  } catch {
    return 0;
  }
}

function formatCurrencyValue(value: number, currency: string): string {
  const sym = CURRENCY_SYMBOLS[currency] ?? '$';
  if (value < 0.01 && value > 0) return `<${sym}0.01`;
  return `${sym}${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatPrice(price: number, currency: string): string {
  const sym = CURRENCY_SYMBOLS[currency] ?? '$';
  if (price >= 1) return `${sym}${price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  if (price >= 0.0001) return `${sym}${price.toFixed(4)}`;
  return `${sym}${price.toFixed(6)}`;
}

function formatBalance(balance: number): string {
  if (balance === 0) return '0';
  if (balance >= 1000) return balance.toLocaleString(undefined, { maximumFractionDigits: 4 });
  if (balance >= 1) return balance.toFixed(4);
  return balance.toFixed(6);
}

function buildTokenList(selectedNetwork: string): TokenDisplayItem[] {
  if (selectedNetwork === ALL_NETWORKS_ID) {
    const allTokens = Object.keys(CHAIN_CONFIGS).flatMap((id) =>
      getTokensForChain(id as ChainId),
    );

    const natives: TokenDisplayItem[] = [];
    const stableMap = new Map<string, TokenDisplayItem>();

    for (const t of allTokens) {
      const chain = CHAIN_CONFIGS[t.chainId];
      if (t.isNative) {
        natives.push({
          key: `${t.chainId}:${t.symbol}`,
          symbol: t.symbol,
          name: chain.name,
          chainId: t.chainId,
          chainName: chain.name,
          chainColor: chain.color,
          isNative: true,
          sources: [{ chainId: t.chainId, isNative: true, decimals: t.decimals }],
        });
      } else {
        const existing = stableMap.get(t.symbol);
        const source: BalanceSource = {
          chainId: t.chainId,
          isNative: false,
          address: t.address,
          decimals: t.decimals,
        };
        if (existing) {
          existing.sources.push(source);
        } else {
          stableMap.set(t.symbol, {
            key: `__all__:${t.symbol}`,
            symbol: t.symbol,
            name: t.symbol,
            chainId: t.chainId,
            chainName: '',
            chainColor: STABLE_COLORS[t.symbol] ?? '#26A17B',
            isNative: false,
            sources: [source],
          });
        }
      }
    }
    return [...natives, ...stableMap.values()];
  }

  const chainId = selectedNetwork as ChainId;
  return getTokensForChain(chainId).map((t) => {
    const chain = CHAIN_CONFIGS[t.chainId];
    return {
      key: `${t.chainId}:${t.symbol}`,
      symbol: t.symbol,
      name: t.isNative ? chain.name : t.name,
      chainId: t.chainId,
      chainName: chain.name,
      chainColor: chain.color,
      isNative: t.isNative,
      sources: [{
        chainId: t.chainId,
        isNative: t.isNative,
        address: t.address,
        decimals: t.decimals,
      }],
    };
  });
}

function TokenItem({
  token,
  balance,
  price,
  value,
  showChain,
  onClick,
}: {
  token: TokenDisplayItem;
  balance: string;
  price: string;
  value: string;
  showChain: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center justify-between px-4 py-3 transition-colors hover:bg-accent/50 text-left"
    >
      <div className="flex items-center gap-3">
        <div className="relative">
          <Avatar className="size-9">
            <AvatarFallback
              className="text-xs font-semibold text-white"
              style={{
                backgroundColor: token.isNative
                  ? token.chainColor
                  : STABLE_COLORS[token.symbol] ?? token.chainColor,
              }}
            >
              {token.symbol.slice(0, 3)}
            </AvatarFallback>
          </Avatar>
          {showChain && !token.isNative && (
            <div
              className="absolute -bottom-0.5 -right-0.5 size-4 rounded-full border-2 border-background flex items-center justify-center text-white"
              style={{ backgroundColor: token.chainColor }}
            >
              <span className="text-[6px] font-bold leading-none">
                {token.chainName.slice(0, 1)}
              </span>
            </div>
          )}
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-medium">{token.name}</span>
          <span className="text-xs text-muted-foreground">
            {balance} {token.symbol}
          </span>
        </div>
      </div>
      <div className="flex flex-col items-end">
        <span className="text-sm font-medium">{value}</span>
        <span className="text-xs text-muted-foreground">{price}</span>
      </div>
    </button>
  );
}

export function TokenList() {
  const selectedNetwork = useNetworkStore((s) => s.selectedNetwork);
  const navigateToTokenDetail = useNavigationStore((s) => s.navigateToTokenDetail);
  const wallet = useWalletStore((s) => s.activeWallet);
  const { prices, fetchPrices, setTotalBalance } = usePriceStore();
  const currency = useCurrencyStore((s) => s.currency);
  const priceSource = usePriceSourceStore((s) => s.priceSource);

  const [balances, setBalances] = useState<Record<string, number>>({});
  const [loadingBalances, setLoadingBalances] = useState(false);
  const fetchIdRef = useRef(0);

  const tokens = useMemo(() => buildTokenList(selectedNetwork), [selectedNetwork]);
  const showChain = selectedNetwork === ALL_NETWORKS_ID;

  useEffect(() => {
    fetchPrices();
  }, [fetchPrices, priceSource]);

  const fetchBalances = useCallback(async () => {
    if (!wallet?.accounts?.length) return;
    const id = ++fetchIdRef.current;
    setLoadingBalances(true);

    const newBalances: Record<string, number> = {};

    const tasks = tokens.map(async (token) => {
      let total = 0;
      for (const source of token.sources) {
        const addr = getWalletAddress(wallet.accounts as { coin: number; address: string }[], source.chainId);
        if (!addr) continue;
        total += await fetchSingleBalance(source, addr);
      }
      newBalances[token.key] = total;
    });

    await Promise.allSettled(tasks);
    if (fetchIdRef.current === id) {
      setBalances(newBalances);
      setLoadingBalances(false);
    }
  }, [tokens, wallet]);

  useEffect(() => {
    fetchBalances();
  }, [fetchBalances]);

  useEffect(() => {
    let total = 0;
    for (const token of tokens) {
      const bal = balances[token.key] ?? 0;
      const price = prices[token.symbol] ?? 0;
      total += bal * price;
    }
    setTotalBalance(total);
  }, [tokens, balances, prices, setTotalBalance]);

  const handleSelect = (token: TokenDisplayItem) => {
    const target: TokenDetailTarget = {
      symbol: token.symbol,
      chainId: token.chainName ? token.chainId : undefined,
      isNative: token.isNative,
    };
    navigateToTokenDetail(target);
  };

  if (tokens.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 px-4 py-8 text-center">
        <p className="text-sm text-muted-foreground">No tokens to display</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      {tokens.map((token) => {
        const bal = balances[token.key] ?? 0;
        const price = prices[token.symbol] ?? 0;
        const val = bal * price;

        return (
          <TokenItem
            key={token.key}
            token={token}
            balance={formatBalance(bal)}
            price={price > 0 ? formatPrice(price, currency) : '--'}
            value={formatCurrencyValue(val, currency)}
            showChain={showChain}
            onClick={() => handleSelect(token)}
          />
        );
      })}
    </div>
  );
}
