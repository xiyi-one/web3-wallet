import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const LANGUAGE_STORAGE_KEY = 'wallet-language';

export const useLanguageStore = create<{
  language: string;
  setLanguage: (l: string) => void;
}>()(
  persist(
    (set) => ({
      language: 'English',
      setLanguage: (language) => set({ language }),
    }),
    { name: LANGUAGE_STORAGE_KEY },
  ),
);
