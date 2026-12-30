import { Component, computed, inject, input } from '@angular/core';

import textEn from '../../../assets/strings/en/timeline.json';
import textDe from '../../../assets/strings/de/timeline.json';
import { SettingsStore } from '../../service/settings.store';
import { localizedText } from '../../service/localized-text';
import { timelineItems } from '../../service/timeline-items';
import { TimelineItemType } from '../../models/object/timeline-object';
import { TimelineItemComponent } from '../../components/timeline-item/timeline-item.component';
import { SectionTitleComponent } from '../../components/section-title/section-title.component';

const TYPES_BY_SECTION: Record<'experience' | 'education', readonly TimelineItemType[]> = {
  experience: ['CustomerProject'],
  education: ['Certificate', 'Apprenticeship'],
};

@Component({
    selector: 'app-timeline',
    imports: [TimelineItemComponent, SectionTitleComponent],
    templateUrl: './timeline.component.html',
})
export class TimelineComponent {
  private settingsStore = inject(SettingsStore);

  readonly section = input.required<'experience' | 'education'>();

  text = localizedText(this.settingsStore.language, textEn, textDe);
  title = computed(() => this.text()[this.section() === 'experience' ? 'experienceTitle' : 'educationTitle'] as string);
  items = timelineItems(this.settingsStore.language, computed(() => TYPES_BY_SECTION[this.section()]));
}
