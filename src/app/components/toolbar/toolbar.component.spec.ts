import { ComponentFixture, TestBed } from '@angular/core/testing';

import { activeSection, SectionId, ToolbarComponent } from './toolbar.component';
import { SettingsStore } from '../../service/settings.store';

const TALL_VIEWPORT: Record<SectionId, number> = {
  experience: -900,
  projects: 20,
  technologies: 500,
  contact: 1200,
};

describe('activeSection', () => {
  it('marks the last section whose top is above the line below the toolbar', () => {
    expect(activeSection({ experience: 50, projects: 100, technologies: 300, contact: 900 }, false)).toBe('projects');
  });

  it('counts a top exactly at the 120px line as reached', () => {
    expect(activeSection({ experience: 120, projects: 121, technologies: 900, contact: 1200 }, false)).toBe('experience');
  });

  it('marks nothing while the first section is still below the line', () => {
    expect(activeSection({ experience: 300, projects: 600, technologies: 900, contact: 1200 }, false)).toBeNull();
  });

  it('marks projects on a tall viewport, not technologies', () => {
    expect(activeSection(TALL_VIEWPORT, false)).toBe('projects');
  });

  it('marks contact at the bottom of the page', () => {
    expect(activeSection(TALL_VIEWPORT, true)).toBe('contact');
  });
});

describe('ToolbarComponent', () => {
  let fixture: ComponentFixture<ToolbarComponent>;
  let store: InstanceType<typeof SettingsStore>;
  let sections: HTMLElement[];

  const links = (): HTMLAnchorElement[] =>
    Array.from(fixture.nativeElement.querySelectorAll('nav a'));
  const languageButton = (): HTMLButtonElement => fixture.nativeElement.querySelector('button');
  const activeLinkText = (): string | undefined =>
    fixture.nativeElement.querySelector('nav a[aria-current="true"]')?.textContent.trim();

  // Fixed sections at the given tops, so getBoundingClientRect() returns exactly these values.
  function placeSections(tops: Record<SectionId, number>): void {
    for (const id of Object.keys(tops) as SectionId[]) {
      const section = document.createElement('div');
      section.id = id;
      section.style.position = 'fixed';
      section.style.left = '0';
      section.style.top = `${tops[id]}px`;
      section.style.height = '10px';
      document.body.appendChild(section);
      sections.push(section);
    }
  }

  function scrollPage(): void {
    window.dispatchEvent(new Event('scroll'));
    fixture.detectChanges();
  }

  beforeEach(async () => {
    localStorage.clear();
    sections = [];
    await TestBed.configureTestingModule({
      imports: [ToolbarComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ToolbarComponent);
    store = TestBed.inject(SettingsStore);
    store.setLanguage('EN');
    fixture.detectChanges();
  });

  afterEach(() => {
    sections.forEach((section) => section.remove());
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('renders the four section links in page order, labelled in the active language', () => {
    expect(links().map((link) => link.getAttribute('href'))).toEqual([
      '#experience',
      '#projects',
      '#technologies',
      '#contact',
    ]);
    expect(links().map((link) => link.textContent.trim())).toEqual([
      'Experience',
      'Projects',
      'Tech stack',
      'Contact',
    ]);
    expect(fixture.nativeElement.querySelector('nav').getAttribute('aria-label')).toBe('Page sections');
  });

  it('toggles the language from the language button, which shows both codes', () => {
    expect(languageButton().getAttribute('type')).toBe('button');
    expect(languageButton().getAttribute('aria-label')).toBe('Switch language, current: EN');
    expect(languageButton().textContent).toContain('DE');
    expect(languageButton().textContent).toContain('EN');
    expect(languageButton().querySelector('.font-semibold')?.textContent.trim()).toBe('EN');

    languageButton().click();
    fixture.detectChanges();

    expect(store.language()).toBe('DE');
    expect(languageButton().getAttribute('aria-label')).toBe('Sprache wechseln, aktuell: DE');
    expect(languageButton().querySelector('.font-semibold')?.textContent.trim()).toBe('DE');
  });

  it('marks the link of the section in view and clears it when no section is in view', () => {
    placeSections(TALL_VIEWPORT);
    scrollPage();
    expect(activeLinkText()).toBe('Projects');

    sections.forEach((section) => section.remove());
    sections = [];
    placeSections({ experience: 300, projects: 600, technologies: 900, contact: 1200 });
    scrollPage();
    expect(fixture.nativeElement.querySelector('nav a[aria-current="true"]')).toBeNull();
  });

  it('keeps a clicked link marked during the scroll and releases it on wheel', () => {
    placeSections(TALL_VIEWPORT);
    scrollPage();

    const contact = links()[3];
    // Keep the test page from navigating to the fragment.
    contact.addEventListener('click', (event) => event.preventDefault());
    contact.click();
    fixture.detectChanges();
    expect(activeLinkText()).toBe('Contact');

    // Scroll events during the smooth scroll do not change the mark.
    scrollPage();
    expect(activeLinkText()).toBe('Contact');

    // The user interrupts the jump: the mark follows the page again.
    window.dispatchEvent(new Event('wheel'));
    fixture.detectChanges();
    expect(activeLinkText()).toBe('Projects');
  });

  it('releases a clicked link once the page scrolls away from where the jump ended', () => {
    jasmine.clock().install();
    const scrollY = spyOnProperty(window, 'scrollY').and.returnValue(500);
    placeSections(TALL_VIEWPORT);
    const contact = links()[3];
    contact.addEventListener('click', (event) => event.preventDefault());
    contact.click();
    jasmine.clock().tick(1000);
    scrollPage();
    expect(activeLinkText()).toBe('Contact');

    // Any way to scroll counts, e.g. the focus moving on with Tab.
    scrollY.and.returnValue(0);
    scrollPage();
    expect(activeLinkText()).toBe('Projects');
    jasmine.clock().uninstall();
  });

  it('ignores a click that opens the link in a new tab', () => {
    const contact = links()[3];
    contact.addEventListener('click', (event) => event.preventDefault());
    contact.dispatchEvent(new MouseEvent('click', { ctrlKey: true, cancelable: true }));
    fixture.detectChanges();
    expect(activeLinkText()).toBeUndefined();
  });

  it('marks the section of the address after going back or forward', () => {
    placeSections(TALL_VIEWPORT);
    history.replaceState(null, '', '#technologies');
    window.dispatchEvent(new Event('hashchange'));
    fixture.detectChanges();
    expect(activeLinkText()).toBe('Tech stack');
    history.replaceState(null, '', location.pathname + location.search);
  });

  it('clears the pin and the mark when the brand is clicked', () => {
    const brand = fixture.nativeElement.querySelector('a[href="#"]') as HTMLAnchorElement;
    brand.addEventListener('click', (event) => event.preventDefault());

    links()[1].addEventListener('click', (event) => event.preventDefault());
    links()[1].click();
    fixture.detectChanges();
    expect(activeLinkText()).toBe('Projects');

    brand.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('nav a[aria-current="true"]')).toBeNull();
  });
});
