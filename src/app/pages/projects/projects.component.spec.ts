import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProjectsComponent } from './projects.component';
import { SettingsStore } from '../../service/settings.store';
import timelineItemsDe from '../../../assets/strings/de/timeline-items.json';

describe('ProjectsComponent', () => {
  let store: InstanceType<typeof SettingsStore>;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [ProjectsComponent]
    })
    .compileComponents();
    store = TestBed.inject(SettingsStore);
  });

  function create(): ComponentFixture<ProjectsComponent> {
    const fixture = TestBed.createComponent(ProjectsComponent);
    fixture.detectChanges();
    return fixture;
  }

  function cards(fixture: ComponentFixture<ProjectsComponent>): HTMLElement[] {
    return Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('[data-glass]'));
  }

  it('should create', () => {
    expect(create().componentInstance).toBeTruthy();
  });

  it('exposes the localized title', () => {
    const fixture = create();
    store.setLanguage('EN');
    expect(fixture.componentInstance.title()).toBe('Side projects');
    store.setLanguage('DE');
    expect(fixture.componentInstance.title()).toBe('Eigene Projekte');
  });

  it('shows the two side projects as glass cards, newest first (EN)', () => {
    store.setLanguage('EN');
    const fixture = create();
    const glassCards = cards(fixture);
    expect(glassCards.length).toBe(2);
    glassCards.forEach((card) => expect(card.classList).toContain('glass'));
    const titles = glassCards.map((card) => card.querySelector('h3')!.textContent!.trim());
    expect(titles).toEqual(['Claude Mods', 'Personal website']);
  });

  it('shows a description in each card', () => {
    store.setLanguage('EN');
    const fixture = create();
    cards(fixture).forEach((card) => {
      expect(card.querySelector('p')!.textContent!.trim().length).toBeGreaterThan(0);
    });
  });

  it('links each card with safe rel and target', () => {
    store.setLanguage('EN');
    const fixture = create();
    const links = cards(fixture).map((card) => card.querySelector('a') as HTMLAnchorElement);
    expect(links.length).toBe(2);
    links.forEach((anchor) => {
      expect(anchor.getAttribute('rel')).toBe('noopener noreferrer');
      expect(anchor.target).toBe('_blank');
      expect(anchor.getAttribute('href')!.startsWith('https://github.com/')).toBeTrue();
    });
  });

  it('switches the cards with the language', () => {
    store.setLanguage('EN');
    const fixture = create();
    store.setLanguage('DE');
    fixture.detectChanges();
    const titles = cards(fixture).map((card) => card.querySelector('h3')!.textContent!.trim());
    const expected = timelineItemsDe.filter((item) => item.type === 'SideProject').map((item) => item.name);
    expect(titles.length).toBe(2);
    expect([...titles].sort()).toEqual([...expected].sort());
  });
});
