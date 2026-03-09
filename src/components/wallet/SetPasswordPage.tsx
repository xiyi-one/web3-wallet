import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Shield } from 'lucide-react';
import { setPassword } from '@/core/password';

interface Props {
  onSuccess: () => void;
}

export function SetPasswordPage({ onSuccess }: Props) {
  const [password, setPass] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await setPassword(password);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to set password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex size-full flex-col bg-background text-foreground">
      <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6">
        <div className="flex flex-col items-center gap-2">
          <div className="flex size-16 items-center justify-center rounded-2xl bg-primary/10">
            <Shield className="size-8 text-primary" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">Set Password</h1>
          <p className="text-center text-sm text-muted-foreground">
            Create a password to protect your wallet. You'll need it to unlock and manage wallets.
          </p>
        </div>

        <div className="flex w-full flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="set-password">Password</Label>
            <Input
              id="set-password"
              type="password"
              placeholder="At least 8 characters"
              value={password}
              onChange={(e) => setPass(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="set-confirm">Confirm Password</Label>
            <Input
              id="set-confirm"
              type="password"
              placeholder="Confirm password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </div>
          {error && <p className="text-xs text-destructive">{error}</p>}
        </div>
      </div>

      <div className="border-t px-4 py-3">
        <Button onClick={handleSubmit} disabled={loading} className="w-full">
          {loading ? 'Setting up...' : 'Continue'}
        </Button>
      </div>
    </div>
  );
}
