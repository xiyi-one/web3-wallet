import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ArrowLeft, Search, ChevronRight } from 'lucide-react';
import {
  CHAIN_CONFIGS,
  CHAIN_IDS,
  EVM_CHAIN_IDS,
  type ChainId,
} from '@/core/chains/types';
import { getTokensForChain, getChainsForToken, type TokenInfo } from '@/core/chains/tokens';
import { useNavigationStore, type SendContext } from '@/stores/navigation';

const ALL_CHAIN_IDS: ChainId[] = [
  ...EVM_CHAIN_IDS,
  CHAIN_IDS.BITCOIN,
  CHAIN_IDS.SOLANA,
  CHAIN_IDS.TRON,
];

const STABLE_COLORS: Record<string, string> = {
  USDC: '#2775CA',
  USDT: '#26A17B',
};

interface DisplayToken {
  symbol: string;
  name: string;
  chainId?: ChainId;
  color: string;
  isNative: boolean;
  isMultiChain: boolean;
  decimals: number;
  address?: string;
}

type View = 'tokens' | 'chains';

export function SelectTokenPage() {
  const goHome = useNavigationStore((s) => s.goHome);
  const navigateToSend = useNavigationStore((s) => s.navigateToSend);
  const [search, setSearch] = useState('');
  const [view, setView] = useState<View>('tokens');
  const [pendingSymbol, setPendingSymbol] = useState('');

  const tokens = useMemo(() => {
    const result: DisplayToken[] = [];
    const seen = new Set<string>();

    for (const cid of ALL_CHAIN_IDS) {
      for (const t of getTokensForChain(cid)) {
        if (t.isNative) {
          const chain = CHAIN_CONFIGS[cid];
          result.push({
            symbol: t.symbol,
            name: chain.name,
            chainId: cid,
            color: chain.color,
            isNative: true,
            isMultiChain: false,
            decimals: t.decimals,
            address: t.address,
          });
        } else if (!seen.has(t.symbol)) {
          seen.add(t.symbol);
          const chains = getChainsForToken(t.symbol);
          result.push({
            symbol: t.symbol,
            name: t.name,
            color: STABLE_COLORS[t.symbol] ?? '#666',
            isNative: false,
            isMultiChain: chains.length > 1,
            decimals: t.decimals,
            address: t.address,
          });
        }
      }
    }
    return result;
  }, []);

  const filtered = useMemo(() => {
    if (!search.trim()) return tokens;
    const q = search.toLowerCase();
    return tokens.filter(
      (t) =>
        t.symbol.toLowerCase().includes(q) ||
        t.name.toLowerCase().includes(q),
    );
  }, [tokens, search]);

  const chainOptions = useMemo(() => {
    if (!pendingSymbol) return [];
    return getChainsForToken(pendingSymbol)
      .filter((cid) => ALL_CHAIN_IDS.includes(cid))
      .map((cid) => {
        const chain = CHAIN_CONFIGS[cid];
        const token = getTokensForChain(cid).find((t) => t.symbol === pendingSymbol)!;
        return { chainId: cid, chain, token };
      });
  }, [pendingSymbol]);

  const handleTokenClick = (t: DisplayToken) => {
    if (!t.isNative && t.isMultiChain) {
      setPendingSymbol(t.symbol);
      setView('chains');
      return;
    }
    const chainId = t.chainId ?? ALL_CHAIN_IDS[0];
    const token = getTokensForChain(chainId).find((tk) => tk.symbol === t.symbol);
    if (!token) return;
    startSend(token, chainId);
  };

  const handleChainClick = (chainId: ChainId, token: TokenInfo) => {
    startSend(token, chainId);
  };

  const startSend = (token: TokenInfo, chainId: ChainId) => {
    const ctx: SendContext = {
      symbol: token.symbol,
      chainId,
      isNative: token.isNative,
      tokenAddress: token.address,
      decimals: token.decimals,
    };
    navigateToSend(ctx);
  };

  if (view === 'chains') {
    return (
      <div className="flex size-full flex-col overflow-hidden bg-background text-foreground">
        <header className="flex items-center gap-3 px-4 py-3">
          <Button variant="ghost" size="icon-sm" onClick={() => setView('tokens')}>
            <ArrowLeft className="size-4" />
          </Button>
          <h1 className="text-base font-semibold">Select chain for {pendingSymbol}</h1>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto scrollbar-hide">
          {chainOptions.map(({ chainId, chain, token }) => (
            <button
              key={chainId}
              onClick={() => handleChainClick(chainId, token)}
              className="flex w-full items-center gap-3 px-4 py-3 transition-colors hover:bg-accent/50"
            >
              <div
                className="flex size-9 items-center justify-center rounded-full text-white"
                style={{ backgroundColor: chain.color }}
              >
                <span className="text-xs font-bold">{chain.symbol.slice(0, 3)}</span>
              </div>
              <span className="flex-1 text-left text-sm font-medium">{chain.name}</span>
              <ChevronRight className="size-4 text-muted-foreground" />
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex size-full flex-col overflow-hidden bg-background text-foreground">
      <header className="flex items-center gap-3 px-4 py-3">
        <Button variant="ghost" size="icon-sm" onClick={goHome}>
          <ArrowLeft className="size-4" />
        </Button>
        <h1 className="text-base font-semibold">Select token</h1>
      </header>

      <div className="px-4 pb-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search token name or symbol"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto scrollbar-hide">
        {filtered.map((t, i) => (
          <button
            key={`${t.symbol}-${t.chainId ?? 'multi'}-${i}`}
            onClick={() => handleTokenClick(t)}
            className="flex w-full items-center gap-3 px-4 py-3 transition-colors hover:bg-accent/50"
          >
            <Avatar className="size-9">
              <AvatarFallback
                className="text-xs font-semibold text-white"
                style={{ backgroundColor: t.color }}
              >
                {t.symbol.slice(0, 3)}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-1 flex-col items-start">
              <span className="text-sm font-medium">{t.symbol}</span>
              <span className="text-xs text-muted-foreground">{t.name}</span>
            </div>
            {t.isMultiChain && (
              <span className="text-xs text-muted-foreground">Multi-chain</span>
            )}
            <ChevronRight className="size-4 text-muted-foreground" />
          </button>
        ))}
        {filtered.length === 0 && (
          <p className="px-4 py-8 text-center text-sm text-muted-foreground">
            No tokens found
          </p>
        )}
      </div>
    </div>
  );
}
