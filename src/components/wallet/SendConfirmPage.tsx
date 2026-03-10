import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { formatEther, parseEther, parseUnits } from 'viem';
import { CHAIN_CONFIGS, CHAIN_IDS } from '@/core/chains/types';
import * as evmProvider from '@/core/chains/evm/provider';
import * as evmSigner from '@/core/chains/evm/signer';
import { getWalletCore } from '@/core/wasm';
import { getKeyStore } from '@/core/keystore';
import { verifyPassword } from '@/core/password';
import { sendTransaction as coreSendTransaction } from '@/core/transaction';
import { useNavigationStore } from '@/stores/navigation';
import { useWalletStore } from '@/stores/wallet';

type Step = 'review' | 'auth' | 'sending' | 'success' | 'error';

export function SendConfirmPage() {
  const { sendContext, navigate, goHome } = useNavigationStore();
  const wallet = useWalletStore((s) => s.activeWallet);

  const [step, setStep] = useState<Step>('review');
  const [gasPrice, setGasPrice] = useState<bigint | null>(null);
  const [gasLimit, setGasLimit] = useState<bigint | null>(null);
  const [nonce, setNonce] = useState<number | null>(null);
  const [loadingGas, setLoadingGas] = useState(true);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [txHash, setTxHash] = useState('');
  const [txError, setTxError] = useState('');

  const chainConfig = sendContext ? CHAIN_CONFIGS[sendContext.chainId] : null;

  const walletAddress = (() => {
    if (!wallet) return '';
    if (sendContext?.chainId === CHAIN_IDS.TRON) {
      const tronAccount = wallet.accounts?.find((a) => a.address.startsWith('T'));
      if (tronAccount) return tronAccount.address;
    }
    const acct = wallet.accounts?.find((a) => a.coin === 60);
    return acct?.address ?? wallet.accounts?.[0]?.address ?? '';
  })();

  const estimateGasAndFees = useCallback(async () => {
    if (!sendContext || !chainConfig || !walletAddress) return;
    if (sendContext.chainId === CHAIN_IDS.TRON) {
      // TRON uses bandwidth/energy model; we don't estimate gas here.
      setGasPrice(null);
      setGasLimit(null);
      setNonce(null);
      setLoadingGas(false);
      return;
    }
    setLoadingGas(true);
    try {
      let data: string | undefined;
      let toAddr = sendContext.toAddress!;
      let value = 0n;

      if (sendContext.isNative) {
        value = parseEther(sendContext.amount!);
      } else {
        data = evmProvider.encodeErc20Transfer(
          sendContext.toAddress!,
          sendContext.amount!,
          sendContext.decimals,
        );
        toAddr = sendContext.tokenAddress!;
      }

      const [gp, gl, n] = await Promise.all([
        evmProvider.getGasPrice(chainConfig.rpcUrl),
        evmProvider.estimateGas(
          { from: walletAddress, to: toAddr, value, data },
          chainConfig.rpcUrl,
        ),
        evmProvider.getNonce(walletAddress, chainConfig.rpcUrl),
      ]);

      setGasPrice(gp);
      setGasLimit(gl);
      setNonce(n);
    } catch {
      setGasPrice(0n);
      setGasLimit(21000n);
      setNonce(0);
    } finally {
      setLoadingGas(false);
    }
  }, [sendContext, chainConfig, walletAddress]);

  useEffect(() => {
    estimateGasAndFees();
  }, [estimateGasAndFees]);

  if (!sendContext || !chainConfig) return null;

  const gasFee =
    gasPrice !== null && gasLimit !== null
      ? formatEther(gasPrice * gasLimit)
      : '--';

  const nativeSymbol = chainConfig.symbol;

  const handleConfirm = () => {
    setStep('auth');
  };

  const handleAuth = async () => {
    if (!password) return;
    setAuthError('');
    setAuthLoading(true);
    try {
      const valid = await verifyPassword(password);
      if (!valid) {
        setAuthError('Incorrect password');
        setAuthLoading(false);
        return;
      }
      await broadcastTx();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Auth failed');
      setAuthLoading(false);
    }
  };

  const broadcastTx = async () => {
    setStep('sending');
    try {
      if (sendContext.chainId === CHAIN_IDS.TRON) {
        const result = await coreSendTransaction({
          walletId: wallet!.id,
          password,
          chainId: sendContext.chainId,
          toAddress: sendContext.toAddress!,
          amount: sendContext.amount!,
        });
        setTxHash(result.txHash);
      } else {
        const core = await getWalletCore();
        const keystore = await getKeyStore();
        const storedWallet = await keystore.load(wallet!.id);
        const account = storedWallet.activeAccounts.find(
          (a) => a.coin === core.CoinType.ethereum.value,
        );
        if (!account) throw new Error('No EVM account found');

        const privateKey = await keystore.getKey(wallet!.id, password, account);
        const privateKeyBytes = privateKey.data();

        let data: string | undefined;
        let toAddr = sendContext.toAddress!;

        if (!sendContext.isNative) {
          data = evmProvider.encodeErc20Transfer(
            sendContext.toAddress!,
            sendContext.amount!,
            sendContext.decimals,
          );
          toAddr = sendContext.tokenAddress!;
        }

        const signedTx = evmSigner.signTransaction(
          core,
          {
            toAddress: toAddr,
            amount: sendContext.isNative ? sendContext.amount! : '0',
            chainId: chainConfig.chainId,
            nonce: nonce!,
            gasPrice: gasPrice!,
            gasLimit: gasLimit!,
            data,
          },
          privateKeyBytes,
        );

        privateKey.delete();

        const hash = await evmProvider.broadcastTransaction(signedTx, chainConfig.rpcUrl);
        setTxHash(hash);
      }
      setStep('success');
    } catch (err) {
      setTxError(err instanceof Error ? err.message : 'Transaction failed');
      setStep('error');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleAuth();
  };

  if (step === 'auth') {
    return (
      <div className="flex size-full flex-col bg-background text-foreground">
        <header className="flex items-center gap-3 px-4 py-3">
          <Button variant="ghost" size="icon-sm" onClick={() => setStep('review')}>
            <ArrowLeft className="size-4" />
          </Button>
          <h1 className="text-base font-semibold">Verify Password</h1>
        </header>

        <div className="flex flex-1 flex-col gap-4 px-4 pt-2">
          <p className="text-sm text-muted-foreground">
            Enter your password to authorize this transaction.
          </p>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="tx-password">Password</Label>
            <Input
              id="tx-password"
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={handleKeyDown}
              autoFocus
            />
          </div>
          {authError && <p className="text-xs text-destructive">{authError}</p>}
        </div>

        <div className="border-t px-4 py-3">
          <Button onClick={handleAuth} disabled={authLoading || !password} className="w-full">
            {authLoading ? 'Verifying...' : 'Confirm & Send'}
          </Button>
        </div>
      </div>
    );
  }

  if (step === 'sending') {
    return (
      <div className="flex size-full flex-col items-center justify-center gap-4 bg-background text-foreground">
        <Loader2 className="size-10 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Broadcasting transaction...</p>
      </div>
    );
  }

  if (step === 'success') {
    return (
      <div className="flex size-full flex-col bg-background text-foreground">
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6">
          <CheckCircle2 className="size-16 text-green-500" />
          <h2 className="text-lg font-semibold">Transaction Sent</h2>
          <p className="text-center text-sm text-muted-foreground">
            Your transaction has been broadcast to the network.
          </p>
          {txHash && (
            <p className="break-all rounded-lg bg-muted px-3 py-2 text-center font-mono text-xs text-muted-foreground">
              {txHash}
            </p>
          )}
        </div>
        <div className="border-t px-4 py-3">
          <Button onClick={goHome} className="w-full">
            Done
          </Button>
        </div>
      </div>
    );
  }

  if (step === 'error') {
    return (
      <div className="flex size-full flex-col bg-background text-foreground">
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6">
          <XCircle className="size-16 text-destructive" />
          <h2 className="text-lg font-semibold">Transaction Failed</h2>
          <p className="text-center text-sm text-muted-foreground">{txError}</p>
        </div>
        <div className="flex flex-col gap-2 border-t px-4 py-3">
          <Button onClick={() => setStep('review')} className="w-full">
            Try Again
          </Button>
          <Button variant="outline" onClick={goHome} className="w-full">
            Go Home
          </Button>
        </div>
      </div>
    );
  }

  const truncateAddr = (addr: string) =>
    addr ? `${addr.slice(0, 8)}...${addr.slice(-6)}` : '--';

  return (
    <div className="flex size-full flex-col bg-background text-foreground">
      <header className="flex items-center gap-3 px-4 py-3">
        <Button variant="ghost" size="icon-sm" onClick={() => navigate('send')}>
          <ArrowLeft className="size-4" />
        </Button>
        <h1 className="text-base font-semibold">Confirm Transaction</h1>
      </header>

      <div className="flex flex-1 flex-col gap-4 px-4">
        <div className="flex flex-col items-center gap-1 rounded-xl border p-5">
          <p className="text-xs text-muted-foreground">Sending</p>
          <p className="text-3xl font-bold tracking-tight">
            {sendContext.amount} {sendContext.symbol}
          </p>
          <p className="text-sm text-muted-foreground">{chainConfig.name}</p>
        </div>

        <div className="flex flex-col gap-3 rounded-xl border p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">From</span>
            <span className="font-mono text-sm">{truncateAddr(walletAddress)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">To</span>
            <span className="font-mono text-sm">{truncateAddr(sendContext.toAddress!)}</span>
          </div>
          <div className="h-px bg-border" />
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Gas Fee</span>
            {loadingGas ? (
              <Loader2 className="size-4 animate-spin text-muted-foreground" />
            ) : (
              <span className="text-sm font-medium">
                {Number(gasFee).toFixed(8)} {nativeSymbol}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex gap-3 border-t px-4 py-3">
        <Button variant="outline" className="flex-1" onClick={() => navigate('send')}>
          Cancel
        </Button>
        <Button className="flex-1" onClick={handleConfirm} disabled={loadingGas}>
          Confirm
        </Button>
      </div>
    </div>
  );
}
