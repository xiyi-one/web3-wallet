import { ArrowUpRight, ArrowDownLeft, ArrowLeftRight, MoreHorizontal } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface ShortcutItemProps {
  icon: LucideIcon;
  label: string;
  onClick?: () => void;
}

function ShortcutItem({ icon: Icon, label, onClick }: ShortcutItemProps) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center gap-1.5 transition-colors hover:text-primary"
    >
      <div className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
        <Icon className="size-4" />
      </div>
      <span className="text-xs font-medium">{label}</span>
    </button>
  );
}

export function Shortcuts() {
  return (
    <div className="flex items-center justify-center gap-6 px-4 py-2">
      <ShortcutItem icon={ArrowUpRight} label="Send" />
      <ShortcutItem icon={ArrowDownLeft} label="Receive" />
      <ShortcutItem icon={ArrowLeftRight} label="Swap" />
      <ShortcutItem icon={MoreHorizontal} label="More" />
    </div>
  );
}
