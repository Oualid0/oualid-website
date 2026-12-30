import { TestBed } from '@angular/core/testing';

import { SettingsStore } from './settings.store';

describe('SettingsStore', () => {
  let store: InstanceType<typeof SettingsStore>;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    store = TestBed.inject(SettingsStore);
  });

  it('should be created', () => {
    expect(store).toBeTruthy();
  });

  it('should toggle language between EN and DE', () => {
    store.setLanguage('EN');
    store.toggleLanguage();
    expect(store.language()).toBe('DE');
    store.toggleLanguage();
    expect(store.language()).toBe('EN');
  });

  it('persists the selected language', () => {
    store.setLanguage('EN');
    TestBed.tick();
    expect(localStorage.getItem('language')).toBe('EN');
  });

  it('removes the dark mode value left over from the former toggle', () => {
    localStorage.setItem('darkMode', 'false');
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    TestBed.inject(SettingsStore);
    expect(localStorage.getItem('darkMode')).toBeNull();
  });

  it('sets the html lang attribute to the initial language', () => {
    TestBed.tick();
    expect(document.documentElement.lang).toBe(store.language().toLowerCase());
  });

  it('updates the html lang attribute when the language is toggled', () => {
    store.setLanguage('EN');
    TestBed.tick();
    expect(document.documentElement.lang).toBe('en');

    store.toggleLanguage();
    TestBed.tick();
    expect(document.documentElement.lang).toBe('de');

    store.toggleLanguage();
    TestBed.tick();
    expect(document.documentElement.lang).toBe('en');
  });
});
