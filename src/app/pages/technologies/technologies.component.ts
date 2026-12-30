import { Component, computed, inject } from '@angular/core';

import textEn from '../../../assets/strings/en/technology.json';
import textDe from '../../../assets/strings/de/technology.json';
import { SettingsStore } from '../../service/settings.store';
import { SectionTitleComponent } from '../../components/section-title/section-title.component';

/** Levels 4/5 and 5/5 are shown as highlighted; the rating itself is not rendered. */
export function isHighlighted(level: string): boolean {
  return parseInt(level, 10) >= 4;
}

@Component({
    selector: 'app-technologies',
    imports: [SectionTitleComponent],
    templateUrl: './technologies.component.html',
})
export class TechnologiesComponent {
  private settingsStore = inject(SettingsStore);

  private data = computed(() => (this.settingsStore.language() === 'EN' ? textEn : textDe));
  title = computed(() => this.data().title);
  categories = computed(() =>
    this.data().categories.map((category) => ({
      name: category.name,
      tech: category.tech.map((item) => ({ name: item.name, highlighted: isHighlighted(item.level) })),
    }))
  );
}
