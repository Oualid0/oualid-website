import { Component, inject } from '@angular/core';
import { SettingsStore } from '../../service/settings.store';
import { localizedText } from '../../service/localized-text';

import textEn from '../../../assets/strings/en/welcome.json';
import textDe from '../../../assets/strings/de/welcome.json';

@Component({
    selector: 'app-welcome',
    imports: [],
    templateUrl: './welcome.component.html',
})
export class WelcomeComponent {
  private settingsStore = inject(SettingsStore);

  text = localizedText(this.settingsStore.language, textEn, textDe);

  readonly email = 'laboumyt@gmail.com';
  readonly mailto = `mailto:${this.email}`;
  /** The contact CTA is hidden for now; set to true to show it again. */
  readonly showContact = false;
}
