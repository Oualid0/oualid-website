import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TechnologiesComponent } from './technologies.component';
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
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('exposes the EN title and categories', () => {
    store.setLanguage('EN');
    expect(component.title()).toBe(technologyEn.title);
    expect(component.categories()).toEqual(technologyEn.categories);
  });

  it('renders every chip with the same styling and no hover effect', () => {
    store.setLanguage('EN');
    fixture.detectChanges();
    const chips: HTMLElement[] = Array.from(fixture.nativeElement.querySelectorAll('.rounded-md.border'));
    const total = technologyEn.categories.reduce((sum, category) => sum + category.tech.length, 0);
    expect(chips.length).toBe(total);
    chips.forEach((chip) => {
      expect(chip.classList).toContain('border-outline-variant');
      expect(chip.classList).toContain('bg-surface-container-high');
      expect(chip.classList).not.toContain('border-primary');
      expect(chip.classList).not.toContain('glow-hover');
    });
    expect(fixture.nativeElement.querySelectorAll('.font-bold').length).toBe(0);
  });

  it('switches title and categories with the language', () => {
    store.setLanguage('EN');
    expect(component.title()).toBe('Tech stack');
    store.setLanguage('DE');
    expect(component.title()).toBe('Tech-Stack');
    expect(component.categories()).toEqual(technologyDe.categories);
  });
});
