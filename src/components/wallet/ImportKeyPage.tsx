import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ArrowLeft } from 'lucide-react';
import { getPassword } from '@/core/password';
import { nextWalletName } from '@/core/wallet-naming';
import * as client from '@/core/messaging/client';
import { useNavigationStore } from '@/stores/navigation';
import { useWalletStore } from '@/stores/wallet';

export function ImportKeyPage() {
  const [privateKey, setPrivateKey] = useState('');
  const [chainId, setChainId] = useState('ethereum');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigationStore((s) => s.navigate);
  const goHome = useNavigationStore((s) => s.goHome);
  const activeWallet = useWalletStore((s) => s.activeWallet);
  const loadActiveWallet = useWalletStore((s) => s.loadActiveWallet);

  const goBack = () => navigate(activeWallet ? 'home' : 'add-wallet');

  const handleImport = async () => {
    if (!privateKey.trim()) {
      setError('Please enter a private key');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const password = getPassword();
      const name = await nextWalletName();
      await client.importPrivateKey(
        privateKey.trim(),
        name,
        password,
        chainId,
      );
      await loadActiveWallet();
      goHome();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to import key');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex size-full flex-col bg-background text-foreground">
      <header className="flex items-center gap-2 px-4 py-3">
        <Button variant="ghost" size="icon-sm" onClick={goBack}>
          <ArrowLeft className="size-4" />
        </Button>
        <h1 className="text-base font-semibold">Import Private Key</h1>
      </header>

      <div className="flex flex-1 flex-col gap-4 px-4">
        <p className="text-sm text-muted-foreground">
          Import a wallet using a private key for a specific chain.
        </p>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="key-input">Private Key</Label>
          <Input
            id="key-input"
            placeholder="0x... or hex string"
            value={privateKey}
            onChange={(e) => setPrivateKey(e.target.value)}
            className="font-mono text-sm"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>Chain</Label>
          <Select value={chainId} onValueChange={setChainId}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ethereum">Ethereum</SelectItem>
              <SelectItem value="bitcoin">Bitcoin</SelectItem>
              <SelectItem value="solana">Solana</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {error && <p className="text-xs text-destructive">{error}</p>}
      </div>

      <div className="border-t px-4 py-3">
        <Button onClick={handleImport} disabled={loading} className="w-full">
          {loading ? 'Importing...' : 'Import'}
        </Button>
      </div>
    </div>
  );
}
