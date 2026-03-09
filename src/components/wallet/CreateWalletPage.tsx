import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Copy, Check, Loader2 } from 'lucide-react';
import { getPassword } from '@/core/password';
import { nextWalletName } from '@/core/wallet-naming';
import * as client from '@/core/messaging/client';
import { useNavigationStore } from '@/stores/navigation';
import { useWalletStore } from '@/stores/wallet';

export function CreateWalletPage() {
  const [mnemonic, setMnemonic] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const navigate = useNavigationStore((s) => s.navigate);
  const goHome = useNavigationStore((s) => s.goHome);
  const activeWallet = useWalletStore((s) => s.activeWallet);
  const loadActiveWallet = useWalletStore((s) => s.loadActiveWallet);

  const goBack = () => navigate(activeWallet ? 'home' : 'add-wallet');

  useEffect(() => {
    let cancelled = false;

    async function create() {
      try {
        const name = await nextWalletName();
        const password = getPassword();
        const result = await client.createWallet(name, password);
        if (!cancelled) setMnemonic(result.mnemonic);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to create wallet');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    create();
    return () => { cancelled = true; };
  }, []);

  const handleDone = async () => {
    await loadActiveWallet();
    goHome();
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(mnemonic);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="flex size-full flex-col items-center justify-center gap-3 bg-background text-foreground">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Creating wallet...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex size-full flex-col bg-background text-foreground">
        <header className="flex items-center gap-2 px-4 py-3">
          <Button variant="ghost" size="icon-sm" onClick={goBack}>
            <ArrowLeft className="size-4" />
          </Button>
        </header>
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6">
          <p className="text-sm text-destructive text-center">{error}</p>
          <Button variant="outline" onClick={goBack}>Go Back</Button>
        </div>
      </div>
    );
  }

  const words = mnemonic.split(' ');

  return (
    <div className="flex size-full flex-col bg-background text-foreground">
      <header className="flex items-center gap-2 px-4 py-3">
        <h1 className="text-base font-semibold">Backup Mnemonic</h1>
      </header>

      <div className="flex flex-1 flex-col gap-4 overflow-y-auto scrollbar-hide px-4 pb-4">
        <p className="text-sm text-muted-foreground">
          Write down these words in order. Do not share them with anyone.
        </p>

        <div className="grid grid-cols-3 gap-2">
          {words.map((word, i) => (
            <div
              key={i}
              className="flex items-center gap-1.5 rounded-lg border bg-muted/50 px-2 py-1.5"
            >
              <span className="text-xs font-medium text-muted-foreground w-4 text-right">
                {i + 1}
              </span>
              <span className="text-sm font-mono">{word}</span>
            </div>
          ))}
        </div>

        <Button variant="outline" size="sm" onClick={handleCopy} className="gap-2">
          {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
          {copied ? 'Copied' : 'Copy to Clipboard'}
        </Button>
      </div>

      <div className="border-t px-4 py-3">
        <Button onClick={handleDone} className="w-full">
          I've Saved It
        </Button>
      </div>
    </div>
  );
}
