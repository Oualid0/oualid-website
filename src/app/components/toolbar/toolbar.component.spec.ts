import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ToolbarComponent } from './toolbar.component';
import { SettingsStore } from '../../service/settings.store';

describe('ToolbarComponent', () => {
  let component: ToolbarComponent;
  let fixture: ComponentFixture<ToolbarComponent>;
  let store: InstanceType<typeof SettingsStore>;

  const buttons = (): HTMLButtonElement[] =>
    Array.from(fixture.nativeElement.querySelectorAll('button'));

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [ToolbarComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ToolbarComponent);
    component = fixture.componentInstance;
    store = TestBed.inject(SettingsStore);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('toggleDarkMode delegates to the store', () => {
    const initial = store.darkMode();
    component.toggleDarkMode();
    expect(store.darkMode()).toBe(!initial);
  });

  it('toggleLanguage delegates to the store', () => {
    store.setLanguage('EN');
    component.toggleLanguage();
    expect(store.language()).toBe('DE');
  });

  it('exposes localized text that follows the language', () => {
    store.setLanguage('EN');
    expect(component.text()['wButton']).toBe('Welcome');
    store.setLanguage('DE');
    expect(component.text()['wButton']).toBe('Willkommen');
  });

  it('labels the language button in the active language', () => {
    store.setLanguage('EN');
    fixture.detectChanges();
    expect(buttons()[0].getAttribute('aria-label')).toBe('Switch language, current: EN');

    store.setLanguage('DE');
    fixture.detectChanges();
    expect(buttons()[0].getAttribute('aria-label')).toBe('Sprache wechseln, aktuell: DE');
  });

  it('labels the theme button with the mode it switches to, per language', () => {
    store.setDarkMode(true);
    store.setLanguage('EN');
    fixture.detectChanges();
    expect(buttons()[1].getAttribute('aria-label')).toBe('Switch to light mode');

    store.setLanguage('DE');
    fixture.detectChanges();
    expect(buttons()[1].getAttribute('aria-label')).toBe('Zu hellem Modus wechseln');

    store.setDarkMode(false);
    store.setLanguage('EN');
    fixture.detectChanges();
    expect(buttons()[1].getAttribute('aria-label')).toBe('Switch to dark mode');

    store.setLanguage('DE');
    fixture.detectChanges();
    expect(buttons()[1].getAttribute('aria-label')).toBe('Zu dunklem Modus wechseln');
  });

  it('renders every toolbar button with type="button"', () => {
    expect(buttons().length).toBe(2);
    buttons().forEach((button) => expect(button.getAttribute('type')).toBe('button'));
  });
});
