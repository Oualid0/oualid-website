import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ContactComponent } from './contact.component';
import { SettingsStore } from '../../service/settings.store';

describe('ContactComponent', () => {
  let component: ContactComponent;
  let fixture: ComponentFixture<ContactComponent>;
  let store: InstanceType<typeof SettingsStore>;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [ContactComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ContactComponent);
    component = fixture.componentInstance;
    store = TestBed.inject(SettingsStore);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('renders the contact title and description per language', () => {
    store.setLanguage('EN');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('h2')?.textContent?.trim()).toBe('Get in touch');
    expect(fixture.nativeElement.textContent).toContain('Experienced in automotive and finance, open to new industries.');

    store.setLanguage('DE');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('h2')?.textContent?.trim()).toBe('Kontakt aufnehmen');
    expect(fixture.nativeElement.textContent).toContain('Erfahrung in Automotive und Finanzen, offen für neue Branchen.');
  });

  it('has no mailto link: the email stays in the imprint', () => {
    expect(fixture.nativeElement.querySelector('a[href^="mailto:"]')).toBeNull();
  });

  it('shows the LinkedIn and GitHub links with target and safe rel', () => {
    const linkedIn: HTMLAnchorElement | null = fixture.nativeElement.querySelector('a[href*="linkedin.com"]');
    expect(linkedIn?.getAttribute('href')).toBe('https://www.linkedin.com/in/oualid-o-43386b1a3/');
    expect(linkedIn?.getAttribute('target')).toBe('_blank');
    expect(linkedIn?.getAttribute('rel')).toBe('noopener noreferrer');

    const github: HTMLAnchorElement | null = fixture.nativeElement.querySelector('a[href*="github.com"]');
    expect(github?.getAttribute('href')).toBe('https://github.com/Oualid0');
    expect(github?.getAttribute('target')).toBe('_blank');
    expect(github?.getAttribute('rel')).toBe('noopener noreferrer');
  });
});
