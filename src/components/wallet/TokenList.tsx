import { useMemo } from 'react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { CHAIN_CONFIGS, type ChainId } from '@/core/chains/types';
import { getTokensForChain, type TokenInfo } from '@/core/chains/tokens';
import { useNetworkStore, ALL_NETWORKS_ID } from '@/stores/network';
import { useNavigationStore } from '@/stores/navigation';
import type { TokenDetailTarget } from './TokenDetailPage';

const STABLE_COLORS: Record<string, string> = {
  USDC: '#2775CA',
  USDT: '#26A17B',
};

interface TokenDisplay {
  symbol: string;
  name: string;
  chainId: ChainId;
  chainName: string;
  chainColor: string;
  balance: string;
  value: string;
  price: string;
  isNative: boolean;
}

function toDisplay(token: TokenInfo): TokenDisplay {
  const chain = CHAIN_CONFIGS[token.chainId];
  return {
    symbol: token.symbol,
    name: token.isNative ? chain.name : token.name,
    chainId: token.chainId,
    chainName: chain.name,
    chainColor: chain.color,
    balance: '0',
    value: '$0.00',
    price: '--',
    isNative: token.isNative,
  };
}

function TokenItem({
  token,
  showChain,
  onClick,
}: {
  token: TokenDisplay;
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
              style={{ backgroundColor: token.isNative ? token.chainColor : STABLE_COLORS[token.symbol] ?? token.chainColor }}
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
            {token.balance} {token.symbol}
          </span>
        </div>
      </div>
      <div className="flex flex-col items-end">
        <span className="text-sm font-medium">{token.value}</span>
        <span className="text-xs text-muted-foreground">{token.price}</span>
      </div>
    </button>
  );
}

export function TokenList() {
  const selectedNetwork = useNetworkStore((s) => s.selectedNetwork);
  const navigateToTokenDetail = useNavigationStore((s) => s.navigateToTokenDetail);

  const tokens = useMemo(() => {
    if (selectedNetwork === ALL_NETWORKS_ID) {
      const all = Object.keys(CHAIN_CONFIGS).flatMap((id) =>
        getTokensForChain(id as ChainId).map(toDisplay),
      );

      const natives: TokenDisplay[] = [];
      const stableMap = new Map<string, TokenDisplay>();

      for (const t of all) {
        if (t.isNative) {
          natives.push(t);
        } else {
          const existing = stableMap.get(t.symbol);
          if (!existing) {
            stableMap.set(t.symbol, { ...t, name: t.symbol, chainName: '', chainColor: '#26A17B' });
          }
        }
      }

      return [...natives, ...stableMap.values()];
    }
    return getTokensForChain(selectedNetwork as ChainId).map(toDisplay);
  }, [selectedNetwork]);

  const showChain = selectedNetwork === ALL_NETWORKS_ID;

  const handleSelect = (token: TokenDisplay) => {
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
      {tokens.map((token, i) => (
        <TokenItem
          key={`${token.chainName}-${token.symbol}-${i}`}
          token={token}
          showChain={showChain}
          onClick={() => handleSelect(token)}
        />
      ))}
    </div>
  );
}
