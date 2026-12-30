import { Component, inject } from '@angular/core';
import { SettingsStore } from '../../service/settings.store';
import { localizedText } from '../../service/localized-text';

import textEn from '../../../assets/strings/en/social-links.json';
import textDe from '../../../assets/strings/de/social-links.json';

/** The two contact buttons, used in the intro and in the contact section. */
@Component({
  selector: 'app-social-links',
  templateUrl: './social-links.component.html',
  host: { class: 'flex flex-wrap gap-3' },
})
export class SocialLinksComponent {
  private settingsStore = inject(SettingsStore);

  text = localizedText(this.settingsStore.language, textEn, textDe);
}
