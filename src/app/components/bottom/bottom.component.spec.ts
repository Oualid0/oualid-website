import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BottomComponent } from './bottom.component';
import { SettingsStore } from '../../service/settings.store';
import config from '../../../assets/strings/config/config.json';

describe('BottomComponent', () => {
  let component: BottomComponent;
  let fixture: ComponentFixture<BottomComponent>;
  let store: InstanceType<typeof SettingsStore>;

  const el = (): HTMLElement => fixture.nativeElement;
  const dialog = (): HTMLDialogElement => el().querySelector('dialog') as HTMLDialogElement;
  const imprintButton = (): HTMLButtonElement => el().querySelector('.page-column button') as HTMLButtonElement;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [BottomComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BottomComponent);
    component = fixture.componentInstance;
    store = TestBed.inject(SettingsStore);
    fixture.detectChanges();
  });

  afterEach(() => {
    if (dialog()?.open) {
      dialog().close();
    }
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('exposes the app metadata from config', () => {
    expect(component.appVersion).toBe(config.appVersion);
    expect(component.appAuthor).toBe(config.appAuthor);
    expect(component.appYear).toBe(config.appYear);
  });

  it('renders the copyright line with the author and the version', () => {
    const text = el().querySelector('p')?.textContent?.replace(/\s+/g, ' ').trim();
    expect(text).toBe(`© ${config.appYear} ${config.appAuthor} · v${config.appVersion}`);
  });

  it('labels the imprint button in the current language', () => {
    expect(imprintButton().textContent?.trim()).toBe('Impressum');
    store.setLanguage('EN');
    fixture.detectChanges();
    expect(imprintButton().textContent?.trim()).toBe('Imprint');
  });

  it('opens the imprint dialog from the button and closes it with its button', () => {
    expect(dialog().open).toBeFalse();
    imprintButton().click();
    expect(dialog().open).toBeTrue();
    const close = dialog().querySelector('button') as HTMLButtonElement;
    close.click();
    expect(dialog().open).toBeFalse();
  });

  it('labels the dialog with the imprint heading', () => {
    const heading = dialog().querySelector('h2') as HTMLElement;
    expect(dialog().getAttribute('aria-labelledby')).toBe(heading.id);
    expect(heading.textContent).toContain('Impressum');
  });

  it('closes the dialog on a click outside its box, but not on a click inside', () => {
    imprintButton().click();
    const box = dialog().getBoundingClientRect();
    dialog().dispatchEvent(new MouseEvent('click', {
      bubbles: true,
      clientX: box.left + box.width / 2,
      clientY: box.top + box.height / 2,
    }));
    expect(dialog().open).toBeTrue();
    dialog().dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: -10, clientY: -10 }));
    expect(dialog().open).toBeFalse();
  });
});
