import { Component, ElementRef, inject, viewChild } from '@angular/core';

import config from '../../../assets/strings/config/config.json';
import { ImprintComponent } from '../imprint/imprint.component';
import { SettingsStore } from '../../service/settings.store';
import { localizedText } from '../../service/localized-text';

import textEn from '../../../assets/strings/en/bottom.json';
import textDe from '../../../assets/strings/de/bottom.json';

@Component({
    selector: 'app-bottom',
    imports: [ImprintComponent],
    templateUrl: './bottom.component.html',
    host: { '(click)': 'onBackdropClick($event)' },
})
export class BottomComponent {
  private settingsStore = inject(SettingsStore);
  private imprint = viewChild.required<ElementRef<HTMLDialogElement>>('imprint');

  appVersion = config.appVersion;
  appAuthor = config.appAuthor;
  appYear = config.appYear;
  text = localizedText(this.settingsStore.language, textEn, textDe);

  openImprint() {
    this.imprint().nativeElement.showModal();
  }

  closeImprint() {
    this.imprint().nativeElement.close();
  }

  /** A click on the dialog element outside its box is a backdrop click; the box includes the padding. */
  onBackdropClick(event: MouseEvent) {
    const dialog = this.imprint().nativeElement;
    if (event.target !== dialog) {
      return;
    }
    const box = dialog.getBoundingClientRect();
    const inside = event.clientX >= box.left && event.clientX <= box.right
      && event.clientY >= box.top && event.clientY <= box.bottom;
    if (!inside) {
      dialog.close();
    }
  }
}
