import { useEffect, useState, useCallback } from 'react';
import { WalletHeader } from '@/components/wallet/WalletHeader';
import { WalletShortcuts } from '@/components/wallet/WalletShortcuts';
import { WalletTabs } from '@/components/wallet/WalletTabs';
import { WalletListPage } from '@/components/wallet/WalletListPage';
import { AddWalletPage } from '@/components/wallet/AddWalletPage';
import { CreateWalletPage } from '@/components/wallet/CreateWalletPage';
import { ImportMnemonicPage } from '@/components/wallet/ImportMnemonicPage';
import { ImportKeyPage } from '@/components/wallet/ImportKeyPage';
import { ManageWalletPage } from '@/components/wallet/ManageWalletPage';
import { WatchWalletPage } from '@/components/wallet/WatchWalletPage';
import { ReceivePage } from '@/components/wallet/ReceivePage';
import { SelectNetworkPage } from '@/components/wallet/SelectNetworkPage';
import { SetPasswordPage } from '@/components/wallet/SetPasswordPage';
import { UnlockPage } from '@/components/wallet/UnlockPage';
import { TokenDetailPage } from '@/components/wallet/TokenDetailPage';
import { SelectTokenPage } from '@/components/wallet/SelectTokenPage';
import { SendPage } from '@/components/wallet/SendPage';
import { SendConfirmPage } from '@/components/wallet/SendConfirmPage';
import { SettingsPage } from '@/components/wallet/SettingsPage';
import { PasswordResetPage } from '@/components/wallet/PasswordResetPage';
import { NetworkNodesPage } from '@/components/wallet/NetworkNodesPage';
import { Separator } from '@/components/ui/separator';
import { getWalletCore, type WasmLoadProgress } from '@/core/wasm';
import { hasPassword, isUnlocked } from '@/core/password';
import { useNavigationStore } from '@/stores/navigation';
import { useWalletStore } from '@/stores/wallet';
import { useThemeStore, applyTheme } from '@/stores/theme';
import { usePriceStore } from '@/stores/price';
import { useCurrencyStore } from '@/stores/currency';
import { Loader2 } from 'lucide-react';

const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: '$', EUR: '€', GBP: '£', JPY: '¥', KRW: '₩',
  CNY: '¥', INR: '₹', AUD: 'A$', CAD: 'C$', CHF: 'CHF ',
  HKD: 'HK$', SGD: 'S$',
};

function formatTotalBalance(value: number, currency: string): string {
  const sym = CURRENCY_SYMBOLS[currency] ?? '$';
  return `${sym}${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

type AuthState = 'loading' | 'set-password' | 'unlock' | 'ready';

function LoadingScreen({ progress }: { progress: WasmLoadProgress }) {
  const labels: Record<WasmLoadProgress['stage'], string> = {
    'checking-cache': 'Checking cache...',
    downloading: 'Downloading wallet engine...',
    compiling: 'Initializing...',
    ready: 'Ready!',
  };

  return (
    <div className="flex size-full flex-col items-center justify-center gap-6 bg-background text-foreground">
      <div className="flex flex-col items-center gap-2">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-primary/10">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
        <h1 className="text-xl font-bold tracking-tight">Web3 Wallet</h1>
      </div>

      <div className="flex w-64 flex-col gap-2">
        <div className="h-2 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${progress.percent}%` }}
          />
        </div>
        <p className="text-center text-xs text-muted-foreground">
          {labels[progress.stage]}
        </p>
      </div>
    </div>
  );
}

function ErrorScreen({ error, onRetry }: { error: string; onRetry: () => void }) {
  return (
    <div className="flex size-full flex-col items-center justify-center gap-4 bg-background p-6 text-foreground">
      <div className="flex size-16 items-center justify-center rounded-2xl bg-destructive/10">
        <span className="text-2xl">!</span>
      </div>
      <div className="flex flex-col items-center gap-1 text-center">
        <h2 className="text-lg font-semibold">Initialization Failed</h2>
        <p className="text-sm text-muted-foreground">{error}</p>
      </div>
      <button
        onClick={onRetry}
        className="rounded-lg bg-primary px-6 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
      >
        Retry
      </button>
    </div>
  );
}

function PageRouter() {
  const { page, tokenDetailTarget } = useNavigationStore();
  const activeWallet = useWalletStore((s) => s.activeWallet);

  switch (page) {
    case 'wallet-list':
      return <WalletListPage />;
    case 'manage':
      return <ManageWalletPage />;
    case 'add-wallet':
      return <AddWalletPage initialChoice="main" />;
    case 'import-wallet':
      return <AddWalletPage initialChoice="import" />;
    case 'create':
      return <CreateWalletPage />;
    case 'import-mnemonic':
      return <ImportMnemonicPage />;
    case 'import-key':
      return <ImportKeyPage />;
    case 'watch-wallet':
      return <WatchWalletPage />;
    case 'receive':
      return activeWallet ? <ReceivePage /> : <HomePage />;
    case 'token-detail':
      return tokenDetailTarget && activeWallet ? (
        <TokenDetailPage target={tokenDetailTarget} />
      ) : (
        <HomePage />
      );
    case 'select-network':
      return <SelectNetworkPage />;
    case 'select-send-token':
      return <SelectTokenPage />;
    case 'send':
      return <SendPage />;
    case 'send-confirm':
      return <SendConfirmPage />;
    case 'settings':
      return <SettingsPage />;
    case 'password-reset':
      return <PasswordResetPage />;
    case 'network-nodes':
      return <NetworkNodesPage />;
    default:
      return <HomePage />;
  }
}

function HomePage() {
  const navigate = useNavigationStore((s) => s.navigate);
  const activeWallet = useWalletStore((s) => s.activeWallet);
  const totalBalance = usePriceStore((s) => s.totalBalance);
  const currency = useCurrencyStore((s) => s.currency);

  return (
    <div className="flex size-full flex-col overflow-hidden bg-background text-foreground">
      <header className="shrink-0">
        <WalletHeader />
        <Separator />
        <div className="flex flex-col items-center gap-1 py-4">
          <p className="text-3xl font-bold tracking-tight">
            {formatTotalBalance(totalBalance, currency)}
          </p>
          <p className="text-sm text-muted-foreground">Total Balance</p>
        </div>
        <WalletShortcuts
          onAction={(action) => {
            if (action === 'receive' && activeWallet) navigate('receive');
            if (action === 'send' && activeWallet) navigate('select-send-token');
          }}
        />
        <Separator className="mb-2" />
      </header>
      <div className="min-h-0 flex-1 overflow-hidden">
        <WalletTabs />
      </div>
    </div>
  );
}

function App() {
  const [authState, setAuthState] = useState<AuthState>('loading');
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<WasmLoadProgress>({
    stage: 'checking-cache',
    percent: 0,
  });

  const theme = useThemeStore((s) => s.theme);
  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const navigate = useNavigationStore((s) => s.navigate);
  const { setActiveWallet, loadActiveWallet } = useWalletStore();

  const init = useCallback(async () => {
    setError(null);
    setAuthState('loading');
    try {
      await getWalletCore(setProgress);

      const passwordSet = await hasPassword();
      if (!passwordSet) {
        setAuthState('set-password');
        return;
      }

      if (!isUnlocked()) {
        setAuthState('unlock');
        return;
      }

      const wallet = await (await import('@/core/messaging/client')).getActiveWallet();
      setActiveWallet(wallet);
      if (!wallet) navigate('add-wallet');
      setAuthState('ready');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to initialize wallet engine');
    }
  }, [navigate, setActiveWallet]);

  useEffect(() => {
    init();
  }, [init]);

  const handleUnlocked = useCallback(async () => {
    try {
      await loadActiveWallet();
      const wallet = useWalletStore.getState().activeWallet;
      if (!wallet) navigate('add-wallet');
      setAuthState('ready');
    } catch {
      navigate('add-wallet');
      setAuthState('ready');
    }
  }, [navigate, loadActiveWallet]);

  const content =
    error ? <ErrorScreen error={error} onRetry={init} /> :
    authState === 'loading' ? <LoadingScreen progress={progress} /> :
    authState === 'set-password' ? <SetPasswordPage onSuccess={handleUnlocked} /> :
    authState === 'unlock' ? <UnlockPage onSuccess={handleUnlocked} /> :
    <PageRouter />;

  return (
    <div className="flex size-full flex-col overflow-hidden bg-background text-foreground">
      {content}
    </div>
  );
}

export default App;
