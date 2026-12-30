import { Component, computed, inject } from '@angular/core';
import { SettingsStore } from '../../service/settings.store';
import { localizedText } from '../../service/localized-text';
import { LightStageComponent } from '../../components/light-stage/light-stage.component';
import { RichTextComponent } from '../../components/rich-text/rich-text.component';
import { SocialLinksComponent } from '../../components/social-links/social-links.component';

import textEn from '../../../assets/strings/en/welcome.json';
import textDe from '../../../assets/strings/de/welcome.json';
import factsEn from '../../../assets/strings/en/facts.json';
import factsDe from '../../../assets/strings/de/facts.json';

/** Intro: greeting, headline, photo lens and the facts bar. */
@Component({
  selector: 'app-welcome',
  imports: [LightStageComponent, RichTextComponent, SocialLinksComponent],
  templateUrl: './welcome.component.html',
  host: { class: 'block relative' },
})
export class WelcomeComponent {
  private settingsStore = inject(SettingsStore);

  text = localizedText(this.settingsStore.language, textEn, textDe);
  description = computed(() => this.text()['description'] as string);
  facts = computed(() => (this.settingsStore.language() === 'EN' ? factsEn : factsDe));
}
