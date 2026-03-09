import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Theme = 'light' | 'dark' | 'system';

const THEME_STORAGE_KEY = 'wallet-theme';

export function applyTheme(value: Theme) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (value === 'system') {
    const dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    root.classList.toggle('dark', dark);
  } else {
    root.classList.toggle('dark', value === 'dark');
  }
}

function setupSystemListener() {
  if (typeof window === 'undefined') return;
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (useThemeStore.getState().theme === 'system') applyTheme('system');
  });
}

export const useThemeStore = create<{ theme: Theme; setTheme: (t: Theme) => void }>()(
  persist(
    (set) => ({
      theme: 'system',
      setTheme: (theme) => {
        set({ theme });
        applyTheme(theme);
      },
  }),
  { name: THEME_STORAGE_KEY },
  ),
);

setupSystemListener();
