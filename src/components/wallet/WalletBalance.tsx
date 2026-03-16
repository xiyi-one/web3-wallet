import { usePriceStore } from '@/stores/price';
import { useCurrencyStore } from '@/stores/currency';

const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: '$', EUR: '€', GBP: '£', JPY: '¥', KRW: '₩',
  CNY: '¥', INR: '₹', AUD: 'A$', CAD: 'C$', CHF: 'CHF ',
  HKD: 'HK$', SGD: 'S$',
};

export function WalletBalance() {
  const totalBalance = usePriceStore((s) => s.totalBalance);
  const currency = useCurrencyStore((s) => s.currency);
  const sym = CURRENCY_SYMBOLS[currency] ?? '$';
  const display = `${sym}${totalBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <div className="flex flex-col items-center gap-1 py-4">
      <p className="text-3xl font-bold tracking-tight">{display}</p>
      <p className="text-sm text-muted-foreground">Total Balance</p>
    </div>
  );
}
