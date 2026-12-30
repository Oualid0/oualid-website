import { effect } from '@angular/core';
import { signalStore, withState, withMethods, withHooks, patchState } from '@ngrx/signals';

interface SettingsState {
  language: string;
}

function getStoredLanguage(): string | null {
  return localStorage.getItem('language');
}

const initialState: SettingsState = {
  language: getStoredLanguage() ?? 'DE',
};

export const SettingsStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withMethods((store) => ({
    setLanguage(language: string): void {
      patchState(store, { language });
    },
    toggleLanguage(): void {
      patchState(store, { language: store.language() === 'EN' ? 'DE' : 'EN' });
    },
  })),
  withHooks({
    onInit(store) {
      // The light/dark toggle is gone; drop the value it left behind.
      localStorage.removeItem('darkMode');
      effect(() => {
        localStorage.setItem('language', store.language());
      });
      effect(() => {
        document.documentElement.lang = store.language().toLowerCase();
      });
    },
  })
);
