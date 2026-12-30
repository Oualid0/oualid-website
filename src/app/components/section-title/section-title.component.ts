import { Component, input } from '@angular/core';

/** Section heading, styled like the page's h2. */
@Component({
    selector: 'app-section-title',
    imports: [],
    templateUrl: './section-title.component.html',
})
export class SectionTitleComponent {
  readonly label = input('');
}
