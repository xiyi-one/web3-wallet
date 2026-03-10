import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useRpcNodesStore } from '@/stores/rpc-nodes';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  chainId: string;
  onSuccess: () => void;
}

export function AddCustomNodeDialog({ open, onOpenChange, chainId, onSuccess }: Props) {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const addCustomNode = useRpcNodesStore((s) => s.addCustomNode);
  const customNodes = useRpcNodesStore((s) => s.customNodes);

  const reset = () => {
    setUrl('');
    setError('');
  };

  useEffect(() => {
    if (open) {
      const count = (customNodes[chainId] ?? []).length + 1;
      setName(`Custom-${count}`);
      setUrl('');
      setError('');
    }
  }, [open, chainId, customNodes]);

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setUrl(text);
    } catch {
      setError('Failed to paste');
    }
  };

  const handleConfirm = () => {
    const trimmedUrl = url.trim();
    if (!trimmedUrl) {
      setError('Please enter the node URL');
      return;
    }
    try {
      new URL(trimmedUrl);
    } catch {
      setError('Invalid URL format');
      return;
    }
    setError('');
    setLoading(true);
    try {
      addCustomNode(chainId, {
        name: name.trim() || `Custom-${Date.now().toString().slice(-2)}`,
        url: trimmedUrl,
      });
      reset();
      onOpenChange(false);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add node');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenChange = (value: boolean) => {
    if (!value) reset();
    onOpenChange(value);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-[340px]">
        <DialogHeader>
          <DialogTitle className="text-center">Add Custom Node</DialogTitle>
        </DialogHeader>

        <div className="rounded-lg bg-orange-500/10 px-3 py-2.5 text-xs text-orange-700 dark:text-orange-400">
          <p className="font-medium">Security Reminder:</p>
          <p className="mt-1">
            * Please add only secure and trusted nodes. Connecting to malicious nodes
            may lead to asset loss!
          </p>
          <a
            href="#"
            className="mt-1 block text-primary underline hover:no-underline"
            onClick={(e) => e.preventDefault()}
          >
            * How to safely use custom nodes &gt;
          </a>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="node-name">Node Name</Label>
            <Input
              id="node-name"
              placeholder="Custom-14"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="node-url">Node URL</Label>
            <div className="relative">
              <Input
                id="node-url"
                placeholder="Please enter the node url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="pr-14"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-1 top-1/2 -translate-y-1/2 h-7 px-2 text-xs"
                onClick={handlePaste}
              >
                Paste
              </Button>
            </div>
          </div>
          {error && <p className="text-xs text-destructive">{error}</p>}
        </div>

        <Button
          onClick={handleConfirm}
          disabled={loading}
          className="w-full bg-primary/90 hover:bg-primary"
        >
          {loading ? 'Adding...' : 'Confirm To Add'}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
