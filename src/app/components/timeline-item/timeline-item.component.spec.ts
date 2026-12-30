import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TimelineItemComponent } from './timeline-item.component';
import { SettingsStore } from '../../service/settings.store';
import { TimelineObject } from '../../models/object/timeline-object';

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

  function create(data: TimelineObject): ComponentFixture<TimelineItemComponent> {
    const fixture = TestBed.createComponent(TimelineItemComponent);
    fixture.componentRef.setInput('data', data);
    fixture.detectChanges();
    return fixture;
  }

  /** The three cells of the row: date, text, tags or note. */
  function cells(fixture: ComponentFixture<TimelineItemComponent>): Element[] {
    const row = (fixture.nativeElement as HTMLElement).firstElementChild!;
    return Array.from(row.children);
  }

  it('should create', () => {
    expect(create(makeItem()).componentInstance).toBeTruthy();
  });

  it('formats "YYYY.MM" dates as "MM/YYYY"', () => {
    const component = create(makeItem()).componentInstance;
    expect(component.formatDate('2025.06')).toBe('06/2025');
    expect(component.formatDate('2020.12')).toBe('12/2020');
    expect(component.formatDate('2019.01')).toBe('01/2019');
  });

  it('renders the date range with an en dash in MM/YYYY form', () => {
    const fixture = create(makeItem({ dateStart: '2021.09', dateEnd: '2025.01' }));
    expect(cells(fixture)[0].textContent).toContain('09/2021 – 01/2025');
  });

  it('renders a single date when there is no end date', () => {
    const fixture = create(makeItem({ dateStart: '2023.06', dateEnd: null, ongoing: false }));
    expect(cells(fixture)[0].textContent).toContain('06/2023');
    expect(cells(fixture)[0].textContent).not.toContain('–');
  });

  it('renders the ongoing label after the start date (EN)', () => {
    store.setLanguage('EN');
    const fixture = create(makeItem({ dateStart: '2025.06', dateEnd: null, ongoing: true }));
    expect(cells(fixture)[0].textContent).toContain('06/2025 – ongoing');
  });

  it('renders the ongoing label after the start date (DE)', () => {
    store.setLanguage('DE');
    const fixture = create(makeItem({ dateStart: '2025.06', dateEnd: null, ongoing: true }));
    expect(cells(fixture)[0].textContent).toContain('06/2025 – heute');
  });

  it('formats the duration as whole years with "+" for extra months (EN)', () => {
    store.setLanguage('EN');
    expect(create(makeItem({ dateStart: '2020.01', dateEnd: '2021.01' })).componentInstance.duration()).toBe('1 yr');
    expect(create(makeItem({ dateStart: '2020.01', dateEnd: '2021.03' })).componentInstance.duration()).toBe('1 yr+');
    expect(create(makeItem({ dateStart: '2018.09', dateEnd: '2021.09' })).componentInstance.duration()).toBe('3 yrs');
    expect(create(makeItem({ dateStart: '2021.09', dateEnd: '2025.01' })).componentInstance.duration()).toBe('3 yrs+');
  });

  it('formats the duration as whole years with "+" for extra months (DE)', () => {
    store.setLanguage('DE');
    expect(create(makeItem({ dateStart: '2020.01', dateEnd: '2021.01' })).componentInstance.duration()).toBe('1 Jahr');
    expect(create(makeItem({ dateStart: '2020.01', dateEnd: '2021.03' })).componentInstance.duration()).toBe('1 Jahr+');
    expect(create(makeItem({ dateStart: '2018.09', dateEnd: '2021.09' })).componentInstance.duration()).toBe('3 Jahre');
    expect(create(makeItem({ dateStart: '2021.09', dateEnd: '2025.01' })).componentInstance.duration()).toBe('3 Jahre+');
  });

  it('formats durations under a year in months (EN)', () => {
    store.setLanguage('EN');
    expect(create(makeItem({ dateStart: '2020.01', dateEnd: '2020.02' })).componentInstance.duration()).toBe('1 mo');
    expect(create(makeItem({ dateStart: '2020.01', dateEnd: '2020.05' })).componentInstance.duration()).toBe('4 mos');
  });

  it('formats durations under a year in months (DE)', () => {
    store.setLanguage('DE');
    expect(create(makeItem({ dateStart: '2020.01', dateEnd: '2020.02' })).componentInstance.duration()).toBe('1 Mon.');
    expect(create(makeItem({ dateStart: '2020.01', dateEnd: '2020.05' })).componentInstance.duration()).toBe('4 Mon.');
  });

  it('shows no duration for single-date items', () => {
    const fixture = create(makeItem({ dateEnd: null, ongoing: false }));
    expect(fixture.componentInstance.duration()).toBe('');
    expect(cells(fixture)[0].querySelector('span')).toBeNull();
  });

  it('counts ongoing items up to the current month', () => {
    store.setLanguage('DE');
    const now = new Date();
    const start = `${now.getFullYear() - 2}.${String(now.getMonth() + 1).padStart(2, '0')}`;
    expect(create(makeItem({ dateStart: start, dateEnd: null, ongoing: true })).componentInstance.duration()).toBe('2 Jahre');
  });

  it('shows the company only for customer projects', () => {
    const customer = create(makeItem({ type: 'CustomerProject', company: 'Randstad Digital' }));
    expect(cells(customer)[1].textContent).toContain('Randstad Digital');

    const side = create(makeItem({ type: 'SideProject', company: 'Randstad Digital' }));
    expect(cells(side)[1].textContent).not.toContain('Randstad Digital');
  });

  it('renders the tech as a list of tags', () => {
    const fixture = create(makeItem({ tech: ['Java', 'Angular'] }));
    const tags = (fixture.nativeElement as HTMLElement).querySelectorAll('ul > li');
    expect(tags.length).toBe(2);
    expect(tags[0].textContent!.trim()).toBe('Java');
    expect(tags[1].textContent!.trim()).toBe('Angular');
  });

  it('shows the confidential note below the tags', () => {
    store.setLanguage('EN');
    const fixture = create(makeItem({ tech: ['Java'], confidential: true }));
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('svg')).not.toBeNull();
    const [tags, note] = Array.from(cells(fixture)[2].children);
    expect(tags.textContent).toContain('Java');
    expect(note.textContent).toContain('Client and details confidential');
  });

  it('shows only the confidential note without tech', () => {
    const fixture = create(makeItem({ tech: [], confidential: true }));
    expect((fixture.nativeElement as HTMLElement).querySelector('ul')).toBeNull();
    expect(cells(fixture)[2].children.length).toBe(1);
  });

  it('renders no tag column without tech and without confidential note', () => {
    const fixture = create(makeItem({ tech: [] }));
    expect(cells(fixture).length).toBe(2);
  });

  it('renders the link with safe rel and target', () => {
    const fixture = create(makeItem({ link: 'https://example.com', linkName: 'Demo' }));
    const anchor = (fixture.nativeElement as HTMLElement).querySelector('a') as HTMLAnchorElement;
    expect(anchor.getAttribute('rel')).toBe('noopener noreferrer');
    expect(anchor.target).toBe('_blank');
    expect(anchor.getAttribute('href')).toBe('https://example.com');
    expect(anchor.textContent).toContain('Demo');
  });

  it('renders no link without a URL', () => {
    const fixture = create(makeItem({ link: null }));
    expect((fixture.nativeElement as HTMLElement).querySelector('a')).toBeNull();
  });
});
