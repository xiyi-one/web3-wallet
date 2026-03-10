import { Settings, Globe, ScanLine } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { WalletSwitcher } from './WalletSwitcher';
import { CHAIN_CONFIGS, type ChainId } from '@/core/chains/types';
import { useNetworkStore, ALL_NETWORKS_ID } from '@/stores/network';
import { useNavigationStore } from '@/stores/navigation';
import { useWalletStore } from '@/stores/wallet';

export function WalletHeader() {
  const selectedNetwork = useNetworkStore((s) => s.selectedNetwork);
  const navigate = useNavigationStore((s) => s.navigate);
  const navigateToSelectNetwork = useNavigationStore((s) => s.navigateToSelectNetwork);
  const activeWallet = useWalletStore((s) => s.activeWallet);

  const networkConfig =
    selectedNetwork !== ALL_NETWORKS_ID
      ? CHAIN_CONFIGS[selectedNetwork as ChainId]
      : null;

  return (
    <header className="flex items-center justify-between px-4 py-3">
      <WalletSwitcher />
      <div className="flex items-center gap-1">
        {activeWallet && (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => navigate('receive')}
            title="Scan / Receive"
          >
            <ScanLine className="size-4" />
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => navigateToSelectNetwork()}
        >
          {networkConfig ? (
            <span
              className="inline-block size-5 rounded-full"
              style={{ backgroundColor: networkConfig.color }}
            />
          ) : (
            <Globe className="size-5" />
          )}
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => navigate('settings')}
        >
          <Settings className="size-4" />
        </Button>
      </div>
    </header>
  );
}
