import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SectionTitleComponent } from './section-title.component';

describe('SectionTitleComponent', () => {
  let component: SectionTitleComponent;
  let fixture: ComponentFixture<SectionTitleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SectionTitleComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SectionTitleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('renders the label input as the only text of the h2', () => {
    fixture.componentRef.setInput('label', 'Projects');
    fixture.detectChanges();
    const heading: HTMLElement = fixture.nativeElement.querySelector('h2');
    expect(heading.textContent?.trim()).toBe('Projects');
    expect(fixture.nativeElement.querySelectorAll('span').length).toBe(0);
  });
});
