import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Check, Globe } from 'lucide-react';
import { useNavigationStore } from '@/stores/navigation';
import { useNetworkStore, ALL_NETWORKS_ID } from '@/stores/network';
import { useRpcNodesStore } from '@/stores/rpc-nodes';
import { CHAIN_CONFIGS, CHAIN_IDS, type ChainId } from '@/core/chains/types';
import { AddCustomNodeDialog } from './AddCustomNodeDialog';

type SpeedLevel = 'fast' | 'medium' | 'slow';

function SpeedDot({ level }: { level: SpeedLevel }) {
  const color =
    level === 'fast'
      ? 'bg-emerald-500'
      : level === 'medium'
        ? 'bg-amber-500'
        : 'bg-red-500';
  return <span className={`inline-block size-2 rounded-full ${color}`} />;
}

interface NodeItem {
  id: string;
  name: string;
  url: string;
  isDefault: boolean;
}

export function NetworkNodesPage() {
  const navigate = useNavigationStore((s) => s.navigate);
  const navigateToSelectNetwork = useNavigationStore((s) => s.navigateToSelectNetwork);
  const { selectedNetwork, setSelectedNetwork } = useNetworkStore();
  const customNodes = useRpcNodesStore((s) => s.customNodes);
  const selectedRpcUrl = useRpcNodesStore((s) => s.selectedRpcUrl);
  const setSelectedRpc = useRpcNodesStore((s) => s.setSelectedRpc);

  const [addDialogOpen, setAddDialogOpen] = useState(false);

  const chainConfig =
    selectedNetwork !== ALL_NETWORKS_ID
      ? CHAIN_CONFIGS[selectedNetwork as ChainId]
      : null;

  useEffect(() => {
    if (selectedNetwork === ALL_NETWORKS_ID) {
      setSelectedNetwork(CHAIN_IDS.ETHEREUM);
    }
  }, [selectedNetwork, setSelectedNetwork]);

  const nodes: NodeItem[] = [
    {
      id: 'default',
      name: 'Default',
      url: chainConfig?.rpcUrl ?? '',
      isDefault: true,
    },
    ...(chainConfig ? (customNodes[chainConfig.id] ?? []).map((n) => ({ ...n, isDefault: false })) : []),
  ].filter((n) => n.url);

  const currentSelected = chainConfig
    ? selectedRpcUrl[chainConfig.id] ?? chainConfig.rpcUrl
    : '';

  const handleSelectNode = (url: string) => {
    if (chainConfig) setSelectedRpc(chainConfig.id, url === chainConfig.rpcUrl ? '' : url);
  };

  if (!chainConfig) return null;

  return (
    <div className="flex size-full flex-col overflow-hidden bg-background text-foreground">
      <header className="flex shrink-0 items-center justify-between px-4 py-3">
        <Button variant="ghost" size="icon-sm" onClick={() => navigate('settings')}>
          <ArrowLeft className="size-4" />
        </Button>
        <h1 className="text-base font-semibold">{chainConfig.name}</h1>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => navigateToSelectNetwork('network-nodes')}
        >
          {chainConfig ? (
            <span
              className="inline-block size-5 rounded-full"
              style={{ backgroundColor: chainConfig.color }}
            />
          ) : (
            <Globe className="size-5" />
          )}
        </Button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto scrollbar-hide px-4 pb-20">
        {/* Node Speed section */}
        <div className="rounded-xl border bg-muted/30 p-4">
          <h3 className="mb-2 text-sm font-medium">Node Speed</h3>
          <div className="mb-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <SpeedDot level="fast" /> Fast
            </span>
            <span className="flex items-center gap-1.5">
              <SpeedDot level="medium" /> Medium
            </span>
            <span className="flex items-center gap-1.5">
              <SpeedDot level="slow" /> Slow
            </span>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Block Height: The larger the height value, the better the node data
            synchronization and better stability. When the node speed is similar, choose
            a node with a larger height value to have a better experience.
          </p>
        </div>

        {/* Default Node list */}
        <h3 className="mt-4 mb-2 text-sm font-medium">Default Node</h3>
        <div className="flex flex-col gap-0 overflow-hidden rounded-xl border">
          {nodes.map((node) => {
            const isSelected = currentSelected === node.url || (node.isDefault && !selectedRpcUrl[chainConfig.id]);
            const latency: number | undefined = undefined;
            const speed: SpeedLevel = latency == null ? 'medium' : latency < 150 ? 'fast' : latency < 300 ? 'medium' : 'slow';

            return (
              <button
                key={node.id}
                onClick={() => handleSelectNode(node.url)}
                className={`flex items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-accent/50 ${
                  isSelected ? 'bg-accent/30' : ''
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{node.name}</span>
                    {isSelected && (
                      <Check className="size-4 shrink-0 text-primary" />
                    )}
                  </div>
                  <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                    {latency != null ? (
                      <>
                        <span>{latency} ms</span>
                        <SpeedDot level={speed} />
                      </>
                    ) : (
                      <span>— ms</span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

      </div>

      <footer className="fixed bottom-0 right-0 left-0 border-t bg-background px-4 py-3">
        <Button
          className="w-full"
          onClick={() => setAddDialogOpen(true)}
        >
          Add Custom Node
        </Button>
      </footer>

      <AddCustomNodeDialog
        open={addDialogOpen}
        onOpenChange={setAddDialogOpen}
        chainId={chainConfig.id}
        onSuccess={() => {}}
      />
    </div>
  );
}
