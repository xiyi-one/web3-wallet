import { useState, useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  ArrowLeft,
  Info,
  ArrowUpRight,
  ArrowDownLeft,
  ArrowLeftRight,
  Shuffle,
  Copy,
  Check,
  ChevronRight,
  AlertCircle,
} from 'lucide-react';
import { CHAIN_CONFIGS, CHAIN_IDS, type ChainId } from '@/core/chains/types';
import { getChainsForToken, getTokensForChain } from '@/core/chains/tokens';
import { getWalletCore } from '@/core/wasm';
import { useNavigationStore } from '@/stores/navigation';
import { useWalletStore } from '@/stores/wallet';

export interface TokenDetailTarget {
  symbol: string;
  chainId?: ChainId;
  isNative: boolean;
}

const STABLE_COLORS: Record<string, string> = {
  USDC: '#2775CA',
  USDT: '#26A17B',
};

interface Props {
  target: TokenDetailTarget;
}

export function TokenDetailPage({ target }: Props) {
  const goHome = useNavigationStore((s) => s.goHome);
  const navigateToSend = useNavigationStore((s) => s.navigateToSend);
  const wallet = useWalletStore((s) => s.activeWallet);

  const chains = useMemo(() => {
    if (target.isNative) return target.chainId ? [target.chainId] : [];
    return getChainsForToken(target.symbol);
  }, [target]);

  const [activeChain, setActiveChain] = useState<ChainId>(
    target.chainId ?? chains[0],
  );

  const isMultiChain = chains.length > 1;

  const chainConfig = CHAIN_CONFIGS[activeChain];

  const tokenOnChain = useMemo(() => {
    return getTokensForChain(activeChain).find(
      (t) => t.symbol === target.symbol,
    );
  }, [activeChain, target.symbol]);

  const iconColor = target.isNative
    ? chainConfig?.color ?? '#666'
    : STABLE_COLORS[target.symbol] ?? chainConfig?.color ?? '#666';

  const [walletAddress, setWalletAddress] = useState('0x...');

  useEffect(() => {
    if (!wallet) return;
    let cancelled = false;

    async function resolveAddress() {
      const core = await getWalletCore();
      let coinValue: number;

      if (activeChain === CHAIN_IDS.BITCOIN) {
        coinValue = core.CoinType.bitcoin.value;
      } else if (activeChain === CHAIN_IDS.SOLANA) {
        coinValue = core.CoinType.solana.value;
      } else if (activeChain === CHAIN_IDS.TRON) {
        coinValue = core.CoinType.tron.value;
      } else {
        coinValue = core.CoinType.ethereum.value;
      }

      const acct = wallet!.accounts?.find((a) => a.coin === coinValue);
      if (!cancelled) {
        setWalletAddress(acct?.address ?? wallet!.accounts?.[0]?.address ?? '0x...');
      }
    }

    resolveAddress();
    return () => { cancelled = true; };
  }, [wallet, activeChain]);

  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    await navigator.clipboard.writeText(walletAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSend = () => {
    if (!tokenOnChain) return;
    navigateToSend({
      symbol: tokenOnChain.symbol,
      chainId: activeChain,
      isNative: tokenOnChain.isNative,
      tokenAddress: tokenOnChain.address,
      decimals: tokenOnChain.decimals,
    });
  };

  const navigate = useNavigationStore((s) => s.navigate);

  const shortcuts = [
    { icon: ArrowUpRight, label: 'Send', action: handleSend },
    { icon: ArrowDownLeft, label: 'Receive', action: () => navigate('receive') },
    { icon: ArrowLeftRight, label: 'Swap', action: () => {} },
    { icon: Shuffle, label: 'Bridge', action: () => {} },
  ];

  return (
    <div className="flex size-full flex-col overflow-hidden bg-background text-foreground">
      <header className="shrink-0 flex items-center justify-between px-4 py-3">
        <Button variant="ghost" size="icon-sm" onClick={goHome}>
          <ArrowLeft className="size-4" />
        </Button>
        <div className="flex items-center gap-2">
          <Avatar className="size-6">
            <AvatarFallback
              className="text-[8px] font-semibold text-white"
              style={{ backgroundColor: iconColor }}
            >
              {target.symbol.slice(0, 3)}
            </AvatarFallback>
          </Avatar>
          <h1 className="text-base font-semibold">{target.symbol}</h1>
        </div>
        <Button variant="ghost" size="icon-sm">
          <Info className="size-4" />
        </Button>
      </header>

      {isMultiChain && (
        <div className="shrink-0 px-4 pb-2">
          <div className="overflow-x-auto scrollbar-hide">
            <div className="flex gap-2">
              {chains.map((cid) => {
                const c = CHAIN_CONFIGS[cid];
                const isActive = cid === activeChain;
                return (
                  <button
                    key={cid}
                    onClick={() => setActiveChain(cid)}
                    className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-foreground text-background'
                        : 'bg-muted text-muted-foreground hover:bg-accent'
                    }`}
                  >
                    {c.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <div className="min-h-0 flex-1 overflow-y-auto scrollbar-hide">
        <div className="flex flex-col items-center gap-0.5 py-6">
          <p className="text-4xl font-bold tracking-tight">0</p>
          <p className="text-sm text-muted-foreground">$0.00</p>
        </div>

        <div className="flex items-center justify-center gap-8 pb-6">
          {shortcuts.map((item) => (
            <button
              key={item.label}
              onClick={item.action}
              className="flex flex-col items-center gap-1.5"
            >
              <div className="flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <item.icon className="size-5" />
              </div>
              <span className="text-xs font-medium text-muted-foreground">
                {item.label}
              </span>
            </button>
          ))}
        </div>

        <div className="mx-4 rounded-xl border p-4">
          <p className="mb-1 text-xs text-muted-foreground">
            Receiving address
          </p>
          <div className="flex items-center justify-between gap-2">
            <p className="break-all min-w-0 flex-1 text-sm font-medium">
              {walletAddress}
            </p>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={handleCopy}
            >
              {copied ? (
                <Check className="size-4 text-green-500" />
              ) : (
                <Copy className="size-4" />
              )}
            </Button>
          </div>
        </div>

        {tokenOnChain && !tokenOnChain.isNative && tokenOnChain.address && (
          <div className="mx-4 mt-3 rounded-xl border p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Contract</p>
                <p className="mt-0.5 text-sm font-medium font-mono">
                  {tokenOnChain.address.slice(0, 6)}...
                  {tokenOnChain.address.slice(-4)}
                </p>
              </div>
              <ChevronRight className="size-4 text-muted-foreground" />
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-col items-center gap-3 px-4 py-8">
          <div className="flex size-14 items-center justify-center rounded-full bg-muted">
            <AlertCircle className="size-6 text-muted-foreground" />
          </div>
          <p className="text-sm text-muted-foreground">
            No transactions found
          </p>
        </div>
      </div>
    </div>
  );
}
