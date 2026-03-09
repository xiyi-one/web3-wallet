import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Plus, FileText, KeyRound, Wallet, Eye } from 'lucide-react';
import { useNavigationStore } from '@/stores/navigation';
import { useWalletStore } from '@/stores/wallet';

export type Choice = 'main' | 'import';

interface Props {
  initialChoice?: Choice;
}

export function AddWalletPage({ initialChoice = 'main' }: Props) {
  const [choice, setChoice] = useState<Choice>(initialChoice);
  const navigate = useNavigationStore((s) => s.navigate);
  const goHome = useNavigationStore((s) => s.goHome);
  const activeWallet = useWalletStore((s) => s.activeWallet);

  const showBack = !!activeWallet;

  if (choice === 'import') {
    return (
      <div className="flex size-full flex-col bg-background text-foreground">
        <header className="flex items-center gap-2 px-4 py-3">
          <Button variant="ghost" size="icon-sm" onClick={() => setChoice('main')}>
            <ArrowLeft className="size-4" />
          </Button>
          <h1 className="text-base font-semibold">Import wallet</h1>
        </header>

        <div className="flex flex-1 flex-col gap-3 px-4 pt-4">
          <button
            onClick={() => navigate('import-mnemonic')}
            className="flex items-center gap-4 rounded-xl border p-4 transition-colors hover:bg-accent/50"
          >
            <div className="flex size-10 items-center justify-center rounded-full bg-primary/10">
              <FileText className="size-5 text-primary" />
            </div>
            <div className="flex flex-col items-start gap-0.5">
              <span className="text-sm font-medium">Recovery Phrase</span>
              <span className="text-xs text-muted-foreground text-left">
                Import with 12 or 24 word mnemonic
              </span>
            </div>
          </button>

          <button
            onClick={() => navigate('import-key')}
            className="flex items-center gap-4 rounded-xl border p-4 transition-colors hover:bg-accent/50"
          >
            <div className="flex size-10 items-center justify-center rounded-full bg-primary/10">
              <KeyRound className="size-5 text-primary" />
            </div>
            <div className="flex flex-col items-start gap-0.5">
              <span className="text-sm font-medium">Private Key</span>
              <span className="text-xs text-muted-foreground text-left">
                Import with a private key for a specific chain
              </span>
            </div>
          </button>

          <button
            onClick={() => navigate('watch-wallet')}
            className="flex items-center gap-4 rounded-xl border p-4 transition-colors hover:bg-accent/50"
          >
            <div className="flex size-10 items-center justify-center rounded-full bg-primary/10">
              <Eye className="size-5 text-primary" />
            </div>
            <div className="flex flex-col items-start gap-0.5">
              <span className="text-sm font-medium">Watch Wallet</span>
              <span className="text-xs text-muted-foreground text-left">
                Observe an address without signing access
              </span>
            </div>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex size-full flex-col bg-background text-foreground">
      {showBack && (
        <header className="flex items-center px-4 py-3">
          <Button variant="ghost" size="icon-sm" onClick={goHome}>
            <ArrowLeft className="size-4" />
          </Button>
        </header>
      )}

      <div className="flex flex-1 flex-col items-center justify-center gap-2 px-8">
        <div className="flex size-24 items-center justify-center rounded-3xl bg-primary/10 mb-6">
          <Wallet className="size-12 text-primary" />
        </div>
        <h1 className="text-center text-2xl font-bold leading-tight tracking-tight">
          Unlock opportunities
          <br />
          across 100+ chains
        </h1>
      </div>

      <div className="flex flex-col gap-3 px-4 pb-6">
        <Button
          size="lg"
          className="w-full gap-2 rounded-xl text-base"
          onClick={() => navigate('create')}
        >
          <Plus className="size-5" />
          Create new wallet
        </Button>
        <Button
          variant="outline"
          size="lg"
          className="w-full rounded-xl text-base"
          onClick={() => setChoice('import')}
        >
          I already have a wallet
        </Button>
      </div>
    </div>
  );
}
