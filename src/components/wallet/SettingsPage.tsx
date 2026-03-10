import { Button } from '@/components/ui/button';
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
} from 'lucide-react';
import { useNavigationStore } from '@/stores/navigation';
import { useThemeStore, type Theme } from '@/stores/theme';
import { useCurrencyStore } from '@/stores/currency';
import { useLanguageStore } from '@/stores/language';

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

export function SettingsPage() {
  const goHome = useNavigationStore((s) => s.goHome);
  const navigate = useNavigationStore((s) => s.navigate);
  const navigateToSelectNetwork = useNavigationStore((s) => s.navigateToSelectNetwork);
  const { theme, setTheme } = useThemeStore();
  const currency = useCurrencyStore((s) => s.currency);
  const language = useLanguageStore((s) => s.language);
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
            onClick={() => {}}
          />
          <SettingsItem
            icon={<Languages className="size-4" />}
            label="Language"
            value={language}
            onClick={() => {}}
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
            onClick={() => {}}
          />
        </SettingsSection>
      </div>
    </div>
  );
}
