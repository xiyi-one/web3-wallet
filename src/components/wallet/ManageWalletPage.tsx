import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  ArrowLeft,
  Trash2,
  Eye,
  Copy,
  Check,
  AlertTriangle,
  ChevronRight,
} from 'lucide-react';
import { verifyPassword } from '@/core/password';
import * as client from '@/core/messaging/client';
import type { WalletSummary } from '@/core/wallet-manager';
import { useNavigationStore } from '@/stores/navigation';
import { useWalletStore } from '@/stores/wallet';

type View = 'list' | 'detail' | 'verify-mnemonic' | 'show-mnemonic' | 'verify-delete' | 'confirm-delete';

export function ManageWalletPage() {
  const [wallets, setWallets] = useState<WalletSummary[]>([]);
  const [selected, setSelected] = useState<WalletSummary | null>(null);
  const [view, setView] = useState<View>('list');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [mnemonic, setMnemonic] = useState('');
  const [copied, setCopied] = useState(false);

  const navigate = useNavigationStore((s) => s.navigate);
  const loadActiveWallet = useWalletStore((s) => s.loadActiveWallet);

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

  const resetAuth = () => {
    setPassword('');
    setError('');
    setMnemonic('');
    setCopied(false);
  };

  const handleVerifyForMnemonic = async () => {
    if (!password || !selected) return;
    setError('');
    setLoading(true);
    try {
      const valid = await verifyPassword(password);
      if (!valid) {
        setError('Incorrect password');
        setLoading(false);
        return;
      }
      const m = await client.exportMnemonic(selected.id, password);
      setMnemonic(m);
      setView('show-mnemonic');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export mnemonic');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyForDelete = async () => {
    if (!password) return;
    setError('');
    setLoading(true);
    try {
      const valid = await verifyPassword(password);
      if (!valid) {
        setError('Incorrect password');
        setLoading(false);
        return;
      }
      setView('confirm-delete');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!selected) return;
    setLoading(true);
    try {
      await client.deleteWallet(selected.id, password);
      resetAuth();
      setSelected(null);
      setView('list');
      await loadWallets();
      await loadActiveWallet();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete wallet');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(mnemonic);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      if (view === 'verify-mnemonic') handleVerifyForMnemonic();
      if (view === 'verify-delete') handleVerifyForDelete();
    }
  };

  const goBackFromDetail = () => {
    setSelected(null);
    resetAuth();
    setView('list');
  };

  const goBackFromVerify = () => {
    resetAuth();
    setView('detail');
  };

  if (view === 'list') {
    return (
      <div className="flex size-full flex-col overflow-hidden bg-background text-foreground">
        <header className="flex items-center gap-2 px-4 py-3">
          <Button variant="ghost" size="icon-sm" onClick={() => navigate('wallet-list')}>
            <ArrowLeft className="size-4" />
          </Button>
          <h1 className="text-base font-semibold">Manage Wallets</h1>
        </header>

        <div className="flex-1 overflow-y-auto scrollbar-hide">
          {wallets.map((w) => (
            <button
              key={w.id}
              onClick={() => { setSelected(w); setView('detail'); }}
              className="flex w-full items-center justify-between px-4 py-3.5 transition-colors hover:bg-accent/50"
            >
              <span className="text-sm font-medium">{w.name}</span>
              <ChevronRight className="size-4 text-muted-foreground" />
            </button>
          ))}
          {wallets.length === 0 && (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">
              No wallets
            </p>
          )}
        </div>
      </div>
    );
  }

  if (view === 'detail' && selected) {
    return (
      <div className="flex size-full flex-col overflow-hidden bg-background text-foreground">
        <header className="flex items-center gap-2 px-4 py-3">
          <Button variant="ghost" size="icon-sm" onClick={goBackFromDetail}>
            <ArrowLeft className="size-4" />
          </Button>
          <h1 className="text-base font-semibold">{selected.name}</h1>
        </header>

        <div className="flex flex-col gap-1 px-4 pt-2">
          <button
            onClick={() => { resetAuth(); setView('verify-mnemonic'); }}
            className="flex items-center gap-3 rounded-xl px-4 py-3.5 transition-colors hover:bg-accent/50"
          >
            <Eye className="size-5 text-muted-foreground" />
            <span className="text-sm font-medium">View Recovery Phrase</span>
          </button>

          <button
            onClick={() => { resetAuth(); setView('verify-delete'); }}
            className="flex items-center gap-3 rounded-xl px-4 py-3.5 transition-colors hover:bg-destructive/10"
          >
            <Trash2 className="size-5 text-destructive" />
            <span className="text-sm font-medium text-destructive">Delete Wallet</span>
          </button>
        </div>
      </div>
    );
  }

  if (view === 'verify-mnemonic' && selected) {
    return (
      <div className="flex size-full flex-col overflow-hidden bg-background text-foreground">
        <header className="flex items-center gap-2 px-4 py-3">
          <Button variant="ghost" size="icon-sm" onClick={goBackFromVerify}>
            <ArrowLeft className="size-4" />
          </Button>
          <h1 className="text-base font-semibold">Verify Password</h1>
        </header>

        <div className="flex flex-1 flex-col gap-4 px-4 pt-2">
          <p className="text-sm text-muted-foreground">
            Enter your password to view the recovery phrase for <span className="font-medium text-foreground">{selected.name}</span>.
          </p>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="verify-pw-mnemonic">Password</Label>
            <Input
              id="verify-pw-mnemonic"
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={handleKeyDown}
              autoFocus
            />
          </div>
          {error && <p className="text-xs text-destructive">{error}</p>}
        </div>

        <div className="border-t px-4 py-3">
          <Button onClick={handleVerifyForMnemonic} disabled={loading || !password} className="w-full">
            {loading ? 'Verifying...' : 'Continue'}
          </Button>
        </div>
      </div>
    );
  }

  if (view === 'show-mnemonic' && mnemonic) {
    const words = mnemonic.split(' ');
    return (
      <div className="flex size-full flex-col overflow-hidden bg-background text-foreground">
        <header className="flex items-center gap-2 px-4 py-3">
          <Button variant="ghost" size="icon-sm" onClick={goBackFromVerify}>
            <ArrowLeft className="size-4" />
          </Button>
          <h1 className="text-base font-semibold">Recovery Phrase</h1>
        </header>

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto scrollbar-hide px-4 pb-4">
          <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" />
            <p className="text-xs text-destructive">
              Never share your recovery phrase. Anyone who has it can access your wallet.
            </p>
          </div>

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
          <Button onClick={goBackFromVerify} className="w-full">
            Done
          </Button>
        </div>
      </div>
    );
  }

  if (view === 'verify-delete' && selected) {
    return (
      <div className="flex size-full flex-col overflow-hidden bg-background text-foreground">
        <header className="flex items-center gap-2 px-4 py-3">
          <Button variant="ghost" size="icon-sm" onClick={goBackFromVerify}>
            <ArrowLeft className="size-4" />
          </Button>
          <h1 className="text-base font-semibold">Verify Password</h1>
        </header>

        <div className="flex flex-1 flex-col gap-4 px-4 pt-2">
          <p className="text-sm text-muted-foreground">
            Enter your password to delete <span className="font-medium text-foreground">{selected.name}</span>.
          </p>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="verify-pw-delete">Password</Label>
            <Input
              id="verify-pw-delete"
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={handleKeyDown}
              autoFocus
            />
          </div>
          {error && <p className="text-xs text-destructive">{error}</p>}
        </div>

        <div className="border-t px-4 py-3">
          <Button onClick={handleVerifyForDelete} disabled={loading || !password} className="w-full">
            {loading ? 'Verifying...' : 'Continue'}
          </Button>
        </div>
      </div>
    );
  }

  if (view === 'confirm-delete' && selected) {
    return (
      <div className="flex size-full flex-col overflow-hidden bg-background text-foreground">
        <header className="flex items-center gap-2 px-4 py-3">
          <Button variant="ghost" size="icon-sm" onClick={goBackFromVerify}>
            <ArrowLeft className="size-4" />
          </Button>
        </header>

        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6">
          <div className="flex size-16 items-center justify-center rounded-2xl bg-destructive/10">
            <AlertTriangle className="size-8 text-destructive" />
          </div>
          <div className="flex flex-col items-center gap-2 text-center">
            <h2 className="text-lg font-semibold">Delete {selected.name}?</h2>
            <p className="text-sm text-muted-foreground">
              This action cannot be undone. Make sure you have backed up your recovery phrase before deleting this wallet.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t px-4 py-3">
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={loading}
            className="w-full"
          >
            {loading ? 'Deleting...' : 'Delete Wallet'}
          </Button>
          <Button variant="outline" onClick={goBackFromVerify} className="w-full">
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  return null;
}
