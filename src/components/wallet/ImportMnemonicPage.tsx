import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft } from 'lucide-react';
import { getPassword } from '@/core/password';
import { nextWalletName } from '@/core/wallet-naming';
import * as client from '@/core/messaging/client';
import { useNavigationStore } from '@/stores/navigation';
import { useWalletStore } from '@/stores/wallet';

export function ImportMnemonicPage() {
  const [mnemonic, setMnemonic] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigationStore((s) => s.navigate);
  const goHome = useNavigationStore((s) => s.goHome);
  const activeWallet = useWalletStore((s) => s.activeWallet);
  const loadActiveWallet = useWalletStore((s) => s.loadActiveWallet);

  const goBack = () => navigate(activeWallet ? 'home' : 'add-wallet');

  const handleImport = async () => {
    if (!mnemonic.trim()) {
      setError('Please enter a mnemonic phrase');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const password = getPassword();
      const name = await nextWalletName();
      await client.importWallet(mnemonic.trim(), name, password);
      await loadActiveWallet();
      goHome();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to import wallet');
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
        <h1 className="text-base font-semibold">Import Mnemonic</h1>
      </header>

      <div className="flex flex-1 flex-col gap-4 px-4">
        <p className="text-sm text-muted-foreground">
          Restore a wallet using your 12 or 24 word recovery phrase.
        </p>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="import-mnemonic">Recovery Phrase</Label>
          <Textarea
            id="import-mnemonic"
            placeholder="Enter your 12 or 24 word mnemonic phrase..."
            value={mnemonic}
            onChange={(e) => setMnemonic(e.target.value)}
            rows={3}
            className="resize-none font-mono text-sm"
          />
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
