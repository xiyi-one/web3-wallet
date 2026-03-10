import { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { CHAIN_CONFIGS, CHAIN_IDS } from '@/core/chains/types';
import * as evmProvider from '@/core/chains/evm/provider';
import * as tronProvider from '@/core/chains/tron/provider';
import { useNavigationStore } from '@/stores/navigation';
import { useWalletStore } from '@/stores/wallet';

const STABLE_COLORS: Record<string, string> = {
  USDC: '#2775CA',
  USDT: '#26A17B',
};

export function SendPage() {
  const { sendContext, navigate, navigateToSendConfirm, sendReturnPage } = useNavigationStore();
  const wallet = useWalletStore((s) => s.activeWallet);
  const [toAddress, setToAddress] = useState(sendContext?.toAddress ?? '');
  const [amount, setAmount] = useState(sendContext?.amount ?? '');
  const [balance, setBalance] = useState<string | null>(null);
  const [loadingBalance, setLoadingBalance] = useState(true);
  const [error, setError] = useState('');

  const chainConfig = sendContext ? CHAIN_CONFIGS[sendContext.chainId] : null;

  const walletAddress = useMemo(() => {
    if (!wallet) return '';
    if (sendContext?.chainId === CHAIN_IDS.TRON) {
      const tronAccount = wallet.accounts?.find((a) => a.address.startsWith('T'));
      if (tronAccount) return tronAccount.address;
    }
    const acct = wallet.accounts?.find((a) => a.coin === 60);
    return acct?.address ?? wallet.accounts?.[0]?.address ?? '';
  }, [wallet, sendContext]);

  useEffect(() => {
    if (!sendContext || !walletAddress || !chainConfig) return;
    let cancelled = false;
    setLoadingBalance(true);

    async function fetchBalance() {
      try {
        let bal: string;
        if (sendContext!.isNative) {
          if (sendContext!.chainId === CHAIN_IDS.TRON) {
            bal = await tronProvider.getBalance(walletAddress, chainConfig!.rpcUrl);
          } else {
            bal = await evmProvider.getBalance(walletAddress, chainConfig!.rpcUrl);
          }
        } else {
          bal = await evmProvider.getErc20Balance(
            sendContext!.tokenAddress!,
            walletAddress,
            sendContext!.decimals,
            chainConfig!.rpcUrl,
          );
        }
        if (!cancelled) setBalance(bal);
      } catch {
        if (!cancelled) setBalance('0');
      } finally {
        if (!cancelled) setLoadingBalance(false);
      }
    }

    fetchBalance();
    return () => { cancelled = true; };
  }, [sendContext, walletAddress, chainConfig]);

  if (!sendContext || !chainConfig) {
    return null;
  }

  const iconColor = sendContext.isNative
    ? chainConfig.color
    : STABLE_COLORS[sendContext.symbol] ?? chainConfig.color;

  const handleMax = () => {
    if (balance) setAmount(balance);
  };

  const handleNext = () => {
    if (!toAddress.trim()) {
      setError('Please enter an address');
      return;
    }
    if (!amount.trim() || Number(amount) <= 0) {
      setError('Please enter a valid amount');
      return;
    }
    if (balance && Number(amount) > Number(balance)) {
      setError('Insufficient balance');
      return;
    }
    setError('');
    navigateToSendConfirm({
      ...sendContext,
      toAddress: toAddress.trim(),
      amount: amount.trim(),
      balance: balance ?? '0',
    });
  };

  const handleBack = () => {
    navigate(sendReturnPage);
  };

  return (
    <div className="flex size-full flex-col bg-background text-foreground">
      <header className="flex items-center gap-3 px-4 py-3">
        <Button variant="ghost" size="icon-sm" onClick={handleBack}>
          <ArrowLeft className="size-4" />
        </Button>
        <h1 className="text-base font-semibold">Send</h1>
      </header>

      <div className="flex items-center gap-3 px-4 pb-4">
        <Avatar className="size-9">
          <AvatarFallback
            className="text-xs font-semibold text-white"
            style={{ backgroundColor: iconColor }}
          >
            {sendContext.symbol.slice(0, 3)}
          </AvatarFallback>
        </Avatar>
        <div className="flex flex-col">
          <span className="text-sm font-medium">{sendContext.symbol}</span>
          <span className="text-xs text-muted-foreground">{chainConfig.name}</span>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-4 px-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="send-to">To Address</Label>
          <Input
            id="send-to"
            placeholder="0x..."
            value={toAddress}
            onChange={(e) => setToAddress(e.target.value)}
            className="font-mono text-sm"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="send-amount">Amount</Label>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span>Balance:</span>
              {loadingBalance ? (
                <Loader2 className="size-3 animate-spin" />
              ) : (
                <span className="font-medium text-foreground">
                  {Number(balance ?? 0).toFixed(6)} {sendContext.symbol}
                </span>
              )}
            </div>
          </div>
          <div className="relative">
            <Input
              id="send-amount"
              type="number"
              placeholder="0.0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="pr-16 text-sm"
              step="any"
            />
            <Button
              variant="ghost"
              size="sm"
              onClick={handleMax}
              disabled={loadingBalance}
              className="absolute right-1 top-1/2 -translate-y-1/2 h-7 px-2 text-xs font-semibold text-primary"
            >
              MAX
            </Button>
          </div>
        </div>

        {error && <p className="text-xs text-destructive">{error}</p>}
      </div>

      <div className="border-t px-4 py-3">
        <Button onClick={handleNext} className="w-full" disabled={loadingBalance}>
          Next
        </Button>
      </div>
    </div>
  );
}
