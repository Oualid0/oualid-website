import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SocialLinksComponent } from './social-links.component';
import { SettingsStore } from '../../service/settings.store';

describe('SocialLinksComponent', () => {
  let fixture: ComponentFixture<SocialLinksComponent>;
  let store: InstanceType<typeof SettingsStore>;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [SocialLinksComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SocialLinksComponent);
    store = TestBed.inject(SettingsStore);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('renders the LinkedIn and GitHub labels per language', () => {
    store.setLanguage('EN');
    fixture.detectChanges();
    let links: HTMLAnchorElement[] = Array.from(fixture.nativeElement.querySelectorAll('a'));
    expect(links.map((link) => link.textContent?.trim())).toEqual(['Message me on LinkedIn', 'GitHub']);

    store.setLanguage('DE');
    fixture.detectChanges();
    links = Array.from(fixture.nativeElement.querySelectorAll('a'));
    expect(links.map((link) => link.textContent?.trim())).toEqual(['Auf LinkedIn schreiben', 'GitHub']);
  });

  it('opens both links in a new tab with safe rel', () => {
    const links: HTMLAnchorElement[] = Array.from(fixture.nativeElement.querySelectorAll('a'));
    expect(links.length).toBe(2);
    links.forEach((link) => {
      expect(link.getAttribute('href')).toBeTruthy();
      expect(link.getAttribute('target')).toBe('_blank');
      expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    });
  });

  it('marks the icons as decorative', () => {
    const icons: SVGElement[] = Array.from(fixture.nativeElement.querySelectorAll('svg'));
    expect(icons.length).toBe(2);
    icons.forEach((icon) => expect(icon.getAttribute('aria-hidden')).toBe('true'));
  });
});
