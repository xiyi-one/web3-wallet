import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  Copy,
  Check,
  BookUser,
} from 'lucide-react';
import { useNavigationStore } from '@/stores/navigation';
import {
  useAddressBookStore,
  type AddressBookEntry,
} from '@/stores/address-book';

type ModalMode = { kind: 'add' } | { kind: 'edit'; entry: AddressBookEntry };

export function AddressBookPage() {
  const navigate = useNavigationStore((s) => s.navigate);
  const { entries, addEntry, updateEntry, removeEntry } = useAddressBookStore();

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<ModalMode>({ kind: 'add' });
  const [address, setAddress] = useState('');
  const [memo, setMemo] = useState('');
  const [formError, setFormError] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const openAdd = () => {
    setModalMode({ kind: 'add' });
    setAddress('');
    setMemo('');
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (entry: AddressBookEntry) => {
    setModalMode({ kind: 'edit', entry });
    setAddress(entry.address);
    setMemo(entry.memo);
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = () => {
    const trimmedAddress = address.trim();
    if (!trimmedAddress) {
      setFormError('Please enter an address');
      return;
    }
    setFormError('');

    if (modalMode.kind === 'add') {
      addEntry(trimmedAddress, memo.trim());
    } else {
      updateEntry(modalMode.entry.id, trimmedAddress, memo.trim());
    }
    setModalOpen(false);
  };

  const handleCopy = async (entry: AddressBookEntry) => {
    await navigator.clipboard.writeText(entry.address);
    setCopiedId(entry.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = (id: string) => {
    removeEntry(id);
    setDeleteConfirmId(null);
  };

  const truncateAddr = (addr: string) =>
    addr.length > 20 ? `${addr.slice(0, 10)}...${addr.slice(-8)}` : addr;

  return (
    <div className="flex size-full flex-col overflow-hidden bg-background text-foreground">
      <header className="flex shrink-0 items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon-sm" onClick={() => navigate('settings')}>
            <ArrowLeft className="size-4" />
          </Button>
          <h1 className="text-base font-semibold">Address Book</h1>
        </div>
        <Button variant="ghost" size="icon-sm" onClick={openAdd}>
          <Plus className="size-4" />
        </Button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto scrollbar-hide">
        {entries.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-6 py-16">
            <div className="flex size-14 items-center justify-center rounded-full bg-muted">
              <BookUser className="size-6 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">No saved addresses</p>
            <Button size="sm" onClick={openAdd}>
              <Plus className="mr-1.5 size-3.5" />
              Add Address
            </Button>
          </div>
        ) : (
          <div className="flex flex-col">
            {entries.map((entry) => (
              <div
                key={entry.id}
                className="group flex items-start gap-3 border-b px-4 py-3 last:border-b-0"
              >
                <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <BookUser className="size-4" />
                </div>

                <div className="min-w-0 flex-1">
                  {entry.memo && (
                    <p className="mb-0.5 text-sm font-medium">{entry.memo}</p>
                  )}
                  <p className="break-all font-mono text-xs text-muted-foreground">
                    {truncateAddr(entry.address)}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-0.5">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => handleCopy(entry)}
                    className="size-7"
                  >
                    {copiedId === entry.id ? (
                      <Check className="size-3.5 text-green-500" />
                    ) : (
                      <Copy className="size-3.5" />
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => openEdit(entry)}
                    className="size-7"
                  >
                    <Pencil className="size-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => setDeleteConfirmId(entry.id)}
                    className="size-7 text-destructive hover:text-destructive"
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit dialog */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {modalMode.kind === 'add' ? 'Add Address' : 'Edit Address'}
            </DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="ab-address">Address</Label>
              <Input
                id="ab-address"
                placeholder="0x... / bc1... / T..."
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="font-mono text-sm"
                autoFocus
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="ab-memo">Memo</Label>
              <Textarea
                id="ab-memo"
                placeholder="Optional note"
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                className="min-h-[60px] text-sm"
                rows={2}
              />
            </div>
            {formError && <p className="text-xs text-destructive">{formError}</p>}
            <Button onClick={handleSave} className="w-full">
              {modalMode.kind === 'add' ? 'Add' : 'Save'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation dialog */}
      <Dialog
        open={deleteConfirmId !== null}
        onOpenChange={(open) => { if (!open) setDeleteConfirmId(null); }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Address</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to remove this address from your address book?
          </p>
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setDeleteConfirmId(null)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              className="flex-1"
              onClick={() => deleteConfirmId && handleDelete(deleteConfirmId)}
            >
              Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
