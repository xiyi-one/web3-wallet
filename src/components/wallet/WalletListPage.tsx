import { useState, useEffect, useCallback } from 'react';
import { X, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import * as client from '@/core/messaging/client';
import type { WalletSummary } from '@/core/wallet-manager';
import { useNavigationStore } from '@/stores/navigation';
import { useWalletStore } from '@/stores/wallet';

export function WalletListPage() {
  const [wallets, setWallets] = useState<WalletSummary[]>([]);
  const navigate = useNavigationStore((s) => s.navigate);
  const goHome = useNavigationStore((s) => s.goHome);
  const { activeWallet, loadActiveWallet } = useWalletStore();

  const loadWallets = useCallback(async () => {
    try {
      const list = await client.listWallets();
      setWallets(list);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    loadWallets();
  }, [loadWallets]);

  const handleSwitch = async (id: string) => {
    await client.setActiveWallet(id);
    await loadActiveWallet();
    goHome();
  };

  const getWalletValue = (_wallet: WalletSummary) => '$0.00';
  const totalValue = '$0.00';

  return (
    <div className="flex size-full flex-col overflow-hidden bg-background text-foreground">
      <header className="flex items-center justify-between px-4 py-3">
        <Button variant="ghost" size="icon-sm" onClick={goHome}>
          <X className="size-4" />
        </Button>
        <Button
          variant="link"
          size="sm"
          onClick={() => navigate('manage')}
          className="text-primary font-semibold underline underline-offset-4 hover:text-primary/90"
        >
          Manage
        </Button>
      </header>

      <div className="flex flex-col gap-1 px-4 pb-4">
        <p className="text-sm font-medium text-muted-foreground">Total assets</p>
        <p className="text-3xl font-bold tracking-tight">{totalValue}</p>
      </div>

      <Separator />

      <div className="min-h-0 flex-1 overflow-y-auto scrollbar-hide">
        {wallets.map((w) => (
          <button
            key={w.id}
            onClick={() => handleSwitch(w.id)}
            className={`flex w-full items-center justify-between px-4 py-3.5 transition-colors hover:bg-accent/50 ${
              activeWallet?.id === w.id ? 'bg-accent/30' : ''
            }`}
          >
            <div className="flex flex-col items-start gap-0.5">
              <span className="text-sm font-medium">{w.name}</span>
              <span className="text-xs text-muted-foreground">
                {getWalletValue(w)}
              </span>
            </div>
            <ChevronRight className="size-4 text-muted-foreground" />
          </button>
        ))}
      </div>

      <div className="flex gap-3 border-t px-4 py-3">
        <Button
          variant="outline"
          className="flex-1"
          onClick={() => navigate('create')}
        >
          Create new wallet
        </Button>
        <Button
          variant="secondary"
          className="flex-1"
          onClick={() => navigate('import-wallet')}
        >
          Import wallet
        </Button>
      </div>
    </div>
  );
}
