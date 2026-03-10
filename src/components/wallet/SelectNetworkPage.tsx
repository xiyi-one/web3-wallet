import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Search, Globe, Check } from 'lucide-react';
import {
  CHAIN_CONFIGS,
  type ChainConfig,
} from '@/core/chains/types';
import { useNetworkStore, ALL_NETWORKS_ID } from '@/stores/network';
import { useNavigationStore } from '@/stores/navigation';

type Tab = 'popular' | 'rpc' | 'custom';

interface NetworkItem {
  id: string;
  name: string;
  symbol: string;
  color: string;
}

const popularNetworks: NetworkItem[] = [
  { id: ALL_NETWORKS_ID, name: 'All networks', symbol: '', color: '' },
  ...Object.values(CHAIN_CONFIGS).map((c: ChainConfig) => ({
    id: c.id,
    name: c.name,
    symbol: c.symbol,
    color: c.color,
  })),
];

export function SelectNetworkPage() {
  const { selectedNetwork, setSelectedNetwork } = useNetworkStore();
  const { goHome, navigate, networkSelectReturnTo } = useNavigationStore();
  const [tab, setTab] = useState<Tab>('popular');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    if (!search.trim()) return popularNetworks;
    const q = search.toLowerCase();
    return popularNetworks.filter(
      (n) =>
        n.name.toLowerCase().includes(q) ||
        n.symbol.toLowerCase().includes(q),
    );
  }, [search]);

  const handleBack = () => {
    if (networkSelectReturnTo) {
      navigate(networkSelectReturnTo);
    } else {
      goHome();
    }
  };

  const handleSelect = (id: string) => {
    setSelectedNetwork(id);
    if (networkSelectReturnTo) {
      navigate(networkSelectReturnTo);
    } else {
      goHome();
    }
  };

  const tabs: { id: Tab; label: string }[] = [
    { id: 'popular', label: 'Popular' },
    { id: 'rpc', label: 'RPC' },
    { id: 'custom', label: 'Custom' },
  ];

  return (
    <div className="flex size-full flex-col overflow-hidden bg-background text-foreground">
      <header className="flex items-center gap-3 px-4 py-3">
        <Button variant="ghost" size="icon-sm" onClick={handleBack}>
          <ArrowLeft className="size-4" />
        </Button>
        <h1 className="text-base font-semibold">Select network</h1>
      </header>

      <div className="px-4 pb-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search network name"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <div className="flex gap-0 border-b px-4">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-3 py-2 text-sm font-medium transition-colors relative ${
              tab === t.id
                ? 'text-foreground'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {t.label}
            {tab === t.id && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-foreground rounded-full" />
            )}
          </button>
        ))}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto scrollbar-hide">
        {tab === 'popular' && (
          <div className="flex flex-col">
            {filtered.map((network) => (
              <button
                key={network.id}
                onClick={() => handleSelect(network.id)}
                className={`flex items-center gap-3 px-4 py-3 transition-colors hover:bg-accent/50 ${
                  selectedNetwork === network.id ? 'bg-accent/30' : ''
                }`}
              >
                <ChainIcon network={network} />
                <span className="flex-1 text-left text-sm font-medium">
                  {network.name}
                </span>
                {selectedNetwork === network.id && (
                  <Check className="size-5 text-primary" />
                )}
              </button>
            ))}
            {filtered.length === 0 && (
              <p className="px-4 py-8 text-center text-sm text-muted-foreground">
                No networks found
              </p>
            )}
          </div>
        )}

        {tab === 'rpc' && (
          <p className="px-4 py-8 text-center text-sm text-muted-foreground">
            Custom RPC coming soon
          </p>
        )}

        {tab === 'custom' && (
          <p className="px-4 py-8 text-center text-sm text-muted-foreground">
            Custom networks coming soon
          </p>
        )}
      </div>
    </div>
  );
}

function ChainIcon({ network }: { network: NetworkItem }) {
  if (network.id === ALL_NETWORKS_ID) {
    return (
      <div className="flex size-9 items-center justify-center rounded-full bg-muted">
        <Globe className="size-5 text-foreground" />
      </div>
    );
  }

  return (
    <div
      className="flex size-9 items-center justify-center rounded-full text-white"
      style={{ backgroundColor: network.color }}
    >
      <span className="text-xs font-bold">{network.symbol.slice(0, 3)}</span>
    </div>
  );
}
