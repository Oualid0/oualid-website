import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TechnologiesComponent, isHighlighted } from './technologies.component';
import { SettingsStore } from '../../service/settings.store';
import technologyEn from '../../../assets/strings/en/technology.json';
import technologyDe from '../../../assets/strings/de/technology.json';

describe('TechnologiesComponent', () => {
  let component: TechnologiesComponent;
  let fixture: ComponentFixture<TechnologiesComponent>;
  let store: InstanceType<typeof SettingsStore>;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [TechnologiesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TechnologiesComponent);
    component = fixture.componentInstance;
    store = TestBed.inject(SettingsStore);
    store.setLanguage('EN');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('highlights levels 4/5 and 5/5 only', () => {
    expect(isHighlighted('5/5')).toBeTrue();
    expect(isHighlighted('4/5')).toBeTrue();
    expect(isHighlighted('3/5')).toBeFalse();
    expect(isHighlighted('2/5')).toBeFalse();
  });

  it('exposes the EN title and categories with the highlight flag', () => {
    expect(component.title()).toBe(technologyEn.title);
    expect(component.categories().map((category) => category.name))
      .toEqual(technologyEn.categories.map((category) => category.name));
    const claude = component.categories()[3].tech[0];
    expect(claude).toEqual({ name: 'Claude Code', highlighted: true });
    const mongo = component.categories()[2].tech[1];
    expect(mongo).toEqual({ name: 'NoSQL (MongoDB)', highlighted: false });
  });

  it('renders every technology as a list item, the highlighted ones bold', () => {
    const items: HTMLElement[] = Array.from(fixture.nativeElement.querySelectorAll('li'));
    const total = technologyEn.categories.reduce((sum, category) => sum + category.tech.length, 0);
    const highlighted = technologyEn.categories
      .reduce((sum, category) => sum + category.tech.filter((item) => isHighlighted(item.level)).length, 0);
    expect(items.length).toBe(total);
    expect(fixture.nativeElement.querySelectorAll('li.font-semibold').length).toBe(highlighted);
    const quiet = items.filter((item) => !item.classList.contains('font-semibold'));
    expect(quiet.length).toBe(total - highlighted);
    quiet.forEach((item) => expect(item.classList).toContain('text-on-surface-variant'));
  });

  it('does not render the rating as text', () => {
    expect(fixture.nativeElement.textContent).not.toContain('/5');
  });

  it('switches title and category names with the language', () => {
    store.setLanguage('DE');
    fixture.detectChanges();
    expect(component.title()).toBe(technologyDe.title);
    const headings: string[] = Array.from(fixture.nativeElement.querySelectorAll('h3'))
      .map((heading) => (heading as HTMLElement).textContent?.trim() ?? '');
    expect(headings).toEqual(technologyDe.categories.map((category) => category.name));
    expect(headings).toContain('Datenbanken');
  });
});
