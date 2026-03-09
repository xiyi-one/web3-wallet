import { ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useWalletStore } from '@/stores/wallet';
import { useNavigationStore } from '@/stores/navigation';

export function WalletSwitcher() {
  const activeWallet = useWalletStore((s) => s.activeWallet);
  const navigate = useNavigationStore((s) => s.navigate);

  return (
    <Button
      variant="ghost"
      size="sm"
      className="gap-1 text-sm font-semibold"
      onClick={() => navigate('wallet-list')}
    >
      {activeWallet?.name || 'No Wallet'}
      <ChevronDown className="size-4 text-muted-foreground" />
    </Button>
  );
}
