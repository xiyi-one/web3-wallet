import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const STORAGE_KEY = 'wallet-address-book';

export interface AddressBookEntry {
  id: string;
  address: string;
  memo: string;
  createdAt: number;
}

interface AddressBookState {
  entries: AddressBookEntry[];
  addEntry: (address: string, memo: string) => void;
  updateEntry: (id: string, address: string, memo: string) => void;
  removeEntry: (id: string) => void;
}

export const useAddressBookStore = create<AddressBookState>()(
  persist(
    (set) => ({
      entries: [],

      addEntry: (address, memo) =>
        set((s) => ({
          entries: [
            ...s.entries,
            {
              id: `ab-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
              address,
              memo,
              createdAt: Date.now(),
            },
          ],
        })),

      updateEntry: (id, address, memo) =>
        set((s) => ({
          entries: s.entries.map((e) =>
            e.id === id ? { ...e, address, memo } : e,
          ),
        })),

      removeEntry: (id) =>
        set((s) => ({
          entries: s.entries.filter((e) => e.id !== id),
        })),
    }),
    { name: STORAGE_KEY },
  ),
);
