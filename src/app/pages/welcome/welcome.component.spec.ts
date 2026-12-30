import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WelcomeComponent } from './welcome.component';
import { SettingsStore } from '../../service/settings.store';

describe('WelcomeComponent', () => {
  let component: WelcomeComponent;
  let fixture: ComponentFixture<WelcomeComponent>;
  let store: InstanceType<typeof SettingsStore>;

  function text(): string {
    return (fixture.nativeElement.textContent as string).replace(/\s+/g, ' ').trim();
  }

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [WelcomeComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WelcomeComponent);
    component = fixture.componentInstance;
    store = TestBed.inject(SettingsStore);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('renders the localized greeting and headline and switches with the language', () => {
    store.setLanguage('EN');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('p')?.textContent?.trim()).toBe("Hi, I'm Oualid");
    expect(fixture.nativeElement.querySelector('h1')?.textContent?.replace(/\s+/g, ' ').trim()).toBe('Senior software developer');

    store.setLanguage('DE');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('p')?.textContent?.trim()).toBe('Hi, ich bin Oualid');
    expect(fixture.nativeElement.querySelector('h1')?.textContent?.replace(/\s+/g, ' ').trim()).toBe('Senior Softwareentwickler');
  });

  it('keeps a single h1 with a line break between the two job lines', () => {
    const headings = fixture.nativeElement.querySelectorAll('h1');
    expect(headings.length).toBe(1);
    expect(headings[0].querySelector('br')).toBeTruthy();
  });

  it('renders the four facts per language', () => {
    store.setLanguage('EN');
    fixture.detectChanges();
    let terms: HTMLElement[] = Array.from(fixture.nativeElement.querySelectorAll('dt'));
    expect(terms.map((term) => term.textContent?.trim())).toEqual(['Backend', 'Frontend', 'Cloud and operations', 'AI agents']);
    expect(fixture.nativeElement.querySelectorAll('dd').length).toBe(4);
    expect(fixture.nativeElement.querySelector('dd')?.textContent?.trim()).toBe('Java, Spring Boot');

    store.setLanguage('DE');
    fixture.detectChanges();
    terms = Array.from(fixture.nativeElement.querySelectorAll('dt'));
    expect(terms.map((term) => term.textContent?.trim())).toEqual(['Backend', 'Frontend', 'Cloud und Betrieb', 'KI-Agenten']);
    expect(fixture.nativeElement.querySelectorAll('dd').length).toBe(4);
  });

  it('shows the description in the current language', () => {
    store.setLanguage('DE');
    fixture.detectChanges();
    expect(text()).toContain('Full Stack mit Java, Spring Boot und Angular.');
    store.setLanguage('EN');
    fixture.detectChanges();
    expect(text()).toContain('Full stack with Java, Spring Boot and Angular.');
  });

  it('has no mailto link: the email stays in the imprint', () => {
    expect(fixture.nativeElement.querySelector('a[href^="mailto:"]')).toBeNull();
    expect(text()).not.toContain('Get in touch');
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
