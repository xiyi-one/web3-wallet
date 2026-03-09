import { ArrowUpRight, ArrowDownLeft, ArrowLeftRight, Shuffle, MoreHorizontal } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export type ShortcutAction = 'send' | 'receive' | 'swap' | 'bridge' | 'more';

interface ShortcutItem {
  icon: LucideIcon;
  label: string;
  action: ShortcutAction;
}

const shortcuts: ShortcutItem[] = [
  { icon: ArrowUpRight, label: 'Send', action: 'send' },
  { icon: ArrowDownLeft, label: 'Receive', action: 'receive' },
  { icon: ArrowLeftRight, label: 'Swap', action: 'swap' },
  { icon: Shuffle, label: 'Bridge', action: 'bridge' },
  { icon: MoreHorizontal, label: 'More', action: 'more' },
];

interface Props {
  onAction?: (action: ShortcutAction) => void;
}

export function WalletShortcuts({ onAction }: Props) {
  return (
    <div className="flex items-center justify-between px-6 py-4">
      {shortcuts.map((item) => (
        <button
          key={item.label}
          onClick={() => onAction?.(item.action)}
          className="flex flex-col items-center gap-1.5 transition-colors"
        >
          <div className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <item.icon className="size-5" />
          </div>
          <span className="text-xs font-medium text-muted-foreground">{item.label}</span>
        </button>
      ))}
    </div>
  );
}
