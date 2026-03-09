import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Lock } from 'lucide-react';
import { verifyPassword } from '@/core/password';

interface Props {
  onSuccess: () => void;
}

export function UnlockPage({ onSuccess }: Props) {
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleUnlock = async () => {
    if (!password) {
      setError('Please enter your password');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const valid = await verifyPassword(password);
      if (valid) {
        onSuccess();
      } else {
        setError('Incorrect password');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleUnlock();
  };

  return (
    <div className="flex size-full flex-col bg-background text-foreground">
      <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6">
        <div className="flex flex-col items-center gap-2">
          <div className="flex size-16 items-center justify-center rounded-2xl bg-primary/10">
            <Lock className="size-8 text-primary" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">Web3 Wallet</h1>
          <p className="text-center text-sm text-muted-foreground">
            Enter your password to unlock
          </p>
        </div>

        <div className="flex w-full flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="unlock-password">Password</Label>
            <Input
              id="unlock-password"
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
      </div>

      <div className="border-t px-4 py-3">
        <Button onClick={handleUnlock} disabled={loading} className="w-full">
          {loading ? 'Unlocking...' : 'Unlock'}
        </Button>
      </div>
    </div>
  );
}
