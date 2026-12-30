import { Component, computed, inject } from '@angular/core';
import { SettingsStore } from '../../service/settings.store';
import { localizedText } from '../../service/localized-text';
import { LightStageComponent } from '../../components/light-stage/light-stage.component';
import { RichTextComponent } from '../../components/rich-text/rich-text.component';
import { SocialLinksComponent } from '../../components/social-links/social-links.component';

import textEn from '../../../assets/strings/en/contact.json';
import textDe from '../../../assets/strings/de/contact.json';

/** Closing call to action: a large glass panel with the social links. */
@Component({
  selector: 'app-contact',
  imports: [LightStageComponent, RichTextComponent, SocialLinksComponent],
  templateUrl: './contact.component.html',
  host: { class: 'block relative pb-[clamp(3.5rem,6vw,5.5rem)]' },
})
export class ContactComponent {
  private settingsStore = inject(SettingsStore);

  text = localizedText(this.settingsStore.language, textEn, textDe);
  description = computed(() => this.text()['description'] as string);
}
