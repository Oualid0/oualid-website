import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LightStageComponent } from './light-stage.component';

@Component({
  imports: [LightStageComponent],
  template: `
    <section style="position: relative; width: 400px; height: 300px">
      <app-light-stage variant="hero" style="top: 0; height: 100%"></app-light-stage>
      <div data-glass style="width: 100px; height: 100px; border-radius: 50%"></div>
    </section>
  `,
})
class HostComponent {}

describe('LightStageComponent', () => {
  let fixture: ComponentFixture<HostComponent>;
  let stage: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [HostComponent] }).compileComponents();
  });

  function create(): void {
    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    stage = fixture.nativeElement.querySelector('app-light-stage');
  }

  it('is decorative and does not catch clicks', () => {
    create();
    expect(stage.getAttribute('aria-hidden')).toBe('true');
    expect(stage.className).toContain('pointer-events-none');
    expect(stage.querySelector('canvas')).toBeTruthy();
  });

  it('shows a plain gradient when WebGL is not available', () => {
    spyOn(HTMLCanvasElement.prototype, 'getContext').and.returnValue(null);
    create();
    fixture.detectChanges();
    expect(stage.style.background).toContain('radial-gradient');
    expect(stage.querySelector('canvas')?.classList).toContain('hidden');
  });

  it('can be destroyed while it is animating', () => {
    create();
    expect(() => fixture.destroy()).not.toThrow();
  });
});
