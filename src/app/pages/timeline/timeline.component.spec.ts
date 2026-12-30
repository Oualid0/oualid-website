import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TimelineComponent } from './timeline.component';
import { SettingsStore } from '../../service/settings.store';
import timelineItemsDe from '../../../assets/strings/de/timeline-items.json';

describe('TimelineComponent', () => {
  let store: InstanceType<typeof SettingsStore>;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [TimelineComponent]
    })
    .compileComponents();
    store = TestBed.inject(SettingsStore);
  });

  // `section` is required: set it before the first change detection.
  function create(section: 'experience' | 'education'): ComponentFixture<TimelineComponent> {
    const fixture = TestBed.createComponent(TimelineComponent);
    fixture.componentRef.setInput('section', section);
    fixture.detectChanges();
    return fixture;
  }

  function renderedNames(fixture: ComponentFixture<TimelineComponent>): string[] {
    const host = fixture.nativeElement as HTMLElement;
    return Array.from(host.querySelectorAll('h3')).map((heading) => heading.textContent!.trim());
  }

  it('should create', () => {
    expect(create('experience').componentInstance).toBeTruthy();
    expect(create('education').componentInstance).toBeTruthy();
  });

  it('shows the customer projects in the experience section (EN)', () => {
    store.setLanguage('EN');
    const fixture = create('experience');
    expect(fixture.componentInstance.title()).toBe('Experience');
    expect(renderedNames(fixture)).toEqual([
      'Finance platform – full stack',
      'Automotive platform – full stack',
    ]);
  });

  it('shows the certificate and the apprenticeship in the education section (EN)', () => {
    store.setLanguage('EN');
    const fixture = create('education');
    expect(fixture.componentInstance.title()).toBe('Apprenticeship and certificate');
    expect(renderedNames(fixture)).toEqual([
      'AWS Certified: Cloud Practitioner',
      'Apprenticeship at Randstad Digital',
    ]);
  });

  it('renders one list item per entry inside the ordered list', () => {
    const fixture = create('experience');
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelectorAll('ol > li').length).toBe(2);
    expect(host.querySelectorAll('ol > li > app-timeline-item').length).toBe(2);
  });

  it('switches the title and the entries with the language', () => {
    store.setLanguage('EN');
    const fixture = create('experience');
    store.setLanguage('DE');
    fixture.detectChanges();
    expect(fixture.componentInstance.title()).toBe('Berufserfahrung');
    expect(renderedNames(fixture).length).toBe(
      timelineItemsDe.filter((item) => item.type === 'CustomerProject').length
    );
  });
});
