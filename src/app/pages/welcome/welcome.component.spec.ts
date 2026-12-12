import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WelcomeComponent } from './welcome.component';
import { SettingsStore } from '../../service/settings.store';

describe('WelcomeComponent', () => {
  let component: WelcomeComponent;
  let fixture: ComponentFixture<WelcomeComponent>;
  let store: InstanceType<typeof SettingsStore>;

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

  it('renders the localized greeting and switches with the language', () => {
    store.setLanguage('EN');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain("Hi, I'm Oualid");

    store.setLanguage('DE');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Hi, ich bin Oualid');
  });

  it('renders the facts line directly under the H1 in both languages', () => {
    store.setLanguage('EN');
    fixture.detectChanges();
    let facts: HTMLElement | null = fixture.nativeElement.querySelector('h1 + p');
    expect(facts?.textContent?.trim()).toBe('Java · Angular · AWS · AI — 8+ years experience');

    store.setLanguage('DE');
    fixture.detectChanges();
    facts = fixture.nativeElement.querySelector('h1 + p');
    expect(facts?.textContent?.trim()).toBe('Java · Angular · AWS · AI — 8+ Jahre Erfahrung');
  });

  it('hides the contact CTA', () => {
    store.setLanguage('EN');
    fixture.detectChanges();
    expect(component.showContact).toBeFalse();
    expect(fixture.nativeElement.querySelector('a[href^="mailto:"]')).toBeNull();
    expect(fixture.nativeElement.textContent).not.toContain('Get in touch');
  });

  it('shows the LinkedIn and GitHub links with safe rel attributes', () => {
    const linkedIn: HTMLAnchorElement | null =
      fixture.nativeElement.querySelector('a[href*="linkedin.com"]');
    expect(linkedIn).toBeTruthy();
    expect(linkedIn!.getAttribute('rel')).toBe('noopener noreferrer');
    expect(linkedIn!.getAttribute('aria-label')).toBe('LinkedIn');

    const github: HTMLAnchorElement | null =
      fixture.nativeElement.querySelector('a[href*="github.com"]');
    expect(github).toBeTruthy();
    expect(github!.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('renders the social icons as inline SVGs instead of Font Awesome', () => {
    expect(fixture.nativeElement.querySelector('i')).toBeNull();

    const icons = fixture.nativeElement.querySelectorAll('a[href*="github.com"] svg, a[href*="linkedin.com"] svg');
    expect(icons.length).toBe(2);
    icons.forEach((icon: SVGElement) => {
      expect(icon.getAttribute('fill')).toBe('currentColor');
      expect(icon.getAttribute('aria-hidden')).toBe('true');
    });
  });
});
