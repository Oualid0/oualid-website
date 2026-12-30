import { Component, computed, inject, signal } from '@angular/core';

import textEn from '../../../assets/strings/en/timeline.json';
import textDe from '../../../assets/strings/de/timeline.json';
import { SettingsStore } from '../../service/settings.store';
import { localizedText } from '../../service/localized-text';
import { timelineItems } from '../../service/timeline-items';
import { TimelineItemType } from '../../models/object/timeline-object';
import { LightStageComponent } from '../../components/light-stage/light-stage.component';
import { RichTextComponent } from '../../components/rich-text/rich-text.component';
import { SectionTitleComponent } from '../../components/section-title/section-title.component';

@Component({
  selector: 'app-projects',
  imports: [LightStageComponent, RichTextComponent, SectionTitleComponent],
  templateUrl: './projects.component.html',
})
export class ProjectsComponent {
  private settingsStore = inject(SettingsStore);

  text = localizedText(this.settingsStore.language, textEn, textDe);
  title = computed(() => this.text()['projectsTitle'] as string);
  items = timelineItems(this.settingsStore.language, signal<readonly TimelineItemType[]>(['SideProject']));
}
