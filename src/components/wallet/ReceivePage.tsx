import { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Copy, Check } from 'lucide-react';
import { getWalletCore } from '@/core/wasm';
import { CHAIN_CONFIGS, type ChainId } from '@/core/chains/types';
import { useNavigationStore } from '@/stores/navigation';
import { useWalletStore } from '@/stores/wallet';

interface ChainAccount {
  chainId: ChainId;
  chainName: string;
  symbol: string;
  address: string;
}

export function ReceivePage() {
  const [accounts, setAccounts] = useState<ChainAccount[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const goHome = useNavigationStore((s) => s.goHome);
  const wallet = useWalletStore((s) => s.activeWallet);

  useEffect(() => {
    if (!wallet) return;
    let cancelled = false;

    async function resolve() {
      const core = await getWalletCore();

      const coinToChain: Record<number, ChainId> = {
        [core.CoinType.ethereum.value]: 'ethereum',
        [core.CoinType.bitcoin.value]: 'bitcoin',
        [core.CoinType.solana.value]: 'solana',
        [core.CoinType.tron.value]: 'tron',
      };

      const resolved: ChainAccount[] = [];
      for (const acct of wallet!.accounts) {
        const chainId = coinToChain[acct.coin];
        if (chainId) {
          const cfg = CHAIN_CONFIGS[chainId];
          resolved.push({
            chainId,
            chainName: cfg.name,
            symbol: cfg.symbol,
            address: acct.address,
          });
        }
      }

      if (!cancelled) setAccounts(resolved);
    }

    resolve();
    return () => { cancelled = true; };
  }, [wallet]);

  const selected = accounts[selectedIndex] ?? null;

  const handleCopy = async () => {
    if (!selected) return;
    await navigator.clipboard.writeText(selected.address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (accounts.length === 0) {
    return (
      <div className="flex size-full flex-col overflow-hidden bg-background text-foreground">
        <header className="flex items-center gap-2 px-4 py-3">
          <Button variant="ghost" size="icon-sm" onClick={goHome}>
            <ArrowLeft className="size-4" />
          </Button>
        </header>
        <div className="flex flex-1 items-center justify-center">
          <p className="text-sm text-muted-foreground">Loading accounts...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex size-full flex-col overflow-hidden bg-background text-foreground">
      <header className="flex items-center gap-2 px-4 py-3">
        <Button variant="ghost" size="icon-sm" onClick={goHome}>
          <ArrowLeft className="size-4" />
        </Button>
      </header>

      {accounts.length > 1 && (
        <div className="flex gap-1.5 px-4 pb-2">
          {accounts.map((acct, i) => (
            <button
              key={acct.chainId}
              onClick={() => { setSelectedIndex(i); setCopied(false); }}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                i === selectedIndex
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-accent'
              }`}
            >
              {acct.chainName}
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6">
        <div className="relative rounded-2xl bg-white p-4">
          <QRCodeSVG
            value={selected.address}
            size={200}
            level="M"
          />
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="flex size-10 items-center justify-center rounded-full bg-white shadow-sm ring-2 ring-white">
              <span className="text-xs font-bold text-foreground">{selected.symbol}</span>
            </div>
          </div>
        </div>

        <p className="text-center text-sm text-muted-foreground">
          Only send <span className="font-semibold text-foreground">{selected.chainName}</span> assets to this address.
        </p>
      </div>

      <div className="border-t px-4 py-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold">{selected.symbol}</span>
              <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                {selected.chainName}
              </span>
            </div>
            <p className="break-all text-xs text-muted-foreground font-mono leading-relaxed">
              {selected.address}
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={handleCopy}
            className="mt-1 shrink-0"
          >
            {copied ? <Check className="size-4 text-green-500" /> : <Copy className="size-4" />}
          </Button>
        </div>
      </div>
    </div>
  );
}
