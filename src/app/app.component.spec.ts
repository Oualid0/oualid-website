import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [AppComponent],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('composes the main sections', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('header app-toolbar')).toBeTruthy();
    expect(el.querySelector('main app-welcome')).toBeTruthy();
    expect(el.querySelector('main app-timeline#experience')).toBeTruthy();
    expect(el.querySelector('main app-projects#projects')).toBeTruthy();
    expect(el.querySelector('main app-technologies#technologies')).toBeTruthy();
    expect(el.querySelector('main app-timeline#education')).toBeTruthy();
    expect(el.querySelector('main app-contact#contact')).toBeTruthy();
    expect(el.querySelector('footer app-bottom')).toBeTruthy();
  });

  it('renders exactly one header, main, footer and h1 landmark', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelectorAll('header').length).toBe(1);
    expect(el.querySelectorAll('main').length).toBe(1);
    expect(el.querySelectorAll('footer').length).toBe(1);
    expect(el.querySelectorAll('h1').length).toBe(1);
  });

  it('orders the sections welcome, experience, projects, technologies, education, contact', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const main = el.querySelector('main') as HTMLElement;
    const order = Array.from(main.children).map((child) => child.id ? `${child.tagName.toLowerCase()}#${child.id}` : child.tagName.toLowerCase());
    expect(order).toEqual([
      'app-welcome',
      'app-timeline#experience',
      'app-projects#projects',
      'app-technologies#technologies',
      'app-timeline#education',
      'app-contact#contact',
    ]);
  });
});
