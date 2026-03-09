import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { KeyRound, ArrowLeft } from 'lucide-react';
import { resetPassword } from '@/core/messaging/client';
import { useNavigationStore } from '@/stores/navigation';
import { useWalletStore } from '@/stores/wallet';

export function PasswordResetPage() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigationStore((s) => s.navigate);
  const loadActiveWallet = useWalletStore((s) => s.loadActiveWallet);

  const handleSubmit = async () => {
    if (!currentPassword) {
      setError('Please enter your current password');
      return;
    }
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match');
      return;
    }
    if (currentPassword === newPassword) {
      setError('New password must be different from current password');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await resetPassword(currentPassword, newPassword);
      await loadActiveWallet();
      navigate('settings');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Password reset failed');
    } finally {
      setLoading(false);
    }
  };

  const goBack = () => navigate('settings');

  return (
    <div className="flex size-full flex-col bg-background text-foreground">
      <header className="flex shrink-0 items-center gap-3 px-4 py-3">
        <Button variant="ghost" size="icon-sm" onClick={goBack}>
          <ArrowLeft className="size-4" />
        </Button>
        <h1 className="text-base font-semibold">Password reset</h1>
      </header>

      <div className="flex flex-1 flex-col gap-6 px-6 py-4">
        <div className="flex flex-col items-center gap-2">
          <div className="flex size-16 items-center justify-center rounded-2xl bg-primary/10">
            <KeyRound className="size-8 text-primary" />
          </div>
          <p className="text-center text-sm text-muted-foreground">
            Enter your current password and choose a new one. All wallets will be re-encrypted.
          </p>
        </div>

        <div className="flex w-full flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="current-password">Current password</Label>
            <Input
              id="current-password"
              type="password"
              placeholder="Enter current password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="new-password">New password</Label>
            <Input
              id="new-password"
              type="password"
              placeholder="At least 8 characters"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="confirm-password">Confirm new password</Label>
            <Input
              id="confirm-password"
              type="password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
          {error && <p className="text-xs text-destructive">{error}</p>}
        </div>
      </div>

      <div className="border-t px-4 py-3">
        <Button onClick={handleSubmit} disabled={loading} className="w-full">
          {loading ? 'Resetting...' : 'Reset password'}
        </Button>
      </div>
    </div>
  );
}
