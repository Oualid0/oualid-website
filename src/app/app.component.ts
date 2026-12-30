import { Component, DOCUMENT, DestroyRef, inject } from '@angular/core';
import { BottomComponent } from './components/bottom/bottom.component';
import { ToolbarComponent } from './components/toolbar/toolbar.component';
import { ContactComponent } from './pages/contact/contact.component';
import { ProjectsComponent } from './pages/projects/projects.component';
import { TechnologiesComponent } from './pages/technologies/technologies.component';
import { TimelineComponent } from './pages/timeline/timeline.component';
import { WelcomeComponent } from './pages/welcome/welcome.component';

@Component({
  selector: 'app-root',
  imports: [BottomComponent, ToolbarComponent, ContactComponent, ProjectsComponent,
    TechnologiesComponent, TimelineComponent, WelcomeComponent],
  templateUrl: './app.component.html'
})
export class AppComponent {
  private document = inject(DOCUMENT);

  constructor() {
    // The light on the glass rims follows the pointer.
    this.document.addEventListener('pointermove', this.turnRimLight, { passive: true });
    inject(DestroyRef).onDestroy(() => this.document.removeEventListener('pointermove', this.turnRimLight));
  }

  private turnRimLight = (event: PointerEvent): void => {
    const root = this.document.documentElement;
    root.style.setProperty('--rim-angle', `${Math.round(100 + (70 * event.clientX) / root.clientWidth)}deg`);
  };
}
