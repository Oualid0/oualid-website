import { Component, Input, computed, inject } from '@angular/core';

import textEn from '../../../assets/strings/en/timeline.json';
import textDe from '../../../assets/strings/de/timeline.json';
import { SettingsStore } from '../../service/settings.store';
import { localizedText } from '../../service/localized-text';
import { CommonModule } from '@angular/common';
import { TimelineObject } from '../../models/object/timeline-object';

const ONGOING_CARD_CLASSES =
  "relative rounded-lg border border-primary/50 bg-card p-4 shadow-[0_0_24px_var(--primary-glow)] " +
  "before:content-[''] before:absolute before:-top-px before:-left-px before:w-3 before:h-3 before:border-t-[1.5px] before:border-l-[1.5px] before:border-primary before:rounded-tl-lg " +
  "after:content-[''] after:absolute after:-bottom-px after:-right-px after:w-3 after:h-3 after:border-b-[1.5px] after:border-r-[1.5px] after:border-primary after:rounded-br-lg";

const DEFAULT_CARD_CLASSES = "relative rounded-lg border border-outline-variant bg-card p-4 shadow-md dark:shadow-none";

/** Types that use the quiet card: everything except customer projects. */
const QUIET_TYPES = ['SideProject', 'Certificate', 'Apprenticeship'];

/** Side projects, certificates and the apprenticeship: their own card color (a darker gray in light mode, the page background in dark mode), so customer projects stand out. */
const QUIET_CARD_CLASSES = "relative rounded-lg border border-outline-variant bg-card-quiet p-4";

/** Months between two "YYYY.MM" dates; `end` defaults to the current month. */
function monthsBetween(start: string, end: string | null, today = new Date()): number {
  const [startYear, startMonth] = start.split('.').map(Number);
  const [endYear, endMonth] = end ? end.split('.').map(Number) : [today.getFullYear(), today.getMonth() + 1];
  return (endYear - startYear) * 12 + (endMonth - startMonth);
}

@Component({
    selector: 'app-timeline-item',
    imports: [CommonModule],
    templateUrl: './timeline-item.component.html',
})
export class TimelineItemComponent {
  private settingsStore = inject(SettingsStore);

  @Input() data: TimelineObject | undefined;
  text = localizedText(this.settingsStore.language, textEn, textDe);

  isQuiet = computed(() => QUIET_TYPES.includes(String(this.data?.type)));

  // Quiet types win over the ongoing highlight so an ongoing side project is not louder than a customer project.
  cardClasses = computed(() => {
    if (this.isQuiet()) {
      return QUIET_CARD_CLASSES;
    }
    return this.data?.ongoing ? ONGOING_CARD_CLASSES : DEFAULT_CARD_CLASSES;
  });

  titleClasses = computed(() =>
    this.isQuiet() ? 'text-lg font-semibold text-on-surface-variant' : 'text-lg font-semibold text-on-surface');

  isCustomerProject = computed(() => this.data?.type === 'CustomerProject');

  /** "YYYY.MM" to "MM/YYYY", e.g. "2025.06" to "06/2025". */
  formatDate(value: string): string {
    const [year, month] = value.split('.');
    return `${month.padStart(2, '0')}/${year}`;
  }

  /** Duration after the date range: whole years with "+" for extra months ("1 yr+", "3 yrs+"), else months ("5 mos"). */
  duration = computed(() => {
    if (!this.data || (!this.data.dateEnd && !this.data.ongoing)) {
      return '';
    }
    const months = monthsBetween(this.data.dateStart, this.data.ongoing ? null : this.data.dateEnd);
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

  tagLabel = computed(() => {
    const key = this.tagKey();
    return key ? this.text()[key] : '';
  });

  private tagKey(): string | null {
    switch (this.data?.type) {
      case 'CustomerProject':
        return 'customerProject';
      case 'SideProject':
        return 'sideProject';
      case 'Certificate':
        return 'certificate';
      case 'Apprenticeship':
        return 'apprenticeship';
      default:
        return null;
    }
  }
}
