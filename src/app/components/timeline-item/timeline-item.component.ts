import { Component, computed, inject, input } from '@angular/core';

import textEn from '../../../assets/strings/en/timeline.json';
import textDe from '../../../assets/strings/de/timeline.json';
import { SettingsStore } from '../../service/settings.store';
import { localizedText } from '../../service/localized-text';
import { RichTextComponent } from '../rich-text/rich-text.component';
import { TimelineObject } from '../../models/object/timeline-object';

/** Months between two "YYYY.MM" dates; `end` defaults to the current month. */
function monthsBetween(start: string, end: string | null, today = new Date()): number {
  const [startYear, startMonth] = start.split('.').map(Number);
  const [endYear, endMonth] = end ? end.split('.').map(Number) : [today.getFullYear(), today.getMonth() + 1];
  return (endYear - startYear) * 12 + (endMonth - startMonth);
}

/** One row of the timeline: date, text, and the tech tags or the confidential note. */
@Component({
    selector: 'app-timeline-item',
    imports: [RichTextComponent],
    templateUrl: './timeline-item.component.html',
})
export class TimelineItemComponent {
  private settingsStore = inject(SettingsStore);

  readonly data = input.required<TimelineObject>();
  text = localizedText(this.settingsStore.language, textEn, textDe);

  /** "YYYY.MM" to "MM/YYYY", e.g. "2025.06" to "06/2025". */
  formatDate(value: string): string {
    const [year, month] = value.split('.');
    return `${month.padStart(2, '0')}/${year}`;
  }

  /** Date range of the first column, e.g. "06/2025 – heute". */
  dateRange = computed(() => {
    const item = this.data();
    const start = this.formatDate(item.dateStart);
    if (item.ongoing) {
      return `${start} – ${this.text()['ongoingLabel']}`;
    }
    return item.dateEnd ? `${start} – ${this.formatDate(item.dateEnd)}` : start;
  });

  /** Duration after the date range: whole years with "+" for extra months ("1 yr+", "3 yrs+"), else months ("5 mos"). */
  duration = computed(() => {
    const item = this.data();
    if (!item.dateEnd && !item.ongoing) {
      return '';
    }
    const months = monthsBetween(item.dateStart, item.ongoing ? null : item.dateEnd);
    if (months <= 0) {
      return '';
    }
    const text = this.text();
    const years = Math.floor(months / 12);
    if (years > 0) {
      const unit = years === 1 ? text['yearSingular'] : text['yearPlural'];
      return `${years} ${unit}${months % 12 > 0 ? '+' : ''}`;
    }
    const unit = months === 1 ? text['monthSingular'] : text['monthPlural'];
    return `${months} ${unit}`;
  });
}
