import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  ArrowLeft,
  KeyRound,
  BookUser,
  Network,
  Palette,
  Wallet,
  HardDrive,
  Info,
  ChevronRight,
  Sun,
  Moon,
  Monitor,
  CircleDollarSign,
  Languages,
  Check,
  TrendingUp,
} from 'lucide-react';
import { useNavigationStore } from '@/stores/navigation';
import { useThemeStore, type Theme } from '@/stores/theme';
import { useCurrencyStore } from '@/stores/currency';
import { useLanguageStore } from '@/stores/language';
import { usePriceSourceStore, type PriceSource } from '@/stores/price-source';
import { usePriceStore } from '@/stores/price';

interface SettingsItemProps {
  icon: React.ReactNode;
  label: string;
  value?: string;
  onClick?: () => void;
}

function SettingsItem({ icon, label, value, onClick }: SettingsItemProps) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-3 px-4 py-3 transition-colors hover:bg-accent/50"
    >
      <div className="flex size-9 items-center justify-center rounded-lg bg-muted text-muted-foreground">
        {icon}
      </div>
      <span className="flex-1 text-left text-sm font-medium">{label}</span>
      {value != null && <span className="text-sm text-muted-foreground">{value}</span>}
      {onClick && <ChevronRight className="size-4 text-muted-foreground" />}
    </button>
  );
}

function SettingsSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="py-2">
      <h2 className="px-4 py-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {title}
      </h2>
      {children}
    </div>
  );
}

const THEME_OPTIONS: { value: Theme; label: string; icon: React.ReactNode }[] = [
  { value: 'light', label: 'Light', icon: <Sun className="size-4" /> },
  { value: 'dark', label: 'Dark', icon: <Moon className="size-4" /> },
  { value: 'system', label: 'System', icon: <Monitor className="size-4" /> },
];

const CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'KRW', 'CNY', 'INR', 'AUD', 'CAD', 'CHF', 'HKD', 'SGD'];
const LANGUAGES = ['English', 'Spanish', 'French', 'German', 'Italian', 'Portuguese', 'Russian', 'Chinese', 'Japanese', 'Korean'];

const PRICE_SOURCE_OPTIONS: { value: PriceSource; label: string; description: string }[] = [
  { value: 'dexscreener', label: 'DexScreener', description: 'DEX-based real-time prices' },
  { value: 'defillama', label: 'DefiLlama', description: 'Aggregated DeFi prices' },
];

export function SettingsPage() {
  const goHome = useNavigationStore((s) => s.goHome);
  const navigate = useNavigationStore((s) => s.navigate);
  const navigateToSelectNetwork = useNavigationStore((s) => s.navigateToSelectNetwork);
  const { theme, setTheme } = useThemeStore();
  const { currency, setCurrency } = useCurrencyStore();
  const { language, setLanguage } = useLanguageStore();
  const { priceSource, setPriceSource } = usePriceSourceStore();
  const fetchPrices = usePriceStore((s) => s.fetchPrices);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);
  const [priceSourceOpen, setPriceSourceOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);

  return (
    <div className="flex size-full flex-col overflow-hidden bg-background text-foreground">
      <header className="flex shrink-0 items-center gap-3 px-4 py-3">
        <Button variant="ghost" size="icon-sm" onClick={goHome}>
          <ArrowLeft className="size-4" />
        </Button>
        <h1 className="text-base font-semibold">Settings</h1>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto scrollbar-hide px-4 pb-6">
        <SettingsSection title="Preferences">
          <SettingsItem
            icon={<KeyRound className="size-4" />}
            label="Password reset"
            onClick={() => navigate('password-reset')}
          />
          <SettingsItem
            icon={<CircleDollarSign className="size-4" />}
            label="Currency"
            value={currency}
            onClick={() => setCurrencyOpen(true)}
          />
          <SettingsItem
            icon={<Languages className="size-4" />}
            label="Language"
            value={language}
            onClick={() => setLanguageOpen(true)}
          />
          <SettingsItem
            icon={<TrendingUp className="size-4" />}
            label="Price Source"
            value={PRICE_SOURCE_OPTIONS.find((o) => o.value === priceSource)?.label}
            onClick={() => setPriceSourceOpen(true)}
          />
          <div className="flex items-center gap-3 px-4 py-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
              <Palette className="size-4" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <span className="text-sm font-medium">Theme</span>
              <div className="flex gap-0.5 rounded-lg border p-0.5">
                {THEME_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setTheme(opt.value)}
                    className={`flex flex-1 items-center justify-center gap-1 py-1.5 text-xs font-medium transition-colors rounded-md ${
                      theme === opt.value
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:bg-accent'
                    }`}
                  >
                    {opt.icon}
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </SettingsSection>

        <SettingsSection title="Wallet">
          <SettingsItem
            icon={<BookUser className="size-4" />}
            label="Address book"
            onClick={() => {}}
          />
          <SettingsItem
            icon={<Network className="size-4" />}
            label="Custom networks"
            onClick={() => navigateToSelectNetwork()}
          />
          <SettingsItem
            icon={<Network className="size-4" />}
            label="Node setting"
            onClick={() => navigate('network-nodes')}
          />
          <SettingsItem
            icon={<Wallet className="size-4" />}
            label="Wallet management"
            onClick={() => navigate('wallet-list')}
          />
          <SettingsItem
            icon={<HardDrive className="size-4" />}
            label="Backups"
            onClick={() => {}}
          />
        </SettingsSection>

        <SettingsSection title="About">
          <SettingsItem
            icon={<Info className="size-4" />}
            label="About"
            onClick={() => setAboutOpen(true)}
          />
        </SettingsSection>
      </div>

      <Dialog open={currencyOpen} onOpenChange={setCurrencyOpen}>
        <DialogContent className="max-h-[80vh] overflow-hidden p-0">
          <DialogHeader className="px-6 pt-6">
            <DialogTitle>Select Currency</DialogTitle>
          </DialogHeader>
          <div className="max-h-[60vh] overflow-y-auto px-2 pb-4">
            {CURRENCIES.map((c) => (
              <button
                key={c}
                onClick={() => { setCurrency(c); setCurrencyOpen(false); }}
                className="flex w-full items-center justify-between rounded-lg px-4 py-3 text-sm font-medium transition-colors hover:bg-accent/50"
              >
                {c}
                {currency === c && <Check className="size-4 text-primary" />}
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={languageOpen} onOpenChange={setLanguageOpen}>
        <DialogContent className="max-h-[80vh] overflow-hidden p-0">
          <DialogHeader className="px-6 pt-6">
            <DialogTitle>Select Language</DialogTitle>
          </DialogHeader>
          <div className="max-h-[60vh] overflow-y-auto px-2 pb-4">
            {LANGUAGES.map((l) => (
              <button
                key={l}
                onClick={() => { setLanguage(l); setLanguageOpen(false); }}
                className="flex w-full items-center justify-between rounded-lg px-4 py-3 text-sm font-medium transition-colors hover:bg-accent/50"
              >
                {l}
                {language === l && <Check className="size-4 text-primary" />}
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={priceSourceOpen} onOpenChange={setPriceSourceOpen}>
        <DialogContent className="max-h-[80vh] overflow-hidden p-0">
          <DialogHeader className="px-6 pt-6">
            <DialogTitle>Price Source</DialogTitle>
          </DialogHeader>
          <div className="max-h-[60vh] overflow-y-auto px-2 pb-4">
            {PRICE_SOURCE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => {
                  setPriceSource(opt.value);
                  setPriceSourceOpen(false);
                  fetchPrices();
                }}
                className="flex w-full items-center justify-between rounded-lg px-4 py-3 transition-colors hover:bg-accent/50"
              >
                <div className="flex flex-col items-start">
                  <span className="text-sm font-medium">{opt.label}</span>
                  <span className="text-xs text-muted-foreground">{opt.description}</span>
                </div>
                {priceSource === opt.value && <Check className="size-4 text-primary" />}
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={aboutOpen} onOpenChange={setAboutOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>About</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-3 text-sm">
            <div className="flex items-center gap-3">
              <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10">
                <Wallet className="size-6 text-primary" />
              </div>
              <div>
                <p className="font-semibold">Web3 Wallet</p>
                <p className="text-xs text-muted-foreground">Version 1.0.0</p>
              </div>
            </div>
            <p className="text-muted-foreground">
              A multi-chain wallet extension supporting Bitcoin, Ethereum, Solana, TRON, and other EVM-compatible networks.
            </p>
            <div className="flex flex-col gap-1 text-xs text-muted-foreground">
              <p>Built with React, TypeScript & Wallet Core</p>
              <p>Licensed under MIT</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
