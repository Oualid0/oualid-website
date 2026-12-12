import { TestBed } from '@angular/core/testing';

import { TimelineItemComponent } from './timeline-item.component';
import { SettingsStore } from '../../service/settings.store';
import { TimelineObject } from '../../models/object/timeline-object';

const DEFAULT_CARD = 'relative rounded-lg border border-outline-variant bg-card p-4 shadow-md dark:shadow-none';
const QUIET_CARD = 'relative rounded-lg border border-outline-variant bg-card-quiet p-4';

function makeItem(overrides: Partial<TimelineObject> = {}): TimelineObject {
  return {
    type: 'CustomerProject',
    dateStart: '2020.01',
    dateEnd: '2020.12',
    ongoing: false,
    name: 'Example',
    description: null,
    link: null,
    linkName: null,
    company: null,
    customer: null,
    tech: null,
    ...overrides,
  };
}

describe('TimelineItemComponent', () => {
  let store: InstanceType<typeof SettingsStore>;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [TimelineItemComponent]
    })
    .compileComponents();
    store = TestBed.inject(SettingsStore);
  });

  // `data` is a plain @Input (not a signal), so the derived computed()s only
  // pick it up on first read. Build a fresh instance per scenario, mirroring
  // how @Input is set once before rendering in real usage.
  function withData(data: TimelineObject | undefined): TimelineItemComponent {
    const fixture = TestBed.createComponent(TimelineItemComponent);
    fixture.componentInstance.data = data;
    fixture.detectChanges();
    return fixture.componentInstance;
  }

  it('should create', () => {
    expect(withData(makeItem())).toBeTruthy();
  });

  it('uses the ongoing card classes only when the item is ongoing', () => {
    expect(withData(makeItem({ type: 'CustomerProject', ongoing: true })).cardClasses())
      .toContain('shadow-[0_0_24px_var(--primary-glow)]');

    expect(withData(makeItem({ type: 'CustomerProject', ongoing: false })).cardClasses())
      .toBe(DEFAULT_CARD);
  });

  it('uses the quiet card classes for side projects, certificates and apprenticeships', () => {
    expect(withData(makeItem({ type: 'SideProject' })).cardClasses()).toBe(QUIET_CARD);
    expect(withData(makeItem({ type: 'Certificate' })).cardClasses()).toBe(QUIET_CARD);
    expect(withData(makeItem({ type: 'Apprenticeship' })).cardClasses()).toBe(QUIET_CARD);
  });

  it('keeps side projects and certificates quiet even when ongoing', () => {
    expect(withData(makeItem({ type: 'SideProject', ongoing: true })).cardClasses()).toBe(QUIET_CARD);
    expect(withData(makeItem({ type: 'Certificate', ongoing: true })).cardClasses()).toBe(QUIET_CARD);
  });

  it('keeps the default card classes for customer projects', () => {
    expect(withData(makeItem({ type: 'CustomerProject' })).cardClasses()).toBe(DEFAULT_CARD);
  });

  it('uses a muted title color only for quiet types', () => {
    expect(withData(makeItem({ type: 'SideProject' })).titleClasses())
      .toBe('text-lg font-semibold text-on-surface-variant');
    expect(withData(makeItem({ type: 'CustomerProject' })).titleClasses())
      .toBe('text-lg font-semibold text-on-surface');
  });

  it('maps each known type to its localized (EN) tag label', () => {
    store.setLanguage('EN');
    expect(withData(makeItem({ type: 'CustomerProject' })).tagLabel()).toBe('Customer project');
    expect(withData(makeItem({ type: 'SideProject' })).tagLabel()).toBe('Side project');
    expect(withData(makeItem({ type: 'Certificate' })).tagLabel()).toBe('Certificate');
    expect(withData(makeItem({ type: 'Apprenticeship' })).tagLabel()).toBe('Apprenticeship');
  });

  it('formats "YYYY.MM" dates as "MM/YYYY"', () => {
    const component = withData(makeItem());
    expect(component.formatDate('2025.06')).toBe('06/2025');
    expect(component.formatDate('2020.12')).toBe('12/2020');
    expect(component.formatDate('2019.01')).toBe('01/2019');
  });

  it('renders the date range in "MM/YYYY" form', () => {
    const fixture = TestBed.createComponent(TimelineItemComponent);
    fixture.componentInstance.data = makeItem({ dateStart: '2021.09', dateEnd: '2025.01' });
    fixture.detectChanges();
    const spans = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('span'));
    const dateText = spans.map((span) => span.textContent ?? '').find((text) => text.includes('—')) ?? '';
    expect(dateText).toContain('09/2021 — 01/2025');
    expect(dateText).not.toContain('2021.09');
  });

  it('formats the duration as whole years with "+" for extra months (EN)', () => {
    store.setLanguage('EN');
    expect(withData(makeItem({ dateStart: '2020.01', dateEnd: '2021.01' })).duration()).toBe('1 yr');
    expect(withData(makeItem({ dateStart: '2020.01', dateEnd: '2021.03' })).duration()).toBe('1 yr+');
    expect(withData(makeItem({ dateStart: '2018.09', dateEnd: '2021.09' })).duration()).toBe('3 yrs');
    expect(withData(makeItem({ dateStart: '2021.09', dateEnd: '2025.01' })).duration()).toBe('3 yrs+');
  });

  it('formats the duration as whole years with "+" for extra months (DE)', () => {
    store.setLanguage('DE');
    expect(withData(makeItem({ dateStart: '2020.01', dateEnd: '2021.01' })).duration()).toBe('1 Jahr');
    expect(withData(makeItem({ dateStart: '2020.01', dateEnd: '2021.03' })).duration()).toBe('1 Jahr+');
    expect(withData(makeItem({ dateStart: '2018.09', dateEnd: '2021.09' })).duration()).toBe('3 Jahre');
    expect(withData(makeItem({ dateStart: '2021.09', dateEnd: '2025.01' })).duration()).toBe('3 Jahre+');
  });

  it('formats durations under a year in months (EN)', () => {
    store.setLanguage('EN');
    expect(withData(makeItem({ dateStart: '2020.01', dateEnd: '2020.02' })).duration()).toBe('1 mo');
    expect(withData(makeItem({ dateStart: '2020.01', dateEnd: '2020.05' })).duration()).toBe('4 mos');
  });

  it('formats durations under a year in months (DE)', () => {
    store.setLanguage('DE');
    expect(withData(makeItem({ dateStart: '2020.01', dateEnd: '2020.02' })).duration()).toBe('1 Mon.');
    expect(withData(makeItem({ dateStart: '2020.01', dateEnd: '2020.05' })).duration()).toBe('4 Mon.');
  });

  it('shows no duration for single-date items', () => {
    expect(withData(makeItem({ dateEnd: null, ongoing: false })).duration()).toBe('');
  });

  it('counts ongoing items up to the current month', () => {
    store.setLanguage('DE');
    const now = new Date();
    const start = `${now.getFullYear() - 2}.${String(now.getMonth() + 1).padStart(2, '0')}`;
    expect(withData(makeItem({ dateStart: start, dateEnd: null, ongoing: true })).duration()).toBe('2 Jahre');
  });

  it('renders the link with safe rel and a visible focus ring', () => {
    const fixture = TestBed.createComponent(TimelineItemComponent);
    fixture.componentInstance.data = makeItem({ link: 'https://example.com', linkName: 'Demo' });
    fixture.detectChanges();
    const anchor = (fixture.nativeElement as HTMLElement).querySelector('a') as HTMLAnchorElement;
    expect(anchor.getAttribute('rel')).toBe('noopener noreferrer');
    expect(anchor.target).toBe('_blank');
    expect(anchor.className).toContain('focus-visible:ring-2');
    expect(anchor.className).toContain('focus-visible:ring-primary');
    expect(anchor.className).toContain('focus-visible:outline-none');
    expect(anchor.className).toContain('rounded');
  });

  it('renders the tag at text-xs and the title at text-lg', () => {
    const fixture = TestBed.createComponent(TimelineItemComponent);
    fixture.componentInstance.data = makeItem();
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const tag = host.querySelector('span.uppercase') as HTMLElement;
    const title = host.querySelector('h3') as HTMLElement;
    expect(tag.className).toContain('text-xs');
    expect(tag.className).not.toContain('text-[10px]');
    expect(title.className).toContain('text-lg');
    expect(title.className).not.toContain('text-base');
  });

  it('returns an empty tag label for unknown or missing types', () => {
    expect(withData(makeItem({ type: 'Something' })).tagLabel()).toBe('');
    expect(withData(undefined).tagLabel()).toBe('');
  });

  it('switches the tag label with the language', () => {
    store.setLanguage('EN');
    const component = withData(makeItem({ type: 'CustomerProject' }));
    expect(component.tagLabel()).toBe('Customer project');
    store.setLanguage('DE');
    expect(component.tagLabel()).toBe('Kundenprojekt');
  });
});
